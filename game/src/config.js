// 全局常量、色彩表、地标坐标与物理参数集中配置
export const WORLD = {
  size: 520,
  half: 260,
  seaLevel: 0,
  segments: 192,
};

export const PALETTE = {
  skyZenith: 0x2e7dd1,
  skyMid: 0x73b8ea,
  skyHorizon: 0xf7dcb2,
  fogColor: 0xcbe3ee,
  sunColor: 0xffe4b3,
  hemiSky: 0x7fc6fb,
  hemiGround: 0x5c8549,
  rimColor: 0x4cc4d4,
  waterDeep: 0x0b5882,
  waterMid: 0x168db0,
  waterShallow: 0x3ecfc7,
  foam: 0xf4fbfc,
  sand: 0xe9cf96,
  grass: 0x5ea34c,
  grassWarm: 0x7eb54e,
  wheat: 0xdcb448,
  pineGround: 0x447546,
  canyonRock: 0xb96a47,
  canyonTop: 0xd48b57,
  alpineRock: 0x7c858f,
  snow: 0xf2f6fa,
  cobble: 0xd9c9a8,
  stone: 0xdfd3bc,
  stoneDark: 0xa6967c,
  timber: 0x73492b,
  roofRed: 0xc85239,
  roofBlue: 0x2f6e99,
  cloak: 0xe44a38,
  tunic: 0x2b8d9a,
  beaconLit: 0x48f2e8,
  beaconGold: 0xffc84a,
  beaconUnlit: 0xff8b3d,
};

// 五座地标及主线信标定义，与 terrain / landmarks / tasks / worldMap 共用同一坐标源
export const LANDMARKS = [
  {
    id: 'millhaven',
    name: 'Millhaven Terrace',
    shortName: 'Millhaven',
    subtitle: 'Windmill Village & Wheat Hills',
    x: -54,
    z: 40,
    minElev: 14,
    radius: 26,
    initialLit: true,
    icon: 'windmill',
    beaconOffset: { x: 10, z: -8 },
    description: 'Golden wheat terraces, timber cottages, and spinning harbor windmills.',
  },
  {
    id: 'tidewatch',
    name: 'Tidewatch Lighthouse',
    shortName: 'Tidewatch',
    subtitle: 'Turquoise Cove Headland',
    x: 112,
    z: 86,
    minElev: 11,
    radius: 18,
    initialLit: true,
    icon: 'lighthouse',
    beaconOffset: { x: -8, z: -6 },
    description: 'A crimson-and-cream coastal beacon guarding the eastern reef bay.',
  },
  {
    id: 'skyarch',
    name: 'Skyarch Bridge',
    shortName: 'Skyarch Bridge',
    subtitle: 'Grand Sandstone Strait Viaduct',
    x: 6,
    z: -10,
    minElev: 20,
    radius: 14,
    isBridge: true,
    initialLit: false,
    icon: 'arch',
    beaconOffset: { x: 0, z: 0 },
    description: 'A soaring arched viaduct uniting the southern archipelago and the alpine north.',
  },
  {
    id: 'sunstone',
    name: 'Sunstone Circle',
    shortName: 'Sunstone Circle',
    subtitle: 'Red-Pine Canyon Mesa',
    x: -116,
    z: -74,
    minElev: 26,
    radius: 22,
    initialLit: false,
    icon: 'ring',
    beaconOffset: { x: 0, z: 0 },
    description: 'Ancient sunlit standing stones crowning the western terracotta canyon.',
  },
  {
    id: 'astral',
    name: 'Astral Observatory',
    shortName: 'Observatory',
    subtitle: 'Snow-Crowned Alpine Peak',
    x: 36,
    z: -138,
    minElev: 56,
    radius: 20,
    initialLit: false,
    icon: 'observatory',
    beaconOffset: { x: -9, z: 10 },
    description: 'The highest brass-domed spire in the Isles, overlooking every horizon.',
  },
];

// 桥面起止与高度，供地形削平、桥体建模与车辆行驶共用
export const BRIDGE_DEF = {
  startX: -18,
  startZ: 28,
  endX: 30,
  endZ: -48,
  deckY: 20.5,
  width: 9.6,
};

