// 五座原创地标建筑与天际信标光柱构建（每座具独特剪影与动态动画）
import { LANDMARKS, BRIDGE_DEF, PALETTE } from './config.js';
import { sampleBaseHeight } from './terrain.js';

function createBeaconAssembly(isLit) {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: PALETTE.stone, roughness: 0.78 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xc8a45c, roughness: 0.42, metalness: 0.45 });

  // 阶梯石坛与铜环
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.8, 0.8, 8), stoneMat);
  base1.position.y = 0.4;
  base1.receiveShadow = true;
  base1.castShadow = true;
  group.add(base1);

  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.6, 0.8, 8), stoneMat);
  base2.position.y = 1.2;
  base2.castShadow = true;
  group.add(base2);

  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.25, 2.2, 6), stoneMat);
  pedestal.position.y = 2.6;
  pedestal.castShadow = true;
  group.add(pedestal);

  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 0.8, 0.8, 8), trimMat);
  bowl.position.y = 3.85;
  bowl.castShadow = true;
  group.add(bowl);

  const crystalMat = new THREE.MeshStandardMaterial({
    color: isLit ? PALETTE.beaconLit : PALETTE.beaconUnlit,
    emissive: isLit ? PALETTE.beaconLit : PALETTE.beaconUnlit,
    emissiveIntensity: isLit ? 2.4 : 1.1,
    roughness: 0.15,
    metalness: 0.2,
  });
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), crystalMat);
  crystal.position.y = 5.4;
  group.add(crystal);

  const ringMat = new THREE.MeshStandardMaterial({
    color: isLit ? PALETTE.beaconGold : 0xffad60,
    emissive: isLit ? PALETTE.beaconGold : 0xff7b29,
    emissiveIntensity: isLit ? 1.0 : 0.45,
    metalness: 0.65,
    roughness: 0.3,
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.12, 8, 28), ringMat);
  ring.position.y = 5.4;
  ring.rotation.x = Math.PI * 0.35;
  group.add(ring);

  // 高耸通透的信标天柱：点亮时青金轻盈通透，绝不遮挡建筑与远山
  const beamMat = new THREE.MeshBasicMaterial({
    color: isLit ? PALETTE.beaconLit : PALETTE.beaconUnlit,
    transparent: true,
    opacity: isLit ? 0.16 : 0.12,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(isLit ? 0.85 : 0.52, isLit ? 1.35 : 0.88, 128, 12, 1, true), beamMat);
  beam.position.y = 69;
  group.add(beam);

  const haloMat = new THREE.MeshBasicMaterial({
    color: isLit ? PALETTE.beaconGold : PALETTE.beaconUnlit,
    transparent: true,
    opacity: isLit ? 0.16 : 0.1,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.7, 12, 12), haloMat);
  halo.position.y = 5.4;
  group.add(halo);

  const light = new THREE.PointLight(isLit ? PALETTE.beaconLit : PALETTE.beaconUnlit, isLit ? 1.25 : 0.65, 22);
  light.position.y = 5.8;
  group.add(light);

  return { group, crystal, ring, beam, beamMat, crystalMat, ringMat, haloMat, light };
}

function createCottage(roofColor, scale = 1) {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf4ead5, roughness: 0.88 });
  const timberMat = new THREE.MeshStandardMaterial({ color: PALETTE.timber, roughness: 0.9 });
  const roofMat = new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.78 });
  const winMat = new THREE.MeshStandardMaterial({ color: 0xffe4a0, emissive: 0xffb347, emissiveIntensity: 0.75 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.8, 4.6), wallMat);
  body.position.y = 1.9;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.75, 4.9), new THREE.MeshStandardMaterial({ color: PALETTE.stoneDark, roughness: 0.92 }));
  plinth.position.y = 0.37;
  g.add(plinth);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.45, 2.8, 4), roofMat);
  roof.rotation.y = Math.PI * 0.25;
  roof.scale.set(1.06, 1, 0.88);
  roof.position.y = 5.1;
  roof.castShadow = true;
  g.add(roof);

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.4, 0.75), new THREE.MeshStandardMaterial({ color: 0x9b8e7b, roughness: 0.9 }));
  chimney.position.set(1.7, 5.1, -0.7);
  chimney.castShadow = true;
  g.add(chimney);

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.0, 0.2), timberMat);
  door.position.set(0, 1.0, 2.32);
  g.add(door);

  for (const wx of [-1.7, 1.7]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.18), winMat);
    win.position.set(wx, 2.1, 2.32);
    g.add(win);
  }
  g.scale.setScalar(scale);
  return g;
}

