// worldData.js — the geography of Emberfall Vale: one connected open world,
// six districts joined by roads, a river, a lake you cross by boat, and the
// landmarks the quest route threads together. Everything is placed by hand
// or by a seeded scatter, so the vale is the same for every traveller.

export const WORLD = { width: 3840, height: 2560 };

// A small deterministic random source: the same vale on every load.
export function makeSeededRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

// The six districts. Each has a ground tint, a scatter flavour and a name
// the map and the compass both use.
export const DISTRICTS = [
  { id: 'pinewood', name: 'Whisper Pinewood', x: 720, y: 620, rx: 780, ry: 560, ground: '#3f6b46', accent: '#2c4f36' },
  { id: 'snowpeak', name: 'Frostveil Peak', x: 3180, y: 500, rx: 760, ry: 540, ground: '#dfe9f2', accent: '#b9cddd' },
  { id: 'dunes', name: 'Saffron Dunes', x: 3180, y: 2080, rx: 780, ry: 560, ground: '#e8c98a', accent: '#d9ae62' },
  { id: 'ruins', name: 'Ruins of Aurel', x: 2920, y: 1280, rx: 560, ry: 470, ground: '#9aa07e', accent: '#7c8266' },
  { id: 'village', name: 'Emberfall Village', x: 1560, y: 1680, rx: 620, ry: 480, ground: '#7fae5c', accent: '#67934a' },
  { id: 'beacon', name: 'Beacon Hill', x: 1980, y: 760, rx: 560, ry: 430, ground: '#86a860', accent: '#6d8f4e' },
];

// The lake and the river that feeds it from Frostveil Peak.
export const LAKE = { x: 760, y: 1920, rx: 560, ry: 360 };
export const RIVER = [
  [3060, 620], [2720, 760], [2380, 900], [2100, 1080], [1880, 1300],
  [1720, 1520], [1500, 1720], [1280, 1860], [1120, 1940],
];
export const BRIDGE = { x: 1880, y: 1300, angle: -0.72 };

// Roads are polylines between landmarks; the quest route ribbon follows
// these same roads, so the dotted line on the map is a road you can walk.
export const ROADS = [
  { name: 'Pinewood Road', points: [[1560, 1600], [1280, 1280], [1020, 980], [760, 720]] },
  { name: 'Beacon Road', points: [[1560, 1560], [1740, 1180], [1980, 800]] },
  { name: 'Ruins Road', points: [[1980, 800], [2380, 980], [2720, 1160], [2920, 1280]] },
  { name: 'Frostveil Pass', points: [[2920, 1180], [3040, 880], [3180, 560]] },
  { name: 'Dune Track', points: [[1680, 1820], [2160, 1980], [2640, 2060], [3120, 2080]] },
  { name: 'Lakeshore Lane', points: [[1480, 1780], [1260, 1880], [1140, 1920]] },
  { name: 'Harbour Path', points: [[1140, 2020], [760, 2280], [380, 2240]] },
];

// Named landmarks: drawn large in the world, labelled on the map, and used
// as quest destinations. `kind` picks the painter in characterArt.js.
export const LANDMARKS = [
  { id: 'elder', name: 'Elder Maren', kind: 'elder', x: 1560, y: 1560 },
  { id: 'windmill', name: 'Old Windmill', kind: 'windmill', x: 1180, y: 1460 },
  { id: 'inn', name: 'The Ember Inn', kind: 'inn', x: 1720, y: 1620 },
  { id: 'well', name: 'Village Well', kind: 'well', x: 1560, y: 1700 },
  { id: 'dock', name: 'Lakeshore Dock', kind: 'dock', x: 1140, y: 1920 },
  { id: 'lighthouse', name: 'Hollow Lighthouse', kind: 'lighthouse', x: 330, y: 2180 },
  { id: 'herbGrove', name: 'Moonherb Grove', kind: 'herbGrove', x: 700, y: 600 },
  { id: 'lumberCamp', name: 'Pinewood Camp', kind: 'camp', x: 980, y: 860 },
  { id: 'beaconTower', name: 'Dawn Beacon', kind: 'beacon', x: 1980, y: 740 },
  { id: 'ruinGate', name: 'Aurel Gate', kind: 'ruinGate', x: 2920, y: 1280 },
  { id: 'wardenArena', name: 'Warden Court', kind: 'arena', x: 3060, y: 1400 },
  { id: 'crystalShrine', name: 'Frostveil Shrine', kind: 'shrine', x: 3180, y: 480 },
  { id: 'oasis', name: 'Saffron Oasis', kind: 'oasis', x: 3180, y: 2080 },
  { id: 'caravan', name: 'Dune Caravan', kind: 'caravan', x: 2920, y: 2200 },
];

