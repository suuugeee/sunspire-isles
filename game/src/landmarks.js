// 五座原创地标精致建筑群与天际信标构建（石砌肌理、木构窗格、拱券灯柱、彩旗与动态船帆）
import { LANDMARKS, BRIDGE_DEF, PALETTE } from './config.js';
import { sampleBaseHeight } from './terrain.js';
import { getStoneWallTex, getRoofTileTex, getTimberTex, getSailTex, getCopperDomeTex } from './textures.js';

function createBeaconAssembly(isLit) {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ map: getStoneWallTex('#e5dac4', '#8e7e64', 2, 1), roughness: 0.76 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xd0a448, roughness: 0.34, metalness: 0.62 });

  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4.1, 0.85, 8), stoneMat);
  base1.position.y = 0.42;
  base1.receiveShadow = true;
  base1.castShadow = true;
  group.add(base1);

  const compassRing = new THREE.Mesh(new THREE.RingGeometry(2.55, 3.0, 24), trimMat);
  compassRing.rotation.x = -Math.PI * 0.5;
  compassRing.position.y = 0.87;
  group.add(compassRing);

  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.75, 0.85, 8), stoneMat);
  base2.position.y = 1.25;
  base2.castShadow = true;
  group.add(base2);

  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.32, 2.35, 8), stoneMat);
  pedestal.position.y = 2.68;
  pedestal.castShadow = true;
  group.add(pedestal);

  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 0.85, 0.85, 8), trimMat);
  bowl.position.y = 3.95;
  bowl.castShadow = true;
  group.add(bowl);

  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI * 0.25;
    const prong = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.45, 4), trimMat);
    prong.position.set(Math.cos(a) * 1.15, 4.55, Math.sin(a) * 1.15);
    prong.rotation.z = -Math.cos(a) * 0.25;
    prong.rotation.x = Math.sin(a) * 0.25;
    group.add(prong);
  }

  const col = isLit ? PALETTE.beaconLit : PALETTE.beaconUnlit;
  const crystalMat = new THREE.MeshStandardMaterial({
    color: col, emissive: col, emissiveIntensity: isLit ? 2.1 : 1.05, roughness: 0.12, metalness: 0.22,
  });
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), crystalMat);
  crystal.scale.set(0.88, 1.28, 0.88);
  crystal.position.y = 5.5;
  group.add(crystal);

  const ringMat = new THREE.MeshStandardMaterial({
    color: isLit ? PALETTE.beaconGold : 0xffad60,
    emissive: isLit ? PALETTE.beaconGold : 0xff7b29,
    emissiveIntensity: isLit ? 0.95 : 0.45,
    metalness: 0.68, roughness: 0.28,
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.11, 8, 28), ringMat);
  ring.position.y = 5.5;
  ring.rotation.x = Math.PI * 0.34;
  group.add(ring);

  const beamMat = new THREE.MeshBasicMaterial({
    color: col, transparent: true, opacity: isLit ? 0.15 : 0.10,
    side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(isLit ? 0.72 : 0.46, isLit ? 1.28 : 0.82, 132, 12, 1, true), beamMat);
  beam.position.y = 70;
  group.add(beam);

  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, opacity: isLit ? 0.22 : 0.1,
    side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.38, 128, 8, 1, true), coreMat);
  core.position.y = 68;
  group.add(core);

  const haloMat = new THREE.MeshBasicMaterial({
    color: isLit ? PALETTE.beaconGold : PALETTE.beaconUnlit,
    transparent: true, opacity: isLit ? 0.18 : 0.11,
    depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.85, 12, 12), haloMat);
  halo.position.y = 5.5;
  group.add(halo);

  const light = new THREE.PointLight(col, isLit ? 1.35 : 0.7, 24);
  light.position.y = 5.8;
  group.add(light);

  return { group, crystal, ring, beam, beamMat, coreMat, crystalMat, ringMat, haloMat, light };
}