function createWindmill(sailSpinners) {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xf1e5cb, roughness: 0.85 });
  const roofMat = new THREE.MeshStandardMaterial({ color: PALETTE.roofRed, roughness: 0.72 });
  const woodMat = new THREE.MeshStandardMaterial({ color: PALETTE.timber, roughness: 0.88 });
  const sailMat = new THREE.MeshStandardMaterial({ color: 0xfff6e0, side: THREE.DoubleSide, roughness: 0.75 });

  const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 3.3, 12.5, 10), stoneMat);
  tower.position.y = 6.25;
  tower.castShadow = true;
  tower.receiveShadow = true;
  g.add(tower);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(2.65, 3.3, 10), roofMat);
  cap.position.y = 14.0;
  cap.castShadow = true;
  g.add(cap);

  const hub = new THREE.Group();
  hub.position.set(0, 10.6, 2.65);
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1.2, 8), woodMat);
  axle.rotation.x = Math.PI * 0.5;
  hub.add(axle);

  for (let i = 0; i < 4; i++) {
    const armGroup = new THREE.Group();
    armGroup.rotation.z = (i * Math.PI) / 2;
    const spar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 7.6, 0.22), woodMat);
    spar.position.y = 3.8;
    armGroup.add(spar);
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 5.8), sailMat);
    cloth.position.set(0.95, 4.4, 0.14);
    cloth.rotation.y = 0.16;
    armGroup.add(cloth);
    hub.add(armGroup);
  }
  g.add(hub);
  sailSpinners.push(hub);
  return g;
}

function buildMillhaven(group, sailSpinners) {
  const cx = -54;
  const cz = 40;
  const wm1 = createWindmill(sailSpinners);
  wm1.position.set(cx - 10, sampleBaseHeight(cx - 10, cz - 10), cz - 10);
  wm1.rotation.y = -0.65;
  group.add(wm1);

  const wm2 = createWindmill(sailSpinners);
  wm2.position.set(cx + 15, sampleBaseHeight(cx + 15, cz + 11), cz + 11);
  wm2.scale.setScalar(0.82);
  wm2.rotation.y = -0.85;
  group.add(wm2);

  const cottages = [
    { x: cx - 16, z: cz + 7, rot: 0.7, roof: PALETTE.roofRed, s: 1.0 },
    { x: cx - 4, z: cz + 16, rot: 2.3, roof: PALETTE.roofBlue, s: 0.95 },
    { x: cx + 4, z: cz - 16, rot: -0.4, roof: PALETTE.roofRed, s: 0.92 },
    { x: cx - 22, z: cz - 4, rot: 1.15, roof: PALETTE.roofBlue, s: 0.85 },
  ];
  for (const c of cottages) {
    const house = createCottage(c.roof, c.s);
    house.position.set(c.x, sampleBaseHeight(c.x, c.z) - 0.1, c.z);
    house.rotation.y = c.rot;
    group.add(house);
  }

  // 村口石井广场
  const wellBase = new THREE.Mesh(
    new THREE.CylinderGeometry(1.4, 1.55, 1.1, 10),
    new THREE.MeshStandardMaterial({ color: PALETTE.stoneDark, roughness: 0.9 })
  );
  wellBase.position.set(cx + 1, sampleBaseHeight(cx + 1, cz + 2) + 0.55, cz + 2);
  wellBase.castShadow = true;
  group.add(wellBase);
}

