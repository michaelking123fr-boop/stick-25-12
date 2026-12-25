import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { getPaintedMaterial, addSelectiveInkOutline } from '../materials/painted.js';
import { mulberry32 } from '../timeline.js';

function createWinterSkyTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Rich luminous winter blue night-twilight gradient (zero pure black!)
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, '#18345e');
  g.addColorStop(0.38, '#2d5a8c');
  g.addColorStop(0.68, '#6b9cc9');
  g.addColorStop(0.88, '#c5dced');
  g.addColorStop(1.0, '#e8eef5');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Soft stars
  const rng = mulberry32(1931);
  for (let i = 0; i < 88; i++) {
    const sx = rng() * 512;
    const sy = rng() * 290;
    const sr = 0.8 + rng() * 2.2;
    ctx.fillStyle = `rgba(255, 250, 232, ${0.42 + rng() * 0.55})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBillboard1931Texture() {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Vibrant vintage crimson sunburst backdrop
  const g = ctx.createRadialGradient(384, 256, 30, 384, 256, 480);
  g.addColorStop(0, '#f03440');
  g.addColorStop(0.55, '#c41d2a');
  g.addColorStop(1, '#7d121c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 768, 512);

  // Cream starburst rays
  ctx.save();
  ctx.translate(384, 256);
  ctx.fillStyle = 'rgba(255, 224, 130, 0.16)';
  for (let i = 0; i < 18; i++) {
    ctx.rotate(Math.PI / 9);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-22, -460);
    ctx.lineTo(22, -460);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Ornate golden double border
  ctx.strokeStyle = '#ffd84a';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.roundRect(22, 22, 724, 468, 28);
  ctx.stroke();

  ctx.strokeStyle = '#fff5e0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(40, 40, 688, 432, 20);
  ctx.stroke();

  // Left typography
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff5e0';
  ctx.font = '800 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('ANUNCIO', 74, 148);
  ctx.fillText('NAVIDEÑO', 74, 192);

  ctx.fillStyle = '#ffd84a';
  ctx.font = '900 96px "Poppins", sans-serif';
  ctx.fillText('1931', 68, 302);

  ctx.fillStyle = '#fff5e0';
  ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('REFRESCO ROJO', 74, 360);

  // Right festive callout
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd84a';
  ctx.font = '900 44px "Poppins", sans-serif';
  ctx.fillText('¡MITO', 694, 196);
  ctx.fillText('O VERDAD?', 694, 248);

  ctx.fillStyle = '#fff5e0';
  ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SANTA CLÁSICO', 694, 344);

  // Decorative holly corners
  const drawHolly = (hx, hy) => {
    ctx.fillStyle = '#2a7a4b';
    ctx.beginPath();
    ctx.ellipse(hx - 16, hy, 20, 10, -0.4, 0, Math.PI * 2);
    ctx.ellipse(hx + 16, hy, 20, 10, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff3b4a';
    ctx.beginPath();
    ctx.arc(hx, hy, 7, 0, Math.PI * 2);
    ctx.arc(hx - 8, hy + 6, 6, 0, Math.PI * 2);
    ctx.arc(hx + 8, hy + 6, 6, 0, Math.PI * 2);
    ctx.fill();
  };
  drawHolly(116, 424);
  drawHolly(652, 424);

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

  // Coat
  ctx.fillStyle = suitHex;
  ctx.strokeStyle = '#1b1d24';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.roundRect(-62, -16, 124, 150, 42);
  ctx.fill();
  ctx.stroke();

  // Fur trim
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

  // Beard
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-40, -42);
  ctx.quadraticCurveTo(-48, 16, 0, 26);
  ctx.quadraticCurveTo(48, 16, 40, -42);
  ctx.quadraticCurveTo(0, -24, -40, -42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Eyes & cheeks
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

  // Hat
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

  ctx.fillStyle = '#e4efe2';
  ctx.fillRect(0, 0, 384, 512);
  ctx.fillStyle = '#fae5e1';
  ctx.fillRect(384, 0, 384, 512);

  ctx.strokeStyle = '#2a7a4b';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 356, 484);

  ctx.strokeStyle = '#c82333';
  ctx.lineWidth = 10;
  ctx.strokeRect(398, 14, 356, 484);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#205c38';
  ctx.font = '900 40px "Poppins", sans-serif';
  ctx.fillText('ANTES', 192, 72);

  ctx.fillStyle = '#a81926';
  ctx.font = '900 40px "Poppins", sans-serif';
  ctx.fillText('CLÁSICO', 576, 72);

  drawMiniSantaFigure(ctx, 192, 274, '#2d7a4a', '#edf4ed');
  drawMiniSantaFigure(ctx, 576, 274, '#cc2230', '#ffffff');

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

  const g = ctx.createLinearGradient(0, 0, 768, 0);
  g.addColorStop(0, '#eee0c1');
  g.addColorStop(0.46, '#f6ecd4');
  g.addColorStop(0.5, '#cbb68e');
  g.addColorStop(0.54, '#f6ecd4');
  g.addColorStop(1, '#e8d7b2');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 768, 512);

  ctx.strokeStyle = '#3d2f22';
  ctx.lineWidth = 8;
  ctx.strokeRect(18, 18, 352, 476);
  ctx.strokeRect(398, 18, 352, 476);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#47301e';
  ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText("HARPER'S WEEKLY", 194, 68);

  ctx.strokeStyle = '#6b4c2e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(52, 86);
  ctx.lineTo(336, 86);
  ctx.stroke();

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

  ctx.fillStyle = '#5c4632';
  ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('THOMAS NAST', 194, 290);

  ctx.fillStyle = 'rgba(92, 70, 50, 0.55)';
  for (let row = 0; row < 5; row++) {
    ctx.fillRect(62, 326 + row * 28, 264 - (row === 4 ? 72 : 0), 11);
  }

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

  const g = ctx.createRadialGradient(256, 260, 40, 256, 310, 390);
  g.addColorStop(0, '#3e668f');
  g.addColorStop(0.58, '#233b56');
  g.addColorStop(1, '#162436');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 640);

  const rng = mulberry32(8831);
  for (let i = 0; i < 42; i++) {
    ctx.fillStyle = `rgba(255, 228, 138, ${0.38 + rng() * 0.55})`;
    ctx.beginPath();
    ctx.arc(40 + rng() * 432, 40 + rng() * 420, 2 + rng() * 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const halo = ctx.createRadialGradient(256, 265, 32, 256, 265, 195);
  halo.addColorStop(0, 'rgba(255, 222, 128, 0.88)');
  halo.addColorStop(0.55, 'rgba(255, 184, 77, 0.30)');
  halo.addColorStop(1, 'rgba(255, 184, 77, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(256, 265, 195, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(256, 336);
  ctx.scale(1.42, 1.42);
  drawMiniSantaFigure(ctx, 0, 0, '#d82230', '#ffffff');
  ctx.restore();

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

function buildFestivePine(rng, scale = 1.0, decorated = true) {
  const g = new THREE.Group();
  const trunkMat = getPaintedMaterial({ baseColor: '#5c3c26', accentColor: '#3f2818', pattern: 'wood-planks', seed: Math.floor(rng() * 1000) + 12, roughness: 0.92, metalness: 0.0 });
  const pineMat = getPaintedMaterial({ baseColor: '#25613c', accentColor: '#1a472b', pattern: 'brush', seed: Math.floor(rng() * 1000) + 88, roughness: 0.92, metalness: 0.0, inkLines: false });
  const snowMat = new THREE.MeshStandardMaterial({ color: '#eef4fa', roughness: 0.92, metalness: 0.0 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 1.1, 8), trunkMat);
  trunk.position.y = 0.55;
  trunk.castShadow = true;
  g.add(trunk);

  const tiers = [
    { y: 1.55, r: 1.38, h: 1.9 },
    { y: 2.75, r: 1.08, h: 1.65 },
    { y: 3.78, r: 0.78, h: 1.4 },
    { y: 4.58, r: 0.48, h: 1.05 },
  ];
  tiers.forEach((tier, idx) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(tier.r, tier.h, 9), pineMat);
    cone.position.y = tier.y;
    cone.castShadow = true;
    g.add(cone);
    // Soft snow cap ring
    const cap = new THREE.Mesh(new THREE.ConeGeometry(tier.r * 0.62, tier.h * 0.38, 9), snowMat);
    cap.position.y = tier.y + tier.h * 0.31;
    g.add(cap);
    if (decorated && idx < 3) {
      const bulbCols = ['#ffd84a', '#ff3b4a', '#62ebff', '#fff0b3'];
      const n = 5 - idx;
      for (let b = 0; b < n; b++) {
        const ang = (b / n) * Math.PI * 2 + idx * 0.7;
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.085, 8, 8),
          new THREE.MeshBasicMaterial({ color: bulbCols[(b + idx) % bulbCols.length] })
        );
        bulb.position.set(Math.cos(ang) * tier.r * 0.82, tier.y - tier.h * 0.16, Math.sin(ang) * tier.r * 0.82);
        g.add(bulb);
      }
    }
  });

  if (decorated) {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), new THREE.MeshBasicMaterial({ color: '#ffe45c' }));
    star.position.y = 5.22;
    star.rotation.z = Math.PI / 4;
    g.add(star);
  }

  g.scale.setScalar(scale);
  return g;
}

function buildStreetLantern() {
  const g = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({ color: '#2b313e', roughness: 0.92, metalness: 0.0 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.28, 8), ironMat);
  base.position.y = 0.14;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 3.1, 8), ironMat);
  pole.position.y = 1.7;
  pole.castShadow = true;
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 10, 8),
    new THREE.MeshBasicMaterial({ color: '#ffdf88' })
  );
  globe.position.y = 3.38;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.2, 8), ironMat);
  cap.position.y = 3.58;
  g.add(base, pole, globe, cap);
  return g;
}

function buildSculptedRedBottle(scale = 1.0) {
  const g = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.32, 0.0),
    new THREE.Vector2(0.38, 0.36),
    new THREE.Vector2(0.34, 0.95),
    new THREE.Vector2(0.41, 1.38),
    new THREE.Vector2(0.36, 1.85),
    new THREE.Vector2(0.18, 2.38),
    new THREE.Vector2(0.16, 2.75),
    new THREE.Vector2(0.21, 2.82),
    new THREE.Vector2(0.0, 2.82),
  ];
  const glassMat = new THREE.MeshStandardMaterial({ color: '#d92634', roughness: 0.28, metalness: 0.12, emissive: '#590910', emissiveIntensity: 0.35 });
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), glassMat);
  addSelectiveInkOutline(body, 1.032, 0x1a1316);
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.425, 0.395, 0.48, 18),
    new THREE.MeshBasicMaterial({ color: '#fff8ee' })
  );
  label.position.y = 1.36;
  const stripe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.432, 0.418, 0.16, 18),
    new THREE.MeshBasicMaterial({ color: '#ff2a3e' })
  );
  stripe.position.y = 1.36;
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.21, 0.12, 14),
    new THREE.MeshBasicMaterial({ color: '#ffd84a' })
  );
  cap.position.y = 2.84;
  g.add(body, label, stripe, cap);
  g.scale.setScalar(scale);
  return g;
}

function buildRedDeliveryTruck() {
  const truck = new THREE.Group();
  truck.name = 'camion_rojo';

  const redMat = getPaintedMaterial({ baseColor: '#c8202f', accentColor: '#991420', pattern: 'brush', seed: 7101, roughness: 0.92, metalness: 0.0, inkLines: false });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#ffd84a', roughness: 0.65, metalness: 0.2 });
  const snowMat = new THREE.MeshStandardMaterial({ color: '#f2f6fb', roughness: 0.92, metalness: 0.0 });
  const glassMat = new THREE.MeshStandardMaterial({ color: '#8ac7f2', roughness: 0.35, metalness: 0.2 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: '#212530', roughness: 0.92, metalness: 0.0 });
  const hubMat = new THREE.MeshStandardMaterial({ color: '#eef3f9', roughness: 0.72, metalness: 0.1 });

  // Chassis base
  const chassis = new THREE.Mesh(new RoundedBoxGeometry(4.2, 0.32, 1.85, 2, 0.04), new THREE.MeshStandardMaterial({ color: '#2c3240', roughness: 0.92 }));
  chassis.position.set(0, 0.56, 0);
  chassis.castShadow = true;
  truck.add(chassis);

  // Rear cargo box
  const cargo = new THREE.Mesh(new RoundedBoxGeometry(2.65, 1.65, 1.88, 3, 0.08), redMat);
  cargo.position.set(-0.72, 1.54, 0);
  cargo.castShadow = true;
  addSelectiveInkOutline(cargo, 1.018, 0x1a1518);
  truck.add(cargo);

  // Gold side stripe + "1931" emblem
  const goldBand = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.22, 1.92), goldMat);
  goldBand.position.set(-0.72, 1.28, 0);
  truck.add(goldBand);

  const cargoSnow = new THREE.Mesh(new RoundedBoxGeometry(2.58, 0.14, 1.82, 2, 0.05), snowMat);
  cargoSnow.position.set(-0.72, 2.4, 0);
  truck.add(cargoSnow);

  // Front rounded vintage cab
  const cab = new THREE.Mesh(new RoundedBoxGeometry(1.1, 1.38, 1.66, 3, 0.09), redMat);
  cab.position.set(1.15, 1.4, 0);
  cab.castShadow = true;
  addSelectiveInkOutline(cab, 1.022, 0x1a1518);
  truck.add(cab);

  const hood = new THREE.Mesh(new RoundedBoxGeometry(0.82, 0.72, 1.46, 3, 0.08), redMat);
  hood.position.set(1.88, 1.08, 0);
  hood.castShadow = true;
  addSelectiveInkOutline(hood, 1.025, 0x1a1518);
  truck.add(hood);

  // Windshield & side window
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 1.34), glassMat);
  windshield.position.set(1.71, 1.68, 0);
  const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.48, 1.7), glassMat);
  sideWin.position.set(1.18, 1.68, 0);
  truck.add(windshield, sideWin);

  // Warm glowing headlights & gold front bumper
  for (const lz of [-0.52, 0.52]) {
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 12), new THREE.MeshBasicMaterial({ color: '#fff3a8' }));
    hl.rotation.z = Math.PI / 2;
    hl.position.set(2.3, 0.96, lz);
    truck.add(hl);
  }
  const bumper = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.18, 1.78, 2, 0.03), goldMat);
  bumper.position.set(2.32, 0.62, 0);
  truck.add(bumper);

  // 4 named wheels oriented along X travel axis so spinWheels rotates forward on Z
  const wheelCoords = [
    [1.42, 0.44, 0.94, 'wheel_fl'],
    [1.42, 0.44, -0.94, 'wheel_fr'],
    [-1.25, 0.44, 0.94, 'wheel_rl'],
    [-1.25, 0.44, -0.94, 'wheel_rr'],
  ];
  for (const [wx, wy, wz, wName] of wheelCoords) {
    const wGroup = new THREE.Group();
    wGroup.name = wName;
    wGroup.position.set(wx, wy, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.24, 16), wheelMat);
    tire.rotation.x = Math.PI / 2;
    tire.castShadow = true;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.26, 12), hubMat);
    hub.rotation.x = Math.PI / 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.28), redMat);
    wGroup.add(tire, hub, spoke);
    truck.add(wGroup);
  }

  return truck;
}

function buildSantaSleigh() {
  const sleigh = new THREE.Group();
  sleigh.name = 'trineo_santa';

  const redMat = getPaintedMaterial({ baseColor: '#c8202f', accentColor: '#991420', pattern: 'brush', seed: 7201, roughness: 0.92, metalness: 0.0, inkLines: false });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#ffd84a', roughness: 0.55, metalness: 0.3 });
  const creamMat = new THREE.MeshStandardMaterial({ color: '#f7f2e8', roughness: 0.92, metalness: 0.0 });

  // Sleigh hull
  const body = new THREE.Mesh(new RoundedBoxGeometry(2.8, 0.95, 1.55, 3, 0.14), redMat);
  body.position.set(0, 0.72, 0);
  addSelectiveInkOutline(body, 1.024, 0x1a1416);
  const backRest = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.98, 1.55, 3, 0.12), redMat);
  backRest.position.set(-1.18, 1.38, 0);
  backRest.rotation.z = 0.2;
  const trim = new THREE.Mesh(new RoundedBoxGeometry(2.88, 0.16, 1.62, 2, 0.04), goldMat);
  trim.position.set(0, 1.18, 0);
  sleigh.add(body, backRest, trim);

  // Curled golden runners
  for (const rz of [-0.72, 0.72]) {
    const rail = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.12, 0.1, 2, 0.03), goldMat);
    rail.position.set(0.15, 0.08, rz);
    const curl = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 8, 16, Math.PI * 1.15), goldMat);
    curl.position.set(1.75, 0.38, rz);
    curl.rotation.z = -Math.PI * 0.55;
    sleigh.add(rail, curl);
    for (const sx of [-0.9, 0.85]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 8), goldMat);
      strut.position.set(sx, 0.28, rz);
      sleigh.add(strut);
    }
  }

  // Front glowing golden lantern
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff2a6' }));
  lamp.position.set(1.48, 1.24, 0);
  sleigh.add(lamp);

  // Gift bag + colorful boxes
  const bag = new THREE.Mesh(new THREE.SphereGeometry(0.56, 12, 10), getPaintedMaterial({ baseColor: '#8d5b34', pattern: 'brush', seed: 7205, roughness: 0.92, inkLines: false }));
  bag.position.set(-0.62, 1.48, 0);
  const gift1 = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.42, 0.46, 2, 0.03), new THREE.MeshStandardMaterial({ color: '#2a7a4b', roughness: 0.9 }));
  gift1.position.set(-0.18, 1.38, 0.28);
  const gift2 = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.48, 0.38, 2, 0.03), goldMat);
  gift2.position.set(-0.26, 1.44, -0.32);
  sleigh.add(bag, gift1, gift2);

  // Cheerful mini Santa seated inside
  const santaTorso = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.72, 0.62, 3, 0.16), redMat);
  santaTorso.position.set(0.42, 1.44, 0);
  const santaHead = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), new THREE.MeshStandardMaterial({ color: '#f5cbb0', roughness: 0.9 }));
  santaHead.position.set(0.42, 2.02, 0);
  const beard = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), creamMat);
  beard.position.set(0.54, 1.88, 0);
  beard.scale.set(0.9, 1.1, 0.9);
  const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.56, 10), redMat);
  hatCone.position.set(0.32, 2.42, 0);
  hatCone.rotation.z = 0.28;
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), creamMat);
  pom.position.set(0.18, 2.66, 0);
  sleigh.add(santaTorso, santaHead, beard, hatCone, pom);

  return sleigh;
}

/**
 * Continuous 180m × 180m Christmas World (`santaCocaWorld`) with 3 connected zones:
 * - Zone 1 [0, 0, 0]: Snowy 1931 Plaza (giant billboard_1931, red truck camion_rojo, display santa_green_vs_red)
 * - Zone 2 [28, 0, -18]: 1863 Vintage Print Workshop (giant open magazine_1863)
 * - Zone 3 [-26, 0, -16]: Monumental Gallery Stage & Night Sky (sundblom_canvas + flying trineo_santa)
 * 100% matte (roughness: 0.92), ZERO pure black #000000, ZERO stick signs.
 */
export function buildSantaCocaWorld() {
  const group = new THREE.Group();
  group.name = 'set_santaCocaWorld';
  const rng = mulberry32(19311225);

  // --- SKY DOME & WINTER MOON ---
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(128, 24, 16),
    new THREE.MeshBasicMaterial({ map: createWinterSkyTexture(), side: THREE.BackSide, depthWrite: false })
  );
  group.add(skyDome);

  const moon = new THREE.Mesh(
    new THREE.CircleGeometry(6.2, 24),
    new THREE.MeshBasicMaterial({ color: '#fff8de' })
  );
  moon.position.set(-22, 34, -74);
  group.add(moon);

  // --- CONTINUOUS 180m × 180m SNOW GROUND ---
  const snowGroundMat = getPaintedMaterial({
    baseColor: '#dbe6f2',
    accentColor: '#c2d3e6',
    pattern: 'brush',
    repeat: [22, 22],
    seed: 7001,
    roughness: 0.92,
    metalness: 0.0,
    size: 512,
    inkLines: false,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), snowGroundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Distant snowy horizon hills ringing the 180m map
  const hillMat = new THREE.MeshStandardMaterial({ color: '#c8d8e8', roughness: 0.92, metalness: 0.0 });
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    const dist = 62 + rng() * 14;
    const h = 8 + rng() * 12;
    const r = 16 + rng() * 12;
    const hill = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), hillMat);
    hill.position.set(Math.cos(ang) * dist, h * 0.42, Math.sin(ang) * dist);
    group.add(hill);
  }

  // --- COBBLESTONE STREET & CONNECTING ROADS ---
  const cobbleMat = getPaintedMaterial({
    baseColor: '#697280',
    accentColor: '#505864',
    pattern: 'brush',
    repeat: [12, 2],
    seed: 7005,
    roughness: 0.92,
    metalness: 0.0,
    size: 512,
    inkLines: false,
  });
  const mainRoad = new THREE.Mesh(new THREE.PlaneGeometry(86, 4.4), cobbleMat);
  mainRoad.rotation.x = -Math.PI / 2;
  mainRoad.position.set(0, 0.015, -1.6);
  mainRoad.receiveShadow = true;
  group.add(mainRoad);

  // Foreground sidewalk plaza (clean high-contrast snow/stone where white sneakers pop!)
  const plazaWalk = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 6.2),
    getPaintedMaterial({ baseColor: '#cfd8e3', accentColor: '#b7c4d4', pattern: 'brush', repeat: [4, 2], seed: 7008, roughness: 0.92, metalness: 0.0, inkLines: false })
  );
  plazaWalk.rotation.x = -Math.PI / 2;
  plazaWalk.position.set(0, 0.02, 2.2);
  plazaWalk.receiveShadow = true;
  group.add(plazaWalk);

  // Connecting road east to Zone 2 [28, 0, -18]
  const pathTo1863 = new THREE.Mesh(new THREE.PlaneGeometry(34, 3.6), cobbleMat);
  pathTo1863.rotation.x = -Math.PI / 2;
  pathTo1863.rotation.z = Math.atan2(18, 28);
  pathTo1863.position.set(14, 0.012, -9.8);
  group.add(pathTo1863);

  // Connecting road west to Zone 3 [-26, 0, -16]
  const pathToGallery = new THREE.Mesh(new THREE.PlaneGeometry(32, 3.6), cobbleMat);
  pathToGallery.rotation.x = -Math.PI / 2;
  pathToGallery.rotation.z = -Math.atan2(16, 26);
  pathToGallery.position.set(-13, 0.012, -8.8);
  group.add(pathToGallery);

  // =========================================================================
  // ZONE 1: PLAZA / CALLE NEVADA DE 1931 (center [0, 0, 0])
  // =========================================================================
  const brickMat = getPaintedMaterial({ baseColor: '#9c4e3e', accentColor: '#78382c', pattern: 'brush', repeat: [4, 2], seed: 7020, roughness: 0.92, metalness: 0.0, inkLines: false });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#ece5d8', roughness: 0.92, metalness: 0.0 });
  const snowRoofMat = new THREE.MeshStandardMaterial({ color: '#f1f6fb', roughness: 0.92, metalness: 0.0 });

  // Classic 1931 building behind main road
  const bldg1 = new THREE.Mesh(new RoundedBoxGeometry(11.8, 5.2, 4.2, 2, 0.06), brickMat);
  bldg1.position.set(0, 2.6, -7.2);
  bldg1.receiveShadow = true;
  bldg1.castShadow = true;
  addSelectiveInkOutline(bldg1, 1.01, 0x1a1618);
  group.add(bldg1);

  const roofSnow = new THREE.Mesh(new RoundedBoxGeometry(12.2, 0.42, 4.5, 2, 0.08), snowRoofMat);
  roofSnow.position.set(0, 5.38, -7.2);
  group.add(roofSnow);

  // Warm glowing storefront windows
  for (const wx of [-4.0, -1.35, 1.35, 4.0]) {
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.0, 0.14), trimMat);
    winFrame.position.set(wx, 1.5, -5.08);
    const winGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.76), new THREE.MeshBasicMaterial({ color: '#ffdfa0' }));
    winGlow.position.set(wx, 1.5, -4.99);
    group.add(winFrame, winGlow);
  }

  // GIANT 5m `billboard_1931` mounted on top of the 1931 building with sculpted 3D bottle!
  const billboard = new THREE.Group();
  billboard.name = 'billboard_1931';
  billboard.position.set(0, 7.65, -5.2);
  const bbFrame = new THREE.Mesh(
    new RoundedBoxGeometry(7.2, 4.85, 0.28, 3, 0.08),
    new THREE.MeshStandardMaterial({ color: '#d4a23b', roughness: 0.6, metalness: 0.2 })
  );
  addSelectiveInkOutline(bbFrame, 1.016, 0x1a1816);
  const bbFace = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 4.45),
    new THREE.MeshBasicMaterial({ map: createBillboard1931Texture() })
  );
  bbFace.position.z = 0.15;
  // Sculpted glossy red 3D bottle rising prominently at the center of the billboard
  const giantBottle = buildSculptedRedBottle(1.18);
  giantBottle.name = 'billboard_bottle_3d';
  giantBottle.position.set(0.0, -1.38, 0.58);
  billboard.add(bbFrame, bbFace, giantBottle);
  // Steel mounting legs into roof
  for (const lx of [-2.4, 2.4]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.4, 0.24), new THREE.MeshStandardMaterial({ color: '#2e3442', roughness: 0.92 }));
    leg.position.set(lx, -3.1, -0.05);
    billboard.add(leg);
  }
  group.add(billboard);

  // `camion_rojo` — 1931 red Christmas delivery truck
  const redTruck = buildRedDeliveryTruck();
  redTruck.position.set(-8.5, 0, -1.6);
  group.add(redTruck);

  // `santa_green_vs_red` — Illuminated street showcase display comparing Green vs Red Santa
  const showcase = new THREE.Group();
  showcase.name = 'santa_green_vs_red';
  showcase.position.set(2.85, 0, -2.55);
  const sPedestal = new THREE.Mesh(new RoundedBoxGeometry(2.65, 0.62, 0.85, 2, 0.04), new THREE.MeshStandardMaterial({ color: '#2b3242', roughness: 0.92 }));
  sPedestal.position.y = 0.31;
  const sFrame = new THREE.Mesh(new RoundedBoxGeometry(2.55, 1.72, 0.22, 3, 0.04), new THREE.MeshStandardMaterial({ color: '#d4a23b', roughness: 0.6, metalness: 0.2 }));
  sFrame.position.y = 1.48;
  addSelectiveInkOutline(sFrame, 1.022, 0x11131a);
  const sFace = new THREE.Mesh(new THREE.PlaneGeometry(2.38, 1.56), new THREE.MeshBasicMaterial({ map: createSantaCompareTexture() }));
  sFace.position.set(0, 1.48, 0.12);
  const sRoof = new THREE.Mesh(new RoundedBoxGeometry(2.75, 0.18, 0.52, 2, 0.04), snowRoofMat);
  sRoof.position.y = 2.42;
  showcase.add(sPedestal, sFrame, sFace, sRoof);
  group.add(showcase);

  // Decorated pines & lanterns around Plaza 1931
  const plazaPines = [
    [-7.2, -4.6, 1.25], [-4.8, 3.8, 1.05], [6.6, -4.2, 1.32], [8.8, 2.2, 1.1],
    [-11.5, -2.5, 1.15], [11.2, -4.8, 1.2], [-12.0, 5.5, 1.0], [10.4, 6.2, 0.95],
  ];
  plazaPines.forEach(([px, pz, sc]) => {
    const p = buildFestivePine(rng, sc, true);
    p.position.set(px, 0, pz);
    group.add(p);
  });

  const lanternCoords = [
    [-3.6, 0.65], [3.6, 0.65], [-9.2, 0.65], [9.2, 0.65],
    [24.4, -15.6], [31.6, -15.6], [-22.4, -13.4], [-29.6, -13.4],
  ];
  lanternCoords.forEach(([lx, lz]) => {
    const l = buildStreetLantern();
    l.position.set(lx, 0, lz);
    group.add(l);
  });

  // =========================================================================
  // ZONE 2: TALLER ANTIGUO DE 1863 ([28, 0, -18])
  // =========================================================================
  const zone2 = new THREE.Group();
  zone2.position.set(28, 0, -18);

  const z2Square = new THREE.Mesh(new THREE.CircleGeometry(7.2, 24), cobbleMat);
  z2Square.rotation.x = -Math.PI / 2;
  z2Square.position.y = 0.018;
  zone2.add(z2Square);

  // Historic timber-brick Print Shop facade
  const shopWall = new THREE.Mesh(
    new RoundedBoxGeometry(9.2, 4.8, 3.6, 2, 0.06),
    getPaintedMaterial({ baseColor: '#7d4d32', accentColor: '#5c3621', pattern: 'wood-planks', seed: 7301, roughness: 0.92, metalness: 0.0, inkLines: false })
  );
  shopWall.position.set(0, 2.4, -5.2);
  addSelectiveInkOutline(shopWall, 1.012, 0x1e1814);
  zone2.add(shopWall);

  const shopRoof = new THREE.Mesh(new THREE.ConeGeometry(6.8, 2.5, 4), snowRoofMat);
  shopRoof.position.set(0, 6.0, -5.2);
  shopRoof.rotation.y = Math.PI / 4;
  zone2.add(shopRoof);

  for (const wx of [-2.4, 2.4]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.7), new THREE.MeshBasicMaterial({ color: '#ffd98a' }));
    win.position.set(wx, 1.8, -3.38);
    zone2.add(win);
  }

  // Drafting table & newspaper stack
  const draftTable = new THREE.Mesh(new RoundedBoxGeometry(2.2, 0.95, 1.1, 2, 0.04), new THREE.MeshStandardMaterial({ color: '#6b452a', roughness: 0.92 }));
  draftTable.position.set(-2.4, 0.48, -1.6);
  const paperStack = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.34, 0.72, 2, 0.02), new THREE.MeshStandardMaterial({ color: '#efe2c6', roughness: 0.92 }));
  paperStack.position.set(-2.4, 1.12, -1.6);
  zone2.add(draftTable, paperStack);

  // Decorative pines around Zone 2
  for (const [px, pz, sc] of [[-5.6, -2.5, 1.2], [5.8, -2.8, 1.18], [-4.8, 4.2, 0.95], [5.2, 3.8, 1.0]]) {
    const p = buildFestivePine(rng, sc, true);
    p.position.set(px, 0, pz);
    zone2.add(p);
  }
  group.add(zone2);

  // Top-level named `magazine_1863` so FilmEngine.applyPropAnims can move/rotate it cleanly across shots!
  const magazine = new THREE.Group();
  magazine.name = 'magazine_1863';
  magazine.position.set(28.4, 2.05, -19.0);
  const magCover = new THREE.Mesh(
    new RoundedBoxGeometry(3.2, 2.15, 0.16, 3, 0.04),
    new THREE.MeshStandardMaterial({ color: '#5c3c22', roughness: 0.92 })
  );
  addSelectiveInkOutline(magCover, 1.022, 0x161412);
  const magPages = new THREE.Mesh(
    new THREE.PlaneGeometry(3.0, 1.98),
    new THREE.MeshBasicMaterial({ map: createMagazine1863Texture() })
  );
  magPages.position.z = 0.09;
  magazine.add(magCover, magPages);
  group.add(magazine);

  // =========================================================================
  // ZONE 3: GALERÍA MONUMENTAL / CIELO NOCTURNO ([-26, 0, -16])
  // =========================================================================
  const zone3 = new THREE.Group();
  zone3.position.set(-26, 0, -16);

  const stage = new THREE.Mesh(
    new THREE.CylinderGeometry(5.2, 5.6, 0.24, 24),
    getPaintedMaterial({ baseColor: '#dfd7c5', accentColor: '#c7bba3', pattern: 'brush', seed: 7401, roughness: 0.92, metalness: 0.0, inkLines: false })
  );
  stage.position.y = 0.12;
  stage.receiveShadow = true;
  zone3.add(stage);

  // Warm golden bollards around gallery stage
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.85, 8), new THREE.MeshStandardMaterial({ color: '#2b3240', roughness: 0.92 }));
    bollard.position.set(Math.cos(ang) * 4.7, 0.54, Math.sin(ang) * 4.7);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: '#ffe47a' }));
    tip.position.set(Math.cos(ang) * 4.7, 1.0, Math.sin(ang) * 4.7);
    zone3.add(bollard, tip);
  }

  for (const [px, pz, sc] of [[-5.8, -3.6, 1.35], [5.8, -3.6, 1.3], [-5.2, 3.8, 1.1], [5.4, 3.5, 1.1]]) {
    const p = buildFestivePine(rng, sc, true);
    p.position.set(px, 0, pz);
    zone3.add(p);
  }
  group.add(zone3);

  // Top-level monumental `sundblom_canvas` gilded easel
  const sundblom = new THREE.Group();
  sundblom.name = 'sundblom_canvas';
  sundblom.position.set(-25.8, 2.55, -18.2);
  const legMat = new THREE.MeshStandardMaterial({ color: '#6b452a', roughness: 0.92 });
  for (const [ex, rz] of [[-1.1, -0.14], [1.1, 0.14]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 4.4, 8), legMat);
    leg.position.set(ex, -1.0, -0.25);
    leg.rotation.z = rz;
    sundblom.add(leg);
  }
  const cFrame = new THREE.Mesh(
    new RoundedBoxGeometry(2.95, 3.65, 0.22, 3, 0.06),
    new THREE.MeshStandardMaterial({ color: '#f2c144', roughness: 0.45, metalness: 0.35 })
  );
  addSelectiveInkOutline(cFrame, 1.022, 0x1e1912);
  const cArt = new THREE.Mesh(
    new THREE.PlaneGeometry(2.64, 3.32),
    new THREE.MeshBasicMaterial({ map: createSundblomCanvasTexture() })
  );
  cArt.position.z = 0.12;
  sundblom.add(cFrame, cArt);
  group.add(sundblom);

  // Flying `trineo_santa` in the winter night sky
  const sleigh = buildSantaSleigh();
  sleigh.position.set(-14, 7.2, -10.5);
  group.add(sleigh);

  // Scatter outer forest pines across the 180m × 180m winter world
  for (let i = 0; i < 48; i++) {
    const ang = rng() * Math.PI * 2;
    const dist = 22 + rng() * 36;
    const tx = Math.cos(ang) * dist;
    const tz = Math.sin(ang) * dist;
    // Keep the 3 active zones clear
    if (Math.hypot(tx, tz) < 13) continue;
    if (Math.hypot(tx - 28, tz + 18) < 9.5) continue;
    if (Math.hypot(tx + 26, tz + 16) < 9.5) continue;
    const pine = buildFestivePine(rng, 0.95 + rng() * 0.85, i % 4 === 0);
    pine.position.set(tx, 0, tz);
    group.add(pine);
  }

  return group;
}