function createCottage(roofHex, roofDark, scale = 1) {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf4ead2, roughness: 0.86 });
  const stoneMat = new THREE.MeshStandardMaterial({ map: getStoneWallTex('#a89b87', '#6c604e', 2, 1), roughness: 0.9 });
  const timberMat = new THREE.MeshStandardMaterial({ map: getTimberTex('#5e381f'), roughness: 0.88 });
  const roofMat = new THREE.MeshStandardMaterial({ map: getRoofTileTex(roofHex, roofDark), roughness: 0.74 });
  const winMat = new THREE.MeshStandardMaterial({ color: 0xffe69e, emissive: 0xffa62e, emissiveIntensity: 0.95 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3f8a36, roughness: 0.85 });
  const flowerMat = new THREE.MeshStandardMaterial({ color: 0xeb5a46, roughness: 0.8 });

  // 石砌墙基
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.95, 5.1), stoneMat);
  plinth.position.y = 0.42;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  g.add(plinth);

  const body = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.6, 4.6), wallMat);
  body.position.y = 2.6;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // 半木构角柱与腰梁
  for (const sx of [-2.82, 2.82]) {
    for (const sz of [-2.32, 2.32]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.7, 0.26), timberMat);
      post.position.set(sx, 2.6, sz);
      g.add(post);
    }
  }
  const beamF = new THREE.Mesh(new THREE.BoxGeometry(5.88, 0.22, 4.86), timberMat);
  beamF.position.y = 4.35;
  g.add(beamF);
  const beamM = new THREE.Mesh(new THREE.BoxGeometry(5.82, 0.16, 4.82), timberMat);
  beamM.position.y = 2.35;
  g.add(beamM);

  // 人字形出檐瓦屋顶（告别简单金字塔）
  const rShape = new THREE.Shape();
  rShape.moveTo(-3.45, 0);
  rShape.lineTo(0, 2.75);
  rShape.lineTo(3.45, 0);
  rShape.closePath();
  const rGeo = new THREE.ExtrudeGeometry(rShape, { depth: 5.5, bevelEnabled: false });
  rGeo.translate(0, 0, -2.75);
  const roof = new THREE.Mesh(rGeo, roofMat);
  roof.position.y = 4.32;
  roof.castShadow = true;
  roof.receiveShadow = true;
  g.add(roof);

  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 5.7), timberMat);
  ridge.position.y = 7.08;
  g.add(ridge);

  // 石烟囱
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.6, 0.85), stoneMat);
  chimney.position.set(1.65, 6.2, -0.9);
  chimney.castShadow = true;
  g.add(chimney);
  const cCap = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.24, 1.08), timberMat);
  cCap.position.set(1.65, 7.55, -0.9);
  g.add(cCap);

  // 木门、台阶与暖光窗格+花槽
  const step = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.35, 0.85), stoneMat);
  step.position.set(0, 0.25, 2.72);
  g.add(step);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.05, 0.22), timberMat);
  door.position.set(0, 1.55, 2.34);
  g.add(door);

  for (const wx of [-1.72, 1.72]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.18, 0.2), timberMat);
    frame.position.set(wx, 2.95, 2.34);
    g.add(frame);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.92, 0.24), winMat);
    pane.position.set(wx, 2.95, 2.34);
    g.add(pane);
    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, 0.28), timberMat);
    mullionV.position.set(wx, 2.95, 2.34);
    g.add(mullionV);
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.28, 0.36), timberMat);
    box.position.set(wx, 2.32, 2.46);
    g.add(box);
    const f1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), leafMat);
    f1.position.set(wx - 0.25, 2.52, 2.48);
    const f2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), flowerMat);
    f2.position.set(wx + 0.18, 2.54, 2.48);
    g.add(f1, f2);
  }
  // 侧面暖窗增加各角度可读性
  for (const sx of [-2.82, 2.82]) {
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.92, 0.92), winMat);
    pane.position.set(sx, 2.95, 0);
    g.add(pane);
  }

  g.scale.setScalar(scale);
  return { group: g, chimneyOffset: new THREE.Vector3(1.65 * scale, 7.8 * scale, -0.9 * scale) };
}

