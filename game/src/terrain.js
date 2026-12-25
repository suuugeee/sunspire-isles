// 群岛地形高度场、生态区划分、法线采样与顶点着色网格生成（地图与 3D 唯一数据源）
import { WORLD, LANDMARKS, BRIDGE_DEF, ROAD_PATHS } from './config.js';
import { fbm2, ridge2, smoothstep, lerp, clamp, createSeededRandom } from './noise.js';
import { getTerrainDetailTex } from './textures.js';

function gaussian(x, z, cx, cz, rx, rz, height) {
  const dx = (x - cx) / rx;
  const dz = (z - cz) / rz;
  return height * Math.exp(-(dx * dx + dz * dz));
}

function segmentDistSq(px, pz, ax, az, bx, bz) {
  const abx = bx - ax;
  const abz = bz - az;
  const apx = px - ax;
  const apz = pz - az;
  const lenSq = abx * abx + abz * abz || 1;
  const t = clamp((apx * abx + apz * abz) / lenSq, 0, 1);
  const cx = ax + abx * t;
  const cz = az + abz * t;
  const dx = px - cx;
  const dz = pz - cz;
  return dx * dx + dz * dz;
}

// 预采样道路控制折线，避免地形逐点计算样条开销
const roadSegments = [];
for (const path of ROAD_PATHS) {
  if (path.isBridge) continue;
  const pts = path.points;
  for (let i = 0; i < pts.length - 1; i++) {
    roadSegments.push({
      ax: pts[i][0],
      az: pts[i][1],
      bx: pts[i + 1][0],
      bz: pts[i + 1][1],
      halfW: path.width * 0.5,
    });
  }
}

export function distanceToRoad(x, z) {
  let minSq = Infinity;
  let nearestW = 3;
  for (let i = 0; i < roadSegments.length; i++) {
    const s = roadSegments[i];
    const dSq = segmentDistSq(x, z, s.ax, s.az, s.bx, s.bz);
    if (dSq < minSq) {
      minSq = dSq;
      nearestW = s.halfW;
    }
  }
  return { dist: Math.sqrt(minSq), halfWidth: nearestW };
}

// 计算不含桥面的自然群岛基础高度
export function sampleBaseHeight(x, z) {
  // 边缘海面衰减，保证四周环海
  const edgeR = Math.hypot(x, z) / (WORLD.half * 0.94);
  const edgeFalloff = 1 - smoothstep(0.66, 1.04, edgeR);

  // 基础海床深度
  let h = -8.5;

  // 南岛：风车村 + 出生观景台
  h += gaussian(x, z, -66, 56, 72, 62, 23);
  h += gaussian(x, z, -96, 90, 32, 28, 12);
  h += gaussian(x, z, -24, 34, 32, 28, 15.5);

  // 东南半岛：灯塔礁岸 + 碧蓝海湾
  h += gaussian(x, z, 52, 66, 48, 30, 14);
  h += gaussian(x, z, 112, 86, 36, 32, 20.5);
  h += gaussian(x, z, 134, 54, 18, 16, 11);

  // 西部赤松峡谷与太阳石高台
  h += gaussian(x, z, -108, -28, 42, 62, 24);
  h += gaussian(x, z, -116, -74, 48, 46, 33);
  h += gaussian(x, z, -52, -92, 46, 26, 22);

  // 北部雪峰主岛：天文台高山
  h += gaussian(x, z, 36, -124, 86, 68, 42);
  h += gaussian(x, z, 36, -138, 42, 38, 28);
  h += gaussian(x, z, 30, -56, 34, 30, 22.5);
  h += gaussian(x, z, 108, -114, 38, 34, 24);

  // 零星珊瑚礁小岛丰富远景海面层次
  h += gaussian(x, z, 96, 6, 18, 15, 11.5);
  h += gaussian(x, z, -158, 42, 22, 18, 13);
  h += gaussian(x, z, -44, -158, 24, 18, 16);

  // 多倍频自然起伏与山脊细节
  const macro = fbm2(x * 0.009, z * 0.009, 4, 11) * 7.2;
  const detail = fbm2(x * 0.032, z * 0.032, 3, 29) * 1.9;
  const northMountain = smoothstep(-58, -120, z) * smoothstep(-40, 20, x);
  const alpineRidge = ridge2(x * 0.02, z * 0.02, 3, 73) * 13 * northMountain;
  h += (macro + detail + alpineRidge) * smoothstep(-6, 8, h);

  // 雕琢中央海峡，确保跨海大拱桥下方是开阔碧海
  const bx = BRIDGE_DEF.endX - BRIDGE_DEF.startX;
  const bz = BRIDGE_DEF.endZ - BRIDGE_DEF.startZ;
  const bLen = Math.hypot(bx, bz);
  const u = clamp(((x - BRIDGE_DEF.startX) * bx + (z - BRIDGE_DEF.startZ) * bz) / (bLen * bLen), 0, 1);
  const straitMask = smoothstep(0.08, 0.24, u) * (1 - smoothstep(0.76, 0.92, u));
  const straitDist = Math.abs((x - BRIDGE_DEF.startX) * (-bz) + (z - BRIDGE_DEF.startZ) * bx) / bLen;
  const channelCut = Math.exp(-Math.pow(straitDist / 38, 2)) * straitMask;
  h = lerp(h, -7.2, clamp(channelCut * 1.25, 0, 0.95));

  // 桥头两岸抬平至桥面高度，形成自然衔接
  const startBlend = Math.exp(-(Math.pow(x - BRIDGE_DEF.startX, 2) + Math.pow(z - BRIDGE_DEF.startZ, 2)) / 240);
  const endBlend = Math.exp(-(Math.pow(x - BRIDGE_DEF.endX, 2) + Math.pow(z - BRIDGE_DEF.endZ, 2)) / 260);
  h = lerp(h, BRIDGE_DEF.deckY - 0.15, clamp(startBlend * 0.95, 0, 0.95));
  h = lerp(h, BRIDGE_DEF.deckY - 0.15, clamp(endBlend * 0.95, 0, 0.95));

  // 雕琢东侧碧蓝海湾，强化灯塔半岛剪影
  h -= gaussian(x, z, 62, 16, 36, 32, 14);

  // 平整五座非桥梁地标所在台地，防止建筑悬空或埋土
  for (const lm of LANDMARKS) {
    if (lm.isBridge) continue;
    const d = Math.hypot(x - lm.x, z - lm.z);
    const flatT = 1 - smoothstep(lm.radius * 0.52, lm.radius * 1.15, d);
    h = lerp(h, lm.minElev, flatT * 0.88);
  }

  // 平整出生观景台，确保镜头前主角与载具稳稳落在石路上
  const spawnDist = Math.hypot(x + 92, z - 87);
  h = lerp(h, 22.8, (1 - smoothstep(9, 24, spawnDist)) * 0.86);

  // 应用外海衰减
  h = lerp(-9.5, h, edgeFalloff);
  return h;
}

