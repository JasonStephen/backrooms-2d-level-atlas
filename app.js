"use strict";

let CHUNK_SIZE = 6;
const CHUNK_INSET = 1;
let CHUNK_ORIGIN_OFFSET = CHUNK_SIZE / 2;
const BIOME_SITE_SPAN = 6;
const BIOME_SITE_JITTER = 2;
const BIOME_TYPES = ["office", "maze", "columns", "dense", "atrium"];
const BIOME_PROBABILITY_WEIGHTS = [0, 5, 10, 20, 30];
const BIOME_SIZE_RATIOS = [0, 0.12, 0.28, 0.5, 0.75, 1];
const COLUMN_SIZE_RATIOS = [0, 0.05, 0.12, 0.28, 0.55, 1];
const DEFAULT_BIOME_PROBABILITY_LEVELS = {
  office: 4,
  maze: 2,
  columns: 1,
  dense: 4,
  atrium: 3,
};
const DEFAULT_BIOME_SIZE_LEVELS = {
  office: 3,
  maze: 3,
  columns: 3,
  dense: 3,
  atrium: 3,
};
const MAZE_CELL_SIZE = 2;
const DENSE_CELL_SIZE = 3;
const MAZE_PASSAGE_WIDTH = 2;
const DENSE_PASSAGE_WIDTH = 3;
const COLUMN_NARROW_CORE_RATIO = 0.25;
const OFFICE_EXTRA_DIVIDER_CHANCE = 0.1;
const MIN_DOOR_WIDTH = 2;
const MAX_DOOR_WIDTH = 3;
const VISION_RADIUS = 8;
const VISION_BASE_RAY_COUNT = 192;
const VISION_VERTEX_RAY_OFFSET = 0.0004;
const VISION_SURFACE_OFFSET = 0.004;
const VISION_EDGE_FADE_DISTANCE = 0.65;
const MAX_EXPLORED_TILES = 30000;
const EXPLORED_FOG_OPACITY = 0.25;
const EXPLORED_FOG_CLEAR_ALPHA = 1 - EXPLORED_FOG_OPACITY;
const INITIAL_ZOOM = 31;
const MIN_ZOOM = INITIAL_ZOOM * 0.67;
const MAX_ZOOM = 82;
const ZOOM_EASING_SPEED = 14;
const PILLAR_HIDE_ZOOM = MIN_ZOOM + 0.01;
const PLAYER_STEP = 0.25;
const PLAYER_RADIUS = 0.18;
const PILLAR_HALF_SIZE = 0.21;
const WALL_HALF_THICKNESS = 0.15;
const PLAYER_MAX_SPEED = 3.4;
const PLAYER_ACCELERATION = 16;
const PLAYER_DECELERATION = 22;
const MAX_COLLISION_STEP = 0.07;
const PLAYER_STAT_MAX = 100;
const ENERGY_EXHAUSTION_RECOVERY_THRESHOLD = 20;
const ENERGY_CHANGE_PER_SECOND = {
  sprint: -10,
  walk: 5,
  crouch: 7.5,
  stationary: 10,
};
const MOVEMENT_PROFILES = {
  crouch: {
    speedMultiplier: 0.5,
    noise: 0.18,
    range: 3.5,
    stepDistance: 0.72,
    tone: 96,
  },
  walk: {
    speedMultiplier: 1,
    noise: 0.48,
    range: 6,
    stepDistance: 0.62,
    tone: 118,
  },
  sprint: {
    speedMultiplier: 1.5,
    noise: 1,
    range: 10,
    stepDistance: 0.48,
    tone: 152,
  },
};
const SOUND_RAY_COUNT = 48;
const SOUND_RAY_STEP = 0.14;
const SOUND_WALL_TRANSMISSION = 0.25;
const SOUND_REFLECTION_MULTIPLIER = 0.18;
const SOUND_DISTANCE_DECAY = 0.11;
const SOUND_MIN_ENERGY = 0.035;
const SOUND_MAX_BOUNCES = 1;
const SOUND_MAX_SEGMENTS = SOUND_RAY_COUNT * (SOUND_MAX_BOUNCES + 2);
const SOUND_EVENT_LIFETIME = 1250;
const SOUND_MAX_EVENTS = 12;
const SOUND_CUE_MIN_ENERGY = 0.04;
const SOUND_CUE_DIRECTION_KEYS = [
  "soundDirectionEast",
  "soundDirectionSoutheast",
  "soundDirectionSouth",
  "soundDirectionSouthwest",
  "soundDirectionWest",
  "soundDirectionNorthwest",
  "soundDirectionNorth",
  "soundDirectionNortheast",
];
const NOISE_HIGHLIGHT_MIN_SPEED = 0.025;
const NOISE_RETRACTION_DURATION = 280;
const MAX_CACHED_CHUNKS = 360;
const MAX_CACHED_REGIONS = 96;
const MAX_CACHED_MAZES = 32;
const MAX_CACHED_DENSE_PLANS = 32;
const MAX_CACHED_STATIC_LAYERS = 72;
const MAX_CACHED_STATIC_LAYER_PIXELS = 12_000_000;
const ENTITY_RADIUS = 0.2;
const ENTITY_VISION_RADIUS = 4.5;
const ENTITY_VISION_HALF_ANGLE = Math.PI / 6;
const ENTITY_VISION_RAY_COUNT = 33;
const RED_ENTITY_HEARING_MULTIPLIER = 0.72;
const PURPLE_ENTITY_HEARING_MULTIPLIER = 1.45;
const ENTITY_DIRECT_CHASE_HEARING_THRESHOLD = 0.12;
const ENTITY_PERCEPTION_INTERVAL = 110;
const ENTITY_PATH_INTERVAL = 260;
const ENTITY_MAX_PATH_DISTANCE = 18;
const ENTITY_MAX_PATH_EXPANSIONS = 700;
const ENTITY_PURSUIT_MAX_PATH_DISTANCE = 36;
const ENTITY_PURSUIT_MAX_PATH_EXPANSIONS = 1800;
const ENTITY_CAPTURE_DISTANCE = 0.42;
const PLAYER_INVULNERABILITY_DURATION = 1000;
const ENTITY_CHASE_MEMORY = 1300;
const ENTITY_SEARCH_DURATION = 8000;
const ENTITY_SPEEDS = {
  roam: 1.45,
  investigate: 1.9,
  search: 1.65,
  chase: 3.9,
};
const PURPLE_ENTITY_SPEED = 2.4;
const ENEMY_SPAWN_ATTEMPTS = {
  none: 0,
  few: 1,
  medium: 1,
  many: 2,
};
const ENEMY_MIN_SPAWN_CHUNK_DISTANCE = {
  none: Infinity,
  few: 5,
  medium: 5,
  many: 4,
};
const EASY_DIFFICULTY_CHASE_SPEED_MULTIPLIER = 0.67;
const ENTITY_SPAWN_CHUNK_RADIUS = 1;
const ENTITY_SAFE_CHUNK_RADIUS = 0;
const MAX_ACTIVE_ENTITIES = 24;
const PURPLE_ENTITY_SPAWN_CHANCE = 0.35;
const ENEMY_COMBAT_CONFIG = {
  red: {
    damage: 25,
    rangeSanityDrain: 0.2,
    chaseSanityDrain: 2,
    sanityRadius: 6,
  },
  purple: {
    damage: 50,
    rangeSanityDrain: 0.2,
    chaseSanityDrain: 1,
    sanityRadius: 6,
  },
};
const DAMAGE_MULTIPLIER_BY_DIFFICULTY = {
  none: 1,
  few: 1,
  medium: 1.25,
  many: 1.5,
};
const SANITY_MULTIPLIER_BY_DIFFICULTY = {
  none: 1,
  few: 1,
  medium: 1.25,
  many: 1.5,
};
const PLAYER_SPAWN_LIMIT = 100;
const PLAYER_SPAWN_ATTEMPTS = 320;
const EXIT_MIN_ORIGIN_DISTANCE = 200;
const EXIT_GRID_SPACING = 70;
const EXIT_GRID_JITTER = 10;
const EXIT_CANDIDATE_ATTEMPTS = 96;
const MAX_CACHED_EXITS = 256;
const EXIT_NEAREST_SEARCH_CELL_RADIUS = 5;
const EXIT_DENSITY_MULTIPLIER = {
  none: 3,
  few: 2,
  medium: 1,
  many: 1,
};
const EXIT_LAYER_OFFSETS = [
  { x: 0, y: 0 },
  { x: 24, y: 24 },
  { x: -24, y: 24 },
];
const INVENTORY_CAPACITY = 4;
const ITEM_PICKUP_RADIUS = 0.75;
const ITEM_POINTER_HIT_RADIUS = 0.34;
const ITEM_GROUND_CLEARANCE_RADIUS = 0.18;
const ITEM_DROP_MIN_SEPARATION = 0.38;
const ITEM_DROP_SEARCH_RADIUS = 4;
const MAX_CACHED_ITEM_CHUNKS = 256;
const INTERACTION_TOAST_DURATION = 1800;
const ITEM_CONFIGS = [
  {
    id: "almondWater",
    nameKey: "itemAlmondWater",
    targetStat: "sanity",
    restoreAmount: 25,
    color: "#3188ff",
    glowColor: null,
    size: 0.34,
    stackLimit: 1,
    spawnChanceByDifficulty: {
      none: 0.004,
      few: 0.004,
      medium: 0.002,
      many: 0.002,
    },
  },
  {
    id: "superAlmondWater",
    nameKey: "itemSuperAlmondWater",
    targetStat: "sanity",
    restoreAmount: 50,
    color: "#3188ff",
    glowColor: "#ffd75a",
    size: 0.38,
    stackLimit: 1,
    spawnChanceByDifficulty: {
      none: 0.0008,
      few: 0.0008,
      medium: 0.0004,
      many: 0.0004,
    },
  },
  {
    id: "royalRation",
    nameKey: "itemRoyalRation",
    targetStat: "energy",
    restoreAmount: 50,
    color: "#f28b32",
    glowColor: null,
    size: 0.36,
    stackLimit: 1,
    spawnChanceByDifficulty: {
      none: 0.003,
      few: 0.003,
      medium: 0.0015,
      many: 0.0015,
    },
  },
  {
    id: "medkit",
    nameKey: "itemMedkit",
    targetStat: "health",
    restoreAmount: 25,
    color: "#ff69ad",
    glowColor: null,
    size: 0.36,
    stackLimit: 1,
    spawnChanceByDifficulty: {
      none: 0.003,
      few: 0.003,
      medium: 0.0015,
      many: 0.0015,
    },
  },
  {
    id: "largeMedkit",
    nameKey: "itemLargeMedkit",
    targetStat: "health",
    restoreAmount: 50,
    color: "#ff69ad",
    glowColor: "#ffd75a",
    size: 0.4,
    stackLimit: 1,
    spawnChanceByDifficulty: {
      none: 0.0006,
      few: 0.0006,
      medium: 0.0003,
      many: 0.0003,
    },
  },
];
const ITEM_CONFIG_BY_ID = Object.fromEntries(
  ITEM_CONFIGS.map((config) => [config.id, config]),
);

const ZONE_LABELS = {
  office: { en: "OFFICE GRID", zh: "办公室网格" },
  maze: { en: "MAZE BLOCK", zh: "迷宫区" },
  columns: { en: "COLUMN HALL", zh: "柱厅" },
  dense: { en: "DENSE PARTITIONS", zh: "密集隔断区" },
  atrium: { en: "OPEN HALL", zh: "大开间" },
};

const I18N = {
  en: {
    eyebrow: "INFINITE SPACE STUDY",
    language: "Language",
    settings: "SETTINGS",
    apply: "APPLY",
    random: "RANDOM",
    focus: "FOCUS",
    perspective: "X-RAY",
    telemetry: "MAP TELEMETRY",
    seed: "SEED",
    position: "POSITION",
    chunk: "CHUNK",
    playerZone: "PLAYER ZONE",
    hoverZone: "HOVER ZONE",
    zoom: "ZOOM",
    viewport: "VIEWPORT",
    diagnostics: "ADVANCED DIAGNOSTICS",
    configuration: "CONFIGURATION",
    biomeCoordinates: "BIOME COORDINATES",
    wallColumnStats: "WALL / COLUMN STATS",
    performance: "PERFORMANCE",
    cache: "CACHE",
    cellBlock: "CELL BLOCK",
    renderRate: "RENDER RATE",
    movement: "MOVEMENT",
    noise: "NOISE",
    crouch: "CROUCH",
    walk: "WALK",
    sprint: "SPRINT",
    sound: "SOUND",
    soundOn: "ON",
    soundOff: "OFF",
    soundVolume: "SOUND VOLUME",
    soundCue: "SOUND CUES",
    soundCueDetected: "SOUND DETECTED",
    soundDirectionEast: "EAST",
    soundDirectionSoutheast: "SOUTHEAST",
    soundDirectionSouth: "SOUTH",
    soundDirectionSouthwest: "SOUTHWEST",
    soundDirectionWest: "WEST",
    soundDirectionNorthwest: "NORTHWEST",
    soundDirectionNorth: "NORTH",
    soundDirectionNortheast: "NORTHEAST",
    enemyDensity: "GAME DIFFICULTY",
    enemyNone: "PEACEFUL",
    enemyFew: "EASY",
    enemyMedium: "NORMAL",
    enemyMany: "HARD",
    failureKicker: "CONNECTION LOST",
    failureTitle: "YOU FAILED",
    failureMessage: "The entity found you.",
    failureHealthMessage: "Your injuries were fatal.",
    failureSanityMessage: "Your sanity has collapsed.",
    restart: "RESTART",
    exitPrompt: "PRESS F TO ESCAPE",
    pickupPrompt: "PRESS F TO PICK UP",
    health: "HEALTH",
    sanity: "SANITY",
    energy: "ENERGY",
    healthLabel: "HEALTH",
    sanityLabel: "SANITY",
    energyLabel: "ENERGY",
    inventory: "INVENTORY",
    inventoryTitle: "INVENTORY",
    inventoryCapacity: "4 SLOTS",
    inventoryHint: "E TO CLOSE · RIGHT-CLICK AN ITEM",
    inventoryHotbar: "QUICK BAR",
    inventoryEmptySlot: "EMPTY",
    inventoryUse: "USE",
    inventoryDrop: "DROP",
    useItem: "USE",
    dropItem: "DROP",
    inventoryClose: "CLOSE",
    playerVitals: "PLAYER VITALS",
    inventoryFull: "INVENTORY FULL",
    itemPickedUp: "PICKED UP",
    itemUsed: "USED",
    itemDropped: "DROPPED",
    itemDropFailed: "NO CLEAR SPACE TO DROP THIS ITEM",
    itemStatFull: "THAT STAT IS ALREADY FULL",
    itemAlmondWater: "ALMOND WATER",
    itemSuperAlmondWater: "SUPER ALMOND WATER",
    itemRoyalRation: "ROYAL RATION",
    itemMedkit: "MEDKIT",
    itemLargeMedkit: "LARGE MEDKIT",
    nearestExit: "NEAREST EXIT",
    exitGuidance: "EXIT GUIDANCE",
    successKicker: "EXIT REACHED",
    successTitle: "YOU ESCAPED",
    successMessage: "You found a way out of Level 0.",
    noiseTiles: "tiles",
    wallHits: "wall hits",
    echoes: "echoes",
    webSync: "WEB SYNC",
    custom: "CUSTOM",
    customFrameRate: "CUSTOM FPS",
    widePreset: "WIDE / 12 x 12",
    narrowPreset: "NARROW / 6 x 6",
    biomeProbabilities: "BIOME PROBABILITIES",
    biomeScales: "BIOME SCALES",
    officeBiome: "OFFICE GRID",
    mazeBiome: "MAZE BLOCK",
    columnsBiome: "COLUMN HALL",
    denseBiome: "DENSE PARTITIONS",
    atriumBiome: "OPEN HALL",
    probabilityNone: "NONE",
    probabilityLow: "LOW",
    probabilityMedium: "MEDIUM",
    probabilityHigh: "HIGH",
    probabilityVeryHigh: "VERY HIGH",
    sizeTiny: "TINY",
    sizeSmall: "SMALL",
    sizeMedium: "MEDIUM",
    sizeLarge: "LARGE",
    sizeHuge: "HUGE",
    updateWorld: "UPDATE WORLD",
    topology: "SHARED EDGE TOPOLOGY",
    walls: "WALLS",
    columns: "COLUMNS",
    tiles: "tiles",
  },
  zh: {
    eyebrow: "无限空间研究",
    language: "语言",
    settings: "设置",
    apply: "应用",
    random: "随机",
    focus: "定位",
    perspective: "透视",
    telemetry: "地图遥测",
    seed: "种子",
    position: "位置",
    chunk: "区块",
    playerZone: "角色群系",
    hoverZone: "悬停群系",
    zoom: "缩放",
    viewport: "视野",
    diagnostics: "高级诊断",
    configuration: "配置",
    biomeCoordinates: "群系坐标",
    wallColumnStats: "墙体 / 柱子统计",
    performance: "性能",
    cache: "缓存",
    cellBlock: "单元区块",
    renderRate: "渲染帧率",
    movement: "移动状态",
    noise: "噪音",
    crouch: "潜行",
    walk: "步行",
    sprint: "奔跑",
    sound: "声音",
    soundOn: "开启",
    soundOff: "关闭",
    soundVolume: "音量",
    soundCue: "声音提示",
    soundCueDetected: "听到声音",
    soundDirectionEast: "东",
    soundDirectionSoutheast: "东南",
    soundDirectionSouth: "南",
    soundDirectionSouthwest: "西南",
    soundDirectionWest: "西",
    soundDirectionNorthwest: "西北",
    soundDirectionNorth: "北",
    soundDirectionNortheast: "东北",
    enemyDensity: "游戏难度",
    enemyNone: "和平",
    enemyFew: "简单",
    enemyMedium: "普通",
    enemyMany: "困难",
    failureKicker: "连接已中断",
    failureTitle: "你已失败",
    failureMessage: "实体已经找到你了。",
    failureHealthMessage: "你因伤势过重而死亡。",
    failureSanityMessage: "你的理智已经崩溃。",
    restart: "重新开始",
    exitPrompt: "按 F 键逃离",
    pickupPrompt: "按 F 键拾取",
    health: "生命",
    sanity: "理智",
    energy: "能量",
    healthLabel: "生命",
    sanityLabel: "理智",
    energyLabel: "能量",
    inventory: "背包",
    inventoryTitle: "背包",
    inventoryCapacity: "4 格",
    inventoryHint: "按 E 关闭 · 右键点击物品",
    inventoryHotbar: "快捷物品栏",
    inventoryEmptySlot: "空",
    inventoryUse: "使用",
    inventoryDrop: "丢弃",
    useItem: "使用",
    dropItem: "丢弃",
    inventoryClose: "关闭",
    playerVitals: "玩家状态",
    inventoryFull: "背包已满",
    itemPickedUp: "已拾取",
    itemUsed: "已使用",
    itemDropped: "已丢弃",
    itemDropFailed: "附近没有可丢弃物品的位置",
    itemStatFull: "对应属性已经满了",
    itemAlmondWater: "杏仁水",
    itemSuperAlmondWater: "超级杏仁水",
    itemRoyalRation: "皇家口粮",
    itemMedkit: "医疗箱",
    itemLargeMedkit: "大医疗箱",
    nearestExit: "最近出口",
    exitGuidance: "出口指引",
    successKicker: "已抵达出口",
    successTitle: "你已逃离",
    successMessage: "你找到了离开 Level 0 的路。",
    noiseTiles: "格",
    wallHits: "次墙体",
    echoes: "次反射",
    webSync: "网页同步",
    custom: "自定义",
    customFrameRate: "自定义帧率",
    widePreset: "宽裕 / 12 x 12",
    narrowPreset: "狭窄 / 6 x 6",
    biomeProbabilities: "群系概率",
    biomeScales: "群系规模",
    officeBiome: "办公室网格",
    mazeBiome: "迷宫区",
    columnsBiome: "柱厅",
    denseBiome: "密集隔断区",
    atriumBiome: "大开间",
    probabilityNone: "无",
    probabilityLow: "低",
    probabilityMedium: "中",
    probabilityHigh: "高",
    probabilityVeryHigh: "很高",
    sizeTiny: "极小",
    sizeSmall: "小",
    sizeMedium: "中",
    sizeLarge: "大",
    sizeHuge: "极大",
    updateWorld: "更新世界",
    topology: "共享边拓扑",
    walls: "面墙",
    columns: "根柱",
    tiles: "格",
  },
};

const FLOOR_PALETTES = {
  office: ["#b19b30", "#bba536", "#a8912c", "#c3ad3d", "#a18e2c"],
  maze: ["#9c8b2a", "#aa9631", "#b39e34", "#968629", "#bba43d"],
  columns: ["#9a9835", "#a6a73a", "#b0af43", "#929332", "#b9b148"],
  dense: ["#b39b2d", "#bd9f31", "#a88f29", "#c5a83a", "#aa922a"],
  atrium: ["#c4ad3d", "#bba137", "#cfb948", "#af982f", "#c0a738"],
};

const canvas = document.querySelector("#mapCanvas");
const context = canvas.getContext("2d");
const fogCanvas = document.querySelector("#fogCanvas");
const fogContext = fogCanvas.getContext("2d");
const noiseCanvas = document.querySelector("#noiseCanvas");
const noiseContext = noiseCanvas.getContext("2d");
const mapRegion = document.querySelector(".map-region");
const seedForm = document.querySelector("#seedForm");
const seedInput = document.querySelector("#seedInput");
const randomSeedButton = document.querySelector("#randomSeedButton");
const followButton = document.querySelector("#followButton");
const settingsButton = document.querySelector("#settingsButton");
const settingsPanel = document.querySelector("#settingsPanel");
const settingsCloseButton = document.querySelector("#settingsCloseButton");
settingsPanel.hidden = true;
const coordinateReadout = document.querySelector("#coordinateReadout");
const nearbyReadout = document.querySelector("#nearbyReadout");
const seedReadout = document.querySelector("#seedReadout");
const positionReadout = document.querySelector("#positionReadout");
const chunkReadout = document.querySelector("#chunkReadout");
const zoneReadout = document.querySelector("#zoneReadout");
const hoverZoneReadout = document.querySelector("#hoverZoneReadout");
const zoomReadout = document.querySelector("#zoomReadout");
const viewportReadout = document.querySelector("#viewportReadout");
const nearestExitReadout = document.querySelector("#nearestExitReadout");
const regionReadout = document.querySelector("#regionReadout");
const wallStatsReadout = document.querySelector("#wallStatsReadout");
const performanceReadout = document.querySelector("#performanceReadout");
const renderRateReadout = document.querySelector("#renderRateReadout");
const hoverReadout = document.querySelector("#hoverReadout");
const hoverZoneLabel = document.querySelector("#hoverZoneLabel");
const hoverCoordinateLabel = document.querySelector("#hoverCoordinateLabel");
const perspectiveToggle = document.querySelector("#perspectiveToggle");
const moveButtons = document.querySelectorAll("[data-move]");
const sidebarTabs = document.querySelectorAll("[data-sidebar-tab]");
const sidebarPanels = document.querySelectorAll("[data-sidebar-panel]");
const worldSettingsForm = document.querySelector("#worldSettingsForm");
const renderRateSelect = document.querySelector("#renderRateSelect");
const customFrameRateField = document.querySelector("#customFrameRateField");
const customFrameRateInput = document.querySelector("#customFrameRateInput");
const audioToggle = document.querySelector("#audioToggle");
const audioToggleReadout = document.querySelector("#audioToggleValue");
const audioVolumeInput = document.querySelector("#audioVolumeInput");
const audioVolumeReadout = document.querySelector("#audioVolumeValue");
const soundCueToggle = document.querySelector("#soundCueToggle");
const soundCueToggleReadout = document.querySelector("#soundCueToggleValue");
const soundCueIndicator = document.querySelector("#soundCueIndicator");
const soundCueSymbol = document.querySelector(".sound-cue-symbol");
const soundCueDirection = document.querySelector("#soundCueDirection");
const enemyDensitySelect = document.querySelector("#enemyDensitySelect");
const exitGuidanceToggle = document.querySelector("#exitGuidanceToggle");
const exitGuidanceReadout = document.querySelector("#exitGuidanceValue");
const failureOverlay = document.querySelector("#failureOverlay");
const failureMessageElement = document.querySelector("#failureMessage");
const failureRestartButton = document.querySelector("#failureRestartButton");
const successOverlay = document.querySelector("#successOverlay");
const successRestartButton = document.querySelector("#successRestartButton");
const chunkSizeSelect = document.querySelector("#chunkSizeSelect");
const biomeProbabilityInputs = Object.fromEntries(
  BIOME_TYPES.map((type) => [
    type,
    document.querySelector(`#${type}Probability`),
  ]),
);
const biomeSizeInputs = Object.fromEntries(
  BIOME_TYPES.map((type) => [type, document.querySelector(`#${type}Size`)]),
);
const biomeProbabilityReadouts = Object.fromEntries(
  BIOME_TYPES.map((type) => [
    type,
    document.querySelector(`#${type}ProbabilityValue`),
  ]),
);
const biomeSizeReadouts = Object.fromEntries(
  BIOME_TYPES.map((type) => [
    type,
    document.querySelector(`#${type}SizeValue`),
  ]),
);
const languageSelect = document.querySelector("#languageSelect");
const movementReadout = document.querySelector("#movementReadout");
const noiseReadout = document.querySelector("#noiseReadout");
const vitalHudElements = {
  health: {
    value: document.querySelector("#healthValue"),
    bar: document.querySelector("#healthBar"),
  },
  sanity: {
    value: document.querySelector("#sanityValue"),
    bar: document.querySelector("#sanityBar"),
  },
  energy: {
    value: document.querySelector("#energyValue"),
    bar: document.querySelector("#energyBar"),
  },
};
const inventoryPanel = document.querySelector("#inventoryPanel");
const inventoryCloseButton = document.querySelector("#inventoryCloseButton");
const inventorySlots = document.querySelector("#inventorySlots");
const inventorySlotElements = document.querySelectorAll("[data-inventory-slot]");
const inventoryHotbar = document.querySelector("#inventoryHotbar");
const hotbarSlotElements = document.querySelectorAll("[data-hotbar-slot]");
const inventoryContextMenu = document.querySelector("#inventoryContextMenu");
const inventoryUseButton = document.querySelector("#inventoryUseButton");
const inventoryDropButton = document.querySelector("#inventoryDropButton");
const interactionToast = document.querySelector("#interactionToast");

