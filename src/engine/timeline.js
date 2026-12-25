/**
 * Deterministic PRNG, Easing, Timeline & Script-Word Synchronization.
 * Zero Math.random() or Date.now() allowed anywhere in the engine.
 */

export function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1), 0, 1);
  return t * t * (3 - 2 * t);
}

export function easeInOutSine(t) {
  const x = clamp(t, 0, 1);
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

export function easeOutBack(t, s = 1.70158) {
  const x = clamp(t, 0, 1) - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
}

export function easeOutExpo(t) {
  const x = clamp(t, 0, 1);
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

export function easeOutQuad(t) {
  const x = clamp(t, 0, 1);
  return 1 - (1 - x) * (1 - x);
}

/**
 * Deterministic pseudo-noise 1D for handheld shake & organic flicker
 */
export function deterministicNoise1D(x, seed = 1337) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  const r0 = mulberry32((i * 73856093) ^ seed)();
  const r1 = mulberry32(((i + 1) * 73856093) ^ seed)();
  return lerp(r0, r1, u) * 2 - 1;
}

/**
 * Computes word-level timestamps deterministically from shots' narration text
 * if film.words is missing or needs re-syncing to a custom audio duration.
 */
export function buildWordTimingsFromShots(shots, emphasisSet = new Set()) {
  const words = [];
  for (const shot of shots) {
    if (!shot.narration) continue;
    const tokens = shot.narration.trim().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) continue;

    // Weight each word by character count + punctuation pause
    const weights = tokens.map((tok) => {
      const clean = tok.replace(/[«»".,!?;:¡¿()]/g, '');
      let w = Math.max(2, clean.length);
      if (/[.!?…»]$/.test(tok)) w += 4.5;
      else if (/[,;:]$/.test(tok)) w += 2.2;
      return w;
    });
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    const shotStart = shot.t0;
    const shotSpan = Math.max(0.2, shot.t1 - shot.t0 - 0.02);
    let cursor = shotStart;

    for (let i = 0; i < tokens.length; i++) {
      const dur = (weights[i] / totalWeight) * shotSpan;
      const wText = tokens[i];
      const normalized = wText.toLowerCase().replace(/[«»".,!?;:¡¿()]/g, '');
      const isEmphasis =
        emphasisSet.has(wText) ||
        emphasisSet.has(normalized) ||
        (Array.isArray(shot.emphasisWords) && shot.emphasisWords.includes(normalized));

      words.push({
        w: wText,
        t0: Number(cursor.toFixed(3)),
        t1: Number((cursor + dur).toFixed(3)),
        emphasis: Boolean(isEmphasis),
        shotId: shot.id,
      });
      cursor += dur;
    }
  }
  return words;
}

/**
 * Rescales an existing film's shots and word timings proportionally to match
 * a newly uploaded audio track duration.
 */
export function rescaleFilmToDuration(film, targetDurationSec) {
  const parsed = parseFilmTimeline(film);
  const oldDuration = parsed.duration;
  if (!oldDuration || targetDurationSec <= 0.5) return film;
  const ratio = targetDurationSec / oldDuration;

  const shots = film.shots.map((s) => ({
    ...s,
    t0: Number((s.t0 * ratio).toFixed(3)),
    t1: Number((s.t1 * ratio).toFixed(3)),
    actors: (s.actors || []).map((a) => ({
      ...a,
      poses: a.poses
        ? a.poses.map((p) => ({
            ...p,
            at: Number((p.at * ratio).toFixed(3)),
          }))
        : undefined,
      faces: (a.faces || []).map((f) => ({
        ...f,
        at: Number((f.at * ratio).toFixed(3)),
      })),
    })),
    props: (s.props || []).map((p) => ({
      ...p,
      at: p.at != null ? Number((p.at * ratio).toFixed(3)) : undefined,
      duration: p.duration != null ? Number((p.duration * ratio).toFixed(3)) : undefined,
      anim: (p.anim || []).map((an) => ({
        ...an,
        at: Number((an.at * ratio).toFixed(3)),
      })),
    })),
    propAnims: s.propAnims
      ? s.propAnims.map((p) => ({
          ...p,
          at: p.at != null ? Number((p.at * ratio).toFixed(3)) : undefined,
          duration: p.duration != null ? Number((p.duration * ratio).toFixed(3)) : undefined,
          t0: p.t0 != null ? Number((p.t0 * ratio).toFixed(3)) : undefined,
          t1: p.t1 != null ? Number((p.t1 * ratio).toFixed(3)) : undefined,
        }))
      : undefined,
    lightEvents: s.lightEvents
      ? s.lightEvents.map((ev) => ({
          ...ev,
          at: Number((ev.at * ratio).toFixed(3)),
          duration: ev.duration != null ? Number((ev.duration * ratio).toFixed(3)) : undefined,
        }))
      : undefined,
    sfx: (s.sfx || []).map((sx) => ({
      ...sx,
      at: Number((sx.at * ratio).toFixed(3)),
    })),
  }));

  const words = (film.words && film.words.length > 0
    ? film.words
    : buildWordTimingsFromShots(film.shots, new Set(film.emphasisWords || []))
  ).map((w) => ({
    ...w,
    t0: Number((w.t0 * ratio).toFixed(3)),
    t1: Number((w.t1 * ratio).toFixed(3)),
  }));

  return {
    ...film,
    shots,
    words,
  };
}

function endsWithPhrasePunctuation(text) {
  if (!text) return false;
  return /([.!?…:]|\.\.\.)[»"'”’)\]]*\s*$/.test(String(text).trim());
}

function computeTokenWeights(tokens) {
  return tokens.map((tok) => {
    const clean = tok.replace(/[«»".,!?;:¡¿()]/g, '');
    let w = Math.max(2, clean.length);
    if (/[.!?…»]$/.test(tok)) w += 4.5;
    else if (/[,;:]$/.test(tok)) w += 2.2;
    return w;
  });
}

function computeShotSpeechWeight(shot, hasAnyNarration = true) {
  const text = (shot.narration || '').trim();
  const tokens = text ? text.split(/\s+/).filter(Boolean) : [];
  if (tokens.length === 0) {
    // Do not invent fake speech weight for silent transition shots when other shots have narration
    return hasAnyNarration ? 0.05 : Math.max(2.5, (shot.t1 - shot.t0) * 6);
  }
  return computeTokenWeights(tokens).reduce((a, b) => a + b, 0);
}

function normalizeSpeechIntervals(rawIntervals, duration) {
  if (!Array.isArray(rawIntervals) || rawIntervals.length === 0) return [];
  const sorted = rawIntervals
    .map((iv) => ({
      t0: clamp(Number(iv.t0) || 0, 0, duration),
      t1: clamp(Number(iv.t1) || 0, 0, duration),
      energy: iv.energy != null ? Number(iv.energy) : 1,
    }))
    .filter((iv) => iv.t1 - iv.t0 > 0.01)
    .sort((a, b) => a.t0 - b.t0);

  const merged = [];
  for (const iv of sorted) {
    const prev = merged[merged.length - 1];
    if (prev && iv.t0 <= prev.t1) {
      const prevDur = prev.t1 - prev.t0;
      const ivDur = iv.t1 - iv.t0;
      prev.energy = Number(((prev.energy * prevDur + iv.energy * ivDur) / (prevDur + ivDur)).toFixed(3));
      prev.t1 = Math.max(prev.t1, iv.t1);
    } else {
      merged.push({ ...iv });
    }
  }
  return merged;
}

/**
 * Slices normalized active speech intervals to [startSec, endSec].
 */
function sliceIntervalsToRange(intervals, startSec, endSec) {
  const sliced = [];
  for (const iv of intervals) {
    if (iv.t1 <= startSec) continue;
    if (iv.t0 >= endSec) break;
    const t0 = Math.max(iv.t0, startSec);
    const t1 = Math.min(iv.t1, endSec);
    if (t1 - t0 > 0.005) {
      sliced.push({ t0, t1, energy: iv.energy });
    }
  }
  return sliced;
}

/**
 * Computes proportional expected [start, end] bounds for each phrase inside
 * [firstSpeechSec, lastSpeechEndSec] based strictly on text weight, then softly
 * snaps each internal cut to a real detected pause gap ONLY within ±magnetWindowSec.
 * Never jumps to distant pauses or shifts later phrases when audio is continuous.
 */
function buildSoftMagnetPhraseBounds(
  phrases,
  intervals,
  firstSpeechSec,
  lastSpeechEndSec,
  magnetWindowSec = 0.45
) {
  const N = phrases.length;
  if (N <= 0) return [];
  if (N === 1) {
    return [{ start: firstSpeechSec, end: lastSpeechEndSec }];
  }

  const totalSpan = Math.max(0.05, lastSpeechEndSec - firstSpeechSec);
  const totalWeight = phrases.reduce((sum, p) => sum + p.weight, 0) || 1;

  const expectedCuts = new Array(N + 1);
  expectedCuts[0] = firstSpeechSec;
  let cumWeight = 0;
  for (let p = 0; p < N; p++) {
    cumWeight += phrases[p].weight;
    expectedCuts[p + 1] =
      p === N - 1
        ? lastSpeechEndSec
        : firstSpeechSec + (cumWeight / totalWeight) * totalSpan;
  }

  const pauses = [];
  for (let i = 0; i < intervals.length - 1; i++) {
    const gapStart = intervals[i].t1;
    const gapEnd = intervals[i + 1].t0;
    if (gapEnd > gapStart) {
      pauses.push({
        gapStart,
        gapEnd,
        mid: (gapStart + gapEnd) * 0.5,
        dur: gapEnd - gapStart,
      });
    }
  }

  const bounds = Array.from({ length: N }, (_, p) => ({
    start: expectedCuts[p],
    end: expectedCuts[p + 1],
  }));

  const minPhraseSpan = 0.08;
  const usedPauses = new Set();

  for (let c = 1; c < N; c++) {
    const expectedCut = expectedCuts[c];
    const minAllowedStart = bounds[c - 1].start + minPhraseSpan;
    const maxAllowedEnd = lastSpeechEndSec - minPhraseSpan * (N - c);

    let bestPauseIdx = -1;
    let bestDist = Infinity;
    let bestDur = -1;

    for (let k = 0; k < pauses.length; k++) {
      if (usedPauses.has(k)) continue;
      const pause = pauses[k];
      const dist = Math.abs(pause.mid - expectedCut);
      if (dist > magnetWindowSec) continue;
      if (pause.gapStart < minAllowedStart || pause.gapEnd > maxAllowedEnd) continue;
      if (dist < bestDist - 1e-6 || (Math.abs(dist - bestDist) <= 1e-6 && pause.dur > bestDur)) {
        bestDist = dist;
        bestDur = pause.dur;
        bestPauseIdx = k;
      }
    }

    if (bestPauseIdx !== -1) {
      const snapped = pauses[bestPauseIdx];
      usedPauses.add(bestPauseIdx);
      bounds[c - 1].end = snapped.gapStart;
      bounds[c].start = snapped.gapEnd;
    } else {
      const safeCut = clamp(expectedCut, minAllowedStart, Math.max(minAllowedStart, maxAllowedEnd));
      bounds[c - 1].end = safeCut;
      bounds[c].start = safeCut;
    }
  }

  return bounds;
}

/**
 * Helper to map active speech time u in [0, totalActive] to real audio time across intervals.
 */
function buildActiveTimeMapper(intervals) {
  const activeStarts = new Float64Array(intervals.length);
  let totalActive = 0;
  for (let i = 0; i < intervals.length; i++) {
    activeStarts[i] = totalActive;
    totalActive += Math.max(0.001, intervals[i].t1 - intervals[i].t0);
  }

  const mapActiveToReal = (u) => {
    if (intervals.length === 0) return 0;
    if (u <= 0) return intervals[0].t0;
    if (u >= totalActive) return intervals[intervals.length - 1].t1;
    for (let i = 0; i < intervals.length; i++) {
      const startU = activeStarts[i];
      const dur = Math.max(0.001, intervals[i].t1 - intervals[i].t0);
      if (u <= startU + dur || i === intervals.length - 1) {
        return intervals[i].t0 + clamp(u - startU, 0, dur);
      }
    }
    return intervals[intervals.length - 1].t1;
  };

  return { totalActive, mapActiveToReal };
}

function rescaleShotEvents(shot, ratio) {
  return {
    actors: (shot.actors || []).map((a) => ({
      ...a,
      poses: a.poses
        ? a.poses.map((p) => ({
            ...p,
            at: Number((p.at * ratio).toFixed(3)),
          }))
        : undefined,
      faces: (a.faces || []).map((f) => ({
        ...f,
        at: Number((f.at * ratio).toFixed(3)),
      })),
    })),
    props: (shot.props || []).map((p) => ({
      ...p,
      at: p.at != null ? Number((p.at * ratio).toFixed(3)) : undefined,
      duration: p.duration != null ? Number((p.duration * ratio).toFixed(3)) : undefined,
      anim: (p.anim || []).map((an) => ({
        ...an,
        at: Number((an.at * ratio).toFixed(3)),
      })),
    })),
    propAnims: shot.propAnims
      ? shot.propAnims.map((p) => ({
          ...p,
          at: p.at != null ? Number((p.at * ratio).toFixed(3)) : undefined,
          duration: p.duration != null ? Number((p.duration * ratio).toFixed(3)) : undefined,
          t0: p.t0 != null ? Number((p.t0 * ratio).toFixed(3)) : undefined,
          t1: p.t1 != null ? Number((p.t1 * ratio).toFixed(3)) : undefined,
        }))
      : undefined,
    lightEvents: shot.lightEvents
      ? shot.lightEvents.map((ev) => ({
          ...ev,
          at: Number((ev.at * ratio).toFixed(3)),
          duration: ev.duration != null ? Number((ev.duration * ratio).toFixed(3)) : undefined,
        }))
      : undefined,
    sfx: (shot.sfx || []).map((sx) => ({
      ...sx,
      at: Number((sx.at * ratio).toFixed(3)),
    })),
  };
}

function buildWordsInActiveSpan(shot, activeIntervals, uStart, uEnd, emphasisSet) {
  if (!shot.narration) return [];
  const tokens = shot.narration.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];

  const weights = computeTokenWeights(tokens);
  const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;
  const spanU = Math.max(0.05, uEnd - uStart);
  const { mapActiveToReal } = buildActiveTimeMapper(activeIntervals);

  const words = [];
  let cursorU = uStart;
  for (let i = 0; i < tokens.length; i++) {
    const durU = (weights[i] / totalWeight) * spanU;
    const rawT0 = mapActiveToReal(cursorU);
    const rawT1 = mapActiveToReal(cursorU + durU);
    const t0 = Number(rawT0.toFixed(3));
    const t1 = Number(Math.max(rawT0 + 0.02, rawT1).toFixed(3));
    const wText = tokens[i];
    const normalized = wText.toLowerCase().replace(/[«»".,!?;:¡¿()]/g, '');
    const isEmphasis =
      emphasisSet.has(wText) ||
      emphasisSet.has(normalized) ||
      (Array.isArray(shot.emphasisWords) && shot.emphasisWords.includes(normalized));

    words.push({
      w: wText,
      t0,
      t1,
      emphasis: Boolean(isEmphasis),
      shotId: shot.id,
    });
    cursorU += durU;
  }
  return words;
}

/**
 * Aligns a film's shots, event keyframes, and word timings to a real analyzed audioBuffer.
 * - Groups shots into spoken phrases (breaking where shot.narration ends in ., !, ?, …, :).
 * - Anchors each phrase proportionally inside [firstSpeechSec, lastSpeechEndSec] by real text weight,
 *   then softly snaps internal cuts to detected pause gaps only within ±0.45s.
 * - Distributes words strictly proportionally by character/punctuation weight over active speech
 *   inside each phrase, giving silent transition shots minimal weight (0.05).
 * - Preserves exact total duration (last shot ends at audioAnalysis.duration) and stores
 *   speechIntervals/energyProfile for silence-gated lip-sync.
 */
export function alignFilmToAudioBuffer(film, audioAnalysis) {
  if (!film || !Array.isArray(film.shots) || film.shots.length === 0) return film;
  const duration = Number(audioAnalysis?.duration || 0);
  if (!Number.isFinite(duration) || duration <= 0.5) return film;

  const sortedShots = film.shots.slice().sort((a, b) => a.t0 - b.t0);
  const emphasisSet = new Set(film.emphasisWords || []);
  const intervals = normalizeSpeechIntervals(audioAnalysis?.speechIntervals, duration);
  const energyProfile = Array.isArray(audioAnalysis?.energyProfile) ? audioAnalysis.energyProfile : [];

  // No speech intervals detected (e.g. silent track): proportional rescale fallback
  if (intervals.length === 0) {
    const rescaled = rescaleFilmToDuration(film, duration);
    if (rescaled.shots && rescaled.shots.length > 0) {
      rescaled.shots[0].t0 = 0;
      rescaled.shots[rescaled.shots.length - 1].t1 = Number(duration.toFixed(3));
    }
    return {
      ...rescaled,
      speechIntervals: [],
      audioDuration: Number(duration.toFixed(3)),
      firstSpeechSec: 0,
      lastSpeechEndSec: Number(duration.toFixed(3)),
      energyProfile,
    };
  }

  const firstSpeechSec = intervals[0].t0;
  const lastSpeechEndSec = intervals[intervals.length - 1].t1;

  const hasAnyNarration = sortedShots.some(
    (s) => (s.narration || '').trim().split(/\s+/).filter(Boolean).length > 0
  );

  // Group shots into spoken sentences/phrases (cuts where narration ends in . ! ? … :)
  const phrases = [];
  let currentGroup = [];
  for (let i = 0; i < sortedShots.length; i++) {
    const shot = sortedShots[i];
    currentGroup.push(shot);
    if (endsWithPhrasePunctuation(shot.narration) || i === sortedShots.length - 1) {
      phrases.push({
        shots: currentGroup,
        weight: currentGroup.reduce((sum, s) => sum + computeShotSpeechWeight(s, hasAnyNarration), 0),
      });
      currentGroup = [];
    }
  }

  // Proportional anchor + soft magnet (±0.45s) on real detected pauses
  const phraseBounds = buildSoftMagnetPhraseBounds(
    phrases,
    intervals,
    firstSpeechSec,
    lastSpeechEndSec,
    0.45
  );

  // Build shot allocation: { shot, activeIntervals, uStart, uEnd, speechStart, speechEnd }
  const shotAllocations = [];
  for (let p = 0; p < phrases.length; p++) {
    const phrase = phrases[p];
    const pStart = phraseBounds[p].start;
    const pEnd = Math.max(pStart + 0.05, phraseBounds[p].end);
    const sliced = sliceIntervalsToRange(intervals, pStart, pEnd);
    const phraseIntervals =
      sliced.length > 0 ? sliced : [{ t0: pStart, t1: pEnd, energy: 1 }];
    const { totalActive, mapActiveToReal } = buildActiveTimeMapper(phraseIntervals);

    // Compute per-shot real text weights; allocate 100% of word active time to narrated shots
    const rawWeights = phrase.shots.map((s) => computeShotSpeechWeight(s, hasAnyNarration));
    const hasPhraseNarration = phrase.shots.some(
      (s) => (s.narration || '').trim().split(/\s+/).filter(Boolean).length > 0
    );
    const wordWeights = hasPhraseNarration
      ? phrase.shots.map((s, idx) =>
          (s.narration || '').trim().split(/\s+/).filter(Boolean).length > 0 ? rawWeights[idx] : 0
        )
      : rawWeights;
    const phraseWordWeight = wordWeights.reduce((a, b) => a + b, 0) || 1;

    let cursorU = 0;
    for (let j = 0; j < phrase.shots.length; j++) {
      const shareU = (wordWeights[j] / phraseWordWeight) * totalActive;
      const u0 = cursorU;
      const isLast = j === phrase.shots.length - 1;
      const u1 = isLast && wordWeights[j] > 0 ? totalActive : cursorU + shareU;
      shotAllocations.push({
        shot: phrase.shots[j],
        activeIntervals: phraseIntervals,
        uStart: u0,
        uEnd: u1,
        speechStart: mapActiveToReal(u0),
        speechEnd: mapActiveToReal(u1),
      });
      cursorU = u1;
    }
  }

  // Construct contiguous shot timings from 0 to exact audioAnalysis.duration
  const alignedShots = [];
  const alignedWords = [];

  for (let i = 0; i < shotAllocations.length; i++) {
    const alloc = shotAllocations[i];
    const oldShot = alloc.shot;
    const oldDur = Math.max(0.001, oldShot.t1 - oldShot.t0);

    const t0 = i === 0 ? 0 : alignedShots[i - 1].t1;
    let t1;
    if (i === shotAllocations.length - 1) {
      t1 = Number(duration.toFixed(3));
    } else {
      const nextStart = shotAllocations[i + 1].speechStart;
      // Ensure strictly positive duration even on tiny/fast segments
      const minEnd = t0 + 0.08;
      const maxEnd = Math.max(minEnd, duration - (shotAllocations.length - 1 - i) * 0.08);
      t1 = Number(clamp(nextStart, minEnd, maxEnd).toFixed(3));
    }

    const newDur = Math.max(0.05, t1 - t0);
    const ratio = newDur / oldDur;

    alignedShots.push({
      ...oldShot,
      t0,
      t1,
      ...rescaleShotEvents(oldShot, ratio),
    });

    const shotWords = buildWordsInActiveSpan(
      oldShot,
      alloc.activeIntervals,
      alloc.uStart,
      alloc.uEnd,
      emphasisSet
    );
    alignedWords.push(...shotWords);
  }

  return {
    ...film,
    shots: alignedShots,
    words: alignedWords,
    speechIntervals: intervals,
    audioDuration: Number(duration.toFixed(3)),
    firstSpeechSec: Number(firstSpeechSec.toFixed(3)),
    lastSpeechEndSec: Number(lastSpeechEndSec.toFixed(3)),
    energyProfile,
  };
}

/**
 * Applies Gemini's word-level transcription and shot boundaries onto a film safely:
 * - Enforces strictly monotone shotBounds from 0.0 to audioDuration with min 0.25s per shot
 *   (scaled down only if N * 0.25 > audioDuration) so no final scene is ever dropped or clipped.
 * - Rescales internal keyframes (faces, poses, props, propAnims, lightEvents, sfx) inside each shot.
 * - Uses exact Gemini word timestamps (with emphasisWords applied) and retains local energyProfile
 *   & speechIntervals so the character's mouth closes (talk-closed) during real silences.
 * - Falls back automatically to alignFilmToAudioBuffer if geminiResult is missing or unusable.
 */
export function applyGeminiAudioAlignment(film, audioDuration, geminiResult, fallbackAnalysis) {
  if (!film || !Array.isArray(film.shots) || film.shots.length === 0) return film;
  const duration = Number(audioDuration || fallbackAnalysis?.duration || 0);
  if (!Number.isFinite(duration) || duration <= 0.5) return film;

  const fallbackInput = fallbackAnalysis || {
    duration,
    speechIntervals: [],
    energyProfile: [],
    firstSpeechSec: 0,
    lastSpeechEndSec: duration,
  };

  if (
    !geminiResult ||
    typeof geminiResult !== 'object' ||
    (!Array.isArray(geminiResult.words) && !Array.isArray(geminiResult.shotBounds))
  ) {
    return alignFilmToAudioBuffer(film, fallbackInput);
  }

  const sortedShots = film.shots.slice().sort((a, b) => a.t0 - b.t0);
  const N = sortedShots.length;
  const emphasisSet = new Set(film.emphasisWords || []);
  const energyProfile = Array.isArray(fallbackAnalysis?.energyProfile)
    ? fallbackAnalysis.energyProfile
    : [];
  const intervals = normalizeSpeechIntervals(fallbackAnalysis?.speechIntervals, duration);

  // Build raw boundary lookup from Gemini (match by shot id, fallback to positional index)
  const rawBounds = Array.isArray(geminiResult.shotBounds) ? geminiResult.shotBounds : [];
  const byId = new Map();
  for (const b of rawBounds) {
    if (!b || typeof b !== 'object') continue;
    if (b.id && Number.isFinite(Number(b.t0)) && Number.isFinite(Number(b.t1))) {
      byId.set(String(b.id), { t0: Number(b.t0), t1: Number(b.t1) });
    }
  }

  const origDuration = Math.max(0.001, sortedShots[N - 1].t1 - sortedShots[0].t0);
  const rawStarts = new Array(N);
  rawStarts[0] = 0;

  for (let i = 1; i < N; i++) {
    const shot = sortedShots[i];
    const prevShot = sortedShots[i - 1];
    const curBound = byId.get(shot.id) || (rawBounds[i] && rawBounds.length === N ? rawBounds[i] : null);
    const prevBound = byId.get(prevShot.id) || (rawBounds[i - 1] && rawBounds.length === N ? rawBounds[i - 1] : null);

    let candidate = NaN;
    if (curBound && Number.isFinite(Number(curBound.t0))) {
      candidate = Number(curBound.t0);
    } else if (prevBound && Number.isFinite(Number(prevBound.t1))) {
      candidate = Number(prevBound.t1);
    }
    if (!Number.isFinite(candidate)) {
      candidate = ((shot.t0 - sortedShots[0].t0) / origDuration) * duration;
    }
    rawStarts[i] = clamp(candidate, 0, duration);
  }

  // Strictly enforce monotone shotBounds covering [0, duration] with min 0.25s per shot
  const minShotDur = Math.min(0.25, duration / Math.max(1, N));
  const starts = new Array(N);
  starts[0] = 0;
  for (let i = 1; i < N; i++) {
    const minStart = starts[i - 1] + minShotDur;
    const maxStart = duration - minShotDur * (N - i);
    starts[i] = clamp(rawStarts[i], minStart, Math.max(minStart, maxStart));
  }

  const alignedShots = [];
  for (let i = 0; i < N; i++) {
    const oldShot = sortedShots[i];
    const oldDur = Math.max(0.001, oldShot.t1 - oldShot.t0);
    const t0 = i === 0 ? 0 : alignedShots[i - 1].t1;
    const t1 = i === N - 1 ? Number(duration.toFixed(3)) : Number(starts[i + 1].toFixed(3));
    const newDur = Math.max(0.05, t1 - t0);
    const ratio = newDur / oldDur;

    alignedShots.push({
      ...oldShot,
      t0,
      t1,
      ...rescaleShotEvents(oldShot, ratio),
    });
  }

  // Map valid shot IDs for word assignment
  const shotById = new Map(alignedShots.map((s) => [s.id, s]));
  const findShotIdAtTime = (tMid) => {
    for (let i = 0; i < alignedShots.length; i++) {
      if (tMid >= alignedShots[i].t0 && (tMid < alignedShots[i].t1 || i === alignedShots.length - 1)) {
        return alignedShots[i].id;
      }
    }
    return alignedShots[alignedShots.length - 1].id;
  };

  // Validate and normalize exact Gemini word timestamps
  const rawWords = Array.isArray(geminiResult.words) ? geminiResult.words : [];
  const alignedWords = [];
  for (const rw of rawWords) {
    if (!rw || typeof rw !== 'object') continue;
    const wText = String(rw.w || '').trim();
    if (!wText) continue;
    const rawT0 = Number(rw.t0);
    const rawT1 = Number(rw.t1);
    if (!Number.isFinite(rawT0) || !Number.isFinite(rawT1)) continue;

    const t0 = clamp(rawT0, 0, Math.max(0, duration - 0.02));
    const t1 = clamp(Math.max(t0 + 0.02, rawT1), t0 + 0.02, duration);
    const mid = (t0 + t1) * 0.5;
    const resolvedShotId = rw.shotId && shotById.has(String(rw.shotId))
      ? String(rw.shotId)
      : findShotIdAtTime(mid);
    const targetShot = shotById.get(resolvedShotId);
    const normalized = wText.toLowerCase().replace(/[«»".,!?;:¡¿()]/g, '');
    const isEmphasis =
      emphasisSet.has(wText) ||
      emphasisSet.has(normalized) ||
      (Array.isArray(targetShot?.emphasisWords) && targetShot.emphasisWords.includes(normalized));

    alignedWords.push({
      w: wText,
      t0: Number(t0.toFixed(3)),
      t1: Number(t1.toFixed(3)),
      emphasis: Boolean(isEmphasis),
      shotId: resolvedShotId,
    });
  }

  // Fallback safely if Gemini returned no usable word timestamps
  if (alignedWords.length === 0) {
    return alignFilmToAudioBuffer(film, fallbackInput);
  }

  alignedWords.sort((a, b) => a.t0 - b.t0 || a.t1 - b.t1);
  for (let i = 1; i < alignedWords.length; i++) {
    const prev = alignedWords[i - 1];
    const cur = alignedWords[i];
    if (cur.t0 < prev.t0) {
      cur.t0 = prev.t0;
    }
    if (prev.t1 > cur.t0) {
      prev.t1 = Number(Math.max(prev.t0 + 0.02, cur.t0).toFixed(3));
    }
    if (cur.t1 <= cur.t0) {
      cur.t1 = Number(Math.min(duration, cur.t0 + 0.02).toFixed(3));
    }
  }

  const firstSpeechSec = intervals.length > 0
    ? intervals[0].t0
    : alignedWords[0].t0;
  const lastSpeechEndSec = intervals.length > 0
    ? intervals[intervals.length - 1].t1
    : alignedWords[alignedWords.length - 1].t1;

  return {
    ...film,
    shots: alignedShots,
    words: alignedWords,
    speechIntervals: intervals,
    audioDuration: Number(duration.toFixed(3)),
    firstSpeechSec: Number(firstSpeechSec.toFixed(3)),
    lastSpeechEndSec: Number(lastSpeechEndSec.toFixed(3)),
    energyProfile,
    alignmentSource: 'gemini',
  };
}

/**
 * Groups timed word tokens into clean 2-3 word caption blocks for single-line display.
 * Respects punctuation pauses, shot boundaries, and keeps lines compact (max 3 short words).
 */
export function groupWordsIntoCaptionChunks(words = [], maxWords = 3, maxChars = 22) {
  const chunks = [];
  let current = [];
  let currentChars = 0;

  const flush = () => {
    if (current.length === 0) return;
    chunks.push({
      words: current,
      text: current.map((w) => w.w).join(' '),
      t0: current[0].t0,
      t1: current[current.length - 1].t1,
      emphasis: current.some((w) => w.emphasis),
      shotId: current[0].shotId,
    });
    current = [];
    currentChars = 0;
  };

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const cleanLen = (w.w || '').length;
    const prev = current[current.length - 1];

    const shotChanged = prev && prev.shotId && w.shotId && prev.shotId !== w.shotId;
    const wouldOverflowChars = current.length >= 2 && currentChars + 1 + cleanLen > maxChars;
    const wouldOverflowCount = current.length >= maxWords;

    if (current.length > 0 && (shotChanged || wouldOverflowCount || wouldOverflowChars)) {
      flush();
    }

    current.push(w);
    currentChars += (current.length > 1 ? 1 : 0) + cleanLen;

    // Break cleanly after sentence-ending punctuation
    if (/[.!?…»]$/.test(w.w || '')) {
      flush();
    }
  }
  flush();

  // Avoid dangling 1-word non-final chunk when adjacent chunk in same shot can merge into 2-3 words
  for (let i = 0; i < chunks.length - 1; i++) {
    const a = chunks[i];
    const b = chunks[i + 1];
    const sameShot = !a.shotId || !b.shotId || a.shotId === b.shotId;
    const endsSentence = /[.!?…»]$/.test(a.text);
    if (
      sameShot &&
      !endsSentence &&
      a.words.length === 1 &&
      b.words.length <= 2 &&
      a.text.length + 1 + b.text.length <= maxChars + 2
    ) {
      b.words = [...a.words, ...b.words];
      b.text = b.words.map((w) => w.w).join(' ');
      b.t0 = a.t0;
      b.emphasis = b.words.some((w) => w.emphasis);
      chunks.splice(i, 1);
      i = Math.max(-1, i - 1);
    }
  }

  return chunks;
}

/**
 * Parses a film JSON into an indexed deterministic timeline.
 */
export function parseFilmTimeline(film) {
  const fps = film.fps || 60;
  const shots = (film.shots || []).slice().sort((a, b) => a.t0 - b.t0);
  const duration = shots.length > 0 ? shots[shots.length - 1].t1 : 0;
  const totalFrames = Math.max(1, Math.round(duration * fps));
  const emphasisSet = new Set(film.emphasisWords || []);
  const words =
    film.words && film.words.length > 0
      ? film.words
      : buildWordTimingsFromShots(shots, emphasisSet);
  const captionChunks = groupWordsIntoCaptionChunks(words, 3, 22);

  const speechIntervals = Array.isArray(film.speechIntervals) ? film.speechIntervals : null;
  const energyProfile = Array.isArray(film.energyProfile) ? film.energyProfile : null;

  return {
    fps,
    duration,
    totalFrames,
    shots,
    words,
    captionChunks,
    speechIntervals,
    energyProfile,
    firstSpeechSec: film.firstSpeechSec != null ? film.firstSpeechSec : null,
    lastSpeechEndSec: film.lastSpeechEndSec != null ? film.lastSpeechEndSec : null,
  };
}

/**
 * Resolves exact deterministic playback state for a given frameIndex.
 */
export function evaluateTimelineAtFrame(timeline, frameIndex) {
  const { fps, duration, totalFrames, shots, words } = timeline;
  const clampedFrame = clamp(Math.floor(frameIndex), 0, totalFrames - 1);
  const time = clampedFrame / fps;

  let shotIndex = 0;
  for (let i = 0; i < shots.length; i++) {
    if (time >= shots[i].t0 && (time < shots[i].t1 || i === shots.length - 1)) {
      shotIndex = i;
      break;
    }
  }

  const shot = shots[shotIndex] || null;
  const prevShot = shotIndex > 0 ? shots[shotIndex - 1] : null;
  const shotDuration = shot ? Math.max(0.001, shot.t1 - shot.t0) : 1;
  const localTime = shot ? clamp(time - shot.t0, 0, shotDuration) : 0;
  const localProgress = clamp(localTime / shotDuration, 0, 1);
  const localFrame = Math.floor(localTime * fps);

  // Active word at current time
  let wordIndex = -1;
  let activeWord = null;
  for (let i = 0; i < words.length; i++) {
    if (time >= words[i].t0 && time < words[i].t1) {
      wordIndex = i;
      activeWord = words[i];
      break;
    }
  }
  // Keep last word visible during final end-stamp hold
  if (!activeWord && words.length > 0 && time >= words[words.length - 1].t1) {
    wordIndex = words.length - 1;
    activeWord = words[wordIndex];
  }

  const wordLocalFrame = activeWord ? Math.max(0, Math.floor((time - activeWord.t0) * fps)) : 0;

  // Active 2-3 word caption chunk at current time
  const chunks = timeline.captionChunks || [];
  let chunkIndex = -1;
  let activeChunk = null;
  for (let i = 0; i < chunks.length; i++) {
    if (time >= chunks[i].t0 && time < chunks[i].t1) {
      chunkIndex = i;
      activeChunk = chunks[i];
      break;
    }
  }
  if (!activeChunk && chunks.length > 0 && time >= chunks[chunks.length - 1].t1) {
    chunkIndex = chunks.length - 1;
    activeChunk = chunks[chunkIndex];
  }
  const chunkLocalFrame = activeChunk ? Math.max(0, Math.floor((time - activeChunk.t0) * fps)) : 0;

  // Check if current time falls inside real detected speechIntervals (when audio is uploaded)
  const speechIntervals = timeline.speechIntervals;
  let inSpeechInterval = true;
  if (Array.isArray(speechIntervals) && speechIntervals.length > 0) {
    inSpeechInterval = false;
    for (let i = 0; i < speechIntervals.length; i++) {
      const iv = speechIntervals[i];
      if (time >= iv.t0 && time <= iv.t1) {
        inSpeechInterval = true;
        break;
      }
      if (iv.t0 > time) break;
    }
  }

  // Lip-flap vowel/consonant shape for speaking character
  let lipShape = 'closed';
  if (Array.isArray(speechIntervals) && !inSpeechInterval) {
    // Real silence in the uploaded MP3/WAV/M4A: close Mister Stick's mouth
    lipShape = 'talk-closed';
  } else if (activeWord) {
    const energyProfile = timeline.energyProfile;
    const isSilentEnergy =
      Array.isArray(energyProfile) &&
      energyProfile.length > 0 &&
      (energyProfile[Math.min(energyProfile.length - 1, Math.round(time * 60))] ?? 1) < 0.03;

    if (isSilentEnergy) {
      lipShape = 'talk-closed';
    } else {
      const clean = activeWord.w.toLowerCase().replace(/[^a-záéíóúüñ]/g, '');
      if (clean.length > 0) {
        const charIdx = Math.min(
          clean.length - 1,
          Math.floor(clamp((time - activeWord.t0) / Math.max(0.05, activeWord.t1 - activeWord.t0), 0, 0.999) * clean.length)
        );
        const ch = clean[charIdx];
        if ('aáeé'.includes(ch)) lipShape = 'talk-a';
        else if ('ií'.includes(ch)) lipShape = 'talk-e';
        else if ('oóuú'.includes(ch)) lipShape = 'talk-o';
        else lipShape = 'talk-closed';
      }
    }
  }

  // End-frame iris stamp (last ~0.33s of film)
  const framesRemaining = totalFrames - 1 - clampedFrame;
  const irisHoldFrames = Math.max(4, Math.round(fps * 0.13));
  const irisCloseFrames = Math.max(6, Math.round(fps * 0.2));
  let endIrisProgress = 0;
  if (framesRemaining <= irisHoldFrames + irisCloseFrames) {
    if (framesRemaining <= irisCloseFrames) {
      endIrisProgress = clamp((irisCloseFrames - framesRemaining) / irisCloseFrames, 0, 1);
    }
  }

  return {
    frameIndex: clampedFrame,
    totalFrames,
    fps,
    time,
    duration,
    shotIndex,
    shot,
    prevShot,
    localTime,
    localFrame,
    localProgress,
    wordIndex,
    activeWord,
    wordLocalFrame,
    chunkIndex,
    activeChunk,
    chunkLocalFrame,
    lipShape,
    endIrisProgress,
  };
}
