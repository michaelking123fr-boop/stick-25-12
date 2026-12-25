import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

function createDiagnosticBackdropTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Rich luminous sapphire diagnostic backdrop (ZERO pure black #000000!)
  const g = ctx.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, '#182b5c');
  g.addColorStop(0.5, '#223d7a');
  g.addColorStop(1, '#1a2f63');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 1024);

  // Soft radial acoustic halo in center
  const halo = ctx.createRadialGradient(256, 460, 24, 256, 460, 290);
  halo.addColorStop(0, 'rgba(66, 178, 255, 0.25)');
  halo.addColorStop(0.55, 'rgba(42, 118, 212, 0.12)');
  halo.addColorStop(1, 'rgba(24, 43, 92, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 512, 1024);

  // Subtle concentric sonar/acoustic grid rings
  ctx.strokeStyle = 'rgba(130, 210, 255, 0.16)';
  ctx.lineWidth = 2;
  for (let r = 80; r <= 340; r += 65) {
    ctx.beginPath();
    ctx.arc(256, 460, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Subtle blueprint crosshair
  ctx.strokeStyle = 'rgba(130, 210, 255, 0.10)';
  ctx.beginPath();
  ctx.moveTo(0, 460);
  ctx.lineTo(512, 460);
  ctx.moveTo(256, 120);
  ctx.lineTo(256, 860);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createProfileBrainTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  // Soft warm pink glow
  const glow = ctx.createRadialGradient(128, 120, 18, 128, 120, 116);
  glow.addColorStop(0, 'rgba(255, 112, 178, 0.52)');
  glow.addColorStop(1, 'rgba(255, 112, 178, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 256, 256);

  // Side-profile brain shape
  ctx.fillStyle = '#ff85b9';
  ctx.strokeStyle = '#63183d';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(122, 118, 72, 54, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cerebellum bump
  ctx.fillStyle = '#f06ba6';
  ctx.beginPath();
  ctx.ellipse(76, 160, 28, 22, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Brain stem
  ctx.fillStyle = '#f28bb8';
  ctx.beginPath();
  ctx.roundRect(102, 166, 24, 42, 10);
  ctx.fill();
  ctx.stroke();

  // Stylized folds
  ctx.strokeStyle = '#8c2254';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const folds = [
    [76, 108, 106, 86, 134, 104],
    [136, 98, 158, 86, 174, 110],
    [68, 136, 104, 120, 146, 134],
    [102, 156, 132, 142, 168, 148],
  ];
  for (const [x1, y1, cx1, cy1, x2, y2] of folds) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cx1, cy1, x2, y2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMismatchBadgeTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  ctx.fillStyle = 'rgba(255, 59, 69, 0.92)';
  ctx.strokeStyle = '#fff3e8';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(128, 128, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 132px "Poppins", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('≠', 128, 134);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Dedicated X-Ray Bone Conduction Acoustic Stage (`skullSoundCross`).
 * Shows:
 * - Translucent sapphire head/torso profile of heroFlow (with subtle backwards cap silhouette!)
 * - Glowing golden skull cranium, jawbone & inner ear cochlea vibrating toward the ear
 * - External cyan air sound-waves traveling OUTSIDE mouth -> outer ear
 * - Golden bone-conduction vibration rings traveling UP the neck & jaw -> inner ear
 * - Optional brain red alert halo & ≠ mismatch symbol for Beat 7!
 */
export function buildSkullSoundCross() {
  const group = new THREE.Group();
  group.name = 'set_skullSoundCross';

  // Diagnostic curved backdrop
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ map: createDiagnosticBackdropTexture() })
  );
  backdrop.position.set(0, 3.0, -3.2);
  group.add(backdrop);

  // Subtle grounded studio disc floor
  const floorMat = new THREE.MeshStandardMaterial({
    color: '#223663',
    roughness: 0.9,
    metalness: 0.05,
  });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(7.5, 42), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(1.18, 1.24, 48),
    new THREE.MeshBasicMaterial({ color: '#56c2ff', transparent: true, opacity: 0.45 })
  );
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.y = 0.012;
  group.add(floorRing);

  // --- DEDICATED SIDE-PROFILE SKULL & BONE CONDUCTION MODEL (`skull_profile_model`) ---
  const model = new THREE.Group();
  model.name = 'skull_profile_model';
  model.visible = false;
  model.position.set(0, 1.26, 0.08);

  // Translucent cyan X-ray shell materials
  const shellMat = new THREE.MeshStandardMaterial({
    color: '#38b6ff',
    emissive: '#1478ff',
    emissiveIntensity: 0.55,
    transparent: true,
    opacity: 0.28,
    roughness: 0.25,
    metalness: 0.1,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // Translucent neck & shoulders silhouette
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.62, 18), shellMat);
  neck.position.set(-0.08, -0.52, 0);
  model.add(neck);

  const shoulders = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.48, 0.42, 4, 0.16), shellMat);
  shoulders.position.set(-0.08, -0.92, 0);
  model.add(shoulders);

  // Translucent head outer profile (facing RIGHT)
  const headDome = new THREE.Mesh(new THREE.SphereGeometry(0.56, 28, 24), shellMat);
  headDome.scale.set(1.06, 0.98, 0.72);
  headDome.position.set(0, 0.06, 0);
  model.add(headDome);

  // Subtle nose & chin contour facing right
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 12), shellMat);
  nose.rotation.z = -Math.PI * 0.46;
  nose.position.set(0.60, 0.02, 0);
  model.add(nose);

  // Subtle backwards cap silhouette so viewers recognize heroFlow immediately!
  const capMat = new THREE.MeshStandardMaterial({
    color: '#5ec8ff',
    transparent: true,
    opacity: 0.24,
    roughness: 0.4,
    depthWrite: false,
  });
  const capDome = new THREE.Mesh(new THREE.SphereGeometry(0.54, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.48), capMat);
  capDome.position.set(-0.02, 0.16, 0);
  model.add(capDome);
  const backBrim = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.055, 0.48, 2, 0.02), capMat);
  backBrim.position.set(-0.56, 0.22, 0);
  backBrim.rotation.z = 0.16;
  model.add(backBrim);

  // --- GLOWING GOLDEN SKULL CRANIUM, JAW & INNER EAR ---
  const goldBoneMat = new THREE.MeshStandardMaterial({
    color: '#ffe066',
    emissive: '#ffaa1d',
    emissiveIntensity: 0.85,
    roughness: 0.3,
    metalness: 0.2,
  });
  const goldBrightMat = new THREE.MeshBasicMaterial({ color: '#fff19c' });

  // Inner golden cranium arc
  const craniumArc = new THREE.Mesh(
    new THREE.TorusGeometry(0.36, 0.048, 10, 28, Math.PI * 1.18),
    goldBoneMat
  );
  craniumArc.position.set(-0.03, 0.14, 0.04);
  craniumArc.rotation.z = Math.PI * 0.12;
  model.add(craniumArc);

  // Cheekbone / upper jaw arch
  const maxilla = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.12, 0.14, 2, 0.04), goldBoneMat);
  maxilla.position.set(0.28, -0.06, 0.04);
  model.add(maxilla);

  // Vibrating lower jawbone (`gold_jawbone`)
  const jawGroup = new THREE.Group();
  jawGroup.name = 'gold_jawbone';
  jawGroup.position.set(0.06, -0.18, 0.05);
  const jawBack = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.28, 0.14, 2, 0.04), goldBoneMat);
  jawBack.position.set(-0.08, 0.02, 0);
  jawBack.rotation.z = 0.24;
  const jawBottom = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.095, 0.14, 2, 0.035), goldBoneMat);
  jawBottom.position.set(0.10, -0.08, 0);
  jawBottom.rotation.z = -0.10;
  // Crisp little teeth hints
  for (let i = 0; i < 3; i++) {
    const tooth = new THREE.Mesh(new RoundedBoxGeometry(0.045, 0.06, 0.08, 2, 0.015), goldBrightMat);
    tooth.position.set(0.14 + i * 0.058, 0.01, 0.03);
    jawGroup.add(tooth);
  }
  jawGroup.add(jawBack, jawBottom);
  model.add(jawGroup);

  // Golden Spine / Vocal Tract segments in neck
  for (let i = 0; i < 5; i++) {
    const vert = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.065, 0.12, 2, 0.02), goldBoneMat);
    vert.position.set(-0.10, -0.28 - i * 0.12, 0.03);
    model.add(vert);
  }

  // Golden Inner Ear / Cochlea spiral right at the ear position
  const innerEar = new THREE.Group();
  innerEar.name = 'inner_ear_cochlea';
  innerEar.position.set(-0.22, 0.0, 0.12);
  const cochleaOuter = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.026, 8, 20), goldBrightMat);
  const cochleaInner = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffcb3d' }));
  innerEar.add(cochleaOuter, cochleaInner);
  model.add(innerEar);

  // Subtle translucent pink folded brain inside cranium (`profile_brain`)
  const brainMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.46),
    new THREE.MeshBasicMaterial({ map: createProfileBrainTexture(), transparent: true, side: THREE.DoubleSide, depthWrite: false })
  );
  brainMesh.name = 'profile_brain';
  brainMesh.position.set(-0.04, 0.22, 0.11);
  model.add(brainMesh);

  // Soft red alert ring around brain (hidden by default, shown Beat 7!)
  const brainAlarm = new THREE.Mesh(
    new THREE.RingGeometry(0.28, 0.35, 32),
    new THREE.MeshBasicMaterial({ color: '#ff424e', transparent: true, opacity: 0.78, side: THREE.DoubleSide })
  );
  brainAlarm.name = 'profile_brain_alarm';
  brainAlarm.visible = false;
  brainAlarm.position.set(-0.04, 0.22, 0.12);
  model.add(brainAlarm);

  // Crisp ≠ mismatch symbol badge floating upper-right of brain (Beat 7)
  const mismatchBadge = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.42),
    new THREE.MeshBasicMaterial({ map: createMismatchBadgeTexture(), transparent: true, side: THREE.DoubleSide })
  );
  mismatchBadge.name = 'profile_mismatch_badge';
  mismatchBadge.visible = false;
  mismatchBadge.position.set(0.48, 0.56, 0.22);
  model.add(mismatchBadge);

  // --- PULSING GOLDEN BONE-CONDUCTION WAVES (jaw & neck -> inner ear) ---
  const boneRings = new THREE.Group();
  boneRings.name = 'profile_bone_waves';
  for (let i = 0; i < 5; i++) {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(0.08 + i * 0.055, 0.017, 8, 24),
      new THREE.MeshBasicMaterial({ color: '#ffd84a', transparent: true, opacity: 0.9 - i * 0.12 })
    );
    r.name = `bone_ring_${i}`;
    r.position.set(-0.14 + i * 0.018, -0.22 + i * 0.055, 0.16);
    boneRings.add(r);
  }
  model.add(boneRings);

  // Rising golden neck pulses
  const neckPulses = new THREE.Group();
  neckPulses.name = 'profile_neck_pulses';
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.018, 8, 20),
      new THREE.MeshBasicMaterial({ color: '#ffcb47', transparent: true, opacity: 0.85 })
    );
    p.name = `neck_pulse_${i}`;
    p.rotation.x = Math.PI * 0.5;
    p.position.set(-0.08, -0.78 + i * 0.22, 0.06);
    neckPulses.add(p);
  }
  model.add(neckPulses);

  // --- EXTERNAL CYAN AIR WAVES (traveling outside mouth -> outer ear!) ---
  const airArcs = new THREE.Group();
  airArcs.name = 'profile_air_waves';
  for (let i = 0; i < 5; i++) {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(0.14 + i * 0.09, 0.014, 8, 22, Math.PI * 0.85),
      new THREE.MeshBasicMaterial({ color: '#5cebff', transparent: true, opacity: 0.88 - i * 0.12 })
    );
    arc.name = `air_arc_${i}`;
    arc.position.set(0.62, -0.14, 0.14);
    arc.rotation.z = -Math.PI * 0.28;
    airArcs.add(arc);
  }
  model.add(airArcs);

  model.userData.updateSkullProfile = (frameIndex = 0, { vibrate = true, showAir = true, showBone = true, mismatch = false } = {}) => {
    const t = frameIndex / 60;
    if (vibrate) {
      jawGroup.position.y = -0.18 + Math.sin(t * 28) * 0.018;
      jawGroup.rotation.z = Math.sin(t * 22) * 0.045;
      innerEar.scale.setScalar(1.0 + 0.14 * Math.abs(Math.sin(t * 16)));
    } else {
      jawGroup.position.y = -0.18;
      jawGroup.rotation.z = 0;
      innerEar.scale.setScalar(1.0);
    }

    boneRings.visible = showBone;
    if (showBone) {
      boneRings.children.forEach((r, idx) => {
        const cyc = (t * 1.6 + idx * 0.2) % 1;
        r.scale.setScalar(0.55 + cyc * 1.25);
        r.position.set(
          THREE.MathUtils.lerp(0.08, -0.22, cyc),
          THREE.MathUtils.lerp(-0.26, 0.0, cyc),
          0.16
        );
        r.material.opacity = (1 - cyc) * 0.92;
      });
    }

    neckPulses.visible = showBone;
    if (showBone) {
      neckPulses.children.forEach((p, idx) => {
        const cyc = (t * 1.25 + idx * 0.25) % 1;
        p.position.y = -0.82 + cyc * 0.78;
        p.scale.setScalar(0.85 + Math.sin(cyc * Math.PI) * 0.45);
        p.material.opacity = Math.sin(cyc * Math.PI) * 0.9;
      });
    }

    airArcs.visible = showAir;
    if (showAir) {
      airArcs.children.forEach((arc, idx) => {
        const cyc = (t * 1.15 + idx * 0.2) % 1;
        arc.position.set(
          THREE.MathUtils.lerp(0.58, 0.92, cyc),
          THREE.MathUtils.lerp(-0.14, 0.04, cyc),
          0.14
        );
        arc.scale.setScalar(0.55 + cyc * 1.15);
        arc.material.opacity = (1 - cyc) * 0.88;
      });
    }

    brainAlarm.visible = mismatch;
    mismatchBadge.visible = mismatch;
    if (mismatch) {
      const pulse = 0.92 + 0.14 * Math.abs(Math.sin(t * 10));
      brainAlarm.scale.setScalar(pulse);
      mismatchBadge.scale.setScalar(0.95 + 0.1 * Math.sin(t * 12));
    }
  };

  group.add(model);

  return group;
}