function createWindmill(sailSpinners) {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ map: getStoneWallTex('#efe2c4', '#9c8b6e', 3, 3), roughness: 0.8 });
  const baseMat = new THREE.MeshStandardMaterial({ map: getStoneWallTex('#9b8f7a', '#5e5344', 3, 1), roughness: 0.9 });
  const roofMat = new THREE.MeshStandardMaterial({ map: getRoofTileTex('#c24930', '#7e2918'), roughness: 0.72 });
  const woodMat = new THREE.MeshStandardMaterial({ map: getTimberTex('#5e381f'), roughness: 0.85 });
  const sailMat = new THREE.MeshStandardMaterial({ map: getSailTex('#fbf1d6', '#e6c373', '#cc6b35'), side: THREE.DoubleSide, roughness: 0.72 });
  const winMat = new THREE.MeshStandardMaterial({ color: 0xffe49c, emissive: 0xffa62b, emissiveIntensity: 0.9 });

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3.45, 3.85, 2.2, 12), baseMat);
  plinth.position.y = 0.9;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  g.add(plinth);

  const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 3.35, 11.2, 12), stoneMat);
  tower.position.y = 7.4;
  tower.castShadow = true;
  tower.receiveShadow = true;
  g.add(tower);

  const balcony = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.1, 0.35, 12), woodMat);
  balcony.position.y = 5.4;
  g.add(balcony);

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.1, 0.4), woodMat);
  door.position.set(0, 2.2, 3.25);
  g.add(door);
  for (const wy of [6.4, 9.2]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.92, 0.35), winMat);
    win.position.set(0, wy, 2.65);
    g.add(win);
  }

  const cap = new THREE.Mesh(new THREE.ConeGeometry(2.85, 3.6, 12), roofMat);
  cap.position.y = 14.6;
  cap.castShadow = true;
  g.add(cap);

  // 经典木格风车四叶帆
  const hub = new THREE.Group();
  hub.position.set(0, 11.2, 2.65);
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 1.4, 8), woodMat);
  axle.rotation.x = Math.PI * 0.5;
  hub.add(axle);

  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Group();
    arm.rotation.z = (i * Math.PI) / 2;
    const spar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 8.2, 0.24), woodMat);
    spar.position.y = 4.1;
    arm.add(spar);
    for (let r = 0; r < 5; r++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.11, 0.12), woodMat);
      bar.position.set(0.95, 2.3 + r * 1.28, 0.08);
      bar.rotation.y = 0.14;
      arm.add(bar);
    }
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 5.75), sailMat);
    cloth.position.set(0.98, 4.8, 0.14);
    cloth.rotation.y = 0.14;
    cloth.castShadow = true;
    arm.add(cloth);
    hub.add(arm);
  }
  g.add(hub);
  sailSpinners.push(hub);
  return g;
}

function addBuntingString(group, p1, p2, colors) {
  const matPole = new THREE.MeshStandardMaterial({ color: PALETTE.timber, roughness: 0.9 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0x4b3624, roughness: 0.95 });
  for (const p of [p1, p2]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 4.8, 6), matPole);
    pole.position.set(p.x, p.y + 2.2, p.z);
    pole.castShadow = true;
    group.add(pole);
  }
  const ropePts = [];
  const steps = 10;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const sag = Math.sin(t * Math.PI) * 0.95;
    const x = p1.x + (p2.x - p1.x) * t;
    const z = p1.z + (p2.z - p1.z) * t;
    const y = p1.y + (p2.y - p1.y) * t + 4.35 - sag;
    ropePts.push(new THREE.Vector3(x, y, z));
    if (i > 0 && i < steps) {
      const flag = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 0.56, 3),
        new THREE.MeshStandardMaterial({ color: colors[i % colors.length], side: THREE.DoubleSide })
      );
      flag.rotation.z = Math.PI;
      flag.rotation.y = Math.atan2(p2.x - p1.x, p2.z - p1.z);
      flag.position.set(x, y - 0.28, z);
      group.add(flag);
    }
  }
  const ropeCurve = new THREE.CatmullRomCurve3(ropePts);
  const rope = new THREE.Mesh(new THREE.TubeGeometry(ropeCurve, 18, 0.045, 5, false), ropeMat);
  group.add(rope);
}