// 玩家出生观景点与载具默认停放点（正对风车村、拱桥、灯塔与天文台）
export const SPAWN = {
  playerX: -94,
  playerZ: 88,
  playerYaw: 2.34,
  vehicleX: -88,
  vehicleZ: 86,
  vehicleYaw: 2.25,
};

// 道路主路网节点（Catmull-Rom 样条控制点）
export const ROAD_PATHS = [
  {
    id: 'main_south',
    width: 6.4,
    points: [
      [-104, 98],
      [-92, 86],
      [-74, 62],
      [-54, 40],
      [-34, 34],
      [-18, 28],
    ],
  },
  {
    id: 'bridge_span',
    width: 7.4,
    isBridge: true,
    points: [
      [-18, 28],
      [-6, 9],
      [6, -10],
      [18, -29],
      [30, -48],
    ],
  },
  {
    id: 'main_north',
    width: 6.2,
    points: [
      [30, -48],
      [36, -68],
      [12, -88],
      [4, -110],
      [18, -126],
      [36, -138],
    ],
  },
  {
    id: 'east_coast',
    width: 5.6,
    points: [
      [-18, 28],
      [8, 42],
      [38, 56],
      [68, 70],
      [96, 80],
      [112, 86],
    ],
  },
  {
    id: 'west_canyon',
    width: 5.4,
    points: [
      [-54, 40],
      [-74, 16],
      [-90, -14],
      [-102, -46],
      [-116, -74],
    ],
  },
  {
    id: 'highland_shortcut',
    width: 4.8,
    points: [
      [-116, -74],
      [-82, -86],
      [-46, -90],
      [-12, -92],
      [12, -88],
    ],
  },
];

// 十二颗可收集日耀碎片，沿路网、礁岸、峡谷与桥下分布
export const SHARD_SPOTS = [
  { x: -79, z: 68, yOffset: 1.6, label: 'Overlook Ridge' },
  { x: -41, z: 54, yOffset: 1.6, label: 'Wheat Terrace' },
  { x: 24, z: 48, yOffset: 1.6, label: 'Emerald Cove' },
  { x: 82, z: 74, yOffset: 1.6, label: 'Reef Causeway' },
  { x: 122, z: 64, yOffset: 1.6, label: 'Headland Arch' },
  { x: 6, z: -10, yOffset: 2.2, onBridge: true, label: 'Skyarch Crest' },
  { x: -86, z: -4, yOffset: 1.6, label: 'Pine Crossing' },
  { x: -128, z: -56, yOffset: 1.6, label: 'Canyon Ledge' },
  { x: -66, z: -88, yOffset: 1.6, label: 'Highland Pass' },
  { x: -24, z: -92, yOffset: 1.6, label: 'Windy Saddle' },
  { x: 14, z: -120, yOffset: 1.6, label: 'Snow Switchback' },
  { x: 52, z: -104, yOffset: 1.8, label: 'Glacier Shelf' },
];

export const REGION_ZONES = [
  { id: 'overlook', name: 'Sunbreak Overlook', x: -94, z: 88, radius: 28 },
  { id: 'millhaven', name: 'Millhaven Terrace', x: -54, z: 40, radius: 42 },
  { id: 'tidewatch', name: 'Tidewatch Cove', x: 108, z: 84, radius: 44 },
  { id: 'skyarch', name: 'Skyarch Strait', x: 6, z: -10, radius: 34 },
  { id: 'sunstone', name: 'Sunstone Canyon', x: -114, z: -72, radius: 48 },
  { id: 'astral', name: 'Astral Peak', x: 34, z: -136, radius: 52 },
];

export const PHYSICS = {
  walkSpeed: 10.5,
  sprintSpeed: 16.5,
  jumpSpeed: 10.2,
  gravity: 26,
  playerHeight: 1.8,
  vehicleMaxSpeed: 28,
  vehicleBoostSpeed: 42,
  vehicleAccel: 26,
  vehicleTurnRate: 2.35,
  vehicleHoverHeight: 1.15,
};
