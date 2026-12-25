// 程序化手绘风格 CanvasTexture 纹理工厂（全离线零外链，缓存复用）
import { createSeededRandom } from './noise.js';

const cache = new Map();

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function finalize(canvas, rx = 1, ry = 1, repeat = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.repeat.set(rx, ry);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

export function getTerrainDetailTex() {
  if (cache.has('terrain')) return cache.get('terrain');
  const [c, ctx] = makeCanvas(256, 256);
  const rng = createSeededRandom(982451);
  ctx.fillStyle = '#f8f5ee';
  ctx.fillRect(0, 0, 256, 256);
  // 细微草叶笔触与岩石颗粒
  for (let i = 0; i < 4200; i++) {
    const x = rng() * 256;
    const y = rng() * 256;
    const a = 0.025 + rng() * 0.04;
    ctx.fillStyle = rng() > 0.45 ? `rgba(255,244,210,${a})` : `rgba(38,62,36,${a})`;
    ctx.fillRect(x, y, 1.5 + rng() * 3.5, 1.2 + rng() * 2.2);
  }
  const tex = finalize(c, 32, 32);
  cache.set('terrain', tex);
  return tex;
}

export function getStoneWallTex(base = '#dfd2b8', mortar = '#8f7d62', rx = 2, ry = 2) {
  const key = `stone_${base}_${mortar}_${rx}_${ry}`;
  if (cache.has(key)) return cache.get(key);
  const [c, ctx] = makeCanvas(256, 256);
  const rng = createSeededRandom(44109);
  ctx.fillStyle = mortar;
  ctx.fillRect(0, 0, 256, 256);
  const rows = 8;
  const rh = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 4;
    const cw = 256 / cols;
    const off = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const tint = Math.floor((rng() - 0.5) * 26);
      ctx.fillStyle = shadeHex(base, tint);
      ctx.beginPath();
      ctx.roundRect(col * cw + off + 3, r * rh + 3, cw - 6, rh - 6, 4);
      ctx.fill();
      ctx.fillStyle = `rgba(255,250,235,${0.08 + rng() * 0.08})`;
      ctx.fillRect(col * cw + off + 5, r * rh + 4, cw - 10, 4);
      ctx.fillStyle = `rgba(40,32,22,${0.07 + rng() * 0.07})`;
      ctx.fillRect(col * cw + off + 5, (r + 1) * rh - 7, cw - 10, 3);
    }
  }
  const tex = finalize(c, rx, ry);
  cache.set(key, tex);
  return tex;
}

export function getRoofTileTex(base = '#c44d35', dark = '#8a2f1e') {
  const key = `roof_${base}_${dark}`;
  if (cache.has(key)) return cache.get(key);
  const [c, ctx] = makeCanvas(256, 256);
  const rng = createSeededRandom(61231);
  ctx.fillStyle = dark;
  ctx.fillRect(0, 0, 256, 256);
  const rows = 10;
  const cols = 8;
  const rh = 256 / rows;
  const cw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      ctx.fillStyle = shadeHex(base, Math.floor((rng() - 0.5) * 28));
      ctx.beginPath();
      ctx.roundRect(col * cw + off + 2, r * rh + 1, cw - 4, rh - 2, [2, 2, 10, 10]);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,238,210,0.12)';
      ctx.fillRect(col * cw + off + 4, r * rh + 2, cw - 8, 3);
    }
  }
  const tex = finalize(c, 2, 2);
  cache.set(key, tex);
  return tex;
}