function buildMillhaven(group, sailSpinners, smokeSources) {
  const cx = -54;
  const cz = 40;
  const wm1 = createWindmill(sailSpinners);
  wm1.position.set(cx - 11, sampleBaseHeight(cx - 11, cz - 10) - 0.25, cz - 10);
  wm1.rotation.y = -0.62;
  group.add(wm1);

  const wm2 = createWindmill(sailSpinners);
  wm2.position.set(cx + 16, sampleBaseHeight(cx + 16, cz + 10) - 0.25, cz + 10);
  wm2.scale.setScalar(0.84);
  wm2.rotation.y = -0.88;
  group.add(wm2);

  const cottages = [
    { x: cx - 17, z: cz + 7, rot: 0.72, hex: '#c24930', dark: '#7e2918', s: 1.0 },
    { x: cx - 4, z: cz + 17, rot: 2.32, hex: '#2a658e', dark: '#1a3f59', s: 0.96 },
    { x: cx + 4, z: cz - 16, rot: -0.35, hex: '#c24930', dark: '#7e2918', s: 0.94 },
    { x: cx - 23, z: cz - 5, rot: 1.12, hex: '#2a658e', dark: '#1a3f59', s: 0.86 },
  ];
  for (let i = 0; i < cottages.length; i++) {
    const c = cottages[i];
    const built = createCottage(c.hex, c.dark, c.s);
    const cy = sampleBaseHeight(c.x, c.z) - 0.25;
    built.group.position.set(c.x, cy, c.z);
    built.group.rotation.y = c.rot;
    group.add(built.group);
    if (i < 3) {
      const worldChimney = built.chimneyOffset.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), c.rot);
      smokeSources.push({ x: c.x + worldChimney.x, y: cy + worldChimney.y, z: c.z + worldChimney.z });
    }
  }

  // 村口带木棚石井与彩旗串
  const wellMat = new THREE.MeshStandardMaterial({ map: getStoneWallTex('#9a8f7b', '#5e5344', 3, 1), roughness: 0.9 });
  const woodMat = new THREE.MeshStandardMaterial({ map: getTimberTex('#633b20'), roughness: 0.88 });
  const wx = cx + 1.5;
  const wz = cz + 2.5;
  const wy = sampleBaseHeight(wx, wz);
  const well = new THREE.Group();
  const wBase = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.65, 1.2, 10), wellMat);
  wBase.position.y = 0.55;
  wBase.castShadow = true;
  well.add(wBase);
  for (const sx of [-1.15, 1.15]) {
    const wp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.2, 0.18), woodMat);
    wp.position.set(sx, 2.0, 0);
    well.add(wp);
  }
  const wRoof = new THREE.Mesh(new THREE.ConeGeometry(2.05, 1.15, 4), new THREE.MeshStandardMaterial({ map: getRoofTileTex('#c24930', '#7e2918') }));
  wRoof.rotation.y = Math.PI * 0.25;
  wRoof.position.y = 3.45;
  wRoof.castShadow = true;
  well.add(wRoof);
  well.position.set(wx, wy - 0.1, wz);
  group.add(well);

  addBuntingString(group,
    { x: cx - 10, y: sampleBaseHeight(cx - 10, cz + 2), z: cz + 2 },
    { x: cx + 7, y: sampleBaseHeight(cx + 7, cz - 2), z: cz - 2 },
    [0xe04a38, 0xf2b63d, 0x2299a6, 0xf7ebd0]
  );

  // 村庄木箱、酒桶与花圃矮墙
  const barrelMat = new THREE.MeshStandardMaterial({ map: getTimberTex('#7d4a26'), roughness: 0.85 });
  const flowerColors = [0xff6b57, 0xffd147, 0x6ce3dc, 0xff9ec4];
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x3b8532, roughness: 0.86 });
  for (const [bx, bz] of [[cx - 11.5, cz + 8.5], [cx - 10.6, cz + 9.2], [cx + 4.5, cz + 1.8]]) {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.45, 0.95, 8), barrelMat);
    br.position.set(bx, sampleBaseHeight(bx, bz) + 0.42, bz);
    br.castShadow = true;
    group.add(br);
  }
  for (let i = 0; i < 6; i++) {
    const fx = cx - 8 + i * 2.1;
    const fz = cz + 6.5 + (i % 2) * 1.4;
    const fy = sampleBaseHeight(fx, fz);
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), bushMat);
    bush.position.set(fx, fy + 0.3, fz);
    group.add(bush);
    const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), new THREE.MeshStandardMaterial({ color: flowerColors[i % 4] }));
    bloom.position.set(fx + 0.25, fy + 0.62, fz + 0.15);
    group.add(bloom);
  }
}

