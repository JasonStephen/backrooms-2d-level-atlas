"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const appSource = fs.readFileSync(
  path.join(__dirname, "..", "app.js"),
  "utf8",
);

function createElement(value = "") {
  const listeners = new Map();
  const attributes = new Map();
  const classes = new Set();
  const styleValues = new Map();

  return {
    value,
    checked: false,
    hidden: false,
    disabled: false,
    textContent: "",
    parentElement: null,
    style: {
      setProperty(name, nextValue) {
        styleValues.set(name, nextValue);
        this[name] = nextValue;
      },
      getPropertyValue(name) {
        return styleValues.get(name) ?? this[name] ?? "";
      },
    },
    dataset: {},
    classList: {
      add(...names) {
        names.forEach((name) => classes.add(name));
      },
      remove(...names) {
        names.forEach((name) => classes.delete(name));
      },
      contains(name) {
        return classes.has(name);
      },
    },
    addEventListener(type, listener) {
      const registeredListeners = listeners.get(type) ?? [];
      registeredListeners.push(listener);
      listeners.set(type, registeredListeners);
    },
    dispatch(type, event) {
      for (const listener of listeners.get(type) ?? []) {
        listener(event);
      }
    },
    setAttribute(name, nextValue) {
      attributes.set(name, String(nextValue));
    },
    getAttribute(name) {
      return attributes.get(name) ?? null;
    },
    contains(target) {
      return target === this;
    },
    getBoundingClientRect() {
      return { width: 0, height: 0, left: 0, top: 0 };
    },
    setPointerCapture() {},
    focus() {},
    hasPointerCapture() {
      return false;
    },
    releasePointerCapture() {},
  };
}

function createDrawingContext(commands = []) {
  return new Proxy(
    {},
    {
      get(target, property) {
        if (
          property === "createLinearGradient" ||
          property === "createRadialGradient"
        ) {
          return (...args) => {
            const gradient = {
              addColorStop(...colorStop) {
                commands.push({
                  operation: `${property}:addColorStop`,
                  args: colorStop,
                });
              },
            };
            commands.push({ operation: property, args });
            return gradient;
          };
        }

        if (!(property in target)) {
          target[property] = (...args) => {
            commands.push({ operation: property, args });
          };
        }
        return target[property];
      },
      set(target, property, value) {
        target[property] = value;
        commands.push({ operation: "set", property, value });
        return true;
      },
    },
  );
}

function createRuntime({ offscreenCanvas = false, domCanvas = false } = {}) {
  const drawingCommands = [];
  const fogCommands = [];
  const noiseCommands = [];
  const offscreenCanvases = [];
  const domCanvases = [];
  const drawingContext = createDrawingContext(drawingCommands);
  const fogDrawingContext = createDrawingContext(fogCommands);
  const noiseDrawingContext = createDrawingContext(noiseCommands);
  const elements = {
    "#mapCanvas": createElement(),
    "#fogCanvas": createElement(),
    "#noiseCanvas": createElement(),
    ".map-region": createElement(),
    "#seedForm": createElement(),
    "#seedInput": createElement("level-0-liminal"),
    "#randomSeedButton": createElement(),
    "#followButton": createElement(),
    "#coordinateReadout": createElement(),
    "#nearbyReadout": createElement(),
    "#seedReadout": createElement(),
    "#positionReadout": createElement(),
    "#chunkReadout": createElement(),
    "#zoneReadout": createElement(),
    "#hoverZoneReadout": createElement(),
    "#zoomReadout": createElement(),
    "#viewportReadout": createElement(),
    "#nearestExitReadout": createElement(),
    "#regionReadout": createElement(),
    "#wallStatsReadout": createElement(),
    "#performanceReadout": createElement(),
    "#renderRateReadout": createElement(),
    "#hoverReadout": createElement(),
    "#hoverZoneLabel": createElement(),
    "#hoverCoordinateLabel": createElement(),
    "#perspectiveToggle": createElement(),
    "#worldSettingsForm": createElement(),
    "#renderRateSelect": createElement("web"),
    "#customFrameRateField": createElement(),
    "#customFrameRateInput": createElement("75"),
    "#audioToggle": createElement(),
    "#audioToggleValue": createElement(),
    "#audioVolumeInput": createElement("55"),
    "#audioVolumeValue": createElement(),
    "#soundCueToggle": createElement(),
    "#soundCueToggleValue": createElement(),
    "#soundCueIndicator": createElement(),
    "#soundCueLabel": createElement(),
    "#soundCueDirection": createElement(),
    ".sound-cue-symbol": createElement(),
    "#enemyDensitySelect": createElement("few"),
    "#exitGuidanceToggle": createElement(),
    "#exitGuidanceValue": createElement(),
    "#failureOverlay": createElement(),
    "#failureRestartButton": createElement(),
    "#successOverlay": createElement(),
    "#successRestartButton": createElement(),
    "#chunkSizeSelect": createElement("6"),
    "#officeProbability": createElement("4"),
    "#mazeProbability": createElement("2"),
    "#columnsProbability": createElement("1"),
    "#denseProbability": createElement("4"),
    "#atriumProbability": createElement("3"),
    "#officeSize": createElement("3"),
    "#mazeSize": createElement("3"),
    "#columnsSize": createElement("3"),
    "#denseSize": createElement("3"),
    "#atriumSize": createElement("3"),
    "#languageSelect": createElement("zh"),
    "#movementReadout": createElement(),
    "#noiseReadout": createElement(),
    "#failureMessage": createElement(),
    "#healthValue": createElement(),
    "#healthBar": createElement(),
    "#healthProgress": createElement(),
    "#sanityValue": createElement(),
    "#sanityBar": createElement(),
    "#sanityProgress": createElement(),
    "#energyValue": createElement(),
    "#energyBar": createElement(),
    "#energyProgress": createElement(),
    "#inventoryPanel": createElement(),
    "#inventoryCloseButton": createElement(),
    "#inventorySlots": createElement(),
    "#inventoryHotbar": createElement(),
    "#inventoryContextMenu": createElement(),
    "#inventoryUseButton": createElement(),
    "#inventoryDropButton": createElement(),
    "#interactionToast": createElement(),
  };
  const inventorySlotElements = Array.from({ length: 4 }, (_, index) => {
    const element = createElement();
    element.dataset.inventorySlot = String(index);
    return element;
  });
  const hotbarSlotElements = Array.from({ length: 4 }, (_, index) => {
    const element = createElement();
    element.dataset.hotbarSlot = String(index);
    return element;
  });
  for (const stat of ["health", "sanity", "energy"]) {
    elements[`#${stat}Bar`].parentElement = elements[`#${stat}Progress`];
  }

  elements["#audioToggle"].checked = true;
  elements["#soundCueToggle"].checked = true;
  elements["#mapCanvas"].getContext = () => drawingContext;
  elements["#fogCanvas"].getContext = () => fogDrawingContext;
  elements["#noiseCanvas"].getContext = () => noiseDrawingContext;

  const sandbox = {
    console,
    Math,
    Map,
    Set,
    Array,
    Number,
    String,
    Boolean,
    Object,
    JSON,
    Date,
    Uint32Array,
    performance,
    document: {
      documentElement: { lang: "zh-CN" },
      createElement(tagName) {
        const element = createElement();

        if (domCanvas && tagName === "canvas") {
          element.width = 0;
          element.height = 0;
          element.getContext = () => createDrawingContext();
          domCanvases.push(element);
        }

        return element;
      },
      querySelector(selector) {
        return elements[selector] ?? createElement();
      },
      querySelectorAll(selector) {
        if (selector === "[data-inventory-slot]") return inventorySlotElements;
        if (selector === "[data-hotbar-slot]") return hotbarSlotElements;
        return [];
      },
    },
    window: {
      devicePixelRatio: 1,
      crypto: {
        getRandomValues(values) {
          values.fill(1);
        },
      },
      requestAnimationFrame() {
        return 1;
      },
      addEventListener() {},
      innerWidth: 1280,
      innerHeight: 720,
    },
    ResizeObserver: class {
      observe() {}
    },
    HTMLInputElement: class {},
    HTMLButtonElement: class {},
    HTMLSelectElement: class {},
  };

  if (offscreenCanvas) {
    sandbox.OffscreenCanvas = class {
      constructor(width, height) {
        this.width = width;
        this.height = height;
        this.closed = false;
        this.context = createDrawingContext();
        offscreenCanvases.push(this);
      }

      getContext() {
        return this.context;
      }

      close() {
        this.closed = true;
      }
    };
  }

  const context = vm.createContext(sandbox);
  vm.runInContext(appSource, context, { filename: "app.js" });

  return {
    run(source) {
      return vm.runInContext(source, context);
    },
    elements,
    inventorySlotElements,
    hotbarSlotElements,
    drawingCommands,
    fogCommands,
    noiseCommands,
    offscreenCanvases,
    domCanvases,
  };
}

function clearWorld(runtime) {
  runtime.run(
    "state.chunkCache.clear(); state.regionCache.clear(); state.mazeCache.clear(); state.denseCache.clear();",
  );
}

test("uses level-based biome controls with a 6 by 6 default chunk", () => {
  const runtime = createRuntime();
  const defaults = JSON.parse(
    runtime.run(
      "JSON.stringify({ probabilities: state.biomeProbabilityLevels, sizes: state.biomeSizeLevels, weights: state.biomeWeights })",
    ),
  );

  assert.deepEqual(defaults.probabilities, {
    office: 4,
    maze: 2,
    columns: 1,
    dense: 4,
    atrium: 3,
  });
  assert.deepEqual(defaults.sizes, {
    office: 3,
    maze: 3,
    columns: 3,
    dense: 3,
    atrium: 3,
  });
  assert.equal(runtime.run("CHUNK_SIZE"), 6);
  assert.equal(runtime.run("MAZE_PASSAGE_WIDTH"), 2);
  assert.equal(runtime.run("DENSE_PASSAGE_WIDTH"), 3);
  assert.equal(runtime.run("state.perspectiveMode"), false);
  assert.equal(runtime.run("state.enemyDensity"), "few");
  assert.equal(runtime.run("enemyMinimumSpawnChunkDistance()"), 5);
  assert.equal(runtime.run("EXPLORED_FOG_OPACITY"), 0.25);
  assert.equal(
    Object.values(defaults.weights).reduce((sum, value) => sum + value, 0),
    100,
  );
  assert.equal(runtime.run("MIN_ZOOM / INITIAL_ZOOM"), 0.67);
});

