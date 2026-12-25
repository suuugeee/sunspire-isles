// Sunspire Isles 主入口：场景构建、黄金时刻光照、固定步长循环与实机截图模式
import { PALETTE, SPAWN, BRIDGE_DEF, LANDMARKS } from './config.js';
import { createTerrainMesh, sampleHeight } from './terrain.js';
import { buildRoadNetwork } from './roads.js';
import { buildSkyAndWater } from './skyWater.js';
import { buildLandmarks } from './landmarks.js';
import { buildWorldProps } from './props.js';
import { createCharacter } from './character.js';
import { createVehicle } from './vehicle.js';
import { createVfxSystem } from './vfx.js';
import { createAudioSystem } from './audio.js';
import { createTaskSystem } from './tasks.js';
import { createWorldMapRenderer } from './worldMap.js';
import { createCameraController } from './camera.js';
import { createControls } from './controls.js';
import { createHudController } from './hud.js';

const params = new URLSearchParams(window.location.search);
const shotMode = params.get('shot');

const canvas = document.getElementById('game-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.94;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(PALETTE.skyMid);
scene.fog = new THREE.FogExp2(PALETTE.fogColor, 0.00078);

const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.5, 900);

// 黄金时刻三点式阳光布光（明亮通透且层次饱满，告别发灰粉白）
const sunDir = new THREE.Vector3(145, 112, 95);
const sunLight = new THREE.DirectionalLight(PALETTE.sunColor, 1.56);
sunLight.position.copy(sunDir);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 20;
sunLight.shadow.camera.far = 420;
const shadowBound = 128;
sunLight.shadow.camera.left = -shadowBound;
sunLight.shadow.camera.right = shadowBound;
sunLight.shadow.camera.top = shadowBound;
sunLight.shadow.camera.bottom = -shadowBound;
sunLight.shadow.bias = -0.0002;
sunLight.shadow.normalBias = 0.09;
scene.add(sunLight);
scene.add(sunLight.target);

const hemiLight = new THREE.HemisphereLight(PALETTE.hemiSky, PALETTE.hemiGround, 0.54);
scene.add(hemiLight);

const rimLight = new THREE.DirectionalLight(PALETTE.rimColor, 0.3);
rimLight.position.set(-140, 60, -120);
scene.add(rimLight);

// 搭建世界全部核心子系统
createTerrainMesh(scene);
const roadsCtrl = buildRoadNetwork(scene);
const skyWater = buildSkyAndWater(scene, sunDir);
const landmarksCtrl = buildLandmarks(scene);
const propsCtrl = buildWorldProps(scene);
const vfx = createVfxSystem(scene);
const audio = createAudioSystem();
const character = createCharacter(scene);
const vehicle = createVehicle(scene);
const tasks = createTaskSystem(landmarksCtrl, propsCtrl, vfx, audio);
const hud = createHudController();
const cameraCtrl = createCameraController(camera);

const miniMapCanvas = document.getElementById('minimap-canvas');
const fullMapCanvas = document.getElementById('worldmap-canvas');
const mapRenderer = createWorldMapRenderer(roadsCtrl.sampledPaths, miniMapCanvas, fullMapCanvas);

let mapOpen = false;
let gameStarted = false;
let simTime = 0;
let smokeTimer = 0;

function dismissTitle() {
  if (gameStarted) return;
  gameStarted = true;
  hud.hideTitle();
  audio.unlock();
}

const playBtn = document.getElementById('play-btn');
if (playBtn) {
  playBtn.addEventListener('click', dismissTitle);
}
const mapCloseBtn = document.getElementById('map-close-btn');
if (mapCloseBtn) {
  mapCloseBtn.addEventListener('click', () => {
    mapOpen = false;
    hud.setMapOpen(false);
  });
}

const controls = createControls(canvas, cameraCtrl, {
  onAnyInput: dismissTitle,
});

function toggleMount() {
  const ps = character.state;
  const vs = vehicle.state;
  if (ps.mounted) {
    ps.mounted = false;
    vs.occupied = false;
    const exitX = vs.x - Math.cos(vs.yaw) * 3.1;
    const exitZ = vs.z + Math.sin(vs.yaw) * 3.1;
    character.setPose(exitX, exitZ, vs.yaw);
    audio.playMount(false);
  } else if (Math.hypot(ps.x - vs.x, ps.z - vs.z) < 8.5) {
    ps.mounted = true;
    vs.occupied = true;
    audio.playMount(true);
  }
}