function buildTidewatch(group, lighthouseRotors, bobbingBoats) {
  const cx = 112;
  const cz = 86;
  const baseY = sampleBaseHeight(cx, cz);
  const creamMat = new THREE.MeshStandardMaterial({ map: getStoneWallTex('#f4ead4', '#c9bca2', 3, 1), roughness: 0.72 });
  const redMat = new THREE.MeshStandardMaterial({ map: getStoneWallTex('#c7412d', '#8a2819', 3, 1), roughness: 0.7 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd0a448, metalness: 0.65, roughness: 0.3 });
  const woodMat = new THREE.MeshStandardMaterial({ map: getTimberTex('#6b4226'), roughness: 0.86 });

  const bands = 6;
  const bandH = 4.6;
  for (let i = 0; i < bands; i++) {
    const rTop = 4.0 - i * 0.36;
    const rBot = 4.0 - (i - 1) * 0.36;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, Math.min(4.4, rBot), bandH, 16), i % 2 === 0 ? creamMat : redMat);
    seg.position.set(cx, baseY + i * bandH + bandH * 0.5, cz);
    seg.castShadow = true;
    seg.receiveShadow = true;
    group.add(seg);
  }
  const deckY = baseY + bands * bandH;
  const gallery = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 2.5, 0.9, 16), brassMat);
  gallery.position.set(cx, deckY + 0.45, cz);
  group.add(gallery);
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(1.85, 1.85, 3.2, 12),
    new THREE.MeshStandardMaterial({ color: 0xfff5cc, emissive: 0xffc645, emissiveIntensity: 2.2, transparent: true, opacity: 0.88 })
  );
  glass.position.set(cx, deckY + 2.4, cz);
  group.add(glass);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(2.85, 3.1, 14), redMat);
  cap.position.set(cx, deckY + 5.4, cz);
  cap.castShadow = true;
  group.add(cap);

  // 灯塔守望小屋
  const keeper = createCottage('#c24930', '#7e2918', 0.82);
  keeper.group.position.set(cx - 8.5, sampleBaseHeight(cx - 8.5, cz + 7.5) - 0.25, cz + 7.5);
  keeper.group.rotation.y = -0.6;
  group.add(keeper.group);

  const rotor = new THREE.Group();
  rotor.position.set(cx, deckY + 2.4, cz);
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0xffe49c, transparent: true, opacity: 0.22,
    depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  });
  for (const dir of [1, -1]) {
    const beam = new THREE.Mesh(new THREE.ConeGeometry(4.5, 38, 10, 1, true), coneMat);
    beam.rotation.z = dir * Math.PI * 0.5;
    beam.position.x = dir * 19;
    rotor.add(beam);
  }
  group.add(rotor);
  lighthouseRotors.push(rotor);

  // 带木桩柱基与挂灯的海岸栈桥
  const pier = new THREE.Group();
  const deck = new THREE.Mesh(new THREE.BoxGeometry(24, 0.55, 4.4), woodMat);
  deck.castShadow = true;
  deck.receiveShadow = true;
  pier.add(deck);
  for (let i = -2; i <= 2; i++) {
    for (const s of [-1.7, 1.7]) {
      const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 4.6, 8), woodMat);
      piling.position.set(i * 4.8, -1.5, s);
      pier.add(piling);
    }
  }
  pier.position.set(cx - 26, 2.1, cz - 28);
  pier.rotation.y = 0.72;
  group.add(pier);

  // 摇曳帆船两艘
  const sailMat = new THREE.MeshStandardMaterial({ map: getSailTex('#fbf4e4', '#e8aa3a', '#c94c34'), side: THREE.DoubleSide });
  for (const [ox, oz, ry, sc] of [[-38, -42, 0.9, 1.05], [-18, -56, 2.1, 0.78]]) {
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.2, 6.4), woodMat);
    hull.position.y = 0.4;
    boat.add(hull);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 7.6, 6), woodMat);
    mast.position.set(0, 4.2, 0);
    boat.add(mast);
    const sail = new THREE.Mesh(new THREE.ConeGeometry(2.8, 5.8, 3), sailMat);
    sail.position.set(0.35, 4.3, 0.4);
    sail.scale.set(0.16, 1, 1.15);
    sail.rotation.y = 0.35;
    boat.add(sail);
    boat.position.set(cx + ox, 0.15, cz + oz);
    boat.rotation.y = ry;
    boat.scale.setScalar(sc);
    group.add(boat);
    bobbingBoats.push({ mesh: boat, baseY: 0.15, phase: ox });
  }
}