export function landmarkById(id) {
  return LANDMARKS.find((place) => place.id === id);
}

// Village houses ring the well; each is a solid circle for collision.
export const HOUSES = [
  { x: 1380, y: 1560, w: 150, h: 110, roof: '#b8543e', label: 'Bakery' },
  { x: 1760, y: 1480, w: 160, h: 115, roof: '#8a5aa0', label: 'Alchemist' },
  { x: 1360, y: 1800, w: 145, h: 105, roof: '#3e7d8c', label: 'Smithy' },
  { x: 1780, y: 1840, w: 150, h: 110, roof: '#c98a2e', label: 'Stables' },
  { x: 1560, y: 1900, w: 140, h: 100, roof: '#7d9b3e', label: 'Market Hall' },
];

// The five village lanterns of quest step two, plus two at the dock.
export const LANTERN_POSTS = [
  { x: 1440, y: 1600 }, { x: 1680, y: 1600 }, { x: 1560, y: 1480 },
  { x: 1440, y: 1800 }, { x: 1680, y: 1800 }, { x: 1200, y: 1860 },
  { x: 1980, y: 830 },
];

// Twelve ember shards hidden at the far corners of the vale.
export const EMBER_SHARDS = [
  [420, 420], [700, 1080], [330, 2060], [1980, 420], [2380, 620],
  [3180, 340], [3520, 900], [3060, 1240], [3480, 1960], [3180, 2320],
  [900, 2320], [1560, 1240],
];

// Treasure chests: coins and a heart each, guarded by distance.
export const CHESTS = [
  { x: 980, y: 780 }, { x: 3300, y: 620 }, { x: 2760, y: 1500 },
  { x: 3300, y: 2220 }, { x: 480, y: 1600 },
];

// Villagers with one line each; talking is free, the world feels lived in.
export const VILLAGERS = [
  { name: 'Bram the Baker', x: 1420, y: 1660, coat: '#c98a2e', line: 'Fresh ember-loaves! The lanterns keep the wisps off my roof.' },
  { name: 'Sella the Smith', x: 1420, y: 1880, coat: '#5a6b7d', line: 'Your sword is honest steel. The Warden hates honest steel.' },
  { name: 'Old Tomas', x: 1660, y: 1740, coat: '#7d5a3e', line: 'I crossed the lake by boat in my day. Still faster than walking.' },
  { name: 'Pip', x: 1600, y: 1820, coat: '#b8543e', line: 'I counted twelve ember shards once. Twelve! Go on, find them.' },
  { name: 'Ferrywoman Ila', x: 1180, y: 1980, coat: '#3e7d8c', line: 'Take my boat, traveller. Press E at the dock and mind the shallows.' },
  { name: 'Herbalist Wren', x: 760, y: 680, coat: '#4a7d4f', line: 'Moonherb only blooms where the pines whisper. Just there, see?' },
  { name: 'Caravaner Zaf', x: 2960, y: 2160, coat: '#a05a8c', line: 'The dunes hide a chest south-east. The wisps hide the rest.' },
];