function getActivePosition() {
  if (character.state.mounted) {
    return { x: vehicle.state.x, y: vehicle.state.y, z: vehicle.state.z, yaw: vehicle.state.yaw };
  }
  return { x: character.state.x, y: character.state.y, z: character.state.z, yaw: character.state.yaw };
}

function applyShotPreset(mode) {
  if (!mode) return;
  dismissTitle();
  if (mode === 'cover') {
    // 英雄远眺封面：主角与太阳帆艇 Sunskiff 并立鹅卵石路上，风车村、跨海大拱桥、红白灯塔与黄铜天文台同框
    character.state.mounted = false;
    vehicle.state.occupied = false;
    character.setPose(SPAWN.playerX + 1.4, SPAWN.playerZ - 1.6, 2.38);
    vehicle.setPose(SPAWN.vehicleX + 2.4, SPAWN.vehicleZ + 1.2, 2.18, 0, false);
    const py = character.state.y;
    cameraCtrl.setYaw(2.38);
    cameraCtrl.setFixedShot([-101.2, py + 6.0, 96.8], [-14, 19.5, 4], 54);
    tasks.setShardsCollected(2);
    tasks.setBanner('Sunspire Isles', 'Relight the Five Sky Beacons', 0);
    // 预播几缕炊烟让静态首帧也自带人间烟火
    for (const src of landmarksCtrl.smokeSources) {
      for (let k = 0; k < 4; k++) vfx.spawnSmoke(src.x + k * 0.5, src.y + k * 1.4, src.z - k * 0.2, false);
    }
  } else if (mode === 'vehicle') {
    // 高速驾驶 Sunskiff 飞驰跨海大拱桥：双光带尾迹 + 拱桥灯柱彩旗 + 碧海白浪与雪山天文台
    character.state.mounted = true;
    vehicle.state.occupied = true;
    const vx = 0.0;
    const vz = -0.5;
    vehicle.setPose(vx, vz, 2.57, 37, true);
    character.state.x = vx;
    character.state.z = vz;
    character.state.y = BRIDGE_DEF.deckY;
    character.state.yaw = 2.57;
    vehicle.state.boostEnergy = 74;
    const by = BRIDGE_DEF.deckY;
    cameraCtrl.setYaw(2.57);
    cameraCtrl.setFixedShot([-15.8, by + 5.2, 10.6], [16, by + 2.4, -34], 58);
    vfx.spawnSpeedRibbons(vx, by + 1.0, vz, 2.57, 24);
    for (let i = 0; i < 12; i++) {
      vfx.spawnBoostSpark(vx - i * 0.48, by + 1.4, vz + i * 0.72);
    }
    tasks.setShardsCollected(3);
  } else if (mode === 'village') {
    // 步行探索风车村广场：主角清晰面向篝火与 Elder Corin（不再被信标遮挡！）
    tasks.relightBeacon('skyarch', false);
    tasks.setShardsCollected(4);
    character.state.mounted = false;
    vehicle.state.occupied = false;
    character.setPose(-56.8, 41.8, 2.15);
    vehicle.setPose(-42.5, 42.5, 2.35, 0, false);
    const vy = sampleHeight(-56.8, 41.8);
    cameraCtrl.setYaw(1.1);
    cameraCtrl.setFixedShot([-63.8, vy + 4.8, 50.4], [-49.2, vy + 3.0, 35.8], 54);
    tasks.setNpcDialog('Elder Corin', 'Three beacons shine bright! Sail your Sunskiff across Skyarch Strait to Sunstone Circle and the Astral Observatory.', 99);
    vfx.spawnBeaconBurst(-44, sampleHeight(-44, 32), 32, 18);
    for (const src of landmarksCtrl.smokeSources) {
      for (let k = 0; k < 4; k++) vfx.spawnSmoke(src.x + k * 0.45, src.y + k * 1.45, src.z, false);
    }
    for (let k = 0; k < 5; k++) vfx.spawnSmoke(propsCtrl.campfirePos.x, propsCtrl.campfirePos.y + k * 1.0, propsCtrl.campfirePos.z, true);
  } else if (mode === 'map') {
    // 展示与 3D 地形严格对应的全屏风格化海图
    tasks.relightBeacon('skyarch', false);
    tasks.setShardsCollected(4);
    character.state.mounted = false;
    vehicle.state.occupied = false;
    character.setPose(-34, 34, 2.34);
    vehicle.setPose(-28, 32, 2.25, 0, false);
    cameraCtrl.setYaw(2.34);
    cameraCtrl.setFixedShot([-101.8, 28, 97.6], [-18, 22, 6], 54);
    mapOpen = true;
    hud.setMapOpen(true);
  }
}

