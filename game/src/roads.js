// Catmull-Rom 路网样条、鹅卵石路面带、路灯木桩与动态导航箭头
import { ROAD_PATHS, BRIDGE_DEF, PALETTE } from './config.js';
import { sampleBaseHeight } from './terrain.js';

function createCobbleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  // 温暖深褐灰石缝底色，使鹅卵石路在阳光草甸上一眼清晰
  ctx.fillStyle = '#7e6649';
  ctx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const cols = 6;
  const rh = 256 / rows;
  const cw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : cw * 0.5;
    for (let c = -1; c <= cols; c++) {
      const shade = 178 + ((r * 13 + c * 29) & 31);
      ctx.fillStyle = `rgb(${shade}, ${shade - 26}, ${shade - 62})`;
      ctx.beginPath();
      ctx.roundRect(c * cw + offset + 3.5, r * rh + 3.5, cw - 7, rh - 7, 5);
      ctx.fill();
    }
  }
  // 道路两侧深色镶边石线
  ctx.fillStyle = '#634d34';
  ctx.fillRect(0, 0, 14, 256);
  ctx.fillRect(242, 0, 14, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

export function buildRoadNetwork(scene) {
  const group = new THREE.Group();
  group.name = 'CobblestoneRoads';
  const cobbleTex = createCobbleTexture();
  const sampledPaths = [];

  const roadMat = new THREE.MeshStandardMaterial({
    map: cobbleTex,
    roughness: 0.88,
    metalness: 0.02,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
  });

  const postMat = new THREE.MeshStandardMaterial({ color: PALETTE.timber, roughness: 0.85 });
  const lampMat = new THREE.MeshStandardMaterial({
    color: 0xffe8a3,
    emissive: 0xffb845,
    emissiveIntensity: 1.4,
    roughness: 0.25,
  });

  for (const path of ROAD_PATHS) {
    const vecPts = path.points.map(([x, z]) => {
      const y = path.isBridge ? BRIDGE_DEF.deckY : sampleBaseHeight(x, z);
      return new THREE.Vector3(x, y, z);
    });
    const curve = new THREE.CatmullRomCurve3(vecPts, false, 'centripetal', 0.45);
    const totalLen = curve.getLength();
    const steps = Math.max(40, Math.floor(totalLen / 1.4));
    const sampled = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const p = curve.getPointAt(t);
      const y = path.isBridge ? BRIDGE_DEF.deckY + 0.08 : sampleBaseHeight(p.x, p.z) + 0.16;
      sampled.push({ x: p.x, y, z: p.z, dist: t * totalLen });
    }
    sampledPaths.push({ id: path.id, isBridge: !!path.isBridge, width: path.width, points: sampled });

    // 非桥梁路段生成贴合地形的鹅卵石丝带网格
    if (!path.isBridge) {
      const verts = [];
      const uvs = [];
      const indices = [];
      const halfW = path.width * 0.5;
      for (let i = 0; i < sampled.length; i++) {
        const cur = sampled[i];
        const prev = sampled[Math.max(0, i - 1)];
        const next = sampled[Math.min(sampled.length - 1, i + 1)];
        const tx = next.x - prev.x;
        const tz = next.z - prev.z;
        const len = Math.hypot(tx, tz) || 1;
        const nx = -tz / len;
        const nz = tx / len;

        const lx = cur.x + nx * halfW;
        const lz = cur.z + nz * halfW;
        const rx = cur.x - nx * halfW;
        const rz = cur.z - nz * halfW;
        const ly = sampleBaseHeight(lx, lz) + 0.42;
        const ry = sampleBaseHeight(rx, rz) + 0.42;
        const cy = Math.max(cur.y + 0.56, (ly + ry) * 0.5 + 0.24);

        verts.push(lx, ly, lz, cur.x, cy, cur.z, rx, ry, rz);
        const vCoord = cur.dist * 0.28;
        uvs.push(0, vCoord, 0.5, vCoord, 1, vCoord);

        if (i < sampled.length - 1) {
          const base = i * 3;
          indices.push(base, base + 1, base + 3, base + 1, base + 4, base + 3);
          indices.push(base + 1, base + 2, base + 4, base + 2, base + 5, base + 4);
        }

        // 每隔一定距离放置暖光木灯柱强化路线导视
        if (i > 2 && i < sampled.length - 2 && i % 10 === 0) {
          const side = (i / 10) % 2 === 0 ? 1 : -1;
          const px = cur.x + nx * (halfW + 1.0) * side;
          const pz = cur.z + nz * (halfW + 1.0) * side;
          const py = sampleBaseHeight(px, pz);
          if (py > 2.2) {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 2.7, 6), postMat);
            post.position.set(px, py + 1.35, pz);
            post.castShadow = true;
            group.add(post);

            const arm = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.12, 0.12), postMat);
            arm.position.set(px - nx * 0.35 * side, py + 2.55, pz - nz * 0.35 * side);
            arm.rotation.y = Math.atan2(nx, nz);
            group.add(arm);

            const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), lampMat);
            lantern.position.set(px - nx * 0.65 * side, py + 2.28, pz - nz * 0.65 * side);
            group.add(lantern);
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