function buildTidewatch(group, lighthouseRotors) {
  const cx = 112;
  const cz = 86;
  const baseY = sampleBaseHeight(cx, cz);
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf7efe0, roughness: 0.78 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xcc4632, roughness: 0.72 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xc9a04d, metalness: 0.6, roughness: 0.35 });

  // 红白条纹海岸灯塔高塔
  const bands = 6;
  const bandH = 4.2;
  for (let i = 0; i < bands; i++) {
    const rTop = 3.8 - i * 0.36;
    const rBot = 3.8 - (i - 1) * 0.36;
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(rTop, Math.min(4.2, rBot), bandH, 14),
      i % 2 === 0 ? creamMat : redMat
    );
    seg.position.set(cx, baseY + i * bandH + bandH * 0.5, cz);
    seg.castShadow = true;
    seg.receiveShadow = true;
    group.add(seg);
  }
  const deckY = baseY + bands * bandH;
  const gallery = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 2.5, 0.85, 14), brassMat);
  gallery.position.set(cx, deckY + 0.4, cz);
  group.add(gallery);

  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 1.75, 3.0, 12),
    new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffc84d, emissiveIntensity: 2.0, transparent: true, opacity: 0.85 })
  );
  glass.position.set(cx, deckY + 2.3, cz);
  group.add(glass);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.8, 12), redMat);
  cap.position.set(cx, deckY + 5.1, cz);
  cap.castShadow = true;
  group.add(cap);

  // 旋转灯塔光束
  const rotor = new THREE.Group();
  rotor.position.set(cx, deckY + 2.3, cz);
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0xffe49c,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  for (const dir of [1, -1]) {
    const beam = new THREE.Mesh(new THREE.ConeGeometry(4.2, 34, 10, 1, true), coneMat);
    beam.rotation.z = dir * Math.PI * 0.5;
    beam.position.x = dir * 17;
    rotor.add(beam);
  }
  group.add(rotor);
  lighthouseRotors.push(rotor);

  // 延伸向翡翠海湾的木栈桥与帆船
  const pierMat = new THREE.MeshStandardMaterial({ color: PALETTE.timber, roughness: 0.88 });
  const pier = new THREE.Mesh(new THREE.BoxGeometry(24, 0.55, 4.2), pierMat);
  pier.position.set(cx - 26, 2.2, cz - 28);
  pier.rotation.y = 0.72;
  pier.castShadow = true;
  pier.receiveShadow = true;
  group.add(pier);

  // 停泊帆船
  const boat = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.1, 6.2), new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.85 }));
  hull.position.y = 0.4;
  boat.add(hull);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 7.2, 6), pierMat);
  mast.position.set(0, 4.0, 0);
  boat.add(mast);
  const sail = new THREE.Mesh(new THREE.ConeGeometry(2.6, 5.6, 3), new THREE.MeshStandardMaterial({ color: 0xfff8e6, side: THREE.DoubleSide }));
  sail.position.set(0.3, 4.1, 0.4);
  sail.scale.set(0.18, 1, 1.1);
  sail.rotation.y = 0.35;
  boat.add(sail);
  boat.position.set(cx - 38, 0.15, cz - 42);
  boat.rotation.y = 0.9;
  group.add(boat);
}

