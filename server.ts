import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const MODELS_TO_TRY: string[] = [
  'gemini-4-hydrogen',
  'gemini-helium',
  'gemini-3.5-flash-lite',
];

type ShotScriptItem = { id: string; narration: string };

function countWords(text: string): number {
  const trimmed = String(text || '').trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

function parseJsonFromOutput(rawText: string | undefined): Record<string, unknown> | null {
  if (!rawText || typeof rawText !== 'string') return null;
  let cleaned = rawText.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }
  const parsed = JSON.parse(cleaned);
  if (!parsed || typeof parsed !== 'object') return null;
  if (!Array.isArray(parsed.words) && !Array.isArray(parsed.shotBounds)) return null;
  return parsed as Record<string, unknown>;
}

function validateAlignmentCoverage(
  parsed: Record<string, unknown>,
  shotScript: ShotScriptItem[],
  durationSec: number,
  lastSpeechEndSec: number
): { ok: true } | { ok: false; reason: string } {
  const words = Array.isArray(parsed.words) ? parsed.words : [];
  const shotBounds = Array.isArray(parsed.shotBounds) ? parsed.shotBounds : [];

  const expectedWords = shotScript.reduce((sum, s) => sum + countWords(s.narration), 0);
  if (expectedWords >= 10 && words.length < Math.floor(expectedWords * 0.78)) {
    return {
      ok: false,
      reason: `Transcripción incompleta (${words.length}/${expectedWords} palabras esperadas)`,
    };
  }

  let maxWordEnd = 0;
  for (const w of words) {
    if (w && typeof w === 'object') {
      const t1 = Number((w as Record<string, unknown>).t1);
      if (Number.isFinite(t1) && t1 > maxWordEnd) {
        maxWordEnd = t1;
      }
    }
  }
  const targetEnd = lastSpeechEndSec > 2 ? lastSpeechEndSec : durationSec;
  if (targetEnd > 5 && maxWordEnd < targetEnd - 4.5) {
    return {
      ok: false,
      reason: `La transcripción se detuvo temprano (última palabra en ${maxWordEnd.toFixed(1)}s vs objetivo ${targetEnd.toFixed(1)}s)`,
    };
  }

  if (shotBounds.length < Math.floor(shotScript.length * 0.9)) {
    return {
      ok: false,
      reason: `Cobertura insuficiente de tomas (${shotBounds.length}/${shotScript.length})`,
    };
  }

  const lastFour = shotScript.slice(-4);
  const lastFourWithNarration = lastFour.filter((s) => countWords(s.narration) >= 3);
  if (lastFourWithNarration.length >= 3) {
    const boundsById = new Map<string, { t0: number; t1: number }>();
    for (const b of shotBounds) {
      if (b && typeof b === 'object') {
        const rec = b as Record<string, unknown>;
        if (typeof rec.id === 'string') {
          const t0 = Number(rec.t0);
          const t1 = Number(rec.t1);
          if (Number.isFinite(t0) && Number.isFinite(t1)) {
            boundsById.set(rec.id, { t0, t1 });
          }
        }
      }
    }
    const squashedCount = lastFourWithNarration.filter((s) => {
      const b = boundsById.get(s.id);
      if (!b) return true;
      return b.t1 - b.t0 <= 0.35;
    }).length;
    if (squashedCount >= 3) {
      return {
        ok: false,
        reason: `Tomas finales aplastadas (${squashedCount}/${lastFourWithNarration.length} con duración <= 0.35s)`,
      };
    }
  }

  return { ok: true };
}

const app = express();
app.use(express.json({ limit: '35mb' }));