test("applies biome levels and rejects the removed 8 by 8 preset", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      document.querySelector("#officeProbability").value = "4";
      document.querySelector("#mazeProbability").value = "0";
      document.querySelector("#columnsProbability").value = "0";
      document.querySelector("#denseProbability").value = "0";
      document.querySelector("#atriumProbability").value = "0";
      document.querySelector("#officeSize").value = "1";
      document.querySelector("#mazeSize").value = "2";
      document.querySelector("#columnsSize").value = "3";
      document.querySelector("#denseSize").value = "4";
      document.querySelector("#atriumSize").value = "5";
      document.querySelector("#chunkSizeSelect").value = "12";
      applyWorldSettings();
      const applied = {
        chunkSize: CHUNK_SIZE,
        probabilities: state.biomeProbabilityLevels,
        sizes: state.biomeSizeLevels,
        weights: state.biomeWeights,
      };

      document.querySelector("#chunkSizeSelect").value = "8";
      applyWorldSettings();
      return JSON.stringify({ applied, chunkSizeAfterInvalid: CHUNK_SIZE });
    })()`),
  );

  assert.equal(result.applied.chunkSize, 12);
  assert.deepEqual(result.applied.probabilities, {
    office: 4,
    maze: 0,
    columns: 0,
    dense: 0,
    atrium: 0,
  });
  assert.deepEqual(result.applied.sizes, {
    office: 1,
    maze: 2,
    columns: 3,
    dense: 4,
    atrium: 5,
  });
  assert.deepEqual(result.applied.weights, {
    office: 100,
    maze: 0,
    columns: 0,
    dense: 0,
    atrium: 0,
  });
  assert.equal(result.chunkSizeAfterInvalid, 12);
});

test("an extra-large biome fills its entire region while a tiny biome does not", () => {
  const runtime = createRuntime();
  const coverage = JSON.parse(
    runtime.run(`(() => {
      setSeed("biome-size-coverage");
      state.biomeWeights = { office: 100, maze: 0, columns: 0, dense: 0, atrium: 0 };
      state.biomeSizeLevels = { office: 5, maze: 3, columns: 3, dense: 3, atrium: 3 };
      const clearCaches = () => {
        state.chunkCache.clear();
        state.regionCache.clear();
        state.mazeCache.clear();
        state.denseCache.clear();
      };
      clearCaches();
      let extraLargeOfficeChunks = 0;
      for (let y = -8; y <= 8; y += 1) {
        for (let x = -8; x <= 8; x += 1) {
          if (getRegionProfileForChunk(x, y).type === "office") {
            extraLargeOfficeChunks += 1;
          }
        }
      }

      state.biomeSizeLevels.office = 1;
      clearCaches();
      let tinyOfficeChunks = 0;
      for (let y = -8; y <= 8; y += 1) {
        for (let x = -8; x <= 8; x += 1) {
          if (getRegionProfileForChunk(x, y).type === "office") {
            tinyOfficeChunks += 1;
          }
        }
      }

      return JSON.stringify({ extraLargeOfficeChunks, tinyOfficeChunks });
    })()`),
  );

  assert.equal(coverage.extraLargeOfficeChunks, 289);
  assert.ok(coverage.tinyOfficeChunks < coverage.extraLargeOfficeChunks);
});

test("column hall scale shifts the former small area into the medium level", () => {
  const runtime = createRuntime();
  const ratios = JSON.parse(
    runtime.run(`(() => {
      const values = [];
      for (let level = 1; level <= 5; level += 1) {
        state.biomeSizeLevels.columns = level;
        values.push(getBiomeSizeRatio("columns"));
      }
      return JSON.stringify(values);
    })()`),
  );

  assert.deepEqual(ratios, [0.05, 0.12, 0.28, 0.55, 1]);
});

test("room doors are never one tile wide", () => {
  const runtime = createRuntime();
  const widths = JSON.parse(
    runtime.run(`(() => {
      const random = mulberry32(42);
      const values = [];
      for (let end = 4; end <= 16; end += 1) {
        for (let index = 0; index < 20; index += 1) {
          const [start, finish] = makeDoorGap(random, 0, end);
          values.push(finish - start);
        }
      }
      return JSON.stringify(values);
    })()`),
  );

  assert.ok(widths.every((width) => width >= 2 && width <= 3));
});

test("visibility is blocked by walls and remembers the player tile", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      setSeed("vision-wall");
      state.biomeWeights = { office: 100, maze: 0, columns: 0, dense: 0, atrium: 0 };
      state.biomeSizeLevels = { office: 5, maze: 3, columns: 3, dense: 3, atrium: 3 };
      state.chunkCache.clear();
      state.regionCache.clear();
      state.mazeCache.clear();
      state.denseCache.clear();

      let wall = null;
      for (let chunkY = -4; chunkY <= 4 && !wall; chunkY += 1) {
        for (let chunkX = -4; chunkX <= 4 && !wall; chunkX += 1) {
          const plan = getChunkPlan(chunkX, chunkY);
          for (const key of plan.verticalWalls) {
            const [x, y] = key.split(",").map(Number);
            const playerX = x - 0.5;
            const playerY = y + 0.5;
            if (!touchesSolid(playerX, playerY)) {
              wall = { x, y, playerX, playerY };
              break;
            }
          }
        }
      }

      state.playerX = wall.playerX;
      state.playerY = wall.playerY;
      state.perspectiveMode = false;
      resetExploration();
      updateVisibility(true);
      const playerTile = visibilityTileKey(wall.x - 1, wall.y);
      const blockedTile = visibilityTileKey(wall.x, wall.y);
      setPerspectiveMode(true);

      return JSON.stringify({
        playerVisible: state.exploredTiles.has(playerTile),
        blockedVisible: state.visibleTiles.has(blockedTile),
        eastRayDistance: state.visibilityRays[0].distance,
        rayCount: state.visibilityRays.length,
        perspectiveMode: state.perspectiveMode,
      });
    })()`),
  );

  assert.equal(result.playerVisible, true);
  assert.equal(result.blockedVisible, false);
  assert.ok(result.rayCount >= runtime.run("VISION_BASE_RAY_COUNT"));
  assert.ok(result.eastRayDistance < runtime.run("VISION_RADIUS"));
  assert.equal(result.perspectiveMode, true);
});

test("visibility is blocked by free pillars", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      setSeed("vision-pillar");
      state.biomeWeights = { office: 0, maze: 0, columns: 100, dense: 0, atrium: 0 };
      state.biomeSizeLevels = { office: 3, maze: 3, columns: 5, dense: 3, atrium: 3 };
      state.chunkCache.clear();
      state.regionCache.clear();
      state.mazeCache.clear();
      state.denseCache.clear();

      let pillar = null;
      for (let chunkY = -4; chunkY <= 4 && !pillar; chunkY += 1) {
        for (let chunkX = -4; chunkX <= 4 && !pillar; chunkX += 1) {
          const plan = getChunkPlan(chunkX, chunkY);
          const baseX = chunkToWorldOrigin(chunkX);
          const baseY = chunkToWorldOrigin(chunkY);
          for (const key of plan.freePillars) {
            const [x, y] = key.split(",").map(Number);
            if (
              x > baseX &&
              x < baseX + CHUNK_SIZE - 1 &&
              y > baseY &&
              y < baseY + CHUNK_SIZE - 1
            ) {
              pillar = { x, y };
              break;
            }
          }
        }
      }

      state.playerX = pillar.x - 0.5;
      state.playerY = pillar.y - 0.5;
      state.perspectiveMode = false;
      resetExploration();
      updateVisibility(true);

      return JSON.stringify({
        targetVisible: state.visibleTiles.has(visibilityTileKey(pillar.x, pillar.y)),
      });
    })()`),
  );

  assert.equal(result.targetVisible, false);
});

test("vision rays stop exactly at a shared wall corner", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      state.playerX = 0.5;
      state.playerY = 0.5;
      const obstacles = {
        verticalWalls: new Set(["1,0"]),
        horizontalWalls: new Set(["0,1"]),
        pillars: new Set(),
      };
      const distance = traceVisionRay(Math.PI / 4, obstacles);
      const visiblePastCorner = hasLineOfSight(1.5, 1.5, obstacles);
      return JSON.stringify({ distance, visiblePastCorner });
    })()`),
  );

  assert.ok(
    Math.abs(
      result.distance - (Math.SQRT1_2 - runtime.run("VISION_SURFACE_OFFSET")),
    ) < 1e-9,
  );
  assert.equal(result.visiblePastCorner, false);
});

test("default view renders a dim exploration overlay and x-ray clears it", () => {
  const runtime = createRuntime();
  runtime.run(`(() => {
    setSeed("fog-overlay");
    state.width = 420;
    state.height = 300;
    state.zoom = 30;
    state.playerX = 0.5;
    state.playerY = 0.5;
    state.perspectiveMode = false;
    resetExploration();
    drawFogOfWar({ left: -4, right: 4, top: -4, bottom: 4 });
  })()`);

  const defaultOperations = runtime.fogCommands.map(
    (command) => command.operation,
  );
  const defaultValues = runtime.fogCommands.map((command) => command.value);
  const linearGradientStops = runtime.fogCommands
    .filter((command) => command.operation === "createLinearGradient:addColorStop")
    .map((command) => command.args[1]);
  const radialGradientStops = runtime.fogCommands
    .filter((command) => command.operation === "createRadialGradient:addColorStop")
    .map((command) => command.args[1]);

  assert.ok(defaultOperations.includes("clearRect"));
  assert.ok(defaultOperations.includes("createLinearGradient"));
  assert.ok(defaultOperations.includes("createRadialGradient"));
  assert.ok(defaultValues.includes("#000000"));
  assert.ok(defaultValues.includes("destination-out"));
  assert.ok(defaultValues.includes("source-over"));
  assert.ok(
    defaultValues.includes(`rgba(0, 0, 0, ${1 - 0.25})`),
  );
  assert.ok(
    linearGradientStops.includes(`rgba(0, 0, 0, ${1 - 0.25})`),
  );
  assert.ok(linearGradientStops.includes("rgba(0, 0, 0, 0)"));
  assert.ok(radialGradientStops.includes("rgba(0, 0, 0, 0.25)"));
  assert.ok(radialGradientStops.includes("rgba(0, 0, 0, 0)"));

  runtime.fogCommands.length = 0;
  runtime.run(
    `state.perspectiveMode = true; drawFogOfWar({ left: -4, right: 4, top: -4, bottom: 4 });`,
  );

  assert.deepEqual(
    runtime.fogCommands.map((command) => command.operation),
    ["clearRect"],
  );
});

test("map panning uses the right mouse button and suppresses browser context menus", () => {
  const runtime = createRuntime();
  const canvas = runtime.elements["#mapCanvas"];
  const createPointerEvent = (button, pointerId) => ({
    pointerType: "mouse",
    button,
    pointerId,
    clientX: 120,
    clientY: 80,
    prevented: false,
    preventDefault() {
      this.prevented = true;
    },
  });

  const leftPointer = createPointerEvent(0, 1);
  canvas.dispatch("pointerdown", leftPointer);
  assert.equal(runtime.run("state.dragging"), false);
  assert.equal(leftPointer.prevented, false);

  const rightPointer = createPointerEvent(2, 2);
  canvas.dispatch("pointerdown", rightPointer);
  assert.equal(runtime.run("state.dragging"), true);
  assert.equal(runtime.run("state.dragPointerId"), 2);
  assert.equal(rightPointer.prevented, true);

  const dragMove = createPointerEvent(2, 2);
  dragMove.clientX = 180;
  dragMove.clientY = 140;
  canvas.dispatch("pointermove", dragMove);
  assert.notEqual(runtime.run("state.cameraX"), runtime.run("state.playerX"));

  const contextMenu = {
    button: 2,
    prevented: false,
    preventDefault() {
      this.prevented = true;
    },
  };
  canvas.dispatch("contextmenu", contextMenu);
  assert.equal(contextMenu.prevented, true);

  canvas.dispatch("pointerup", rightPointer);
  assert.equal(runtime.run("state.dragging"), false);
  assert.equal(runtime.run("state.cameraX"), runtime.run("state.playerX"));
  assert.equal(runtime.run("state.cameraY"), runtime.run("state.playerY"));
});