function buildSkyarchBridge(group, bannerMeshes) {
  const sx = BRIDGE_DEF.startX;
  const sz = BRIDGE_DEF.startZ;
  const ex = BRIDGE_DEF.endX;
  const ez = BRIDGE_DEF.endZ;
  const dx = ex - sx;
  const dz = ez - sz;
  const len = Math.hypot(dx, dz);
  const yaw = Math.atan2(dx, dz);
  const mx = (sx + ex) * 0.5;
  const mz = (sz + ez) * 0.5;
  const deckY = BRIDGE_DEF.deckY;

  const bridge = new THREE.Group();
  bridge.position.set(mx, 0, mz);
  bridge.rotation.y = yaw;

  const stoneMat = new THREE.MeshStandardMaterial({ color: PALETTE.stone, roughness: 0.8 });
  const trimMat = new THREE.MeshStandardMaterial({ color: PALETTE.stoneDark, roughness: 0.85 });
  const roadMat = new THREE.MeshStandardMaterial({ color: 0xd9c6a2, roughness: 0.88 });
  const bannerMatTeal = new THREE.MeshStandardMaterial({ color: 0x2299a6, side: THREE.DoubleSide, roughness: 0.65 });
  const bannerMatGold = new THREE.MeshStandardMaterial({ color: 0xe69f2e, side: THREE.DoubleSide, roughness: 0.65 });

  // 主桥面与两侧矮墙护栏
  const deck = new THREE.Mesh(new THREE.BoxGeometry(BRIDGE_DEF.width, 1.4, len + 12), roadMat);
  deck.position.y = deckY - 0.7;
  deck.receiveShadow = true;
  deck.castShadow = true;
  bridge.add(deck);

  for (const side of [-1, 1]) {
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.25, len + 8), stoneMat);
    parapet.position.set(side * (BRIDGE_DEF.width * 0.5 - 0.48), deckY + 0.62, 0);
    parapet.castShadow = true;
    parapet.receiveShadow = true;
    bridge.add(parapet);
  }

  // 三孔雄伟砂岩拱桥墩，直接深入海底
  const pierCount = 4;
  for (let i = 0; i < pierCount; i++) {
    const pz = -len * 0.46 + (i / (pierCount - 1)) * len * 0.92;
    const pier = new THREE.Mesh(new THREE.BoxGeometry(BRIDGE_DEF.width + 1.8, deckY + 11, 5.2), stoneMat);
    pier.position.set(0, (deckY - 11) * 0.5, pz);
    pier.castShadow = true;
    pier.receiveShadow = true;
    bridge.add(pier);

    // 两端桥头门楼方尖塔
    if (i === 0 || i === pierCount - 1) {
      for (const side of [-1, 1]) {
        const obelisk = new THREE.Mesh(new THREE.BoxGeometry(1.8, 12.5, 1.8), stoneMat);
        obelisk.position.set(side * (BRIDGE_DEF.width * 0.5 + 0.4), deckY + 6.2, pz);
        obelisk.castShadow = true;
        bridge.add(obelisk);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.0, 4), trimMat);
        cap.rotation.y = Math.PI * 0.25;
        cap.position.set(side * (BRIDGE_DEF.width * 0.5 + 0.4), deckY + 14.0, pz);
        bridge.add(cap);
      }
      // 高耸迎宾拱门横梁
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(BRIDGE_DEF.width + 3.2, 2.0, 2.1), trimMat);
      lintel.position.set(0, deckY + 10.6, pz);
      lintel.castShadow = true;
      bridge.add(lintel);
    }

    // 垂挂迎风旗帜
    for (const side of [-1, 1]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 5.8, 6), trimMat);
      pole.position.set(side * (BRIDGE_DEF.width * 0.5 + 0.25), deckY + 3.5, pz);
      bridge.add(pole);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 3.4), (i + (side > 0 ? 1 : 0)) % 2 === 0 ? bannerMatTeal : bannerMatGold);
      flag.position.set(side * (BRIDGE_DEF.width * 0.5 + 0.85), deckY + 4.4, pz);
      bridge.add(flag);
      bannerMeshes.push(flag);
    }
  }

  // 半圆大拱券，创造极具识别度的海上巨桥剪影
  for (let i = 0; i < 3; i++) {
    const z0 = -len * 0.46 + (i / 3) * len * 0.92;
    const z1 = -len * 0.46 + ((i + 1) / 3) * len * 0.92;
    const midZ = (z0 + z1) * 0.5;
    const span = (z1 - z0) * 0.5;
    const arch = new THREE.Mesh(new THREE.TorusGeometry(span - 1.2, 1.55, 8, 24, Math.PI), stoneMat);
    arch.rotation.y = Math.PI * 0.5;
    arch.scale.set(1, 1.05, 3.1);
    arch.position.set(0, deckY - span * 0.96, midZ);
    arch.castShadow = true;
    bridge.add(arch);
  }

  group.add(bridge);
}