export function getTimberTex(base = '#784c2c') {
  const key = `wood_${base}`;
  if (cache.has(key)) return cache.get(key);
  const [c, ctx] = makeCanvas(128, 256);
  const rng = createSeededRandom(33017);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 128, 256);
  for (let p = 0; p < 4; p++) {
    const x = p * 32;
    ctx.fillStyle = shadeHex(base, Math.floor((rng() - 0.5) * 22));
    ctx.fillRect(x + 1, 0, 30, 256);
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(35,18,8,0.12)' : 'rgba(255,215,165,0.08)';
      ctx.fillRect(x + 2 + rng() * 26, 0, 1.5, 256);
    }
    ctx.fillStyle = 'rgba(25,12,5,0.45)';
    ctx.fillRect(x, 0, 2, 256);
  }
  const tex = finalize(c, 1, 1);
  cache.set(key, tex);
  return tex;
}

export function getSailTex(primary = '#1b8fa0', accent = '#f7e6bd', stripe = '#f2ae3d') {
  const key = `sail_${primary}_${accent}_${stripe}`;
  if (cache.has(key)) return cache.get(key);
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = primary;
  ctx.fillRect(0, 0, 256, 256);
  // 横向帆布缝线
  ctx.fillStyle = 'rgba(12,42,50,0.22)';
  for (let y = 32; y < 256; y += 36) ctx.fillRect(0, y, 256, 3);
  // 明亮太阳斜纹与金边徽记
  ctx.fillStyle = stripe;
  ctx.fillRect(0, 152, 256, 22);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 182, 256, 12);
  ctx.beginPath();
  ctx.arc(92, 100, 26, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.strokeStyle = stripe;
  ctx.lineWidth = 6;
  ctx.stroke();
  const tex = finalize(c, 1, 1, false);
  cache.set(key, tex);
  return tex;
}

export function getCopperDomeTex() {
  if (cache.has('copper')) return cache.get('copper');
  const [c, ctx] = makeCanvas(256, 128);
  ctx.fillStyle = '#2d6d74';
  ctx.fillRect(0, 0, 256, 128);
  for (let x = 0; x < 256; x += 32) {
    const g = ctx.createLinearGradient(x, 0, x + 32, 0);
    g.addColorStop(0, '#1e4d54');
    g.addColorStop(0.5, '#4c9ca0');
    g.addColorStop(1, '#1c474d');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 32, 128);
    ctx.fillStyle = '#d4aa4f';
    ctx.fillRect(x, 0, 3, 128);
  }
  ctx.fillStyle = '#d9b159';
  ctx.fillRect(0, 114, 256, 10);
  ctx.fillRect(0, 56, 256, 4);
  const tex = finalize(c, 2, 1);
  cache.set('copper', tex);
  return tex;
}

export function getCobbleTex() {
  if (cache.has('cobble')) return cache.get('cobble');
  const [c, ctx] = makeCanvas(256, 256);
  const rng = createSeededRandom(82173);
  ctx.fillStyle = '#6f593f';
  ctx.fillRect(0, 0, 256, 256);
  const rows = 8;
  const cols = 6;
  const rh = 256 / rows;
  const cw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const s = 186 + Math.floor((rng() - 0.5) * 34);
      ctx.fillStyle = `rgb(${s},${s - 22},${s - 56})`;
      ctx.beginPath();
      ctx.roundRect(col * cw + off + 3.5, r * rh + 3.5, cw - 7, rh - 7, 5);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,248,225,0.16)';
      ctx.fillRect(col * cw + off + 6, r * rh + 5, cw - 12, 3);
    }
  }
  // 边缘石路缘石与暖沙肩
  ctx.fillStyle = '#a89371';
  ctx.fillRect(0, 0, 14, 256);
  ctx.fillRect(242, 0, 14, 256);
  ctx.fillStyle = '#5c4932';
  ctx.fillRect(14, 0, 3, 256);
  ctx.fillRect(239, 0, 3, 256);
  const tex = finalize(c, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  cache.set('cobble', tex);
  return tex;
}

export function getSoftGlowTex() {
  if (cache.has('glow')) return cache.get('glow');
  const [c, ctx] = makeCanvas(64, 64);
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,250,235,0.65)');
  g.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  cache.set('glow', tex);
  return tex;
}

function shadeHex(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}