test("wheel zoom eases toward its target while keeping the player centered", () => {
  const runtime = createRuntime();
  const initialZoom = runtime.run("INITIAL_ZOOM");
  const result = JSON.parse(
    runtime.run(`(() => {
      state.width = 800;
      state.height = 600;
      state.playerX = 12.25;
      state.playerY = -7.75;
      state.zoom = INITIAL_ZOOM;
      state.zoomTarget = INITIAL_ZOOM;
      state.cameraX = state.playerX + 5;
      state.cameraY = state.playerY - 3;

      queueZoom(1.16);
      const target = state.zoomTarget;
      advanceZoomEasing(16, state.zoomAnimationToken);
      const afterFirstFrame = {
        zoom: state.zoom,
        cameraX: state.cameraX,
        cameraY: state.cameraY,
        playerScreenX: toScreenX(state.playerX),
        playerScreenY: toScreenY(state.playerY),
      };
      stopZoomEasing();

      return JSON.stringify({
        target,
        afterFirstFrame,
        frame: state.zoomAnimationFrame,
        zoomTarget: state.zoomTarget,
      });
    })()`),
  );

  assert.ok(result.afterFirstFrame.zoom > initialZoom);
  assert.ok(result.afterFirstFrame.zoom < result.target);
  assert.equal(result.afterFirstFrame.cameraX, 12.25);
  assert.equal(result.afterFirstFrame.cameraY, -7.75);
  assert.equal(result.afterFirstFrame.playerScreenX, 400);
  assert.equal(result.afterFirstFrame.playerScreenY, 300);
  assert.equal(result.frame, 0);
  assert.equal(result.zoomTarget, result.afterFirstFrame.zoom);
});

test("player movement follows the player without resetting the camera offset", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      setSeed("free-camera-movement");
      let startingPoint = null;

      for (let y = -12; y <= 12 && !startingPoint; y += 1) {
        for (let x = -12; x <= 12 && !startingPoint; x += 1) {
          const playerX = x + 0.35;
          const playerY = y + 0.5;
          if (
            !touchesSolid(playerX, playerY) &&
            !touchesSolid(playerX + 0.2, playerY)
          ) {
            startingPoint = { playerX, playerY };
          }
        }
      }

      state.playerX = startingPoint.playerX;
      state.playerY = startingPoint.playerY;
      state.cameraX = state.playerX + 4;
      state.cameraY = state.playerY - 3;
      const movement = movePlayerBy(0.2, 0);

      return JSON.stringify({
        moved: movement.moved,
        offset: {
          x: state.cameraX - state.playerX,
          y: state.cameraY - state.playerY,
        },
        cameraMoved: state.cameraX > startingPoint.playerX + 4,
      });
    })()`),
  );

  assert.equal(result.moved, true);
  assert.deepEqual(result.offset, { x: 4, y: -3 });
  assert.equal(result.cameraMoved, true);
});

test("player movement leaves a right-dragged camera under mouse control", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      setSeed("drag-camera-movement");
      let startingPoint = null;

      for (let y = -12; y <= 12 && !startingPoint; y += 1) {
        for (let x = -12; x <= 12 && !startingPoint; x += 1) {
          const playerX = x + 0.35;
          const playerY = y + 0.5;
          if (
            !touchesSolid(playerX, playerY) &&
            !touchesSolid(playerX + 0.2, playerY)
          ) {
            startingPoint = { playerX, playerY };
          }
        }
      }

      state.playerX = startingPoint.playerX;
      state.playerY = startingPoint.playerY;
      state.cameraX = state.playerX + 4;
      state.cameraY = state.playerY - 3;
      state.dragging = true;
      const initialCamera = { x: state.cameraX, y: state.cameraY };
      const movement = movePlayerBy(0.2, 0);

      return JSON.stringify({
        moved: movement.moved,
        initialCamera,
        camera: { x: state.cameraX, y: state.cameraY },
      });
    })()`),
  );

  assert.equal(result.moved, true);
  assert.deepEqual(result.camera, result.initialCamera);
});

test("render rate supports web sync, presets, and a bounded custom value", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      const preset = document.querySelector("#renderRateSelect");
      const custom = document.querySelector("#customFrameRateInput");
      const customField = document.querySelector("#customFrameRateField");

      preset.value = "120";
      applyRenderRate();
      const high = {
        rate: state.renderFrameRate,
        customHidden: customField.hidden,
        customDisabled: custom.disabled,
      };

      preset.value = "custom";
      custom.value = "87";
      applyRenderRate();
      const customRate = {
        rate: state.renderFrameRate,
        customHidden: customField.hidden,
        customDisabled: custom.disabled,
      };

      preset.value = "custom";
      custom.value = "999";
      applyRenderRate();
      const capped = state.renderFrameRate;

      preset.value = "web";
      applyRenderRate();
      const web = state.renderFrameRate;

      return JSON.stringify({ high, customRate, capped, web });
    })()`),
  );

  assert.deepEqual(result.high, {
    rate: 120,
    customHidden: true,
    customDisabled: true,
  });
  assert.deepEqual(result.customRate, {
    rate: 87,
    customHidden: false,
    customDisabled: false,
  });
  assert.equal(result.capped, 240);
  assert.equal(result.web, 0);
});

test("movement profiles apply crouch priority and the requested speed changes", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      state.crouching = false;
      state.sprinting = false;
      const walk = currentMovementProfile();
      state.sprinting = true;
      const sprint = currentMovementProfile();
      state.crouching = true;
      const crouch = currentMovementProfile();
      return JSON.stringify({ walk, sprint, crouch });
    })()`),
  );

  assert.equal(result.walk.mode, "walk");
  assert.equal(result.walk.speedMultiplier, 1);
  assert.equal(result.sprint.mode, "sprint");
  assert.equal(result.sprint.speedMultiplier, 1.5);
  assert.equal(result.crouch.mode, "crouch");
  assert.equal(result.crouch.speedMultiplier, 0.5);
  assert.ok(result.crouch.noise < result.walk.noise);
  assert.ok(result.sprint.noise > result.walk.noise);
});

test("walls retain exactly 25 percent of noise energy", () => {
  const runtime = createRuntime();
  const attenuation = JSON.parse(
    runtime.run(
      "JSON.stringify({ oneWall: attenuateNoiseThroughWall(1), twoWalls: attenuateNoiseThroughWall(attenuateNoiseThroughWall(1)) })",
    ),
  );

  assert.equal(attenuation.oneWall, 0.25);
  assert.equal(attenuation.twoWalls, 0.0625);
});

test("sound rays expose a lower-energy segment immediately after one wall", () => {
  const runtime = createRuntime();
  const traced = JSON.parse(
    runtime.run(`(() => {
      const obstacles = {
        verticalWalls: new Set(["1,0"]),
        horizontalWalls: new Set(),
        pillars: new Set(),
      };
      const ray = traceSoundRay({
        originX: 0.5,
        originY: 0.5,
        directionX: 1,
        directionY: 0,
        energy: 1,
        range: 3,
        bounces: 0,
        pathDistance: 0,
      }, obstacles);
      const beforeWall = ray.segments[0];
      const afterWall = ray.segments[1];
      return JSON.stringify({
        beforeWall,
        afterWall,
      });
    })()`),
  );

  assert.equal(traced.beforeWall.blocked, true);
  assert.equal(traced.afterWall.blocked, false);
  assert.ok(traced.beforeWall.endEnergy < traced.beforeWall.startEnergy);
  assert.ok(traced.afterWall.startEnergy < traced.beforeWall.endEnergy);
  assert.ok(
    Math.abs(
      traced.afterWall.startEnergy -
        traced.beforeWall.endEnergy * 0.25,
    ) < 1e-9,
  );
});

test("noise rays create one weak reflection and stop reflecting after the limit", () => {
  const runtime = createRuntime();
  const traced = JSON.parse(
    runtime.run(`(() => {
      const obstacles = {
        verticalWalls: new Set(["1,0"]),
        horizontalWalls: new Set(),
        pillars: new Set(),
      };
      const baseRay = {
        originX: 0.5,
        originY: 0.5,
        directionX: 1,
        directionY: 0,
        energy: 1,
        range: 3,
        bounces: 0,
      };
      const first = traceSoundRay(baseRay, obstacles);
      const limited = traceSoundRay({ ...baseRay, bounces: SOUND_MAX_BOUNCES }, obstacles);
      return JSON.stringify({
        firstHits: first.wallHits,
        firstReflections: first.reflections.length,
        reflectedEnergy: first.reflections[0]?.energy,
        limitedReflections: limited.reflections.length,
      });
    })()`),
  );

  assert.equal(traced.firstHits, 1);
  assert.equal(traced.firstReflections, 1);
  assert.ok(traced.reflectedEnergy > 0);
  assert.ok(traced.reflectedEnergy < 0.25);
  assert.equal(traced.limitedReflections, 0);
});

test("noise highlight alpha drops with distance and after wall transmission", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`JSON.stringify({
      near: noiseHighlightAlpha(1, 1),
      far: noiseHighlightAlpha(Math.exp(-SOUND_DISTANCE_DECAY * 6), 1),
      behindWall: noiseHighlightAlpha(0.25, 1),
    })`),
  );

  assert.ok(result.near > result.far);
  assert.ok(result.far > result.behindWall);
  assert.ok(result.behindWall > 0);
});

