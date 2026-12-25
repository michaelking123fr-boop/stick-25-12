import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { getPaintedMaterial, addSelectiveInkOutline } from '../materials/painted.js';
import { mulberry32 } from '../timeline.js';

function createSunnyWindowSkyTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Bright warm-day cerulean sky gradient
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#4f9be0');
  g.addColorStop(0.55, '#8ac7f2');
  g.addColorStop(1, '#dceefb');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Soft sunlit glow upper-right
  const sun = ctx.createRadialGradient(388, 112, 16, 388, 112, 140);
  sun.addColorStop(0, 'rgba(255, 250, 224, 0.92)');
  sun.addColorStop(0.45, 'rgba(255, 236, 179, 0.38)');
  sun.addColorStop(1, 'rgba(255, 236, 179, 0)');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(388, 112, 140, 0, Math.PI * 2);
  ctx.fill();

  // Fluffy painted clouds
  const drawCloud = (cx, cy, s) => {
    ctx.fillStyle = 'rgba(255, 253, 248, 0.92)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 58 * s, 22 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 28 * s, cy - 12 * s, 30 * s, 22 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 18 * s, cy - 16 * s, 36 * s, 24 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  drawCloud(148, 162, 1.05);
  drawCloud(325, 245, 0.85);
  drawCloud(190, 325, 0.72);

  // Distant sunny rooftops & trees silhouette (soft sage/terracotta, zero black!)
  ctx.fillStyle = '#89b497';
  ctx.beginPath();
  ctx.moveTo(0, 425);
  ctx.quadraticCurveTo(140, 368, 280, 412);
  ctx.quadraticCurveTo(410, 372, 512, 415);
  ctx.lineTo(512, 512);
  ctx.lineTo(0, 512);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#c89b79';
  ctx.fillRect(62, 424, 92, 88);
  ctx.fillStyle = '#d4b48f';
  ctx.fillRect(344, 412, 108, 100);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWallArtTexture() {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#f3ede1';
  ctx.fillRect(0, 0, 384, 512);

  // Minimalist mid-century warm abstract shapes
  ctx.fillStyle = '#e08b6a';
  ctx.beginPath();
  ctx.arc(146, 198, 92, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#4f8f96';
  ctx.beginPath();
  ctx.roundRect(128, 246, 168, 178, 84);
  ctx.fill();

  ctx.fillStyle = '#f0c451';
  ctx.beginPath();
  ctx.arc(262, 148, 44, 0, Math.PI * 2);
  ctx.fill();

  // Subtle ink brush line
  ctx.strokeStyle = '#252b38';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(86, 360);
  ctx.bezierCurveTo(148, 220, 232, 390, 304, 240);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates a dynamic CanvasTexture renderer for the green messaging app phone screen.
 * Shows: header, green voice note bubble with animated waveform bars, "AUDIO 0:14",
 * red trash/delete button, and clear bottom microphone indicator.
 */
function createPhoneScreenController() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  // Deterministic bar heights for authentic voice-note waveform
  const rng = mulberry32(7731);
  const baseHeights = Array.from({ length: 24 }, (_, i) => {
    const env = 0.35 + 0.65 * Math.sin((i / 23) * Math.PI);
    return Math.max(0.18, Math.min(1.0, (0.28 + rng() * 0.72) * env));
  });

  let lastDrawKey = '';

  const update = (frameIndex = 0, { mode = 'play', deletePress = 0 } = {}) => {
    const animStep = Math.floor(frameIndex / 2);
    const key = `${animStep}|${mode}|${Math.round(deletePress * 10)}`;
    if (key === lastDrawKey) return;
    lastDrawKey = key;

    const w = 512;
    const h = 1024;

    // App chat wallpaper (soft warm mint-beige, zero pure black)
    ctx.fillStyle = '#e7dfd3';
    ctx.fillRect(0, 0, w, h);

    // Subtle geometric wallpaper dots
    ctx.fillStyle = 'rgba(130, 152, 138, 0.14)';
    for (let y = 170; y < 860; y += 54) {
      for (let x = 28; x < 490; x += 54) {
        ctx.beginPath();
        ctx.arc(x + ((y / 54) % 2) * 18, y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Status bar & top notch area
    ctx.fillStyle = '#0e6951';
    ctx.fillRect(0, 0, w, 154);

    // Dynamic notch pill
    ctx.fillStyle = '#181e2b';
    ctx.beginPath();
    ctx.roundRect(178, 16, 156, 36, 18);
    ctx.fill();

    // Header avatar + contact name
    ctx.fillStyle = '#c8f2dc';
    ctx.beginPath();
    ctx.arc(68, 102, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0e6951';
    ctx.beginPath();
    ctx.arc(68, 94, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(68, 118, 16, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = '#f4f9f7';
    ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('MI VOZ', 118, 92);

    ctx.fillStyle = '#9ef0cc';
    ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(mode === 'mic' ? 'grabando...' : 'nota de voz', 118, 122);

    // Earlier faint incoming message bubble
    ctx.fillStyle = '#f8f8f5';
    ctx.beginPath();
    ctx.roundRect(28, 200, 320, 88, 26);
    ctx.fill();
    ctx.fillStyle = '#2f3842';
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('¡Escucha esto! 😂', 56, 245);

    // HERO GREEN VOICE NOTE BUBBLE
    const bx = 30;
    const by = 336;
    const bw = 452;
    const bh = 250;

    // Soft shadow under bubble
    ctx.fillStyle = 'rgba(24, 38, 34, 0.16)';
    ctx.beginPath();
    ctx.roundRect(bx + 6, by + 10, bw, bh, 34);
    ctx.fill();

    // Main mint-green bubble
    ctx.fillStyle = '#d1f7c4';
    ctx.strokeStyle = '#1b8a5a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 34);
    ctx.fill();
    ctx.stroke();

    // Label top left: AUDIO 0:14
    ctx.fillStyle = '#0d5e3f';
    ctx.font = '800 28px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('AUDIO 0:14', bx + 32, by + 50);

    // Playing dot
    ctx.fillStyle = mode === 'mic' ? '#e64545' : '#18a86b';
    ctx.beginPath();
    ctx.arc(bx + bw - 48, by + 48, 12 + Math.sin(frameIndex * 0.25) * 3, 0, Math.PI * 2);
    ctx.fill();

    // Play/Pause circular button
    const pCx = bx + 72;
    const pCy = by + 138;
    ctx.fillStyle = '#148f5c';
    ctx.beginPath();
    ctx.arc(pCx, pCy, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8fff9';
    if (mode === 'play') {
      // Pause bars
      ctx.fillRect(pCx - 14, pCy - 18, 10, 36);
      ctx.fillRect(pCx + 4, pCy - 18, 10, 36);
    } else {
      // Play triangle
      ctx.beginPath();
      ctx.moveTo(pCx - 10, pCy - 18);
      ctx.lineTo(pCx + 18, pCy);
      ctx.lineTo(pCx - 10, pCy + 18);
      ctx.closePath();
      ctx.fill();
    }

    // Animated green waveform bars
    const waveX = bx + 136;
    const waveY = by + 138;
    const barCount = baseHeights.length;
    const barStep = 12;
    const playProgress = ((frameIndex * 0.008) % 1);
    const activeIdx = Math.floor(playProgress * barCount);

    for (let i = 0; i < barCount; i++) {
      const pulse = 0.72 + 0.34 * Math.sin(frameIndex * 0.28 + i * 0.65);
      const bhBar = Math.max(14, baseHeights[i] * 78 * pulse);
      ctx.fillStyle = i <= activeIdx ? '#0e7850' : '#7ec9a2';
      ctx.beginPath();
      ctx.roundRect(waveX + i * barStep, waveY - bhBar * 0.5, 7, bhBar, 4);
      ctx.fill();
    }

    // Moving playback scrubber dot
    const dotX = waveX + activeIdx * barStep + 3;
    ctx.fillStyle = '#0e6951';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(dotX, waveY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Timestamp inside bubble
    const elapsedSec = Math.floor(playProgress * 14);
    ctx.fillStyle = '#2d634d';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText(`0:${String(elapsedSec).padStart(2, '0')} / 0:14`, bx + 136, by + 206);

    // Big Red Trash / Delete Button bar below voice note
    const dScale = 1 + deletePress * 0.14;
    const dx = 256;
    const dy = 708;
    ctx.save();
    ctx.translate(dx, dy);
    ctx.scale(dScale, dScale);

    ctx.fillStyle = deletePress > 0.1 ? '#ff3333' : '#e03e3e';
    ctx.strokeStyle = '#1d2433';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(-156, -54, 312, 108, 54);
    ctx.fill();
    ctx.stroke();

    // Trash can icon
    ctx.fillStyle = '#fff5f5';
    ctx.fillRect(-102, -20, 32, 38);
    ctx.fillRect(-110, -30, 48, 8);
    ctx.fillRect(-94, -38, 16, 8);
    ctx.fillStyle = deletePress > 0.1 ? '#ff3333' : '#e03e3e';
    ctx.fillRect(-93, -12, 5, 22);
    ctx.fillRect(-81, -12, 5, 22);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 32px "Poppins", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('BORRAR', -40, 4);
    ctx.restore();

    // Bottom message input bar & MIC highlight
    ctx.fillStyle = '#f5f5f2';
    ctx.beginPath();
    ctx.roundRect(24, 868, 372, 74, 37);
    ctx.fill();
    ctx.fillStyle = '#73828a';
    ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Mensaje...', 56, 906);

    // Green mic button
    ctx.fillStyle = mode === 'mic' ? '#19c27e' : '#0f765a';
    ctx.beginPath();
    ctx.arc(444, 905, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(435, 882, 18, 28, 9);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(444, 902, 14, 0, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(444, 916);
    ctx.lineTo(444, 926);
    ctx.stroke();

    // Subtle home indicator bar & bottom MIC highlight badge
    ctx.fillStyle = '#334054';
    ctx.beginPath();
    ctx.roundRect(178, 984, 156, 10, 5);
    ctx.fill();

    if (mode === 'mic') {
      ctx.strokeStyle = '#4beeff';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(142, 956, 228, 56, 28);
      ctx.stroke();
    }

    tex.needsUpdate = true;
  };

  update(0, { mode: 'play', deletePress: 0 });
  return { texture: tex, update };
}

function createEqPanelHeaderTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');

  // Deep slate glass panel (zero pure black)
  const g = ctx.createLinearGradient(0, 0, 0, 384);
  g.addColorStop(0, '#1e283b');
  g.addColorStop(1, '#141b29');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 384);

  // Subtle horizontal dB grid lines
  ctx.strokeStyle = 'rgba(130, 165, 220, 0.22)';
  ctx.lineWidth = 2;
  for (let y = 96; y <= 296; y += 50) {
    ctx.beginPath();
    ctx.moveTo(32, y);
    ctx.lineTo(480, y);
    ctx.stroke();
  }

  // Center divider
  ctx.strokeStyle = 'rgba(160, 190, 235, 0.35)';
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(256, 78);
  ctx.lineTo(256, 314);
  ctx.stroke();
  ctx.setLineDash([]);

  // Title header
  ctx.fillStyle = '#edf3ff';
  ctx.font = '800 30px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ECUALIZADOR DE VOZ', 256, 44);

  // Group labels at bottom
  ctx.fillStyle = '#ffd84a';
  ctx.font = '900 34px "Poppins", sans-serif';
  ctx.fillText('GRAVES', 142, 344);

  ctx.fillStyle = '#62ebff';
  ctx.font = '900 34px "Poppins", sans-serif';
  ctx.fillText('AGUDOS', 370, 344);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Bright, airy, modern sunlit living room (`day-interior-window` / `exterior-sunny`).
 * ZERO pure black #000000, ZERO wooden stick signs, clean matte textures.
 */
export function buildWhatsappRoom() {
  const group = new THREE.Group();
  group.name = 'set_whatsappRoom';

  // --- FLOOR (warm honey oak wood planks) ---
  const floorMat = getPaintedMaterial({
    baseColor: '#c99f72',
    accentColor: '#a67b4d',
    pattern: 'wood-planks',
    repeat: [4, 4],
    seed: 5101,
    roughness: 0.9,
    metalness: 0.0,
    grimeBottom: false,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 14), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // Cozy geometric woven rug
  const rug = new THREE.Mesh(
    new RoundedBoxGeometry(4.4, 0.025, 2.8, 2, 0.01),
    getPaintedMaterial({
      baseColor: '#dce6ea',
      accentColor: '#8eb1bd',
      pattern: 'brush',
      seed: 5102,
      roughness: 0.94,
      metalness: 0.0,
      size: 256,
      inkLines: false,
    })
  );
  rug.position.set(0, 0.012, -0.35);
  rug.receiveShadow = true;
  group.add(rug);

  // --- BRIGHT TEXTURED WALLS (high contrast against #11131a Mister Stick head!) ---
  const backWallMat = getPaintedMaterial({
    baseColor: '#ebe3d5',
    accentColor: '#dcd1be',
    pattern: 'brush',
    repeat: [2, 1],
    seed: 5103,
    roughness: 0.92,
    metalness: 0.0,
    size: 512,
    inkLines: false,
  });
  const sideWallMat = getPaintedMaterial({
    baseColor: '#dde3db',
    accentColor: '#cad2c8',
    pattern: 'brush',
    repeat: [2, 1],
    seed: 5104,
    roughness: 0.92,
    metalness: 0.0,
    size: 512,
    inkLines: false,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#9c7349', roughness: 0.88, metalness: 0.0 });

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(12.0, 5.4, 0.28), backWallMat);
  backWall.position.set(0, 2.7, -2.8);
  backWall.receiveShadow = true;
  group.add(backWall);

  const baseboard = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.22, 0.34), trimMat);
  baseboard.position.set(0, 0.11, -2.76);
  group.add(baseboard);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 5.4, 10.0), sideWallMat);
  leftWall.position.set(-4.6, 2.7, 1.5);
  leftWall.receiveShadow = true;
  group.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 5.4, 10.0), sideWallMat);
  rightWall.position.set(4.6, 2.7, 1.5);
  rightWall.receiveShadow = true;
  group.add(rightWall);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(12.0, 10.0),
    new THREE.MeshStandardMaterial({ color: '#f2eee6', roughness: 0.92, metalness: 0.0 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 5.3, 1.5);
  group.add(ceiling);

  // --- LARGE SUNLIT WINDOW ---
  const windowGroup = new THREE.Group();
  const skyTex = createSunnyWindowSkyTexture();
  const skyPane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.65, 2.05),
    new THREE.MeshBasicMaterial({ map: skyTex })
  );
  skyPane.position.set(-1.15, 2.62, -2.63);
  windowGroup.add(skyPane);

  const frameMat = new THREE.MeshStandardMaterial({ color: '#f7f5f0', roughness: 0.86, metalness: 0.0 });
  for (const [fx, fy, fw, fh] of [
    [-1.15, 3.7, 2.86, 0.14],
    [-1.15, 1.54, 2.86, 0.14],
    [-2.52, 2.62, 0.14, 2.24],
    [0.22, 2.62, 0.14, 2.24],
    [-1.15, 2.62, 0.08, 2.08],
    [-1.15, 2.62, 2.66, 0.08],
  ]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, 0.16), frameMat);
    bar.position.set(fx, fy, -2.59);
    windowGroup.add(bar);
  }

  // Soft linen curtains
  const curtainMat = getPaintedMaterial({ baseColor: '#f5efe4', accentColor: '#dfd4c1', pattern: 'brush', seed: 5107, roughness: 0.92, metalness: 0.0, inkLines: false });
  for (const cx of [-2.68, 0.38]) {
    const curt = new THREE.Mesh(new RoundedBoxGeometry(0.42, 2.68, 0.12, 2, 0.05), curtainMat);
    curt.position.set(cx, 2.46, -2.48);
    windowGroup.add(curt);
  }
  group.add(windowGroup);

  // --- FRAMED WALL ART (right of window) ---
  const artFrame = new THREE.Mesh(
    new RoundedBoxGeometry(1.18, 1.52, 0.08, 2, 0.02),
    trimMat
  );
  artFrame.position.set(1.52, 2.62, -2.62);
  addSelectiveInkOutline(artFrame, 1.022, 0x1e222d);
  group.add(artFrame);

  const artCanvas = new THREE.Mesh(
    new THREE.PlaneGeometry(1.04, 1.38),
    new THREE.MeshStandardMaterial({ map: createWallArtTexture(), roughness: 0.9, metalness: 0.0 })
  );
  artCanvas.position.set(1.52, 2.62, -2.57);
  group.add(artCanvas);

  // --- MODERN TEAL SOFA (clean seating centered back) ---
  const sofaGroup = new THREE.Group();
  sofaGroup.name = 'living_sofa';
  const sofaMat = getPaintedMaterial({
    baseColor: '#4c848c',
    accentColor: '#37676e',
    pattern: 'brush',
    seed: 5110,
    roughness: 0.92,
    metalness: 0.0,
    inkLines: false,
  });
  const oakLegMat = new THREE.MeshStandardMaterial({ color: '#9c7146', roughness: 0.88, metalness: 0.0 });

  // Sofa wooden legs
  for (const [lx, lz] of [[-1.32, -1.62], [1.32, -1.62], [-1.32, -0.95], [1.32, -0.95]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.24, 10), oakLegMat);
    leg.position.set(lx, 0.12, lz);
    sofaGroup.add(leg);
  }
  const sofaBase = new THREE.Mesh(new RoundedBoxGeometry(2.96, 0.28, 0.98, 2, 0.05), sofaMat);
  sofaBase.position.set(0, 0.34, -1.3);
  sofaBase.castShadow = true;
  sofaBase.receiveShadow = true;
  addSelectiveInkOutline(sofaBase, 1.015, 0x1b202c);
  sofaGroup.add(sofaBase);

  const sofaBack = new THREE.Mesh(new RoundedBoxGeometry(2.96, 0.72, 0.24, 3, 0.08), sofaMat);
  sofaBack.position.set(0, 0.82, -1.68);
  sofaBack.castShadow = true;
  addSelectiveInkOutline(sofaBack, 1.016, 0x1b202c);
  sofaGroup.add(sofaBack);

  for (const ax of [-1.38, 1.38]) {
    const arm = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.56, 0.94, 3, 0.08), sofaMat);
    arm.position.set(ax, 0.62, -1.28);
    arm.castShadow = true;
    addSelectiveInkOutline(arm, 1.02, 0x1b202c);
    sofaGroup.add(arm);
  }

  // Two bright throw pillows
  const pillowGold = new THREE.Mesh(
    new RoundedBoxGeometry(0.42, 0.42, 0.14, 3, 0.06),
    new THREE.MeshStandardMaterial({ color: '#f0b84b', roughness: 0.92, metalness: 0.0 })
  );
  pillowGold.position.set(-1.05, 0.72, -1.46);
  pillowGold.rotation.z = 0.18;
  addSelectiveInkOutline(pillowGold, 1.03, 0x1e222d);
  sofaGroup.add(pillowGold);

  const pillowCoral = new THREE.Mesh(
    new RoundedBoxGeometry(0.42, 0.42, 0.14, 3, 0.06),
    new THREE.MeshStandardMaterial({ color: '#d9735b', roughness: 0.92, metalness: 0.0 })
  );
  pillowCoral.position.set(1.06, 0.72, -1.46);
  pillowCoral.rotation.z = -0.16;
  addSelectiveInkOutline(pillowCoral, 1.03, 0x1e222d);
  sofaGroup.add(pillowCoral);

  group.add(sofaGroup);

  // --- LOW COFFEE TABLE (offset cleanly right-front so legs are never blocked) ---
  const tableTop = new THREE.Mesh(
    new RoundedBoxGeometry(1.15, 0.07, 0.62, 2, 0.03),
    getPaintedMaterial({ baseColor: '#c49664', accentColor: '#9e7244', pattern: 'wood-planks', seed: 5115, roughness: 0.88, metalness: 0.0 })
  );
  tableTop.position.set(1.45, 0.44, -0.35);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  addSelectiveInkOutline(tableTop, 1.022, 0x1e222d);
  group.add(tableTop);
  for (const [tx, tz] of [[1.05, -0.15], [1.85, -0.15], [1.05, -0.55], [1.85, -0.55]]) {
    const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.42, 8), oakLegMat);
    tLeg.position.set(tx, 0.21, tz);
    group.add(tLeg);
  }

  // --- WARM FLOOR LAMP (right back corner, soft glow halo) ---
  const lampGroup = new THREE.Group();
  lampGroup.position.set(2.15, 0, -1.68);
  const lampFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.06, 16), new THREE.MeshStandardMaterial({ color: '#353e4f', roughness: 0.78, metalness: 0.2 }));
  lampFoot.position.y = 0.03;
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.75, 10), new THREE.MeshStandardMaterial({ color: '#c9a152', roughness: 0.65, metalness: 0.35 }));
  lampPole.position.y = 0.9;
  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.32, 0.38, 16),
    new THREE.MeshStandardMaterial({
      color: '#fff1d1',
      emissive: '#ffb85c',
      emissiveIntensity: 0.52,
      roughness: 0.9,
      metalness: 0.0,
    })
  );
  lampShade.position.y = 1.85;
  addSelectiveInkOutline(lampShade, 1.028, 0x26201a);
  lampGroup.add(lampFoot, lampPole, lampShade);
  group.add(lampGroup);

  // --- POTTED MONSTERA / PLANT (left back corner) ---
  const plantGroup = new THREE.Group();
  plantGroup.position.set(-2.12, 0, -1.65);
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.17, 0.42, 14),
    new THREE.MeshStandardMaterial({ color: '#c86f4c', roughness: 0.92, metalness: 0.0 })
  );
  pot.position.y = 0.21;
  pot.castShadow = true;
  addSelectiveInkOutline(pot, 1.03, 0x1e222d);
  plantGroup.add(pot);

  const leafMat = new THREE.MeshStandardMaterial({ color: '#4d8f5d', roughness: 0.88, metalness: 0.0 });
  const leafAngles = [0, 0.9, 1.8, 2.7, 3.6, 4.5, 5.4];
  leafAngles.forEach((ang, idx) => {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.22 + (idx % 2) * 0.05, 10, 8), leafMat);
    leaf.scale.set(1.25, 0.35, 0.72);
    leaf.position.set(Math.cos(ang) * 0.22, 0.62 + (idx % 3) * 0.2, Math.sin(ang) * 0.22);
    leaf.rotation.z = Math.cos(ang) * -0.45;
    leaf.rotation.x = Math.sin(ang) * 0.45;
    plantGroup.add(leaf);
  });
  group.add(plantGroup);

  // --- HERO 3D SMARTPHONE (`hero_phone`) — hidden by default ---
  const phoneGroup = new THREE.Group();
  phoneGroup.name = 'hero_phone';
  phoneGroup.visible = false;
  phoneGroup.position.set(0, 1.48, 0.65);

  const phoneChassis = new THREE.Mesh(
    new RoundedBoxGeometry(0.84, 1.66, 0.095, 4, 0.07),
    new THREE.MeshStandardMaterial({ color: '#272f3d', roughness: 0.45, metalness: 0.35 })
  );
  addSelectiveInkOutline(phoneChassis, 1.028, 0x11131a);
  phoneGroup.add(phoneChassis);

  // Metallic rim highlight
  const bezel = new THREE.Mesh(
    new RoundedBoxGeometry(0.80, 1.62, 0.098, 4, 0.065),
    new THREE.MeshStandardMaterial({ color: '#1a202c', roughness: 0.52, metalness: 0.2 })
  );
  phoneGroup.add(bezel);

  const phoneScreenCtrl = createPhoneScreenController();
  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.73, 1.49),
    new THREE.MeshBasicMaterial({ map: phoneScreenCtrl.texture })
  );
  screenMesh.position.z = 0.052;
  screenMesh.name = 'phone_screen_mesh';
  phoneGroup.add(screenMesh);

  // Side buttons
  const sideBtn = new THREE.Mesh(
    new RoundedBoxGeometry(0.03, 0.22, 0.03, 2, 0.01),
    new THREE.MeshStandardMaterial({ color: '#3b465c', roughness: 0.45, metalness: 0.4 })
  );
  sideBtn.position.set(0.425, 0.24, 0);
  phoneGroup.add(sideBtn);

  // Bottom microphone grille holes (detailed for Beat 6 macro zoom!)
  const micGrille = new THREE.Group();
  micGrille.name = 'phone_mic_grille';
  micGrille.position.set(0, -0.835, 0);
  const micPlate = new THREE.Mesh(
    new RoundedBoxGeometry(0.54, 0.025, 0.075, 2, 0.008),
    new THREE.MeshStandardMaterial({ color: '#455168', roughness: 0.35, metalness: 0.55 })
  );
  micGrille.add(micPlate);
  const holeMat = new THREE.MeshBasicMaterial({ color: '#141a24' });
  const ringMat = new THREE.MeshBasicMaterial({ color: '#58ebff' });
  for (let i = -2; i <= 2; i++) {
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 10), holeMat);
    hole.position.set(i * 0.075, -0.005, 0);
    micGrille.add(hole);
  }
  // Subtle cyan glowing intake ring around central mic hole
  const micGlowRing = new THREE.Mesh(new THREE.RingGeometry(0.035, 0.052, 20), ringMat);
  micGlowRing.rotation.x = Math.PI / 2;
  micGlowRing.position.set(0, -0.016, 0.02);
  micGrille.add(micGlowRing);
  phoneGroup.add(micGrille);

  // Red delete ripple FX ring over screen button (Beat 2)
  const deleteFx = new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.23, 28),
    new THREE.MeshBasicMaterial({ color: '#ff4242', transparent: true, opacity: 0.85, side: THREE.DoubleSide })
  );
  deleteFx.name = 'hero_delete_fx';
  deleteFx.visible = false;
  deleteFx.position.set(0, -0.28, 0.068);
  phoneGroup.add(deleteFx);

  // Thin cyan air-only waves entering the bottom microphone (Beat 6 macro!)
  const phoneAirWaves = new THREE.Group();
  phoneAirWaves.name = 'phone_air_waves';
  phoneAirWaves.visible = false;
  phoneAirWaves.position.set(0, -1.06, 0.04);
  for (let i = 0; i < 4; i++) {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(0.14 + i * 0.095, 0.013, 8, 24, Math.PI * 0.72),
      new THREE.MeshBasicMaterial({ color: '#61ecff', transparent: true, opacity: 0.85 - i * 0.14 })
    );
    arc.name = `mic_wave_${i}`;
    arc.rotation.z = Math.PI * 0.14;
    arc.position.y = -0.18 - i * 0.04;
    phoneAirWaves.add(arc);
  }
  phoneGroup.add(phoneAirWaves);

  phoneGroup.userData.updatePhone = phoneScreenCtrl.update;
  group.add(phoneGroup);

  // --- TWO PHONES PROP (`two_phones_prop`) for Beat 3 ---
  const twoPhones = new THREE.Group();
  twoPhones.name = 'two_phones_prop';
  twoPhones.visible = false;
  const makeMiniPhone = (x, caseCol, rotZ) => {
    const mg = new THREE.Group();
    mg.position.set(x, 1.08, 0.28);
    mg.rotation.z = rotZ;
    const body = new THREE.Mesh(
      new RoundedBoxGeometry(0.24, 0.48, 0.04, 2, 0.025),
      new THREE.MeshStandardMaterial({ color: caseCol, roughness: 0.55, metalness: 0.2 })
    );
    addSelectiveInkOutline(body, 1.05, 0x11131a);
    const scr = new THREE.Mesh(
      new THREE.PlaneGeometry(0.19, 0.40),
      new THREE.MeshBasicMaterial({ color: '#d4f7ca' })
    );
    scr.position.z = 0.022;
    const dot = new THREE.Mesh(
      new THREE.CircleGeometry(0.032, 12),
      new THREE.MeshBasicMaterial({ color: '#148f5c' })
    );
    dot.position.set(0, 0.04, 0.025);
    mg.add(body, scr, dot);
    return mg;
  };
  twoPhones.add(makeMiniPhone(-0.46, '#2a5599', 0.24));
  twoPhones.add(makeMiniPhone(0.46, '#d95b5b', -0.22));
  group.add(twoPhones);

  // --- 3D EQUALIZER PANEL (`voice_eq_panel`) — Beat 5 & Beat 7 ---
  const eqGroup = new THREE.Group();
  eqGroup.name = 'voice_eq_panel';
  eqGroup.visible = false;
  eqGroup.position.set(0.68, 1.48, -0.32);

  const eqBody = new THREE.Mesh(
    new RoundedBoxGeometry(1.48, 1.12, 0.08, 3, 0.04),
    new THREE.MeshStandardMaterial({ color: '#20293d', roughness: 0.45, metalness: 0.25 })
  );
  addSelectiveInkOutline(eqBody, 1.028, 0x11131a);
  eqGroup.add(eqBody);

  const eqFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.36, 1.0),
    new THREE.MeshBasicMaterial({ map: createEqPanelHeaderTexture() })
  );
  eqFace.position.z = 0.044;
  eqGroup.add(eqFace);

  const eqBars = [];
  const barXPositions = [-0.46, -0.30, -0.14, 0.14, 0.30, 0.46];
  barXPositions.forEach((bx, idx) => {
    const isBass = idx < 3;
    const barMat = new THREE.MeshBasicMaterial({
      color: isBass ? '#ffd84a' : '#62ebff',
    });
    const bar = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.56, 0.045, 2, 0.015), barMat);
    bar.name = `eq_bar_${idx}`;
    bar.position.set(bx, -0.02, 0.068);
    bar.userData.isBass = isBass;
    bar.userData.idx = idx;
    eqBars.push(bar);
    eqGroup.add(bar);
  });

  // Thin shrill line overlay for Beat 7 phone drop
  const thinShrillLine = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.024),
    new THREE.MeshBasicMaterial({ color: '#78f3ff' })
  );
  thinShrillLine.name = 'eq_thin_line';
  thinShrillLine.visible = false;
  thinShrillLine.position.set(0.30, 0.20, 0.08);
  eqGroup.add(thinShrillLine);

  eqGroup.userData.updateEqualizer = (frameIndex = 0, mode = 'bassBoost') => {
    const t = frameIndex / 60;
    eqBars.forEach((bar) => {
      const idx = bar.userData.idx;
      const isBass = bar.userData.isBass;
      let level;
      if (mode === 'thinHigh') {
        if (isBass) {
          level = 0.04 + 0.02 * Math.abs(Math.sin(t * 14 + idx));
        } else {
          level = 0.18 + 0.16 * Math.abs(Math.sin(t * 18 + idx * 1.4));
        }
      } else {
        // bassBoost mode: huge glowing golden BASS bars!
        if (isBass) {
          level = 0.84 + 0.18 * Math.abs(Math.sin(t * 9.5 + idx * 0.9));
        } else {
          level = 0.42 + 0.18 * Math.abs(Math.sin(t * 8.0 + idx * 1.1));
        }
      }
      const clampedH = Math.max(0.03, level);
      bar.scale.y = clampedH;
      bar.position.y = -0.26 + clampedH * 0.28;
    });
    thinShrillLine.visible = mode === 'thinHigh';
    if (thinShrillLine.visible) {
      thinShrillLine.position.y = 0.18 + Math.sin(t * 24) * 0.02;
    }
  };
  eqGroup.userData.updateEqualizer(0, 'bassBoost');
  group.add(eqGroup);

  // --- ROOM SOUND WAVES (`air_waves_group` & `bone_waves_group`) for Beat 4 ---
  const airWaves = new THREE.Group();
  airWaves.name = 'air_waves_group';
  airWaves.visible = false;
  airWaves.position.set(0.06, 1.38, 0.26);
  for (let i = 0; i < 5; i++) {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(0.18 + i * 0.12, 0.015, 8, 28, Math.PI * 0.82),
      new THREE.MeshBasicMaterial({ color: '#58ebff', transparent: true, opacity: 0.85 - i * 0.12 })
    );
    arc.name = `room_air_wave_${i}`;
    arc.rotation.z = -Math.PI * 0.22;
    airWaves.add(arc);
  }
  group.add(airWaves);

  const boneWaves = new THREE.Group();
  boneWaves.name = 'bone_waves_group';
  boneWaves.visible = false;
  boneWaves.position.set(0, 1.0, 0.22);
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.14 + i * 0.05, 0.018, 8, 24),
      new THREE.MeshBasicMaterial({ color: '#ffd84a', transparent: true, opacity: 0.88 - i * 0.15 })
    );
    ring.name = `room_bone_wave_${i}`;
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = i * 0.16;
    boneWaves.add(ring);
  }
  group.add(boneWaves);

  return group;
}
