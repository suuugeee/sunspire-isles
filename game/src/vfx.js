// 柔和粒子池：炊烟/篝火烟雾、尘土水花、金青推进电光与长尾迹光带
import { getSoftGlowTex } from './textures.js';

export function createVfxSystem(scene) {
  const maxParticles = 320;
  const particles = [];
  const glowTex = getSoftGlowTex();
  const spritePool = [];

  for (let i = 0; i < maxParticles; i++) {
    const mat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(mat);
    sp.visible = false;
    scene.add(sp);
    particles.push({ sp, mat, active: false, life: 0, maxLife: 1, vx: 0, vy: 0, vz: 0, grow: 1 });
    spritePool.push(sp);
  }

  let cursor = 0;
  function spawn(x, y, z, vx, vy, vz, color, size, life, grow = 1.4, opacity = 0.85, additive = false) {
    const p = particles[cursor];
    cursor = (cursor + 1) % maxParticles;
    p.active = true;
    p.life = life;
    p.maxLife = life;
    p.vx = vx;
    p.vy = vy;
    p.vz = vz;
    p.grow = grow;
    p.mat.color.setHex(color);
    p.mat.opacity = opacity;
    p.mat.blending = additive ? THREE.AdditiveBlending : THREE.NormalBlending;
    p.sp.position.set(x, y, z);
    p.sp.scale.set(size, size, 1);
    p.sp.visible = true;
  }

  return {
    spawnDust(x, y, z) {
      spawn(x + (Math.random() - 0.5) * 1.1, y, z + (Math.random() - 0.5) * 1.1,
        (Math.random() - 0.5) * 1.4, 1.0 + Math.random() * 1.1, (Math.random() - 0.5) * 1.4,
        0xf2e4c2, 1.2 + Math.random() * 0.9, 0.85 + Math.random() * 0.35, 2.2, 0.52);
    },
    spawnSmoke(x, y, z, isWarm = false) {
      spawn(x + (Math.random() - 0.5) * 0.35, y, z + (Math.random() - 0.5) * 0.35,
        0.55 + Math.random() * 0.4, 1.9 + Math.random() * 1.0, (Math.random() - 0.5) * 0.4,
        isWarm ? 0xebe4d8 : 0xeef3f7, 1.45 + Math.random() * 0.75, 2.6 + Math.random() * 1.1, 2.6, 0.38);
    },
    spawnSpray(x, y, z) {
      spawn(x + (Math.random() - 0.5) * 1.6, y, z + (Math.random() - 0.5) * 1.6,
        (Math.random() - 0.5) * 2.4, 2.2 + Math.random() * 2.2, (Math.random() - 0.5) * 2.4,
        0xf0fdff, 1.4 + Math.random() * 0.9, 0.65 + Math.random() * 0.35, 2.1, 0.72);
    },
    spawnBoostSpark(x, y, z) {
      spawn(x + (Math.random() - 0.5) * 1.3, y, z + (Math.random() - 0.5) * 1.3,
        (Math.random() - 0.5) * 2.6, 0.5 + Math.random() * 1.2, (Math.random() - 0.5) * 2.6,
        Math.random() > 0.35 ? 0x4ef5eb : 0xffd65c, 1.25 + Math.random() * 0.85, 0.5, 0.6, 0.9, true);
    },
    spawnBeaconBurst(x, y, z, count = 36) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 2.2 + Math.random() * 7.2;
        spawn(x + Math.cos(a) * 1.1, y + 3.8 + Math.random() * 2.0, z + Math.sin(a) * 1.1,
          Math.cos(a) * spd, 4.2 + Math.random() * 8.2, Math.sin(a) * spd,
          i % 2 === 0 ? 0x48f2e8 : 0xffcf52, 1.6 + Math.random() * 1.1, 1.2 + Math.random() * 0.8, 1.35, 0.88, true);
      }
    },
    spawnSpeedRibbons(x, y, z, yaw, count = 26) {
      const fx = Math.sin(yaw), fz = Math.cos(yaw);
      const rx = Math.cos(yaw), rz = -Math.sin(yaw);
      for (const side of [-1.24, 1.24]) {
        for (let i = 0; i < count; i++) {
          const back = 3.2 + i * 0.95;
          const px = x - fx * back + rx * side;
          const pz = z - fz * back + rz * side;
          const sz = Math.max(0.42, 1.38 - i * 0.042);
          spawn(px, y + 0.35, pz, 0, 0.06, 0, i % 3 === 0 ? 0xffd24c : 0x2de8e0, sz, 1.2, 1.0, 0.46 - i * 0.012, true);
        }
      }
    },
    update(dt) {
      for (let i = 0; i < maxParticles; i++) {
        const p = particles[i];
        if (!p.active) continue;
        p.life -= dt;
        if (p.life <= 0) {
          p.active = false;
          p.sp.visible = false;
          continue;
        }
        p.sp.position.x += p.vx * dt;
        p.sp.position.y += p.vy * dt;
        p.sp.position.z += p.vz * dt;
        p.vy *= 0.96;
        const ratio = p.life / p.maxLife;
        p.mat.opacity = Math.min(0.9, ratio * 0.78);
        const s = p.sp.scale.x * (1 + (p.grow - 1) * dt * 0.85);
        p.sp.scale.set(s, s, 1);
      }
    },
  };
}