test("sound controls update mute state and volume without affecting the noise model", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      const toggle = document.querySelector("#audioToggle");
      const volume = document.querySelector("#audioVolumeInput");
      toggle.checked = false;
      volume.value = "73";
      applyAudioSettings();
      const muted = {
        enabled: state.audioEnabled,
        volume: state.audioVolume,
        label: document.querySelector("#audioToggleValue").textContent,
        volumeLabel: document.querySelector("#audioVolumeValue").textContent,
      };
      const profile = currentMovementProfile();
      return JSON.stringify({ muted, noise: profile.noise });
    })()`),
  );

  assert.equal(result.muted.enabled, false);
  assert.equal(result.muted.volume, 0.73);
  assert.equal(result.muted.label, "关闭");
  assert.equal(result.muted.volumeLabel, "73%");
  assert.equal(result.noise, 0.48);
});

test("sound cues show nearby external direction and hide own or disabled sounds", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      state.width = 800;
      state.height = 600;
      state.zoom = 30;
      state.playerX = 0;
      state.playerY = 0;
      state.cameraX = 0;
      state.cameraY = 0;
      state.soundCueEnabled = true;
      const ownSound = {
        id: 1,
        source: "player",
        originX: -2,
        originY: 0,
        timestamp: 100,
        intensity: 1,
        range: 10,
        frontier: [],
      };
      const entitySound = {
        id: 2,
        source: "entity",
        originX: 4,
        originY: 0,
        timestamp: 100,
        intensity: 1,
        range: 10,
        frontier: [],
      };
      state.noiseEvents = [ownSound, entitySound];
      const cue = syncSoundCue(100);
      const visible = {
        eventId: cue?.event.id,
        hidden: document.querySelector("#soundCueIndicator").hidden,
        direction: document.querySelector("#soundCueDirection").textContent,
        left: document.querySelector("#soundCueIndicator").style.left,
        top: document.querySelector("#soundCueIndicator").style.top,
        arrow: document.querySelector(".sound-cue-symbol").style.transform,
      };

      state.noiseEvents = [ownSound];
      syncSoundCue(100);
      const ownHidden = document.querySelector("#soundCueIndicator").hidden;

      const toggle = document.querySelector("#soundCueToggle");
      toggle.checked = false;
      applySoundCueSetting();
      return JSON.stringify({
        visible,
        ownHidden,
        enabled: state.soundCueEnabled,
        toggleLabel: document.querySelector("#soundCueToggleValue").textContent,
        disabledHidden: document.querySelector("#soundCueIndicator").hidden,
      });
    })()`),
  );

  assert.equal(result.visible.eventId, 2);
  assert.equal(result.visible.hidden, false);
  assert.equal(result.visible.direction, "东 · 4.0 格");
  assert.ok(Number.parseFloat(result.visible.left) > 400);
  assert.equal(Number.parseFloat(result.visible.top), 300);
  assert.match(result.visible.arrow, /1\.5707/);
  assert.equal(result.ownHidden, true);
  assert.equal(result.enabled, false);
  assert.equal(result.toggleLabel, "关闭");
  assert.equal(result.disabledHidden, true);
});
test("entity footsteps use the player movement sound profiles with an entity source", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      const entity = {
        id: "stalker-test",
        x: 4.5,
        y: -2.5,
        state: "roam",
        movementNoiseDistance: 0,
      };
      recordEntityMovementNoise(entity, MOVEMENT_PROFILES.walk.stepDistance, 100);
      const walk = state.noiseEvents.at(-1);
      entity.state = "chase";
      recordEntityMovementNoise(entity, MOVEMENT_PROFILES.sprint.stepDistance, 200);
      const sprint = state.noiseEvents.at(-1);
      return JSON.stringify({
        walk: {
          source: walk.source,
          sourceId: walk.sourceId,
          mode: walk.mode,
          intensity: walk.intensity,
          range: walk.range,
          originX: walk.originX,
          originY: walk.originY,
        },
        sprint: {
          source: sprint.source,
          mode: sprint.mode,
          intensity: sprint.intensity,
          range: sprint.range,
        },
      });
    })()`),
  );

  assert.deepEqual(result.walk, {
    source: "entity",
    sourceId: "stalker-test",
    mode: "walk",
    intensity: 0.48,
    range: 6,
    originX: 4.5,
    originY: -2.5,
  });
  assert.deepEqual(result.sprint, {
    source: "entity",
    mode: "sprint",
    intensity: 1,
    range: 10,
  });
});

test("entities ignore other entity footstep events when listening for the player", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      const entity = {
        x: 1.5,
        y: 0.5,
        lastHeardNoiseId: null,
      };
      state.noiseEvents = [{
        id: 1,
        source: "entity",
        originX: 0.5,
        originY: 0.5,
        timestamp: 100,
        intensity: 1,
        range: 10,
      }];
      return JSON.stringify({ heard: entityHearsNoise(entity, 120) });
    })()`),
  );

  assert.equal(result.heard, null);
});

test("purple entities hear more sharply than reduced-sensitivity red entities", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(
      "JSON.stringify({ threshold: ENTITY_DIRECT_CHASE_HEARING_THRESHOLD, red: entityNoiseAlertChance({ kind: 'red' }, 0.1), purple: entityNoiseAlertChance({ kind: 'purple' }, 0.1), redMultiplier: entityHearingMultiplier({ kind: 'red' }), purpleMultiplier: entityHearingMultiplier({ kind: 'purple' }), redRange: entityHearingRange({ kind: 'red' }, { range: 10 }), purpleRange: entityHearingRange({ kind: 'purple' }, { range: 10 }) })",
    ),
  );

  assert.equal(result.threshold, 0.12);
  assert.equal(result.redMultiplier, 0.72);
  assert.equal(result.purpleMultiplier, 1.45);
  assert.ok(Math.abs(result.redRange - 7.2) < 1e-9);
  assert.ok(Math.abs(result.purpleRange - 14.5) < 1e-9);
  assert.ok(result.purple > result.red);
  assert.equal(result.purple, 1);
});

test("a sufficiently loud player sound makes an enemy chase without line of sight", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      state.playerX = 4.5;
      state.playerY = 0.5;
      const entity = {
        id: "hearing-test",
        kind: "red",
        x: 0.5,
        y: 0.5,
        radius: ENTITY_RADIUS,
        facing: Math.PI,
        state: "roam",
        stateStartedAt: 0,
        targetX: 0.5,
        targetY: 0.5,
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
      state.noiseEvents = [{
        id: 1,
        source: "player",
        originX: 0.5,
        originY: 0.5,
        timestamp: 100,
        intensity: 0.2,
        range: 10,
      }];
      const originalCollector = collectObstaclesWithinRadius;
      collectObstaclesWithinRadius = () => ({
        verticalWalls: new Set(),
        horizontalWalls: new Set(),
        pillars: new Set(),
      });
      updateEntity(entity, 100, 0);
      collectObstaclesWithinRadius = originalCollector;
      return JSON.stringify({
        state: entity.state,
        targetX: entity.targetX,
        targetY: entity.targetY,
      });
    })()`),
  );

  assert.equal(result.state, "chase");
  assert.equal(result.targetX, 0.5);
  assert.equal(result.targetY, 0.5);
});

test("purple entities have no vision but can chase a quieter player sound", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      state.playerX = 3.5;
      state.playerY = 0.5;
      const entity = {
        id: "purple-hearing-test",
        kind: "purple",
        x: 0.5,
        y: 0.5,
        radius: ENTITY_RADIUS,
        facing: 0,
        state: "roam",
        stateStartedAt: 0,
        targetX: 0.5,
        targetY: 0.5,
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
      state.noiseEvents = [{
        id: 1,
        source: "player",
        originX: 0.5,
        originY: 0.5,
        timestamp: 100,
        intensity: 0.1,
        range: 10,
      }];
      const originalCollector = collectObstaclesWithinRadius;
      collectObstaclesWithinRadius = () => ({
        verticalWalls: new Set(),
        horizontalWalls: new Set(),
        pillars: new Set(),
      });
      updateEntity(entity, 100, 0);
      collectObstaclesWithinRadius = originalCollector;
      return JSON.stringify({
        visionRays: entity.vision.rays.length,
        state: entity.state,
      });
    })()`),
  );

  assert.equal(result.visionRays, 0);
  assert.equal(result.state, "chase");
});

test("death opens the failure screen and restart resets the current world", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      state.seed = "failure-screen";
      state.seedHash = hashText(state.seed);
      state.playerX = 2.5;
      state.playerY = 3.5;
      state.entities = [{ id: "stalker" }];
      state.health = 0;
      state.playerDead = true;
      state.deathCause = "health";
      showFailureScreen();
      const shown = !document.querySelector("#failureOverlay").hidden;
      document.querySelector("#failureRestartButton").dispatch("click", {});
      return JSON.stringify({
        shown,
        hiddenAfterRestart: document.querySelector("#failureOverlay").hidden,
        deadAfterRestart: state.playerDead,
        healthAfterRestart: state.health,
        sanityAfterRestart: state.sanity,
        energyAfterRestart: state.energy,
        entityCount: state.entities.length,
        playerX: state.playerX,
        playerY: state.playerY,
        spawnLimit: PLAYER_SPAWN_LIMIT,
      });
    })()`),
  );

  assert.equal(result.shown, true);
  assert.equal(result.hiddenAfterRestart, true);
  assert.equal(result.deadAfterRestart, false);
  assert.equal(result.healthAfterRestart, 100);
  assert.equal(result.sanityAfterRestart, 100);
  assert.equal(result.energyAfterRestart, 100);
  assert.equal(result.entityCount, 0);
  assert.ok(Math.abs(result.playerX) <= result.spawnLimit + 0.5);
  assert.ok(Math.abs(result.playerY) <= result.spawnLimit + 0.5);
});

test("each new session spawns the player within plus or minus 100 tiles", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      setSeed("random-spawn");
      return JSON.stringify({
        x: state.playerX,
        y: state.playerY,
        withinRange:
          Math.abs(state.playerX) <= PLAYER_SPAWN_LIMIT + 0.5 &&
          Math.abs(state.playerY) <= PLAYER_SPAWN_LIMIT + 0.5,
      });
    })()`),
  );

  assert.equal(result.withinRange, true);
});

test("infinite exit cells create clear two by two exits outside the origin safe radius", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      const originalClear = exitFootprintIsClear;
      exitFootprintIsClear = () => true;
      state.sessionNonce = "exit-test";
      resetExits();
      const exits = [];
      for (let cellY = -3; cellY <= 3; cellY += 1) {
        for (let cellX = -3; cellX <= 3; cellX += 1) {
          const exit = getExitForGridCell(cellX, cellY);
          if (exit) exits.push(exit);
        }
      }
      const first = getExitForGridCell(3, 1);
      const next = getExitForGridCell(4, 1);
      exitFootprintIsClear = originalClear;
      return JSON.stringify({
        count: exits.length,
        allOutsideOrigin: exits.every((exit) =>
          Math.hypot(exit.x + 1, exit.y + 1) >= EXIT_MIN_ORIGIN_DISTANCE,
        ),
        neighborDistance: Math.hypot(first.x - next.x, first.y - next.y),
      });
    })()`),
  );

  assert.ok(result.count > 15);
  assert.equal(result.allOutsideOrigin, true);
  assert.ok(result.neighborDistance >= 50);
  assert.ok(result.neighborDistance <= 150);
});

test("enemy difficulty scales infinite exit density from three to one layers", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      const density = {};
      for (const difficulty of ["none", "few", "medium", "many"]) {
        state.enemyDensity = difficulty;
        density[difficulty] = exitDensityMultiplier();
      }
      return JSON.stringify(density);
    })()`),
  );

  assert.deepEqual(result, { none: 3, few: 2, medium: 1, many: 1 });
});

test("lower enemy difficulties expose more exit layers in the same world area", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      const originalCellExit = getExitForGridCell;
      getExitForGridCell = (cellX, cellY, layer) => ({
        x: cellX * 10 + layer,
        y: cellY * 10 + layer,
      });
      const bounds = { left: 0, right: 1, top: 0, bottom: 1 };
      state.enemyDensity = "many";
      const hard = getExitsWithinBounds(bounds).length;
      state.enemyDensity = "few";
      const easy = getExitsWithinBounds(bounds).length;
      state.enemyDensity = "none";
      const peaceful = getExitsWithinBounds(bounds).length;
      getExitForGridCell = originalCellExit;
      return JSON.stringify({ hard, easy, peaceful });
    })()`),
  );

  assert.equal(result.easy, result.hard * 2);
  assert.equal(result.peaceful, result.hard * 3);
});

test("purple entity speed sits between player crouch and normal walk speed", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(
      "JSON.stringify({ purple: PURPLE_ENTITY_SPEED, crouch: PLAYER_MAX_SPEED * MOVEMENT_PROFILES.crouch.speedMultiplier, walk: PLAYER_MAX_SPEED * MOVEMENT_PROFILES.walk.speedMultiplier })",
    ),
  );

  assert.ok(result.purple > result.crouch);
  assert.ok(result.purple < result.walk);
});

test("the same map seed receives different exit placements for different sessions", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      const originalClear = exitFootprintIsClear;
      exitFootprintIsClear = () => true;
      state.seedHash = hashText("shared-map");
      state.sessionNonce = "first-session";
      resetExits();
      const first = getExitForGridCell(3, -2);
      state.sessionNonce = "second-session";
      resetExits();
      const second = getExitForGridCell(3, -2);
      exitFootprintIsClear = originalClear;
      return JSON.stringify({ first, second });
    })()`),
  );

  assert.notDeepEqual(result.first, result.second);
});

