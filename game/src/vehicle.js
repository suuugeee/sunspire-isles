// 原创双体太阳风帆滑翔艇 Sunskiff：支持陆海双栖悬浮、压弯与推进加速
import { PHYSICS, SPAWN, WORLD, PALETTE } from './config.js';
import { sampleHeight, sampleNormal } from './terrain.js';
import { clamp } from './noise.js';

export function createVehicle(scene) {
  const root = new THREE.Group();
  root.name = 'SunskiffVehicle';
  const tiltGroup = new THREE.Group();
  root.add(tiltGroup);

  const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xf6eedb, roughness: 0.48, metalness: 0.15 });
  const amberMat = new THREE.MeshStandardMaterial({ color: 0xe6962e, roughness: 0.45, metalness: 0.2 });
  const tealMat = new THREE.MeshStandardMaterial({ color: 0x1d93a3, roughness: 0.5, side: THREE.DoubleSide });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x2a3946, roughness: 0.6, metalness: 0.4 });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0x52f2ea });

  // 双体流线浮筒船身
  for (const side of [-1, 1]) {
    const pontoon = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.55, 4.4), ivoryMat);
    pontoon.position.set(side * 1.15, 0.28, 0.1);
    pontoon.castShadow = true;
    pontoon.receiveShadow = true;
    tiltGroup.add(pontoon);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.3, 4), amberMat);
    nose.rotation.x = Math.PI * 0.5;
    nose.rotation.y = Math.PI * 0.25;
    nose.position.set(side * 1.15, 0.28, 2.9);
    nose.castShadow = true;
    tiltGroup.add(nose);

    const thruster = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.9, 10), darkMat);
    thruster.rotation.x = Math.PI * 0.5;
    thruster.position.set(side * 1.15, 0.36, -2.25);
    tiltGroup.add(thruster);

    const jetCore = new THREE.Mesh(new THREE.CircleGeometry(0.28, 12), glowMat);
    jetCore.rotation.y = Math.PI;
    jetCore.position.set(side * 1.15, 0.36, -2.72);
    tiltGroup.add(jetCore);
  }

  // 推进器尾焰锥体（加速时骤然拉长）
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x56fff5,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const flames = [];
  for (const side of [-1, 1]) {
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.8, 8), flameMat);
    flame.rotation.x = -Math.PI * 0.5;
    flame.position.set(side * 1.15, 0.36, -4.1);
    tiltGroup.add(flame);
    flames.push(flame);
  }

  // 主甲板与前风挡
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.42, 3.6), amberMat);
  deck.position.set(0, 0.45, -0.1);
  deck.castShadow = true;
  tiltGroup.add(deck);

  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.58, 1.3),
    new THREE.MeshStandardMaterial({ color: 0x9ef0f7, roughness: 0.15, metalness: 0.3, transparent: true, opacity: 0.78 })
  );
  canopy.position.set(0, 0.92, 0.75);
  canopy.rotation.x = -0.32;
  tiltGroup.add(canopy);

  // 原创弧形太阳风帆，在远景与封面上极具辨识度
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 3.4, 8), darkMat);
  mast.position.set(0, 2.15, -0.65);
  mast.rotation.x = -0.22;
  mast.castShadow = true;
  tiltGroup.add(mast);

  const sailShape = new THREE.Shape();
  sailShape.moveTo(0, 0);
  sailShape.quadraticCurveTo(1.9, 1.35, 0.52, 3.25);
  sailShape.lineTo(-0.32, 0.25);
  sailShape.closePath();
  const sailGeom = new THREE.ShapeGeometry(sailShape, 8);
  const sail = new THREE.Mesh(sailGeom, tealMat);
  sail.position.set(-0.08, 0.95, -0.42);
  sail.rotation.y = Math.PI * 0.28;
  sail.rotation.x = -0.16;
  sail.castShadow = true;
  tiltGroup.add(sail);

  // 副翼金帆增强双帆空气动力学造型，避免正后方只见细线
  const wingSailMat = new THREE.MeshStandardMaterial({ color: 0xf4b642, roughness: 0.48, side: THREE.DoubleSide });
  for (const side of [-1, 1]) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 1.8), wingSailMat);
    fin.position.set(side * 1.48, 0.85, -1.25);
    fin.rotation.z = side * 0.35;
    fin.rotation.y = -side * 0.2;
    fin.castShadow = true;
    tiltGroup.add(fin);
  }

  // 骑手座椅与乘骑时显示的主角剪影
  const rider = new THREE.Group();
  const rBody = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.85, 8), new THREE.MeshStandardMaterial({ color: PALETTE.tunic }));
  rBody.position.y = 1.02;
  rider.add(rBody);
  const rCape = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.9, 0.1), new THREE.MeshStandardMaterial({ color: PALETTE.cloak }));
  rCape.position.set(0, 1.08, -0.36);
  rCape.rotation.x = 0.55;
  rider.add(rCape);
  const rHead = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 10), new THREE.MeshStandardMaterial({ color: 0xf4ccaa }));
  rHead.position.y = 1.66;
  rider.add(rHead);
  const rHat = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.42, 8), new THREE.MeshStandardMaterial({ color: PALETTE.cloak }));
  rHat.position.y = 1.98;
  rider.add(rHat);
  rider.position.set(0, 0.1, -0.25);
  rider.visible = false;
  tiltGroup.add(rider);

  // 艇底柔和悬浮光环
  const hoverRing = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.85, 24),
    new THREE.MeshBasicMaterial({ color: 0x4ef5eb, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false })
  );
  hoverRing.rotation.x = -Math.PI * 0.5;
  hoverRing.position.y = -0.4;
  root.add(hoverRing);

  const startY = sampleHeight(SPAWN.vehicleX, SPAWN.vehicleZ) + PHYSICS.vehicleHoverHeight;
  const state = {
    x: SPAWN.vehicleX,
    y: startY,
    z: SPAWN.vehicleZ,
    yaw: SPAWN.vehicleYaw,
    speed: 0,
    boostEnergy: 100,
    boosting: false,
    occupied: false,
    bank: 0,
    pitch: 0,
    overWater: false,
    root,
    rider,
  };
  root.position.set(state.x, state.y, state.z);
  root.rotation.y = state.yaw;
  scene.add(root);

  function update(dt, time, input, vfx) {
    rider.visible = state.occupied;
    let steer = 0;
    if (state.occupied) {
      if (input.left) steer += 1;
      if (input.right) steer -= 1;
      const throttle = (input.forward ? 1 : 0) - (input.backward ? 0.65 : 0);
      state.boosting = input.boost && throttle > 0 && state.boostEnergy > 6;
      if (state.boosting) {
        state.boostEnergy = Math.max(0, state.boostEnergy - dt * 32);
      } else {
        state.boostEnergy = Math.min(100, state.boostEnergy + dt * 20);
      }

      const maxSpd = state.boosting ? PHYSICS.vehicleBoostSpeed : PHYSICS.vehicleMaxSpeed;
      if (throttle !== 0) {
        const accel = state.boosting ? PHYSICS.vehicleAccel * 1.65 : PHYSICS.vehicleAccel;
        state.speed = clamp(state.speed + throttle * accel * dt, -10, maxSpd);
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

    state.x = nextX;
    state.z = nextZ;
    state.y += (targetY - state.y) * Math.min(1, dt * 8.5);

    const nrm = sampleNormal(state.x, state.z);
    const fwdDot = nrm.x * Math.sin(state.yaw) + nrm.z * Math.cos(state.yaw);
    const targetPitch = state.overWater ? 0 : clamp(-fwdDot * 0.55, -0.25, 0.25);
    const targetBank = -steer * clamp(state.speed / 24, 0, 1) * 0.22;
    state.pitch += (targetPitch - state.pitch) * Math.min(1, dt * 7);
    state.bank += (targetBank - state.bank) * Math.min(1, dt * 8);

    root.position.set(state.x, state.y, state.z);
    root.rotation.y = state.yaw;
    tiltGroup.rotation.x = state.pitch;
    tiltGroup.rotation.z = state.bank;
    hoverRing.position.y = -0.82;
    hoverRing.material.opacity = state.occupied ? (state.boosting ? 0.58 : 0.36) : 0.22;

    // 推进器尾焰拉伸与粒子尾迹
    const flameLen = state.occupied ? (state.boosting ? 2.4 : 0.65 + Math.abs(state.speed) * 0.032) : 0.28;
    for (const f of flames) {
      f.scale.set(state.boosting ? 1.35 : 0.9, flameLen, state.boosting ? 1.35 : 0.9);
      f.position.z = -2.75 - flameLen * 1.15;
    }
    sail.rotation.y = Math.PI * 0.28 + steer * 0.24 + Math.sin(time * 3.2) * 0.04;
    rCape.rotation.x = 0.55 + Math.min(0.7, Math.abs(state.speed) * 0.018);

    if (vfx && Math.abs(state.speed) > 4.5) {
      const bx = state.x - Math.sin(state.yaw) * 2.8;
      const bz = state.z - Math.cos(state.yaw) * 2.8;
      if (state.overWater) {
        vfx.spawnSpray(bx, WORLD.seaLevel + 0.2, bz);
      } else {
        vfx.spawnDust(bx, state.y - 0.95, bz);
      }
      if (state.boosting) {
        vfx.spawnBoostSpark(bx, state.y + 0.35, bz);
      }
    }
  }

  return {
    state,
    update,
    setPose(x, z, yaw, speed = 0, boosting = false) {
      state.x = x;
      state.z = z;
      const rawH = sampleHeight(x, z);
      state.y = Math.max(WORLD.seaLevel, rawH) + PHYSICS.vehicleHoverHeight;
      state.yaw = yaw;
      state.speed = speed;
      state.boosting = boosting;
      state.overWater = rawH < WORLD.seaLevel + 0.12;
      root.position.set(state.x, state.y, state.z);
      root.rotation.y = state.yaw;
      const flameLen = boosting ? 2.6 : 0.8 + Math.abs(speed) * 0.03;
      for (const f of flames) {
        f.scale.set(boosting ? 1.45 : 0.95, flameLen, boosting ? 1.45 : 0.95);
        f.position.z = -2.75 - flameLen * 1.15;
      }
    },
  };
}
