// 原创双体太阳风帆滑翔艇 Sunskiff 2.0：弧形胡桃木双体浮筒、黄铜船首、太阳织纹主帆、双层等离子尾焰
import { PHYSICS, SPAWN, WORLD, PALETTE } from './config.js';
import { sampleHeight, sampleNormal } from './terrain.js';
import { clamp } from './noise.js';
import { getTimberTex, getSailTex } from './textures.js';

export function createVehicle(scene) {
  const root = new THREE.Group();
  root.name = 'SunskiffVehicle';
  const tiltGroup = new THREE.Group();
  root.add(tiltGroup);

  const woodMat = new THREE.MeshStandardMaterial({ map: getTimberTex('#6e4123'), roughness: 0.52, metalness: 0.1 });
  const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xf4e8ce, roughness: 0.44, metalness: 0.14 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9a83f, roughness: 0.28, metalness: 0.68 });
  const sailMat = new THREE.MeshStandardMaterial({ map: getSailTex('#1a8d9e', '#fff0c9', '#f0a630'), roughness: 0.5, side: THREE.DoubleSide });
  const wingSailMat = new THREE.MeshStandardMaterial({ map: getSailTex('#e6a230', '#fff4d4', '#1a8d9e'), roughness: 0.48, side: THREE.DoubleSide });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x22303b, roughness: 0.5, metalness: 0.5 });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0x56fff5 });
  const runeMat = new THREE.MeshBasicMaterial({ color: 0x5ef7ee });

  // 双体流线浮筒船身与镀金船首冲角
  const flamesOuter = [];
  const flamesInner = [];
  const flameOuterMat = new THREE.MeshBasicMaterial({
    color: 0x4ef5eb, transparent: true, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const flameInnerMat = new THREE.MeshBasicMaterial({
    color: 0xfff3c4, transparent: true, opacity: 0.88, depthWrite: false, blending: THREE.AdditiveBlending,
  });

  for (const side of [-1, 1]) {
    const px = side * 1.24;
    const pontoon = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.56, 4.7), woodMat);
    pontoon.position.set(px, 0.3, 0.12);
    pontoon.castShadow = true;
    pontoon.receiveShadow = true;
    tiltGroup.add(pontoon);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.14, 4.8), ivoryMat);
    trim.position.set(px, 0.58, 0.12);
    tiltGroup.add(trim);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.65, 5), brassMat);
    nose.rotation.x = Math.PI * 0.5;
    nose.position.set(px, 0.36, 3.22);
    nose.castShadow = true;
    tiltGroup.add(nose);

    const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 1.05, 12), brassMat);
    cowl.rotation.x = Math.PI * 0.5;
    cowl.position.set(px, 0.42, -2.35);
    tiltGroup.add(cowl);

    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.38, 12), darkMat);
    nozzle.rotation.x = Math.PI * 0.5;
    nozzle.position.set(px, 0.42, -2.85);
    tiltGroup.add(nozzle);

    const core = new THREE.Mesh(new THREE.CircleGeometry(0.29, 12), glowMat);
    core.rotation.y = Math.PI;
    core.position.set(px, 0.42, -3.05);
    tiltGroup.add(core);

    const fOut = new THREE.Mesh(new THREE.ConeGeometry(0.38, 3.4, 10), flameOuterMat);
    fOut.rotation.x = -Math.PI * 0.5;
    fOut.position.set(px, 0.42, -4.6);
    tiltGroup.add(fOut);
    flamesOuter.push(fOut);

    const fIn = new THREE.Mesh(new THREE.ConeGeometry(0.2, 2.2, 8), flameInnerMat);
    fIn.rotation.x = -Math.PI * 0.5;
    fIn.position.set(px, 0.42, -4.1);
    tiltGroup.add(fIn);
    flamesInner.push(fIn);
  }

  // 横梁拱桥甲板与发光符文带
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.42, 3.7), ivoryMat);
  deck.position.set(0, 0.52, -0.08);
  deck.castShadow = true;
  tiltGroup.add(deck);
  const deckWood = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 3.3), woodMat);
  deckWood.position.set(0, 0.74, -0.1);
  tiltGroup.add(deckWood);
  const runeStrip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 3.0), runeMat);
  runeStrip.position.set(0, 0.76, -0.1);
  tiltGroup.add(runeStrip);

  const bowLamp = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), new THREE.MeshBasicMaterial({ color: 0xffe48a }));
  bowLamp.position.set(0, 1.05, 1.85);
  tiltGroup.add(bowLamp);

  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(1.52, 0.56, 1.35),
    new THREE.MeshStandardMaterial({ color: 0x9ef0f7, roughness: 0.12, metalness: 0.35, transparent: true, opacity: 0.74 })
  );
  canopy.position.set(0, 1.04, 0.85);
  canopy.rotation.x = -0.34;
  tiltGroup.add(canopy);

  // 高耸弧形太阳帆（织纹帆布 + 太阳徽记）
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 4.0, 8), darkMat);
  mast.position.set(0, 2.55, -0.58);
  mast.rotation.x = -0.22;
  mast.castShadow = true;
  tiltGroup.add(mast);

  const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.5, 6), brassMat);
  yard.rotation.z = Math.PI * 0.5;
  yard.position.set(0, 1.25, -0.45);
  tiltGroup.add(yard);

  const sailShape = new THREE.Shape();
  sailShape.moveTo(0, 0);
  sailShape.quadraticCurveTo(2.35, 1.65, 0.62, 3.85);
  sailShape.lineTo(-0.42, 0.3);
  sailShape.closePath();
  const sailGeom = new THREE.ShapeGeometry(sailShape, 12);
  sailGeom.computeBoundingBox();
  const sPos = sailGeom.attributes.position;
  const sUv = sailGeom.attributes.uv;
  for (let i = 0; i < sPos.count; i++) {
    sUv.setXY(i, (sPos.getX(i) + 0.5) / 2.9, sPos.getY(i) / 3.9);
  }
  const sail = new THREE.Mesh(sailGeom, sailMat);
  sail.position.set(-0.1, 1.0, -0.36);
  sail.rotation.y = Math.PI * 0.28;
  sail.rotation.x = -0.15;
  sail.castShadow = true;
  tiltGroup.add(sail);

  // 副翼金帆增强斜后方空气动力学张力
  for (const side of [-1, 1]) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.12, 2.0), wingSailMat);
    fin.position.set(side * 1.62, 0.96, -1.2);
    fin.rotation.z = side * 0.32;
    fin.rotation.y = -side * 0.18;
    fin.castShadow = true;
    tiltGroup.add(fin);
  }

  // 乘骑主角剪影
  const rider = new THREE.Group();
  const rBody = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.88, 8), new THREE.MeshStandardMaterial({ color: PALETTE.tunic }));
  rBody.position.y = 1.08;
  rider.add(rBody);
  const rCape = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.02, 0.08), new THREE.MeshStandardMaterial({ color: PALETTE.cloak }));
  rCape.position.set(0, 1.12, -0.38);
  rCape.rotation.x = 0.62;
  rider.add(rCape);
  const rHead = new THREE.Mesh(new THREE.SphereGeometry(0.27, 10, 10), new THREE.MeshStandardMaterial({ color: 0xf2c8a2 }));
  rHead.position.y = 1.72;
  rider.add(rHead);
  const rBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.08, 12), ivoryMat);
  rBrim.position.y = 1.94;
  rider.add(rBrim);
  const rHat = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.44, 10), new THREE.MeshStandardMaterial({ color: PALETTE.cloak }));
  rHat.position.y = 2.18;
  rider.add(rHat);
  rider.position.set(0, 0.14, -0.22);
  rider.visible = false;
  tiltGroup.add(rider);

  // 艇底柔和悬浮光环
  const hoverRing = new THREE.Mesh(
    new THREE.RingGeometry(1.18, 2.05, 28),
    new THREE.MeshBasicMaterial({ color: 0x48f5eb, transparent: true, opacity: 0.36, side: THREE.DoubleSide, depthWrite: false })
  );
  hoverRing.rotation.x = -Math.PI * 0.5;
  hoverRing.position.y = -0.78;
  root.add(hoverRing);

  const startY = sampleHeight(SPAWN.vehicleX, SPAWN.vehicleZ) + PHYSICS.vehicleHoverHeight;
  const state = {
    x: SPAWN.vehicleX, y: startY, z: SPAWN.vehicleZ, yaw: SPAWN.vehicleYaw,
    speed: 0, boostEnergy: 100, boosting: false, occupied: false,
    bank: 0, pitch: 0, overWater: false, root, rider,
  };
  root.position.set(state.x, state.y, state.z);
  root.rotation.y = state.yaw;
  scene.add(root);

  function setFlameLength(len, scaleXZ) {
    for (let i = 0; i < flamesOuter.length; i++) {
      flamesOuter[i].scale.set(scaleXZ, len, scaleXZ);
      flamesOuter[i].position.z = -3.05 - len * 1.48;
      flamesInner[i].scale.set(scaleXZ * 0.9, len * 0.88, scaleXZ * 0.9);
      flamesInner[i].position.z = -3.02 - len * 0.92;
    }
  }

  function update(dt, time, input, vfx) {
    rider.visible = state.occupied;
    let steer = 0;
    if (state.occupied) {
      if (input.left) steer += 1;
      if (input.right) steer -= 1;
      const throttle = (input.forward ? 1 : 0) - (input.backward ? 0.65 : 0);
      state.boosting = input.boost && throttle > 0 && state.boostEnergy > 6;
      state.boostEnergy = state.boosting ? Math.max(0, state.boostEnergy - dt * 32) : Math.min(100, state.boostEnergy + dt * 20);
      const maxSpd = state.boosting ? PHYSICS.vehicleBoostSpeed : PHYSICS.vehicleMaxSpeed;
      if (throttle !== 0) {
        state.speed = clamp(state.speed + throttle * (state.boosting ? PHYSICS.vehicleAccel * 1.65 : PHYSICS.vehicleAccel) * dt, -10, maxSpd);
      } else {
        state.speed *= Math.pow(0.18, dt);
        if (Math.abs(state.speed) < 0.08) state.speed = 0;
      }
      const turnScale = clamp(Math.abs(state.speed) / 8, 0.35, 1.0) * (state.speed >= -0.2 ? 1 : -1);
      state.yaw += steer * PHYSICS.vehicleTurnRate * turnScale * dt;
    } else {
      state.boosting = false;
      state.speed *= Math.pow(0.08, dt);
      state.boostEnergy = Math.min(100, state.boostEnergy + dt * 16);
    }

    const nextX = clamp(state.x + Math.sin(state.yaw) * state.speed * dt, -WORLD.half + 24, WORLD.half - 24);
    const nextZ = clamp(state.z + Math.cos(state.yaw) * state.speed * dt, -WORLD.half + 24, WORLD.half - 24);
    const rawH = sampleHeight(nextX, nextZ);
    state.overWater = rawH < WORLD.seaLevel + 0.12;
    const targetY = Math.max(WORLD.seaLevel, rawH) + PHYSICS.vehicleHoverHeight + Math.sin(time * 2.8) * 0.12;

    state.x = nextX; state.z = nextZ;
    state.y += (targetY - state.y) * Math.min(1, dt * 8.5);
    const nrm = sampleNormal(state.x, state.z);
    const fwdDot = nrm.x * Math.sin(state.yaw) + nrm.z * Math.cos(state.yaw);
    state.pitch += ((state.overWater ? 0 : clamp(-fwdDot * 0.55, -0.25, 0.25)) - state.pitch) * Math.min(1, dt * 7);
    state.bank += ((-steer * clamp(state.speed / 24, 0, 1) * 0.24) - state.bank) * Math.min(1, dt * 8);

    root.position.set(state.x, state.y, state.z);
    root.rotation.y = state.yaw;
    tiltGroup.rotation.x = state.pitch;
    tiltGroup.rotation.z = state.bank;
    hoverRing.material.opacity = state.occupied ? (state.boosting ? 0.62 : 0.38) : 0.24;

    setFlameLength(state.occupied ? (state.boosting ? 2.85 : 0.72 + Math.abs(state.speed) * 0.036) : 0.3, state.boosting ? 1.4 : 0.95);
    sail.rotation.y = Math.PI * 0.28 + steer * 0.26 + Math.sin(time * 3.2) * 0.04;
    rCape.rotation.x = 0.62 + Math.min(0.68, Math.abs(state.speed) * 0.018);

    if (vfx && Math.abs(state.speed) > 4.2) {
      const bx = state.x - Math.sin(state.yaw) * 3.0;
      const bz = state.z - Math.cos(state.yaw) * 3.0;
      if (state.overWater) vfx.spawnSpray(bx, WORLD.seaLevel + 0.22, bz);
      else vfx.spawnDust(bx, state.y - 0.92, bz);
      if (state.boosting) vfx.spawnBoostSpark(bx, state.y + 0.38, bz);
    }
  }

  return {
    state,
    update,
    setPose(x, z, yaw, speed = 0, boosting = false) {
      state.x = x; state.z = z;
      const rawH = sampleHeight(x, z);
      state.y = Math.max(WORLD.seaLevel, rawH) + PHYSICS.vehicleHoverHeight;
      state.yaw = yaw; state.speed = speed; state.boosting = boosting;
      state.overWater = rawH < WORLD.seaLevel + 0.12;
      root.position.set(state.x, state.y, state.z);
      root.rotation.y = state.yaw;
      setFlameLength(boosting ? 3.2 : 0.85 + Math.abs(speed) * 0.03, boosting ? 1.48 : 0.95);
    },
  };
}