test("exit caching remains bounded while distant regions are discovered", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      const originalClear = exitFootprintIsClear;
      exitFootprintIsClear = () => true;
      resetExits();
      for (let cellX = 0; cellX < MAX_CACHED_EXITS + 40; cellX += 1) {
        getExitForGridCell(cellX, 3);
      }
      exitFootprintIsClear = originalClear;
      return JSON.stringify({
        cacheSize: state.exitCache.size,
        maxCacheSize: MAX_CACHED_EXITS,
      });
    })()`),
  );

  assert.equal(result.cacheSize, result.maxCacheSize);
});

test("standing on a green exit and escaping opens the success screen", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      resetExits();
      state.exitCache.set(exitGridCellKey(0, 0), { x: 10, y: 20 });
      state.playerX = 10.5;
      state.playerY = 21.5;
      escapeThroughExit();
      return JSON.stringify({
        escaped: state.playerEscaped,
        shown: !document.querySelector("#successOverlay").hidden,
      });
    })()`),
  );

  assert.equal(result.escaped, true);
  assert.equal(result.shown, true);
});

test("the escape key works while the difficulty select keeps focus", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      resetExits();
      state.exitCache.set(exitGridCellKey(0, 0), { x: 10, y: 20 });
      state.playerX = 10.5;
      state.playerY = 21.5;
      let prevented = false;
      handleGameKeyDown({
        key: "F",
        target: new HTMLSelectElement(),
        preventDefault() { prevented = true; },
      });
      return JSON.stringify({ escaped: state.playerEscaped, prevented });
    })()`),
  );

  assert.equal(result.escaped, true);
  assert.equal(result.prevented, true);
});

test("nearest exit guidance selects the closest generated exit and updates its toggle", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      const originalCellExit = getExitForGridCell;
      getExitForGridCell = (cellX, cellY) => {
        if (cellX === 0 && cellY === 0) return { x: 20, y: 20 };
        if (cellX === 1 && cellY === 0) return { x: 90, y: 0 };
        return null;
      };
      state.playerX = 3.5;
      state.playerY = 2.5;
      const nearest = getNearestExit();
      setExitGuidance(true);
      const toggle = document.querySelector("#exitGuidanceToggle");
      const label = document.querySelector("#exitGuidanceValue").textContent;
      getExitForGridCell = originalCellExit;
      return JSON.stringify({
        x: nearest.x,
        y: nearest.y,
        enabled: state.exitGuidance,
        checked: toggle.checked,
        label,
      });
    })()`),
  );

  assert.equal(result.x, 20);
  assert.equal(result.y, 20);
  assert.equal(result.enabled, true);
  assert.equal(result.checked, true);
  assert.equal(result.label, "开启");
});

test("enabled exit guidance draws a direct dashed line toward the nearest exit", () => {
  const runtime = createRuntime();
  runtime.run(`(() => {
    const originalNearest = getNearestExit;
    getNearestExit = () => ({ x: 20, y: 0, targetX: 21, targetY: 1, distance: 20 });
    state.width = 420;
    state.height = 300;
    state.zoom = 30;
    state.cameraX = 0.5;
    state.cameraY = 0.5;
    state.exitGuidance = true;
    drawExitGuidance();
    getNearestExit = originalNearest;
  })()`);

  assert.ok(
    runtime.drawingCommands.some(
      (command) => command.operation === "setLineDash",
    ),
  );
});

test("noise range renders as a red gradient highlight while moving", () => {
  const runtime = createRuntime();
  runtime.run(`(() => {
    state.width = 420;
    state.height = 300;
    state.zoom = 30;
    state.cameraX = 0.5;
    state.cameraY = 0.5;
    state.noiseField = {
      mode: "walk",
      intensity: 1,
      range: 6,
      frontier: [
        { angle: 0, distance: 6, energy: 1 },
        { angle: Math.PI / 2, distance: 6, energy: 1 },
        { angle: Math.PI, distance: 6, energy: 1 },
        { angle: Math.PI * 1.5, distance: 6, energy: 1 },
      ],
    };
    state.noiseFieldSignature = getNoiseFieldSignature(currentMovementProfile());
    state.playerVelocityX = 1;
    drawNoisePropagation(100);
  })()`);

  const operations = runtime.noiseCommands.map((command) => command.operation);
  const gradientStops = runtime.noiseCommands
    .filter(
      (command) =>
        command.operation === "createRadialGradient:addColorStop",
    )
    .map((command) => command.args[1]);

  assert.ok(operations.includes("clearRect"));
  assert.ok(operations.includes("createRadialGradient"));
  assert.ok(operations.includes("clip"));
  assert.ok(operations.includes("fillRect"));
  assert.ok(gradientStops.some((value) => String(value).includes("232, 47, 34")));
});

test("noise highlight is hidden while stationary and retracts after movement stops", () => {
  const runtime = createRuntime();
  runtime.run(`(() => {
    state.width = 420;
    state.height = 300;
    state.zoom = 30;
    state.cameraX = 0.5;
    state.cameraY = 0.5;
    state.noiseField = {
      mode: "walk",
      intensity: 1,
      range: 6,
      frontier: [
        { angle: 0, distance: 6, energy: 1 },
        { angle: Math.PI / 2, distance: 6, energy: 1 },
        { angle: Math.PI, distance: 6, energy: 1 },
        { angle: Math.PI * 1.5, distance: 6, energy: 1 },
      ],
    };
    state.noiseFieldSignature = getNoiseFieldSignature(currentMovementProfile());
    state.playerVelocityX = 0;
    state.playerVelocityY = 0;
    drawNoisePropagation(100);
  })()`);

  const stationaryGradientCount = runtime.noiseCommands.filter(
    (command) => command.operation === "createRadialGradient",
  ).length;
  runtime.noiseCommands.length = 0;

  const result = JSON.parse(
    runtime.run(`(() => {
      state.playerVelocityX = 1;
      drawNoisePropagation(110);
      state.playerVelocityX = 0;
      beginNoiseRetraction(110);
      const start = noiseHighlightVisual(110);
      const middle = noiseHighlightVisual(250);
      const finished = noiseHighlightVisual(500);
      return JSON.stringify({ start, middle, finished });
    })()`),
  );

  const activeGradientCount = runtime.noiseCommands.filter(
    (command) => command.operation === "createRadialGradient",
  ).length;

  assert.equal(stationaryGradientCount, 0);
  assert.ok(activeGradientCount > 0);
  assert.equal(result.start.rangeScale, 1);
  assert.equal(result.start.opacity, 1);
  assert.ok(result.middle.rangeScale > 0 && result.middle.rangeScale < 1);
  assert.ok(result.middle.opacity > 0 && result.middle.opacity < 1);
  assert.equal(result.finished, null);
});

test("maze passages and exits are always two tiles wide", () => {
  const runtime = createRuntime();
  const plan = JSON.parse(
    runtime.run(`(() => {
      setSeed("maze-passage-width");
      state.biomeWeights = { office: 0, maze: 100, columns: 0, dense: 0, atrium: 0 };
      state.biomeSizeLevels = { office: 3, maze: 5, columns: 3, dense: 3, atrium: 3 };
      state.chunkCache.clear();
      state.regionCache.clear();
      state.mazeCache.clear();
      state.denseCache.clear();
      const profile = getRegionProfileForChunk(0, 0);
      const mazePlan = getMazeBiomePlan(profile);
      return JSON.stringify({
        type: profile.type,
        cellSize: mazePlan.cellSize,
        passageWidths: mazePlan.passageWidths,
        exitWidths: mazePlan.exitWidths,
      });
    })()`),
  );

  assert.equal(plan.type, "maze");
  assert.equal(plan.cellSize, 2);
  assert.ok(plan.passageWidths.length > 0);
  assert.ok(plan.passageWidths.every((width) => width === 2));
  assert.ok(plan.exitWidths.every((width) => width === 2));
});

test("rebuilds chunk walls deterministically for a seed and coordinate", () => {
  const runtime = createRuntime();
  const first = runtime.run(`(() => {
    setSeed("deterministic-layout");
    const plan = getChunkPlan(2, -3);
    return JSON.stringify({
      vertical: [...plan.verticalWalls].sort(),
      horizontal: [...plan.horizontalWalls].sort(),
      pillars: [...plan.freePillars].sort(),
    });
  })()`);

  clearWorld(runtime);

  const second = runtime.run(`(() => {
    const plan = getChunkPlan(2, -3);
    return JSON.stringify({
      vertical: [...plan.verticalWalls].sort(),
      horizontal: [...plan.horizontalWalls].sort(),
      pillars: [...plan.freePillars].sort(),
    });
  })()`);

  assert.equal(second, first);
});

test("dense biomes use a connected global plan with many exits", () => {
  const runtime = createRuntime();
  const plan = JSON.parse(
    runtime.run(`(() => {
      setSeed("dense-plan");
      state.biomeWeights = { office: 0, maze: 0, columns: 0, dense: 100, atrium: 0 };
      state.biomeSizeLevels = { office: 3, maze: 3, columns: 3, dense: 5, atrium: 3 };
      state.chunkCache.clear();
      state.regionCache.clear();
      state.mazeCache.clear();
      state.denseCache.clear();
      const profile = getRegionProfileForChunk(0, 0);
      const densePlan = getDenseBiomePlan(profile);
      return JSON.stringify({
        type: profile.type,
        exits: densePlan.exitCount,
        walls: densePlan.verticalWalls.size + densePlan.horizontalWalls.size,
        cellSize: densePlan.cellSize,
        passageWidths: densePlan.passageWidths,
        exitWidths: densePlan.exitWidths,
      });
    })()`),
  );

  assert.equal(plan.type, "dense");
  assert.ok(plan.exits >= 24);
  assert.ok(plan.walls > 0);
  assert.equal(plan.cellSize, 3);
  assert.ok(plan.passageWidths.length > 0);
  assert.ok(plan.passageWidths.every((width) => width === 3));
  assert.ok(plan.exitWidths.every((width) => width === 3));
});

test("column biomes contain both wide and narrow column regions", () => {
  const runtime = createRuntime();
  const variants = JSON.parse(
    runtime.run(`(() => {
      setSeed("column-variants");
      state.biomeWeights = { office: 0, maze: 0, columns: 100, dense: 0, atrium: 0 };
      state.biomeSizeLevels = { office: 3, maze: 3, columns: 5, dense: 3, atrium: 3 };
      state.chunkCache.clear();
      state.regionCache.clear();
      state.mazeCache.clear();
      state.denseCache.clear();
      const found = new Set();
      for (let y = -8; y <= 8; y += 1) {
        for (let x = -8; x <= 8; x += 1) {
          found.add(getRegionProfileForChunk(x, y).columnVariant);
        }
      }
      return JSON.stringify([...found].sort());
    })()`),
  );

  assert.deepEqual(variants, ["narrow", "wide"]);
});

