// 黄金时刻天空穹顶、太阳光盘、浮云与浅海白浪定制海洋着色器
import { WORLD, PALETTE } from './config.js';
import { sampleBaseHeight } from './terrain.js';
import { createSeededRandom } from './noise.js';

export function buildSkyAndWater(scene, sunDir) {
  // 渐变天空穹顶着色器（晴朗通透的蔚蓝天顶到温暖金杏地平线）
  const skyGeom = new THREE.SphereGeometry(640, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: new THREE.Color(PALETTE.skyZenith) },
      uMid: { value: new THREE.Color(PALETTE.skyMid) },
      uHorizon: { value: new THREE.Color(PALETTE.skyHorizon) },
      uSunDir: { value: sunDir.clone().normalize() },
      uSunColor: { value: new THREE.Color(0xfff0c7) },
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
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.28, h));
        col = mix(col, uTop, smoothstep(0.24, 0.85, h));
        float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
        col += uSunColor * pow(sunAmt, 14.0) * 0.28;
        col += vec3(1.0, 0.96, 0.86) * smoothstep(0.9965, 0.9988, sunAmt) * 0.9;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const sky = new THREE.Mesh(skyGeom, skyMat);
  scene.add(sky);

  // 蓬松阳光云团，缓慢飘浮增强远景空间感
  const clouds = new THREE.Group();
  const rng = createSeededRandom(7731);
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xfdf8ec,
    emissive: 0xffe4bc,
    emissiveIntensity: 0.14,
    roughness: 1.0,
    metalness: 0,
  });
  const cloudItems = [];
  for (let i = 0; i < 18; i++) {
    const cluster = new THREE.Group();
    const angle = (i / 18) * Math.PI * 2 + rng() * 0.25;
    const dist = 195 + rng() * 200;
    const puffs = 3 + Math.floor(rng() * 3);
    for (let p = 0; p < puffs; p++) {
      const r = 8 + rng() * 10;
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), cloudMat);
      puff.scale.set(1.75, 0.36 + rng() * 0.14, 1.05);
      puff.position.set((p - puffs * 0.5) * 12, (rng() - 0.5) * 2.2, (rng() - 0.5) * 6);
      cluster.add(puff);
    }
    cluster.position.set(Math.cos(angle) * dist, 96 + rng() * 34, Math.sin(angle) * dist);
    clouds.add(cluster);
    cloudItems.push({ mesh: cluster, speed: 0.9 + rng() * 1.4, baseZ: cluster.position.z });
  }
  scene.add(clouds);

  // 海水着色器：根据真实地形水深在顶点属性中写入浅海距离，绘制翡翠浅滩与白浪泡沫
  const wSeg = 180;
  const wGeom = new THREE.PlaneGeometry(WORLD.size * 2.2, WORLD.size * 2.2, wSeg, wSeg);
  wGeom.rotateX(-Math.PI / 2);
  const wPos = wGeom.attributes.position;
  const depths = new Float32Array(wPos.count);
  for (let i = 0; i < wPos.count; i++) {
    const x = wPos.getX(i);
    const z = wPos.getZ(i);
    const terrainH = sampleBaseHeight(x, z);
    depths[i] = Math.max(-2.0, -terrainH);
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
      varying float vWave;
      void main() {
        vec3 p = position;
        float wave = sin(p.x * 0.08 + uTime * 1.15) * 0.16 + cos(p.z * 0.075 - uTime * 0.92) * 0.14;
        float damp = smoothstep(0.0, 2.5, aDepth);
        p.y += wave * damp;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        vDepth = aDepth;
        vWave = wave;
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
      varying float vWave;
      void main() {
        float shallowT = 1.0 - smoothstep(0.3, 6.2, vDepth);
        float midT = 1.0 - smoothstep(2.0, 12.0, vDepth);
        vec3 col = mix(uDeep, uMid, midT);
        col = mix(col, uShallow, shallowT * 0.85);

        // 细碎波光与海岸动态白浪环
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float nx = cos(vWorldPos.x * 0.22 + uTime * 1.4) * 0.08;
        float nz = sin(vWorldPos.z * 0.20 - uTime * 1.1) * 0.08;
        vec3 nrm = normalize(vec3(nx, 1.0, nz));
        vec3 halfV = normalize(normalize(uSunDir) + viewDir);
        float spec = pow(max(dot(nrm, halfV), 0.0), 72.0);
        col += vec3(1.0, 0.94, 0.78) * spec * 0.75;

        float shoreBand = sin(vDepth * 3.8 - uTime * 2.2) * 0.5 + 0.5;
        float foam = (1.0 - smoothstep(0.0, 1.4, abs(vDepth - 0.55))) * (0.45 + 0.55 * shoreBand);
        foam += (1.0 - smoothstep(0.0, 0.42, abs(vDepth))) * 0.65;
        col = mix(col, uFoam, clamp(foam, 0.0, 0.88));

        // 轻透大气透视融合地平线
        float camDist = length(cameraPosition - vWorldPos);
        float fogAmt = 1.0 - exp(-pow(camDist * 0.00145, 2.0));
        col = mix(col, uFogColor, clamp(fogAmt, 0.0, 0.85));

        float alpha = smoothstep(-0.2, 0.45, vDepth) * 0.93;
        gl_FragColor = vec4(col, alpha);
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
        if (c.mesh.position.x > 390) c.mesh.position.x = -390;
      }
    },
  };
}