// The seven-step main quest: a route across the whole vale and back.
// `target` is a landmark id (or a point), `need` a count for collect steps.
export const QUEST_STEPS = [
  { id: 'meetElder', title: 'Speak with Elder Maren', detail: 'In Emberfall Village, by the well', target: 'elder' },
  { id: 'lightLanterns', title: 'Light the village lanterns', detail: 'Walk to a lantern post and press E', target: [1440, 1600], need: 3 },
  { id: 'fetchHerb', title: 'Gather a Moonherb', detail: 'North-west, in Whisper Pinewood', target: 'herbGrove' },
  { id: 'crossVale', title: 'Cross the vale to the Ruins of Aurel', detail: 'Ride, sail, or walk the Beacon Road east', target: 'ruinGate' },
  { id: 'defeatWarden', title: 'Defeat the Stone Warden', detail: 'In the Warden Court — dodge the slam rings', target: 'wardenArena' },
  { id: 'claimCrystal', title: 'Claim the Dawn Crystal', detail: 'At the Frostveil Shrine, far north-east', target: 'crystalShrine' },
  { id: 'lightBeacon', title: 'Light the Dawn Beacon', detail: 'Beacon Hill, north of the village', target: 'beaconTower' },
];

// Distance from a point to a polyline — used to keep scatter off the roads.
export function distanceToPolyline(x, y, points) {
  let best = Infinity;
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, ay] = points[i];
    const [bx, by] = points[i + 1];
    const dx = bx - ax;
    const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    best = Math.min(best, Math.hypot(x - (ax + dx * t), y - (ay + dy * t)));
  }
  return best;
}

export function isInLake(x, y, margin = 0) {
  const nx = (x - LAKE.x) / (LAKE.rx + margin);
  const ny = (y - LAKE.y) / (LAKE.ry + margin);
  return nx * nx + ny * ny < 1;
}

export function isInRiver(x, y) {
  return distanceToPolyline(x, y, RIVER) < 52 && Math.hypot(x - BRIDGE.x, y - BRIDGE.y) > 130;
}

export function isWater(x, y) {
  return isInLake(x, y) || isInRiver(x, y);
}

// Scatter trees, pines, cacti, rocks and flowers across the districts,
// keeping clear of water, roads, houses and landmark clearings.
export function scatterWorldDecor() {
  const random = makeSeededRandom(20261224);
  const decor = [];
  const clearOf = (x, y) => {
    if (isWater(x, y)) return false;
    for (const road of ROADS) if (distanceToPolyline(x, y, road.points) < 74) return false;
    for (const house of HOUSES) if (Math.hypot(x - house.x, y - house.y) < 150) return false;
    for (const place of LANDMARKS) if (Math.hypot(x - place.x, y - place.y) < 130) return false;
    return true;
  };
  const plant = (kind, count, region) => {
    let placed = 0;
    let guard = 0;
    while (placed < count && guard++ < count * 30) {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random());
      const x = region.x + Math.cos(angle) * radius * region.rx;
      const y = region.y + Math.sin(angle) * radius * region.ry;
      if (x < 60 || y < 60 || x > WORLD.width - 60 || y > WORLD.height - 60) continue;
      if (!clearOf(x, y)) continue;
      decor.push({ kind, x, y, scale: 0.8 + random() * 0.55, variant: Math.floor(random() * 4) });
      placed++;
    }
  };
  const district = (id) => DISTRICTS.find((d) => d.id === id);
  plant('pine', 230, district('pinewood'));
  plant('pine', 80, district('beacon'));
  plant('snowPine', 130, district('snowpeak'));
  plant('roundTree', 110, district('village'));
  plant('roundTree', 85, district('beacon'));
  plant('cactus', 85, district('dunes'));
  plant('palm', 16, { x: LAKE.x, y: LAKE.y, rx: LAKE.rx + 130, ry: LAKE.ry + 110 });
  plant('ruinPillar', 48, district('ruins'));
  plant('rock', 130, { x: WORLD.width / 2, y: WORLD.height / 2, rx: WORLD.width / 2, ry: WORLD.height / 2 });
  plant('flowers', 240, { x: WORLD.width / 2, y: WORLD.height / 2, rx: WORLD.width / 2, ry: WORLD.height / 2 });
  plant('crystal', 26, district('snowpeak'));
  plant('grassTuft', 420, { x: WORLD.width / 2, y: WORLD.height / 2, rx: WORLD.width / 2, ry: WORLD.height / 2 });
  return decor.sort((a, b) => a.y - b.y);
}
