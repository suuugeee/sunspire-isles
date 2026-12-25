// 基于真实地形高度场与路网样条生成的插画风海图 2.0（含等深线、罗盘玫瑰、比例尺与船只标记）
import { WORLD, BRIDGE_DEF } from './config.js';
import { sampleBaseHeight, sampleBiome, sampleNormal } from './terrain.js';

function worldToMap(x, z, size) {
  const span = WORLD.size * 0.78;
  return {
    u: ((x + 6 + span * 0.5) / span) * size,
    v: ((z + 12 + span * 0.5) / span) * size,
  };
}

function generateAtlasCanvas(sampledPaths, resolution = 640) {
  const canvas = document.createElement('canvas');
  canvas.width = resolution;
  canvas.height = resolution;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(resolution, resolution);
  const data = img.data;
  const span = WORLD.size * 0.78;
  const sunX = 0.56, sunY = 0.65, sunZ = 0.51;

  for (let py = 0; py < resolution; py++) {
    const z = (py / resolution) * span - span * 0.5 - 12;
    for (let px = 0; px < resolution; px++) {
      const x = (px / resolution) * span - span * 0.5 - 6;
      const h = sampleBaseHeight(x, z);
      const idx = (py * resolution + px) * 4;
      let r = 18, g = 92, b = 128;

      if (h < 0) {
        const depth = -h;
        if (depth < 0.72) { r = 238; g = 252; b = 252; }
        else if (depth < 1.35) { r = 98; g = 224; b = 220; }
        else if (depth < 3.8) {
          const t = (depth - 1.35) / 2.45;
          r = 56 + (20 - 56) * t;
          g = 196 + (142 - 196) * t;
          b = 196 + (174 - 196) * t;
        } else {
          const t = Math.min(1, (depth - 3.8) / 6.0);
          r = 20 + (10 - 20) * t;
          g = 142 + (78 - 142) * t;
          b = 174 + (118 - 174) * t;
        }
        // 复古海图等深环与微细水纹
        if (depth > 2.2 && depth < 8.5 && (depth % 2.4) < 0.12) {
          r += 22; g += 28; b += 26;
        }
        if ((py % 64 === 0 || px % 64 === 0) && depth > 3.0) {
          r += 10; g += 14; b += 16;
        }
      } else {
        const biome = sampleBiome(x, z, h);
        if (biome === 'beach') { r = 230; g = 202; b = 140; }
        else if (biome === 'wheat') { r = 222; g = 178; b = 72; }
        else if (biome === 'canyon') { r = 194; g = 112; b = 68; }
        else if (biome === 'pine') { r = 64; g = 118; b = 66; }
        else if (biome === 'alpine') { r = 132; g = 142; b = 152; }
        else if (biome === 'snow') { r = 240; g = 245; b = 250; }
        else { r = 92; g = 162; b = 74; }

        const n = sampleNormal(x, z, 2.0);
        const shade = 0.7 + Math.max(0, n.x * sunX + n.y * sunY + n.z * sunZ) * 0.44;
        r *= shade; g *= shade; b *= shade;
        if ((h % 7.5) < 0.45 && h > 4) { r *= 0.82; g *= 0.82; b *= 0.82; }
      }
      data[idx] = Math.max(0, Math.min(255, r));
      data[idx + 1] = Math.max(0, Math.min(255, g));
      data[idx + 2] = Math.max(0, Math.min(255, b));
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // 叠加精致道路与跨海拱桥
  for (const path of sampledPaths) {
    ctx.beginPath();
    path.points.forEach((pt, i) => {
      const m = worldToMap(pt.x, pt.z, resolution);
      if (i === 0) ctx.moveTo(m.u, m.v);
      else ctx.lineTo(m.u, m.v);
    });
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = path.isBridge ? 'rgba(56,38,20,0.88)' : 'rgba(84,64,40,0.6)';
    ctx.lineWidth = path.isBridge ? 12 : 8;
    ctx.stroke();
    ctx.strokeStyle = path.isBridge ? '#faf0d7' : '#f0e0bd';
    ctx.lineWidth = path.isBridge ? 7.5 : 4.8;
    ctx.stroke();
  }

  // 右下海面复古金色罗盘玫瑰与 50m 精准比例尺
  drawCompassRose(ctx, resolution - 74, resolution - 78, 36);
  const barPx = (50 / span) * resolution;
  ctx.fillStyle = 'rgba(10,36,52,0.78)';
  ctx.beginPath();
  ctx.roundRect(22, resolution - 44, barPx + 24, 24, 6);
  ctx.fill();
  ctx.strokeStyle = '#f5da9a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(34, resolution - 27);
  ctx.lineTo(34 + barPx, resolution - 27);
  ctx.moveTo(34, resolution - 31);
  ctx.lineTo(34, resolution - 23);
  ctx.moveTo(34 + barPx, resolution - 31);
  ctx.lineTo(34 + barPx, resolution - 23);
  ctx.stroke();
  ctx.font = '700 11px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillStyle = '#fff0c7';
  ctx.fillText('50 m', 34 + barPx * 0.5 - 12, resolution - 33);

  return canvas;
}

function drawCompassRose(ctx, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(245,218,154,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2);
    ctx.fillStyle = i === 0 ? '#ffd870' : 'rgba(245,228,185,0.72)';
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.19, 0);
    ctx.lineTo(0, -r * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(16,42,56,0.58)';
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(-r * 0.19, 0);
    ctx.lineTo(0, -r * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.font = '800 11px -apple-system, sans-serif';
  ctx.fillStyle = '#fff0c4';
  ctx.textAlign = 'center';
  ctx.fillText('N', 0, -r - 6);
  ctx.restore();
}

function drawLandmarkGlyph(ctx, icon, x, y, r, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = lit ? '#42f5ea' : '#ff9438';
  ctx.strokeStyle = lit ? '#0c3b44' : '#4a210a';
  ctx.lineWidth = Math.max(1.6, r * 0.22);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = lit ? '#082f36' : '#ffffff';
  ctx.strokeStyle = lit ? '#082f36' : '#ffffff';
  ctx.beginPath();
  if (icon === 'windmill') {
    ctx.moveTo(-r * 0.45, -r * 0.45); ctx.lineTo(r * 0.45, r * 0.45);
    ctx.moveTo(r * 0.45, -r * 0.45); ctx.lineTo(-r * 0.45, r * 0.45);
    ctx.lineWidth = Math.max(1.8, r * 0.22); ctx.stroke();
  } else if (icon === 'lighthouse') {
    ctx.moveTo(0, -r * 0.56); ctx.lineTo(r * 0.36, r * 0.46); ctx.lineTo(-r * 0.36, r * 0.46);
    ctx.closePath(); ctx.fill();
  } else if (icon === 'arch') {
    ctx.lineWidth = Math.max(2, r * 0.24);
    ctx.arc(0, r * 0.25, r * 0.48, Math.PI, 0, false); ctx.stroke();
  } else if (icon === 'ring') {
    ctx.lineWidth = Math.max(2, r * 0.22);
    ctx.arc(0, 0, r * 0.44, 0, Math.PI * 2); ctx.stroke();
  } else {
    ctx.arc(0, r * 0.12, r * 0.44, Math.PI, 0, false);
    ctx.lineTo(r * 0.44, r * 0.42); ctx.lineTo(-r * 0.44, r * 0.42); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function createWorldMapRenderer(sampledPaths, miniCanvas, fullCanvas) {
  const atlas = generateAtlasCanvas(sampledPaths, 640);
  const miniCtx = miniCanvas.getContext('2d');
  const fullCtx = fullCanvas.getContext('2d');

  function drawOverlays(ctx, size, state, isFull, time) {
    if (state.objective) {
      const p0 = worldToMap(state.playerX, state.playerZ, size);
      const p1 = worldToMap(state.objective.x, state.objective.z, size);
      const midX = (p0.u + p1.u) * 0.5 + (isFull ? 16 : 6);
      const midY = (p0.v + p1.v) * 0.5 - (isFull ? 18 : 6);
      ctx.save();
      ctx.setLineDash(isFull ? [10, 7] : [5, 4]);
      ctx.lineDashOffset = -time * 18;
      ctx.strokeStyle = 'rgba(255, 224, 96, 0.96)';
      ctx.lineWidth = isFull ? 3.5 : 2.3;
      ctx.beginPath();
      ctx.moveTo(p0.u, p0.v);
      ctx.quadraticCurveTo(midX, midY, p1.u, p1.v);
      ctx.stroke();
      ctx.restore();
    }

    for (const s of state.shards) {
      if (s.collected) continue;
      const m = worldToMap(s.x, s.z, size);
      ctx.fillStyle = '#ffe052';
      ctx.strokeStyle = '#6b4300';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(m.u, m.v, isFull ? 4.4 : 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    const vm = worldToMap(state.vehicleX, state.vehicleZ, size);
    ctx.save();
    ctx.translate(vm.u, vm.v);
    ctx.fillStyle = '#25d8ce';
    ctx.strokeStyle = '#083a40';
    ctx.lineWidth = isFull ? 2.2 : 1.5;
    const vs = isFull ? 8.5 : 5.2;
    ctx.beginPath();
    ctx.moveTo(0, -vs); ctx.lineTo(vs * 0.8, 0); ctx.lineTo(0, vs); ctx.lineTo(-vs * 0.8, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();

    for (const b of state.beacons) {
      const m = worldToMap(b.x, b.z, size);
      if (!b.lit) {
        const pulse = 1 + Math.sin(time * 4) * 0.22;
        ctx.strokeStyle = 'rgba(255, 168, 66, 0.78)';
        ctx.lineWidth = isFull ? 2.6 : 1.6;
        ctx.beginPath();
        ctx.arc(m.u, m.v, (isFull ? 18 : 10) * pulse, 0, Math.PI * 2);
        ctx.stroke();
      }
      drawLandmarkGlyph(ctx, b.icon, m.u, m.v, isFull ? 13 : 7, b.lit);
      if (isFull) {
        ctx.font = '700 13px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        const label = b.shortName;
        const w = ctx.measureText(label).width + 14;
        const ox = b.id === 'skyarch' ? 28 : (b.id === 'millhaven' ? -24 : 0);
        const oy = b.id === 'millhaven' ? 28 : -27;
        const lx = m.u + ox, ly = m.v + oy;
        ctx.fillStyle = b.lit ? 'rgba(11, 46, 56, 0.92)' : 'rgba(46, 26, 12, 0.92)';
        ctx.beginPath();
        ctx.roundRect(lx - w * 0.5, ly - 11, w, 21, 6);
        ctx.fill();
        ctx.fillStyle = b.lit ? '#9ff9f2' : '#ffd29d';
        ctx.fillText(label, lx, ly + 4);
      }
    }

    if (isFull) {
      const bm = worldToMap((BRIDGE_DEF.startX + BRIDGE_DEF.endX) * 0.5, (BRIDGE_DEF.startZ + BRIDGE_DEF.endZ) * 0.5, size);
      ctx.save();
      ctx.font = '700 11px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(8,24,36,0.85)';
      ctx.shadowBlur = 4;
      ctx.fillStyle = '#fff5da';
      ctx.fillText('SKYARCH STRAIT', bm.u + 68, bm.v + 38);
      ctx.fillText('SUNSTONE CANYON', bm.u - 135, bm.v - 38);
      ctx.restore();
    }

    const pm = worldToMap(state.playerX, state.playerZ, size);
    const angle = Math.atan2(Math.sin(state.playerYaw), Math.cos(state.playerYaw));
    ctx.save();
    ctx.translate(pm.u, pm.v);
    ctx.rotate(Math.PI - angle);
    ctx.fillStyle = 'rgba(255, 240, 175, 0.28)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, isFull ? 28 : 16, -Math.PI * 0.5 - 0.45, -Math.PI * 0.5 + 0.45);
    ctx.closePath(); ctx.fill();
    const ps = isFull ? 10 : 6;
    ctx.fillStyle = '#ff4b3b';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = isFull ? 2.4 : 1.7;
    ctx.beginPath();
    ctx.moveTo(0, -ps * 1.15); ctx.lineTo(ps * 0.85, ps * 0.9); ctx.lineTo(0, ps * 0.42); ctx.lineTo(-ps * 0.85, ps * 0.9);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  return {
    atlas,
    renderMinimap(state, time) {
      const size = miniCanvas.width;
      miniCtx.clearRect(0, 0, size, size);
      miniCtx.drawImage(atlas, 0, 0, size, size);
      drawOverlays(miniCtx, size, state, false, time);
    },
    renderFullMap(state, time) {
      const size = fullCanvas.width;
      fullCtx.clearRect(0, 0, size, size);
      fullCtx.drawImage(atlas, 0, 0, size, size);
      drawOverlays(fullCtx, size, state, true, time);
    },
  };
}
