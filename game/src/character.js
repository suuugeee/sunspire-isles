// 主角 Lira 2.0：层次旅人剪影（宽檐编织帽、红金围巾、旅人行囊、太阳手杖）与移动物理
import { PHYSICS, PALETTE, SPAWN, WORLD } from './config.js';
import { sampleHeight } from './terrain.js';
import { clamp } from './noise.js';

export function createCharacter(scene) {
  const root = new THREE.Group();
  root.name = 'TravelerLira';

  const cloakMat = new THREE.MeshStandardMaterial({ color: PALETTE.cloak, roughness: 0.62 });
  const tunicMat = new THREE.MeshStandardMaterial({ color: PALETTE.tunic, roughness: 0.7 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf2e2be, roughness: 0.76 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x5c361d, roughness: 0.84 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe3b142, metalness: 0.65, roughness: 0.3 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.88 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf2c8a2, roughness: 0.76 });
  const lanternMat = new THREE.MeshStandardMaterial({ color: 0xfff0a3, emissive: 0xffae24, emissiveIntensity: 2.2 });

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.74, 0.25), leatherMat);
  leftLeg.position.set(-0.18, 0.37, 0);
  leftLeg.castShadow = true;
  root.add(leftLeg);

  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.74, 0.25), leatherMat);
  rightLeg.position.set(0.18, 0.37, 0);
  rightLeg.castShadow = true;
  root.add(rightLeg);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 0.92, 10), tunicMat);
  torso.position.y = 1.15;
  torso.castShadow = true;
  root.add(torso);

  const hemTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.44, 0.1, 10), goldMat);
  hemTrim.position.y = 0.74;
  root.add(hemTrim);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.33, 0.12, 10), leatherMat);
  belt.position.y = 1.02;
  root.add(belt);

  const shoulderCape = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.62, 0.56, 12), cloakMat);
  shoulderCape.position.y = 1.44;
  shoulderCape.castShadow = true;
  root.add(shoulderCape);

  // 两段飘逸珊瑚红围巾尾带
  const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.08, 0.08), cloakMat);
  scarf.position.set(0, 1.18, -0.36);
  scarf.rotation.x = 0.3;
  scarf.castShadow = true;
  root.add(scarf);
  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.65, 0.06), goldMat);
  scarfTail.position.set(0.14, 0.96, -0.44);
  scarfTail.rotation.x = 0.42;
  root.add(scarfTail);

  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.64, 0.18), tunicMat);
  leftArm.position.set(-0.44, 1.2, 0);
  leftArm.castShadow = true;
  root.add(leftArm);

  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.64, 0.18), tunicMat);
  rightArm.position.set(0.44, 1.2, 0);
  rightArm.castShadow = true;
  root.add(rightArm);

  // 手持旅人太阳短杖，强化剪影记忆点
  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.95, 6), leatherMat);
  staff.position.set(0.56, 1.18, 0.22);
  staff.rotation.x = 0.18;
  staff.castShadow = true;
  root.add(staff);
  const staffGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), lanternMat);
  staffGem.position.set(0.56, 2.15, 0.4);
  root.add(staffGem);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.29, 12, 12), skinMat);
  head.position.y = 1.88;
  head.castShadow = true;
  root.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hair.position.set(0, 1.9, -0.04);
  root.add(hair);

  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 0.09, 16), creamMat);
  hatBrim.position.y = 2.08;
  hatBrim.castShadow = true;
  root.add(hatBrim);

  const hatRibbon = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.37, 0.12, 12), goldMat);
  hatRibbon.position.y = 2.15;
  root.add(hatRibbon);

  const hatCrown = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.5, 12), cloakMat);
  hatCrown.position.y = 2.38;
  hatCrown.castShadow = true;
  root.add(hatCrown);

  // 背包、睡垫卷与黄铜提灯
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.58, 0.3), leatherMat);
  pack.position.set(0, 1.2, -0.32);
  pack.castShadow = true;
  root.add(pack);
  const bedroll = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.56, 8), creamMat);
  bedroll.rotation.z = Math.PI * 0.5;
  bedroll.position.set(0, 1.54, -0.34);
  root.add(bedroll);
  const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), lanternMat);
  lantern.position.set(-0.24, 0.96, -0.5);
  root.add(lantern);

  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.68, 18),
    new THREE.MeshBasicMaterial({ color: 0x0b1c12, transparent: true, opacity: 0.4, depthWrite: false })
  );
  shadowDisc.rotation.x = -Math.PI * 0.5;
  shadowDisc.position.y = 0.04;
  root.add(shadowDisc);

  const startY = sampleHeight(SPAWN.playerX, SPAWN.playerZ);
  const state = {
    x: SPAWN.playerX, y: startY, z: SPAWN.playerZ,
    vx: 0, vy: 0, vz: 0, yaw: SPAWN.playerYaw,
    grounded: true, speed: 0, stamina: 100, mounted: false, walkPhase: 0,
    root, mesh: root,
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
    let moveF = 0, moveR = 0;
    if (input.forward) moveF += 1;
    if (input.backward) moveF -= 1;
    if (input.right) moveR += 1;
    if (input.left) moveR -= 1;

    const moving = moveF !== 0 || moveR !== 0;
    const sprinting = input.boost && moving && state.stamina > 4;
    state.stamina = sprinting ? Math.max(0, state.stamina - dt * 28) : Math.min(100, state.stamina + dt * 22);

    const targetSpeed = moving ? (sprinting ? PHYSICS.sprintSpeed : PHYSICS.walkSpeed) : 0;
    if (moving) {
      const fX = Math.sin(cameraYaw), fZ = Math.cos(cameraYaw);
      const rX = -Math.cos(cameraYaw), rZ = Math.sin(cameraYaw);
      const dirX = fX * moveF + rX * moveR;
      const dirZ = fZ * moveF + rZ * moveR;
      const len = Math.hypot(dirX, dirZ) || 1;
      const nx = dirX / len, nz = dirZ / len;
      state.vx += (nx * targetSpeed - state.vx) * Math.min(1, dt * 11);
      state.vz += (nz * targetSpeed - state.vz) * Math.min(1, dt * 11);
      let diff = Math.atan2(nx, nz) - state.yaw;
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

    if (state.speed > 0.6 && state.grounded) {
      state.walkPhase += dt * (4.5 + state.speed * 0.62);
      const swing = Math.sin(state.walkPhase) * Math.min(0.75, state.speed * 0.06);
      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
      leftArm.rotation.x = -swing * 0.85;
      rightArm.rotation.x = swing * 0.85;
      scarf.rotation.x = 0.48 + Math.min(0.55, state.speed * 0.03) + Math.sin(time * 9) * 0.14;
      if (vfx && sprinting && Math.random() < 0.45) vfx.spawnDust(state.x, state.y + 0.12, state.z);
    } else {
      leftLeg.rotation.x *= 0.85;
      rightLeg.rotation.x *= 0.85;
      leftArm.rotation.x *= 0.85;
      rightArm.rotation.x *= 0.85;
      scarf.rotation.x = 0.28 + Math.sin(time * 3.4) * 0.1;
    }
    scarfTail.rotation.x = scarf.rotation.x + 0.14;
    scarf.rotation.z = Math.sin(time * 4.2 + state.walkPhase * 0.5) * 0.08;
    shadowDisc.position.y = Math.max(0.04, groundY - state.y + 0.04);
  }

  return {
    state,
    update,
    setPose(x, z, yaw) {
      state.x = x; state.z = z;
      state.y = Math.max(WORLD.seaLevel + 0.15, sampleHeight(x, z));
      state.yaw = yaw; state.vx = 0; state.vz = 0; state.vy = 0;
      root.position.set(state.x, state.y, state.z);
      root.rotation.y = state.yaw;
    },
  };
}