app.post('/api/transcribe-align', async (req: Request, res: Response) => {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    res.status(503).json({
      error: 'GEMINI_API_KEY no está configurada en el servidor.',
      code: 'MISSING_API_KEY',
    });
    return;
  }

  const body = req.body ?? {};
  const base64Audio = typeof body.base64Audio === 'string' ? body.base64Audio.trim() : '';
  const mimeTypeRaw = typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
  const mimeType = mimeTypeRaw.startsWith('audio/') ? mimeTypeRaw : 'audio/mp3';
  const durationSec = Number.isFinite(Number(body.durationSec)) ? Number(Number(body.durationSec).toFixed(3)) : 0;
  const rawShots = Array.isArray(body.shots) ? body.shots : [];

  if (!base64Audio || rawShots.length === 0) {
    res.status(400).json({ error: 'Se requiere base64Audio y una lista no vacía de tomas (shots).' });
    return;
  }

  const rawSpeechSummary =
    body.speechSummary && typeof body.speechSummary === 'object' ? (body.speechSummary as Record<string, unknown>) : null;
  const firstSpeechSec =
    rawSpeechSummary && Number.isFinite(Number(rawSpeechSummary.firstSpeechSec))
      ? Number(Number(rawSpeechSummary.firstSpeechSec).toFixed(3))
      : 0;
  const lastSpeechEndSec =
    rawSpeechSummary && Number.isFinite(Number(rawSpeechSummary.lastSpeechEndSec))
      ? Number(Number(rawSpeechSummary.lastSpeechEndSec).toFixed(3))
      : durationSec;
  const speechIntervals =
    rawSpeechSummary && Array.isArray(rawSpeechSummary.speechIntervals)
      ? rawSpeechSummary.speechIntervals.slice(0, 60)
      : [];

  const shotScript: ShotScriptItem[] = rawShots.slice(0, 200).map((s: Record<string, unknown>) => ({
    id: String(s?.id ?? ''),
    narration: String(s?.narration ?? '').trim(),
  }));

  const speechAnchorLines = rawSpeechSummary
    ? [
        `Anclas reales detectadas en la forma de onda:`,
        `- Inicio de voz (firstSpeechSec): ${firstSpeechSec}s`,
        `- Fin real de voz (lastSpeechEndSec): ${lastSpeechEndSec}s`,
        `- Intervalos activos de voz (speechIntervals): ${JSON.stringify(speechIntervals)}`,
      ]
    : [`Fin estimado de voz: ${lastSpeechEndSec}s`];

  const prompt = [
    'Eres un alineador experto de voz en español para edición de vídeo.',
    `La duración EXACTA total del audio es ${durationSec > 0 ? `${durationSec} segundos` : 'la duración completa del archivo'}.`,
    ...speechAnchorLines,
    'Analiza el audio adjunto con precisión de milisegundos y devuelve JSON estricto con "shotBounds" PRIMERO y "words" DESPUÉS:',
    `1. "shotBounds" (PRIMERO): límites exactos { "id": id_de_toma, "t0": inicio_en_segundos, "t1": fin_en_segundos } para TODAS las ${shotScript.length} tomas en orden, cubriendo TODO el audio desde 0.0 hasta ${durationSec > 0 ? durationSec : 'el final exacto del audio'}. La última frase del guion DEBE llegar cerca de ${lastSpeechEndSec}s sin aplastar las escenas finales ni cortar el final.`,
    '2. "words" (DESPUÉS): TODAS las palabras habladas reales que se escuchan en el audio de principio a fin, en orden cronológico, con { "w": palabra, "t0": inicio_en_segundos, "t1": fin_en_segundos, "shotId": id_de_toma_correspondiente }. NO detengas la transcripción a la mitad; llega hasta la última palabra real del audio.',
    'Si una toma no tiene narración propia, asígnale una ventana corta coherente entre sus tomas vecinas manteniendo el orden estricto.',
    `Lista ordenada de tomas (${shotScript.length} tomas exactas):`,
    JSON.stringify(shotScript),
  ].join('\n');

  const responseSchema = {
    type: 'object',
    properties: {
      shotBounds: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            t0: { type: 'number' },
            t1: { type: 'number' },
          },
          required: ['id', 't0', 't1'],
        },
      },
      words: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            w: { type: 'string' },
            t0: { type: 'number' },
            t1: { type: 'number' },
            shotId: { type: 'string' },
          },
          required: ['w', 't0', 't1', 'shotId'],
        },
      },
    },
    required: ['shotBounds', 'words'],
  };

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  let lastError: unknown = null;
  for (const attemptModel of MODELS_TO_TRY) {
    try {
      const interaction = await ai.interactions.create({
        model: attemptModel,
        input: [
          {
            type: 'audio',
            mime_type: mimeType,
            data: base64Audio,
          },
          {
            type: 'text',
            text: prompt,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: responseSchema,
        },
        store: false,
      });

      let rawText = interaction?.output_text;
      if (!rawText && Array.isArray(interaction?.steps)) {
        let collected = '';
        for (const step of interaction.steps) {
          if (step.type === 'model_output' && Array.isArray(step.content)) {
            for (const part of step.content) {
              if (part.type === 'text' && typeof part.text === 'string') {
                collected += part.text;
              }
            }
          }
        }
        rawText = collected || undefined;
      }

      const parsed = parseJsonFromOutput(rawText);
      if (!parsed) {
        lastError = new Error(`Respuesta JSON vacía o inválida de ${attemptModel}`);
        continue;
      }

      const validation = validateAlignmentCoverage(parsed, shotScript, durationSec, lastSpeechEndSec);
      if (!validation.ok) {
        lastError = new Error(`${attemptModel}: ${validation.reason}`);
        console.warn(`Gemini alignment rejected on ${attemptModel}:`, validation.reason);
        continue;
      }

      res.json({ ...parsed, model: attemptModel });
      return;
    } catch (err) {
      lastError = err;
      console.warn(`Gemini audio alignment failed on ${attemptModel}:`, err instanceof Error ? err.message : err);
    }
  }

  const message =
    lastError instanceof Error ? lastError.message : 'No se pudo transcribir y alinear el audio con Gemini.';
  res.status(502).json({ error: message });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Mister Stick Studio server running at http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