test("free pillars are omitted from wall vertices", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      setSeed("pillar-wall-overlap");
      state.biomeWeights = { office: 0, maze: 0, columns: 100, dense: 0, atrium: 0 };
      state.biomeSizeLevels = { office: 3, maze: 3, columns: 5, dense: 3, atrium: 3 };
      state.chunkCache.clear();
      state.regionCache.clear();
      state.mazeCache.clear();
      state.denseCache.clear();

      const plan = getChunkPlan(0, 0);
      const base = chunkToWorldOrigin(0);
      const pillar = [...plan.freePillars]
        .map((key) => {
          const [x, y] = key.split(",").map(Number);
          return { key, x, y };
        })
        .find(({ x, y }) =>
          x > base &&
          x < base + CHUNK_SIZE - 1 &&
          y > base &&
          y < base + CHUNK_SIZE - 1,
        );

      plan.verticalWalls.add(edgeKey(pillar.x, pillar.y));
      const visible = getVisibleFreePillars({
        left: pillar.x - 1,
        right: pillar.x + 1,
        top: pillar.y - 1,
        bottom: pillar.y + 1,
      });

      return JSON.stringify({
        wallVertex: isWallVertex(pillar.x, pillar.y),
        freePillar: isFreePillarVertex(pillar.x, pillar.y),
        pillar: isPillarVertex(pillar.x, pillar.y),
        visible: visible.has(pillar.key),
      });
    })()`),
  );

  assert.equal(result.wallVertex, true);
  assert.equal(result.freePillar, false);
  assert.equal(result.pillar, false);
  assert.equal(result.visible, false);
});

test("wall collision stops the player outside the visible wall thickness", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      setSeed("wall-thickness");
      state.biomeWeights = { office: 100, maze: 0, columns: 0, dense: 0, atrium: 0 };
      state.biomeSizeLevels = { office: 5, maze: 3, columns: 3, dense: 3, atrium: 3 };
      state.chunkCache.clear();
      state.regionCache.clear();
      state.mazeCache.clear();
      state.denseCache.clear();

      let wall = null;
      for (let chunkY = -4; chunkY <= 4 && !wall; chunkY += 1) {
        for (let chunkX = -4; chunkX <= 4 && !wall; chunkX += 1) {
          const plan = getChunkPlan(chunkX, chunkY);
          for (const key of plan.verticalWalls) {
            const [x, y] = key.split(",").map(Number);
            const startX = x - 0.6;
            const startY = y + 0.5;
            if (!touchesSolid(startX, startY)) {
              wall = { x, y, startX, startY };
              break;
            }
          }
        }
      }

      state.playerX = wall.startX;
      state.playerY = wall.startY;
      const movement = movePlayerBy(0.75, 0);
      return JSON.stringify({
        wall,
        playerX: state.playerX,
        blockedX: movement.blockedX,
        clearanceLimit:
          wall.x - WALL_HALF_THICKNESS - PLAYER_RADIUS,
      });
    })()`),
  );

  assert.equal(result.blockedX, true);
  assert.ok(result.playerX < result.clearanceLimit + 0.01);
});

test("pillar collision blocks the player before entering a column", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      setSeed("pillar-collision");
      state.biomeWeights = { office: 0, maze: 0, columns: 100, dense: 0, atrium: 0 };
      state.biomeSizeLevels = { office: 3, maze: 3, columns: 5, dense: 3, atrium: 3 };
      state.chunkCache.clear();
      state.regionCache.clear();
      state.mazeCache.clear();
      state.denseCache.clear();

      let pillar = null;
      for (let chunkY = -8; chunkY <= 8 && !pillar; chunkY += 1) {
        for (let chunkX = -8; chunkX <= 8 && !pillar; chunkX += 1) {
          const plan = getChunkPlan(chunkX, chunkY);
          if (plan.regionProfile.columnVariant !== "narrow") {
            continue;
          }
          const key = plan.freePillars.values().next().value;
          if (key) {
            const [x, y] = key.split(",").map(Number);
            pillar = { x, y };
          }
        }
      }

      state.playerX = pillar.x - 0.5;
      state.playerY = pillar.y;
      const movement = movePlayerBy(0.75, 0);
      return JSON.stringify({
        pillar,
        playerX: state.playerX,
        blockedX: movement.blockedX,
        touching: touchesPillar(pillar.x, pillar.y),
      });
    })()`),
  );

  assert.equal(result.touching, true);
  assert.equal(result.blockedX, true);
  assert.ok(result.playerX < result.pillar.x - 0.38);
});

test("static floor and light layers reuse an OffscreenCanvas chunk bitmap", () => {
  const runtime = createRuntime({ offscreenCanvas: true });
  const result = JSON.parse(
    runtime.run(`(() => {
      setSeed("static-layer-cache");
      state.zoom = 31;
      state.dpr = 1;
      state.width = 600;
      state.height = 400;
      state.cameraX = 0.5;
      state.cameraY = 0.5;

      const bounds = { left: -3, right: 2, top: -3, bottom: 2 };
      const firstCached = drawFloor(bounds);
      const firstCount = state.staticChunkLayerCache.size;
      const secondCached = drawFloor(bounds);

      return JSON.stringify({
        firstCached,
        secondCached,
        firstCount,
        finalCount: state.staticChunkLayerCache.size,
        pixels: state.staticChunkLayerPixels,
      });
    })()`),
  );

  assert.equal(result.firstCached, true);
  assert.equal(result.secondCached, true);
  assert.equal(result.firstCount, 1);
  assert.equal(result.finalCount, 1);
  assert.equal(runtime.offscreenCanvases.length, 1);
  assert.ok(result.pixels > 0);
});

test("static layers fall back to a detached canvas when OffscreenCanvas is unavailable", () => {
  const runtime = createRuntime({ domCanvas: true });
  const result = JSON.parse(
    runtime.run(`(() => {
      setSeed("static-layer-dom-canvas");
      state.zoom = 31;
      state.dpr = 1;
      const cached = drawFloor({ left: -3, right: 2, top: -3, bottom: 2 });

      return JSON.stringify({
        cached,
        layerCount: state.staticChunkLayerCache.size,
        pixels: state.staticChunkLayerPixels,
      });
    })()`),
  );

  assert.equal(result.cached, true);
  assert.equal(result.layerCount, 1);
  assert.equal(runtime.domCanvases.length, 1);
  assert.ok(result.pixels > 0);
});

test("static layer cache releases its canvases when the seed changes", () => {
  const runtime = createRuntime({ offscreenCanvas: true });
  const result = JSON.parse(
    runtime.run(`(() => {
      setSeed("static-layer-reset-before");
      state.zoom = 31;
      state.dpr = 1;
      drawFloor({ left: -3, right: 2, top: -3, bottom: 2 });
      setSeed("static-layer-reset-after");

      return JSON.stringify({
        cacheSize: state.staticChunkLayerCache.size,
        pixelCount: state.staticChunkLayerPixels,
      });
    })()`),
  );

  assert.equal(result.cacheSize, 0);
  assert.equal(result.pixelCount, 0);
  assert.equal(runtime.offscreenCanvases[0].closed, true);
});

test("entity vision cone is clipped by the same wall geometry as player sight", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      const entity = { x: 0.5, y: 0.5, facing: 0 };
      const originalCollector = collectObstaclesWithinRadius;
      collectObstaclesWithinRadius = () => ({
        verticalWalls: new Set(["1,0"]),
        horizontalWalls: new Set(),
        pillars: new Set(),
      });
      const vision = createEntityVisionRays(entity);
      collectObstaclesWithinRadius = originalCollector;
      const centerRay = vision.rays[Math.floor(vision.rays.length / 2)];
      return JSON.stringify({
        centerDistance: centerRay.distance,
        rayCount: vision.rays.length,
      });
    })()`),
  );

  assert.equal(result.rayCount, runtime.run("ENTITY_VISION_RAY_COUNT"));
  assert.ok(result.centerDistance < 0.51);
  assert.ok(result.centerDistance > 0.48);
});

test("entity enters chase only when the player is inside its visible cone", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      state.playerX = 3.5;
      state.playerY = 0.5;
      const entity = {
        id: "test",
        x: 0.5,
        y: 0.5,
        radius: ENTITY_RADIUS,
        facing: 0,
        state: "roam",
        stateStartedAt: 0,
        targetX: 0.5,
        targetY: 0.5,
        lastSeenAt: -Infinity,
        lastHeardNoiseId: null,
        path: [],
        pathIndex: 0,
        nextPerceptionAt: 0,
        nextPathAt: 0,
        roamSequence: 0,
        vision: null,
      };
      const originalCollector = collectObstaclesWithinRadius;
      collectObstaclesWithinRadius = () => ({
        verticalWalls: new Set(),
        horizontalWalls: new Set(),
        pillars: new Set(),
      });
      updateEntity(entity, 100, 0);
      collectObstaclesWithinRadius = originalCollector;
      return JSON.stringify({
        state: entity.state,
        targetX: entity.targetX,
        targetY: entity.targetY,
      });
    })()`),
  );

  assert.equal(result.state, "chase");
  assert.equal(result.targetX, 3.5);
  assert.equal(result.targetY, 0.5);
});

test("entity rendering draws the red body and its cone only while visible", () => {
  const runtime = createRuntime();
  runtime.run(`(() => {
      state.width = 420;
      state.height = 300;
      state.zoom = 30;
      state.cameraX = 0.5;
      state.cameraY = 0.5;
      state.visibleTiles = new Set([visibilityTileKey(1, 0)]);
      const entity = {
        x: 1.5,
        y: 0.5,
        radius: ENTITY_RADIUS,
        facing: 0,
        state: "roam",
        vision: {
          rays: [
            { angle: -0.5, distance: 2 },
            { angle: 0, distance: 2 },
            { angle: 0.5, distance: 2 },
          ],
        },
      };
      drawEntityVision(entity);
      drawEntity(entity);
    })()`);

  assert.ok(
    runtime.drawingCommands.some((command) => command.value === "#c8322d"),
  );
  assert.ok(
    runtime.drawingCommands.some(
      (command) => command.value === "rgba(213, 47, 38, 0.12)",
    ),
  );
});

test("x-ray mode reveals active entities outside the player visibility set", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      const entity = { x: 9.5, y: -4.5 };
      state.visibleTiles.clear();
      state.perspectiveMode = false;
      const hiddenNormally = isEntityVisibleToPlayer(entity);
      state.perspectiveMode = true;
      const visibleInXray = isEntityVisibleToPlayer(entity);
      return JSON.stringify({ hiddenNormally, visibleInXray });
    })()`),
  );

  assert.equal(result.hiddenNormally, false);
  assert.equal(result.visibleInXray, true);
});

test("enemy difficulty applies the requested lower spawn attempt levels", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      const settings = {};
      for (const level of ["few", "medium", "many"]) {
        state.enemyDensity = level;
        settings[level] = {
          attempts: ENEMY_SPAWN_ATTEMPTS[level],
          minimumDistance: enemyMinimumSpawnChunkDistance(),
        };
      }
      return JSON.stringify(settings);
    })()`),
  );

  assert.deepEqual(result, {
    few: { attempts: 1, minimumDistance: 5 },
    medium: { attempts: 1, minimumDistance: 5 },
    many: { attempts: 2, minimumDistance: 4 },
  });
});

test("easy difficulty reduces every enemy chase speed by 33 percent", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      const speeds = [];
      const originalMove = moveEntityBy;
      moveEntityBy = (_entity, deltaX, deltaY) => {
        speeds.push(Math.hypot(deltaX, deltaY));
        return { blocked: false, moved: true };
      };
      state.enemyDensity = "few";
      for (const kind of ["red", "purple"]) {
        moveEntityTowardTarget({
          kind,
          state: "chase",
          x: 0,
          y: 0,
          targetX: 10,
          targetY: 0,
          path: [{ x: 10, y: 0 }],
          pathIndex: 0,
          nextPathAt: Infinity,
        }, 0, 1);
      }
      moveEntityBy = originalMove;
      return JSON.stringify({ speeds, multiplier: EASY_DIFFICULTY_CHASE_SPEED_MULTIPLIER });
    })()`),
  );

  assert.equal(result.speeds[0], 3.9 * result.multiplier);
  assert.equal(result.speeds[1], 2.4 * result.multiplier);
});