export function isOnBridgeDeck(x, z) {
  const vx = BRIDGE_DEF.endX - BRIDGE_DEF.startX;
  const vz = BRIDGE_DEF.endZ - BRIDGE_DEF.startZ;
  const lenSq = vx * vx + vz * vz;
  const t = ((x - BRIDGE_DEF.startX) * vx + (z - BRIDGE_DEF.startZ) * vz) / lenSq;
  if (t < -0.02 || t > 1.02) return false;
  const cx = BRIDGE_DEF.startX + vx * clamp(t, 0, 1);
  const cz = BRIDGE_DEF.startZ + vz * clamp(t, 0, 1);
  return Math.hypot(x - cx, z - cz) <= BRIDGE_DEF.width * 0.58;
}

// 玩家/载具行驶用高度：桥面上返回桥面高，否则返回自然地形高
export function sampleHeight(x, z) {
  const base = sampleBaseHeight(x, z);
  if (isOnBridgeDeck(x, z)) {
    return Math.max(base, BRIDGE_DEF.deckY);
  }
  return base;
}

export function sampleNormal(x, z, eps = 1.1) {
  const hL = sampleBaseHeight(x - eps, z);
  const hR = sampleBaseHeight(x + eps, z);
  const hD = sampleBaseHeight(x, z - eps);
  const hU = sampleBaseHeight(x, z + eps);
  const nx = hL - hR;
  const ny = 2 * eps;
  const nz = hD - hU;
  const len = Math.hypot(nx, ny, nz) || 1;
  return { x: nx / len, y: ny / len, z: nz / len };
}

export function sampleSlope(x, z) {
  return 1 - sampleNormal(x, z).y;
}

// 按海拔、坡度与坐标划分可读性极强的原创生态区
export function sampleBiome(x, z, h = sampleBaseHeight(x, z)) {
  if (h < -0.3) return 'sea';
  if (h < 1.85) return 'beach';
  const warp = fbm2(x * 0.022, z * 0.022, 3, 177) * 26;
  const canyonDist = Math.hypot((x + 116) * 0.92, (z + 68) * 1.08) + warp;
  if (h > 42.5 + warp * 0.12) return 'snow';
  if (h > 31.5 + warp * 0.10 && z < -62) return 'alpine';
  if (canyonDist < 58 && h > 8.5) return 'canyon';
  const wheatNoise = fbm2(x * 0.045, z * 0.045, 2, 131);
  const millhavenNear = Math.hypot(x + 54, z - 40);
  if (millhavenNear < 46 && wheatNoise > 0.12 && h > 9 && h < 21.5) return 'wheat';
  if (z < -58 + warp * 0.45 && h > 16) return 'pine';
  return 'meadow';
}