function buildSkyarchBridge(group, bannerMeshes) {
  const sx = BRIDGE_DEF.startX, sz = BRIDGE_DEF.startZ;
  const ex = BRIDGE_DEF.endX, ez = BRIDGE_DEF.endZ;
  const dx = ex - sx, dz = ez - sz;
  const len = Math.hypot(dx, dz);
  const yaw = Math.atan2(dx, dz);
  const deckY = BRIDGE_DEF.deckY;

  const bridge = new THREE.Group();
  bridge.position.set((sx + ex) * 0.5, 0, (sz + ez) * 0.5);
  bridge.rotation.y = yaw;

  const stoneMat = new THREE.MeshStandardMaterial({ map: getStoneWallTex('#dfd2b7', '#86755b', 2, 2), roughness: 0.78 });
  const trimMat = new THREE.MeshStandardMaterial({ map: getStoneWallTex('#a6967a', '#61533f', 2, 1), roughness: 0.84 });
  const deckMat = new THREE.MeshStandardMaterial({ map: getStoneWallTex('#d8c49e', '#7c684b', 3, 14), roughness: 0.86 });
  const roofBlueMat = new THREE.MeshStandardMaterial({ map: getRoofTileTex('#265d85', '#173a54'), roughness: 0.68 });
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xffeba8, emissive: 0xffa82e, emissiveIntensity: 1.8 });
  const bannerTeal = new THREE.MeshStandardMaterial({ color: 0x1e8f9e, side: THREE.DoubleSide, roughness: 0.6 });
  const bannerGold = new THREE.MeshStandardMaterial({ color: 0xe69f28, side: THREE.DoubleSide, roughness: 0.6 });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(BRIDGE_DEF.width, 1.5, len + 12), deckMat);
  deck.position.y = deckY - 0.75;
  deck.receiveShadow = true;
  deck.castShadow = true;
  bridge.add(deck);

  // 雕饰护栏与石栏杆柱
  for (const side of [-1, 1]) {
    const px = side * (BRIDGE_DEF.width * 0.5 - 0.45);
    const curb = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.45, len + 9), trimMat);
    curb.position.set(px, deckY + 0.22, 0);
    curb.castShadow = true;
    bridge.add(curb);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.28, len + 9), stoneMat);
    rail.position.set(px, deckY + 1.25, 0);
    rail.castShadow = true;
    bridge.add(rail);
    for (let z = -len * 0.48; z <= len * 0.48; z += 4.2) {
      const bal = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.78, 0.45), stoneMat);
      bal.position.set(px, deckY + 0.78, z);
      bridge.add(bal);
    }
  }

  // 四座厚重石拱墩 + 尖顶门楼 + 暖光桥灯 + 飘扬长旗
  const pierCount = 4;
  for (let i = 0; i < pierCount; i++) {
    const pz = -len * 0.46 + (i / (pierCount - 1)) * len * 0.92;
    const pier = new THREE.Mesh(new THREE.BoxGeometry(BRIDGE_DEF.width + 2.0, deckY + 11, 5.4), stoneMat);
    pier.position.set(0, (deckY - 11) * 0.5, pz);
    pier.castShadow = true;
    pier.receiveShadow = true;
    bridge.add(pier);

    // 墩身水线分水角
    for (const side of [-1, 1]) {
      const cutwater = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 2.2, 12, 4), trimMat);
      cutwater.position.set(side * (BRIDGE_DEF.width * 0.5 + 1.15), 2.5, pz);
      cutwater.rotation.y = Math.PI * 0.25;
      bridge.add(cutwater);
    }

    if (i === 0 || i === pierCount - 1) {
      for (const side of [-1, 1]) {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(2.2, 13.0, 2.2), stoneMat);
        tower.position.set(side * (BRIDGE_DEF.width * 0.5 + 0.55), deckY + 6.5, pz);
        tower.castShadow = true;
        bridge.add(tower);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(1.9, 3.6, 4), roofBlueMat);
        cap.rotation.y = Math.PI * 0.25;
        cap.position.set(side * (BRIDGE_DEF.width * 0.5 + 0.55), deckY + 14.8, pz);
        cap.castShadow = true;
        bridge.add(cap);
      }
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(BRIDGE_DEF.width + 3.4, 2.2, 2.2), trimMat);
      lintel.position.set(0, deckY + 10.6, pz);
      lintel.castShadow = true;
      bridge.add(lintel);
      const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), new THREE.MeshStandardMaterial({ color: 0xe6b447, metalness: 0.7, roughness: 0.25 }));
      crest.position.set(0, deckY + 12.2, pz);
      bridge.add(crest);
    }

    // 旗杆与暖光灯笼
    for (const side of [-1, 1]) {
      const px = side * (BRIDGE_DEF.width * 0.5 + 0.28);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 6.2, 6), trimMat);
      pole.position.set(px, deckY + 3.7, pz);
      bridge.add(pole);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 3.8), (i + (side > 0 ? 1 : 0)) % 2 === 0 ? bannerTeal : bannerGold);
      flag.position.set(side * (BRIDGE_DEF.width * 0.5 + 0.95), deckY + 4.7, pz);
      bridge.add(flag);
      bannerMeshes.push(flag);

      const lamp = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), lampMat);
      lamp.position.set(px, deckY + 2.1, pz + (i < 2 ? 1.8 : -1.8));
      bridge.add(lamp);
    }
  }

  // 三孔雄伟拱券与拱心石
  for (let i = 0; i < 3; i++) {
    const z0 = -len * 0.46 + (i / 3) * len * 0.92;
    const z1 = -len * 0.46 + ((i + 1) / 3) * len * 0.92;
    const midZ = (z0 + z1) * 0.5;
    const span = (z1 - z0) * 0.5;
    const arch = new THREE.Mesh(new THREE.TorusGeometry(span - 1.2, 1.55, 8, 24, Math.PI), stoneMat);
    arch.rotation.y = Math.PI * 0.5;
    arch.scale.set(1, 1.05, 3.15);
    arch.position.set(0, deckY - span * 0.96, midZ);
    arch.castShadow = true;
    bridge.add(arch);
    const keystone = new THREE.Mesh(new THREE.BoxGeometry(BRIDGE_DEF.width + 0.8, 1.8, 1.8), trimMat);
    keystone.position.set(0, deckY - 1.65, midZ);
    bridge.add(keystone);
  }
  group.add(bridge);
}

