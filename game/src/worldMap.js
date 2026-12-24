// 基于真实地形高度场与路网样条生成的插画风海图（小地图与全屏大地图严格共用）
import { WORLD, LANDMARKS, BRIDGE_DEF } from './config.js';
import { sampleBaseHeight, sampleBiome, sampleNormal } from './terrain.js';

function worldToMap(x, z, size) {
  const span = WORLD.size * 0.78;
  const cx = -6;
  const cz = -12;
  return {
    u: ((x - cx + span * 0.5) / span) * size,
    v: ((z - cz + span * 0.5) / span) * size,
  };
}

// 预渲染 640px 插画级等高线群岛底图，实时与 3D 地形严丝合缝
function generateAtlasCanvas(sampledPaths, resolution = 640) {
  const canvas = document.createElement('canvas');
  canvas.width = resolution;
  canvas.height = resolution;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(resolution, resolution);
  const data = img.data;

  const span = WORLD.size * 0.78;
  const cx = -6;
  const cz = -12;
  const sunX = 0.56;
  const sunY = 0.65;
  const sunZ = 0.51;

  for (let py = 0; py < resolution; py++) {
    const z = (py / resolution) * span - span * 0.5 + cz;
    for (let px = 0; px < resolution; px++) {
      const x = (px / resolution) * span - span * 0.5 + cx;
      const h = sampleBaseHeight(x, z);
      const idx = (py * resolution + px) * 4;

      let r = 20, g = 98, b = 136;
      if (h < 0) {
        const depth = -h;
        if (depth < 0.7) {
          // 清晰白浪岸线环
          r = 236; g = 250; b = 250;
        } else if (depth < 3.6) {
          const t = (depth - 0.7) / 2.9;
          r = 62 + (24 - 62) * t;
          g = 202 + (146 - 202) * t;
          b = 198 + (176 - 198) * t;
        } else {
          const t = Math.min(1, (depth - 3.6) / 6.2);
          r = 24 + (14 - 24) * t;
          g = 146 + (86 - 146) * t;
          b = 176 + (126 - 176) * t;
        }
        // 海面复古纬线细纹
        if ((py % 64 === 0 || px % 64 === 0) && depth > 3.0) {
          r += 10; g += 14; b += 16;
        }
      } else {
        const biome = sampleBiome(x, z, h);
        if (biome === 'beach') { r = 232; g = 208; b = 152; }
        else if (biome === 'wheat') { r = 224; g = 186; b = 88; }
        else if (biome === 'canyon') { r = 198; g = 122; b = 78; }
        else if (biome === 'pine') { r = 74; g = 126; b = 74; }
        else if (biome === 'alpine') { r = 142; g = 152; b = 160; }
        else if (biome === 'snow') { r = 240; g = 245; b = 250; }
        else { r = 106; g = 172; b = 86; }

        // 真实法线山体阴影渲染
        const n = sampleNormal(x, z, 2.0);
        const shade = 0.72 + Math.max(0, n.x * sunX + n.y * sunY + n.z * sunZ) * 0.42;
        r *= shade; g *= shade; b *= shade;

        // 柔和海拔等高线
        const contour = h % 8;
        if (contour < 0.48 && h > 4) {
          r *= 0.84; g *= 0.84; b *= 0.84;
        }
      }

      data[idx] = Math.max(0, Math.min(255, r));
      data[idx + 1] = Math.max(0, Math.min(255, g));
      data[idx + 2] = Math.max(0, Math.min(255, b));
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // 叠加真实道路网络与跨海拱桥
  for (const path of sampledPaths) {
    ctx.beginPath();
    path.points.forEach((pt, idx) => {
      const m = worldToMap(pt.x, pt.z, resolution);
      if (idx === 0) ctx.moveTo(m.u, m.v);
      else ctx.lineTo(m.u, m.v);
    });
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = path.isBridge ? 'rgba(65,48,30,0.85)' : 'rgba(92,72,46,0.55)';
    ctx.lineWidth = path.isBridge ? 11 : 7.5;
    ctx.stroke();
    ctx.strokeStyle = path.isBridge ? '#f8ecd0' : '#efe1c2';
    ctx.lineWidth = path.isBridge ? 7 : 4.6;
    ctx.stroke();
  }

  return canvas;
}

function drawLandmarkGlyph(ctx, icon, x, y, r, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = lit ? '#48f2e8' : '#ff9842';
  ctx.strokeStyle = lit ? '#0e3c45' : '#4a210a';
  ctx.lineWidth = Math.max(1.5, r * 0.22);

  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = lit ? '#0a333b' : '#ffffff';
  ctx.beginPath();
  if (icon === 'windmill') {
    ctx.moveTo(-r * 0.45, -r * 0.45);
    ctx.lineTo(r * 0.45, r * 0.45);
    ctx.moveTo(r * 0.45, -r * 0.45);
    ctx.lineTo(-r * 0.45, r * 0.45);
    ctx.lineWidth = Math.max(1.8, r * 0.22);
    ctx.strokeStyle = lit ? '#0a333b' : '#ffffff';
    ctx.stroke();
  } else if (icon === 'lighthouse') {
    ctx.moveTo(0, -r * 0.56);
    ctx.lineTo(r * 0.36, r * 0.46);
    ctx.lineTo(-r * 0.36, r * 0.46);
    ctx.closePath();
    ctx.fill();
  } else if (icon === 'arch') {
    ctx.lineWidth = Math.max(2, r * 0.24);
    ctx.strokeStyle = lit ? '#0a333b' : '#ffffff';
    ctx.arc(0, r * 0.25, r * 0.48, Math.PI, 0, false);
    ctx.stroke();
  } else if (icon === 'ring') {
    ctx.lineWidth = Math.max(2, r * 0.22);
    ctx.strokeStyle = lit ? '#0a333b' : '#ffffff';
    ctx.arc(0, 0, r * 0.44, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // observatory dome
    ctx.arc(0, r * 0.12, r * 0.44, Math.PI, 0, false);
    ctx.lineTo(r * 0.44, r * 0.42);
    ctx.lineTo(-r * 0.44, r * 0.42);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function createWorldMapRenderer(sampledPaths, miniCanvas, fullCanvas) {
  const atlas = generateAtlasCanvas(sampledPaths, 640);
  const miniCtx = miniCanvas.getContext('2d');
  const fullCtx = fullCanvas.getContext('2d');

  function drawOverlays(ctx, size, state, isFull, time) {
    // 绘制从玩家到当前目标信标的虚线导航路线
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

    // 绘制未收集日耀碎片金星点
    for (const s of state.shards) {
      if (s.collected) continue;
      const m = worldToMap(s.x, s.z, size);
      ctx.fillStyle = '#ffe052';
      ctx.strokeStyle = '#6b4300';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(m.u, m.v, isFull ? 4.2 : 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 绘制载具 Sunskiff 停放标识
    const vm = worldToMap(state.vehicleX, state.vehicleZ, size);
    ctx.save();
    ctx.translate(vm.u, vm.v);
    ctx.fillStyle = '#25d8ce';
    ctx.strokeStyle = '#083a40';
    ctx.lineWidth = isFull ? 2.2 : 1.5;
    const vs = isFull ? 8.5 : 5.2;
    ctx.beginPath();
    ctx.moveTo(0, -vs);
    ctx.lineTo(vs * 0.8, 0);
    ctx.lineTo(0, vs);
    ctx.lineTo(-vs * 0.8, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 绘制五座地标信标图标（大地图附加清晰名称）
    for (const b of state.beacons) {
      const m = worldToMap(b.x, b.z, size);
      if (!b.lit) {
        const pulse = 1 + Math.sin(time * 4) * 0.22;
        ctx.strokeStyle = 'rgba(255, 168, 66, 0.72)';
        ctx.lineWidth = isFull ? 2.6 : 1.6;
        ctx.beginPath();
        ctx.arc(m.u, m.v, (isFull ? 18 : 10) * pulse, 0, Math.PI * 2);
        ctx.stroke();
      }
      drawLandmarkGlyph(ctx, b.icon, m.u, m.v, isFull ? 12.5 : 6.8, b.lit);

      if (isFull) {
        ctx.font = '700 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        const label = b.shortName;
        const w = ctx.measureText(label).width + 14;
        const ox = b.id === 'skyarch' ? 28 : (b.id === 'millhaven' ? -24 : 0);
        const oy = b.id === 'millhaven' ? 28 : -26;
        const lx = m.u + ox;
        const ly = m.v + oy;
        ctx.fillStyle = b.lit ? 'rgba(11, 46, 56, 0.90)' : 'rgba(46, 26, 12, 0.90)';
        ctx.beginPath();
        ctx.roundRect(lx - w * 0.5, ly - 11, w, 21, 6);
        ctx.fill();
        ctx.fillStyle = b.lit ? '#9ff9f2' : '#ffd29d';
        ctx.fillText(label, lx, ly + 4);
      }
    }

    // 绘制跨海大拱桥桥名（大地图）
    if (isFull) {
      const bm = worldToMap((BRIDGE_DEF.startX + BRIDGE_DEF.endX) * 0.5, (BRIDGE_DEF.startZ + BRIDGE_DEF.endZ) * 0.5, size);
      ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillStyle = 'rgba(255, 245, 216, 0.85)';
      ctx.textAlign = 'center';
      ctx.fillText('SKYARCH STRAIT', bm.u + 68, bm.v + 38);
    }

    // 绘制玩家朝向锥角与鲜红定位箭头
    const pm = worldToMap(state.playerX, state.playerZ, size);
    const angle = Math.atan2(Math.sin(state.playerYaw), Math.cos(state.playerYaw));
    ctx.save();
    ctx.translate(pm.u, pm.v);
    ctx.rotate(Math.PI - angle);
    ctx.fillStyle = 'rgba(255, 240, 175, 0.25)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, isFull ? 28 : 16, -Math.PI * 0.5 - 0.45, -Math.PI * 0.5 + 0.45);
    ctx.closePath();
    ctx.fill();

    const ps = isFull ? 10 : 6;
    ctx.fillStyle = '#ff4b3b';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = isFull ? 2.4 : 1.7;
    ctx.beginPath();
    ctx.moveTo(0, -ps * 1.15);
    ctx.lineTo(ps * 0.85, ps * 0.9);
    ctx.lineTo(0, ps * 0.42);
    ctx.lineTo(-ps * 0.85, ps * 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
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