const state = {
  seed: makeRandomSeed(),
  seedHash: 0,
  playerX: 0.5,
  playerY: 0.5,
  cameraX: 0.5,
  cameraY: 0.5,
  zoom: INITIAL_ZOOM,
  width: 0,
  height: 0,
  dpr: 1,
  dragging: false,
  dragPointerId: null,
  dragStartX: 0,
  dragStartY: 0,
  dragCameraX: 0,
  dragCameraY: 0,
  zoomTarget: INITIAL_ZOOM,
  zoomAnimationFrame: 0,
  zoomAnimationLastTimestamp: 0,
  zoomAnimationToken: 0,
  hover: null,
  renderQueued: false,
  renderFrameRate: 0,
  lastRenderTimestamp: 0,
  renderActualFps: 0,
  movingDirections: new Set(),
  movementFrame: 0,
  movementLastTimestamp: 0,
  playerVelocityX: 0,
  playerVelocityY: 0,
  crouching: false,
  sprinting: false,
  health: PLAYER_STAT_MAX,
  sanity: PLAYER_STAT_MAX,
  energy: PLAYER_STAT_MAX,
  playerDead: false,
  deathCause: null,
  energyExhausted: false,
  playerInvulnerableUntil: 0,
  playerMovementDistance: 0,
  playerMovementMode: "walk",
  movementNoiseDistance: 0,
  noiseLastEvent: null,
  noiseEvents: [],
  noiseSequence: 0,
  noiseField: null,
  noiseFieldSignature: "",
  noiseDisplayField: null,
  noiseDisplayOriginX: 0.5,
  noiseDisplayOriginY: 0.5,
  noiseRetractionStartedAt: null,
  noiseRetractionFrame: 0,
  audioEnabled: audioToggle.checked,
  audioVolume: clamp(Number(audioVolumeInput.value) || 0, 0, 100) / 100,
  soundCueEnabled: soundCueToggle.checked,
  audioContext: null,
  perspectiveMode: false,
  visibleTiles: new Set(),
  visibilityRays: [],
  exploredTiles: new Map(),
  visibilitySignature: "",
  language: languageSelect.value,
  chunkCache: new Map(),
  regionCache: new Map(),
  mazeCache: new Map(),
  denseCache: new Map(),
  staticChunkLayerCache: new Map(),
  staticChunkLayerPixels: 0,
  biomeProbabilityLevels: { ...DEFAULT_BIOME_PROBABILITY_LEVELS },
  biomeSizeLevels: { ...DEFAULT_BIOME_SIZE_LEVELS },
  biomeWeights: normalizeBiomeWeights(DEFAULT_BIOME_PROBABILITY_LEVELS),
  renderWallCount: 0,
  renderFreePillarCount: 0,
  renderTileWidth: 0,
  renderTileHeight: 0,
  renderDurationMs: 0,
  enemyDensity: enemyDensitySelect.value,
  entities: [],
  entityFrame: 0,
  entityLastTimestamp: 0,
  entitySpawnSequence: 0,
  activeEntityChunks: new Map(),
  playerEscaped: false,
  exitGuidance: exitGuidanceToggle.checked,
  sessionNonce: "",
  exitCache: new Map(),
  itemChunkCache: new Map(),
  collectedItemIds: new Set(),
  droppedItems: new Map(),
  droppedItemSequence: 0,
  inventory: Array(INVENTORY_CAPACITY).fill(null),
  inventoryOpen: false,
  inventoryContextSlot: null,
  selectedInventorySlot: 0,
  hoveredGroundItem: null,
  pointerScreenX: 0,
  pointerScreenY: 0,
  pointerInsideCanvas: false,
  interactionToastKey: null,
  interactionToastItemId: null,
  interactionToastUntil: 0,
  interactionToastTimer: 0,
};

seedInput.value = state.seed;

function hashText(value) {
  let hash = 0x811c9dc5;

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }

  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x7feb352d);
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 0x846ca68b);
  hash ^= hash >>> 16;
  return hash >>> 0;
}