applyShotPreset(shotMode);

if (!shotMode) {
  cameraCtrl.snapToTarget(character.state, false);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

let lastTs = performance.now();
function tick(now) {
  const dt = Math.min(0.05, (now - lastTs) * 0.001);
  lastTs = now;
  simTime += dt;

  const input = controls.sample();
  if (input.map) {
    mapOpen = !mapOpen;
    hud.setMapOpen(mapOpen);
  }
  if (input.mount && !mapOpen) {
    toggleMount();
  }

  if (!shotMode && !mapOpen && gameStarted) {
    character.update(dt, simTime, input, cameraCtrl.yaw, vfx);
    vehicle.update(dt, simTime, input, vfx);
    if (character.state.mounted) {
      character.state.x = vehicle.state.x;
      character.state.y = vehicle.state.y;
      character.state.z = vehicle.state.z;
      character.state.yaw = vehicle.state.yaw;
    }
  } else if (shotMode === 'vehicle') {
    vfx.update(dt);
  }

  const active = getActivePosition();
  tasks.update(dt, active.x, active.z, vehicle.state, input.interact);
  skyWater.update(simTime, dt);
  landmarksCtrl.update(simTime, dt);
  propsCtrl.update(simTime, dt);
  smokeTimer += dt;
  if (smokeTimer > 0.42 && shotMode !== 'vehicle') {
    smokeTimer = 0;
    const src = landmarksCtrl.smokeSources[Math.floor(Math.random() * landmarksCtrl.smokeSources.length)];
    if (src) vfx.spawnSmoke(src.x, src.y, src.z, false);
    vfx.spawnSmoke(propsCtrl.campfirePos.x, propsCtrl.campfirePos.y, propsCtrl.campfirePos.z, true);
  }
  if (shotMode !== 'vehicle') vfx.update(dt);

  // 让太阳阴影相机跟随玩家，保证远处与脚下都锐利
  sunLight.position.set(active.x + sunDir.x, sunDir.y, active.z + sunDir.z);
  sunLight.target.position.set(active.x, 12, active.z);
  sunLight.target.updateMatrixWorld();

  const speedRatio = Math.min(1, Math.abs(vehicle.state.speed) / 36);
  cameraCtrl.update(dt, active, character.state.mounted, vehicle.state.boosting, speedRatio);

  const snapshot = tasks.getHudSnapshot(active.x, active.z);
  const mapState = {
    playerX: active.x,
    playerZ: active.z,
    playerYaw: active.yaw,
    vehicleX: vehicle.state.x,
    vehicleZ: vehicle.state.z,
    beacons: snapshot.beacons,
    shards: propsCtrl.shards,
    objective: snapshot.objective,
  };
  mapRenderer.renderMinimap(mapState, simTime);
  if (mapOpen) {
    mapRenderer.renderFullMap(mapState, simTime);
  }
  hud.update(snapshot, character.state, vehicle.state, cameraCtrl.yaw);

  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}

// 供实机自动化测试验证状态与坐标（不改变游玩逻辑）
window.__SUNSPIRE__ = {
  getState() {
    const active = getActivePosition();
    const snap = tasks.getHudSnapshot(active.x, active.z);
    return {
      x: Math.round(active.x * 10) / 10,
      y: Math.round(active.y * 10) / 10,
      z: Math.round(active.z * 10) / 10,
      mounted: character.state.mounted,
      mapOpen,
      litCount: snap.litCount,
      totalBeacons: snap.totalBeacons,
      shardsCollected: snap.shardsCollected,
      landmarks: LANDMARKS.length,
    };
  },
  teleportNearBeacon(id) {
    const b = landmarksCtrl.beacons.get(id);
    if (!b) return false;
    character.state.mounted = false;
    vehicle.state.occupied = false;
    character.setPose(b.x - 4, b.z + 4, 0.8);
    cameraCtrl.clearFixedShot();
    cameraCtrl.snapToTarget(character.state, false);
    return true;
  },
  setMapOpen(open) {
    mapOpen = !!open;
    hud.setMapOpen(mapOpen);
  },
};

requestAnimationFrame(tick);
