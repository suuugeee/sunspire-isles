// 黄金时刻天空穹顶、多层积云、盘旋海鸥、金色光尘与翡翠浅海着色器
import { WORLD, PALETTE } from './config.js';
import { sampleBaseHeight } from './terrain.js';
import { createSeededRandom } from './noise.js';
import { getSoftGlowTex } from './textures.js';

export function buildSkyAndWater(scene, sunDir) {
  const skyGeom = new THREE.SphereGeometry(640, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: new THREE.Color(PALETTE.skyZenith) },
      uMid: { value: new THREE.Color(PALETTE.skyMid) },
      uHorizon: { value: new THREE.Color(PALETTE.skyHorizon) },
      uSunDir: { value: sunDir.clone().normalize() },
      uSunColor: { value: new THREE.Color(0xfff0c2) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.25, h));
        col = mix(col, uTop, smoothstep(0.22, 0.82, h));
        float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
        col += uSunColor * pow(sunAmt, 12.0) * 0.34;
        col += vec3(1.0, 0.96, 0.86) * smoothstep(0.9962, 0.9988, sunAmt) * 0.95;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const sky = new THREE.Mesh(skyGeom, skyMat);
  scene.add(sky);

  // 蓬松多层阳光积云（暖白受光顶 + 柔蓝背光底，彻底告别扁胶囊）
  const clouds = new THREE.Group();
  const rng = createSeededRandom(7731);
  const cloudTopMat = new THREE.MeshStandardMaterial({
    color: 0xfffaf0,
    emissive: 0xffe4bd,
    emissiveIntensity: 0.16,
    roughness: 1.0,
    metalness: 0,
  });
  const cloudBotMat = new THREE.MeshStandardMaterial({
    color: 0xcbe0f2,
    roughness: 1.0,
    metalness: 0,
  });
  const cloudItems = [];
  for (let i = 0; i < 20; i++) {
    const cluster = new THREE.Group();
    const angle = (i / 20) * Math.PI * 2 + rng() * 0.22;
    const dist = 175 + rng() * 210;
    const baseCount = 4 + Math.floor(rng() * 3);
    for (let p = 0; p < baseCount; p++) {
      const r = 7 + rng() * 7;
      const ox = (p - (baseCount - 1) * 0.5) * 9.5;
      const oz = (rng() - 0.5) * 6.5;
      const bot = new THREE.Mesh(new THREE.IcosahedronGeometry(r * 0.95, 2), cloudBotMat);
      bot.scale.set(1.35, 0.58, 1.05);
      bot.position.set(ox, -1.8, oz);
      cluster.add(bot);
      const top = new THREE.Mesh(new THREE.IcosahedronGeometry(r * (0.85 + rng() * 0.3), 2), cloudTopMat);
      top.scale.set(1.22, 0.85 + rng() * 0.22, 1.0);
      top.position.set(ox * 0.92, 1.2 + rng() * 3.8, oz * 0.85);
      cluster.add(top);
    }
    const peak = new THREE.Mesh(new THREE.IcosahedronGeometry(9.5 + rng() * 5, 2), cloudTopMat);
    peak.scale.set(1.15, 0.95, 0.95);
    peak.position.set((rng() - 0.5) * 8, 5.2 + rng() * 2.5, (rng() - 0.5) * 3);
    cluster.add(peak);
    cluster.position.set(Math.cos(angle) * dist, 92 + rng() * 36, Math.sin(angle) * dist);
    clouds.add(cluster);
    cloudItems.push({ mesh: cluster, speed: 0.7 + rng() * 1.1 });
  }
  scene.add(clouds);

  // 盘旋白鸥群（双翼扑动动画，为海峡与风车村注入鲜活生命力）
  const gullMat = new THREE.MeshBasicMaterial({ color: 0xfffcf5, side: THREE.DoubleSide });
  const gulls = [];
  const gullCenters = [
    { x: -32, y: 42, z: 22, r: 24, spd: 0.55 },
    { x: -18, y: 46, z: 8, r: 28, spd: 0.42 },
    { x: 6, y: 39, z: -10, r: 22, spd: 0.62 },
    { x: 24, y: 48, z: -28, r: 26, spd: 0.46 },
    { x: -58, y: 38, z: 46, r: 19, spd: 0.58 },
    { x: 96, y: 34, z: 68, r: 25, spd: 0.5 },
    { x: 36, y: 86, z: -136, r: 22, spd: 0.44 },
    { x: -104, y: 46, z: -64, r: 24, spd: 0.48 },
    { x: -64, y: 33, z: 60, r: 16, spd: 0.65 },
  ];
  for (let i = 0; i < gullCenters.length; i++) {
    const gc = gullCenters[i];
    const g = new THREE.Group();
    const wingGeo = new THREE.BufferGeometry();
    wingGeo.setAttribute('position', new THREE.Float32BufferAttribute([
      0, 0, 0.35, 1.35, 0.16, 0.0, 0.65, 0.08, -0.35,
      0, 0, 0.35, 0.65, 0.08, -0.35, 0, 0, -0.25,
    ], 3));
    const lw = new THREE.Mesh(wingGeo, gullMat);
    const rw = new THREE.Mesh(wingGeo, gullMat);
    rw.scale.x = -1;
    g.add(lw, rw);
    g.scale.setScalar(0.95 + (i % 3) * 0.2);
    scene.add(g);
    gulls.push({ group: g, lw, rw, ...gc, phase: i * 1.1 });
  }

  // 漂浮金色阳光光尘 / 蒲公英微粒
  const moteCount = 95;
  const motePositions = new Float32Array(moteCount * 3);
  const moteBases = [];
  for (let i = 0; i < moteCount; i++) {
    const mx = (rng() - 0.5) * 260;
    const mz = (rng() - 0.5) * 240;
    const my = Math.max(4, sampleBaseHeight(mx, mz)) + 2 + rng() * 18;
    motePositions[i * 3] = mx;
    motePositions[i * 3 + 1] = my;
    motePositions[i * 3 + 2] = mz;
    moteBases.push({ x: mx, y: my, z: mz, p: rng() * Math.PI * 2 });
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const moteMat = new THREE.PointsMaterial({
    map: getSoftGlowTex(),
    color: 0xffe99a,
    size: 1.55,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  scene.add(motes);

  // 定制水深海面着色器（双层岸边白浪、阳光碎金波道）
  const wSeg = 180;
  const wGeom = new THREE.PlaneGeometry(WORLD.size * 2.2, WORLD.size * 2.2, wSeg, wSeg);
  wGeom.rotateX(-Math.PI / 2);
  const wPos = wGeom.attributes.position;
  const depths = new Float32Array(wPos.count);
  for (let i = 0; i < wPos.count; i++) {
    depths[i] = Math.max(-2.0, -sampleBaseHeight(wPos.getX(i), wPos.getZ(i)));
  }
  wGeom.setAttribute('aDepth', new THREE.BufferAttribute(depths, 1));

  const waterMat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: sunDir.clone().normalize() },
      uDeep: { value: new THREE.Color(PALETTE.waterDeep) },
      uMid: { value: new THREE.Color(PALETTE.waterMid) },
      uShallow: { value: new THREE.Color(PALETTE.waterShallow) },
      uFoam: { value: new THREE.Color(PALETTE.foam) },
      uFogColor: { value: new THREE.Color(PALETTE.fogColor) },
    },
    vertexShader: `
      attribute float aDepth;
      uniform float uTime;
      varying float vDepth;
      varying vec3 vWorldPos;
      void main() {
        vec3 p = position;
        float wave = sin(p.x * 0.08 + uTime * 1.15) * 0.18 + cos(p.z * 0.075 - uTime * 0.92) * 0.15;
        p.y += wave * smoothstep(0.0, 2.5, aDepth);
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        vDepth = aDepth;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uDeep;
      uniform vec3 uMid;
      uniform vec3 uShallow;
      uniform vec3 uFoam;
      uniform vec3 uFogColor;
      varying float vDepth;
      varying vec3 vWorldPos;
      void main() {
        float shallowT = 1.0 - smoothstep(0.3, 6.8, vDepth);
        float midT = 1.0 - smoothstep(2.2, 12.5, vDepth);
        vec3 col = mix(uDeep, uMid, midT);
        col = mix(col, uShallow, shallowT * 0.88);
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float nx = cos(vWorldPos.x * 0.25 + uTime * 1.45) * 0.09 + sin(vWorldPos.z * 0.14 + uTime) * 0.04;
        float nz = sin(vWorldPos.z * 0.22 - uTime * 1.15) * 0.09 + cos(vWorldPos.x * 0.16 - uTime * 0.8) * 0.04;
        vec3 nrm = normalize(vec3(nx, 1.0, nz));
        vec3 halfV = normalize(normalize(uSunDir) + viewDir);
        float spec = pow(max(dot(nrm, halfV), 0.0), 64.0);
        col += vec3(1.0, 0.94, 0.76) * spec * 0.92;
        float shoreWave = sin(vDepth * 4.4 - uTime * 2.1) * 0.5 + 0.5;
        float foam = (1.0 - smoothstep(0.0, 1.5, abs(vDepth - 0.6))) * (0.48 + 0.52 * shoreWave);
        foam += (1.0 - smoothstep(0.0, 0.45, abs(vDepth))) * 0.72;
        col = mix(col, uFoam, clamp(foam, 0.0, 0.92));
        float camDist = length(cameraPosition - vWorldPos);
        float fogAmt = 1.0 - exp(-pow(camDist * 0.00125, 2.0));
        col = mix(col, uFogColor, clamp(fogAmt, 0.0, 0.82));
        gl_FragColor = vec4(col, smoothstep(-0.2, 0.45, vDepth) * 0.94);
      }
    `,
  });

  const water = new THREE.Mesh(wGeom, waterMat);
  water.position.y = WORLD.seaLevel;
  water.name = 'ArchipelagoOcean';
  scene.add(water);

  return {
    sky,
    water,
    update(time, dt) {
      waterMat.uniforms.uTime.value = time;
      for (const c of cloudItems) {
        c.mesh.position.x += c.speed * dt;
        if (c.mesh.position.x > 400) c.mesh.position.x = -400;
      }
      for (const g of gulls) {
        const a = time * g.spd + g.phase;
        const x = g.x + Math.cos(a) * g.r;
        const z = g.z + Math.sin(a) * g.r;
        const y = g.y + Math.sin(a * 2.0) * 1.8;
        g.group.position.set(x, y, z);
        g.group.rotation.y = -a;
        const flap = Math.sin(time * 6.5 + g.phase * 2.0) * 0.42;
        g.lw.rotation.z = flap;
        g.rw.rotation.z = -flap;
      }
      const mp = moteGeo.attributes.position.array;
      for (let i = 0; i < moteCount; i++) {
        const b = moteBases[i];
        mp[i * 3] = b.x + Math.sin(time * 0.45 + b.p) * 2.4;
        mp[i * 3 + 1] = b.y + Math.sin(time * 0.7 + b.p * 1.3) * 1.2;
        mp[i * 3 + 2] = b.z + Math.cos(time * 0.4 + b.p) * 2.4;
      }
      moteGeo.attributes.position.needsUpdate = true;
    },
  };
}
