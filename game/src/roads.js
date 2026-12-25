// Catmull-Rom 路网样条、贴地鹅卵石路面带（含防穿模边裙）、暖光木灯柱与路标
import { ROAD_PATHS, BRIDGE_DEF, PALETTE } from './config.js';
import { sampleBaseHeight } from './terrain.js';
import { getCobbleTex, getTimberTex } from './textures.js';

export function buildRoadNetwork(scene) {
  const group = new THREE.Group();
  group.name = 'CobblestoneRoads';
  const cobbleTex = getCobbleTex();
  const sampledPaths = [];

  const roadMat = new THREE.MeshStandardMaterial({
    map: cobbleTex,
    roughness: 0.86,
    metalness: 0.02,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -4,
  });
  const postMat = new THREE.MeshStandardMaterial({ map: getTimberTex('#6b4024'), roughness: 0.86 });
  const stoneBaseMat = new THREE.MeshStandardMaterial({ color: PALETTE.stoneDark, roughness: 0.92 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x323b42, metalness: 0.65, roughness: 0.4 });
  const lampMat = new THREE.MeshStandardMaterial({
    color: 0xffe8a3,
    emissive: 0xffaa33,
    emissiveIntensity: 1.65,
    roughness: 0.25,
  });

  for (const path of ROAD_PATHS) {
    const vecPts = path.points.map(([x, z]) => {
      const y = path.isBridge ? BRIDGE_DEF.deckY : sampleBaseHeight(x, z);
      return new THREE.Vector3(x, y, z);
    });
    const curve = new THREE.CatmullRomCurve3(vecPts, false, 'centripetal', 0.45);
    const totalLen = curve.getLength();
    const steps = Math.max(48, Math.floor(totalLen / 1.1));
    const sampled = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const p = curve.getPointAt(t);
      const y = path.isBridge ? BRIDGE_DEF.deckY + 0.08 : sampleBaseHeight(p.x, p.z) + 0.14;
      sampled.push({ x: p.x, y, z: p.z, dist: t * totalLen });
    }
    sampledPaths.push({ id: path.id, isBridge: !!path.isBridge, width: path.width, points: sampled });

    // 非桥梁路段：五点横截面紧贴地形 + 两侧下沉边裙，杜绝浮空断带
    if (!path.isBridge) {
      const verts = [];
      const uvs = [];
      const indices = [];
      const halfW = path.width * 0.5;
      const skirtW = halfW + 0.65;
      for (let i = 0; i < sampled.length; i++) {
        const cur = sampled[i];
        const prev = sampled[Math.max(0, i - 1)];
        const next = sampled[Math.min(sampled.length - 1, i + 1)];
        const tx = next.x - prev.x;
        const tz = next.z - prev.z;
        const len = Math.hypot(tx, tz) || 1;
        const nx = -tz / len;
        const nz = tx / len;

        const slx = cur.x + nx * skirtW, slz = cur.z + nz * skirtW;
        const lx = cur.x + nx * halfW, lz = cur.z + nz * halfW;
        const rx = cur.x - nx * halfW, rz = cur.z - nz * halfW;
        const srx = cur.x - nx * skirtW, srz = cur.z - nz * skirtW;

        const sly = sampleBaseHeight(slx, slz) - 0.12;
        const ly = sampleBaseHeight(lx, lz) + 0.16;
        const cy = sampleBaseHeight(cur.x, cur.z) + 0.24;
        const ry = sampleBaseHeight(rx, rz) + 0.16;
        const sry = sampleBaseHeight(srx, srz) - 0.12;

        verts.push(slx, sly, slz, lx, ly, lz, cur.x, cy, cur.z, rx, ry, rz, srx, sry, srz);
        const vCoord = cur.dist * 0.28;
        uvs.push(0, vCoord, 0.08, vCoord, 0.5, vCoord, 0.92, vCoord, 1, vCoord);

        if (i < sampled.length - 1) {
          const b = i * 5;
          for (let q = 0; q < 4; q++) {
            // 保证三角形绕序法线朝上（+Y），彻底修复整条石路被背面剔除的问题
            indices.push(b + q, b + 5 + q, b + q + 1, b + q + 1, b + 5 + q, b + 6 + q);
          }
        }

        // 每隔一定距离放置石基暖光木灯笼柱
        if (i > 3 && i < sampled.length - 3 && i % 13 === 0) {
          const side = Math.floor(i / 13) % 2 === 0 ? 1 : -1;
          const px = cur.x + nx * (halfW + 1.15) * side;
          const pz = cur.z + nz * (halfW + 1.15) * side;
          const py = sampleBaseHeight(px, pz);
          if (py > 2.2) {
            const lampG = new THREE.Group();
            const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.55, 6), stoneBaseMat);
            base.position.y = 0.2;
            lampG.add(base);
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 3.0, 6), postMat);
            post.position.y = 1.65;
            post.castShadow = true;
            lampG.add(post);
            const arm = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.11, 0.11), postMat);
            arm.position.set(0.38, 2.95, 0);
            lampG.add(arm);
            const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.18, 6), ironMat);
            cap.position.set(0.76, 2.74, 0);
            lampG.add(cap);
            const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.34, 6), lampMat);
            lantern.position.set(0.76, 2.5, 0);
            lampG.add(lantern);
            lampG.position.set(px, py - 0.1, pz);
            lampG.rotation.y = Math.atan2(-nz * side, -nx * side);
            group.add(lampG);
          }
        }
      }
      const geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
      geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geom.setIndex(indices);
      geom.computeVertexNormals();
      const mesh = new THREE.Mesh(geom, roadMat);
      mesh.receiveShadow = true;
      group.add(mesh);
    }
  }

  scene.add(group);
  return { group, sampledPaths };
}