function mulberry32(seed) {
  let value = seed >>> 0;

  return function random() {
    value += 0x6d2b79f5;
    let result = value;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

function floorDivide(value, divisor) {
  return Math.floor(value / divisor);
}

function setChunkSize(nextSize) {
  CHUNK_SIZE = nextSize;
  CHUNK_ORIGIN_OFFSET = CHUNK_SIZE / 2;
  clearStaticChunkLayerCache();
}

function worldToChunk(value) {
  return floorDivide(value + CHUNK_ORIGIN_OFFSET, CHUNK_SIZE);
}

function chunkToWorldOrigin(chunk) {
  return chunk * CHUNK_SIZE - CHUNK_ORIGIN_OFFSET;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function getBiomeLevel(value, min, max) {
  return clamp(Math.round(Number(value) || 0), min, max);
}

function normalizeBiomeWeights(levels) {
  const rawWeights = Object.fromEntries(
    BIOME_TYPES.map((type) => [
      type,
      BIOME_PROBABILITY_WEIGHTS[
        getBiomeLevel(levels[type], 0, BIOME_PROBABILITY_WEIGHTS.length - 1)
      ],
    ]),
  );
  const total = BIOME_TYPES.reduce(
    (sum, type) => sum + rawWeights[type],
    0,
  );

  if (total <= 0) {
    return null;
  }

  return Object.fromEntries(
    BIOME_TYPES.map((type) => [type, (rawWeights[type] / total) * 100]),
  );
}

function getBiomeSizeRatio(type) {
  const level = getBiomeLevel(
    state.biomeSizeLevels[type],
    1,
    BIOME_SIZE_RATIOS.length - 1,
  );
  const ratios = type === "columns" ? COLUMN_SIZE_RATIOS : BIOME_SIZE_RATIOS;
  return ratios[level];
}

function rangeRandom(random, min, max) {
  return Math.floor(random() * (max - min + 1)) + min;
}

function cacheKey(chunkX, chunkY) {
  return `${chunkX},${chunkY}`;
}

function positiveModulo(value, modulus) {
  return ((value % modulus) + modulus) % modulus;
}

function edgeKey(x, y) {
  return `${x},${y}`;
}

function regionCacheKey(regionX, regionY) {
  return `region:${regionX},${regionY}`;
}

function createBiomeAnchor(regionX, regionY) {
  const random = mulberry32(
    hashText(`${state.seedHash}|biome-anchor|${regionX}|${regionY}`),
  );

  return {
    regionX,
    regionY,
    x:
      regionX * BIOME_SITE_SPAN +
      rangeRandom(random, -BIOME_SITE_JITTER, BIOME_SITE_JITTER),
    y:
      regionY * BIOME_SITE_SPAN +
      rangeRandom(random, -BIOME_SITE_JITTER, BIOME_SITE_JITTER),
  };
}

function getRegionCoordinates(chunkX, chunkY) {
  const gridX = floorDivide(chunkX, BIOME_SITE_SPAN);
  const gridY = floorDivide(chunkY, BIOME_SITE_SPAN);
  let nearest = null;

  for (let offsetY = -2; offsetY <= 2; offsetY += 1) {
    for (let offsetX = -2; offsetX <= 2; offsetX += 1) {
      const anchor = createBiomeAnchor(gridX + offsetX, gridY + offsetY);
      const distanceX = chunkX + 0.5 - anchor.x;
      const distanceY = chunkY + 0.5 - anchor.y;
      const distance = distanceX * distanceX + distanceY * distanceY;

      if (
        nearest === null ||
        distance < nearest.distance ||
        (distance === nearest.distance &&
          `${anchor.regionX},${anchor.regionY}` <
            `${nearest.regionX},${nearest.regionY}`)
      ) {
        nearest = { ...anchor, distance };
      }
    }
  }

  return { x: nearest.regionX, y: nearest.regionY };
}

function createRegionProfile(regionX, regionY) {
  const random = mulberry32(
    hashText(`${state.seedHash}|region|${regionX}|${regionY}`),
  );
  const weights = state.biomeWeights;
  const type = chooseBiomeType(random, weights);
  const fallbackType = chooseBiomeType(random, weights, type);

  return {
    regionX,
    regionY,
    anchor: createBiomeAnchor(regionX, regionY),
    baseType: type,
    type,
    fallbackType,
    carpetTone: rangeRandom(random, 0, 4),
    columnPhaseX: 1,
    columnPhaseY: 1,
  };
}

function chooseBiomeType(random, weights, excludedType = null) {
  const availableTypes = BIOME_TYPES.filter(
    (type) => type !== excludedType && weights[type] > 0,
  );
  const total = availableTypes.reduce((sum, type) => sum + weights[type], 0);

  if (total <= 0) {
    return excludedType === "atrium" ? "office" : "atrium";
  }

  let roll = random() * total;
  for (const type of availableTypes) {
    roll -= weights[type];
    if (roll < 0) {
      return type;
    }
  }

  return availableTypes[availableTypes.length - 1];
}

function getRegionProfile(regionX, regionY) {
  const key = regionCacheKey(regionX, regionY);
  const cached = state.regionCache.get(key);

  if (cached) {
    state.regionCache.delete(key);
    state.regionCache.set(key, cached);
    return cached;
  }

  const profile = createRegionProfile(regionX, regionY);
  state.regionCache.set(key, profile);

  if (state.regionCache.size > MAX_CACHED_REGIONS) {
    state.regionCache.delete(state.regionCache.keys().next().value);
  }

  return profile;
}

function isReducedBiomeChunk(profile, chunkX, chunkY, areaRatio) {
  if (areaRatio >= 1) {
    return true;
  }

  const distanceX = chunkX + 0.5 - profile.anchor.x;
  const distanceY = chunkY + 0.5 - profile.anchor.y;
  const distance = Math.hypot(distanceX, distanceY);
  const boundaryNoise =
    ((hashText(
      `${state.seedHash}|biome-shape|${profile.regionX}|${profile.regionY}|${chunkX}|${chunkY}`,
    ) % 1000) /
      1000 -
      0.5) *
    0.85;
  const radius =
    (BIOME_SITE_SPAN / 2) * Math.sqrt(Math.max(0.05, areaRatio));

  return distance <= Math.max(0.75, radius + boundaryNoise);
}

function getProfileForBiomeType(profile, type, chunkX, chunkY) {
  if (type !== "columns") {
    return type === profile.type ? profile : { ...profile, type };
  }

  const narrowCore = isReducedBiomeChunk(
    profile,
    chunkX,
    chunkY,
    COLUMN_NARROW_CORE_RATIO,
  );

  return {
    ...profile,
    type: "columns",
    columnSpacing: narrowCore ? 1 : 2,
    columnVariant: narrowCore ? "narrow" : "wide",
  };
}

function getRegionProfileForChunk(chunkX, chunkY) {
  const region = getRegionCoordinates(chunkX, chunkY);
  const profile = getRegionProfile(region.x, region.y);
  const type = isReducedBiomeChunk(
    profile,
    chunkX,
    chunkY,
    getBiomeSizeRatio(profile.baseType),
  )
    ? profile.baseType
    : profile.fallbackType;

  return getProfileForBiomeType(profile, type, chunkX, chunkY);
}

function formatSignedCoordinate(value) {
  return `${value >= 0 ? "+" : ""}${value}`;
}

function t(key) {
  return I18N[state.language][key] ?? I18N.en[key] ?? key;
}

function syncVitalsHud() {
  for (const stat of ["health", "sanity", "energy"]) {
    const elements = vitalHudElements[stat];
    if (!elements?.value || !elements?.bar) {
      continue;
    }

    const value = clamp(Number(state[stat]) || 0, 0, PLAYER_STAT_MAX);
    const ariaValue = Math.round(value * 10) / 10;
    elements.value.textContent = `${Math.round(value)} / ${PLAYER_STAT_MAX}`;
    elements.bar.style.width = `${(value / PLAYER_STAT_MAX) * 100}%`;
    elements.bar.setAttribute("aria-valuenow", String(ariaValue));
    elements.bar.parentElement?.setAttribute("aria-valuenow", String(ariaValue));
  }
}

function syncFailureMessage() {
  if (!failureMessageElement) {
    return;
  }

  const messageKey = state.playerDead
    ? state.deathCause === "sanity"
      ? "failureSanityMessage"
      : "failureHealthMessage"
    : "failureMessage";
  failureMessageElement.textContent = t(messageKey);
}

function limitPlayerVelocityToWalkSpeed() {
  const speed = Math.hypot(state.playerVelocityX, state.playerVelocityY);
  if (speed <= PLAYER_MAX_SPEED) {
    return;
  }

  const scale = PLAYER_MAX_SPEED / speed;
  state.playerVelocityX *= scale;
  state.playerVelocityY *= scale;
}

function setEnergyExhausted(exhausted) {
  state.energyExhausted = Boolean(exhausted);
  if (state.energyExhausted) {
    limitPlayerVelocityToWalkSpeed();
  }
}

function resetPlayerVitals() {
  state.health = PLAYER_STAT_MAX;
  state.sanity = PLAYER_STAT_MAX;
  state.energy = PLAYER_STAT_MAX;
  state.playerDead = false;
  state.deathCause = null;
  state.energyExhausted = false;
  state.playerInvulnerableUntil = 0;
  state.playerMovementDistance = 0;
  state.playerMovementMode = "walk";
  syncVitalsHud();
  syncFailureMessage();
}

function killPlayer(cause) {
  if (
    state.playerDead ||
    state.playerEscaped ||
    (cause !== "health" && cause !== "sanity")
  ) {
    return false;
  }

  state[cause] = 0;
  state.playerDead = true;
  state.deathCause = cause;
  state.playerMovementDistance = 0;
  syncVitalsHud();
  showFailureScreen();
  return true;
}

function adjustPlayerStat(stat, amount) {
  if (!(stat in vitalHudElements) || !Number.isFinite(amount) || amount === 0) {
    return false;
  }

  const previousValue = state[stat];
  const nextValue = clamp(previousValue + amount, 0, PLAYER_STAT_MAX);
  if (nextValue === previousValue) {
    return false;
  }

  state[stat] = nextValue;
  if (stat === "energy") {
    if (nextValue <= 0) {
      setEnergyExhausted(true);
    } else if (
      state.energyExhausted &&
      nextValue >= ENERGY_EXHAUSTION_RECOVERY_THRESHOLD
    ) {
      setEnergyExhausted(false);
    }
  }

  syncVitalsHud();
  if ((stat === "health" || stat === "sanity") && nextValue <= 0) {
    killPlayer(stat);
  }
  return true;
}

function restorePlayerStat(stat, amount) {
  if (state.playerDead || !Number.isFinite(amount) || amount <= 0) {
    return false;
  }

  return adjustPlayerStat(stat, amount);
}

function getItemConfig(itemOrId) {
  const configId =
    typeof itemOrId === "string"
      ? itemOrId
      : itemOrId?.configId ?? itemOrId?.itemId ?? itemOrId?.id;
  return ITEM_CONFIG_BY_ID[configId] ?? null;
}

function itemDisplayName(itemOrId) {
  const config = getItemConfig(itemOrId);
  return config ? t(config.nameKey) : "";
}

function interactionMessage(key, itemId = null) {
  const name = itemId ? itemDisplayName(itemId) : "";
  if (!name) {
    return t(key);
  }
  return state.language === "zh"
    ? `${t(key)}：${name}`
    : `${t(key)}: ${name}`;
}

function clearInteractionToast() {
  if (state.interactionToastTimer && typeof window.clearTimeout === "function") {
    window.clearTimeout(state.interactionToastTimer);
  }
  state.interactionToastTimer = 0;
  state.interactionToastKey = null;
  state.interactionToastItemId = null;
  state.interactionToastUntil = 0;
  if (interactionToast) {
    interactionToast.hidden = true;
    interactionToast.textContent = "";
  }
}

function syncInteractionToast() {
  if (!interactionToast) {
    return;
  }
  if (
    !state.interactionToastKey ||
    (state.interactionToastUntil > 0 &&
      performance.now() >= state.interactionToastUntil)
  ) {
    clearInteractionToast();
    return;
  }
  interactionToast.textContent = interactionMessage(
    state.interactionToastKey,
    state.interactionToastItemId,
  );
  interactionToast.classList?.remove?.("is-error");
  interactionToast.classList?.remove?.("is-success");
  if (
    state.interactionToastKey === "inventoryFull" ||
    state.interactionToastKey === "itemDropFailed" ||
    state.interactionToastKey === "itemStatFull"
  ) {
    interactionToast.classList?.add?.("is-error");
  } else {
    interactionToast.classList?.add?.("is-success");
  }
  interactionToast.hidden = false;
}

function showInteractionToast(key, itemId = null) {
  clearInteractionToast();
  state.interactionToastKey = key;
  state.interactionToastItemId = itemId;
  state.interactionToastUntil = performance.now() + INTERACTION_TOAST_DURATION;
  syncInteractionToast();
  if (typeof window.setTimeout === "function") {
    state.interactionToastTimer = window.setTimeout(() => {
      clearInteractionToast();
    }, INTERACTION_TOAST_DURATION);
  }
}

function inventorySlotIndex(element, fallbackIndex = -1) {
  const value = Number(element?.dataset?.inventorySlot);
  return Number.isInteger(value) && value >= 0 && value < INVENTORY_CAPACITY
    ? value
    : fallbackIndex;
}

function canUseInventorySlot(slotIndex) {
  const entry = state.inventory[slotIndex];
  const config = getItemConfig(entry);
  return Boolean(
    entry &&
      config &&
      !state.playerDead &&
      !state.playerEscaped &&
      state[config.targetStat] < PLAYER_STAT_MAX,
  );
}

function setInventorySlotContent(element, slotIndex, config, quantity = 0) {
  const text = config
    ? `${t(config.nameKey)}${quantity > 1 ? ` ×${quantity}` : ""}`
    : t("inventoryEmptySlot");
  if (typeof element.replaceChildren !== "function") {
    element.textContent = text;
    return;
  }
  const number = document.createElement("span");
  number.className = "inventory-slot-number";
  number.setAttribute("aria-hidden", "true");
  number.textContent = String(slotIndex + 1);
  const name = document.createElement("span");
  name.className = "inventory-slot-name";
  name.textContent = config ? t(config.nameKey) : t("inventoryEmptySlot");
  const children = [number, name];
  if (config && quantity > 1) {
    const count = document.createElement("span");
    count.className = "inventory-slot-count";
    count.textContent = `×${quantity}`;
    children.push(count);
  }
  element.replaceChildren(...children);
}

function syncHotbarUi() {
  inventoryHotbar?.setAttribute?.(
    "aria-label",
    t("inventoryHotbar") +
      " " +
      state.inventory.filter(Boolean).length +
      "/" +
      INVENTORY_CAPACITY,
  );
  Array.from(hotbarSlotElements ?? []).forEach((element, elementIndex) => {
    const slotIndex = Number(element?.dataset?.hotbarSlot ?? elementIndex);
    const entry = state.inventory[slotIndex] ?? null;
    const config = getItemConfig(entry);
    const isSelected = slotIndex === state.selectedInventorySlot;
    if (isSelected) {
      element.classList?.add?.("is-selected");
    } else {
      element.classList?.remove?.("is-selected");
    }
    element.setAttribute?.("aria-pressed", isSelected ? "true" : "false");

    if (!entry || !config) {
      setInventorySlotContent(element, slotIndex, null);
      element.dataset.itemId = "";
      element.dataset.quantity = "0";
      element.dataset.itemGlow = "false";
      element.setAttribute?.("aria-label", t("inventoryEmptySlot"));
      element.setAttribute?.(
        "title",
        String(slotIndex + 1) + " · " + t("inventoryEmptySlot"),
      );
      element.classList?.remove?.("has-item");
      element.classList?.remove?.("is-glowing");
      element.style?.setProperty?.("--item-color", "transparent");
      element.style?.setProperty?.("--item-glow-color", "transparent");
      return;
    }

    const quantity = Math.max(1, Number(entry.quantity) || 1);
    const quantityLabel = quantity > 1 ? " ×" + quantity : "";
    setInventorySlotContent(element, slotIndex, config, quantity);
    element.dataset.itemId = config.id;
    element.dataset.quantity = String(quantity);
    element.dataset.itemGlow = config.glowColor ? "true" : "false";
    element.setAttribute?.(
      "aria-label",
      t(config.nameKey) + quantityLabel,
    );
    element.setAttribute?.(
      "title",
      String(slotIndex + 1) + " · " + t(config.nameKey) + quantityLabel,
    );
    element.classList?.add?.("has-item");
    if (config.glowColor) {
      element.classList?.add?.("is-glowing");
    } else {
      element.classList?.remove?.("is-glowing");
    }
    element.style?.setProperty?.("--item-color", config.color);
    element.style?.setProperty?.(
      "--item-glow-color",
      config.glowColor ?? "transparent",
    );
  });
}

function syncInventoryUi() {
  if (inventoryPanel) {
    inventoryPanel.hidden = !state.inventoryOpen;
    inventoryPanel.setAttribute?.(
      "aria-hidden",
      state.inventoryOpen ? "false" : "true",
    );
  }
  mapRegion?.classList?.toggle?.("inventory-is-open", state.inventoryOpen);
  inventorySlots?.setAttribute?.(
    "aria-label",
    `${t("inventory")} ${state.inventory.filter(Boolean).length}/${INVENTORY_CAPACITY}`,
  );

  Array.from(inventorySlotElements ?? []).forEach((element, elementIndex) => {
    const slotIndex = inventorySlotIndex(element, elementIndex);
    const entry = state.inventory[slotIndex] ?? null;
    const config = getItemConfig(entry);
    if (!entry || !config) {
      setInventorySlotContent(element, slotIndex, null);
      element.dataset.itemId = "";
      element.dataset.quantity = "0";
      element.dataset.itemGlow = "false";
      element.setAttribute?.("aria-label", t("inventoryEmptySlot"));
      element.classList?.remove?.("has-item");
      element.classList?.remove?.("is-glowing");
      element.style?.setProperty?.("--item-color", "transparent");
      element.style?.setProperty?.("--item-glow-color", "transparent");
      return;
    }

    const quantity = Math.max(1, Number(entry.quantity) || 1);
    const quantityLabel = quantity > 1 ? ` ×${quantity}` : "";
    setInventorySlotContent(element, slotIndex, config, quantity);
    element.dataset.itemId = config.id;
    element.dataset.quantity = String(quantity);
    element.dataset.itemGlow = config.glowColor ? "true" : "false";
    element.setAttribute?.(
      "aria-label",
      `${t(config.nameKey)}${quantityLabel}`,
    );
    element.classList?.add?.("has-item");
    if (config.glowColor) {
      element.classList?.add?.("is-glowing");
    } else {
      element.classList?.remove?.("is-glowing");
    }
    element.style?.setProperty?.("--item-color", config.color);
    element.style?.setProperty?.(
      "--item-glow-color",
      config.glowColor ?? "transparent",
    );
  });

  syncHotbarUi();

  const contextSlot = state.inventoryContextSlot;
  const contextEntry =
    contextSlot === null ? null : state.inventory[contextSlot] ?? null;
  if (inventoryUseButton) {
    inventoryUseButton.disabled = !canUseInventorySlot(contextSlot);
    inventoryUseButton.setAttribute?.(
      "aria-disabled",
      inventoryUseButton.disabled ? "true" : "false",
    );
  }
  if (inventoryDropButton) {
    inventoryDropButton.disabled = !contextEntry;
  }
}

function closeInventoryContextMenu() {
  state.inventoryContextSlot = null;
  if (inventoryContextMenu) {
    inventoryContextMenu.hidden = true;
    inventoryContextMenu.setAttribute?.("aria-hidden", "true");
  }
  syncInventoryUi();
}

function openInventoryContextMenu(slotIndex, clientX = 0, clientY = 0) {
  if (!state.inventoryOpen || !state.inventory[slotIndex]) {
    closeInventoryContextMenu();
    return false;
  }
  state.inventoryContextSlot = slotIndex;
  if (inventoryContextMenu) {
    const viewportWidth = Number(window.innerWidth) || state.width || 320;
    const viewportHeight = Number(window.innerHeight) || state.height || 240;
    inventoryContextMenu.style.left = `${clamp(clientX, 8, viewportWidth - 132)}px`;
    inventoryContextMenu.style.top = `${clamp(clientY, 8, viewportHeight - 96)}px`;
    inventoryContextMenu.hidden = false;
    inventoryContextMenu.setAttribute?.("aria-hidden", "false");
  }
  syncInventoryUi();
  return true;
}

function setInventoryOpen(open) {
  const nextOpen = Boolean(open) && !state.playerDead && !state.playerEscaped;
  state.inventoryOpen = nextOpen;
  if (nextOpen) {
    stopAllMovement();
    state.crouching = false;
    state.sprinting = false;
  }
  if (!nextOpen) {
    state.inventoryContextSlot = null;
    if (inventoryContextMenu) {
      inventoryContextMenu.hidden = true;
    }
  }
  syncInventoryUi();
  return state.inventoryOpen;
}

function toggleInventory() {
  return setInventoryOpen(!state.inventoryOpen);
}

function selectInventorySlot(slotIndex) {
  if (
    !Number.isInteger(slotIndex) ||
    slotIndex < 0 ||
    slotIndex >= INVENTORY_CAPACITY
  ) {
    return false;
  }
  state.selectedInventorySlot = slotIndex;
  syncInventoryUi();
  return true;
}

function useHotbarSlot(slotIndex) {
  if (!selectInventorySlot(slotIndex)) {
    return false;
  }
  return useInventorySlot(slotIndex);
}

function findInventorySpace(configId) {
  const config = getItemConfig(configId);
  if (!config) {
    return null;
  }
  for (let index = 0; index < state.inventory.length; index += 1) {
    const entry = state.inventory[index];
    if (
      entry?.configId === config.id &&
      (Number(entry.quantity) || 1) < config.stackLimit
    ) {
      return { index, stack: true };
    }
  }
  const emptyIndex = state.inventory.findIndex((entry) => !entry);
  return emptyIndex >= 0 ? { index: emptyIndex, stack: false } : null;
}

function addItemToInventory(itemOrId) {
  const config = getItemConfig(itemOrId);
  const space = findInventorySpace(config?.id);
  if (!config || !space) {
    return false;
  }
  if (space.stack) {
    state.inventory[space.index].quantity += 1;
  } else {
    state.inventory[space.index] = { configId: config.id, quantity: 1 };
  }
  syncInventoryUi();
  return true;
}

function removeOneInventoryItem(slotIndex) {
  const entry = state.inventory[slotIndex];
  if (!entry) {
    return null;
  }
  const configId = entry.configId;
  if ((Number(entry.quantity) || 1) > 1) {
    entry.quantity -= 1;
  } else {
    state.inventory[slotIndex] = null;
  }
  syncInventoryUi();
  return configId;
}

function useInventorySlot(slotIndex) {
  const entry = state.inventory[slotIndex];
  const config = getItemConfig(entry);
  if (!entry || !config || state.playerDead || state.playerEscaped) {
    return false;
  }
  if (!canUseInventorySlot(slotIndex)) {
    showInteractionToast("itemStatFull", config.id);
    syncInventoryUi();
    return false;
  }
  if (!restorePlayerStat(config.targetStat, config.restoreAmount)) {
    return false;
  }
  removeOneInventoryItem(slotIndex);
  closeInventoryContextMenu();
  showInteractionToast("itemUsed", config.id);
  render();
  return true;
}

function useInventoryItem(slotIndex) {
  return useInventorySlot(slotIndex);
}

function resetItemsAndInventory() {
  state.itemChunkCache.clear();
  state.collectedItemIds.clear();
  state.droppedItems.clear();
  state.droppedItemSequence = 0;
  state.inventory = Array(INVENTORY_CAPACITY).fill(null);
  state.hoveredGroundItem = null;
  state.pointerInsideCanvas = false;
  clearInteractionToast();
  setInventoryOpen(false);
}

function recordPlayerMovementSample(distance, mode) {
  if (!Number.isFinite(distance) || distance <= 0) {
    return;
  }

  state.playerMovementDistance += distance;
  state.playerMovementMode =
    mode === "sprint" || mode === "crouch" ? mode : "walk";
}

function updatePlayerEnergy(deltaSeconds) {
  if (
    state.playerDead ||
    state.playerEscaped ||
    !Number.isFinite(deltaSeconds) ||
    deltaSeconds <= 0
  ) {
    return null;
  }

  if (state.energy <= 0) {
    setEnergyExhausted(true);
  }

  const moved = state.playerMovementDistance > 0.000001;
  const mode = moved ? state.playerMovementMode : "stationary";
  state.playerMovementDistance = 0;
  state.playerMovementMode = "walk";
  adjustPlayerStat(
    "energy",
    ENERGY_CHANGE_PER_SECOND[mode] * deltaSeconds,
  );
  return mode;
}

function zoneLabel(type) {
  return ZONE_LABELS[type][state.language] ?? ZONE_LABELS[type].en;
}

function formatZone(profile) {
  const label =
    profile.type === "columns"
      ? state.language === "zh"
        ? profile.columnVariant === "narrow"
          ? "窄柱厅"
          : "宽柱厅"
        : profile.columnVariant === "narrow"
          ? "NARROW COLUMN HALL"
          : "WIDE COLUMN HALL"
      : zoneLabel(profile.type);
  return `${label} / ${formatSignedCoordinate(profile.regionX)},${formatSignedCoordinate(profile.regionY)}`;
}

function applyLanguage(nextLanguage) {
  state.language = nextLanguage === "zh" ? "zh" : "en";
  document.documentElement.lang = state.language === "zh" ? "zh-CN" : "en";
  languageSelect.value = state.language;

  for (const element of document.querySelectorAll("[data-i18n]")) {
    element.textContent = t(element.dataset.i18n);
  }
  for (const element of document.querySelectorAll("[data-i18n-aria-label]")) {
    element.setAttribute(
      "aria-label",
      t(element.dataset.i18nAriaLabel),
    );
  }

  languageSelect.setAttribute("aria-label", t("language"));
  perspectiveToggle.setAttribute("aria-label", t("perspective"));
  settingsButton?.setAttribute?.("aria-label", t("settings"));
  settingsCloseButton?.setAttribute?.("aria-label", t("inventoryClose"));
  renderRateSelect.setAttribute("aria-label", t("renderRate"));
  customFrameRateInput.setAttribute("aria-label", t("customFrameRate"));
  audioToggle.setAttribute("aria-label", t("sound"));
  audioVolumeInput.setAttribute("aria-label", t("soundVolume"));
  soundCueToggle.setAttribute("aria-label", t("soundCue"));
  exitGuidanceToggle.setAttribute("aria-label", t("exitGuidance"));
  failureRestartButton.setAttribute("aria-label", t("restart"));
  successRestartButton.setAttribute("aria-label", t("restart"));
  inventoryCloseButton?.setAttribute?.("aria-label", t("inventoryClose"));
  inventoryUseButton?.setAttribute?.("aria-label", t("inventoryUse"));
  inventoryDropButton?.setAttribute?.("aria-label", t("inventoryDrop"));
  updateBiomeSliderReadouts();
  updateRenderRateControls();
  updateAudioControls();
  updateSoundCueControl();
  updateExitGuidanceControl();
  syncVitalsHud();
  syncFailureMessage();
  syncInventoryUi();
  syncInteractionToast();

  if (state.width && state.height) {
    render();
  }
}

function updateAudioControls() {
  audioToggle.checked = state.audioEnabled;
  audioToggleReadout.textContent = t(state.audioEnabled ? "soundOn" : "soundOff");
  audioVolumeInput.value = String(Math.round(state.audioVolume * 100));
  audioVolumeReadout.textContent = `${Math.round(state.audioVolume * 100)}%`;
}

function applyAudioSettings() {
  state.audioEnabled = audioToggle.checked;
  state.audioVolume = clamp(Number(audioVolumeInput.value) || 0, 0, 100) / 100;
  updateAudioControls();
  render();
}

function updateSoundCueControl() {
  soundCueToggle.checked = state.soundCueEnabled;
  soundCueToggleReadout.textContent = t(
    state.soundCueEnabled ? "soundOn" : "soundOff",
  );
}

function applySoundCueSetting() {
  state.soundCueEnabled = soundCueToggle.checked;
  updateSoundCueControl();
  syncSoundCue();
  render();
}

function updateExitGuidanceControl() {
  exitGuidanceToggle.checked = state.exitGuidance;
  exitGuidanceReadout.textContent = t(
    state.exitGuidance ? "soundOn" : "soundOff",
  );
}

function setExitGuidance(enabled) {
  state.exitGuidance = Boolean(enabled);
  updateExitGuidanceControl();
  render();
}

function biomeProbabilityLabel(level) {
  return t(
    [
      "probabilityNone",
      "probabilityLow",
      "probabilityMedium",
      "probabilityHigh",
      "probabilityVeryHigh",
    ][getBiomeLevel(level, 0, 4)],
  );
}

function biomeSizeLabel(level) {
  return t(
    ["sizeTiny", "sizeSmall", "sizeMedium", "sizeLarge", "sizeHuge"][
      getBiomeLevel(level, 1, 5) - 1
    ],
  );
}

function updateBiomeSliderReadouts() {
  for (const type of BIOME_TYPES) {
    biomeProbabilityReadouts[type].textContent = biomeProbabilityLabel(
      biomeProbabilityInputs[type].value,
    );
    biomeSizeReadouts[type].textContent = biomeSizeLabel(
      biomeSizeInputs[type].value,
    );
  }
}

function requestedRenderFrameRate() {
  if (renderRateSelect.value === "custom") {
    return clamp(Math.round(Number(customFrameRateInput.value) || 60), 1, 240);
  }

  const preset = Number(renderRateSelect.value);
  return [30, 60, 120].includes(preset) ? preset : 0;
}

function renderRateLabel() {
  return state.renderFrameRate === 0
    ? t("webSync")
    : `${state.renderFrameRate} FPS`;
}

function updateRenderRateControls() {
  const usesCustomRate = renderRateSelect.value === "custom";
  customFrameRateField.hidden = !usesCustomRate;
  customFrameRateInput.disabled = !usesCustomRate;
}

function applyRenderRate() {
  const nextRate = requestedRenderFrameRate();
  state.renderFrameRate = nextRate;
  state.lastRenderTimestamp = 0;

  if (renderRateSelect.value === "custom") {
    customFrameRateInput.value = String(nextRate);
  }

  updateRenderRateControls();
  render();
}

function setSettingsOpen(isOpen) {
  const nextOpen = Boolean(isOpen);
  settingsPanel.hidden = !nextOpen;
  settingsButton.setAttribute("aria-expanded", String(nextOpen));

  if (nextOpen) {
    settingsCloseButton.focus();
  }
}
function setSidebarView(view) {
  for (const tab of sidebarTabs) {
    const isActive = tab.dataset.sidebarTab === view;
    tab.classList[isActive ? "add" : "remove"]("is-active");
    tab.setAttribute("aria-selected", String(isActive));
  }

  for (const panel of sidebarPanels) {
    const isActive = panel.dataset.sidebarPanel === view;
    panel.classList[isActive ? "add" : "remove"]("is-active");
    panel.hidden = !isActive;
  }
}

function addLineWithGaps(set, fixed, start, end, gaps, orientation) {
  for (let position = start; position < end; position += 1) {
    const insideGap = gaps.some(
      ([gapStart, gapEnd]) => position >= gapStart && position < gapEnd,
    );

    if (!insideGap) {
      set.add(
        orientation === "vertical"
          ? edgeKey(fixed, position)
          : edgeKey(position, fixed),
      );
    }
  }
}

function makeDoorGap(random, start, end) {
  const available = end - start - 2;
  if (available <= 0) {
    return [start, start];
  }

  const width = Math.min(
    rangeRandom(random, MIN_DOOR_WIDTH, MAX_DOOR_WIDTH),
    available,
  );
  const gapStart = rangeRandom(random, start + 1, end - width - 1);
  return [gapStart, gapStart + width];
}

function mazeCellKey(x, y) {
  return `${x},${y}`;
}

function mazePassageKey(firstX, firstY, secondX, secondY) {
  const first = mazeCellKey(firstX, firstY);
  const second = mazeCellKey(secondX, secondY);
  return first < second ? `${first}|${second}` : `${second}|${first}`;
}

function mazeBoundaryKey(orientation, x, y) {
  return `${orientation}|${x}|${y}`;
}

function mazeCacheKey(profile) {
  return `maze:${profile.regionX},${profile.regionY}`;
}

function createCellBiomePlan(profile, rules) {
  const random = mulberry32(
    hashText(
      `${state.seedHash}|${rules.seedKey}|${profile.regionX}|${profile.regionY}`,
    ),
  );
  const domain = new Set();
  const cells = [];
  const cellsPerChunk = CHUNK_SIZE / rules.cellSize;
  const minChunkX = (profile.regionX - 1) * BIOME_SITE_SPAN;
  const maxChunkX = (profile.regionX + 2) * BIOME_SITE_SPAN - 1;
  const minChunkY = (profile.regionY - 1) * BIOME_SITE_SPAN;
  const maxChunkY = (profile.regionY + 2) * BIOME_SITE_SPAN - 1;

  for (let chunkY = minChunkY; chunkY <= maxChunkY; chunkY += 1) {
    for (let chunkX = minChunkX; chunkX <= maxChunkX; chunkX += 1) {
      const chunkProfile = getRegionProfileForChunk(chunkX, chunkY);
      if (
        chunkProfile.type !== rules.biomeType ||
        chunkProfile.regionX !== profile.regionX ||
        chunkProfile.regionY !== profile.regionY
      ) {
        continue;
      }

      for (let localY = 0; localY < cellsPerChunk; localY += 1) {
        for (let localX = 0; localX < cellsPerChunk; localX += 1) {
          const x = chunkX * cellsPerChunk + localX;
          const y = chunkY * cellsPerChunk + localY;
          const key = mazeCellKey(x, y);
          domain.add(key);
          cells.push({ x, y, key });
        }
      }
    }
  }

  const passages = new Map();
  const remaining = new Set(domain);

  function carvePassage(firstX, firstY, secondX, secondY) {
    const key = mazePassageKey(firstX, firstY, secondX, secondY);

    if (!passages.has(key)) {
      passages.set(key, {
        width:
          rules.fixedPassageWidth ??
          (random() < rules.widePassageRatio ? rules.cellSize : 1),
        opening: random() < 0.5 ? 0 : 1,
      });
    }
  }

  while (remaining.size > 0) {
    const startKey = remaining.values().next().value;
    const [startX, startY] = startKey.split(",").map(Number);
    const stack = [{ x: startX, y: startY }];
    remaining.delete(startKey);

    while (stack.length > 0) {
      const current = stack[stack.length - 1];
      const candidates = [
        { x: current.x + 1, y: current.y },
        { x: current.x - 1, y: current.y },
        { x: current.x, y: current.y + 1 },
        { x: current.x, y: current.y - 1 },
      ].filter((candidate) => remaining.has(mazeCellKey(candidate.x, candidate.y)));

      if (candidates.length === 0) {
        stack.pop();
        continue;
      }

      const next = candidates[Math.floor(random() * candidates.length)];
      carvePassage(current.x, current.y, next.x, next.y);
      remaining.delete(mazeCellKey(next.x, next.y));
      stack.push(next);
    }
  }

  for (const cell of cells) {
    if (
      domain.has(mazeCellKey(cell.x + 1, cell.y)) &&
      random() < rules.loopChance
    ) {
      carvePassage(cell.x, cell.y, cell.x + 1, cell.y);
    }
    if (
      domain.has(mazeCellKey(cell.x, cell.y + 1)) &&
      random() < rules.loopChance
    ) {
      carvePassage(cell.x, cell.y, cell.x, cell.y + 1);
    }
  }

  if (rules.plazaChance > 0) {
    for (const cell of cells) {
      if (random() >= rules.plazaChance) {
        continue;
      }

      const neighbors = [
        { x: cell.x + 1, y: cell.y },
        { x: cell.x - 1, y: cell.y },
        { x: cell.x, y: cell.y + 1 },
        { x: cell.x, y: cell.y - 1 },
      ];

      for (const neighbor of neighbors) {
        if (domain.has(mazeCellKey(neighbor.x, neighbor.y))) {
          carvePassage(cell.x, cell.y, neighbor.x, neighbor.y);
        }
      }
    }
  }

  const verticalWalls = new Set();
  const horizontalWalls = new Set();
  const boundarySegments = new Map();

  function addVerticalSegment(
    cellEdgeX,
    cellY,
    startOffset = 0,
    endOffset = rules.cellSize,
  ) {
    const x = cellEdgeX * rules.cellSize - CHUNK_ORIGIN_OFFSET;
    const startY = cellY * rules.cellSize - CHUNK_ORIGIN_OFFSET;
    for (let offset = startOffset; offset < endOffset; offset += 1) {
      verticalWalls.add(edgeKey(x, startY + offset));
    }
  }

  function addHorizontalSegment(
    cellX,
    cellEdgeY,
    startOffset = 0,
    endOffset = rules.cellSize,
  ) {
    const startX = cellX * rules.cellSize - CHUNK_ORIGIN_OFFSET;
    const y = cellEdgeY * rules.cellSize - CHUNK_ORIGIN_OFFSET;
    for (let offset = startOffset; offset < endOffset; offset += 1) {
      horizontalWalls.add(edgeKey(startX + offset, y));
    }
  }

  function addNarrowPassageWall(orientation, x, y, passage) {
    if (passage.width !== 1) {
      return;
    }

    const blockedOffset = passage.opening === 0 ? 1 : 0;
    if (orientation === "vertical") {
      addVerticalSegment(x, y, blockedOffset, blockedOffset + 1);
    } else {
      addHorizontalSegment(x, y, blockedOffset, blockedOffset + 1);
    }
  }

  function addBoundary(orientation, x, y) {
    boundarySegments.set(mazeBoundaryKey(orientation, x, y), {
      orientation,
      x,
      y,
    });
  }

  for (const cell of cells) {
    const east = mazeCellKey(cell.x + 1, cell.y);
    const south = mazeCellKey(cell.x, cell.y + 1);
    const west = mazeCellKey(cell.x - 1, cell.y);
    const north = mazeCellKey(cell.x, cell.y - 1);

    if (domain.has(east)) {
      const passage = passages.get(
        mazePassageKey(cell.x, cell.y, cell.x + 1, cell.y),
      );
      if (!passage) {
        addVerticalSegment(cell.x + 1, cell.y);
      } else {
        addNarrowPassageWall("vertical", cell.x + 1, cell.y, passage);
      }
    } else {
      addBoundary("vertical", cell.x + 1, cell.y);
    }

    if (domain.has(south)) {
      const passage = passages.get(
        mazePassageKey(cell.x, cell.y, cell.x, cell.y + 1),
      );
      if (!passage) {
        addHorizontalSegment(cell.x, cell.y + 1);
      } else {
        addNarrowPassageWall("horizontal", cell.x, cell.y + 1, passage);
      }
    } else {
      addBoundary("horizontal", cell.x, cell.y + 1);
    }

    if (!domain.has(west)) {
      addBoundary("vertical", cell.x, cell.y);
    }

    if (!domain.has(north)) {
      addBoundary("horizontal", cell.x, cell.y);
    }
  }

  const exits = new Map();
  const candidates = [...boundarySegments.values()];
  const exitCount = Math.min(
    candidates.length,
    Math.max(
        rules.minimumExits,
        Math.round(
          candidates.length /
            rangeRandom(random, rules.exitDivisorMin, rules.exitDivisorMax),
        ),
    ),
  );

  for (let index = candidates.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [candidates[index], candidates[swapIndex]] = [
      candidates[swapIndex],
      candidates[index],
    ];
  }

  for (let index = 0; index < exitCount; index += 1) {
    const segment = candidates[index];
    exits.set(mazeBoundaryKey(segment.orientation, segment.x, segment.y), {
      width:
        rules.fixedExitWidth ??
        (random() < rules.wideExitRatio ? rules.cellSize : 1),
      opening: random() < 0.5 ? 0 : 1,
    });
  }

  for (const segment of boundarySegments.values()) {
    const exit = exits.get(
      mazeBoundaryKey(segment.orientation, segment.x, segment.y),
    );
    if (exit) {
      addNarrowPassageWall(segment.orientation, segment.x, segment.y, exit);
      continue;
    }

    if (segment.orientation === "vertical") {
      addVerticalSegment(segment.x, segment.y);
    } else {
      addHorizontalSegment(segment.x, segment.y);
    }
  }

  return {
    verticalWalls,
    horizontalWalls,
    exitCount,
    cellSize: rules.cellSize,
    passageWidths: [...passages.values()].map((passage) => passage.width),
    exitWidths: [...exits.values()].map((exit) => exit.width),
  };
}

function createMazeBiomePlan(profile) {
  return createCellBiomePlan(profile, {
    biomeType: "maze",
    seedKey: "maze-biome",
    cellSize: MAZE_CELL_SIZE,
    fixedPassageWidth: MAZE_PASSAGE_WIDTH,
    loopChance: 0.055,
    plazaChance: 0,
    minimumExits: 16,
    exitDivisorMin: 5,
    exitDivisorMax: 7,
    fixedExitWidth: MAZE_PASSAGE_WIDTH,
  });
}

function createDenseBiomePlan(profile) {
  return createCellBiomePlan(profile, {
    biomeType: "dense",
    seedKey: "dense-biome",
    cellSize: DENSE_CELL_SIZE,
    fixedPassageWidth: DENSE_PASSAGE_WIDTH,
    loopChance: 0.18,
    plazaChance: 0.045,
    minimumExits: 24,
    exitDivisorMin: 3,
    exitDivisorMax: 4,
    fixedExitWidth: DENSE_PASSAGE_WIDTH,
  });
}

function getMazeBiomePlan(profile) {
  const key = mazeCacheKey(profile);
  const cached = state.mazeCache.get(key);

  if (cached) {
    state.mazeCache.delete(key);
    state.mazeCache.set(key, cached);
    return cached;
  }

  const plan = createMazeBiomePlan(profile);
  state.mazeCache.set(key, plan);

  if (state.mazeCache.size > MAX_CACHED_MAZES) {
    state.mazeCache.delete(state.mazeCache.keys().next().value);
  }

  return plan;
}

function denseCacheKey(profile) {
  return `dense:${profile.regionX},${profile.regionY}`;
}

function getDenseBiomePlan(profile) {
  const key = denseCacheKey(profile);
  const cached = state.denseCache.get(key);

  if (cached) {
    state.denseCache.delete(key);
    state.denseCache.set(key, cached);
    return cached;
  }

  const plan = createDenseBiomePlan(profile);
  state.denseCache.set(key, plan);

  if (state.denseCache.size > MAX_CACHED_DENSE_PLANS) {
    state.denseCache.delete(state.denseCache.keys().next().value);
  }

  return plan;
}

function createChunkPlan(chunkX, chunkY) {
  const random = mulberry32(
    hashText(`${state.seedHash}|chunk|${chunkX}|${chunkY}`),
  );
  const regionProfile = getRegionProfileForChunk(chunkX, chunkY);
  const baseX = chunkToWorldOrigin(chunkX);
  const baseY = chunkToWorldOrigin(chunkY);
  const verticalWalls = new Set();
  const horizontalWalls = new Set();
  const freePillars = new Set();
  const lights = [];
  const carpetTone = (regionProfile.carpetTone + rangeRandom(random, 0, 4)) % 5;

  const localLeft = CHUNK_INSET;
  const localTop = CHUNK_INSET;
  const localRight = CHUNK_SIZE - CHUNK_INSET;
  const localBottom = CHUNK_SIZE - CHUNK_INSET;

  function addVertical(localX, localStart, localEnd, gaps = []) {
    addLineWithGaps(
      verticalWalls,
      baseX + localX,
      baseY + localStart,
      baseY + localEnd,
      gaps.map(([start, end]) => [baseY + start, baseY + end]),
      "vertical",
    );
  }

  function addHorizontal(localY, localStart, localEnd, gaps = []) {
    addLineWithGaps(
      horizontalWalls,
      baseY + localY,
      baseX + localStart,
      baseX + localEnd,
      gaps.map(([start, end]) => [baseX + start, baseX + end]),
      "horizontal",
    );
  }

  function addFrame(left, top, right, bottom) {
    addHorizontal(top, left, right, [makeDoorGap(random, left, right)]);
    addHorizontal(bottom, left, right, [makeDoorGap(random, left, right)]);
    addVertical(left, top, bottom, [makeDoorGap(random, top, bottom)]);
    addVertical(right, top, bottom, [makeDoorGap(random, top, bottom)]);
  }

  function generateOfficeLayout() {
    const module = rangeRandom(random, 0, 3);
    const min = localLeft;
    const max = localRight;
    const innerMin = min + 1;
    const innerMax = max - 1;
    const splitX = rangeRandom(random, innerMin, innerMax);
    const splitY = rangeRandom(random, innerMin, innerMax);

    function addExtraDivider() {
      if (random() >= OFFICE_EXTRA_DIVIDER_CHANCE) {
        return;
      }

      if (random() < 0.5) {
        const dividerX = rangeRandom(random, innerMin, innerMax);
        addVertical(
          dividerX,
          min,
          max,
          [makeDoorGap(random, min, max)],
        );
        return;
      }

      const dividerY = rangeRandom(random, innerMin, innerMax);
      addHorizontal(
        dividerY,
        min,
        max,
        [makeDoorGap(random, min, max)],
      );
    }

    if (module === 0) {
      addVertical(
        splitX,
        min,
        max,
        [makeDoorGap(random, min, max)],
      );
      addHorizontal(
        splitY,
        min,
        splitX,
        [makeDoorGap(random, min, splitX)],
      );
      addExtraDivider();
      return;
    }

    if (module === 1) {
      addHorizontal(
        splitY,
        min,
        max,
        [makeDoorGap(random, min, max)],
      );
      addVertical(
        splitX,
        splitY,
        max,
        [makeDoorGap(random, splitY, max)],
      );
      addExtraDivider();
      return;
    }

    if (module === 2) {
      const branchEnd = rangeRandom(random, innerMin, max);
      const branchStart = rangeRandom(random, min, innerMax);
      addHorizontal(
        splitY,
        min,
        branchEnd,
        [makeDoorGap(random, min, branchEnd)],
      );
      addVertical(
        splitX,
        branchStart,
        max,
        [makeDoorGap(random, branchStart, max)],
      );
      addExtraDivider();
      return;
    }

    addFrame(min, min, max, max);
    if (random() < 0.55) {
      addVertical(
        splitX,
        min,
        splitY,
        [makeDoorGap(random, min, splitY)],
      );
    }
    addExtraDivider();
  }

  function generateColumnLayout() {
    for (let localX = 0; localX < CHUNK_SIZE; localX += 1) {
      const worldX = baseX + localX;
      if (
        positiveModulo(
          worldX - regionProfile.columnPhaseX,
          regionProfile.columnSpacing,
        ) !== 0
      ) {
        continue;
      }

      for (let localY = 0; localY < CHUNK_SIZE; localY += 1) {
        const worldY = baseY + localY;
        if (
          positiveModulo(
            worldY - regionProfile.columnPhaseY,
            regionProfile.columnSpacing,
          ) !== 0
        ) {
          continue;
        }

        freePillars.add(edgeKey(worldX, worldY));
      }
    }
  }

  function generateAtriumLayout() {
    const vertical = random() < 0.5;
    const nearEdge =
      random() < 0.5 ? localLeft : localRight - 1;
    const middle = rangeRandom(random, localLeft + 1, localRight - 1);

    if (vertical) {
      addVertical(
        nearEdge,
        localTop,
        localBottom,
        [makeDoorGap(random, localTop, localBottom)],
      );
      addHorizontal(
        middle,
        nearEdge,
        localRight,
        [makeDoorGap(random, nearEdge, localRight)],
      );
    } else {
      addHorizontal(
        nearEdge,
        localLeft,
        localRight,
        [makeDoorGap(random, localLeft, localRight)],
      );
      addVertical(
        middle,
        nearEdge,
        localBottom,
        [makeDoorGap(random, nearEdge, localBottom)],
      );
    }

  }

  if (regionProfile.type === "columns") {
    generateColumnLayout();
  } else if (regionProfile.type === "atrium") {
    generateAtriumLayout();
  } else if (regionProfile.type === "office") {
    generateOfficeLayout();
  }

  const lightStep = Math.max(
    3,
    Math.floor(CHUNK_SIZE / (regionProfile.type === "columns" ? 2 : 3)),
  );
  const lightStart = Math.max(1, Math.floor(lightStep / 2));
  for (let localY = lightStart; localY < CHUNK_SIZE - 1; localY += lightStep) {
    for (let localX = lightStart; localX < CHUNK_SIZE - 1; localX += lightStep) {
      if (random() > (regionProfile.type === "maze" ? 0.26 : 0.16)) {
        lights.push({
          x: baseX + localX + rangeRandom(random, -1, 1),
          y: baseY + localY + rangeRandom(random, -1, 1),
          intensity: 0.48 + random() * 0.32,
        });
      }
    }
  }

  return {
    chunkX,
    chunkY,
    carpetTone,
    zoneType: regionProfile.type,
    regionProfile,
    verticalWalls,
    horizontalWalls,
    freePillars,
    lights,
  };
}

function getChunkPlan(chunkX, chunkY) {
  const key = cacheKey(chunkX, chunkY);
  const cached = state.chunkCache.get(key);

  if (cached) {
    state.chunkCache.delete(key);
    state.chunkCache.set(key, cached);
    return cached;
  }

  const plan = createChunkPlan(chunkX, chunkY);
  state.chunkCache.set(key, plan);

  if (state.chunkCache.size > MAX_CACHED_CHUNKS) {
    const oldestKey = state.chunkCache.keys().next().value;
    state.chunkCache.delete(oldestKey);
  }

  return plan;
}

function hasGlobalBiomeWall(
  profiles,
  wallType,
  key,
  biomeType,
  getPlan,
) {
  const visited = new Set();

  for (const profile of profiles) {
    if (profile.type !== biomeType) {
      continue;
    }

    const profileKey = `${biomeType}:${profile.regionX},${profile.regionY}`;
    if (visited.has(profileKey)) {
      continue;
    }

    visited.add(profileKey);
    if (getPlan(profile)[wallType].has(key)) {
      return true;
    }
  }

  return false;
}

function hasMazeWall(profiles, wallType, key) {
  return hasGlobalBiomeWall(
    profiles,
    wallType,
    key,
    "maze",
    getMazeBiomePlan,
  );
}

function hasDenseWall(profiles, wallType, key) {
  return hasGlobalBiomeWall(
    profiles,
    wallType,
    key,
    "dense",
    getDenseBiomePlan,
  );
}

function hasVerticalWall(x, y) {
  const chunkY = worldToChunk(y);
  const rightChunkX = worldToChunk(x);
  const leftChunkX = worldToChunk(x - 1);
  const key = edgeKey(x, y);
  const rightPlan = getChunkPlan(rightChunkX, chunkY);
  const leftPlan = getChunkPlan(leftChunkX, chunkY);

  if (
    hasMazeWall([rightPlan.regionProfile, leftPlan.regionProfile], "verticalWalls", key) ||
    hasDenseWall([rightPlan.regionProfile, leftPlan.regionProfile], "verticalWalls", key)
  ) {
    return true;
  }

  return rightPlan.verticalWalls.has(key) || leftPlan.verticalWalls.has(key);
}

function hasHorizontalWall(x, y) {
  const chunkX = worldToChunk(x);
  const bottomChunkY = worldToChunk(y);
  const topChunkY = worldToChunk(y - 1);
  const key = edgeKey(x, y);
  const bottomPlan = getChunkPlan(chunkX, bottomChunkY);
  const topPlan = getChunkPlan(chunkX, topChunkY);

  if (
    hasMazeWall([bottomPlan.regionProfile, topPlan.regionProfile], "horizontalWalls", key) ||
    hasDenseWall([bottomPlan.regionProfile, topPlan.regionProfile], "horizontalWalls", key)
  ) {
    return true;
  }

  return bottomPlan.horizontalWalls.has(key) || topPlan.horizontalWalls.has(key);
}

function getFloorColor(x, y) {
  const plan = getChunkPlan(
    worldToChunk(x),
    worldToChunk(y),
  );
  const grain = hashText(`${state.seedHash}|carpet|${x}|${y}`) % 5;
  const palette = FLOOR_PALETTES[plan.zoneType];
  return palette[(plan.carpetTone + grain) % palette.length];
}

function toScreenX(worldX) {
  return (worldX - state.cameraX) * state.zoom + state.width / 2;
}

function toScreenY(worldY) {
  return (worldY - state.cameraY) * state.zoom + state.height / 2;
}

function toWorldX(screenX) {
  return state.cameraX + (screenX - state.width / 2) / state.zoom;
}

function toWorldY(screenY) {
  return state.cameraY + (screenY - state.height / 2) / state.zoom;
}

function visibleBounds() {
  const left = Math.floor(toWorldX(0)) - 1;
  const right = Math.ceil(toWorldX(state.width)) + 1;
  const top = Math.floor(toWorldY(0)) - 1;
  const bottom = Math.ceil(toWorldY(state.height)) + 1;
  return { left, right, top, bottom };
}

function visibilityTileKey(x, y) {
  return edgeKey(x, y);
}

function resetExploration() {
  state.visibleTiles.clear();
  state.visibilityRays = [];
  state.exploredTiles.clear();
  state.visibilitySignature = "";
}

function rememberExploredTile(x, y) {
  const key = visibilityTileKey(x, y);

  if (state.exploredTiles.has(key)) {
    state.exploredTiles.delete(key);
  }

  state.exploredTiles.set(key, true);

  if (state.exploredTiles.size > MAX_EXPLORED_TILES) {
    state.exploredTiles.delete(state.exploredTiles.keys().next().value);
  }
}

function collectObstaclesWithinRadius(centerX, centerY, radius) {
  const padding = radius + 2;
  const minX = centerX - padding;
  const maxX = centerX + padding;
  const minY = centerY - padding;
  const maxY = centerY + padding;
  const verticalWalls = new Set();
  const horizontalWalls = new Set();
  const pillars = new Set();

  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX + 1; x += 1) {
      if (hasVerticalWall(x, y)) {
        verticalWalls.add(edgeKey(x, y));
      }
    }
  }

  for (let y = minY; y <= maxY + 1; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      if (hasHorizontalWall(x, y)) {
        horizontalWalls.add(edgeKey(x, y));
      }
    }
  }

  for (let y = minY; y <= maxY + 1; y += 1) {
    for (let x = minX; x <= maxX + 1; x += 1) {
      if (isPillarVertex(x, y)) {
        pillars.add(edgeKey(x, y));
      }
    }
  }

  return { verticalWalls, horizontalWalls, pillars };
}