function buildSunstoneCircle(group, floatingRings) {
  const cx = -116, cz = -74;
  const baseY = sampleBaseHeight(cx, cz);
  const ochreMat = new THREE.MeshStandardMaterial({ map: getStoneWallTex('#d69760', '#8c522c', 1, 3), roughness: 0.84 });
  const darkRockMat = new THREE.MeshStandardMaterial({ map: getStoneWallTex('#a45f39', '#66361d', 2, 2), roughness: 0.9 });
  const runeMat = new THREE.MeshStandardMaterial({ color: 0xffd275, emissive: 0xff9a2e, emissiveIntensity: 1.05, roughness: 0.3 });

  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(16.2, 18.0, 1.3, 16), darkRockMat);
  plaza.position.set(cx, baseY + 0.3, cz);
  plaza.receiveShadow = true;
  group.add(plaza);

  const floorRing = new THREE.Mesh(new THREE.RingGeometry(8.5, 9.4, 32), runeMat);
  floorRing.rotation.x = -Math.PI * 0.5;
  floorRing.position.set(cx, baseY + 0.98, cz);
  group.add(floorRing);

  const count = 8;
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2;
    const px = cx + Math.cos(ang) * 12.8;
    const pz = cz + Math.sin(ang) * 12.8;
    const h = i % 2 === 0 ? 11.8 : 8.4;
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(2.7, h, 1.9), ochreMat);
    pillar.position.set(px, baseY + h * 0.5, pz);
    pillar.rotation.y = -ang + Math.PI * 0.5;
    pillar.castShadow = true;
    group.add(pillar);

    const band = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.38, 2.05), runeMat);
    band.position.set(px, baseY + h * 0.62, pz);
    band.rotation.y = -ang + Math.PI * 0.5;
    group.add(band);

    if (i % 2 === 0) {
      const nextAng = ((i + 1) / count) * Math.PI * 2;
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.6, 2.3), darkRockMat);
      lintel.position.set((px + cx + Math.cos(nextAng) * 12.8) * 0.5, baseY + 9.4, (pz + cz + Math.sin(nextAng) * 12.8) * 0.5);
      lintel.rotation.y = -((ang + nextAng) * 0.5) + Math.PI * 0.5;
      lintel.castShadow = true;
      group.add(lintel);
    }
  }

  const halo = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.35, 10, 32), runeMat);
  halo.position.set(cx, baseY + 14.8, cz);
  halo.rotation.x = Math.PI * 0.14;
  group.add(halo);
  floatingRings.push(halo);
}

function buildAstralObservatory(group, astroRings) {
  const cx = 36, cz = -138;
  const baseY = sampleBaseHeight(cx, cz);
  const ivoryMat = new THREE.MeshStandardMaterial({ map: getStoneWallTex('#efe8d9', '#9c927d', 3, 2), roughness: 0.7 });
  const domeMat = new THREE.MeshStandardMaterial({ map: getCopperDomeTex(), roughness: 0.42, metalness: 0.45 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9ad4e, metalness: 0.76, roughness: 0.24 });
  const winMat = new THREE.MeshStandardMaterial({ color: 0xffe49c, emissive: 0xffaa33, emissiveIntensity: 1.15 });

  const terrace = new THREE.Mesh(new THREE.CylinderGeometry(16.5, 20.5, 4.8, 16), ivoryMat);
  terrace.position.set(cx, baseY + 1.0, cz);
  terrace.receiveShadow = true;
  terrace.castShadow = true;
  group.add(terrace);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(16.2, 0.55, 8, 28), brassMat);
  rim.rotation.x = Math.PI * 0.5;
  rim.position.set(cx, baseY + 3.4, cz);
  group.add(rim);

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 10.4, 16.5, 16), ivoryMat);
  drum.position.set(cx, baseY + 11.4, cz);
  drum.castShadow = true;
  drum.receiveShadow = true;
  group.add(drum);

  // 扶壁与暖光拱窗
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const buttress = new THREE.Mesh(new THREE.BoxGeometry(1.5, 12.5, 2.2), ivoryMat);
    buttress.position.set(cx + Math.cos(a) * 9.8, baseY + 9.2, cz + Math.sin(a) * 9.8);
    buttress.rotation.y = -a + Math.PI * 0.5;
    group.add(buttress);
    const wa = a + Math.PI / 8;
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.2, 0.45), winMat);
    win.position.set(cx + Math.cos(wa) * 9.4, baseY + 11.6, cz + Math.sin(wa) * 9.4);
    win.rotation.y = -wa + Math.PI * 0.5;
    group.add(win);
  }

  const dome = new THREE.Mesh(new THREE.SphereGeometry(9.0, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), domeMat);
  dome.position.set(cx, baseY + 19.5, cz);
  dome.castShadow = true;
  group.add(dome);

  const scope = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.6, 13.0, 12), brassMat);
  scope.position.set(cx - 2.6, baseY + 25.0, cz + 6.0);
  scope.rotation.x = Math.PI * 0.34;
  scope.rotation.z = 0.22;
  scope.castShadow = true;
  group.add(scope);

  const spire = new THREE.Mesh(new THREE.ConeGeometry(1.25, 15.0, 8), brassMat);
  spire.position.set(cx, baseY + 33.8, cz);
  group.add(spire);

  for (const [r, tube, rx, ry, rz] of [
    [14.2, 0.44, 0.42, 0.3, 0.2],
    [11.8, 0.32, -0.55, 0.8, 0.15],
    [9.8, 0.24, 1.15, 0.2, 0.5],
  ]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 36), brassMat);
    ring.position.set(cx, baseY + 22.8, cz);
    ring.rotation.set(rx, ry, rz);
    group.add(ring);
    astroRings.push(ring);
  }
}

