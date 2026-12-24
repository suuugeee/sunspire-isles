// 轻量粒子池：沙尘、海浪水花、加速电光与信标点燃烟花
export function createVfxSystem(scene) {
  const maxParticles = 240;
  const particles = [];
  const geom = new THREE.IcosahedronGeometry(0.28, 0);

  for (let i = 0; i < maxParticles; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.visible = false;
    scene.add(mesh);
    particles.push({ mesh, mat, active: false, life: 0, maxLife: 1, vx: 0, vy: 0, vz: 0, grow: 1 });
  }

  let cursor = 0;
  function spawn(x, y, z, vx, vy, vz, color, size, life, grow = 1.4) {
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
    p.mat.opacity = 0.85;
    p.mesh.position.set(x, y, z);
    p.mesh.scale.setScalar(size);
    p.mesh.visible = true;
  }

  return {
    spawnDust(x, y, z) {
      spawn(
        x + (Math.random() - 0.5) * 1.1,
        y,
        z + (Math.random() - 0.5) * 1.1,
        (Math.random() - 0.5) * 1.5,
        1.1 + Math.random() * 1.2,
        (Math.random() - 0.5) * 1.5,
        0xe5d3ad,
        0.75 + Math.random() * 0.65,
        0.7 + Math.random() * 0.4,
        2.1
      );
    },
    spawnSpray(x, y, z) {
      spawn(
        x + (Math.random() - 0.5) * 1.6,
        y,
        z + (Math.random() - 0.5) * 1.6,
        (Math.random() - 0.5) * 2.5,
        2.4 + Math.random() * 2.2,
        (Math.random() - 0.5) * 2.5,
        0xeafcff,
        0.8 + Math.random() * 0.6,
        0.55 + Math.random() * 0.35,
        1.9
      );
    },
    spawnBoostSpark(x, y, z) {
      spawn(
        x + (Math.random() - 0.5) * 1.4,
        y,
        z + (Math.random() - 0.5) * 1.4,
        (Math.random() - 0.5) * 3.0,
        0.5 + Math.random() * 1.2,
        (Math.random() - 0.5) * 3.0,
        Math.random() > 0.4 ? 0x4ef5eb : 0xffd55e,
        0.55 + Math.random() * 0.35,
        0.42,
        0.4
      );
    },
    spawnBeaconBurst(x, y, z, count = 36) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 2.5 + Math.random() * 7.5;
        spawn(
          x + Math.cos(a) * 1.1,
          y + 3.8 + Math.random() * 2.0,
          z + Math.sin(a) * 1.1,
          Math.cos(a) * spd,
          4.5 + Math.random() * 8.5,
          Math.sin(a) * spd,
          i % 2 === 0 ? 0x48f2e8 : 0xffcf52,
          0.95 + Math.random() * 0.8,
          1.2 + Math.random() * 0.8,
          1.3
        );
      }
    },
    update(dt) {
      for (let i = 0; i < maxParticles; i++) {
        const p = particles[i];
        if (!p.active) continue;
        p.life -= dt;
        if (p.life <= 0) {
          p.active = false;
          p.mesh.visible = false;
          continue;
        }
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.vy *= 0.96;
        const ratio = p.life / p.maxLife;
        p.mat.opacity = ratio * 0.78;
        p.mesh.scale.multiplyScalar(1 + (p.grow - 1) * dt * 1.6);
      }
    },
  };
}