function collectVisionObstacles(centerX, centerY) {
  return collectObstaclesWithinRadius(centerX, centerY, VISION_RADIUS);
}

function pointTouchesVisionPillar(x, y, pillars) {
  const minX = Math.floor(x - PILLAR_HALF_SIZE);
  const maxX = Math.ceil(x + PILLAR_HALF_SIZE);
  const minY = Math.floor(y - PILLAR_HALF_SIZE);
  const maxY = Math.ceil(y + PILLAR_HALF_SIZE);

  for (let pillarY = minY; pillarY <= maxY; pillarY += 1) {
    for (let pillarX = minX; pillarX <= maxX; pillarX += 1) {
      if (
        pillars.has(edgeKey(pillarX, pillarY)) &&
        x >= pillarX - PILLAR_HALF_SIZE &&
        x <= pillarX + PILLAR_HALF_SIZE &&
        y >= pillarY - PILLAR_HALF_SIZE &&
        y <= pillarY + PILLAR_HALF_SIZE
      ) {
        return true;
      }
    }
  }

  return false;
}

function hasVisionVerticalWall(verticalWalls, x, y) {
  const floorY = Math.floor(y);

  return (
    verticalWalls.has(edgeKey(x, floorY)) ||
    (Math.abs(y - floorY) < 0.0001 &&
      verticalWalls.has(edgeKey(x, floorY - 1)))
  );
}

function hasVisionHorizontalWall(horizontalWalls, x, y) {
  const floorX = Math.floor(x);

  return (
    horizontalWalls.has(edgeKey(floorX, y)) ||
    (Math.abs(x - floorX) < 0.0001 &&
      horizontalWalls.has(edgeKey(floorX - 1, y)))
  );
}

function currentMovementProfile() {
  if (state.crouching) {
    return { mode: "crouch", ...MOVEMENT_PROFILES.crouch };
  }

  if (
    state.sprinting &&
    !state.energyExhausted &&
    state.energy > 0
  ) {
    return { mode: "sprint", ...MOVEMENT_PROFILES.sprint };
  }

  return { mode: "walk", ...MOVEMENT_PROFILES.walk };
}

function movementModeLabel(mode) {
  return t(mode);
}

function attenuateNoiseThroughWall(energy) {
  return energy * SOUND_WALL_TRANSMISSION;
}

function reflectSoundDirection(directionX, directionY, hit) {
  if (hit.axis === "vertical") {
    return { x: -directionX, y: directionY };
  }

  if (hit.axis === "horizontal") {
    return { x: directionX, y: -directionY };
  }

  const normalLength = Math.hypot(hit.normalX, hit.normalY) || 1;
  const normalX = hit.normalX / normalLength;
  const normalY = hit.normalY / normalLength;
  const dot = directionX * normalX + directionY * normalY;

  return {
    x: directionX - 2 * dot * normalX,
    y: directionY - 2 * dot * normalY,
  };
}

function findSoundBarrierHit(previousX, previousY, currentX, currentY, obstacles) {
  const candidates = [];
  const previousTileX = Math.floor(previousX);
  const previousTileY = Math.floor(previousY);
  const currentTileX = Math.floor(currentX);
  const currentTileY = Math.floor(currentY);

  if (currentTileX !== previousTileX) {
    const wallX =
      currentTileX > previousTileX ? currentTileX : previousTileX;
    const crossingY =
      previousY +
      ((wallX - previousX) / (currentX - previousX)) *
        (currentY - previousY);

    if (hasVisionVerticalWall(obstacles.verticalWalls, wallX, crossingY)) {
      candidates.push({
        x: wallX,
        y: crossingY,
        axis: "vertical",
      });
    }
  }

  if (currentTileY !== previousTileY) {
    const wallY =
      currentTileY > previousTileY ? currentTileY : previousTileY;
    const crossingX =
      previousX +
      ((wallY - previousY) / (currentY - previousY)) *
        (currentX - previousX);

    if (hasVisionHorizontalWall(obstacles.horizontalWalls, crossingX, wallY)) {
      candidates.push({
        x: crossingX,
        y: wallY,
        axis: "horizontal",
      });
    }
  }

  if (
    !pointTouchesVisionPillar(previousX, previousY, obstacles.pillars) &&
    pointTouchesVisionPillar(currentX, currentY, obstacles.pillars)
  ) {
    const pillarX = Math.round(currentX);
    const pillarY = Math.round(currentY);
    candidates.push({
      x: currentX,
      y: currentY,
      axis: "pillar",
      normalX: currentX - pillarX,
      normalY: currentY - pillarY,
    });
  }

  if (!candidates.length) {
    return null;
  }

  return candidates.reduce((nearest, candidate) =>
    Math.hypot(candidate.x - previousX, candidate.y - previousY) <
    Math.hypot(nearest.x - previousX, nearest.y - previousY)
      ? candidate
      : nearest,
  );
}

function traceSoundRay(ray, obstacles) {
  const segments = [];
  const reflections = [];
  const pathDistance = ray.pathDistance ?? 0;
  let previousX = ray.originX;
  let previousY = ray.originY;
  let segmentStartX = ray.originX;
  let segmentStartY = ray.originY;
  let segmentStartDistance = pathDistance;
  let energy = ray.energy;
  let segmentStartEnergy = energy;
  let travelled = 0;
  let wallHits = 0;

  while (travelled < ray.range && energy >= SOUND_MIN_ENERGY) {
    const stepDistance = Math.min(SOUND_RAY_STEP, ray.range - travelled);
    const currentX = previousX + ray.directionX * stepDistance;
    const currentY = previousY + ray.directionY * stepDistance;
    const hit = findSoundBarrierHit(
      previousX,
      previousY,
      currentX,
      currentY,
      obstacles,
    );
    travelled += stepDistance;
    energy *= Math.exp(-SOUND_DISTANCE_DECAY * stepDistance);

    if (hit) {
      if (segments.length < SOUND_MAX_SEGMENTS) {
        segments.push({
          startX: segmentStartX,
          startY: segmentStartY,
          endX: hit.x,
          endY: hit.y,
          energy,
          bounce: ray.bounces,
          angle: ray.angle,
          startDistance: segmentStartDistance,
          endDistance: pathDistance + travelled,
          startEnergy: segmentStartEnergy,
          endEnergy: energy,
          blocked: true,
        });
      }

      wallHits += 1;
      const reflectedEnergy = energy * SOUND_REFLECTION_MULTIPLIER;
      const reflectedDirection = reflectSoundDirection(
        ray.directionX,
        ray.directionY,
        hit,
      );
      const remainingRange = ray.range - travelled;

      if (
        ray.bounces < SOUND_MAX_BOUNCES &&
        reflectedEnergy >= SOUND_MIN_ENERGY &&
        remainingRange > SOUND_RAY_STEP
      ) {
        reflections.push({
          originX: hit.x + reflectedDirection.x * 0.01,
          originY: hit.y + reflectedDirection.y * 0.01,
          directionX: reflectedDirection.x,
          directionY: reflectedDirection.y,
          angle: Math.atan2(reflectedDirection.y, reflectedDirection.x),
          energy: reflectedEnergy,
          range: remainingRange,
          bounces: ray.bounces + 1,
          pathDistance: pathDistance + travelled,
        });
      }

      energy = attenuateNoiseThroughWall(energy);
      segmentStartX = hit.x;
      segmentStartY = hit.y;
      segmentStartDistance = pathDistance + travelled;
      segmentStartEnergy = energy;
    }

    previousX = currentX;
    previousY = currentY;
  }

  if (
    segments.length < SOUND_MAX_SEGMENTS &&
    Math.hypot(previousX - segmentStartX, previousY - segmentStartY) > 0.001
  ) {
    segments.push({
      startX: segmentStartX,
      startY: segmentStartY,
      endX: previousX,
      endY: previousY,
      energy,
      bounce: ray.bounces,
      angle: ray.angle,
      startDistance: segmentStartDistance,
      endDistance: pathDistance + travelled,
      startEnergy: segmentStartEnergy,
      endEnergy: energy,
      blocked: false,
    });
  }

  return { segments, reflections, wallHits };
}

function buildNoisePropagation(originX, originY, profile) {
  const obstacles = collectObstaclesWithinRadius(
    Math.floor(originX),
    Math.floor(originY),
    profile.range,
  );
  const pendingRays = [];
  const segments = [];
  const frontierByAngle = new Map();
  let wallHits = 0;
  let reflectionCount = 0;

  for (let index = 0; index < SOUND_RAY_COUNT; index += 1) {
    const angle = (index / SOUND_RAY_COUNT) * Math.PI * 2;
    pendingRays.push({
      originX,
      originY,
      directionX: Math.cos(angle),
      directionY: Math.sin(angle),
      angle,
      energy: profile.noise,
      range: profile.range,
      bounces: 0,
      pathDistance: 0,
    });
  }

  while (pendingRays.length && segments.length < SOUND_MAX_SEGMENTS) {
    const ray = pendingRays.shift();
    const traced = traceSoundRay(ray, obstacles);
    wallHits += traced.wallHits;

    for (const segment of traced.segments) {
      if (segments.length >= SOUND_MAX_SEGMENTS) {
        break;
      }
      segments.push(segment);
    }

    if (ray.bounces === 0 && traced.segments.length) {
      const directSegments = traced.segments.filter(
        (segment) => segment.bounce === 0,
      );
      const finalSegment = directSegments.at(-1);

      if (finalSegment) {
        frontierByAngle.set(Math.round(ray.angle * 1e8), {
          angle: ray.angle,
          distance: finalSegment.endDistance,
          energy: finalSegment.endEnergy,
          segments: directSegments,
        });
      }
    }

    for (const reflection of traced.reflections) {
      if (reflectionCount >= SOUND_RAY_COUNT) {
        break;
      }
      pendingRays.push(reflection);
      reflectionCount += 1;
    }
  }

  return {
    segments,
    frontier: [...frontierByAngle.values()].sort(
      (first, second) => first.angle - second.angle,
    ),
    wallHits,
    reflectionCount,
  };
}

function pruneNoiseEvents(timestamp) {
  state.noiseEvents = state.noiseEvents.filter(
    (event) => timestamp - event.timestamp < SOUND_EVENT_LIFETIME,
  );
}

function soundCueForEvent(event) {
  if (!event || event.source === "player") {
    return null;
  }

  const deltaX = event.originX - state.playerX;
  const deltaY = event.originY - state.playerY;
  const distance = Math.hypot(deltaX, deltaY);
  if (distance > event.range) {
    return null;
  }

  const angle = Math.atan2(deltaY, deltaX);
  let nearestRay = null;
  let nearestAngleDifference = Infinity;
  for (const ray of event.frontier ?? []) {
    const difference = Math.abs(
      Math.atan2(Math.sin(ray.angle - angle), Math.cos(ray.angle - angle)),
    );
    if (difference < nearestAngleDifference) {
      nearestRay = ray;
      nearestAngleDifference = difference;
    }
  }

  const energy =
    distance < 0.001
      ? event.intensity
      : nearestRay
        ? getNoiseRayEnergyAtDistance(nearestRay, distance, event.intensity)
        : event.intensity * Math.exp(-SOUND_DISTANCE_DECAY * distance);
  if (energy < SOUND_CUE_MIN_ENERGY) {
    return null;
  }

  return { event, angle, distance, energy };
}

function strongestAudibleSoundCue(timestamp) {
  let strongest = null;
  for (const event of state.noiseEvents) {
    const age = timestamp - event.timestamp;
    if (age < 0 || age >= SOUND_EVENT_LIFETIME) {
      continue;
    }

    const cue = soundCueForEvent(event);
    if (!cue) {
      continue;
    }

    const recency = 1 - (age / SOUND_EVENT_LIFETIME) * 0.25;
    const score = cue.energy * recency;
    if (!strongest || score > strongest.score) {
      strongest = { ...cue, score };
    }
  }
  return strongest;
}

function soundCueDirectionKey(angle) {
  const normalizedAngle = (angle + Math.PI * 2) % (Math.PI * 2);
  const index =
    Math.round(normalizedAngle / (Math.PI / 4)) %
    SOUND_CUE_DIRECTION_KEYS.length;
  return SOUND_CUE_DIRECTION_KEYS[index];
}

function hideSoundCue() {
  soundCueIndicator.hidden = true;
  soundCueIndicator.dataset.eventId = "";
}

function positionSoundCue(cue) {
  const playerScreenX = toScreenX(state.playerX);
  const playerScreenY = toScreenY(state.playerY);
  const radiusX = Math.min(190, Math.max(96, state.width * 0.25));
  const radiusY = Math.min(125, Math.max(72, state.height * 0.22));
  const halfWidth = Math.min(88, Math.max(64, state.width * 0.2));
  const x = clamp(
    playerScreenX + Math.cos(cue.angle) * radiusX,
    halfWidth,
    state.width - halfWidth,
  );
  const y = clamp(
    playerScreenY + Math.sin(cue.angle) * radiusY,
    48,
    state.height - 100,
  );

  soundCueIndicator.style.left = Math.round(x) + "px";
  soundCueIndicator.style.top = Math.round(y) + "px";
  soundCueSymbol.style.transform =
    "rotate(" + (cue.angle + Math.PI / 2) + "rad)";
}

function syncSoundCue(timestamp = performance.now()) {
  if (
    !state.soundCueEnabled ||
    state.playerDead ||
    state.playerEscaped ||
    state.inventoryOpen ||
    !state.width ||
    !state.height
  ) {
    hideSoundCue();
    return null;
  }

  const cue = strongestAudibleSoundCue(timestamp);
  if (!cue) {
    hideSoundCue();
    return null;
  }

  const direction = t(soundCueDirectionKey(cue.angle));
  const detail =
    direction +
    " · " +
    cue.distance.toFixed(1) +
    " " +
    t("noiseTiles");
  soundCueDirection.textContent = detail;
  soundCueIndicator.setAttribute(
    "aria-label",
    t("soundCueDetected") + ": " + detail,
  );
  soundCueIndicator.dataset.eventId = String(cue.event.id);
  positionSoundCue(cue);
  soundCueIndicator.hidden = false;
  return cue;
}

function resetNoise() {
  if (
    state.noiseRetractionFrame &&
    typeof window.cancelAnimationFrame === "function"
  ) {
    window.cancelAnimationFrame(state.noiseRetractionFrame);
  }

  state.movementNoiseDistance = 0;
  state.noiseLastEvent = null;
  state.noiseEvents = [];
  hideSoundCue();
  state.noiseField = null;
  state.noiseFieldSignature = "";
  state.noiseDisplayField = null;
  state.noiseDisplayOriginX = state.playerX;
  state.noiseDisplayOriginY = state.playerY;
  state.noiseRetractionStartedAt = null;
  state.noiseRetractionFrame = 0;
  noiseContext.clearRect(0, 0, state.width, state.height);
}

function getNoiseFieldSignature(profile) {
  return `${state.seedHash}|${CHUNK_SIZE}|${profile.mode}|${Math.round(
    state.playerX * 8,
  )},${Math.round(state.playerY * 8)}`;
}

function updateNoiseField() {
  const profile = currentMovementProfile();
  const signature = getNoiseFieldSignature(profile);

  if (signature === state.noiseFieldSignature && state.noiseField) {
    return state.noiseField;
  }

  state.noiseField = {
    mode: profile.mode,
    intensity: profile.noise,
    range: profile.range,
    ...buildNoisePropagation(state.playerX, state.playerY, profile),
  };
  state.noiseFieldSignature = signature;
  return state.noiseField;
}

function playerSpeed() {
  return Math.hypot(state.playerVelocityX, state.playerVelocityY);
}

function captureNoiseHighlight() {
  state.noiseDisplayField = updateNoiseField();
  state.noiseDisplayOriginX = state.playerX;
  state.noiseDisplayOriginY = state.playerY;
  state.noiseRetractionStartedAt = null;
  return state.noiseDisplayField;
}

function scheduleNoiseRetraction() {
  if (
    state.noiseRetractionStartedAt === null ||
    state.noiseRetractionFrame
  ) {
    return;
  }

  state.noiseRetractionFrame = window.requestAnimationFrame((timestamp) => {
    state.noiseRetractionFrame = 0;
    render();

    if (
      timestamp - state.noiseRetractionStartedAt <
      NOISE_RETRACTION_DURATION
    ) {
      scheduleNoiseRetraction();
    }
  });
}

function beginNoiseRetraction(timestamp = performance.now()) {
  if (
    !state.noiseDisplayField ||
    state.noiseRetractionStartedAt !== null
  ) {
    return;
  }

  state.noiseRetractionStartedAt = timestamp;
  scheduleNoiseRetraction();
}

function noiseHighlightVisual(timestamp) {
  if (playerSpeed() > NOISE_HIGHLIGHT_MIN_SPEED) {
    const field = captureNoiseHighlight();
    return {
      field,
      originX: state.noiseDisplayOriginX,
      originY: state.noiseDisplayOriginY,
      rangeScale: 1,
      opacity: 1,
    };
  }

  if (
    !state.noiseDisplayField ||
    state.noiseRetractionStartedAt === null
  ) {
    return null;
  }

  const progress = clamp(
    (timestamp - state.noiseRetractionStartedAt) / NOISE_RETRACTION_DURATION,
    0,
    1,
  );
  const remaining = Math.pow(1 - progress, 2);

  if (progress >= 1) {
    state.noiseDisplayField = null;
    state.noiseRetractionStartedAt = null;
    return null;
  }

  return {
    field: state.noiseDisplayField,
    originX: state.noiseDisplayOriginX,
    originY: state.noiseDisplayOriginY,
    rangeScale: remaining,
    opacity: remaining,
  };
}

function noiseHighlightAlpha(energy, intensity) {
  const normalizedEnergy = clamp(energy / Math.max(intensity, 0.001), 0, 1);
  const maximumAlpha = 0.065 + intensity * 0.22;
  return normalizedEnergy * maximumAlpha;
}

function getNoiseRayEnergyAtDistance(ray, distance, initialEnergy) {
  const segments = ray.segments ?? [];

  if (!segments.length) {
    if (distance > ray.distance + 0.001) {
      return 0;
    }

    return (
      (ray.energy ?? initialEnergy) *
      Math.exp(-SOUND_DISTANCE_DECAY * distance)
    );
  }

  for (const segment of segments) {
    if (distance < segment.startDistance - 0.001) {
      continue;
    }

    if (distance <= segment.endDistance + 0.001) {
      const span = Math.max(0.001, segment.endDistance - segment.startDistance);
      const progress = clamp(
        (distance - segment.startDistance) / span,
        0,
        1,
      );
      const startEnergy = segment.startEnergy ?? initialEnergy;
      const endEnergy = segment.endEnergy ?? segment.energy ?? startEnergy;
      return startEnergy + (endEnergy - startEnergy) * progress;
    }
  }

  return 0;
}

function getNoiseGradientDistances(firstRay, secondRay, range) {
  const distances = new Set([0, range]);

  for (const ray of [firstRay, secondRay]) {
    if (!ray.segments?.length) {
      distances.add(Math.min(range, ray.distance));
      continue;
    }

    for (const segment of ray.segments) {
      distances.add(Math.min(range, segment.startDistance));
      distances.add(Math.min(range, segment.endDistance));

      if (segment.blocked) {
        distances.add(Math.min(range, segment.endDistance + 0.003));
      }
    }
  }

  return [...distances].sort((first, second) => first - second);
}

function drawNoiseHighlightSector(
  firstRay,
  secondRay,
  playerScreenX,
  playerScreenY,
  noiseField,
  originX,
  originY,
  rangeScale,
  opacity,
) {
  const outerRadius = Math.max(
    1,
    noiseField.range * state.zoom * rangeScale,
  );
  const firstDistance = Math.max(0, firstRay.distance * rangeScale);
  const secondDistance = Math.max(0, secondRay.distance * rangeScale);
  const firstX = toScreenX(
    originX + Math.cos(firstRay.angle) * firstDistance,
  );
  const firstY = toScreenY(
    originY + Math.sin(firstRay.angle) * firstDistance,
  );
  const secondX = toScreenX(
    originX + Math.cos(secondRay.angle) * secondDistance,
  );
  const secondY = toScreenY(
    originY + Math.sin(secondRay.angle) * secondDistance,
  );
  const gradient = noiseContext.createRadialGradient(
    playerScreenX,
    playerScreenY,
    0,
    playerScreenX,
    playerScreenY,
    outerRadius,
  );
  let previousOffset = -1;

  for (const distance of getNoiseGradientDistances(
    firstRay,
    secondRay,
    noiseField.range,
  )) {
    const offset = clamp(distance / noiseField.range, 0, 1);

    if (offset <= previousOffset) {
      continue;
    }

    const energy =
      (getNoiseRayEnergyAtDistance(
        firstRay,
        distance,
        noiseField.intensity,
      ) +
        getNoiseRayEnergyAtDistance(
          secondRay,
          distance,
          noiseField.intensity,
        )) /
      2;
    const alpha =
      noiseHighlightAlpha(energy, noiseField.intensity) * opacity;
    gradient.addColorStop(offset, `rgba(232, 47, 34, ${alpha})`);
    previousOffset = offset;
  }

  noiseContext.save();
  noiseContext.beginPath();
  noiseContext.moveTo(playerScreenX, playerScreenY);
  noiseContext.lineTo(firstX, firstY);
  noiseContext.lineTo(secondX, secondY);
  noiseContext.closePath();
  noiseContext.clip();
  noiseContext.fillStyle = gradient;
  noiseContext.fillRect(0, 0, state.width, state.height);
  noiseContext.restore();
}

function drawNoisePropagation(timestamp) {
  noiseContext.clearRect(0, 0, state.width, state.height);
  const visual = noiseHighlightVisual(timestamp);

  if (!visual) {
    return;
  }

  const {
    field: noiseField,
    originX,
    originY,
    rangeScale,
    opacity,
  } = visual;
  const frontier = noiseField.frontier ?? [];

  if (frontier.length < 3) {
    return;
  }

  const playerScreenX = toScreenX(originX);
  const playerScreenY = toScreenY(originY);

  noiseContext.save();
  noiseContext.globalCompositeOperation = "source-over";

  for (let index = 0; index < frontier.length; index += 1) {
    drawNoiseHighlightSector(
      frontier[index],
      frontier[(index + 1) % frontier.length],
      playerScreenX,
      playerScreenY,
      noiseField,
      originX,
      originY,
      rangeScale,
      opacity,
    );
  }

  noiseContext.restore();
}

function getAudioContext() {
  if (!state.audioEnabled) {
    return null;
  }

  const AudioContextConstructor =
    window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    return null;
  }

  try {
    if (!state.audioContext || state.audioContext.state === "closed") {
      state.audioContext = new AudioContextConstructor();
    }

    if (state.audioContext.state === "suspended") {
      const resumeResult = state.audioContext.resume();
      if (resumeResult && typeof resumeResult.catch === "function") {
        resumeResult.catch(() => {});
      }
    }

    return state.audioContext;
  } catch {
    return null;
  }
}

function playFootstepSound(profile, event) {
  const audioContext = getAudioContext();
  if (
    !audioContext ||
    typeof audioContext.createOscillator !== "function" ||
    typeof audioContext.createGain !== "function"
  ) {
    return;
  }

  try {
    const now = audioContext.currentTime;
    const gain = audioContext.createGain();
    const oscillator = audioContext.createOscillator();
    const volume = state.audioVolume * (0.018 + profile.noise * 0.032);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume), now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    const isEntityFootstep = event.source === "entity";
    const tone = isEntityFootstep ? profile.tone * 0.64 : profile.tone;
    oscillator.type = isEntityFootstep ? "sawtooth" : "triangle";
    oscillator.frequency.setValueAtTime(tone, now);
    oscillator.frequency.exponentialRampToValueAtTime(
      Math.max(38, tone * (isEntityFootstep ? 0.42 : 0.58)),
      now + 0.1,
    );
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.11);

    if (event.reflectionCount > 0) {
      const echoGain = audioContext.createGain();
      const echoOscillator = audioContext.createOscillator();
      const echoStart = now + 0.07;
      echoGain.gain.setValueAtTime(0.0001, echoStart);
      echoGain.gain.exponentialRampToValueAtTime(
        Math.max(0.0001, volume * 0.18),
        echoStart + 0.008,
      );
      echoGain.gain.exponentialRampToValueAtTime(0.0001, echoStart + 0.08);
      echoOscillator.type = isEntityFootstep ? "triangle" : "sine";
      echoOscillator.frequency.setValueAtTime(tone * 0.5, echoStart);
      echoOscillator.connect(echoGain);
      echoGain.connect(audioContext.destination);
      echoOscillator.start(echoStart);
      echoOscillator.stop(echoStart + 0.09);
    }
  } catch {
    // Audio is an enhancement; movement and the noise simulation must remain available.
  }
}

function emitNoiseAt(
  originX,
  originY,
  timestamp,
  profile,
  source,
  sourceId = null,
) {
  const propagation = buildNoisePropagation(
    originX,
    originY,
    profile,
  );
  const event = {
    id: ++state.noiseSequence,
    source,
    sourceId,
    originX,
    originY,
    timestamp,
    mode: profile.mode,
    intensity: profile.noise,
    range: profile.range,
    ...propagation,
  };

  if (source === "player") {
    state.noiseLastEvent = event;
  }
  state.noiseEvents.push(event);
  if (state.noiseEvents.length > SOUND_MAX_EVENTS) {
    state.noiseEvents.splice(0, state.noiseEvents.length - SOUND_MAX_EVENTS);
  }
  playFootstepSound(profile, event);
  return event;
}

function emitMovementNoise(timestamp = performance.now(), profile = currentMovementProfile()) {
  return emitNoiseAt(
    state.playerX,
    state.playerY,
    timestamp,
    profile,
    "player",
    "player",
  );
}

function recordMovementNoise(distance, timestamp) {
  if (distance <= 0) {
    return;
  }

  const profile = currentMovementProfile();
  state.movementNoiseDistance += distance;

  while (state.movementNoiseDistance >= profile.stepDistance) {
    state.movementNoiseDistance -= profile.stepDistance;
    emitMovementNoise(timestamp, profile);
  }
}

function entityMovementProfile(entity) {
  if (entity.state === "chase") {
    return { mode: "sprint", ...MOVEMENT_PROFILES.sprint };
  }

  return { mode: "walk", ...MOVEMENT_PROFILES.walk };
}

function recordEntityMovementNoise(entity, distance, timestamp) {
  if (distance <= 0) {
    return;
  }

  const profile = entityMovementProfile(entity);
  entity.movementNoiseDistance = (entity.movementNoiseDistance ?? 0) + distance;

  while (entity.movementNoiseDistance >= profile.stepDistance) {
    entity.movementNoiseDistance -= profile.stepDistance;
    emitNoiseAt(entity.x, entity.y, timestamp, profile, "entity", entity.id);
  }
}

