// 实例化树木、金麦田、岩石、野花、风车村营地 NPC 与日耀碎片收集物
import { LANDMARKS, SHARD_SPOTS, BRIDGE_DEF, PALETTE } from './config.js';
import { sampleBaseHeight, sampleSlope, sampleBiome, distanceToRoad } from './terrain.js';
import { createSeededRandom } from './noise.js';

function isClearOfLandmarks(x, z, pad = 4) {
  for (const lm of LANDMARKS) {
    if (Math.hypot(x - lm.x, z - lm.z) < lm.radius * 0.72 + pad) return false;
  }
  if (Math.hypot(x + 92, z - 87) < 11) return false;
  return true;
}

export function buildWorldProps(scene) {
  const group = new THREE.Group();
  group.name = 'WorldFloraAndProps';
  const rng = createSeededRandom(55913);
  const dummy = new THREE.Object3D();

  // 采样树冠与松树位置
  const pinePositions = [];
  const lushPositions = [];
  const rockPositions = [];
  const wheatPositions = [];

  for (let i = 0; i < 1650; i++) {
    const x = (rng() - 0.5) * 440;
    const z = (rng() - 0.5) * 440;
    const h = sampleBaseHeight(x, z);
    if (h < 2.2) continue;
    const slope = sampleSlope(x, z);
    const { dist } = distanceToRoad(x, z);
    if (dist < 6.4) continue;
    if (!isClearOfLandmarks(x, z, 2)) continue;

    const biome = sampleBiome(x, z, h);
    if (slope > 0.25) {
      if (rockPositions.length < 180 && rng() < 0.35) {
        rockPositions.push({ x, y: h, z, s: 0.9 + rng() * 2.1, rot: rng() * Math.PI * 2 });
      }
      continue;
    }

    if (biome === 'pine' || biome === 'canyon' || (biome === 'alpine' && h < 39)) {
      if (pinePositions.length < 280) pinePositions.push({ x, y: h, z, s: 0.85 + rng() * 0.95, rot: rng() * Math.PI * 2 });
    } else if (biome === 'meadow' || biome === 'wheat') {
      if (biome === 'wheat' && wheatPositions.length < 190 && rng() < 0.55) {
        wheatPositions.push({ x, y: h, z, s: 0.8 + rng() * 0.7, rot: rng() * Math.PI });
      } else if (lushPositions.length < 240 && rng() < 0.42) {
        lushPositions.push({ x, y: h, z, s: 0.78 + rng() * 0.85, rot: rng() * Math.PI * 2 });
      }
    }
    if (rockPositions.length < 180 && rng() < 0.08) {
      rockPositions.push({ x, y: h, z, s: 0.65 + rng() * 1.4, rot: rng() * Math.PI * 2 });
    }
  }

  // 实例化针叶松（树干 + 双层锥形树冠）
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b462d, roughness: 0.92 });
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x2c6641, roughness: 0.86 });
  const pTrunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.28, 0.42, 3.0, 6), trunkMat, pinePositions.length);
  const pCrown1 = new THREE.InstancedMesh(new THREE.ConeGeometry(2.4, 5.2, 7), pineMat, pinePositions.length);
  const pCrown2 = new THREE.InstancedMesh(new THREE.ConeGeometry(1.75, 4.1, 7), pineMat, pinePositions.length);
  pTrunk.castShadow = true;
  pCrown1.castShadow = true;
  pCrown2.castShadow = true;

  pinePositions.forEach((p, i) => {
    dummy.position.set(p.x, p.y + 1.4 * p.s, p.z);
    dummy.rotation.set(0, p.rot, 0);
    dummy.scale.setScalar(p.s);
    dummy.updateMatrix();
    pTrunk.setMatrixAt(i, dummy.matrix);

    dummy.position.set(p.x, p.y + 4.4 * p.s, p.z);
    dummy.updateMatrix();
    pCrown1.setMatrixAt(i, dummy.matrix);

    dummy.position.set(p.x, p.y + 7.1 * p.s, p.z);
    dummy.updateMatrix();
    pCrown2.setMatrixAt(i, dummy.matrix);
  });
  group.add(pTrunk, pCrown1, pCrown2);

  // 实例化晴空阔叶树（饱满圆冠营造吉卜力风格阳光草甸）
  const lushMat = new THREE.MeshStandardMaterial({ color: 0x4b9946, roughness: 0.82 });
  const lTrunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.24, 0.36, 2.8, 6), trunkMat, lushPositions.length);
  const lCrown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.3, 1), lushMat, lushPositions.length);
  lTrunk.castShadow = true;
  lCrown.castShadow = true;
  lushPositions.forEach((p, i) => {
    dummy.position.set(p.x, p.y + 1.3 * p.s, p.z);
    dummy.rotation.set(0, p.rot, 0);
    dummy.scale.setScalar(p.s);
    dummy.updateMatrix();
    lTrunk.setMatrixAt(i, dummy.matrix);

    dummy.position.set(p.x, p.y + 3.9 * p.s, p.z);
    dummy.scale.set(p.s * 1.15, p.s * 0.9, p.s * 1.05);
    dummy.updateMatrix();
    lCrown.setMatrixAt(i, dummy.matrix);
  });
  group.add(lTrunk, lCrown);

  // 实例化巨岩与海岸礁石
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x8d897f, roughness: 0.94 });
  const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1.45, 0), rockMat, rockPositions.length);
  rocks.castShadow = true;
  rocks.receiveShadow = true;
  rockPositions.forEach((p, i) => {
    dummy.position.set(p.x, p.y + 0.35 * p.s, p.z);
    dummy.rotation.set(p.rot * 0.2, p.rot, p.rot * 0.15);
    dummy.scale.set(p.s * 1.25, p.s * 0.8, p.s);
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
  });
  group.add(rocks);

  // 实例化风车村金色麦束丛
  const wheatMat = new THREE.MeshStandardMaterial({ color: PALETTE.wheat, roughness: 0.88 });
  const wheats = new THREE.InstancedMesh(new THREE.BoxGeometry(2.6, 0.85, 2.2), wheatMat, wheatPositions.length);
  wheatPositions.forEach((p, i) => {
    dummy.position.set(p.x, p.y + 0.35, p.z);
    dummy.rotation.set(0, p.rot, 0);
    dummy.scale.set(p.s, 0.8 + (i % 3) * 0.15, p.s);
    dummy.updateMatrix();
    wheats.setMatrixAt(i, dummy.matrix);
  });
  group.add(wheats);

  // 风车村守望者 NPC 与温暖篝火营地
  const npcX = -46;
  const npcZ = 34;
  const npcY = sampleBaseHeight(npcX, npcZ);
  const npcGroup = new THREE.Group();
  const robeMat = new THREE.MeshStandardMaterial({ color: 0x2a6c82, roughness: 0.8 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf0c9a2, roughness: 0.8 });
  const cloakMat = new THREE.MeshStandardMaterial({ color: 0xd99b2e, roughness: 0.82 });
  const npcBody = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.54, 1.55, 8), robeMat);
  npcBody.position.y = 0.78;
  npcBody.castShadow = true;
  npcGroup.add(npcBody);
  const npcHead = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), skinMat);
  npcHead.position.y = 1.82;
  npcGroup.add(npcHead);
  const npcHat = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.45, 8), cloakMat);
  npcHat.position.y = 2.15;
  npcGroup.add(npcHat);
  const npcStaff = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.4, 6), trunkMat);
  npcStaff.position.set(0.55, 1.2, 0.18);
  npcGroup.add(npcStaff);
  const npcMark = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    new THREE.MeshBasicMaterial({ color: 0xffd566 })
  );
  npcMark.position.y = 3.05;
  npcGroup.add(npcMark);
  npcGroup.position.set(npcX, npcY, npcZ);
  npcGroup.rotation.y = -0.8;
  group.add(npcGroup);

  // 营地篝火
  const fireX = npcX - 2.2;
  const fireZ = npcZ + 1.8;
  const fireY = sampleBaseHeight(fireX, fireZ);
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.45, 1.15, 6),
    new THREE.MeshBasicMaterial({ color: 0xff9e3d })
  );
  flame.position.set(fireX, fireY + 0.58, fireZ);
  group.add(flame);
  const fireLight = new THREE.PointLight(0xffa640, 1.6, 12);
  fireLight.position.set(fireX, fireY + 1.2, fireZ);
  group.add(fireLight);

  // 十二颗悬浮日耀碎片收集物
  const shardMat = new THREE.MeshStandardMaterial({
    color: 0xffe26b,
    emissive: 0xffae24,
    emissiveIntensity: 1.5,
    metalness: 0.4,
    roughness: 0.18,
  });
  const shards = SHARD_SPOTS.map((spot, idx) => {
    const sy = (spot.onBridge ? BRIDGE_DEF.deckY : sampleBaseHeight(spot.x, spot.z)) + spot.yOffset;
    const g = new THREE.Group();
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.72, 0), shardMat);
    gem.scale.set(0.72, 1.35, 0.72);
    g.add(gem);
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.05, 0.08, 6, 20),
      new THREE.MeshBasicMaterial({ color: 0xfff0a3, transparent: true, opacity: 0.65 })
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
    npc: { x: npcX, y: npcY, z: npcZ, name: 'Elder Corin', dialogue: 'Light the three sleeping Sky Beacons to calm the strait. Your Sunskiff glides right across the bay!' },
    update(time, dt) {
      npcMark.rotation.y += dt * 1.8;
      npcMark.position.y = 3.05 + Math.sin(time * 2.8) * 0.16;
      flame.scale.y = 0.88 + Math.sin(time * 12) * 0.18;
      for (const s of shards) {
        if (s.collected) continue;
        s.mesh.rotation.y += dt * 1.65;
        s.mesh.position.y = s.y + Math.sin(time * 2.4 + s.id) * 0.3;
        s.halo.rotation.z -= dt * 1.2;
      }
    },
  };
}
