// 多层次生态植被（复合圆冠树/三层针松/金麦丛/野花灌木/嵌岩巨石）、双 NPC 营地与日耀碎片
import { LANDMARKS, SHARD_SPOTS, BRIDGE_DEF, PALETTE } from './config.js';
import { sampleBaseHeight, sampleSlope, sampleBiome, distanceToRoad } from './terrain.js';
import { createSeededRandom } from './noise.js';
import { getTimberTex } from './textures.js';

function isClearOfLandmarks(x, z, pad = 4) {
  for (const lm of LANDMARKS) {
    if (Math.hypot(x - lm.x, z - lm.z) < lm.radius * 0.72 + pad) return false;
  }
  if (Math.hypot(x + 92, z - 87) < 12) return false;
  return true;
}

export function buildWorldProps(scene) {
  const group = new THREE.Group();
  group.name = 'WorldFloraAndProps';
  const rng = createSeededRandom(55913);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  const pinePositions = [];
  const lushPositions = [];
  const rockPositions = [];
  const wheatPositions = [];
  const bushPositions = [];

  for (let i = 0; i < 2100; i++) {
    const x = (rng() - 0.5) * 440;
    const z = (rng() - 0.5) * 440;
    const h = sampleBaseHeight(x, z);
    if (h < 2.2) continue;
    const slope = sampleSlope(x, z);
    const { dist } = distanceToRoad(x, z);
    if (dist < 6.8) continue;
    if (!isClearOfLandmarks(x, z, 2.5)) continue;

    const biome = sampleBiome(x, z, h);
    if (slope > 0.24) {
      // 岩石深埋斜坡，彻底杜绝山坡浮石
      if (rockPositions.length < 180 && rng() < 0.34) {
        rockPositions.push({ x, y: h, z, s: 0.9 + rng() * 1.9, rot: rng() * Math.PI * 2, biome });
      }
      continue;
    }

    if (biome === 'pine' || biome === 'canyon' || (biome === 'alpine' && h < 41)) {
      if (pinePositions.length < 320) pinePositions.push({ x, y: h, z, s: 0.8 + rng() * 0.95, rot: rng() * Math.PI * 2, biome, h });
    } else if (biome === 'meadow' || biome === 'wheat') {
      if (biome === 'wheat' && wheatPositions.length < 220 && rng() < 0.65) {
        wheatPositions.push({ x, y: h, z, s: 0.78 + rng() * 0.65, rot: rng() * Math.PI });
      } else if (lushPositions.length < 260 && rng() < 0.45) {
        lushPositions.push({ x, y: h, z, s: 0.75 + rng() * 0.85, rot: rng() * Math.PI * 2 });
      } else if (bushPositions.length < 260 && rng() < 0.5) {
        bushPositions.push({ x, y: h, z, s: 0.65 + rng() * 0.65, rot: rng() * Math.PI * 2 });
      }
    }
    if (rockPositions.length < 180 && rng() < 0.06) {
      rockPositions.push({ x, y: h, z, s: 0.6 + rng() * 1.25, rot: rng() * Math.PI * 2, biome });
    }
  }

  // 三层苍翠针叶松（带颜色变化与雪山霜冠）
  const trunkMat = new THREE.MeshStandardMaterial({ map: getTimberTex('#593820'), roughness: 0.92 });
  const pineMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86 });
  const pTrunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.24, 0.42, 3.2, 6), trunkMat, pinePositions.length);
  const pCrown1 = new THREE.InstancedMesh(new THREE.ConeGeometry(2.55, 4.4, 7), pineMat, pinePositions.length);
  const pCrown2 = new THREE.InstancedMesh(new THREE.ConeGeometry(2.05, 4.0, 7), pineMat, pinePositions.length);
  const pCrown3 = new THREE.InstancedMesh(new THREE.ConeGeometry(1.38, 3.5, 7), pineMat, pinePositions.length);
  pTrunk.castShadow = pCrown1.castShadow = pCrown2.castShadow = pCrown3.castShadow = true;

  pinePositions.forEach((p, i) => {
    dummy.rotation.set(0, p.rot, 0);
    dummy.scale.setScalar(p.s);
    dummy.position.set(p.x, p.y + 1.15 * p.s, p.z);
    dummy.updateMatrix();
    pTrunk.setMatrixAt(i, dummy.matrix);

    dummy.position.set(p.x, p.y + 3.8 * p.s, p.z);
    dummy.updateMatrix();
    pCrown1.setMatrixAt(i, dummy.matrix);

    dummy.position.set(p.x, p.y + 6.1 * p.s, p.z);
    dummy.rotation.y = p.rot + 0.4;
    dummy.updateMatrix();
    pCrown2.setMatrixAt(i, dummy.matrix);

    dummy.position.set(p.x, p.y + 8.2 * p.s, p.z);
    dummy.rotation.y = p.rot + 0.9;
    dummy.updateMatrix();
    pCrown3.setMatrixAt(i, dummy.matrix);

    const tint = p.biome === 'canyon' ? [0x295932, 0x3b6334, 0x4d6b2d] : (p.h > 34 ? [0x4c786f, 0x628c88, 0x386652] : [0x1f5936, 0x29693d, 0x1c4d35]);
    color.setHex(tint[i % tint.length]);
    pCrown1.setColorAt(i, color);
    pCrown2.setColorAt(i, color.clone().offsetHSL(0, 0, 0.03));
    pCrown3.setColorAt(i, p.h > 36 ? color.setHex(0xcfe0e6) : color.clone().offsetHSL(0, 0, 0.06));
  });
  group.add(pTrunk, pCrown1, pCrown2, pCrown3);

  // 复合蓬松阔叶树（三团偏心树冠 + 丰富翠绿橄榄色阶）
  const lushMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
  const lTrunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.40, 3.3, 6), trunkMat, lushPositions.length);
  const lMain = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.05, 1), lushMat, lushPositions.length);
  const lSide1 = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.48, 1), lushMat, lushPositions.length);
  const lSide2 = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.36, 1), lushMat, lushPositions.length);
  lTrunk.castShadow = lMain.castShadow = lSide1.castShadow = lSide2.castShadow = true;
  const lushHex = [0x398c35, 0x4a9c38, 0x2f7a38, 0x5ea63b];
  lushPositions.forEach((p, i) => {
    dummy.rotation.set(0, p.rot, 0);
    dummy.scale.setScalar(p.s);
    dummy.position.set(p.x, p.y + 1.25 * p.s, p.z);
    dummy.updateMatrix();
    lTrunk.setMatrixAt(i, dummy.matrix);

    dummy.position.set(p.x, p.y + 4.05 * p.s, p.z);
    dummy.scale.set(p.s * 1.12, p.s * 0.92, p.s * 1.05);
    dummy.updateMatrix();
    lMain.setMatrixAt(i, dummy.matrix);

    dummy.position.set(p.x + Math.cos(p.rot) * 1.18 * p.s, p.y + 3.45 * p.s, p.z + Math.sin(p.rot) * 1.18 * p.s);
    dummy.scale.set(p.s, p.s * 0.86, p.s);
    dummy.updateMatrix();
    lSide1.setMatrixAt(i, dummy.matrix);

    dummy.position.set(p.x - Math.sin(p.rot) * 1.12 * p.s, p.y + 3.65 * p.s, p.z + Math.cos(p.rot) * 1.12 * p.s);
    dummy.scale.set(p.s * 0.95, p.s * 0.84, p.s * 0.95);
    dummy.updateMatrix();
    lSide2.setMatrixAt(i, dummy.matrix);

    color.setHex(lushHex[i % lushHex.length]);
    lMain.setColorAt(i, color);
    lSide1.setColorAt(i, color.clone().offsetHSL(0.01, 0, -0.04));
    lSide2.setColorAt(i, color.clone().offsetHSL(-0.01, 0, 0.05));
  });
  group.add(lTrunk, lMain, lSide1, lSide2);

  // 翠绿灌木与野花丛
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x3b8a36, roughness: 0.86 });
  const bushes = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.9, 0), bushMat, bushPositions.length);
  const flowers = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.28, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72 }), bushPositions.length);
  const fCols = [0xffe054, 0xff7059, 0xfcf6e8, 0xff9ec7];
  bushPositions.forEach((p, i) => {
    dummy.position.set(p.x, p.y + 0.15 * p.s, p.z);
    dummy.rotation.set(0, p.rot, 0);
    dummy.scale.set(p.s * 1.2, p.s * 0.72, p.s * 1.1);
    dummy.updateMatrix();
    bushes.setMatrixAt(i, dummy.matrix);

    dummy.position.set(p.x + Math.cos(p.rot) * 0.35, p.y + 0.58 * p.s, p.z + Math.sin(p.rot) * 0.35);
    dummy.scale.setScalar(p.s * 0.85);
    dummy.updateMatrix();
    flowers.setMatrixAt(i, dummy.matrix);
    flowers.setColorAt(i, color.setHex(fCols[i % fCols.length]));
  });
  group.add(bushes, flowers);

  // 深嵌岩体的生态色岩石（彻底告别悬空灰块）
  const rockMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.94 });
  const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1.4, 0), rockMat, rockPositions.length);
  rocks.castShadow = true;
  rocks.receiveShadow = true;
  rockPositions.forEach((p, i) => {
    dummy.position.set(p.x, p.y - 0.52 * p.s, p.z);
    dummy.rotation.set(p.rot * 0.25, p.rot, p.rot * 0.15);
    dummy.scale.set(p.s * 1.3, p.s * 0.76, p.s * 1.1);
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
    color.setHex(p.biome === 'canyon' ? 0x995032 : (p.biome === 'alpine' ? 0x5d6770 : 0x6b6a64));
    rocks.setColorAt(i, color);
  });
  group.add(rocks);

  // 金色摇曳麦穗束（替代原先丑陋的方块）
  const wheatMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82 });
  const stalkGeo = new THREE.ConeGeometry(0.16, 1.35, 5);
  const wCount = wheatPositions.length * 3;
  const wheats = new THREE.InstancedMesh(stalkGeo, wheatMat, wCount);
  wheatPositions.forEach((p, i) => {
    for (let k = 0; k < 3; k++) {
      const idx = i * 3 + k;
      const ox = (k - 1) * 0.55;
      const oz = (k === 1 ? 0.35 : -0.2);
      dummy.position.set(p.x + ox, p.y + 0.42 * p.s, p.z + oz);
      dummy.rotation.set(0.08 * (k - 1), p.rot + k, 0.12 * (k - 1));
      dummy.scale.set(p.s * 1.25, p.s * 1.1, p.s * 1.25);
      dummy.updateMatrix();
      wheats.setMatrixAt(idx, dummy.matrix);
      color.setHex(k === 1 ? 0xf2c549 : 0xd49c24);
      wheats.setColorAt(idx, color);
    }
  });
  group.add(wheats);

  // 风车村守望者 Elder Corin：移出信标背面，立于石井与温暖篝火旁！
  const npcX = -52.8;
  const npcZ = 39.2;
  const npcY = sampleBaseHeight(npcX, npcZ);
  const npcGroup = new THREE.Group();
  const robeMat = new THREE.MeshStandardMaterial({ color: 0x1e6078, roughness: 0.78 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf0c7a0, roughness: 0.78 });
  const cloakMat = new THREE.MeshStandardMaterial({ color: 0xde9a2a, roughness: 0.8 });
  const npcBody = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.56, 1.62, 8), robeMat);
  npcBody.position.y = 0.81;
  npcBody.castShadow = true;
  npcGroup.add(npcBody);
  const npcShawl = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.6, 0.45, 8), cloakMat);
  npcShawl.position.y = 1.42;
  npcGroup.add(npcShawl);
  const npcHead = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), skinMat);
  npcHead.position.y = 1.88;
  npcGroup.add(npcHead);
  const npcHat = new THREE.Mesh(new THREE.ConeGeometry(0.76, 0.48, 8), cloakMat);
  npcHat.position.y = 2.22;
  npcHat.castShadow = true;
  npcGroup.add(npcHat);
  const npcStaff = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.5, 6), trunkMat);
  npcStaff.position.set(0.58, 1.25, 0.18);
  npcGroup.add(npcStaff);
  const staffOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), new THREE.MeshBasicMaterial({ color: 0xffe484 }));
  staffOrb.position.set(0.58, 2.56, 0.18);
  npcGroup.add(staffOrb);
  const npcMark = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    new THREE.MeshBasicMaterial({ color: 0xffd566 })
  );
  npcMark.position.y = 3.15;
  npcGroup.add(npcMark);
  npcGroup.position.set(npcX, npcY, npcZ);
  npcGroup.rotation.y = -0.95;
  group.add(npcGroup);

  // 石圈温暖营地篝火 + 木柴架
  const fireX = npcX - 2.3;
  const fireZ = npcZ + 2.0;
  const fireY = sampleBaseHeight(fireX, fireZ);
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6e685f, roughness: 0.94 });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), stoneMat);
    s.position.set(fireX + Math.cos(a) * 0.78, fireY + 0.08, fireZ + Math.sin(a) * 0.78);
    group.add(s);
  }
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.25, 6), new THREE.MeshBasicMaterial({ color: 0xff8c24 }));
  flame.position.set(fireX, fireY + 0.62, fireZ);
  group.add(flame);
  const flameCore = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.85, 6), new THREE.MeshBasicMaterial({ color: 0xffe46b }));
  flameCore.position.set(fireX, fireY + 0.48, fireZ);
  group.add(flameCore);
  const fireLight = new THREE.PointLight(0xffa640, 1.9, 14);
  fireLight.position.set(fireX, fireY + 1.3, fireZ);
  group.add(fireLight);

  // 十二颗悬浮日耀碎片收集物
  const shardMat = new THREE.MeshStandardMaterial({
    color: 0xffe26b, emissive: 0xffae24, emissiveIntensity: 1.65, metalness: 0.45, roughness: 0.16,
  });
  const shards = SHARD_SPOTS.map((spot, idx) => {
    const sy = (spot.onBridge ? BRIDGE_DEF.deckY : sampleBaseHeight(spot.x, spot.z)) + spot.yOffset;
    const g = new THREE.Group();
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), shardMat);
    gem.scale.set(0.74, 1.38, 0.74);
    g.add(gem);
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.08, 0.08, 6, 20),
      new THREE.MeshBasicMaterial({ color: 0xfff0a3, transparent: true, opacity: 0.72 })
    );
    halo.rotation.x = Math.PI * 0.5;
    g.add(halo);
    g.position.set(spot.x, sy, spot.z);
    group.add(g);
    return { id: idx, x: spot.x, y: sy, z: spot.z, label: spot.label, mesh: g, halo, collected: false };
  });

  scene.add(group);

  return {
    group,
    shards,
    campfirePos: { x: fireX, y: fireY + 1.15, z: fireZ },
    npc: {
      x: npcX, y: npcY, z: npcZ,
      name: 'Elder Corin',
      dialogue: 'Three beacons shine bright! Take your Sunskiff across Skyarch Strait to Sunstone Circle and the Astral Observatory.',
    },
    update(time, dt) {
      npcMark.rotation.y += dt * 1.8;
      npcMark.position.y = 3.15 + Math.sin(time * 2.8) * 0.16;
      flame.scale.y = 0.88 + Math.sin(time * 12) * 0.18;
      flameCore.scale.y = 0.92 + Math.cos(time * 14) * 0.16;
      for (const s of shards) {
        if (s.collected) continue;
        s.mesh.rotation.y += dt * 1.65;
        s.mesh.position.y = s.y + Math.sin(time * 2.4 + s.id) * 0.3;
        s.halo.rotation.z -= dt * 1.2;
      }
    },
  };
}