function rayRectangleIntersectionDistance(
  originX,
  originY,
  directionX,
  directionY,
  left,
  top,
  right,
  bottom,
  maximumDistance,
) {
  let entryDistance = -Infinity;
  let exitDistance = Infinity;

  function intersectAxis(origin, direction, min, max) {
    if (Math.abs(direction) < 1e-9) {
      return origin >= min && origin <= max ? null : false;
    }

    const near = (min - origin) / direction;
    const far = (max - origin) / direction;
    return [Math.min(near, far), Math.max(near, far)];
  }

  const horizontal = intersectAxis(
    originX,
    directionX,
    left,
    right,
  );
  const vertical = intersectAxis(
    originY,
    directionY,
    top,
    bottom,
  );

  if (horizontal === false || vertical === false) {
    return null;
  }

  for (const interval of [horizontal, vertical]) {
    if (!interval) {
      continue;
    }

    entryDistance = Math.max(entryDistance, interval[0]);
    exitDistance = Math.min(exitDistance, interval[1]);
  }

  if (
    entryDistance > exitDistance ||
    exitDistance < 0 ||
    entryDistance > maximumDistance
  ) {
    return null;
  }

  return Math.max(0, entryDistance);
}

function nearestVisionPillarDistanceInTile(
  originX,
  originY,
  directionX,
  directionY,
  minimumDistance,
  maximumDistance,
  tileX,
  tileY,
  pillars,
) {
  let nearestDistance = null;

  for (const [pillarX, pillarY] of [
    [tileX, tileY],
    [tileX + 1, tileY],
    [tileX, tileY + 1],
    [tileX + 1, tileY + 1],
  ]) {
    if (!pillars.has(edgeKey(pillarX, pillarY))) {
      continue;
    }

    const distance = rayRectangleIntersectionDistance(
      originX,
      originY,
      directionX,
      directionY,
      pillarX - PILLAR_HALF_SIZE,
      pillarY - PILLAR_HALF_SIZE,
      pillarX + PILLAR_HALF_SIZE,
      pillarY + PILLAR_HALF_SIZE,
      maximumDistance,
    );

    if (
      distance !== null &&
      distance >= minimumDistance - 1e-9 &&
      (nearestDistance === null || distance < nearestDistance)
    ) {
      nearestDistance = distance;
    }
  }

  return nearestDistance;
}

function nearestVisionObstacleDistance(
  originX,
  originY,
  directionX,
  directionY,
  maximumDistance,
  obstacles,
) {
  const epsilon = 1e-9;
  let tileX = Math.floor(originX);
  let tileY = Math.floor(originY);
  let currentDistance = 0;
  const stepX = Math.sign(directionX);
  const stepY = Math.sign(directionY);
  const deltaDistanceX =
    stepX === 0 ? Infinity : Math.abs(1 / directionX);
  const deltaDistanceY =
    stepY === 0 ? Infinity : Math.abs(1 / directionY);
  let nextVerticalDistance =
    stepX > 0
      ? (tileX + 1 - originX) / directionX
      : stepX < 0
        ? (originX - tileX) / -directionX
        : Infinity;
  let nextHorizontalDistance =
    stepY > 0
      ? (tileY + 1 - originY) / directionY
      : stepY < 0
        ? (originY - tileY) / -directionY
        : Infinity;

  while (
    Math.min(nextVerticalDistance, nextHorizontalDistance) <=
      maximumDistance + epsilon
  ) {
    const nextCrossingDistance = Math.min(
      nextVerticalDistance,
      nextHorizontalDistance,
      maximumDistance,
    );
    const pillarDistance = nearestVisionPillarDistanceInTile(
      originX,
      originY,
      directionX,
      directionY,
      currentDistance,
      nextCrossingDistance,
      tileX,
      tileY,
      obstacles.pillars,
    );

    if (pillarDistance !== null) {
      return pillarDistance;
    }

    if (nextVerticalDistance < nextHorizontalDistance - epsilon) {
      const crossingY = originY + directionY * nextVerticalDistance;
      const wallX = stepX > 0 ? tileX + 1 : tileX;

      if (
        hasVisionVerticalWall(obstacles.verticalWalls, wallX, crossingY)
      ) {
        return nextVerticalDistance;
      }

      tileX += stepX;
      currentDistance = nextVerticalDistance;
      nextVerticalDistance += deltaDistanceX;
      continue;
    }

    if (nextHorizontalDistance < nextVerticalDistance - epsilon) {
      const crossingX = originX + directionX * nextHorizontalDistance;
      const wallY = stepY > 0 ? tileY + 1 : tileY;

      if (
        hasVisionHorizontalWall(obstacles.horizontalWalls, crossingX, wallY)
      ) {
        return nextHorizontalDistance;
      }

      tileY += stepY;
      currentDistance = nextHorizontalDistance;
      nextHorizontalDistance += deltaDistanceY;
      continue;
    }

    const crossingDistance = nextVerticalDistance;
    const crossingY = originY + directionY * crossingDistance;
    const crossingX = originX + directionX * crossingDistance;
    const wallX = stepX > 0 ? tileX + 1 : tileX;
    const wallY = stepY > 0 ? tileY + 1 : tileY;

    if (
      hasVisionVerticalWall(obstacles.verticalWalls, wallX, crossingY) ||
      hasVisionHorizontalWall(obstacles.horizontalWalls, crossingX, wallY)
    ) {
      return crossingDistance;
    }

    tileX += stepX;
    tileY += stepY;
    currentDistance = crossingDistance;
    nextVerticalDistance += deltaDistanceX;
    nextHorizontalDistance += deltaDistanceY;
  }

  const pillarDistance = nearestVisionPillarDistanceInTile(
    originX,
    originY,
    directionX,
    directionY,
    currentDistance,
    maximumDistance,
    tileX,
    tileY,
    obstacles.pillars,
  );

  return pillarDistance ?? maximumDistance;
}

function hasLineOfSightBetween(
  originX,
  originY,
  targetX,
  targetY,
  obstacles,
) {
  const deltaX = targetX - originX;
  const deltaY = targetY - originY;
  const distance = Math.hypot(deltaX, deltaY);

  if (distance <= 1e-9) {
    return true;
  }

  const obstacleDistance = nearestVisionObstacleDistance(
    originX,
    originY,
    deltaX / distance,
    deltaY / distance,
    distance,
    obstacles,
  );

  return obstacleDistance >= distance - VISION_SURFACE_OFFSET;
}

function hasLineOfSight(targetX, targetY, obstacles) {
  return hasLineOfSightBetween(
    state.playerX,
    state.playerY,
    targetX,
    targetY,
    obstacles,
  );
}

function traceVisionRay(angle, obstacles) {
  const obstacleDistance = nearestVisionObstacleDistance(
    state.playerX,
    state.playerY,
    Math.cos(angle),
    Math.sin(angle),
    VISION_RADIUS,
    obstacles,
  );

  return Math.max(0, obstacleDistance - VISION_SURFACE_OFFSET);
}

function normalizeAngle(angle) {
  const fullTurn = Math.PI * 2;
  const normalized = angle % fullTurn;
  return normalized < 0 ? normalized + fullTurn : normalized;
}

function collectVisionRayVertices(obstacles) {
  const vertices = new Map();

  function addVertex(x, y) {
    const key = `${x},${y}`;

    if (!vertices.has(key)) {
      vertices.set(key, { x, y });
    }
  }

  for (const key of obstacles.verticalWalls) {
    const [x, y] = key.split(",").map(Number);
    addVertex(x, y);
    addVertex(x, y + 1);
  }

  for (const key of obstacles.horizontalWalls) {
    const [x, y] = key.split(",").map(Number);
    addVertex(x, y);
    addVertex(x + 1, y);
  }

  for (const key of obstacles.pillars) {
    const [x, y] = key.split(",").map(Number);
    addVertex(x - PILLAR_HALF_SIZE, y - PILLAR_HALF_SIZE);
    addVertex(x + PILLAR_HALF_SIZE, y - PILLAR_HALF_SIZE);
    addVertex(x + PILLAR_HALF_SIZE, y + PILLAR_HALF_SIZE);
    addVertex(x - PILLAR_HALF_SIZE, y + PILLAR_HALF_SIZE);
  }

  return vertices.values();
}

function buildVisibilityRays(obstacles) {
  const angles = new Map();

  function addAngle(angle) {
    const normalized = normalizeAngle(angle);
    const key = Math.round(normalized * 1e8);

    if (!angles.has(key)) {
      angles.set(key, normalized);
    }
  }

  for (let index = 0; index < VISION_BASE_RAY_COUNT; index += 1) {
    addAngle((index / VISION_BASE_RAY_COUNT) * Math.PI * 2);
  }

  for (const vertex of collectVisionRayVertices(obstacles)) {
    const deltaX = vertex.x - state.playerX;
    const deltaY = vertex.y - state.playerY;

    if (Math.hypot(deltaX, deltaY) > VISION_RADIUS + 1) {
      continue;
    }

    const angle = Math.atan2(deltaY, deltaX);
    addAngle(angle - VISION_VERTEX_RAY_OFFSET);
    addAngle(angle + VISION_VERTEX_RAY_OFFSET);
  }

  return [...angles.values()]
    .sort((first, second) => first - second)
    .map((angle) => ({
      angle,
      distance: traceVisionRay(angle, obstacles),
    }));
}

function updateVisibility(force = false) {
  if (state.perspectiveMode) {
    return;
  }

  const playerTileX = Math.floor(state.playerX);
  const playerTileY = Math.floor(state.playerY);
  const positionX = Math.round(state.playerX * 4);
  const positionY = Math.round(state.playerY * 4);
  const signature = `${state.seedHash}|${CHUNK_SIZE}|${positionX},${positionY}`;

  if (!force && signature === state.visibilitySignature) {
    return;
  }

  const obstacles = collectVisionObstacles(playerTileX, playerTileY);
  const visibilityRays = buildVisibilityRays(obstacles);
  const visibleTiles = new Set();
  const minX = playerTileX - VISION_RADIUS;
  const maxX = playerTileX + VISION_RADIUS;
  const minY = playerTileY - VISION_RADIUS;
  const maxY = playerTileY + VISION_RADIUS;

  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const targetX = x + 0.5;
      const targetY = y + 0.5;

      if (
        Math.hypot(targetX - state.playerX, targetY - state.playerY) >
        VISION_RADIUS + 0.45
      ) {
        continue;
      }

      if (
        (x === playerTileX && y === playerTileY) ||
        hasLineOfSight(targetX, targetY, obstacles)
      ) {
        const key = visibilityTileKey(x, y);
        visibleTiles.add(key);
        rememberExploredTile(x, y);
      }
    }
  }

  state.visibleTiles = visibleTiles;
  state.visibilityRays = visibilityRays;
  state.visibilitySignature = signature;
}

function drawExplorationTransition(x, y, direction) {
  const left = toScreenX(x);
  const top = toScreenY(y);
  const size = state.zoom;
  let gradient;
  let transitionLeft = left;
  let transitionTop = top;
  let transitionWidth = size;
  let transitionHeight = size;

  if (direction === "east") {
    gradient = fogContext.createLinearGradient(
      left + size,
      top,
      left + size * 2,
      top,
    );
    transitionLeft = left + size;
  } else if (direction === "west") {
    gradient = fogContext.createLinearGradient(
      left,
      top,
      left - size,
      top,
    );
    transitionLeft = left - size;
  } else if (direction === "south") {
    gradient = fogContext.createLinearGradient(
      left,
      top + size,
      left,
      top + size * 2,
    );
    transitionTop = top + size;
  } else {
    gradient = fogContext.createLinearGradient(
      left,
      top,
      left,
      top - size,
    );
    transitionTop = top - size;
  }

  gradient.addColorStop(0, `rgba(0, 0, 0, ${EXPLORED_FOG_CLEAR_ALPHA})`);
  gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
  fogContext.fillStyle = gradient;
  fogContext.fillRect(
    transitionLeft,
    transitionTop,
    transitionWidth,
    transitionHeight,
  );
}

function getVisionRayScreenPoint(ray, distance = ray.distance) {
  return {
    x: toScreenX(state.playerX + Math.cos(ray.angle) * distance),
    y: toScreenY(state.playerY + Math.sin(ray.angle) * distance),
  };
}

function drawVisibleVisionFan() {
  if (state.visibilityRays.length < 3) {
    return;
  }

  const playerScreenX = toScreenX(state.playerX);
  const playerScreenY = toScreenY(state.playerY);

  function traceVisionFanPath() {
    fogContext.beginPath();
    fogContext.moveTo(playerScreenX, playerScreenY);

    for (const ray of state.visibilityRays) {
      const point = getVisionRayScreenPoint(ray);
      fogContext.lineTo(point.x, point.y);
    }

    fogContext.closePath();
  }

  fogContext.fillStyle = "#000000";
  traceVisionFanPath();
  fogContext.fill();
  fogContext.save();
  fogContext.globalCompositeOperation = "source-over";
  traceVisionFanPath();
  fogContext.clip();

  const outerRadius = state.zoom * VISION_RADIUS;
  const innerRadius = Math.max(
    0,
    state.zoom * (VISION_RADIUS - VISION_EDGE_FADE_DISTANCE),
  );
  const gradient = fogContext.createRadialGradient(
    playerScreenX,
    playerScreenY,
    innerRadius,
    playerScreenX,
    playerScreenY,
    outerRadius,
  );
  gradient.addColorStop(0, "rgba(0, 0, 0, 0)");
  gradient.addColorStop(1, `rgba(0, 0, 0, ${EXPLORED_FOG_OPACITY})`);
  fogContext.fillStyle = gradient;
  fogContext.fillRect(0, 0, state.width, state.height);
  fogContext.restore();
}

function drawFogOfWar(bounds) {
  fogContext.clearRect(0, 0, state.width, state.height);

  if (state.perspectiveMode) {
    return;
  }

  updateVisibility();
  fogContext.save();
  fogContext.fillStyle = "#000000";
  fogContext.fillRect(0, 0, state.width, state.height);
  fogContext.globalCompositeOperation = "destination-out";

  for (let y = bounds.top; y <= bounds.bottom; y += 1) {
    for (let x = bounds.left; x <= bounds.right; x += 1) {
      if (!state.exploredTiles.has(visibilityTileKey(x, y))) {
        continue;
      }

      fogContext.fillStyle = `rgba(0, 0, 0, ${EXPLORED_FOG_CLEAR_ALPHA})`;
      fogContext.fillRect(
        toScreenX(x),
        toScreenY(y),
        state.zoom,
        state.zoom,
      );
    }
  }

  for (let y = bounds.top; y <= bounds.bottom; y += 1) {
    for (let x = bounds.left; x <= bounds.right; x += 1) {
      if (!state.exploredTiles.has(visibilityTileKey(x, y))) {
        continue;
      }

      const neighbors = [
        [x - 1, y, "west"],
        [x + 1, y, "east"],
        [x, y - 1, "north"],
        [x, y + 1, "south"],
      ];

      for (const [neighborX, neighborY, direction] of neighbors) {
        if (!state.exploredTiles.has(visibilityTileKey(neighborX, neighborY))) {
          drawExplorationTransition(x, y, direction);
        }
      }
    }
  }

  drawVisibleVisionFan();
  fogContext.restore();
}

function clearStaticChunkLayerCache() {
  for (const layer of state.staticChunkLayerCache.values()) {
    layer.canvas.close?.();
  }

  state.staticChunkLayerCache.clear();
  state.staticChunkLayerPixels = 0;
}

function staticLayerConfigSignature() {
  return [
    state.seedHash,
    CHUNK_SIZE,
    ...BIOME_TYPES.map((type) => state.biomeWeights[type] ?? 0),
    ...BIOME_TYPES.map((type) => state.biomeSizeLevels[type] ?? 0),
  ].join("|");
}

function getStableStaticLayerZoom() {
  const roundedZoom = Math.round(state.zoom);

  if (
    state.zoomAnimationFrame ||
    Math.abs(state.zoom - roundedZoom) > 0.001 ||
    (typeof OffscreenCanvas !== "function" &&
      typeof document.createElement !== "function")
  ) {
    return 0;
  }

  return roundedZoom;
}

function createStaticLayerCanvas(pixelWidth, pixelHeight) {
  if (typeof OffscreenCanvas === "function") {
    return new OffscreenCanvas(pixelWidth, pixelHeight);
  }

  const layerCanvas = document.createElement("canvas");
  layerCanvas.width = pixelWidth;
  layerCanvas.height = pixelHeight;
  return layerCanvas;
}

function drawStaticLight(targetContext, light, originX, originY, zoom) {
  const x = (light.x + 0.5 - originX) * zoom;
  const y = (light.y + 0.5 - originY) * zoom;
  const width = Math.max(5, zoom * 0.72);
  const height = Math.max(3, zoom * 0.22);
  targetContext.fillStyle = `rgba(255, 247, 184, ${light.intensity * 0.24})`;
  targetContext.fillRect(x - width / 2, y - height / 2, width, height);
  targetContext.fillStyle = `rgba(255, 255, 211, ${light.intensity})`;
  targetContext.fillRect(
    x - width * 0.38,
    y - height * 0.23,
    width * 0.76,
    Math.max(1, height * 0.45),
  );
}

function createStaticChunkLayer(chunkX, chunkY, zoom, pixelWidth, pixelHeight) {
  const layerCanvas = createStaticLayerCanvas(pixelWidth, pixelHeight);
  const layerContext = layerCanvas.getContext("2d");
  const originX = chunkToWorldOrigin(chunkX);
  const originY = chunkToWorldOrigin(chunkY);

  layerContext.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

  for (let localY = 0; localY < CHUNK_SIZE; localY += 1) {
    for (let localX = 0; localX < CHUNK_SIZE; localX += 1) {
      const worldX = originX + localX;
      const worldY = originY + localY;
      const layerX = localX * zoom;
      const layerY = localY * zoom;
      layerContext.fillStyle = getFloorColor(worldX, worldY);
      layerContext.fillRect(layerX, layerY, zoom + 0.75, zoom + 0.75);

      if (zoom > 18) {
        const speckle = hashText(`${state.seedHash}|fibre|${worldX}|${worldY}`);
        layerContext.fillStyle =
          speckle % 3 === 0
            ? "rgba(78, 71, 24, 0.11)"
            : "rgba(255, 244, 143, 0.07)";
        layerContext.fillRect(
          layerX + zoom * 0.16,
          layerY + zoom * 0.26,
          zoom * 0.5,
          Math.max(1, zoom * 0.035),
        );
      }
    }
  }

  for (const light of getChunkPlan(chunkX, chunkY).lights) {
    drawStaticLight(layerContext, light, originX, originY, zoom);
  }

  return layerCanvas;
}

function getStaticChunkLayer(chunkX, chunkY, zoom) {
  const pixelWidth = Math.ceil(CHUNK_SIZE * zoom * state.dpr);
  const pixelHeight = Math.ceil(CHUNK_SIZE * zoom * state.dpr);
  const pixels = pixelWidth * pixelHeight;
  const key = `${staticLayerConfigSignature()}|${chunkX},${chunkY}|${zoom}|${state.dpr}`;
  const cached = state.staticChunkLayerCache.get(key);

  if (cached) {
    state.staticChunkLayerCache.delete(key);
    state.staticChunkLayerCache.set(key, cached);
    return cached.canvas;
  }

  const canvas = createStaticChunkLayer(
    chunkX,
    chunkY,
    zoom,
    pixelWidth,
    pixelHeight,
  );

  if (pixels > MAX_CACHED_STATIC_LAYER_PIXELS) {
    return canvas;
  }

  while (
    state.staticChunkLayerCache.size >= MAX_CACHED_STATIC_LAYERS ||
    state.staticChunkLayerPixels + pixels > MAX_CACHED_STATIC_LAYER_PIXELS
  ) {
    const oldestKey = state.staticChunkLayerCache.keys().next().value;
    const oldest = state.staticChunkLayerCache.get(oldestKey);
    state.staticChunkLayerCache.delete(oldestKey);
    state.staticChunkLayerPixels -= oldest.pixels;
    oldest.canvas.close?.();
  }

  state.staticChunkLayerCache.set(key, { canvas, pixels });
  state.staticChunkLayerPixels += pixels;
  return canvas;
}

function drawGrid(bounds) {
  const gridAlpha = state.zoom > 24 ? 0.075 : 0.035;

  context.strokeStyle = `rgba(72, 66, 25, ${gridAlpha})`;
  context.lineWidth = 1;
  context.beginPath();

  for (let x = bounds.left; x <= bounds.right + 1; x += 1) {
    const screenX = Math.round(toScreenX(x)) + 0.5;
    context.moveTo(screenX, 0);
    context.lineTo(screenX, state.height);
  }

  for (let y = bounds.top; y <= bounds.bottom + 1; y += 1) {
    const screenY = Math.round(toScreenY(y)) + 0.5;
    context.moveTo(0, screenY);
    context.lineTo(state.width, screenY);
  }

  context.stroke();
}

function drawFloor(bounds) {
  const cachedZoom = getStableStaticLayerZoom();

  if (cachedZoom) {
    const minChunkX = worldToChunk(bounds.left);
    const maxChunkX = worldToChunk(bounds.right);
    const minChunkY = worldToChunk(bounds.top);
    const maxChunkY = worldToChunk(bounds.bottom);

    for (let chunkY = minChunkY; chunkY <= maxChunkY; chunkY += 1) {
      for (let chunkX = minChunkX; chunkX <= maxChunkX; chunkX += 1) {
        const originX = chunkToWorldOrigin(chunkX);
        const originY = chunkToWorldOrigin(chunkY);
        const layer = getStaticChunkLayer(chunkX, chunkY, cachedZoom);
        context.drawImage(
          layer,
          toScreenX(originX),
          toScreenY(originY),
          CHUNK_SIZE * cachedZoom,
          CHUNK_SIZE * cachedZoom,
        );
      }
    }

    drawGrid(bounds);
    return true;
  }

  for (let y = bounds.top; y <= bounds.bottom; y += 1) {
    for (let x = bounds.left; x <= bounds.right; x += 1) {
      const screenX = toScreenX(x);
      const screenY = toScreenY(y);
      context.fillStyle = getFloorColor(x, y);
      context.fillRect(screenX, screenY, state.zoom + 0.75, state.zoom + 0.75);

      if (state.zoom > 18) {
        const speckle = hashText(`${state.seedHash}|fibre|${x}|${y}`);
        context.fillStyle =
          speckle % 3 === 0
            ? "rgba(78, 71, 24, 0.11)"
            : "rgba(255, 244, 143, 0.07)";
        context.fillRect(
          screenX + state.zoom * 0.16,
          screenY + state.zoom * 0.26,
          state.zoom * 0.5,
          Math.max(1, state.zoom * 0.035),
        );
      }
    }
  }

  drawGrid(bounds);
  return false;
}

function drawLights(bounds) {
  const minChunkX = worldToChunk(bounds.left);
  const maxChunkX = worldToChunk(bounds.right);
  const minChunkY = worldToChunk(bounds.top);
  const maxChunkY = worldToChunk(bounds.bottom);

  for (let chunkY = minChunkY; chunkY <= maxChunkY; chunkY += 1) {
    for (let chunkX = minChunkX; chunkX <= maxChunkX; chunkX += 1) {
      const plan = getChunkPlan(chunkX, chunkY);

      for (const light of plan.lights) {
        if (
          light.x < bounds.left ||
          light.x > bounds.right ||
          light.y < bounds.top ||
          light.y > bounds.bottom
        ) {
          continue;
        }

        drawStaticLight(
          context,
          light,
          state.cameraX - state.width / (2 * state.zoom),
          state.cameraY - state.height / (2 * state.zoom),
          state.zoom,
        );
      }
    }
  }
}

function drawWallSegment(x1, y1, x2, y2) {
  const screenX1 = toScreenX(x1);
  const screenY1 = toScreenY(y1);
  const screenX2 = toScreenX(x2);
  const screenY2 = toScreenY(y2);
  const outerWidth = clamp(state.zoom * 0.29, 4, 18);
  const innerWidth = Math.max(2, outerWidth * 0.63);

  context.lineCap = "square";
  context.strokeStyle = "rgba(45, 43, 22, 0.56)";
  context.lineWidth = outerWidth + 3;
  context.beginPath();
  context.moveTo(screenX1 + 1.2, screenY1 + 1.8);
  context.lineTo(screenX2 + 1.2, screenY2 + 1.8);
  context.stroke();

  context.strokeStyle = "#4b4928";
  context.lineWidth = outerWidth;
  context.beginPath();
  context.moveTo(screenX1, screenY1);
  context.lineTo(screenX2, screenY2);
  context.stroke();

  context.strokeStyle = "#e2cf58";
  context.lineWidth = innerWidth;
  context.beginPath();
  context.moveTo(screenX1, screenY1);
  context.lineTo(screenX2, screenY2);
  context.stroke();

  context.strokeStyle = "rgba(255, 246, 154, 0.56)";
  context.lineWidth = Math.max(1, innerWidth * 0.12);
  context.beginPath();
  context.moveTo(screenX1 - 0.4, screenY1 - 0.4);
  context.lineTo(screenX2 - 0.4, screenY2 - 0.4);
  context.stroke();
}

function drawPillar(x, y, standalone = false) {
  const screenX = toScreenX(x);
  const screenY = toScreenY(y);
  const size = standalone
    ? clamp(state.zoom * 0.42, 7, 21)
    : clamp(state.zoom * 0.31, 5, 17);
  const half = size / 2;

  context.fillStyle = "rgba(37, 38, 22, 0.42)";
  context.fillRect(screenX - half + 2, screenY - half + 3, size, size);
  context.fillStyle = "#4b4928";
  context.fillRect(screenX - half, screenY - half, size, size);
  context.fillStyle = "#e2cf58";
  context.fillRect(
    screenX - half + size * 0.19,
    screenY - half + size * 0.17,
    size * 0.56,
    size * 0.52,
  );
}

function isWallVertex(x, y) {
  return (
    hasHorizontalWall(x - 1, y) ||
    hasHorizontalWall(x, y) ||
    hasVerticalWall(x, y - 1) ||
    hasVerticalWall(x, y)
  );
}

function getVisibleFreePillars(bounds) {
  const pillars = new Map();
  const minChunkX = worldToChunk(bounds.left);
  const maxChunkX = worldToChunk(bounds.right);
  const minChunkY = worldToChunk(bounds.top);
  const maxChunkY = worldToChunk(bounds.bottom);

  for (let chunkY = minChunkY; chunkY <= maxChunkY; chunkY += 1) {
    for (let chunkX = minChunkX; chunkX <= maxChunkX; chunkX += 1) {
      const plan = getChunkPlan(chunkX, chunkY);
      if (plan.regionProfile.type !== "columns") {
        continue;
      }

      for (const key of plan.freePillars) {
        const [x, y] = key.split(",").map(Number);
        if (
          x >= bounds.left &&
          x <= bounds.right + 1 &&
          y >= bounds.top &&
          y <= bounds.bottom + 1 &&
          !isWallVertex(x, y)
        ) {
          pillars.set(key, { x, y });
        }
      }
    }
  }

  return pillars;
}

function getAdjacentChunkCoordinates(x, y) {
  return [
    [worldToChunk(x), worldToChunk(y)],
    [worldToChunk(x - 1), worldToChunk(y)],
    [worldToChunk(x), worldToChunk(y - 1)],
    [worldToChunk(x - 1), worldToChunk(y - 1)],
  ];
}

function isFreePillarVertex(x, y) {
  const key = edgeKey(x, y);

  return (
    !isWallVertex(x, y) &&
    getAdjacentChunkCoordinates(x, y).some(([chunkX, chunkY]) =>
      getChunkPlan(chunkX, chunkY).freePillars.has(key),
    )
  );
}

function isPillarVertex(x, y) {
  return isFreePillarVertex(x, y);
}

function circleTouchesRectangle(
  centerX,
  centerY,
  left,
  top,
  right,
  bottom,
  radius = PLAYER_RADIUS,
) {
  const nearestX = clamp(
    centerX,
    left,
    right,
  );
  const nearestY = clamp(
    centerY,
    top,
    bottom,
  );
  const distanceX = centerX - nearestX;
  const distanceY = centerY - nearestY;

  return (
    distanceX * distanceX + distanceY * distanceY <=
    radius * radius
  );
}

function circleTouchesPillar(centerX, centerY, pillarX, pillarY, radius = PLAYER_RADIUS) {
  return circleTouchesRectangle(
    centerX,
    centerY,
    pillarX - PILLAR_HALF_SIZE,
    pillarY - PILLAR_HALF_SIZE,
    pillarX + PILLAR_HALF_SIZE,
    pillarY + PILLAR_HALF_SIZE,
    radius,
  );
}