test("enemy spawn spacing is evaluated from spawn chunks before choosing a tile", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      state.enemyDensity = "medium";
      const entities = [{ spawnChunkX: 0, spawnChunkY: 0, x: 0.5, y: 0.5 }];
      return JSON.stringify({
        nearChunkAllowed: canSpawnEntityInChunk(4, 0, entities),
        edgeChunkAllowed: canSpawnEntityInChunk(5, 0, entities),
        diagonalDistance: enemySpawnChunkDistance(0, 0, 5, 5),
      });
    })()`),
  );

  assert.equal(result.nearChunkAllowed, false);
  assert.equal(result.edgeChunkAllowed, true);
  assert.equal(result.diagonalDistance, 5);
});

test("enemy density controls spawn attempts for nearby active chunks outside the safe zone", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      state.playerX = 0.5;
      state.playerY = 0.5;
      state.enemyDensity = "many";
      const attempts = [];
      const originalSpawn = spawnEntityInChunk;
      spawnEntityInChunk = (chunkX, chunkY, activation, attempt) => {
        attempts.push({ chunkX, chunkY, activation, attempt });
        return null;
      };
      updateActiveEntityChunks();
      spawnEntityInChunk = originalSpawn;
      const safeAttempts = attempts.filter(({ chunkX, chunkY }) =>
        isEntitySafeChunk(chunkX, chunkY, 0, 0),
      ).length;
      return JSON.stringify({
        attempts: attempts.length,
        safeAttempts,
        activeChunks: state.activeEntityChunks.size,
        attemptsPerChunk: ENEMY_SPAWN_ATTEMPTS.many,
      });
    })()`),
  );

  assert.equal(result.activeChunks, 9);
  assert.equal(result.safeAttempts, 0);
  assert.equal(result.attempts, 8 * result.attemptsPerChunk);
});

test("entities unload when their owning chunk leaves the active chunk range", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      state.enemyDensity = "none";
      state.playerX = 0.5;
      state.playerY = 0.5;
      updateActiveEntityChunks();
      state.entities = [{ x: chunkToWorldOrigin(2) + 0.5, y: 0.5 }];
      state.playerX = chunkToWorldOrigin(6) + 0.5;
      updateActiveEntityChunks();
      return JSON.stringify({
        entityCount: state.entities.length,
        activeChunks: state.activeEntityChunks.size,
      });
    })()`),
  );

  assert.equal(result.entityCount, 0);
  assert.equal(result.activeChunks, 9);
});

test("world settings persist the selected enemy spawn density", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      document.querySelector("#enemyDensitySelect").value = "medium";
      applyWorldSettings();
      return JSON.stringify({
        density: state.enemyDensity,
        attempts: ENEMY_SPAWN_ATTEMPTS[state.enemyDensity],
        entityCount: state.entities.length,
      });
    })()`),
  );

  assert.equal(result.density, "medium");
  assert.equal(result.attempts, 1);
  assert.equal(result.entityCount, 0);
});

test("player vitals clamp to 100 and health or sanity death is idempotent", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      resetPlayerVitals();
      state.health = 90;
      restorePlayerStat("health", 25);
      const cappedHealth = state.health;
      adjustPlayerStat("health", -150);
      const healthDeath = {
        dead: state.playerDead,
        cause: state.deathCause,
        health: state.health,
      };
      const secondKill = killPlayer("sanity");
      resetPlayerVitals();
      adjustPlayerStat("sanity", -100);
      return JSON.stringify({
        cappedHealth,
        healthDeath,
        secondKill,
        sanityDeath: {
          dead: state.playerDead,
          cause: state.deathCause,
          sanity: state.sanity,
        },
      });
    })()`),
  );

  assert.equal(result.cappedHealth, 100);
  assert.deepEqual(result.healthDeath, {
    dead: true,
    cause: "health",
    health: 0,
  });
  assert.equal(result.secondKill, false);
  assert.deepEqual(result.sanityDeath, {
    dead: true,
    cause: "sanity",
    sanity: 0,
  });
});

test("energy uses actual movement mode, ignores difficulty, and unlocks sprint at 20", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      const settle = (mode, moved, startingEnergy = 50, seconds = 1) => {
        state.playerDead = false;
        state.playerEscaped = false;
        state.energyExhausted = false;
        state.energy = startingEnergy;
        state.playerMovementMode = mode;
        state.playerMovementDistance = moved ? 1 : 0;
        updatePlayerEnergy(seconds);
        return state.energy;
      };
      const rates = {
        sprint: settle("sprint", true),
        walk: settle("walk", true),
        crouch: settle("crouch", true),
        stationary: settle("sprint", false),
      };
      state.enemyDensity = "many";
      const hardSprint = settle("sprint", true);
      const depleted = settle("sprint", true, 100, 10);
      state.sprinting = true;
      const exhaustedMode = currentMovementProfile().mode;
      adjustPlayerStat("energy", 19);
      const stillExhausted = state.energyExhausted;
      adjustPlayerStat("energy", 1);
      return JSON.stringify({
        rates,
        hardSprint,
        depleted,
        exhaustedMode,
        stillExhausted,
        unlocked: !state.energyExhausted,
        resumedMode: currentMovementProfile().mode,
      });
    })()`),
  );

  assert.deepEqual(result.rates, {
    sprint: 40,
    walk: 55,
    crouch: 57.5,
    stationary: 60,
  });
  assert.equal(result.hardSprint, 40);
  assert.equal(result.depleted, 0);
  assert.equal(result.exhaustedMode, "walk");
  assert.equal(result.stillExhausted, true);
  assert.equal(result.unlocked, true);
  assert.equal(result.resumedMode, "sprint");
});

test("enemy damage uses independent multipliers, immunity, and removes the attacker", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      state.playerX = 0;
      state.playerY = 0;
      state.playerDead = false;
      state.playerEscaped = false;
      const damage = {};
      let timestamp = 1000;
      for (const difficulty of ["none", "few", "medium", "many"]) {
        state.enemyDensity = difficulty;
        state.health = 100;
        state.playerInvulnerableUntil = 0;
        state.entities = [{ id: "red", kind: "red", x: 0.7, y: 0 }];
        applyEnemyContactDamage(timestamp);
        damage[difficulty] = 100 - state.health;
        timestamp += 2000;
      }
      state.enemyDensity = "none";
      state.health = 100;
      state.playerInvulnerableUntil = 0;
      state.entities = [
        { id: "far-red", kind: "red", x: 0.7, y: 0 },
        { id: "near-purple", kind: "purple", x: 0.4, y: 0 },
      ];
      const attacker = applyEnemyContactDamage(10000);
      const afterFirstHit = state.health;
      const remainingAfterFirstHit = state.entities.map((entity) => entity.id);
      applyEnemyContactDamage(10500);
      const afterImmuneHit = state.health;
      state.playerInvulnerableUntil = 0;
      state.health = 100;
      state.entities = [
        { id: "b", kind: "red", x: 0.4, y: 0 },
        { id: "a", kind: "red", x: -0.4, y: 0 },
      ];
      return JSON.stringify({
        damage,
        attacker: attacker.id,
        afterFirstHit,
        remainingAfterFirstHit,
        afterImmuneHit,
        stableTie: getNearestAttackingEntity().id,
      });
    })()`),
  );

  assert.deepEqual(result.damage, {
    none: 25,
    few: 25,
    medium: 31.25,
    many: 37.5,
  });
  assert.equal(result.attacker, "near-purple");
  assert.equal(result.afterFirstHit, 50);
  assert.deepEqual(result.remainingAfterFirstHit, ["far-red"]);
  assert.equal(result.afterImmuneHit, 50);
  assert.equal(result.stableTie, "a");
});

test("pursuing enemies take a longer bounded route around walls", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      const originalOccupy = entityCanOccupyTile;
      const originalTraverse = entityCanTraverse;
      entityCanOccupyTile = () => true;
      entityCanTraverse = (fromX, fromY, toX, toY) => {
        const crossesWall =
          (fromX === 0 && toX === 1) ||
          (fromX === 1 && toX === 0);
        return !crossesWall || Math.abs(fromY) >= 20;
      };
      const localPath = findEntityPath(0.5, 0.5, 2.5, 0.5);
      const entity = {
        state: "chase",
        x: 0.5,
        y: 0.5,
        targetX: 2.5,
        targetY: 0.5,
        path: [],
        pathIndex: 0,
        nextPathAt: 0,
      };
      updateEntityPath(entity, 0);
      const lastNode = entity.path.at(-1) ?? null;
      const furthestDetour = Math.max(
        0,
        ...entity.path.map((node) => Math.abs(node.y - 0.5)),
      );
      entityCanOccupyTile = originalOccupy;
      entityCanTraverse = originalTraverse;
      return JSON.stringify({
        localLength: localPath.length,
        pursuitLength: entity.path.length,
        lastNode,
        furthestDetour,
      });
    })()`),
  );

  assert.equal(result.localLength, 0);
  assert.ok(result.pursuitLength > 36);
  assert.deepEqual(result.lastNode, { x: 2.5, y: 0.5 });
  assert.ok(result.furthestDetour >= 20);
});