export function buildLandmarks(scene) {
  const group = new THREE.Group();
  group.name = 'HorizonLandmarks';
  const sailSpinners = [];
  const lighthouseRotors = [];
  const bannerMeshes = [];
  const floatingRings = [];
  const astroRings = [];
  const bobbingBoats = [];
  const smokeSources = [];
  const beacons = new Map();

  buildMillhaven(group, sailSpinners, smokeSources);
  buildTidewatch(group, lighthouseRotors, bobbingBoats);
  buildSkyarchBridge(group, bannerMeshes);
  buildSunstoneCircle(group, floatingRings);
  buildAstralObservatory(group, astroRings);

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
    smokeSources,
    setBeaconLit(id, lit) {
      const b = beacons.get(id);
      if (!b) return;
      b.lit = lit;
      const col = lit ? PALETTE.beaconLit : PALETTE.beaconUnlit;
      b.crystalMat.color.setHex(col);
      b.crystalMat.emissive.setHex(col);
      b.crystalMat.emissiveIntensity = lit ? 2.0 : 1.0;
      b.beamMat.color.setHex(col);
      b.beamMat.opacity = lit ? 0.16 : 0.10;
      b.coreMat.opacity = lit ? 0.22 : 0.10;
      b.beam.scale.set(lit ? 1.32 : 1.0, 1, lit ? 1.32 : 1.0);
      b.ringMat.color.setHex(lit ? PALETTE.beaconGold : 0xffad60);
      b.ringMat.emissive.setHex(lit ? PALETTE.beaconGold : 0xff7b29);
      b.haloMat.color.setHex(lit ? PALETTE.beaconGold : PALETTE.beaconUnlit);
      b.light.color.setHex(col);
      b.light.intensity = lit ? 1.65 : 0.72;
    },
    update(time, dt) {
      for (const s of sailSpinners) s.rotation.z -= dt * 0.55;
      for (const r of lighthouseRotors) r.rotation.y += dt * 0.48;
      for (let i = 0; i < bannerMeshes.length; i++) {
        bannerMeshes[i].rotation.y = Math.sin(time * 2.5 + i * 0.9) * 0.26;
      }
      for (const ring of floatingRings) ring.rotation.z += dt * 0.28;
      astroRings.forEach((ring, i) => {
        ring.rotation.y += dt * (i % 2 === 0 ? 0.18 : -0.24);
      });
      for (const boat of bobbingBoats) {
        boat.mesh.position.y = boat.baseY + Math.sin(time * 1.8 + boat.phase) * 0.16;
        boat.mesh.rotation.z = Math.sin(time * 1.4 + boat.phase) * 0.05;
      }
      for (const b of beacons.values()) {
        b.crystal.rotation.y += dt * (b.lit ? 1.55 : 0.85);
        b.crystal.position.y = 5.5 + Math.sin(time * 2.2) * 0.24;
        b.ring.rotation.z += dt * (b.lit ? 1.2 : 0.5);
        b.beamMat.opacity = b.lit ? 0.14 + Math.sin(time * 2.5) * 0.03 : 0.09 + Math.sin(time * 3.8) * 0.04;
      }
    },
  };
}