function touchesPillar(centerX, centerY, radius = PLAYER_RADIUS) {
  const reach = PILLAR_HALF_SIZE + radius;
  const minX = Math.floor(centerX - reach);
  const maxX = Math.ceil(centerX + reach);
  const minY = Math.floor(centerY - reach);
  const maxY = Math.ceil(centerY + reach);

  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      if (
        isPillarVertex(x, y) &&
        circleTouchesPillar(centerX, centerY, x, y, radius)
      ) {
        return true;
      }
    }
  }

  return false;
}

function touchesWall(centerX, centerY, radius = PLAYER_RADIUS) {
  const reach = radius + WALL_HALF_THICKNESS;
  const minX = Math.floor(centerX - reach);
  const maxX = Math.ceil(centerX + reach);
  const minY = Math.floor(centerY - reach);
  const maxY = Math.ceil(centerY + reach);

  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      if (
        hasVerticalWall(x, y) &&
        circleTouchesRectangle(
          centerX,
          centerY,
          x - WALL_HALF_THICKNESS,
          y - WALL_HALF_THICKNESS,
          x + WALL_HALF_THICKNESS,
          y + 1 + WALL_HALF_THICKNESS,
          radius,
        )
      ) {
        return true;
      }

      if (
        hasHorizontalWall(x, y) &&
        circleTouchesRectangle(
          centerX,
          centerY,
          x - WALL_HALF_THICKNESS,
          y - WALL_HALF_THICKNESS,
          x + 1 + WALL_HALF_THICKNESS,
          y + WALL_HALF_THICKNESS,
          radius,
        )
      ) {
        return true;
      }
    }
  }

  return false;
}

function touchesSolid(centerX, centerY, radius = PLAYER_RADIUS) {
  return (
    touchesWall(centerX, centerY, radius) ||
    touchesPillar(centerX, centerY, radius)
  );
}

function resolveSolidAxisMovement(start, target, fixed, axis, radius = PLAYER_RADIUS) {
  const intersects = (value) =>
    axis === "x"
      ? touchesSolid(value, fixed, radius)
      : touchesSolid(fixed, value, radius);

  if (!intersects(target)) {
    return { value: target, blocked: false };
  }

  let low = 0;
  let high = 1;
  for (let index = 0; index < 12; index += 1) {
    const progress = (low + high) / 2;
    const value = start + (target - start) * progress;

    if (intersects(value)) {
      high = progress;
    } else {
      low = progress;
    }
  }

  return {
    value: start + (target - start) * low,
    blocked: true,
  };
}

function drawWallsAndColumns(bounds) {
  const hidePillars = state.zoom <= PILLAR_HIDE_ZOOM;
  let wallCount = 0;

  for (let y = bounds.top; y <= bounds.bottom + 1; y += 1) {
    for (let x = bounds.left; x <= bounds.right; x += 1) {
      if (hasHorizontalWall(x, y)) {
        drawWallSegment(x, y, x + 1, y);
        wallCount += 1;
      }
    }
  }

  for (let y = bounds.top; y <= bounds.bottom; y += 1) {
    for (let x = bounds.left; x <= bounds.right + 1; x += 1) {
      if (hasVerticalWall(x, y)) {
        drawWallSegment(x, y, x, y + 1);
        wallCount += 1;
      }
    }
  }

  let freePillarCount = 0;
  if (!hidePillars) {
    for (const pillar of getVisibleFreePillars(bounds).values()) {
      drawPillar(pillar.x, pillar.y, true);
      freePillarCount += 1;
    }
  }

  state.renderWallCount = wallCount;
  state.renderFreePillarCount = freePillarCount;
}

function drawEntityVision(entity) {
  if (entity.kind === "purple") {
    return;
  }

  const rays = entity.vision?.rays ?? [];
  if (rays.length < 2) {
    return;
  }

  const centerX = toScreenX(entity.x);
  const centerY = toScreenY(entity.y);
  const endPoint = (ray) => ({
    x: toScreenX(entity.x + Math.cos(ray.angle) * ray.distance),
    y: toScreenY(entity.y + Math.sin(ray.angle) * ray.distance),
  });

  context.save();
  context.beginPath();
  context.moveTo(centerX, centerY);
  for (const ray of rays) {
    const point = endPoint(ray);
    context.lineTo(point.x, point.y);
  }
  context.closePath();
  context.fillStyle =
    entity.state === "chase"
      ? "rgba(238, 48, 38, 0.18)"
      : "rgba(213, 47, 38, 0.12)";
  context.fill();
  context.strokeStyle =
    entity.state === "chase"
      ? "rgba(255, 129, 91, 0.62)"
      : "rgba(255, 100, 80, 0.38)";
  context.lineWidth = Math.max(1, state.zoom * 0.045);
  context.beginPath();
  context.moveTo(centerX, centerY);
  const firstPoint = endPoint(rays[0]);
  const lastPoint = endPoint(rays.at(-1));
  context.lineTo(firstPoint.x, firstPoint.y);
  context.moveTo(centerX, centerY);
  context.lineTo(lastPoint.x, lastPoint.y);
  context.stroke();
  context.restore();
}

