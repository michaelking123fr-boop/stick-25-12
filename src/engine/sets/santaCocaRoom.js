import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { getPaintedMaterial, addSelectiveInkOutline } from '../materials/painted.js';
import { mulberry32 } from '../timeline.js';

function createWinterWindowSkyTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Crisp bright winter twilight-blue sky with soft golden horizon glow
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#3a75b8');
  g.addColorStop(0.55, '#7cb4e2');
  g.addColorStop(0.85, '#dceeff');
  g.addColorStop(1, '#fff3dc');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Soft winter sun/moon halo
  const halo = ctx.createRadialGradient(365, 118, 12, 365, 118, 130);
  halo.addColorStop(0, 'rgba(255, 250, 228, 0.96)');
  halo.addColorStop(0.45, 'rgba(255, 232, 178, 0.42)');
  halo.addColorStop(1, 'rgba(255, 232, 178, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(365, 118, 130, 0, Math.PI * 2);
  ctx.fill();

  // Distant snowy hills
  ctx.fillStyle = '#d8e7f4';
  ctx.beginPath();
  ctx.moveTo(0, 410);
  ctx.quadraticCurveTo(130, 345, 260, 395);
  ctx.quadraticCurveTo(395, 348, 512, 398);
  ctx.lineTo(512, 512);
  ctx.lineTo(0, 512);
  ctx.closePath();
  ctx.fill();

  // Soft snowy pines along horizon
  const drawPine = (px, py, s) => {
    ctx.fillStyle = '#3c6e5c';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(px, py - (52 + i * 24) * s);
      ctx.lineTo(px - (28 - i * 5) * s, py - i * 18 * s);
      ctx.lineTo(px + (28 - i * 5) * s, py - i * 18 * s);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#f2f7fc';
    ctx.beginPath();
    ctx.moveTo(px, py - 102 * s);
    ctx.lineTo(px - 10 * s, py - 78 * s);
    ctx.lineTo(px + 10 * s, py - 78 * s);
    ctx.closePath();
    ctx.fill();
  };
  drawPine(74, 416, 0.9);
  drawPine(150, 424, 0.72);
  drawPine(370, 412, 0.95);
  drawPine(445, 426, 0.78);

  // Foreground snow bank
  ctx.fillStyle = '#f3f8fc';
  ctx.beginPath();
  ctx.moveTo(0, 440);
  ctx.quadraticCurveTo(210, 418, 512, 448);
  ctx.lineTo(512, 512);
  ctx.lineTo(0, 512);
  ctx.closePath();
  ctx.fill();

  // Painted gentle snowflakes
  const rng = mulberry32(1931);
  for (let i = 0; i < 48; i++) {
    const sx = rng() * 512;
    const sy = rng() * 410;
    const sr = 2.5 + rng() * 5.2;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.48 + rng() * 0.45})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSodaAdTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 680;
  const ctx = c.getContext('2d');

  // Rich vintage crimson poster backdrop
  const g = ctx.createRadialGradient(256, 290, 40, 256, 320, 420);
  g.addColorStop(0, '#e3343e');
  g.addColorStop(0.55, '#b81d2a');
  g.addColorStop(1, '#7e121c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 680);

  // Vintage cream sunburst rays
  ctx.save();
  ctx.translate(256, 296);
  ctx.fillStyle = 'rgba(255, 224, 130, 0.14)';
  for (let i = 0; i < 16; i++) {
    ctx.rotate(Math.PI / 8);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-26, -420);
    ctx.lineTo(26, -420);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Ornate cream/gold inner border
  ctx.strokeStyle = '#ffd84a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.roundRect(24, 24, 464, 632, 24);
  ctx.stroke();

  ctx.strokeStyle = '#fff5e0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(40, 40, 432, 600, 18);
  ctx.stroke();

  // Top banner ribbon
  ctx.fillStyle = '#fff5e0';
  ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ANUNCIO NAVIDEÑO', 256, 94);

  ctx.fillStyle = '#ffd84a';
  ctx.font = '900 44px "Poppins", sans-serif';
  ctx.fillText('REFRESCO ROJO', 256, 146);

  // Glossy painted classic red contour bottle silhouette in center
  ctx.save();
  ctx.translate(256, 355);
  // Soft glow behind bottle
  const bglow = ctx.createRadialGradient(0, -10, 20, 0, -10, 155);
  bglow.addColorStop(0, 'rgba(255, 232, 160, 0.55)');
  bglow.addColorStop(1, 'rgba(255, 232, 160, 0)');
  ctx.fillStyle = bglow;
  ctx.beginPath();
  ctx.arc(0, -10, 155, 0, Math.PI * 2);
  ctx.fill();

  // Bottle outline
  ctx.fillStyle = '#fff8ee';
  ctx.strokeStyle = '#3b1116';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-22, -162);
  ctx.lineTo(22, -162);
  ctx.lineTo(22, -135);
  ctx.bezierCurveTo(22, -98, 56, -68, 58, -22);
  ctx.bezierCurveTo(60, 28, 44, 52, 54, 118);
  ctx.quadraticCurveTo(56, 152, 26, 158);
  ctx.lineTo(-26, 158);
  ctx.quadraticCurveTo(-56, 152, -54, 118);
  ctx.bezierCurveTo(-44, 52, -60, 28, -58, -22);
  ctx.bezierCurveTo(-56, -68, -22, -98, -22, -135);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark cola liquid fill inside glass
  ctx.fillStyle = '#69191f';
  ctx.beginPath();
  ctx.moveTo(-46, -24);
  ctx.bezierCurveTo(-48, 26, -34, 50, -43, 114);
  ctx.quadraticCurveTo(-45, 140, -22, 144);
  ctx.lineTo(22, 144);
  ctx.quadraticCurveTo(45, 140, 43, 114);
  ctx.bezierCurveTo(34, 50, 48, 26, 46, -24);
  ctx.closePath();
  ctx.fill();

  // Bright red vintage label wrap
  ctx.fillStyle = '#ff2a3e';
  ctx.fillRect(-54, -22, 108, 62);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-46, 18);
  ctx.quadraticCurveTo(0, -8, 46, 18);
  ctx.stroke();

  // Cap
  ctx.fillStyle = '#ffd84a';
  ctx.fillRect(-26, -172, 52, 16);
  ctx.strokeStyle = '#3b1116';
  ctx.lineWidth = 5;
  ctx.strokeRect(-26, -172, 52, 16);

  // Specular highlight stripe
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.roundRect(-34, -80, 14, 185, 8);
  ctx.fill();
  ctx.restore();

  // Bold 1931 ribbon badge at bottom
  ctx.fillStyle = '#ffd84a';
  ctx.strokeStyle = '#3b1116';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.roundRect(110, 526, 292, 86, 43);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#3b1116';
  ctx.font = '900 58px "Poppins", sans-serif';
  ctx.fillText('1931', 256, 590);

  // Holly accents at corners
  const drawHolly = (hx, hy) => {
    ctx.fillStyle = '#2a7a4b';
    ctx.beginPath();
    ctx.ellipse(hx - 14, hy, 18, 9, -0.5, 0, Math.PI * 2);
    ctx.ellipse(hx + 14, hy, 18, 9, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff3b4a';
    ctx.beginPath();
    ctx.arc(hx, hy, 7, 0, Math.PI * 2);
    ctx.arc(hx - 7, hy + 6, 6, 0, Math.PI * 2);
    ctx.arc(hx + 7, hy + 6, 6, 0, Math.PI * 2);
    ctx.fill();
  };
  drawHolly(78, 568);
  drawHolly(434, 568);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function drawMiniSantaFigure(ctx, cx, cy, suitHex, trimHex) {
  ctx.save();
  ctx.translate(cx, cy);

  // Boots
  ctx.fillStyle = '#2a201c';
  ctx.beginPath();
  ctx.roundRect(-48, 128, 38, 22, 8);
  ctx.roundRect(10, 128, 38, 22, 8);
  ctx.fill();

  // Coat body
  ctx.fillStyle = suitHex;
  ctx.strokeStyle = '#1b1d24';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.roundRect(-62, -16, 124, 150, 42);
  ctx.fill();
  ctx.stroke();

  // White fur trim + center stripe
  ctx.fillStyle = trimHex;
  ctx.fillRect(-62, 114, 124, 22);
  ctx.fillRect(-12, -10, 24, 134);

  // Belt & gold buckle
  ctx.fillStyle = '#22242c';
  ctx.fillRect(-62, 58, 124, 22);
  ctx.fillStyle = '#ffd84a';
  ctx.fillRect(-20, 54, 40, 30);
  ctx.fillStyle = '#22242c';
  ctx.fillRect(-10, 62, 20, 14);

  // Arms
  ctx.fillStyle = suitHex;
  ctx.beginPath();
  ctx.roundRect(-84, -4, 30, 88, 14);
  ctx.roundRect(54, -4, 30, 88, 14);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = '#f5cbb0';
  ctx.beginPath();
  ctx.arc(0, -48, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Fluffy beard
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-40, -42);
  ctx.quadraticCurveTo(-48, 16, 0, 26);
  ctx.quadraticCurveTo(48, 16, 40, -42);
  ctx.quadraticCurveTo(0, -24, -40, -42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rosy eyes & smile
  ctx.fillStyle = '#1d222e';
  ctx.beginPath();
  ctx.arc(-15, -56, 5, 0, Math.PI * 2);
  ctx.arc(15, -56, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e58882';
  ctx.beginPath();
  ctx.arc(-24, -44, 6, 0, Math.PI * 2);
  ctx.arc(24, -44, 6, 0, Math.PI * 2);
  ctx.fill();

  // Pointed hat
  ctx.fillStyle = suitHex;
  ctx.beginPath();
  ctx.moveTo(-44, -76);
  ctx.quadraticCurveTo(-6, -158, 52, -138);
  ctx.lineTo(44, -76);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = trimHex;
  ctx.beginPath();
  ctx.roundRect(-48, -88, 96, 20, 10);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(54, -134, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function createSantaCompareTexture() {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Left half: warm sage cream (Green Santa side)
  ctx.fillStyle = '#e6efe4';
  ctx.fillRect(0, 0, 384, 512);
  // Right half: warm festive cream (Red Santa side)
  ctx.fillStyle = '#f9e6e2';
  ctx.fillRect(384, 0, 384, 512);

  // Subtle decorative border per side
  ctx.strokeStyle = '#2d7a4a';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 356, 484);

  ctx.strokeStyle = '#c82333';
  ctx.lineWidth = 10;
  ctx.strokeRect(398, 14, 356, 484);

  // Header labels
  ctx.textAlign = 'center';
  ctx.fillStyle = '#235e3a';
  ctx.font = '900 40px "Poppins", sans-serif';
  ctx.fillText('ANTES', 192, 72);

  ctx.fillStyle = '#a81926';
  ctx.font = '900 40px "Poppins", sans-serif';
  ctx.fillText('CLÁSICO', 576, 72);

  // Mini Santas
  drawMiniSantaFigure(ctx, 192, 274, '#2d7a4a', '#edf4ed');
  drawMiniSantaFigure(ctx, 576, 274, '#cc2230', '#ffffff');

  // Center VS badge
  ctx.fillStyle = '#ffd84a';
  ctx.strokeStyle = '#1b1d24';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(384, 260, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1b1d24';
  ctx.font = '900 32px "Poppins", sans-serif';
  ctx.fillText('VS', 384, 271);

  // Bottom tags
  ctx.fillStyle = '#2d7a4a';
  ctx.beginPath();
  ctx.roundRect(76, 434, 232, 46, 23);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('MITO VERDE', 192, 465);

  ctx.fillStyle = '#cc2230';
  ctx.beginPath();
  ctx.roundRect(460, 434, 232, 46, 23);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText('TRAJE ROJO', 576, 465);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createMagazine1863Texture() {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Aged parchment open spread
  const g = ctx.createLinearGradient(0, 0, 768, 0);
  g.addColorStop(0, '#eee0c1');
  g.addColorStop(0.46, '#f6ecd4');
  g.addColorStop(0.5, '#cbb68e');
  g.addColorStop(0.54, '#f6ecd4');
  g.addColorStop(1, '#e8d7b2');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 768, 512);

  // Outer inked frame
  ctx.strokeStyle = '#3d2f22';
  ctx.lineWidth = 8;
  ctx.strokeRect(18, 18, 352, 476);
  ctx.strokeRect(398, 18, 352, 476);

  // Left page: vintage engraving article + giant "1863"
  ctx.textAlign = 'center';
  ctx.fillStyle = '#47301e';
  ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('HARPER\'S WEEKLY', 194, 68);

  ctx.strokeStyle = '#6b4c2e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(52, 86);
  ctx.lineTo(336, 86);
  ctx.stroke();

  // Giant golden-crimson year badge
  ctx.fillStyle = '#a81e28';
  ctx.strokeStyle = '#3a2216';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(62, 118, 264, 122, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fff3cf';
  ctx.font = '900 84px "Poppins", sans-serif';
  ctx.fillText('1863', 194, 206);

  // Faux vintage printed columns
  ctx.fillStyle = '#5c4632';
  ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('THOMAS NAST', 194, 290);

  ctx.fillStyle = 'rgba(92, 70, 50, 0.55)';
  for (let row = 0; row < 5; row++) {
    ctx.fillRect(62, 326 + row * 28, 264 - (row === 4 ? 72 : 0), 11);
  }

  // Right page: painted illustration of red Santa with big white beard
  const pGrad = ctx.createRadialGradient(574, 230, 30, 574, 250, 185);
  pGrad.addColorStop(0, '#fff4dc');
  pGrad.addColorStop(1, '#d9c59e');
  ctx.fillStyle = pGrad;
  ctx.fillRect(422, 46, 304, 372);
  ctx.strokeStyle = '#5a3d24';
  ctx.lineWidth = 5;
  ctx.strokeRect(422, 46, 304, 372);

  drawMiniSantaFigure(ctx, 574, 252, '#c8202f', '#ffffff');

  ctx.fillStyle = '#3b2414';
  ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('¡68 AÑOS ANTES!', 574, 456);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createSundblomCanvasTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext('2d');

  // Warm museum spotlight canvas backdrop
  const g = ctx.createRadialGradient(256, 260, 40, 256, 310, 390);
  g.addColorStop(0, '#3a5d82');
  g.addColorStop(0.58, '#233a54');
  g.addColorStop(1, '#162436');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 640);

  // Soft twinkling golden stars in painting
  const rng = mulberry32(8831);
  for (let i = 0; i < 36; i++) {
    ctx.fillStyle = `rgba(255, 228, 138, ${0.35 + rng() * 0.55})`;
    ctx.beginPath();
    ctx.arc(40 + rng() * 432, 40 + rng() * 420, 2 + rng() * 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Warm radiant halo behind jolly Santa portrait
  const halo = ctx.createRadialGradient(256, 265, 32, 256, 265, 195);
  halo.addColorStop(0, 'rgba(255, 222, 128, 0.85)');
  halo.addColorStop(0.55, 'rgba(255, 184, 77, 0.28)');
  halo.addColorStop(1, 'rgba(255, 184, 77, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(256, 265, 195, 0, Math.PI * 2);
  ctx.fill();

  // Giant jolly classic Santa bust
  ctx.save();
  ctx.translate(256, 336);
  ctx.scale(1.42, 1.42);
  drawMiniSantaFigure(ctx, 0, 0, '#d82230', '#ffffff');
  ctx.restore();

  // Bottom golden plaque
  ctx.fillStyle = '#ffd84a';
  ctx.strokeStyle = '#3d2812';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.roundRect(62, 530, 388, 76, 18);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#2d1c0d';
  ctx.font = '900 28px "Poppins", sans-serif';
  ctx.fillText('HADDON SUNDBLOM', 256, 566);
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText('1931 · RETRATO CLÁSICO', 256, 592);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Cozy, sunlit festive Christmas living room (`santaCocaRoom`).
 * High contrast against Mister Stick (#11131a), bright red hoodie, diamond chain & white sneakers.
 * ZERO pure black #000000, ZERO wooden stick signs.
 */
export function buildSantaCocaRoom() {
  const group = new THREE.Group();
  group.name = 'set_santaCocaRoom';

  // --- WARM HONEY OAK WOOD FLOOR ---
  const floorMat = getPaintedMaterial({
    baseColor: '#c48f5c',
    accentColor: '#9b6c3f',
    pattern: 'wood-planks',
    repeat: [5, 4],
    seed: 6101,
    roughness: 0.9,
    metalness: 0.0,
    grimeBottom: false,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // Festive crimson & cream woven rug
  const rugOuter = new THREE.Mesh(
    new RoundedBoxGeometry(5.0, 0.022, 3.2, 2, 0.01),
    getPaintedMaterial({ baseColor: '#a62c36', accentColor: '#7e1e26', pattern: 'brush', seed: 6102, roughness: 0.94, metalness: 0.0, inkLines: false })
  );
  rugOuter.position.set(0, 0.011, -0.2);
  rugOuter.receiveShadow = true;
  group.add(rugOuter);

  const rugInner = new THREE.Mesh(
    new RoundedBoxGeometry(4.35, 0.025, 2.58, 2, 0.01),
    getPaintedMaterial({ baseColor: '#efe2c8', accentColor: '#d9c49d', pattern: 'brush', seed: 6103, roughness: 0.94, metalness: 0.0, inkLines: false })
  );
  rugInner.position.set(0, 0.013, -0.2);
  rugInner.receiveShadow = true;
  group.add(rugInner);

  // --- BRIGHT FESTIVE CREAM & SAGE WALLS ---
  const backWallMat = getPaintedMaterial({
    baseColor: '#efe5d4',
    accentColor: '#dfd1ba',
    pattern: 'brush',
    repeat: [2, 1],
    seed: 6104,
    roughness: 0.92,
    metalness: 0.0,
    size: 512,
    inkLines: false,
  });
  const sideWallMat = getPaintedMaterial({
    baseColor: '#dce3d7',
    accentColor: '#c7d1c1',
    pattern: 'brush',
    repeat: [2, 1],
    seed: 6105,
    roughness: 0.92,
    metalness: 0.0,
    size: 512,
    inkLines: false,
  });
  const woodTrimMat = new THREE.MeshStandardMaterial({ color: '#8f5e36', roughness: 0.88, metalness: 0.0 });

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(13.6, 6.4, 0.28), backWallMat);
  backWall.position.set(0, 3.2, -3.0);
  backWall.receiveShadow = true;
  group.add(backWall);

  const baseboard = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.24, 0.34), woodTrimMat);
  baseboard.position.set(0, 0.12, -2.96);
  group.add(baseboard);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 6.4, 12.0), sideWallMat);
  leftWall.position.set(-5.6, 3.2, 2.2);
  leftWall.receiveShadow = true;
  group.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 6.4, 12.0), sideWallMat);
  rightWall.position.set(5.6, 3.2, 2.2);
  rightWall.receiveShadow = true;
  group.add(rightWall);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(13.6, 12.0),
    new THREE.MeshStandardMaterial({ color: '#f5efe3', roughness: 0.92, metalness: 0.0 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 6.2, 2.2);
  group.add(ceiling);

  // --- SNOWY WINTER WINDOW (left back wall) ---
  const windowGroup = new THREE.Group();
  const skyTex = createWinterWindowSkyTexture();
  const skyPane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.45, 2.0),
    new THREE.MeshBasicMaterial({ map: skyTex })
  );
  skyPane.position.set(-1.95, 2.75, -2.84);
  windowGroup.add(skyPane);

  const frameMat = new THREE.MeshStandardMaterial({ color: '#f8f5ee', roughness: 0.86, metalness: 0.0 });
  for (const [fx, fy, fw, fh] of [
    [-1.95, 3.8, 2.66, 0.14],
    [-1.95, 1.7, 2.66, 0.14],
    [-3.22, 2.75, 0.14, 2.2],
    [-0.68, 2.75, 0.14, 2.2],
    [-1.95, 2.75, 0.08, 2.02],
    [-1.95, 2.75, 2.46, 0.08],
  ]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, 0.16), frameMat);
    bar.position.set(fx, fy, -2.8);
    windowGroup.add(bar);
  }
  // Cozy burgundy velvet curtains
  const curtainMat = getPaintedMaterial({ baseColor: '#9e2632', accentColor: '#761822', pattern: 'brush', seed: 6108, roughness: 0.92, metalness: 0.0, inkLines: false });
  for (const cx of [-3.38, -0.52]) {
    const curt = new THREE.Mesh(new RoundedBoxGeometry(0.38, 2.65, 0.12, 2, 0.05), curtainMat);
    curt.position.set(cx, 2.6, -2.68);
    windowGroup.add(curt);
  }
  group.add(windowGroup);

  // --- COZY BRICK FIREPLACE WITH FLICKERING FIRE & STOCKINGS (center back wall) ---
  const hearth = new THREE.Group();
  hearth.position.set(0.65, 0, -2.48);
  const brickMat = getPaintedMaterial({ baseColor: '#a6513f', accentColor: '#7d392b', pattern: 'brush', seed: 6112, roughness: 0.92, metalness: 0.0, inkLines: false });
  const mantleMat = new THREE.MeshStandardMaterial({ color: '#f3ece0', roughness: 0.88, metalness: 0.0 });

  const body = new THREE.Mesh(new RoundedBoxGeometry(1.9, 1.48, 0.72, 2, 0.03), brickMat);
  body.position.y = 0.74;
  body.castShadow = true;
  body.receiveShadow = true;
  addSelectiveInkOutline(body, 1.018, 0x1d1a1a);
  hearth.add(body);

  const chimney = new THREE.Mesh(new RoundedBoxGeometry(1.22, 3.6, 0.56, 2, 0.02), brickMat);
  chimney.position.set(0, 3.2, -0.06);
  hearth.add(chimney);

  const mantle = new THREE.Mesh(new RoundedBoxGeometry(2.18, 0.14, 0.88, 2, 0.03), mantleMat);
  mantle.position.y = 1.54;
  addSelectiveInkOutline(mantle, 1.018, 0x1e1a18);
  hearth.add(mantle);

  // Deep warm dark firebox interior (never #000000)
  const firebox = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.92, 0.36),
    new THREE.MeshStandardMaterial({ color: '#2b1c18', roughness: 0.96, metalness: 0.0 })
  );
  firebox.position.set(0, 0.48, 0.22);
  hearth.add(firebox);

  // Flickering fire flames (automatically animated by FilmEngine via name 'campfire_flames'!)
  const flames = new THREE.Group();
  flames.name = 'campfire_flames';
  flames.position.set(0, 0.22, 0.30);
  const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.48, 7), new THREE.MeshBasicMaterial({ color: '#ff8a2a' }));
  f1.position.set(-0.08, 0.18, 0);
  const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 7), new THREE.MeshBasicMaterial({ color: '#ffd84a' }));
  f2.position.set(0.08, 0.16, 0.02);
  const f3 = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 7), new THREE.MeshBasicMaterial({ color: '#fff2a6' }));
  f3.position.set(0, 0.14, 0.04);
  flames.add(f1, f2, f3);
  hearth.add(flames);

  // Garland & Christmas stockings on mantel
  const garlandMat = new THREE.MeshStandardMaterial({ color: '#2c6e44', roughness: 0.9, metalness: 0.0 });
  for (let i = -4; i <= 4; i++) {
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), garlandMat);
    tuft.position.set(i * 0.22, 1.62 - Math.abs(i) * 0.02, 0.44);
    hearth.add(tuft);
  }
  const lightCols = ['#ffd84a', '#ff4757', '#5ce6ff', '#ffd84a'];
  for (let i = -3; i <= 3; i++) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), new THREE.MeshBasicMaterial({ color: lightCols[(i + 4) % lightCols.length] }));
    bulb.position.set(i * 0.26, 1.59, 0.52);
    hearth.add(bulb);
  }
  for (const [sx, col] of [[-0.56, '#c82333'], [0, '#2a7a4b'], [0.56, '#c82333']]) {
    const sock = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.32, 0.06, 2, 0.025), new THREE.MeshStandardMaterial({ color: col, roughness: 0.92 }));
    sock.position.set(sx, 1.28, 0.46);
    const cuff = new THREE.Mesh(new RoundedBoxGeometry(0.19, 0.09, 0.08, 2, 0.02), new THREE.MeshStandardMaterial({ color: '#fff8ec', roughness: 0.9 }));
    cuff.position.set(sx, 1.44, 0.47);
    hearth.add(sock, cuff);
  }
  group.add(hearth);

  // --- FESTIVE 3D CHRISTMAS TREE (right back corner) ---
  const treeGroup = new THREE.Group();
  treeGroup.name = 'christmas_tree';
  treeGroup.position.set(2.38, 0, -1.78);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 0.55, 10), woodTrimMat);
  trunk.position.y = 0.27;
  treeGroup.add(trunk);

  const pineMat = getPaintedMaterial({ baseColor: '#25693d', accentColor: '#1b4f2d', pattern: 'brush', seed: 6120, roughness: 0.9, metalness: 0.0, inkLines: false });
  const tiers = [
    { y: 1.05, r: 1.05, h: 1.25 },
    { y: 1.78, r: 0.84, h: 1.1 },
    { y: 2.42, r: 0.62, h: 0.95 },
    { y: 2.98, r: 0.38, h: 0.72 },
  ];
  tiers.forEach((tier) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(tier.r, tier.h, 12), pineMat);
    cone.position.y = tier.y;
    cone.castShadow = true;
    addSelectiveInkOutline(cone, 1.022, 0x16241b);
    treeGroup.add(cone);
  });

  // Glowing golden star topper
  const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.22, 0),
    new THREE.MeshBasicMaterial({ color: '#ffe45c' })
  );
  star.position.y = 3.44;
  star.rotation.z = Math.PI / 4;
  treeGroup.add(star);

  // Colorful baubles & fairy lights
  const baubleCols = ['#ff2a4b', '#ffd84a', '#5ce6ff', '#ffffff', '#ff6b35'];
  const rngTree = mulberry32(1225);
  for (let i = 0; i < 26; i++) {
    const ang = (i / 26) * Math.PI * 6 + rngTree() * 0.4;
    const hRatio = i / 26;
    const y = 0.68 + hRatio * 2.25;
    const r = (1.0 - hRatio * 0.68) * 0.92;
    const bCol = baubleCols[i % baubleCols.length];
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.068 + (i % 3 === 0 ? 0.015 : 0), 10, 8),
      new THREE.MeshBasicMaterial({ color: bCol })
    );
    ball.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
    treeGroup.add(ball);
  }

  // Wrapped gift boxes under the tree
  const gifts = [
    { x: -0.62, z: 0.42, w: 0.46, h: 0.34, d: 0.42, c: '#c82333', rib: '#ffd84a' },
    { x: 0.32, z: 0.56, w: 0.38, h: 0.44, d: 0.36, c: '#ffd84a', rib: '#c82333' },
    { x: -0.18, z: 0.72, w: 0.34, h: 0.24, d: 0.32, c: '#2a7a4b', rib: '#ffffff' },
  ];
  gifts.forEach((gf) => {
    const box = new THREE.Mesh(new RoundedBoxGeometry(gf.w, gf.h, gf.d, 2, 0.025), new THREE.MeshStandardMaterial({ color: gf.c, roughness: 0.88 }));
    box.position.set(gf.x, gf.h * 0.5, gf.z);
    box.castShadow = true;
    addSelectiveInkOutline(box, 1.03, 0x1a1c24);
    const rib = new THREE.Mesh(new THREE.BoxGeometry(gf.w + 0.02, gf.h + 0.02, gf.d * 0.22), new THREE.MeshStandardMaterial({ color: gf.rib, roughness: 0.82 }));
    rib.position.copy(box.position);
    treeGroup.add(box, rib);
  });
  group.add(treeGroup);

  // --- COZY SOFA (offset left-back so foreground stays clean for full-body sneakers!) ---
  const sofaGroup = new THREE.Group();
  sofaGroup.position.set(-1.35, 0, -1.65);
  const sofaMat = getPaintedMaterial({ baseColor: '#2e6f5b', accentColor: '#205242', pattern: 'brush', seed: 6130, roughness: 0.92, metalness: 0.0, inkLines: false });
  const sofaBase = new THREE.Mesh(new RoundedBoxGeometry(2.35, 0.28, 0.88, 2, 0.05), sofaMat);
  sofaBase.position.y = 0.34;
  sofaBase.castShadow = true;
  sofaBase.receiveShadow = true;
  addSelectiveInkOutline(sofaBase, 1.016, 0x1a2026);
  const sofaBack = new THREE.Mesh(new RoundedBoxGeometry(2.35, 0.68, 0.22, 3, 0.07), sofaMat);
  sofaBack.position.set(0, 0.8, -0.35);
  addSelectiveInkOutline(sofaBack, 1.018, 0x1a2026);
  const pillowRed = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.38, 0.14, 3, 0.05), new THREE.MeshStandardMaterial({ color: '#cc2936', roughness: 0.9 }));
  pillowRed.position.set(-0.76, 0.7, -0.14);
  pillowRed.rotation.z = 0.16;
  const pillowGold = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.38, 0.14, 3, 0.05), new THREE.MeshStandardMaterial({ color: '#ffd84a', roughness: 0.9 }));
  pillowGold.position.set(0.76, 0.7, -0.14);
  pillowGold.rotation.z = -0.14;
  sofaGroup.add(sofaBase, sofaBack, pillowRed, pillowGold);
  group.add(sofaGroup);

  // --- WARM BRASS FLOOR LAMP (far left corner) ---
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-2.95, 0, -1.78);
  const lampFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.06, 14), new THREE.MeshStandardMaterial({ color: '#3b4252', roughness: 0.78 }));
  lampFoot.position.y = 0.03;
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.8, 10), new THREE.MeshStandardMaterial({ color: '#d4a84f', roughness: 0.62 }));
  lampPole.position.y = 0.92;
  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.32, 0.38, 14),
    new THREE.MeshStandardMaterial({ color: '#fff2cf', emissive: '#ffbd5c', emissiveIntensity: 0.55, roughness: 0.9 })
  );
  lampShade.position.y = 1.9;
  addSelectiveInkOutline(lampShade, 1.028, 0x26201a);
  lampGroup.add(lampFoot, lampPole, lampShade);
  group.add(lampGroup);

  // --- SIDE TABLE WITH STEAMING COCOA MUG (right-mid background) ---
  const sideTable = new THREE.Group();
  sideTable.position.set(1.52, 0, -0.78);
  const tableTop = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.06, 0.52, 2, 0.025), woodTrimMat);
  tableTop.position.y = 0.48;
  tableTop.castShadow = true;
  addSelectiveInkOutline(tableTop, 1.025, 0x1e222d);
  sideTable.add(tableTop);
  for (const [lx, lz] of [[-0.28, -0.18], [0.28, -0.18], [-0.28, 0.18], [0.28, 0.18]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.46, 8), woodTrimMat);
    leg.position.set(lx, 0.23, lz);
    sideTable.add(leg);
  }
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.14, 12), new THREE.MeshStandardMaterial({ color: '#d82838', roughness: 0.72 }));
  mug.position.set(0, 0.58, 0);
  sideTable.add(mug);
  const steamGroup = new THREE.Group();
  steamGroup.name = 'coffee_steam';
  steamGroup.position.set(0, 0.4, 0);
  for (let i = 0; i < 3; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), new THREE.MeshBasicMaterial({ color: '#fff8ec', transparent: true, opacity: 0.5 }));
    steamGroup.add(puff);
  }
  sideTable.add(steamGroup);
  group.add(sideTable);

  // =========================================================================
  // 4 NAMED 3D HERO STORY PROPS (animated deterministically via shot.props)
  // =========================================================================

  // 1. `soda_ad_board` — Vintage 1931 red Christmas soda poster board
  const sodaAd = new THREE.Group();
  sodaAd.name = 'soda_ad_board';
  sodaAd.visible = false;
  sodaAd.position.set(0.55, 1.56, 0.1);
  const sodaFrame = new THREE.Mesh(
    new RoundedBoxGeometry(1.36, 1.78, 0.09, 3, 0.04),
    new THREE.MeshStandardMaterial({ color: '#d4a23b', roughness: 0.45, metalness: 0.35 })
  );
  addSelectiveInkOutline(sodaFrame, 1.024, 0x1a1c24);
  const sodaFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.22, 1.62),
    new THREE.MeshBasicMaterial({ map: createSodaAdTexture() })
  );
  sodaFace.position.z = 0.049;
  sodaAd.add(sodaFrame, sodaFace);
  group.add(sodaAd);

  // 2. `santa_green_vs_red` — Floating 3D split comparison board (Green vs Red Santa)
  const compareBoard = new THREE.Group();
  compareBoard.name = 'santa_green_vs_red';
  compareBoard.visible = false;
  compareBoard.position.set(0.45, 1.58, -0.15);
  const cmpFrame = new THREE.Mesh(
    new RoundedBoxGeometry(1.94, 1.32, 0.085, 3, 0.04),
    new THREE.MeshStandardMaterial({ color: '#2b3242', roughness: 0.48, metalness: 0.25 })
  );
  addSelectiveInkOutline(cmpFrame, 1.022, 0x11131a);
  const cmpFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.82, 1.2),
    new THREE.MeshBasicMaterial({ map: createSantaCompareTexture() })
  );
  cmpFace.position.z = 0.046;
  compareBoard.add(cmpFrame, cmpFace);
  group.add(compareBoard);

  // 3. `magazine_1863` — Open vintage 1863 illustrated magazine
  const magazine = new THREE.Group();
  magazine.name = 'magazine_1863';
  magazine.visible = false;
  magazine.position.set(0.35, 1.48, 0.15);
  const magCover = new THREE.Mesh(
    new RoundedBoxGeometry(1.82, 1.24, 0.075, 3, 0.03),
    new THREE.MeshStandardMaterial({ color: '#5c3c22', roughness: 0.85 })
  );
  addSelectiveInkOutline(magCover, 1.024, 0x161412);
  const magPages = new THREE.Mesh(
    new THREE.PlaneGeometry(1.72, 1.14),
    new THREE.MeshBasicMaterial({ map: createMagazine1863Texture() })
  );
  magPages.position.z = 0.042;
  magazine.add(magCover, magPages);
  group.add(magazine);

  // 4. `sundblom_canvas` — Gilded wooden easel holding illuminated Sundblom Santa portrait
  const sundblom = new THREE.Group();
  sundblom.name = 'sundblom_canvas';
  sundblom.visible = false;
  sundblom.position.set(0.55, 1.55, -0.1);
  // Subtle ornate wooden easel legs behind canvas
  for (const [ex, rz] of [[-0.52, -0.16], [0.52, 0.16]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 2.25, 8), woodTrimMat);
    leg.position.set(ex, -0.45, -0.12);
    leg.rotation.z = rz;
    sundblom.add(leg);
  }
  const backLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.03, 2.15, 8), woodTrimMat);
  backLeg.position.set(0, -0.45, -0.58);
  backLeg.rotation.x = 0.32;
  sundblom.add(backLeg);

  const canvasFrame = new THREE.Mesh(
    new RoundedBoxGeometry(1.48, 1.82, 0.095, 3, 0.04),
    new THREE.MeshStandardMaterial({ color: '#f2c144', roughness: 0.38, metalness: 0.48 })
  );
  addSelectiveInkOutline(canvasFrame, 1.025, 0x1e1912);
  const canvasArt = new THREE.Mesh(
    new THREE.PlaneGeometry(1.30, 1.62),
    new THREE.MeshBasicMaterial({ map: createSundblomCanvasTexture() })
  );
  canvasArt.position.z = 0.052;
  sundblom.add(canvasFrame, canvasArt);
  group.add(sundblom);

  return group;
}