function buildSunstoneCircle(group, floatingRings) {
  const cx = -116;
  const cz = -74;
  const baseY = sampleBaseHeight(cx, cz);
  const ochreMat = new THREE.MeshStandardMaterial({ color: 0xd99b66, roughness: 0.85 });
  const darkRockMat = new THREE.MeshStandardMaterial({ color: 0xa6633f, roughness: 0.9 });
  const runeMat = new THREE.MeshStandardMaterial({ color: 0xffd278, emissive: 0xff9b38, emissiveIntensity: 0.85, roughness: 0.35 });

  // 镶嵌符文圆形祭坛地面
  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(16, 17.5, 1.2, 16), darkRockMat);
  plaza.position.set(cx, baseY + 0.3, cz);
  plaza.receiveShadow = true;
  group.add(plaza);

  const count = 8;
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2;
    const px = cx + Math.cos(ang) * 12.8;
    const pz = cz + Math.sin(ang) * 12.8;
    const h = i % 2 === 0 ? 11.5 : 8.2;
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(2.6, h, 1.8), ochreMat);
    pillar.position.set(px, baseY + h * 0.5, pz);
    pillar.rotation.y = -ang + Math.PI * 0.5;
    pillar.castShadow = true;
    group.add(pillar);

    if (i % 2 === 0) {
      const nextAng = ((i + 1) / count) * Math.PI * 2;
      const lx = (px + cx + Math.cos(nextAng) * 12.8) * 0.5;
      const lz = (pz + cz + Math.sin(nextAng) * 12.8) * 0.5;
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.5, 2.2), darkRockMat);
      lintel.position.set(lx, baseY + 9.2, lz);
      lintel.rotation.y = -((ang + nextAng) * 0.5) + Math.PI * 0.5;
      lintel.castShadow = true;
      group.add(lintel);
    }
  }

  // 悬浮旋转日环
  const halo = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.32, 10, 32), runeMat);
  halo.position.set(cx, baseY + 14.5, cz);
  halo.rotation.x = Math.PI * 0.12;
  group.add(halo);
  floatingRings.push(halo);
}

function buildAstralObservatory(group, astroRings) {
  const cx = 36;
  const cz = -138;
  const baseY = sampleBaseHeight(cx, cz);
  const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.72 });
  const slateMat = new THREE.MeshStandardMaterial({ color: 0x3f5e7a, roughness: 0.52, metalness: 0.25 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a94d, metalness: 0.72, roughness: 0.28 });

  const terrace = new THREE.Mesh(new THREE.CylinderGeometry(16, 19.5, 4.5, 16), ivoryMat);
  terrace.position.set(cx, baseY + 1.0, cz);
  terrace.receiveShadow = true;
  terrace.castShadow = true;
  group.add(terrace);

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 10.2, 16, 16), ivoryMat);
  drum.position.set(cx, baseY + 11.2, cz);
  drum.castShadow = true;
  drum.receiveShadow = true;
  group.add(drum);

  const dome = new THREE.Mesh(new THREE.SphereGeometry(8.8, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), slateMat);
  dome.position.set(cx, baseY + 19.0, cz);
  dome.castShadow = true;
  group.add(dome);

  // 黄铜观星望远镜筒与双尖塔
  const scope = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.5, 12, 10), brassMat);
  scope.position.set(cx - 2.6, baseY + 24.5, cz + 5.8);
  scope.rotation.x = Math.PI * 0.34;
  scope.rotation.z = 0.22;
  scope.castShadow = true;
  group.add(scope);

  const spire = new THREE.Mesh(new THREE.ConeGeometry(1.2, 14, 8), brassMat);
  spire.position.set(cx, baseY + 32.5, cz);
  group.add(spire);

  // 环绕天文台的巨型黄铜浑天仪环，远景极易辨识
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(13.8, 0.38, 8, 36), brassMat);
  outerRing.position.set(cx, baseY + 22, cz);
  outerRing.rotation.set(0.42, 0.3, 0.2);
  group.add(outerRing);
  astroRings.push(outerRing);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(11.4, 0.28, 8, 32), brassMat);
  innerRing.position.set(cx, baseY + 22, cz);
  innerRing.rotation.set(-0.55, 0.8, 0.15);
  group.add(innerRing);
  astroRings.push(innerRing);
}