function drawEntity(entity) {
  if (!isEntityVisibleToPlayer(entity)) {
    return;
  }

  const x = toScreenX(entity.x);
  const y = toScreenY(entity.y);
  const radius = clamp(state.zoom * entity.radius, 5, 14);
  const facingX = Math.cos(entity.facing) * radius * 0.34;
  const facingY = Math.sin(entity.facing) * radius * 0.34;

  const isPurple = entity.kind === "purple";
  context.fillStyle = isPurple
    ? "rgba(28, 10, 54, 0.46)"
    : "rgba(46, 11, 10, 0.42)";
  context.beginPath();
  context.arc(x + 2, y + 3, radius + 2, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = isPurple
    ? entity.state === "chase"
      ? "#a64dff"
      : "#7136b9"
    : entity.state === "chase"
      ? "#f03a31"
      : "#c8322d";
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = isPurple ? "#e4bcff" : "#ffb1a0";
  context.beginPath();
  context.arc(x + facingX, y + facingY, Math.max(1.5, radius * 0.24), 0, Math.PI * 2);
  context.fill();
}

function drawEntityVisions() {
  for (const entity of state.entities) {
    if (isEntityVisibleToPlayer(entity)) {
      drawEntityVision(entity);
    }
  }
}

function drawExitHighlights(bounds) {
  for (const exit of getExitsWithinBounds(bounds)) {
    if (
      exit.x + 1 < bounds.left ||
      exit.x > bounds.right ||
      exit.y + 1 < bounds.top ||
      exit.y > bounds.bottom
    ) {
      continue;
    }

    const x = toScreenX(exit.x);
    const y = toScreenY(exit.y);
    const size = state.zoom * 2;
    const glow = context.createRadialGradient(
      x + size / 2,
      y + size / 2,
      0,
      x + size / 2,
      y + size / 2,
      size * 0.75,
    );
    glow.addColorStop(0, "rgba(134, 255, 151, 0.62)");
    glow.addColorStop(1, "rgba(56, 216, 94, 0.08)");
    context.fillStyle = glow;
    context.fillRect(x - size * 0.18, y - size * 0.18, size * 1.36, size * 1.36);
    context.fillStyle = "rgba(57, 201, 91, 0.44)";
    context.fillRect(x, y, size, size);
    context.strokeStyle = "rgba(205, 255, 205, 0.9)";
    context.lineWidth = Math.max(1, state.zoom * 0.055);
    context.strokeRect(x + 0.5, y + 0.5, Math.max(0, size - 1), Math.max(0, size - 1));
  }
}

function drawGroundItem(item) {
  if (!isGroundItemVisible(item)) {
    return;
  }
  const config = getItemConfig(item);
  if (!config) {
    return;
  }
  const x = toScreenX(item.x);
  const y = toScreenY(item.y);
  const size = clamp(state.zoom * config.size, 5, 20);
  const half = size / 2;
  context.save();
  if (config.glowColor) {
    const glowRadius = Math.max(size * 2.3, 14);
    const glow = context.createRadialGradient(
      x,
      y,
      Math.max(1, size * 0.15),
      x,
      y,
      glowRadius,
    );
    glow.addColorStop(0, config.glowColor);
    glow.addColorStop(0.38, "rgba(255, 215, 90, 0.48)");
    glow.addColorStop(1, "rgba(255, 215, 90, 0)");
    context.fillStyle = glow;
    context.fillRect(
      x - glowRadius,
      y - glowRadius,
      glowRadius * 2,
      glowRadius * 2,
    );
  }
  context.fillStyle = "rgba(20, 17, 14, 0.32)";
  context.fillRect(x - half + 2, y - half + 3, size, size);
  context.fillStyle = config.color;
  context.fillRect(x - half, y - half, size, size);
  context.strokeStyle =
    state.hoveredGroundItem?.id === item.id
      ? "#ffffff"
      : config.glowColor ?? "rgba(255, 255, 255, 0.68)";
  context.lineWidth =
    state.hoveredGroundItem?.id === item.id
      ? Math.max(2, state.zoom * 0.065)
      : Math.max(1, state.zoom * 0.035);
  context.strokeRect(
    x - half + 0.5,
    y - half + 0.5,
    Math.max(0, size - 1),
    Math.max(0, size - 1),
  );
  context.restore();
}

function drawGroundItems(bounds) {
  for (const item of getGroundItemsWithinBounds(bounds)) {
    drawGroundItem(item);
  }
}

function drawExitPrompt() {
  if (state.playerDead || state.playerEscaped) {
    return;
  }

  const target = currentInteractionTarget();
  if (!target) {
    return;
  }
  const config =
    target.type === "item" ? getItemConfig(target.item) : null;
  const text =
    target.type === "exit"
      ? t("exitPrompt")
      : `${t("pickupPrompt")} ${t(config.nameKey)}`;
  const x = toScreenX(state.playerX);
  const y = toScreenY(state.playerY) - Math.max(26, state.zoom * 0.9);
  context.save();
  context.font = "700 11px SFMono-Regular, Consolas, monospace";
  context.textAlign = "center";
  context.textBaseline = "middle";
  const width = (context.measureText?.(text)?.width ?? text.length * 7.2) + 18;
  context.fillStyle =
    target.type === "exit"
      ? "rgba(6, 41, 18, 0.86)"
      : "rgba(10, 22, 42, 0.9)";
  context.fillRect(x - width / 2, y - 12, width, 24);
  context.strokeStyle =
    target.type === "exit"
      ? "rgba(154, 255, 166, 0.82)"
      : config.glowColor ?? config.color;
  context.strokeRect(x - width / 2 + 0.5, y - 11.5, width - 1, 23);
  context.fillStyle = target.type === "exit" ? "#e0ffdf" : "#f2f7ff";
  context.fillText(text, x, y);
  context.restore();
}

function drawExitGuidance() {
  if (!state.exitGuidance || state.playerDead || state.playerEscaped) {
    return;
  }

  const exit = getNearestExit();
  if (!exit) {
    return;
  }

  const startX = toScreenX(state.playerX);
  const startY = toScreenY(state.playerY);
  const targetX = toScreenX(exit.targetX);
  const targetY = toScreenY(exit.targetY);
  const deltaX = targetX - startX;
  const deltaY = targetY - startY;
  const distance = Math.hypot(deltaX, deltaY);
  if (distance < 0.001) {
    return;
  }

  const visibleDistance = Math.min(
    distance,
    Math.max(state.width, state.height) * 0.78,
  );
  const endX = startX + (deltaX / distance) * visibleDistance;
  const endY = startY + (deltaY / distance) * visibleDistance;

  context.save();
  context.strokeStyle = "rgba(143, 255, 161, 0.86)";
  context.lineWidth = Math.max(1.5, state.zoom * 0.07);
  context.setLineDash([
    Math.max(5, state.zoom * 0.22),
    Math.max(4, state.zoom * 0.16),
  ]);
  context.lineDashOffset = -performance.now() * 0.015;
  context.beginPath();
  context.moveTo(startX, startY);
  context.lineTo(endX, endY);
  context.stroke();
  context.setLineDash([]);
  context.fillStyle = "#d8ffdc";
  context.beginPath();
  context.arc(endX, endY, Math.max(3, state.zoom * 0.13), 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawPlayer() {
  const x = toScreenX(state.playerX);
  const y = toScreenY(state.playerY);
  const radius = clamp(state.zoom * 0.19, 4, 12);

  context.fillStyle = "rgba(9, 25, 25, 0.35)";
  context.beginPath();
  context.arc(x + 2, y + 3, radius + 2, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#103d3c";
  context.beginPath();
  context.arc(x, y, radius + 1.5, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#5ee2ca";
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#eaffd6";
  context.beginPath();
  context.arc(x - radius * 0.25, y - radius * 0.25, Math.max(1.3, radius * 0.27), 0, Math.PI * 2);
  context.fill();
}

function updateReadouts(bounds) {
  const chunkX = worldToChunk(Math.floor(state.playerX));
  const chunkY = worldToChunk(Math.floor(state.playerY));
  const zone = getRegionProfileForChunk(chunkX, chunkY);
  const profile = currentMovementProfile();
  const latestNoise =
    state.noiseLastEvent &&
    performance.now() - state.noiseLastEvent.timestamp < SOUND_EVENT_LIFETIME
      ? state.noiseLastEvent
      : null;
  const formatCoordinate = (value) =>
    `${value >= 0 ? "+" : "-"}${Math.abs(value).toFixed(2).padStart(5, "0")}`;

  coordinateReadout.textContent = `X ${formatCoordinate(state.playerX)} / Y ${formatCoordinate(state.playerY)}`;
  nearbyReadout.textContent =
    state.language === "zh"
      ? `${state.renderWallCount} ${t("walls")} / ${state.renderFreePillarCount} ${t("columns")}`
      : `${state.renderWallCount} ${t("walls")} / ${state.renderFreePillarCount} ${t("columns")}`;
  seedReadout.textContent = state.seed;
  positionReadout.textContent = `${formatCoordinate(state.playerX)}, ${formatCoordinate(state.playerY)}`;
  chunkReadout.textContent = `${formatSignedCoordinate(chunkX)}, ${formatSignedCoordinate(chunkY)}`;
  regionReadout.textContent = `${formatSignedCoordinate(zone.regionX)}, ${formatSignedCoordinate(zone.regionY)}`;
  zoneReadout.textContent = formatZone(zone);
  hoverZoneReadout.textContent = state.hover
    ? formatZone(state.hover.profile)
    : "--";
  zoomReadout.textContent = `${Math.round((state.zoom / INITIAL_ZOOM) * 100)}% / ${Math.round(state.zoom)} px`;
  viewportReadout.textContent = `${state.renderTileWidth} x ${state.renderTileHeight} ${t("tiles")}`;
  const nearestExit = getNearestExit();
  nearestExitReadout.textContent = nearestExit
    ? `X ${formatSignedCoordinate(nearestExit.x)} / Y ${formatSignedCoordinate(nearestExit.y)} / ${nearestExit.distance.toFixed(0)} ${t("tiles")}`
    : "--";
  wallStatsReadout.textContent = `${state.renderWallCount} ${t("walls")} / ${state.renderFreePillarCount} ${t("columns")}`;
  performanceReadout.textContent = `${state.renderDurationMs.toFixed(1)} ms / ${Math.round(state.renderActualFps)} FPS / ${state.chunkCache.size} ${t("cache")}`;
  renderRateReadout.textContent = `${renderRateLabel()} / ${Math.round(state.renderActualFps) || "--"} FPS`;
  movementReadout.textContent = `${movementModeLabel(profile.mode)} / ${Math.round(profile.speedMultiplier * 100)}%`;
  const noisePercent = Math.round(
    (latestNoise?.intensity ?? profile.noise) * 100,
  );
  const noiseRange = (latestNoise?.range ?? profile.range).toFixed(1);
  const wallHitCount = latestNoise?.wallHits ?? 0;
  const echoCount = latestNoise?.reflectionCount ?? 0;
  noiseReadout.textContent =
    state.language === "zh"
      ? `${noisePercent}% / ${noiseRange}格 / 墙${wallHitCount} / 反${echoCount}`
      : `${noisePercent}% / ${noiseRange}T / W${wallHitCount} / E${echoCount}`;

  canvas.setAttribute(
    "aria-label",
    `${zoneLabel(zone.type)}: ${state.playerX}, ${state.playerY}`,
  );
}

function renderNow(timestamp) {
  if (!state.width || !state.height) {
    return;
  }

  if (state.lastRenderTimestamp) {
    const instantaneousFps = 1000 / Math.max(1, timestamp - state.lastRenderTimestamp);
    state.renderActualFps = state.renderActualFps
      ? state.renderActualFps * 0.8 + instantaneousFps * 0.2
      : instantaneousFps;
  }
  state.lastRenderTimestamp = timestamp;

  const renderStarted = performance.now();
  pruneNoiseEvents(renderStarted);
  const bounds = visibleBounds();
  if (!state.perspectiveMode) {
    updateVisibility();
  }
  updateHoveredGroundItemFromPointer();
  syncInteractionToast();
  syncSoundCue(renderStarted);
  state.renderTileWidth = bounds.right - bounds.left + 1;
  state.renderTileHeight = bounds.bottom - bounds.top + 1;
  context.clearRect(0, 0, state.width, state.height);
  context.fillStyle = "#454820";
  context.fillRect(0, 0, state.width, state.height);

  const drewCachedStaticLayers = drawFloor(bounds);
  if (!drewCachedStaticLayers) {
    drawLights(bounds);
  }
  drawExitHighlights(bounds);
  drawEntityVisions();
  drawWallsAndColumns(bounds);
  drawGroundItems(bounds);
  drawFogOfWar(bounds);
  for (const entity of state.entities) {
    drawEntity(entity);
  }
  drawExitGuidance();
  drawPlayer();
  drawExitPrompt();
  drawNoisePropagation(timestamp);
  state.renderDurationMs = performance.now() - renderStarted;
  updateReadouts(bounds);
}

function render() {
  scheduleRender();
}

function scheduleRender() {
  if (state.renderQueued) {
    return;
  }

  state.renderQueued = true;
  window.requestAnimationFrame((timestamp) => {
    state.renderQueued = false;

    const frameInterval =
      state.renderFrameRate > 0 ? 1000 / state.renderFrameRate : 0;
    if (
      frameInterval &&
      state.lastRenderTimestamp &&
      timestamp - state.lastRenderTimestamp < frameInterval
    ) {
      scheduleRender();
      return;
    }

    renderNow(timestamp);
  });
}

function stopZoomEasing() {
  state.zoomAnimationToken += 1;
  state.zoomAnimationFrame = 0;
  state.zoomAnimationLastTimestamp = 0;
  state.zoomTarget = state.zoom;
}

function centerCameraOnPlayerForZoom() {
  state.cameraX = state.playerX;
  state.cameraY = state.playerY;
}

function advanceZoomEasing(timestamp, token) {
  if (token !== state.zoomAnimationToken) {
    return;
  }

  const previousTimestamp = state.zoomAnimationLastTimestamp || timestamp - 16;
  const deltaSeconds = Math.min(
    Math.max((timestamp - previousTimestamp) / 1000, 0),
    0.05,
  );
  const blend = 1 - Math.exp(-ZOOM_EASING_SPEED * deltaSeconds);
  state.zoom += (state.zoomTarget - state.zoom) * blend;
  state.zoomAnimationLastTimestamp = timestamp;
  centerCameraOnPlayerForZoom();
  render();

  if (Math.abs(state.zoomTarget - state.zoom) <= 0.01) {
    state.zoom = state.zoomTarget;
    centerCameraOnPlayerForZoom();
    state.zoomAnimationFrame = 0;
    state.zoomAnimationLastTimestamp = 0;
    render();
    return;
  }

  state.zoomAnimationFrame = window.requestAnimationFrame((nextTimestamp) => {
    advanceZoomEasing(nextTimestamp, token);
  });
}

function queueZoom(factor) {
  centerCameraOnPlayerForZoom();
  state.zoomTarget = clamp(state.zoomTarget * factor, MIN_ZOOM, MAX_ZOOM);

  if (state.zoomAnimationFrame) {
    return;
  }

  const token = state.zoomAnimationToken;
  state.zoomAnimationLastTimestamp = 0;
  state.zoomAnimationFrame = window.requestAnimationFrame((timestamp) => {
    advanceZoomEasing(timestamp, token);
  });
}

function resizeCanvas() {
  const rect = mapRegion.getBoundingClientRect();
  state.width = Math.max(1, Math.floor(rect.width));
  state.height = Math.max(1, Math.floor(rect.height));
  state.dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(state.width * state.dpr);
  canvas.height = Math.floor(state.height * state.dpr);
  fogCanvas.width = Math.floor(state.width * state.dpr);
  fogCanvas.height = Math.floor(state.height * state.dpr);
  noiseCanvas.width = Math.floor(state.width * state.dpr);
  noiseCanvas.height = Math.floor(state.height * state.dpr);
  context.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  fogContext.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  noiseContext.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  render();
}

function setSeed(nextSeed) {
  stopZoomEasing();
  const cleanedSeed = nextSeed.trim() || "level-0-liminal";
  state.seed = cleanedSeed;
  state.seedHash = hashText(cleanedSeed);
  state.chunkCache.clear();
  state.regionCache.clear();
  state.mazeCache.clear();
  state.denseCache.clear();
  clearStaticChunkLayerCache();
  resetExploration();
  resetNoise();
  resetEntity();
  resetPlayerVitals();
  resetItemsAndInventory();
  hideFailureScreen();
  hideSuccessScreen();
  state.sessionNonce = makeSessionNonce();
  const spawn = findPlayerSpawn();
  state.playerX = spawn.x;
  state.playerY = spawn.y;
  state.cameraX = spawn.x;
  state.cameraY = spawn.y;
  resetExits();
  state.playerVelocityX = 0;
  state.playerVelocityY = 0;
  seedInput.value = cleanedSeed;
  render();
}

function applyWorldSettings() {
  const nextChunkSize = Number(chunkSizeSelect.value);
  const nextEnemyDensity = enemyDensitySelect.value;
  const nextProbabilityLevels = Object.fromEntries(
    BIOME_TYPES.map((type) => [
      type,
      getBiomeLevel(biomeProbabilityInputs[type].value, 0, 4),
    ]),
  );
  const nextSizeLevels = Object.fromEntries(
    BIOME_TYPES.map((type) => [
      type,
      getBiomeLevel(biomeSizeInputs[type].value, 1, 5),
    ]),
  );
  const nextBiomeWeights = normalizeBiomeWeights(nextProbabilityLevels);

  if (
    ![6, 12].includes(nextChunkSize) ||
    !nextBiomeWeights ||
    !(nextEnemyDensity in ENEMY_SPAWN_ATTEMPTS)
  ) {
    return;
  }

  state.biomeProbabilityLevels = nextProbabilityLevels;
  state.enemyDensity = nextEnemyDensity;
  stopZoomEasing();
  state.biomeSizeLevels = nextSizeLevels;
  state.biomeWeights = nextBiomeWeights;
  setChunkSize(nextChunkSize);
  state.chunkCache.clear();
  state.regionCache.clear();
  state.mazeCache.clear();
  state.denseCache.clear();
  clearStaticChunkLayerCache();
  resetExploration();
  resetNoise();
  resetEntity();
  resetPlayerVitals();
  resetItemsAndInventory();
  hideFailureScreen();
  hideSuccessScreen();
  state.sessionNonce = makeSessionNonce();
  const spawn = findPlayerSpawn();
  state.playerX = spawn.x;
  state.playerY = spawn.y;
  state.cameraX = spawn.x;
  state.cameraY = spawn.y;
  resetExits();
  state.playerVelocityX = 0;
  state.playerVelocityY = 0;
  state.hover = null;
  hoverReadout.hidden = true;
  hoverZoneReadout.textContent = "--";

  for (const type of BIOME_TYPES) {
    biomeProbabilityInputs[type].value = nextProbabilityLevels[type];
    biomeSizeInputs[type].value = nextSizeLevels[type];
  }
  updateBiomeSliderReadouts();
  render();
}

function makeRandomSeed() {
  const values = new Uint32Array(2);
  window.crypto.getRandomValues(values);
  return `level-0-${values[0].toString(36)}-${values[1].toString(36)}`;
}

function makeSessionNonce() {
  const values = new Uint32Array(2);
  window.crypto.getRandomValues(values);
  return `${values[0].toString(36)}-${values[1].toString(36)}`;
}

function findPlayerSpawn() {
  const random = mulberry32(
    hashText(`${state.seedHash}|player-spawn|${state.sessionNonce}`),
  );

  for (let attempt = 0; attempt < PLAYER_SPAWN_ATTEMPTS; attempt += 1) {
    const x = rangeRandom(random, -PLAYER_SPAWN_LIMIT, PLAYER_SPAWN_LIMIT);
    const y = rangeRandom(random, -PLAYER_SPAWN_LIMIT, PLAYER_SPAWN_LIMIT);
    if (!touchesSolid(x + 0.5, y + 0.5, PLAYER_RADIUS)) {
      return { x: x + 0.5, y: y + 0.5 };
    }
  }

  return { x: 0.5, y: 0.5 };
}

function exitFootprintIsClear(x, y) {
  for (let offsetY = 0; offsetY < 2; offsetY += 1) {
    for (let offsetX = 0; offsetX < 2; offsetX += 1) {
      if (touchesSolid(x + offsetX + 0.5, y + offsetY + 0.5, PLAYER_RADIUS)) {
        return false;
      }
    }
  }

  return !(
    hasVerticalWall(x + 1, y) ||
    hasVerticalWall(x + 1, y + 1) ||
    hasHorizontalWall(x, y + 1) ||
    hasHorizontalWall(x + 1, y + 1)
  );
}

function resetExits() {
  state.exitCache.clear();
}

function exitDensityMultiplier() {
  return EXIT_DENSITY_MULTIPLIER[state.enemyDensity] ?? 1;
}

function exitGridCellKey(cellX, cellY, layer = 0) {
  return `${cellX},${cellY},${layer}`;
}

function exitGridCellForTile(x, y) {
  return {
    x: Math.floor(x / EXIT_GRID_SPACING),
    y: Math.floor(y / EXIT_GRID_SPACING),
  };
}

function getExitForGridCell(cellX, cellY, layer = 0) {
  const key = exitGridCellKey(cellX, cellY, layer);
  if (state.exitCache.has(key)) {
    const cached = state.exitCache.get(key);
    state.exitCache.delete(key);
    state.exitCache.set(key, cached);
    return cached;
  }

  const random = mulberry32(
    hashText(`${state.seedHash}|exit|${state.sessionNonce}|${cellX}|${cellY}|${layer}`),
  );
  const offset = EXIT_LAYER_OFFSETS[layer] ?? EXIT_LAYER_OFFSETS[0];
  let exit = null;

  for (let attempt = 0; attempt < EXIT_CANDIDATE_ATTEMPTS; attempt += 1) {
    const x =
      cellX * EXIT_GRID_SPACING +
      offset.x +
      rangeRandom(random, -EXIT_GRID_JITTER, EXIT_GRID_JITTER);
    const y =
      cellY * EXIT_GRID_SPACING +
      offset.y +
      rangeRandom(random, -EXIT_GRID_JITTER, EXIT_GRID_JITTER);
    if (
      Math.hypot(x + 1, y + 1) >= EXIT_MIN_ORIGIN_DISTANCE &&
      exitFootprintIsClear(x, y)
    ) {
      exit = { x, y };
      break;
    }
  }

  if (state.exitCache.size >= MAX_CACHED_EXITS) {
    state.exitCache.delete(state.exitCache.keys().next().value);
  }
  state.exitCache.set(key, exit);
  return exit;
}

function getExitsWithinBounds(bounds) {
  const minCell = exitGridCellForTile(
    bounds.left - EXIT_GRID_JITTER - 2,
    bounds.top - EXIT_GRID_JITTER - 2,
  );
  const maxCell = exitGridCellForTile(
    bounds.right + EXIT_GRID_JITTER + 2,
    bounds.bottom + EXIT_GRID_JITTER + 2,
  );
  const exits = [];

  for (let cellY = minCell.y; cellY <= maxCell.y; cellY += 1) {
    for (let cellX = minCell.x; cellX <= maxCell.x; cellX += 1) {
      for (let layer = 0; layer < exitDensityMultiplier(); layer += 1) {
        const exit = getExitForGridCell(cellX, cellY, layer);
        if (exit) {
          exits.push(exit);
        }
      }
    }
  }

  return exits;
}

function getNearestExit() {
  const playerTileX = Math.floor(state.playerX);
  const playerTileY = Math.floor(state.playerY);
  const centerCell = exitGridCellForTile(playerTileX, playerTileY);
  let nearest = null;

  for (
    let radius = 0;
    radius <= EXIT_NEAREST_SEARCH_CELL_RADIUS;
    radius += 1
  ) {
    for (let cellY = centerCell.y - radius; cellY <= centerCell.y + radius; cellY += 1) {
      for (let cellX = centerCell.x - radius; cellX <= centerCell.x + radius; cellX += 1) {
        if (
          radius > 0 &&
          Math.abs(cellX - centerCell.x) !== radius &&
          Math.abs(cellY - centerCell.y) !== radius
        ) {
          continue;
        }

        for (let layer = 0; layer < exitDensityMultiplier(); layer += 1) {
          const exit = getExitForGridCell(cellX, cellY, layer);
          if (!exit) {
            continue;
          }

          const targetX = exit.x + 1;
          const targetY = exit.y + 1;
          const distance = Math.hypot(targetX - state.playerX, targetY - state.playerY);
          if (!nearest || distance < nearest.distance) {
            nearest = { ...exit, targetX, targetY, distance };
          }
        }
      }
    }

    if (nearest && radius >= 2) {
      break;
    }
  }

  return nearest;
}

function isPlayerOnExit() {
  const tileX = Math.floor(state.playerX);
  const tileY = Math.floor(state.playerY);
  return getExitsWithinBounds({
    left: tileX - 1,
    right: tileX + 1,
    top: tileY - 1,
    bottom: tileY + 1,
  }).some(
    (exit) =>
      tileX >= exit.x &&
      tileX < exit.x + 2 &&
      tileY >= exit.y &&
      tileY < exit.y + 2,
  );
}

function itemSpawnChance(config, difficulty = state.enemyDensity) {
  return Number(config?.spawnChanceByDifficulty?.[difficulty]) || 0;
}

function totalItemSpawnChance(difficulty = state.enemyDensity) {
  return ITEM_CONFIGS.reduce(
    (total, config) => total + itemSpawnChance(config, difficulty),
    0,
  );
}

function itemTileIsClear(tileX, tileY) {
  return !touchesSolid(
    tileX + 0.5,
    tileY + 0.5,
    ITEM_GROUND_CLEARANCE_RADIUS,
  );
}

function createGeneratedItemForTile(tileX, tileY) {
  if (!Number.isInteger(tileX) || !Number.isInteger(tileY)) {
    return null;
  }
  if (!itemTileIsClear(tileX, tileY)) {
    return null;
  }

  const random = mulberry32(
    hashText(
      `${state.seedHash}|item|${state.enemyDensity}|${tileX}|${tileY}`,
    ),
  );
  const roll = random();
  let cumulativeChance = 0;
  let selectedConfig = null;
  for (const config of ITEM_CONFIGS) {
    cumulativeChance += itemSpawnChance(config);
    if (roll < cumulativeChance) {
      selectedConfig = config;
      break;
    }
  }
  if (!selectedConfig) {
    return null;
  }

  return {
    id: `world-item:${state.seedHash}:${state.enemyDensity}:${tileX},${tileY}`,
    configId: selectedConfig.id,
    x: tileX + 0.5,
    y: tileY + 0.5,
    tileX,
    tileY,
    source: "generated",
  };
}

function createItemChunk(chunkX, chunkY) {
  const baseX = chunkToWorldOrigin(chunkX);
  const baseY = chunkToWorldOrigin(chunkY);
  const items = [];
  const itemsByTile = new Map();
  for (let localY = 0; localY < CHUNK_SIZE; localY += 1) {
    for (let localX = 0; localX < CHUNK_SIZE; localX += 1) {
      const tileX = baseX + localX;
      const tileY = baseY + localY;
      const item = createGeneratedItemForTile(tileX, tileY);
      if (item) {
        items.push(item);
        itemsByTile.set(edgeKey(tileX, tileY), item);
      }
    }
  }
  return { chunkX, chunkY, items, itemsByTile };
}

function getItemChunk(chunkX, chunkY) {
  const key = `${state.enemyDensity}|${cacheKey(chunkX, chunkY)}`;
  if (state.itemChunkCache.has(key)) {
    const cached = state.itemChunkCache.get(key);
    state.itemChunkCache.delete(key);
    state.itemChunkCache.set(key, cached);
    return cached;
  }
  const chunk = createItemChunk(chunkX, chunkY);
  if (state.itemChunkCache.size >= MAX_CACHED_ITEM_CHUNKS) {
    state.itemChunkCache.delete(state.itemChunkCache.keys().next().value);
  }
  state.itemChunkCache.set(key, chunk);
  return chunk;
}

function getGeneratedItemForTile(tileX, tileY) {
  const chunk = getItemChunk(worldToChunk(tileX), worldToChunk(tileY));
  return chunk.itemsByTile.get(edgeKey(tileX, tileY)) ?? null;
}

function itemWithinBounds(item, bounds) {
  return (
    item.x >= bounds.left &&
    item.x <= bounds.right + 1 &&
    item.y >= bounds.top &&
    item.y <= bounds.bottom + 1
  );
}

function getGroundItemsWithinBounds(bounds) {
  const minChunkX = worldToChunk(Math.floor(bounds.left));
  const maxChunkX = worldToChunk(Math.ceil(bounds.right));
  const minChunkY = worldToChunk(Math.floor(bounds.top));
  const maxChunkY = worldToChunk(Math.ceil(bounds.bottom));
  const items = [];

  for (let chunkY = minChunkY; chunkY <= maxChunkY; chunkY += 1) {
    for (let chunkX = minChunkX; chunkX <= maxChunkX; chunkX += 1) {
      for (const item of getItemChunk(chunkX, chunkY).items) {
        if (
          !state.collectedItemIds.has(item.id) &&
          itemWithinBounds(item, bounds)
        ) {
          items.push(item);
        }
      }
    }
  }
  for (const item of state.droppedItems.values()) {
    if (itemWithinBounds(item, bounds)) {
      items.push(item);
    }
  }
  return items;
}

function groundItemStillExists(item) {
  if (!item || !getItemConfig(item)) {
    return false;
  }
  if (item.source === "dropped") {
    return state.droppedItems.has(item.id);
  }
  return !state.collectedItemIds.has(item.id);
}

function isGroundItemVisible(item) {
  if (!groundItemStillExists(item)) {
    return false;
  }
  return (
    state.perspectiveMode ||
    state.visibleTiles.has(
      visibilityTileKey(Math.floor(item.x), Math.floor(item.y)),
    )
  );
}

function getPickupCandidates() {
  const radius = ITEM_PICKUP_RADIUS;
  return getGroundItemsWithinBounds({
    left: state.playerX - radius,
    right: state.playerX + radius,
    top: state.playerY - radius,
    bottom: state.playerY + radius,
  })
    .filter(
      (item) =>
        isGroundItemVisible(item) &&
        Math.hypot(item.x - state.playerX, item.y - state.playerY) <= radius,
    )
    .map((item) => ({
      item,
      distance: Math.hypot(item.x - state.playerX, item.y - state.playerY),
    }))
    .sort(
      (first, second) =>
        first.distance - second.distance ||
        String(first.item.id).localeCompare(String(second.item.id)),
    );
}

function updateHoveredGroundItemFromPointer() {
  if (!state.pointerInsideCanvas) {
    state.hoveredGroundItem = null;
    canvas.classList?.remove?.("item-hover");
    canvas.style.cursor = "";
    return null;
  }
  const pointerWorldX = toWorldX(state.pointerScreenX);
  const pointerWorldY = toWorldY(state.pointerScreenY);
  const items = getGroundItemsWithinBounds({
    left: pointerWorldX - 1,
    right: pointerWorldX + 1,
    top: pointerWorldY - 1,
    bottom: pointerWorldY + 1,
  });
  let nearest = null;
  for (const item of items) {
    if (!isGroundItemVisible(item)) {
      continue;
    }
    const config = getItemConfig(item);
    const hitRadius = Math.max(
      ITEM_POINTER_HIT_RADIUS,
      (config?.size ?? 0.34) * 0.6,
    );
    const distance = Math.hypot(
      item.x - pointerWorldX,
      item.y - pointerWorldY,
    );
    if (
      distance <= hitRadius &&
      (!nearest ||
        distance < nearest.distance ||
        (distance === nearest.distance &&
          String(item.id).localeCompare(String(nearest.item.id)) < 0))
    ) {
      nearest = { item, distance };
    }
  }
  state.hoveredGroundItem = nearest?.item ?? null;
  if (state.hoveredGroundItem) {
    canvas.classList?.add?.("item-hover");
  } else {
    canvas.classList?.remove?.("item-hover");
  }
  canvas.style.cursor =
    state.hoveredGroundItem && !state.dragging ? "pointer" : "";
  return state.hoveredGroundItem;
}

function getHoveredPickupItem() {
  const item = state.hoveredGroundItem;
  if (
    !item ||
    !isGroundItemVisible(item) ||
    Math.hypot(item.x - state.playerX, item.y - state.playerY) >
      ITEM_PICKUP_RADIUS
  ) {
    return null;
  }
  return item;
}

function getNearestPickupItem() {
  return getPickupCandidates()[0]?.item ?? null;
}

function pickupGroundItem(item) {
  if (
    state.playerDead ||
    state.playerEscaped ||
    !groundItemStillExists(item) ||
    !isGroundItemVisible(item) ||
    Math.hypot(item.x - state.playerX, item.y - state.playerY) >
      ITEM_PICKUP_RADIUS
  ) {
    return "unavailable";
  }
  if (!addItemToInventory(item)) {
    showInteractionToast("inventoryFull");
    return "full";
  }

  if (item.source === "dropped") {
    state.droppedItems.delete(item.id);
  } else {
    state.collectedItemIds.add(item.id);
  }
  if (state.hoveredGroundItem?.id === item.id) {
    state.hoveredGroundItem = null;
  }
  showInteractionToast("itemPickedUp", item.configId);
  syncInventoryUi();
  render();
  return "picked";
}

function groundPositionCanHoldItem(x, y) {
  if (touchesSolid(x, y, ITEM_GROUND_CLEARANCE_RADIUS)) {
    return false;
  }
  return !getGroundItemsWithinBounds({
    left: x - ITEM_DROP_MIN_SEPARATION,
    right: x + ITEM_DROP_MIN_SEPARATION,
    top: y - ITEM_DROP_MIN_SEPARATION,
    bottom: y + ITEM_DROP_MIN_SEPARATION,
  }).some(
    (item) =>
      Math.hypot(item.x - x, item.y - y) < ITEM_DROP_MIN_SEPARATION,
  );
}

function findItemDropPosition() {
  if (groundPositionCanHoldItem(state.playerX, state.playerY)) {
    return { x: state.playerX, y: state.playerY };
  }
  const originX = Math.floor(state.playerX);
  const originY = Math.floor(state.playerY);
  for (let radius = 1; radius <= ITEM_DROP_SEARCH_RADIUS; radius += 1) {
    const candidates = [];
    for (let offsetY = -radius; offsetY <= radius; offsetY += 1) {
      for (let offsetX = -radius; offsetX <= radius; offsetX += 1) {
        if (
          Math.abs(offsetX) !== radius &&
          Math.abs(offsetY) !== radius
        ) {
          continue;
        }
        const x = originX + offsetX + 0.5;
        const y = originY + offsetY + 0.5;
        candidates.push({
          x,
          y,
          distance: Math.hypot(x - state.playerX, y - state.playerY),
        });
      }
    }
    candidates.sort(
      (first, second) =>
        first.distance - second.distance ||
        first.y - second.y ||
        first.x - second.x,
    );
    const clear = candidates.find((candidate) =>
      groundPositionCanHoldItem(candidate.x, candidate.y),
    );
    if (clear) {
      return { x: clear.x, y: clear.y };
    }
  }
  return null;
}

function createDroppedItem(configId, position) {
  const config = getItemConfig(configId);
  if (!config || !position) {
    return null;
  }
  state.droppedItemSequence += 1;
  const item = {
    id: `dropped-item:${state.sessionNonce}:${state.droppedItemSequence}`,
    configId: config.id,
    x: position.x,
    y: position.y,
    tileX: Math.floor(position.x),
    tileY: Math.floor(position.y),
    source: "dropped",
  };
  state.droppedItems.set(item.id, item);
  return item;
}

function dropInventorySlot(slotIndex) {
  const entry = state.inventory[slotIndex];
  const config = getItemConfig(entry);
  if (!entry || !config || state.playerDead || state.playerEscaped) {
    return false;
  }
  const position = findItemDropPosition();
  if (!position) {
    showInteractionToast("itemDropFailed", config.id);
    return false;
  }
  removeOneInventoryItem(slotIndex);
  createDroppedItem(config.id, position);
  closeInventoryContextMenu();
  showInteractionToast("itemDropped", config.id);
  render();
  return true;
}

function dropInventoryItem(slotIndex) {
  return dropInventorySlot(slotIndex);
}

function currentInteractionTarget() {
  const hoveredItem = getHoveredPickupItem();
  if (hoveredItem) {
    return { type: "item", item: hoveredItem };
  }
  if (isPlayerOnExit()) {
    return { type: "exit" };
  }
  const nearestItem = getNearestPickupItem();
  return nearestItem ? { type: "item", item: nearestItem } : null;
}

function interactWithWorld() {
  if (state.playerDead || state.playerEscaped) {
    return false;
  }
  const hoveredItem = getHoveredPickupItem();
  if (hoveredItem) {
    const result = pickupGroundItem(hoveredItem);
    if (result === "picked") {
      return true;
    }
    if (result === "full" && isPlayerOnExit()) {
      escapeThroughExit();
      return true;
    }
    return false;
  }
  if (isPlayerOnExit()) {
    escapeThroughExit();
    return true;
  }
  const nearestItem = getNearestPickupItem();
  return nearestItem ? pickupGroundItem(nearestItem) === "picked" : false;
}

function followPlayer() {
  stopZoomEasing();
  state.cameraX = state.playerX;
  state.cameraY = state.playerY;
  render();
}

function setPerspectiveMode(enabled) {
  state.perspectiveMode = Boolean(enabled);
  perspectiveToggle.checked = state.perspectiveMode;
  state.visibilitySignature = "";
  render();
}

function moveHorizontal(deltaX) {
  const startX = state.playerX;
  const requestedX = startX + deltaX;
  const solidResolution = resolveSolidAxisMovement(
    startX,
    requestedX,
    state.playerY,
    "x",
  );
  state.playerX = solidResolution.value;

  return (
    solidResolution.blocked ||
    Math.abs(state.playerX - requestedX) > 0.001
  );
}

function moveVertical(deltaY) {
  const startY = state.playerY;
  const requestedY = startY + deltaY;
  const solidResolution = resolveSolidAxisMovement(
    startY,
    requestedY,
    state.playerX,
    "y",
  );
  state.playerY = solidResolution.value;

  return (
    solidResolution.blocked ||
    Math.abs(state.playerY - requestedY) > 0.001
  );
}

function movePlayerBy(deltaX, deltaY) {
  const previousX = state.playerX;
  const previousY = state.playerY;
  const steps = Math.max(
    1,
    Math.ceil(
      Math.max(Math.abs(deltaX), Math.abs(deltaY)) / MAX_COLLISION_STEP,
    ),
  );
  const stepX = deltaX / steps;
  const stepY = deltaY / steps;
  let blockedX = false;
  let blockedY = false;

  for (let index = 0; index < steps; index += 1) {
    if (stepX !== 0) {
      blockedX = moveHorizontal(stepX) || blockedX;
    }
    if (stepY !== 0) {
      blockedY = moveVertical(stepY) || blockedY;
    }
  }

  if (state.playerX !== previousX || state.playerY !== previousY) {
    stopZoomEasing();
    if (!state.dragging) {
      state.cameraX += state.playerX - previousX;
      state.cameraY += state.playerY - previousY;
    }
  }

  return {
    moved: state.playerX !== previousX || state.playerY !== previousY,
    distance: Math.hypot(state.playerX - previousX, state.playerY - previousY),
    blockedX,
    blockedY,
  };
}

function moveEntityBy(entity, deltaX, deltaY) {
  const previousX = entity.x;
  const previousY = entity.y;
  const steps = Math.max(
    1,
    Math.ceil(
      Math.max(Math.abs(deltaX), Math.abs(deltaY)) / MAX_COLLISION_STEP,
    ),
  );
  const stepX = deltaX / steps;
  const stepY = deltaY / steps;
  let blockedX = false;
  let blockedY = false;

  for (let index = 0; index < steps; index += 1) {
    if (stepX !== 0) {
      const resolved = resolveSolidAxisMovement(
        entity.x,
        entity.x + stepX,
        entity.y,
        "x",
        entity.radius,
      );
      entity.x = resolved.value;
      blockedX = blockedX || resolved.blocked;
    }

    if (stepY !== 0) {
      const resolved = resolveSolidAxisMovement(
        entity.y,
        entity.y + stepY,
        entity.x,
        "y",
        entity.radius,
      );
      entity.y = resolved.value;
      blockedY = blockedY || resolved.blocked;
    }
  }

  const movedX = entity.x - previousX;
  const movedY = entity.y - previousY;
  if (Math.hypot(movedX, movedY) > 0.0001) {
    entity.facing = Math.atan2(movedY, movedX);
  }

  return {
    moved: Math.hypot(movedX, movedY) > 0.0001,
    distance: Math.hypot(movedX, movedY),
    blocked: blockedX || blockedY,
  };
}

function entityTileKey(x, y) {
  return `${x},${y}`;
}

function entityCanOccupyTile(x, y) {
  return !touchesSolid(x + 0.5, y + 0.5, ENTITY_RADIUS);
}

function entityCanTraverse(fromX, fromY, toX, toY) {
  if (!entityCanOccupyTile(toX, toY)) {
    return false;
  }

  if (toX > fromX) {
    return !hasVerticalWall(fromX + 1, fromY);
  }
  if (toX < fromX) {
    return !hasVerticalWall(fromX, fromY);
  }
  if (toY > fromY) {
    return !hasHorizontalWall(fromX, fromY + 1);
  }
  if (toY < fromY) {
    return !hasHorizontalWall(fromX, fromY);
  }

  return false;
}

function findEntityPath(
  startX,
  startY,
  targetX,
  targetY,
  maxPathDistance = ENTITY_MAX_PATH_DISTANCE,
  maxPathExpansions = ENTITY_MAX_PATH_EXPANSIONS,
) {
  const start = { x: Math.floor(startX), y: Math.floor(startY) };
  const target = { x: Math.floor(targetX), y: Math.floor(targetY) };
  const startKey = entityTileKey(start.x, start.y);
  const targetKey = entityTileKey(target.x, target.y);

  if (!entityCanOccupyTile(target.x, target.y)) {
    return [];
  }

  const frontier = [{ ...start, cost: 0, estimate: 0 }];
  const costs = new Map([[startKey, 0]]);
  const previous = new Map();
  let closestKey = startKey;
  let closestDistance = Math.abs(target.x - start.x) + Math.abs(target.y - start.y);
  let expanded = 0;

  while (frontier.length && expanded < maxPathExpansions) {
    frontier.sort((first, second) => first.estimate - second.estimate);
    const current = frontier.shift();
    const currentKey = entityTileKey(current.x, current.y);
    expanded += 1;

    const distanceToTarget =
      Math.abs(target.x - current.x) + Math.abs(target.y - current.y);
    if (distanceToTarget < closestDistance) {
      closestDistance = distanceToTarget;
      closestKey = currentKey;
    }
    if (currentKey === targetKey) {
      closestKey = targetKey;
      break;
    }

    for (const [deltaX, deltaY] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nextX = current.x + deltaX;
      const nextY = current.y + deltaY;
      const nextKey = entityTileKey(nextX, nextY);
      const manhattanFromStart =
        Math.abs(nextX - start.x) + Math.abs(nextY - start.y);

      if (
        manhattanFromStart > maxPathDistance ||
        !entityCanTraverse(current.x, current.y, nextX, nextY)
      ) {
        continue;
      }

      const nextCost = current.cost + 1;
      if (nextCost >= (costs.get(nextKey) ?? Infinity)) {
        continue;
      }

      costs.set(nextKey, nextCost);
      previous.set(nextKey, currentKey);
      frontier.push({
        x: nextX,
        y: nextY,
        cost: nextCost,
        estimate:
          nextCost + Math.abs(target.x - nextX) + Math.abs(target.y - nextY),
      });
    }
  }

  const path = [];
  let cursor = closestKey;
  while (cursor && cursor !== startKey) {
    const [x, y] = cursor.split(",").map(Number);
    path.unshift({ x: x + 0.5, y: y + 0.5 });
    cursor = previous.get(cursor);
  }

  return path;
}

function isEntityVisibleToPlayer(entity) {
  return (
    state.perspectiveMode ||
    state.visibleTiles.has(
      visibilityTileKey(Math.floor(entity.x), Math.floor(entity.y)),
    )
  );
}

function createEntityVisionRays(entity) {
  if (entity.kind === "purple") {
    return { obstacles: null, rays: [] };
  }

  const obstacles = collectObstaclesWithinRadius(
    Math.floor(entity.x),
    Math.floor(entity.y),
    ENTITY_VISION_RADIUS,
  );
  const rays = [];

  for (let index = 0; index < ENTITY_VISION_RAY_COUNT; index += 1) {
    const progress = index / (ENTITY_VISION_RAY_COUNT - 1);
    const angle =
      entity.facing - ENTITY_VISION_HALF_ANGLE +
      progress * ENTITY_VISION_HALF_ANGLE * 2;
    const distance = Math.max(
      0,
      nearestVisionObstacleDistance(
        entity.x,
        entity.y,
        Math.cos(angle),
        Math.sin(angle),
        ENTITY_VISION_RADIUS,
        obstacles,
      ) - VISION_SURFACE_OFFSET,
    );
    rays.push({ angle, distance });
  }

  return { obstacles, rays };
}

function entityCanSeePlayer(entity, vision) {
  if (entity.kind === "purple") {
    return false;
  }

  const deltaX = state.playerX - entity.x;
  const deltaY = state.playerY - entity.y;
  const distance = Math.hypot(deltaX, deltaY);
  if (distance > ENTITY_VISION_RADIUS || distance < 0.0001) {
    return distance < 0.0001;
  }

  const direction = Math.atan2(deltaY, deltaX);
  const angleDifference = Math.atan2(
    Math.sin(direction - entity.facing),
    Math.cos(direction - entity.facing),
  );
  if (Math.abs(angleDifference) > ENTITY_VISION_HALF_ANGLE) {
    return false;
  }

  return hasLineOfSightBetween(
    entity.x,
    entity.y,
    state.playerX,
    state.playerY,
    vision.obstacles,
  );
}

function entityHearingMultiplier(entity) {
  return entity.kind === "purple"
    ? PURPLE_ENTITY_HEARING_MULTIPLIER
    : RED_ENTITY_HEARING_MULTIPLIER;
}

function entityHearingRange(entity, event) {
  return event.range * entityHearingMultiplier(entity);
}

function entityNoiseAlertChance(entity, energy) {
  return Math.round(
    clamp(
      (energy * entityHearingMultiplier(entity)) /
        ENTITY_DIRECT_CHASE_HEARING_THRESHOLD,
      0,
      1,
    ) * 100,
  ) / 100;
}

function entityAlertsFromNoise(entity, event, energy) {
  if (entityNoiseAlertChance(entity, energy) >= 1) {
    return true;
  }

  const random = mulberry32(
    hashText(`${state.seedHash}|entity-hearing|${entity.id ?? "entity"}|${event.id}`),
  );
  return random() < entityNoiseAlertChance(entity, energy);
}

function entityHearsNoise(entity, timestamp) {
  for (let index = state.noiseEvents.length - 1; index >= 0; index -= 1) {
    const event = state.noiseEvents[index];
    if (
      event.source !== "player" ||
      event.id === entity.lastHeardNoiseId ||
      timestamp - event.timestamp >= SOUND_EVENT_LIFETIME
    ) {
      continue;
    }

    const distance = Math.hypot(entity.x - event.originX, entity.y - event.originY);
    if (distance > entityHearingRange(entity, event)) {
      continue;
    }

    const obstacles = collectObstaclesWithinRadius(
      Math.floor(event.originX),
      Math.floor(event.originY),
      event.range,
    );
    const visible = hasLineOfSightBetween(
      event.originX,
      event.originY,
      entity.x,
      entity.y,
      obstacles,
    );
    const energy =
      event.intensity * Math.exp(-SOUND_DISTANCE_DECAY * distance) *
      (visible ? 1 : SOUND_WALL_TRANSMISSION);

    entity.lastHeardNoiseId = event.id;
    if (!entityAlertsFromNoise(entity, event, energy)) {
      continue;
    }

    return {
      ...event,
      energy,
      directChase: entityNoiseAlertChance(entity, energy) >= 1,
    };
  }

  return null;
}

function setEntityState(entity, nextState, timestamp, targetX, targetY) {
  entity.state = nextState;
  entity.stateStartedAt = timestamp;
  if (Number.isFinite(targetX) && Number.isFinite(targetY)) {
    entity.targetX = targetX;
    entity.targetY = targetY;
  }
  entity.path = [];
  entity.pathIndex = 0;
  entity.nextPathAt = 0;
}

function chooseEntityRoamTarget(entity) {
  const random = mulberry32(
    hashText(
      `${state.seedHash}|entity-roam|${entity.id}|${entity.roamSequence++}`,
    ),
  );

  for (let index = 0; index < 18; index += 1) {
    const angle = random() * Math.PI * 2;
    const distance = 2 + Math.floor(random() * 5);
    const x = Math.floor(entity.x + Math.cos(angle) * distance);
    const y = Math.floor(entity.y + Math.sin(angle) * distance);
    if (entityCanOccupyTile(x, y)) {
      return { x: x + 0.5, y: y + 0.5 };
    }
  }

  return { x: entity.x, y: entity.y };
}

function updateEntityPath(entity, timestamp) {
  if (timestamp < entity.nextPathAt) {
    return;
  }

  const usesPursuitPath =
    entity.state === "chase" ||
    entity.state === "investigate" ||
    entity.state === "search";
  entity.path = findEntityPath(
    entity.x,
    entity.y,
    entity.targetX,
    entity.targetY,
    usesPursuitPath
      ? ENTITY_PURSUIT_MAX_PATH_DISTANCE
      : ENTITY_MAX_PATH_DISTANCE,
    usesPursuitPath
      ? ENTITY_PURSUIT_MAX_PATH_EXPANSIONS
      : ENTITY_MAX_PATH_EXPANSIONS,
  );
  entity.pathIndex = 0;
  entity.nextPathAt = timestamp + ENTITY_PATH_INTERVAL;
}

function moveEntityTowardTarget(entity, timestamp, deltaSeconds) {
  updateEntityPath(entity, timestamp);
  const node = entity.path[entity.pathIndex];
  if (!node) {
    return { moved: false, distance: 0 };
  }

  const deltaX = node.x - entity.x;
  const deltaY = node.y - entity.y;
  const distance = Math.hypot(deltaX, deltaY);
  if (distance < 0.08) {
    entity.pathIndex += 1;
    return { moved: false, distance: 0 };
  }

  const baseSpeed =
    entity.kind === "purple"
      ? PURPLE_ENTITY_SPEED
      : ENTITY_SPEEDS[entity.state] ?? ENTITY_SPEEDS.roam;
  const speed =
    state.enemyDensity === "few" && entity.state === "chase"
      ? baseSpeed * EASY_DIFFICULTY_CHASE_SPEED_MULTIPLIER
      : baseSpeed;
  const movement = moveEntityBy(
    entity,
    (deltaX / distance) * speed * deltaSeconds,
    (deltaY / distance) * speed * deltaSeconds,
  );
  if (movement.blocked) {
    entity.nextPathAt = 0;
  }
  return movement;
}

function activeEntityChunkKey(chunkX, chunkY) {
  return `${chunkX},${chunkY}`;
}

function isEntitySafeChunk(chunkX, chunkY, playerChunkX, playerChunkY) {
  return (
    Math.abs(chunkX - playerChunkX) <= ENTITY_SAFE_CHUNK_RADIUS &&
    Math.abs(chunkY - playerChunkY) <= ENTITY_SAFE_CHUNK_RADIUS
  );
}

function enemyMinimumSpawnChunkDistance() {
  return ENEMY_MIN_SPAWN_CHUNK_DISTANCE[state.enemyDensity] ?? Infinity;
}

function enemySpawnChunkDistance(firstX, firstY, secondX, secondY) {
  return Math.max(Math.abs(firstX - secondX), Math.abs(firstY - secondY));
}

function entitySpawnChunk(entity) {
  return {
    x: Number.isInteger(entity.spawnChunkX)
      ? entity.spawnChunkX
      : worldToChunk(Math.floor(entity.x)),
    y: Number.isInteger(entity.spawnChunkY)
      ? entity.spawnChunkY
      : worldToChunk(Math.floor(entity.y)),
  };
}

function canSpawnEntityInChunk(chunkX, chunkY, existingEntities) {
  const minimumDistance = enemyMinimumSpawnChunkDistance();

  return existingEntities.every((entity) => {
    const spawnChunk = entitySpawnChunk(entity);
    return (
      enemySpawnChunkDistance(
        chunkX,
        chunkY,
        spawnChunk.x,
        spawnChunk.y,
      ) >= minimumDistance
    );
  });
}

function spawnEntityInChunk(chunkX, chunkY, activation, attempt, existingEntities = state.entities) {
  const random = mulberry32(
    hashText(
      `${state.seedHash}|entity-spawn|${chunkX}|${chunkY}|${activation}|${attempt}`,
    ),
  );
  const playerObstacles = collectVisionObstacles(
    Math.floor(state.playerX),
    Math.floor(state.playerY),
  );
  const originX = chunkToWorldOrigin(chunkX);
  const originY = chunkToWorldOrigin(chunkY);
  const x = originX + Math.floor(random() * CHUNK_SIZE);
  const y = originY + Math.floor(random() * CHUNK_SIZE);
  const candidateX = x + 0.5;
  const candidateY = y + 0.5;
  const kind = random() < PURPLE_ENTITY_SPAWN_CHANCE ? "purple" : "red";

  if (
    !entityCanOccupyTile(x, y) ||
    state.visibleTiles.has(visibilityTileKey(x, y)) ||
    !canSpawnEntityInChunk(chunkX, chunkY, existingEntities) ||
    (Math.hypot(candidateX - state.playerX, candidateY - state.playerY) <=
      VISION_RADIUS &&
      hasLineOfSightBetween(
        state.playerX,
        state.playerY,
        candidateX,
        candidateY,
        playerObstacles,
      ))
  ) {
    return null;
  }

  return {
    id: `${kind}-stalker-${chunkX},${chunkY}-${activation}-${attempt}`,
    kind,
    x: candidateX,
    y: candidateY,
    spawnChunkX: chunkX,
    spawnChunkY: chunkY,
    radius: ENTITY_RADIUS,
    facing: random() * Math.PI * 2,
    state: "roam",
    stateStartedAt: performance.now(),
    targetX: candidateX,
    targetY: candidateY,
    lastSeenAt: -Infinity,
    lastHeardNoiseId: null,
    movementNoiseDistance: 0,
    path: [],
    pathIndex: 0,
    nextPerceptionAt: 0,
    nextPathAt: 0,
    roamSequence: 0,
    vision: null,
  };
}

function updateActiveEntityChunks() {
  const playerChunkX = worldToChunk(Math.floor(state.playerX));
  const playerChunkY = worldToChunk(Math.floor(state.playerY));
  const nextChunks = new Map();

  for (
    let chunkY = playerChunkY - ENTITY_SPAWN_CHUNK_RADIUS;
    chunkY <= playerChunkY + ENTITY_SPAWN_CHUNK_RADIUS;
    chunkY += 1
  ) {
    for (
      let chunkX = playerChunkX - ENTITY_SPAWN_CHUNK_RADIUS;
      chunkX <= playerChunkX + ENTITY_SPAWN_CHUNK_RADIUS;
      chunkX += 1
    ) {
      const key = activeEntityChunkKey(chunkX, chunkY);
      const existing = state.activeEntityChunks.get(key);
      nextChunks.set(
        key,
        existing ?? {
          chunkX,
          chunkY,
          activation: ++state.entitySpawnSequence,
          spawnAttempted: false,
        },
      );
    }
  }

  state.activeEntityChunks = nextChunks;
  state.entities = state.entities.filter((entity) =>
    state.activeEntityChunks.has(
      activeEntityChunkKey(
        worldToChunk(Math.floor(entity.x)),
        worldToChunk(Math.floor(entity.y)),
      ),
    ),
  );

  const attempts = ENEMY_SPAWN_ATTEMPTS[state.enemyDensity] ?? 0;
  for (const chunk of state.activeEntityChunks.values()) {
    if (
      chunk.spawnAttempted ||
      isEntitySafeChunk(chunk.chunkX, chunk.chunkY, playerChunkX, playerChunkY)
    ) {
      continue;
    }

    chunk.spawnAttempted = true;
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      if (state.entities.length >= MAX_ACTIVE_ENTITIES) {
        return;
      }

      const entity = spawnEntityInChunk(
        chunk.chunkX,
        chunk.chunkY,
        chunk.activation,
        attempt,
      );
      if (entity) {
        state.entities.push(entity);
      }
    }
  }
}

function resetEntity() {
  state.entities = [];
  state.entityLastTimestamp = 0;
  state.entitySpawnSequence = 0;
  state.activeEntityChunks.clear();
  state.playerEscaped = false;
}

function showFailureScreen() {
  stopAllMovement();
  setInventoryOpen(false);
  syncFailureMessage();
  failureOverlay.hidden = false;
  failureRestartButton.focus();
}

function hideFailureScreen() {
  failureOverlay.hidden = true;
}

function showSuccessScreen() {
  stopAllMovement();
  setInventoryOpen(false);
  successOverlay.hidden = false;
  successRestartButton.focus();
}

function hideSuccessScreen() {
  successOverlay.hidden = true;
}

function restartGame() {
  stopAllMovement();
  setSeed(state.seed);
}

function escapeThroughExit() {
  if (state.playerDead || state.playerEscaped || !isPlayerOnExit()) {
    return;
  }

  state.playerEscaped = true;
  showSuccessScreen();
}

function updateEntity(entity, timestamp, deltaSeconds) {
  if (timestamp >= entity.nextPerceptionAt) {
    entity.vision = createEntityVisionRays(entity);
    entity.nextPerceptionAt = timestamp + ENTITY_PERCEPTION_INTERVAL;
    const seesPlayer = entityCanSeePlayer(entity, entity.vision);

    if (seesPlayer) {
      entity.lastSeenX = state.playerX;
      entity.lastSeenY = state.playerY;
      entity.lastSeenAt = timestamp;
      if (entity.state !== "chase") {
        setEntityState(
          entity,
          "chase",
          timestamp,
          state.playerX,
          state.playerY,
        );
      }
    } else {
      const noise = entityHearsNoise(entity, timestamp);
      if (noise?.directChase) {
        entity.lastSeenX = noise.originX;
        entity.lastSeenY = noise.originY;
        entity.lastSeenAt = timestamp;
        if (entity.state !== "chase") {
          setEntityState(
            entity,
            "chase",
            timestamp,
            noise.originX,
            noise.originY,
          );
        }
      } else if (noise && entity.state !== "chase") {
        setEntityState(
          entity,
          "investigate",
          timestamp,
          noise.originX,
          noise.originY,
        );
      }
    }
  }

  if (entity.state === "chase") {
    if (timestamp - entity.lastSeenAt <= ENTITY_CHASE_MEMORY) {
      entity.targetX = entity.lastSeenX;
      entity.targetY = entity.lastSeenY;
    } else {
      setEntityState(entity, "search", timestamp, entity.targetX, entity.targetY);
    }
  } else if (entity.state === "search") {
    if (timestamp - entity.stateStartedAt > ENTITY_SEARCH_DURATION) {
      const target = chooseEntityRoamTarget(entity);
      setEntityState(entity, "roam", timestamp, target.x, target.y);
    } else if (Math.hypot(entity.targetX - entity.x, entity.targetY - entity.y) < 0.5) {
      const target = chooseEntityRoamTarget(entity);
      entity.targetX = target.x;
      entity.targetY = target.y;
      entity.nextPathAt = 0;
    }
  } else if (
    (entity.state === "roam" || entity.state === "investigate") &&
    Math.hypot(entity.targetX - entity.x, entity.targetY - entity.y) < 0.5
  ) {
    const target = chooseEntityRoamTarget(entity);
    setEntityState(entity, "roam", timestamp, target.x, target.y);
  }

  const movement = moveEntityTowardTarget(entity, timestamp, deltaSeconds);
  recordEntityMovementNoise(entity, movement.distance, timestamp);

}

function entityCombatConfig(entity) {
  return ENEMY_COMBAT_CONFIG[entity.kind] ?? ENEMY_COMBAT_CONFIG.red;
}

function getNearestAttackingEntity() {
  let nearest = null;

  for (const entity of state.entities) {
    const distance = Math.hypot(
      entity.x - state.playerX,
      entity.y - state.playerY,
    );
    const attackDistance =
      (Number.isFinite(entity.radius) ? entity.radius : ENTITY_RADIUS) +
      PLAYER_RADIUS +
      ENTITY_CAPTURE_DISTANCE;
    if (distance > attackDistance) {
      continue;
    }

    const stableId = String(entity.id ?? "");
    if (
      !nearest ||
      distance < nearest.distance - 0.000000001 ||
      (Math.abs(distance - nearest.distance) <= 0.000000001 &&
        stableId.localeCompare(nearest.stableId) < 0)
    ) {
      nearest = { entity, distance, stableId };
    }
  }

  return nearest?.entity ?? null;
}

function applyEnemyContactDamage(timestamp) {
  if (
    state.playerDead ||
    state.playerEscaped ||
    !Number.isFinite(timestamp) ||
    timestamp < state.playerInvulnerableUntil
  ) {
    return null;
  }

  const attacker = getNearestAttackingEntity();
  if (!attacker) {
    return null;
  }

  state.playerInvulnerableUntil =
    timestamp + PLAYER_INVULNERABILITY_DURATION;
  const config = entityCombatConfig(attacker);
  const multiplier =
    DAMAGE_MULTIPLIER_BY_DIFFICULTY[state.enemyDensity] ?? 1;
  adjustPlayerStat("health", -config.damage * multiplier);
  const attackerIndex = state.entities.indexOf(attacker);
  if (attackerIndex >= 0) {
    state.entities.splice(attackerIndex, 1);
  }
  return attacker;
}

function enemySanityDrainPerSecond(entity, obstacles = null) {
  const config = entityCombatConfig(entity);
  const distance = Math.hypot(
    entity.x - state.playerX,
    entity.y - state.playerY,
  );
  if (!Number.isFinite(distance) || distance > config.sanityRadius) {
    return 0;
  }

  const lineObstacles =
    obstacles ??
    collectObstaclesWithinRadius(
      Math.floor(state.playerX),
      Math.floor(state.playerY),
      config.sanityRadius,
    );
  const hasClearLine = hasLineOfSightBetween(
    state.playerX,
    state.playerY,
    entity.x,
    entity.y,
    lineObstacles,
  );
  const baseDrain =
    entity.state === "chase"
      ? config.chaseSanityDrain
      : config.rangeSanityDrain;
  return baseDrain * (hasClearLine ? 1 : 0.5);
}

function updatePlayerSanity(deltaSeconds) {
  if (
    state.playerDead ||
    state.playerEscaped ||
    !Number.isFinite(deltaSeconds) ||
    deltaSeconds <= 0
  ) {
    return 0;
  }

  const nearbyEntities = state.entities.filter((entity) => {
    const config = entityCombatConfig(entity);
    return (
      Math.hypot(entity.x - state.playerX, entity.y - state.playerY) <=
      config.sanityRadius
    );
  });
  if (nearbyEntities.length === 0) {
    return 0;
  }

  const maximumRadius = Math.max(
    ...nearbyEntities.map(
      (entity) => entityCombatConfig(entity).sanityRadius,
    ),
  );
  const obstacles = collectObstaclesWithinRadius(
    Math.floor(state.playerX),
    Math.floor(state.playerY),
    maximumRadius,
  );
  let strongestDrain = 0;
  for (const entity of nearbyEntities) {
    strongestDrain = Math.max(
      strongestDrain,
      enemySanityDrainPerSecond(entity, obstacles),
    );
  }

  const multiplier =
    SANITY_MULTIPLIER_BY_DIFFICULTY[state.enemyDensity] ?? 1;
  const scaledDrain = strongestDrain * multiplier;
  adjustPlayerStat("sanity", -scaledDrain * deltaSeconds);
  return scaledDrain;
}

function advanceEntitySimulation(timestamp) {
  const previousTimestamp = state.entityLastTimestamp || timestamp;
  const deltaSeconds = Math.min((timestamp - previousTimestamp) / 1000, 0.05);
  state.entityLastTimestamp = timestamp;

  if (!state.playerDead && !state.playerEscaped) {
    updatePlayerEnergy(deltaSeconds);
    updateActiveEntityChunks();
    for (const entity of state.entities) {
      updateEntity(entity, timestamp, deltaSeconds);
    }
    applyEnemyContactDamage(timestamp);
    if (!state.playerDead) {
      updatePlayerSanity(deltaSeconds);
    }
  }

  render();
  state.entityFrame = window.requestAnimationFrame(advanceEntitySimulation);
}

function startEntitySimulation() {
  if (!state.entityFrame) {
    state.entityLastTimestamp = 0;
    state.entityFrame = window.requestAnimationFrame(advanceEntitySimulation);
  }
}

function tryMove(direction) {
  if (state.playerDead || state.playerEscaped) {
    return;
  }

  const deltas = {
    north: [0, -PLAYER_STEP],
    south: [0, PLAYER_STEP],
    west: [-PLAYER_STEP, 0],
    east: [PLAYER_STEP, 0],
  };
  const [deltaX, deltaY] = deltas[direction];
  const profile = currentMovementProfile();
  const movement = movePlayerBy(
    deltaX * profile.speedMultiplier,
    deltaY * profile.speedMultiplier,
  );
  recordMovementNoise(movement.distance, performance.now());
  recordPlayerMovementSample(movement.distance, profile.mode);

  if (movement.moved) {
    captureNoiseHighlight();
    beginNoiseRetraction(performance.now());
  }

  render();
}

function approachValue(current, target, maximumDelta) {
  if (current < target) {
    return Math.min(target, current + maximumDelta);
  }

  return Math.max(target, current - maximumDelta);
}

function movementInput() {
  let horizontal = 0;
  let vertical = 0;

  if (state.movingDirections.has("west")) horizontal -= 1;
  if (state.movingDirections.has("east")) horizontal += 1;
  if (state.movingDirections.has("north")) vertical -= 1;
  if (state.movingDirections.has("south")) vertical += 1;

  if (horizontal !== 0 && vertical !== 0) {
    horizontal *= Math.SQRT1_2;
    vertical *= Math.SQRT1_2;
  }

  return { horizontal, vertical };
}

function advanceMovement(timestamp) {
  if (state.playerDead || state.playerEscaped) {
    state.movementFrame = 0;
    state.movementLastTimestamp = 0;
    return;
  }

  const previousTimestamp = state.movementLastTimestamp || timestamp;
  const deltaSeconds = Math.min((timestamp - previousTimestamp) / 1000, 0.05);
  state.movementLastTimestamp = timestamp;
  const input = movementInput();
  const profile = currentMovementProfile();
  const targetVelocityX =
    input.horizontal * PLAYER_MAX_SPEED * profile.speedMultiplier;
  const targetVelocityY =
    input.vertical * PLAYER_MAX_SPEED * profile.speedMultiplier;
  const accelerationX =
    targetVelocityX === 0 ? PLAYER_DECELERATION : PLAYER_ACCELERATION;
  const accelerationY =
    targetVelocityY === 0 ? PLAYER_DECELERATION : PLAYER_ACCELERATION;

  state.playerVelocityX = approachValue(
    state.playerVelocityX,
    targetVelocityX,
    accelerationX * deltaSeconds,
  );
  state.playerVelocityY = approachValue(
    state.playerVelocityY,
    targetVelocityY,
    accelerationY * deltaSeconds,
  );

  const movement = movePlayerBy(
    state.playerVelocityX * deltaSeconds,
    state.playerVelocityY * deltaSeconds,
  );
  if (movement.blockedX) {
    state.playerVelocityX = 0;
  }
  if (movement.blockedY) {
    state.playerVelocityY = 0;
  }
  recordMovementNoise(movement.distance, timestamp);
  recordPlayerMovementSample(movement.distance, profile.mode);

  if (movement.moved || input.horizontal !== 0 || input.vertical !== 0) {
    render();
  }

  const stillMoving =
    state.movingDirections.size > 0 ||
    Math.abs(state.playerVelocityX) > 0.001 ||
    Math.abs(state.playerVelocityY) > 0.001;

  if (stillMoving) {
    state.movementFrame = window.requestAnimationFrame(advanceMovement);
    return;
  }

  state.playerVelocityX = 0;
  state.playerVelocityY = 0;
  state.movementFrame = 0;
  state.movementLastTimestamp = 0;
  beginNoiseRetraction(timestamp);
  render();
}

function startMovement(direction) {
  if (state.playerDead || state.playerEscaped) {
    return;
  }

  state.movingDirections.add(direction);
  getAudioContext();

  if (!state.movementFrame) {
    state.movementLastTimestamp = 0;
    state.movementFrame = window.requestAnimationFrame(advanceMovement);
  }
}

function stopMovement(direction) {
  state.movingDirections.delete(direction);
}

function stopAllMovement() {
  state.movingDirections.clear();
  state.playerVelocityX = 0;
  state.playerVelocityY = 0;
  state.crouching = false;
  state.sprinting = false;
  state.movementNoiseDistance = 0;
  beginNoiseRetraction(performance.now());
  render();
}

function updateHover(event) {
  const rect = canvas.getBoundingClientRect();
  const screenX = event.clientX - rect.left;
  const screenY = event.clientY - rect.top;
  state.pointerScreenX = screenX;
  state.pointerScreenY = screenY;
  state.pointerInsideCanvas = true;
  updateHoveredGroundItemFromPointer();
  const worldX = Math.floor(toWorldX(screenX));
  const worldY = Math.floor(toWorldY(screenY));

  if (
    !state.perspectiveMode &&
    !state.visibleTiles.has(visibilityTileKey(worldX, worldY)) &&
    !state.exploredTiles.has(visibilityTileKey(worldX, worldY))
  ) {
    state.hover = null;
    hoverZoneReadout.textContent = "--";
    hoverReadout.hidden = true;
    return;
  }

  const profile = getRegionProfileForChunk(
    worldToChunk(worldX),
    worldToChunk(worldY),
  );
  const labelX = clamp(screenX + 15, 8, state.width - 170);
  const labelY = clamp(screenY + 15, 8, state.height - 52);

  state.hover = { x: worldX, y: worldY, profile };
  hoverZoneReadout.textContent = formatZone(profile);
  hoverZoneLabel.textContent = formatZone(profile);
  hoverCoordinateLabel.textContent = `X ${formatSignedCoordinate(worldX)} / Y ${formatSignedCoordinate(worldY)}`;
  hoverReadout.style.left = `${labelX}px`;
  hoverReadout.style.top = `${labelY}px`;
  hoverReadout.hidden = false;
}

seedForm.addEventListener("submit", (event) => {
  event.preventDefault();
  setSeed(seedInput.value);
});

worldSettingsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  applyWorldSettings();
});

languageSelect.addEventListener("change", () => {
  applyLanguage(languageSelect.value);
});

renderRateSelect.addEventListener("change", applyRenderRate);
customFrameRateInput.addEventListener("change", applyRenderRate);
audioToggle.addEventListener("change", applyAudioSettings);
audioVolumeInput.addEventListener("input", applyAudioSettings);
soundCueToggle.addEventListener("change", applySoundCueSetting);
exitGuidanceToggle.addEventListener("change", () => {
  setExitGuidance(exitGuidanceToggle.checked);
});

perspectiveToggle.addEventListener("change", () => {
  setPerspectiveMode(perspectiveToggle.checked);
});

for (const type of BIOME_TYPES) {
  biomeProbabilityInputs[type].addEventListener("input", updateBiomeSliderReadouts);
  biomeSizeInputs[type].addEventListener("input", updateBiomeSliderReadouts);
}

settingsButton.addEventListener("click", () => {
  setSettingsOpen(settingsPanel.hidden);
});

settingsCloseButton.addEventListener("click", () => {
  setSettingsOpen(false);
});

randomSeedButton.addEventListener("click", () => {
  setSeed(makeRandomSeed());
});

followButton.addEventListener("click", followPlayer);
failureRestartButton.addEventListener("click", restartGame);
successRestartButton.addEventListener("click", restartGame);
inventoryCloseButton?.addEventListener?.("click", () => {
  setInventoryOpen(false);
});
inventoryUseButton?.addEventListener?.("click", () => {
  if (state.inventoryContextSlot !== null) {
    useInventorySlot(state.inventoryContextSlot);
  }
});
inventoryDropButton?.addEventListener?.("click", () => {
  if (state.inventoryContextSlot !== null) {
    dropInventorySlot(state.inventoryContextSlot);
  }
});
Array.from(inventorySlotElements ?? []).forEach((element, elementIndex) => {
  element.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    event.stopPropagation?.();
    openInventoryContextMenu(
      inventorySlotIndex(element, elementIndex),
      event.clientX,
      event.clientY,
    );
  });
});
Array.from(hotbarSlotElements ?? []).forEach((element, elementIndex) => {
  const slotIndex = Number(element?.dataset?.hotbarSlot ?? elementIndex);
  element.addEventListener("click", () => {
    selectInventorySlot(slotIndex);
  });
  element.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    event.stopPropagation?.();
    useHotbarSlot(slotIndex);
  });
  element.addEventListener("dblclick", (event) => {
    event.preventDefault();
    useHotbarSlot(slotIndex);
  });
});
document.addEventListener?.("pointerdown", (event) => {
  if (
    state.inventoryContextSlot !== null &&
    !inventoryContextMenu?.contains?.(event.target)
  ) {
    closeInventoryContextMenu();
  }
});