export function sampleBiomeColor(x, z, h, slope, roadDist) {
  let r = 0.25, g = 0.53, b = 0.19;
  const n = fbm2(x * 0.055, z * 0.055, 2, 55) * 0.045;

  // 温暖柔和的泥土路基融合（减少发白）
  if (h < -1.8) {
    r = 0.06; g = 0.28; b = 0.36;
  } else if (h < 0.25) {
    const t = smoothstep(-1.8, 0.25, h);
    r = lerp(0.15, 0.78, t); g = lerp(0.54, 0.66, t); b = lerp(0.52, 0.40, t);
  } else if (h < 2.2) {
    r = 0.85 + n; g = 0.70 + n * 0.6; b = 0.41;
  } else {
    const biome = sampleBiome(x, z, h);
    if (biome === 'snow') {
      r = 0.90; g = 0.94; b = 0.98;
    } else if (biome === 'alpine') {
      const rockT = smoothstep(30, 42, h);
      r = lerp(0.30, 0.58, rockT) + n * 0.4;
      g = lerp(0.35, 0.62, rockT) + n * 0.4;
      b = lerp(0.41, 0.68, rockT) + n * 0.3;
    } else if (biome === 'canyon') {
      const strata = Math.sin(h * 0.85) * 0.055;
      r = 0.70 + strata + n;
      g = 0.32 + strata * 0.6 + n * 0.5;
      b = 0.17 + strata * 0.3;
    } else if (biome === 'wheat') {
      r = 0.82 + n; g = 0.59 + n * 0.6; b = 0.14;
    } else if (biome === 'pine') {
      r = 0.16 + n * 0.4; g = 0.35 + n * 0.5; b = 0.17 + n * 0.25;
    } else {
      const meadowMix = fbm2(x * 0.032, z * 0.032, 2, 91) * 0.5 + 0.5;
      r = lerp(0.20, 0.32, meadowMix) + n * 0.5;
      g = lerp(0.47, 0.59, meadowMix) + n * 0.6;
      b = lerp(0.15, 0.20, meadowMix) + n * 0.2;
    }

    // 陡坡露出温暖灰岩或赤岩，提升地形立体感
    const cliffT = smoothstep(0.14, 0.33, slope);
    const isWest = x < -48 && z < 8;
    const rockR = isWest ? 0.56 : 0.38;
    const rockG = isWest ? 0.28 : 0.37;
    const rockB = isWest ? 0.17 : 0.35;
    r = lerp(r, rockR, cliffT * 0.9);
    g = lerp(g, rockG, cliffT * 0.9);
    b = lerp(b, rockB, cliffT * 0.9);

    // 道路两侧柔化为温暖土路基色
    if (roadDist < 7.2) {
      const rT = 1 - smoothstep(2.4, 7.2, roadDist);
      r = lerp(r, 0.61, rT * 0.72);
      g = lerp(g, 0.49, rT * 0.72);
      b = lerp(b, 0.32, rT * 0.72);
    }
  }
  return [clamp(r, 0, 1), clamp(g, 0, 1), clamp(b, 0, 1)];
}

// 生成真正随机无周期条纹的细微手绘笔触颗粒 Canvas 纹理
function createTerrainDetailTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rng = createSeededRandom(982451);
  ctx.fillStyle = '#fcfbf7';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 3600; i++) {
    const px = rng() * size;
    const py = rng() * size;
    const r = 1.5 + rng() * 3.5;
    const alpha = 0.018 + rng() * 0.025;
    ctx.fillStyle = rng() > 0.5 ? `rgba(255,248,225,${alpha})` : `rgba(60,82,55,${alpha})`;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(28, 28);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

export function createTerrainMesh(scene) {
  const seg = WORLD.segments;
  const geom = new THREE.PlaneGeometry(WORLD.size, WORLD.size, seg, seg);
  geom.rotateX(-Math.PI / 2);

  const pos = geom.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const h = sampleBaseHeight(x, z);
    pos.setY(i, h);
  }
  geom.computeVertexNormals();

  const norms = geom.attributes.normal;
  const tmpColor = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const slope = 1 - norms.getY(i);
    const { dist } = distanceToRoad(x, z);
    const [r, g, b] = sampleBiomeColor(x, z, y, slope, dist);
    // 将 sRGB 调色转换到线性色彩空间，避免 sRGB 输出下二次提亮发白
    tmpColor.setRGB(r, g, b).convertSRGBToLinear();
    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }
  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: getTerrainDetailTex(),
    roughness: 0.92,
    metalness: 0.02,
  });

  const mesh = new THREE.Mesh(geom, mat);
  mesh.receiveShadow = true;
  mesh.name = 'ArchipelagoTerrain';
  scene.add(mesh);
  return mesh;
}