test("sanity drain uses chase replacement, one obstruction penalty, and strongest enemy only", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      const originalSight = hasLineOfSightBetween;
      const originalCollector = collectObstaclesWithinRadius;
      const obstacles = {
        verticalWalls: new Set(),
        horizontalWalls: new Set(),
        pillars: new Set(),
      };
      const red = { id: "red", kind: "red", x: 6, y: 0, state: "roam" };
      state.playerX = 0;
      state.playerY = 0;
      hasLineOfSightBetween = () => true;
      const rangeBoundary = enemySanityDrainPerSecond(red, obstacles);
      red.state = "chase";
      const chasing = enemySanityDrainPerSecond(red, obstacles);
      hasLineOfSightBetween = () => false;
      const obstructed = enemySanityDrainPerSecond(red, obstacles);
      hasLineOfSightBetween = () => true;
      collectObstaclesWithinRadius = () => obstacles;
      state.entities = [
        { id: "red", kind: "red", x: 2, y: 0, state: "chase" },
        { id: "purple", kind: "purple", x: 1, y: 0, state: "chase" },
      ];
      state.enemyDensity = "medium";
      state.playerDead = false;
      state.playerEscaped = false;
      state.sanity = 100;
      const drain = updatePlayerSanity(1);
      const afterOneSecond = state.sanity;
      state.sanity = 100;
      updatePlayerSanity(0.5);
      updatePlayerSanity(0.5);
      const afterTwoFrames = state.sanity;
      hasLineOfSightBetween = originalSight;
      collectObstaclesWithinRadius = originalCollector;
      return JSON.stringify({
        rangeBoundary,
        chasing,
        obstructed,
        drain,
        afterOneSecond,
        afterTwoFrames,
      });
    })()`),
  );

  assert.equal(result.rangeBoundary, 0.2);
  assert.equal(result.chasing, 2);
  assert.equal(result.obstructed, 1);
  assert.equal(result.drain, 2.5);
  assert.equal(result.afterOneSecond, 97.5);
  assert.equal(result.afterTwoFrames, 97.5);
});

test("item configs expose five independent effects and exact glow probability ratios", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`JSON.stringify({
      configs: ITEM_CONFIGS,
      easyTotal: totalItemSpawnChance("few"),
      hardTotal: totalItemSpawnChance("many"),
    })`),
  );

  assert.equal(result.configs.length, 5);
  assert.deepEqual(
    result.configs.map(({ id, targetStat, restoreAmount, stackLimit }) => ({
      id,
      targetStat,
      restoreAmount,
      stackLimit,
    })),
    [
      { id: "almondWater", targetStat: "sanity", restoreAmount: 25, stackLimit: 1 },
      { id: "superAlmondWater", targetStat: "sanity", restoreAmount: 50, stackLimit: 1 },
      { id: "royalRation", targetStat: "energy", restoreAmount: 50, stackLimit: 1 },
      { id: "medkit", targetStat: "health", restoreAmount: 25, stackLimit: 1 },
      { id: "largeMedkit", targetStat: "health", restoreAmount: 50, stackLimit: 1 },
    ],
  );
  for (const difficulty of ["none", "few", "medium", "many"]) {
    const almond = result.configs.find(({ id }) => id === "almondWater");
    const superAlmond = result.configs.find(({ id }) => id === "superAlmondWater");
    const medkit = result.configs.find(({ id }) => id === "medkit");
    const largeMedkit = result.configs.find(({ id }) => id === "largeMedkit");
    assert.ok(
      Math.abs(
        superAlmond.spawnChanceByDifficulty[difficulty] -
          almond.spawnChanceByDifficulty[difficulty] * 0.2,
      ) < 1e-12,
    );
    assert.ok(
      Math.abs(
        largeMedkit.spawnChanceByDifficulty[difficulty] -
          medkit.spawnChanceByDifficulty[difficulty] * 0.2,
      ) < 1e-12,
    );
  }
  assert.equal(result.easyTotal, 0.0114);
  assert.equal(result.hardTotal, 0.0057);
});

test("world item generation is deterministic, excludes blocked tiles, and keeps a bounded cache", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      state.seed = "deterministic-items";
      state.seedHash = hashText(state.seed);
      state.enemyDensity = "few";
      const originalClear = itemTileIsClear;
      itemTileIsClear = () => true;
      let first = null;
      for (let y = -80; y <= 80 && !first; y += 1) {
        for (let x = -80; x <= 80 && !first; x += 1) {
          first = createGeneratedItemForTile(x, y);
        }
      }
      const repeated = createGeneratedItemForTile(first.tileX, first.tileY);
      itemTileIsClear = () => false;
      const blocked = createGeneratedItemForTile(first.tileX, first.tileY);
      itemTileIsClear = originalClear;
      const originalChunkFactory = createItemChunk;
      createItemChunk = (chunkX, chunkY) => ({
        chunkX,
        chunkY,
        items: [],
        itemsByTile: new Map(),
      });
      state.itemChunkCache.clear();
      for (let index = 0; index < 300; index += 1) {
        getItemChunk(index, 0);
      }
      const cacheSize = state.itemChunkCache.size;
      createItemChunk = originalChunkFactory;
      return JSON.stringify({ first, repeated, blocked, cacheSize });
    })()`),
  );

  assert.ok(result.first);
  assert.deepEqual(result.repeated, result.first);
  assert.equal(result.blocked, null);
  assert.equal(result.cacheSize, 256);
});

test("four-slot inventory blocks overflow, preserves full-stat items, and ration clears fatigue", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      resetItemsAndInventory();
      const additions = Array.from({ length: 5 }, () =>
        addItemToInventory("medkit"),
      );
      state.health = 100;
      const fullUse = useInventorySlot(0);
      const countAfterFullUse = state.inventory.filter(Boolean).length;
      state.health = 80;
      const healed = useInventorySlot(0);
      const healthAfterUse = state.health;
      resetItemsAndInventory();
      addItemToInventory("royalRation");
      state.energy = 0;
      setEnergyExhausted(true);
      const rationUsed = useInventorySlot(0);
      return JSON.stringify({
        additions,
        countAfterFullUse,
        fullUse,
        healed,
        healthAfterUse,
        rationUsed,
        energy: state.energy,
        exhausted: state.energyExhausted,
      });
    })()`),
  );

  assert.deepEqual(result.additions, [true, true, true, true, false]);
  assert.equal(result.fullUse, false);
  assert.equal(result.countAfterFullUse, 4);
  assert.equal(result.healed, true);
  assert.equal(result.healthAfterUse, 100);
  assert.equal(result.rationUsed, true);
  assert.equal(result.energy, 50);
  assert.equal(result.exhausted, false);
});

test("dropped inventory items can be picked up again and reset clears session item state", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      resetItemsAndInventory();
      state.playerDead = false;
      state.playerEscaped = false;
      state.playerX = 1.5;
      state.playerY = 2.5;
      state.perspectiveMode = true;
      addItemToInventory("almondWater");
      const originalDropPosition = findItemDropPosition;
      findItemDropPosition = () => ({ x: 1.5, y: 2.5 });
      const dropped = dropInventorySlot(0);
      const groundItem = [...state.droppedItems.values()][0];
      const picked = pickupGroundItem(groundItem);
      const inventoryAfterPickup = state.inventory.filter(Boolean).length;
      findItemDropPosition = originalDropPosition;
      state.collectedItemIds.add("generated:test");
      resetItemsAndInventory();
      return JSON.stringify({
        dropped,
        picked,
        inventoryAfterPickup,
        droppedAfterReset: state.droppedItems.size,
        collectedAfterReset: state.collectedItemIds.size,
        inventoryAfterReset: state.inventory.filter(Boolean).length,
      });
    })()`),
  );

  assert.equal(result.dropped, true);
  assert.equal(result.picked, "picked");
  assert.equal(result.inventoryAfterPickup, 1);
  assert.equal(result.droppedAfterReset, 0);
  assert.equal(result.collectedAfterReset, 0);
  assert.equal(result.inventoryAfterReset, 0);
});

test("F interaction honors hovered item, full-bag exit fallback, exit, then nearest item", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(`(() => {
      const originals = {
        hovered: getHoveredPickupItem,
        nearest: getNearestPickupItem,
        pickup: pickupGroundItem,
        onExit: isPlayerOnExit,
        escape: escapeThroughExit,
      };
      const item = { id: "item" };
      let pickupResult = "picked";
      let hovered = item;
      let onExit = true;
      let picked = 0;
      let escaped = 0;
      getHoveredPickupItem = () => hovered;
      getNearestPickupItem = () => item;
      pickupGroundItem = () => {
        picked += 1;
        return pickupResult;
      };
      isPlayerOnExit = () => onExit;
      escapeThroughExit = () => {
        escaped += 1;
      };
      state.playerDead = false;
      state.playerEscaped = false;
      interactWithWorld();
      const hoveredPickup = { picked, escaped };
      picked = 0;
      escaped = 0;
      pickupResult = "full";
      interactWithWorld();
      const fullExitFallback = { picked, escaped };
      picked = 0;
      escaped = 0;
      hovered = null;
      interactWithWorld();
      const exitBeforeNearest = { picked, escaped };
      picked = 0;
      escaped = 0;
      onExit = false;
      interactWithWorld();
      const nearestPickup = { picked, escaped };
      getHoveredPickupItem = originals.hovered;
      getNearestPickupItem = originals.nearest;
      pickupGroundItem = originals.pickup;
      isPlayerOnExit = originals.onExit;
      escapeThroughExit = originals.escape;
      return JSON.stringify({
        hoveredPickup,
        fullExitFallback,
        exitBeforeNearest,
        nearestPickup,
      });
    })()`),
  );

  assert.deepEqual(result.hoveredPickup, { picked: 1, escaped: 0 });
  assert.deepEqual(result.fullExitFallback, { picked: 1, escaped: 1 });
  assert.deepEqual(result.exitBeforeNearest, { picked: 0, escaped: 1 });
  assert.deepEqual(result.nearestPickup, { picked: 1, escaped: 0 });
});

test("E inventory is modal, hotbar selection and use work, and Escape closes in order", () => {
  const runtime = createRuntime();
  const press = (key) =>
    runtime.run(
      `handleGameKeyDown({ key: ${JSON.stringify(key)}, target: {}, preventDefault() {} })`,
    );
  runtime.run("state.playerDead = false; state.playerEscaped = false;");
  press("E");
  assert.equal(runtime.run("state.inventoryOpen"), true);
  press("w");
  assert.equal(runtime.run('state.movingDirections.has("north")'), false);
  runtime.run('addItemToInventory("medkit")');
  runtime.inventorySlotElements[0].dispatch("contextmenu", {
    clientX: 200,
    clientY: 120,
    preventDefault() {},
    stopPropagation() {},
  });
  assert.equal(runtime.run("state.inventoryContextSlot"), 0);
  press("Escape");
  assert.equal(runtime.run("state.inventoryContextSlot"), null);
  assert.equal(runtime.run("state.inventoryOpen"), true);
  press("Escape");
  assert.equal(runtime.run("state.inventoryOpen"), false);
  press("3");
  assert.equal(runtime.run("state.selectedInventorySlot"), 2);
  assert.equal(runtime.hotbarSlotElements[2].classList.contains("is-selected"), true);
  runtime.hotbarSlotElements[1].dispatch("click", {});
  assert.equal(runtime.run("state.selectedInventorySlot"), 1);
  runtime.run('state.health = 20; addItemToInventory("medkit")');
  runtime.hotbarSlotElements[0].dispatch("contextmenu", {
    preventDefault() {},
    stopPropagation() {},
  });
  assert.equal(runtime.run("state.selectedInventorySlot"), 0);
  assert.equal(runtime.run("state.inventory[0]"), null);
  assert.equal(runtime.run("state.interactionToastKey"), "itemUsed");

  runtime.run('state.health = 20; addItemToInventory("medkit")');
  runtime.hotbarSlotElements[0].dispatch("dblclick", { preventDefault() {} });
  assert.equal(runtime.run("state.inventory[0]"), null);
});

test("HUD text and bars track true values while glowing items draw a yellow radial glow", () => {
  const runtime = createRuntime();
  runtime.run(`(() => {
    state.health = 64.4;
    state.sanity = 31.6;
    state.energy = 82.2;
    syncVitalsHud();
    state.width = 400;
    state.height = 300;
    state.zoom = 30;
    state.cameraX = 0.5;
    state.cameraY = 0.5;
    state.perspectiveMode = true;
    const item = {
      id: "glow",
      configId: "superAlmondWater",
      x: 0.5,
      y: 0.5,
      source: "dropped",
    };
    state.droppedItems.set(item.id, item);
    drawGroundItem(item);
  })()`);

  assert.equal(runtime.elements["#healthValue"].textContent, "64 / 100");
  assert.equal(runtime.elements["#sanityValue"].textContent, "32 / 100");
  assert.equal(runtime.elements["#energyValue"].textContent, "82 / 100");
  assert.equal(runtime.elements["#healthBar"].style.width, "64.4%");
  assert.equal(
    runtime.elements["#healthProgress"].getAttribute("aria-valuenow"),
    "64.4",
  );
  assert.ok(
    runtime.drawingCommands.some(
      ({ operation }) => operation === "createRadialGradient",
    ),
  );
  assert.ok(
    runtime.drawingCommands.some(
      ({ operation, property, value }) =>
        operation === "set" && property === "fillStyle" && value === "#3188ff",
    ),
  );
});

test("first load assigns a generated seed instead of the previous fixed seed", () => {
  const runtime = createRuntime();
  const result = JSON.parse(
    runtime.run(
      "JSON.stringify({ seed: state.seed, inputSeed: seedInput.value })",
    ),
  );

  assert.match(result.seed, /^level-0-/);
  assert.notEqual(result.seed, "level-0-liminal");
  assert.equal(result.inputSeed, result.seed);
});