export function buildLandmarks(scene) {
  const group = new THREE.Group();
  group.name = 'HorizonLandmarks';
  const sailSpinners = [];
  const lighthouseRotors = [];
  const bannerMeshes = [];
  const floatingRings = [];
  const astroRings = [];
  const beacons = new Map();

  buildMillhaven(group, sailSpinners);
  buildTidewatch(group, lighthouseRotors);
  buildSkyarchBridge(group, bannerMeshes);
  buildSunstoneCircle(group, floatingRings);
  buildAstralObservatory(group, astroRings);

  // 为每座地标安置可点亮信标祭坛与天柱
  for (const lm of LANDMARKS) {
    const bx = lm.x + lm.beaconOffset.x;
    const bz = lm.z + lm.beaconOffset.z;
    const by = lm.isBridge ? BRIDGE_DEF.deckY : sampleBaseHeight(bx, bz);
    const beacon = createBeaconAssembly(lm.initialLit);
    beacon.group.position.set(bx, by, bz);
    group.add(beacon.group);
    beacons.set(lm.id, { ...beacon, x: bx, y: by, z: bz, lit: lm.initialLit, landmark: lm });
  }

  scene.add(group);

  return {
    group,
    beacons,
    setBeaconLit(id, lit) {
      const b = beacons.get(id);
      if (!b) return;
      b.lit = lit;
      const col = lit ? PALETTE.beaconLit : PALETTE.beaconUnlit;
      b.crystalMat.color.setHex(col);
      b.crystalMat.emissive.setHex(col);
      b.crystalMat.emissiveIntensity = lit ? 1.8 : 0.95;
      b.beamMat.color.setHex(col);
      b.beamMat.opacity = lit ? 0.18 : 0.12;
      b.beam.scale.set(lit ? 1.35 : 1.0, 1, lit ? 1.35 : 1.0);
      b.ringMat.color.setHex(lit ? PALETTE.beaconGold : 0xffad60);
      b.ringMat.emissive.setHex(lit ? PALETTE.beaconGold : 0xff7b29);
      b.haloMat.color.setHex(lit ? PALETTE.beaconGold : PALETTE.beaconUnlit);
      b.light.color.setHex(col);
      b.light.intensity = lit ? 1.6 : 0.7;
    },
    update(time, dt) {
      for (const s of sailSpinners) s.rotation.z -= dt * 0.55;
      for (const r of lighthouseRotors) r.rotation.y += dt * 0.45;
      for (let i = 0; i < bannerMeshes.length; i++) {
        bannerMeshes[i].rotation.y = Math.sin(time * 2.4 + i * 0.9) * 0.24;
      }
      for (const ring of floatingRings) ring.rotation.z += dt * 0.28;
      astroRings.forEach((ring, i) => {
        ring.rotation.y += dt * (i === 0 ? 0.16 : -0.22);
      });
      for (const b of beacons.values()) {
        b.crystal.rotation.y += dt * (b.lit ? 1.5 : 0.8);
        b.crystal.position.y = 5.4 + Math.sin(time * 2.2) * 0.25;
        b.ring.rotation.z += dt * (b.lit ? 1.2 : 0.5);
        const pulse = b.lit ? 0.15 + Math.sin(time * 2.5) * 0.04 : 0.10 + Math.sin(time * 3.8) * 0.05;
        b.beamMat.opacity = pulse;
      }
    },
  };
}