moveButtons.forEach((button) => {
  const direction = button.dataset.move;

  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    startMovement(direction);
    button.setPointerCapture(event.pointerId);
  });

  function releaseButtonMovement(event) {
    stopMovement(direction);
    if (button.hasPointerCapture(event.pointerId)) {
      button.releasePointerCapture(event.pointerId);
    }
  }

  button.addEventListener("pointerup", releaseButtonMovement);
  button.addEventListener("pointercancel", releaseButtonMovement);
  button.addEventListener("lostpointercapture", () => {
    stopMovement(direction);
  });
  button.addEventListener("click", (event) => {
    if (event.detail === 0) {
      tryMove(direction);
    }
  });
});

canvas.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse" && event.button !== 2) {
    return;
  }

  event.preventDefault();
  stopZoomEasing();
  state.dragging = true;
  state.dragPointerId = event.pointerId;
  state.dragStartX = event.clientX;
  state.dragStartY = event.clientY;
  state.dragCameraX = state.cameraX;
  state.dragCameraY = state.cameraY;
  canvas.classList.add("dragging");
  canvas.style.cursor = "";
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener("pointermove", (event) => {
  if (state.dragging && event.pointerId === state.dragPointerId) {
    const deltaX = event.clientX - state.dragStartX;
    const deltaY = event.clientY - state.dragStartY;
    state.cameraX = state.dragCameraX - deltaX / state.zoom;
    state.cameraY = state.dragCameraY - deltaY / state.zoom;
    scheduleRender();
  }

  updateHover(event);
});

function stopDragging(event) {
  if (!state.dragging || event.pointerId !== state.dragPointerId) {
    return;
  }

  state.dragging = false;
  state.dragPointerId = null;
  canvas.classList.remove("dragging");
  updateHoveredGroundItemFromPointer();

  if (canvas.hasPointerCapture(event.pointerId)) {
    canvas.releasePointerCapture(event.pointerId);
  }

  state.cameraX = state.playerX;
  state.cameraY = state.playerY;
  render();
}

canvas.addEventListener("pointerup", stopDragging);
canvas.addEventListener("pointercancel", stopDragging);
canvas.addEventListener("contextmenu", (event) => {
  event.preventDefault();
});
canvas.addEventListener("auxclick", (event) => {
  if (event.button === 2) {
    event.preventDefault();
  }
});
canvas.addEventListener("pointerleave", () => {
  state.hover = null;
  state.pointerInsideCanvas = false;
  state.hoveredGroundItem = null;
  canvas.classList?.remove?.("item-hover");
  canvas.style.cursor = "";
  hoverZoneReadout.textContent = "--";
  hoverReadout.hidden = true;
});

canvas.addEventListener(
  "wheel",
  (event) => {
    event.preventDefault();
    const factor = event.deltaY > 0 ? 0.86 : 1.16;
    queueZoom(factor);
  },
  { passive: false },
);

function directionFromKey(key) {
  const moves = {
    ArrowUp: "north",
    w: "north",
    W: "north",
    ArrowDown: "south",
    s: "south",
    S: "south",
    ArrowLeft: "west",
    a: "west",
    A: "west",
    ArrowRight: "east",
    d: "east",
    D: "east",
  };

  return moves[key];
}

function handleGameKeyDown(event) {
  if (event.key === "Escape" && !settingsPanel.hidden) {
    event.preventDefault();
    setSettingsOpen(false);
    return;
  }

  if (event.key === "Escape") {
    if (state.inventoryContextSlot !== null) {
      event.preventDefault();
      closeInventoryContextMenu();
      return;
    }
    if (state.inventoryOpen) {
      event.preventDefault();
      setInventoryOpen(false);
      return;
    }
  }

  if (state.playerDead || state.playerEscaped) {
    return;
  }

  if (state.inventoryOpen) {
    if (event.key === "e" || event.key === "E") {
      event.preventDefault();
      setInventoryOpen(false);
    }
    return;
  }

  if (event.key === "f" || event.key === "F") {
    event.preventDefault();
    interactWithWorld();
    return;
  }

  const target = event.target;
  if (
    target instanceof HTMLInputElement ||
    target instanceof HTMLButtonElement ||
    target instanceof HTMLSelectElement
  ) {
    return;
  }

  const numericSlot = Number(event.key) - 1;
  if (
    Number.isInteger(numericSlot) &&
    numericSlot >= 0 &&
    numericSlot < INVENTORY_CAPACITY
  ) {
    event.preventDefault();
    selectInventorySlot(numericSlot);
    return;
  }

  if (event.key === "e" || event.key === "E") {
    event.preventDefault();
    toggleInventory();
    return;
  }

  if (event.key === "Control") {
    event.preventDefault();
    state.crouching = true;
    render();
    return;
  }

  if (event.key === "Shift") {
    event.preventDefault();
    state.sprinting = true;
    render();
    return;
  }

  const direction = directionFromKey(event.key);

  if (direction) {
    event.preventDefault();
    startMovement(direction);
  }
}

window.addEventListener("keydown", handleGameKeyDown);

window.addEventListener("keyup", (event) => {
  if (event.key === "Control") {
    event.preventDefault();
    state.crouching = false;
    render();
    return;
  }

  if (event.key === "Shift") {
    event.preventDefault();
    state.sprinting = false;
    render();
    return;
  }

  const direction = directionFromKey(event.key);

  if (direction) {
    event.preventDefault();
    stopMovement(direction);
  }
});

window.addEventListener("blur", stopAllMovement);

new ResizeObserver(resizeCanvas).observe(mapRegion);
applyLanguage(state.language);
setSeed(state.seed);
startEntitySimulation();
