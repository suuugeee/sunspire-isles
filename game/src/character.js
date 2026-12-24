// 主角 Lira 的建模、飘逸披风动画与步行/奔跑/跳跃物理
import { PHYSICS, PALETTE, SPAWN, WORLD } from './config.js';
import { sampleHeight } from './terrain.js';
import { clamp } from './noise.js';

export function createCharacter(scene) {
  const root = new THREE.Group();
  root.name = 'TravelerLira';

  const cloakMat = new THREE.MeshStandardMaterial({ color: PALETTE.cloak, roughness: 0.65 });
  const tunicMat = new THREE.MeshStandardMaterial({ color: PALETTE.tunic, roughness: 0.72 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf4e8ce, roughness: 0.78 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x6b4428, roughness: 0.85 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4ccaa, roughness: 0.78 });
  const lanternMat = new THREE.MeshStandardMaterial({ color: 0xfff0a3, emissive: 0xffb733, emissiveIntensity: 2.0 });

  // 双腿与靴子
  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 0.24), leatherMat);
  leftLeg.position.set(-0.18, 0.36, 0);
  leftLeg.castShadow = true;
  root.add(leftLeg);

  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 0.24), leatherMat);
  rightLeg.position.set(0.18, 0.36, 0);
  rightLeg.castShadow = true;
  root.add(rightLeg);

  // 青碧外衣躯干与披风肩罩
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 0.88, 8), tunicMat);
  torso.position.y = 1.12;
  torso.castShadow = true;
  root.add(torso);

  const shoulderCape = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.56, 0.52, 10), cloakMat);
  shoulderCape.position.y = 1.38;
  shoulderCape.castShadow = true;
  root.add(shoulderCape);

  // 飘动珊瑚红围巾尾带
  const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.95, 0.08), cloakMat);
  scarf.position.set(0, 1.18, -0.34);
  scarf.rotation.x = 0.28;
  scarf.castShadow = true;
  root.add(scarf);

  // 双臂
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.18), tunicMat);
  leftArm.position.set(-0.42, 1.18, 0);
  leftArm.castShadow = true;
  root.add(leftArm);
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.18), tunicMat);
  rightArm.position.set(0.42, 1.18, 0);
  rightArm.castShadow = true;
  root.add(rightArm);

  // 头部与旅人宽檐遮阳帽
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), skinMat);
  head.position.y = 1.82;
  head.castShadow = true;
  root.add(head);

  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.09, 12), creamMat);
  hatBrim.position.y = 2.02;
  hatBrim.castShadow = true;
  root.add(hatBrim);

  const hatCrown = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.45, 10), cloakMat);
  hatCrown.position.y = 2.26;
  hatCrown.castShadow = true;
  root.add(hatCrown);

  // 背包与发光黄铜提灯
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.56, 0.28), leatherMat);
  pack.position.set(0, 1.18, -0.3);
  pack.castShadow = true;
  root.add(pack);

  const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), lanternMat);
  lantern.position.set(0.22, 0.96, -0.48);
  root.add(lantern);

  // 脚底贴地接触阴影圆盘，增强角色落位真实感
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.58, 16),
    new THREE.MeshBasicMaterial({ color: 0x102016, transparent: true, opacity: 0.34, depthWrite: false })
  );
  shadowDisc.rotation.x = -Math.PI * 0.5;
  shadowDisc.position.y = 0.05;
  root.add(shadowDisc);

  const startY = sampleHeight(SPAWN.playerX, SPAWN.playerZ);
  const state = {
    x: SPAWN.playerX,
    y: startY,
    z: SPAWN.playerZ,
    vx: 0,
    vy: 0,
    vz: 0,
    yaw: SPAWN.playerYaw,
    grounded: true,
    speed: 0,
    stamina: 100,
    mounted: false,
    walkPhase: 0,
    root,
    mesh: root,
  };
  root.position.set(state.x, state.y, state.z);
  root.rotation.y = state.yaw;
  scene.add(root);

  function update(dt, time, input, cameraYaw, vfx) {
    if (state.mounted) {
      root.visible = false;
      return;
    }
    root.visible = true;

    let moveF = 0;
    let moveR = 0;
    if (input.forward) moveF += 1;
    if (input.backward) moveF -= 1;
    if (input.right) moveR += 1;
    if (input.left) moveR -= 1;

    const moving = moveF !== 0 || moveR !== 0;
    const sprinting = input.boost && moving && state.stamina > 4;
    if (sprinting) {
      state.stamina = Math.max(0, state.stamina - dt * 28);
    } else {
      state.stamina = Math.min(100, state.stamina + dt * 22);
    }

    const targetSpeed = moving ? (sprinting ? PHYSICS.sprintSpeed : PHYSICS.walkSpeed) : 0;
    if (moving) {
      const fX = Math.sin(cameraYaw);
      const fZ = Math.cos(cameraYaw);
      const rX = -Math.cos(cameraYaw);
      const rZ = Math.sin(cameraYaw);
      const dirX = fX * moveF + rX * moveR;
      const dirZ = fZ * moveF + rZ * moveR;
      const len = Math.hypot(dirX, dirZ) || 1;
      const nx = dirX / len;
      const nz = dirZ / len;
      state.vx += (nx * targetSpeed - state.vx) * Math.min(1, dt * 11);
      state.vz += (nz * targetSpeed - state.vz) * Math.min(1, dt * 11);
      const desiredYaw = Math.atan2(nx, nz);
      let diff = desiredYaw - state.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      state.yaw += diff * Math.min(1, dt * 12);
    } else {
      state.vx *= Math.pow(0.001, dt);
      state.vz *= Math.pow(0.001, dt);
    }

    const nextX = clamp(state.x + state.vx * dt, -WORLD.half + 24, WORLD.half - 24);
    const nextZ = clamp(state.z + state.vz * dt, -WORLD.half + 24, WORLD.half - 24);
    const groundY = Math.max(WORLD.seaLevel + 0.15, sampleHeight(nextX, nextZ));

    if (input.jump && state.grounded) {
      state.vy = PHYSICS.jumpSpeed;
      state.grounded = false;
    }

    state.vy -= PHYSICS.gravity * dt;
    state.y += state.vy * dt;
    if (state.y <= groundY) {
      state.y = groundY;
      state.vy = 0;
      state.grounded = true;
    }

    state.x = nextX;
    state.z = nextZ;
    state.speed = Math.hypot(state.vx, state.vz);

    root.position.set(state.x, state.y, state.z);
    root.rotation.y = state.yaw;

    // 奔跑四肢摆动与飘带动画
    if (state.speed > 0.6 && state.grounded) {
      state.walkPhase += dt * (4.5 + state.speed * 0.62);
      const swing = Math.sin(state.walkPhase) * Math.min(0.75, state.speed * 0.06);
      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
      leftArm.rotation.x = -swing * 0.85;
      rightArm.rotation.x = swing * 0.85;
      scarf.rotation.x = 0.45 + Math.min(0.55, state.speed * 0.03) + Math.sin(time * 9) * 0.14;
      if (vfx && sprinting && Math.random() < 0.45) {
        vfx.spawnDust(state.x, state.y + 0.12, state.z);
      }
    } else {
      leftLeg.rotation.x *= 0.85;
      rightLeg.rotation.x *= 0.85;
      leftArm.rotation.x *= 0.85;
      rightArm.rotation.x *= 0.85;
      scarf.rotation.x = 0.25 + Math.sin(time * 3.4) * 0.1;
    }
    scarf.rotation.z = Math.sin(time * 4.2 + state.walkPhase * 0.5) * 0.08;
    shadowDisc.position.y = Math.max(0.04, groundY - state.y + 0.05);
  }

  return {
    state,
    update,
    setPose(x, z, yaw) {
      state.x = x;
      state.z = z;
      state.y = Math.max(WORLD.seaLevel + 0.15, sampleHeight(x, z));
      state.yaw = yaw;
      state.vx = 0;
      state.vz = 0;
      state.vy = 0;
      root.position.set(state.x, state.y, state.z);
      root.rotation.y = state.yaw;
    },
  };
}
