// main.js — Emberfall Vale: Lanterns of the Hollow Dawn.
// A complete open-world adventure in one connected vale: six districts,
// roads, a lake crossed by boat, a horse to ride, villagers to talk to,
// shade wisps to fight, a Stone Warden boss, twelve hidden ember shards
// and a seven-step main quest that routes you across the whole map and
// back to light the Dawn Beacon. Keyboard and mouse, offline, no assets.

import {
  WORLD, DISTRICTS, LANDMARKS, HOUSES, LANTERN_POSTS, EMBER_SHARDS,
  CHESTS, VILLAGERS, QUEST_STEPS, landmarkById, isWater, isInLake,
  scatterWorldDecor,
} from './worldData.js';
import { paintTerrain, drawWaterSparkle } from './terrainPainter.js';
import {
  drawHero, drawHorse, drawBoat, drawVillager, drawElder, drawWisp,
  drawWarden, drawHouse, drawLandmark, drawDecor, drawLanternPost,
  drawEmberShard, drawChest,
} from './characterArt.js';
import {
  drawQuestCard, drawVitals, drawCompass, drawMinimap, drawFullMap,
  drawPrompt, drawDialogue, drawToast, drawBossBar, drawControlsHint,
  drawHelp, drawTitle, routePoints,
} from './hudMap.js';
import { startAudio, startMusic, toggleMute, soundEffects } from './soundSynth.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
let viewWidth = 1280;
let viewHeight = 720;
function resizeCanvas() {
  viewWidth = window.innerWidth;
  viewHeight = window.innerHeight;
  canvas.width = viewWidth;
  canvas.height = viewHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const query = new URLSearchParams(window.location.search);
const shotMode = query.get('shot'); // cover | horse | ruins | map (maker screenshots)
const terrainCanvas = paintTerrain();
const decor = scatterWorldDecor();
const solidDecor = decor.filter((d) => ['pine', 'snowPine', 'roundTree', 'cactus', 'ruinPillar', 'rock'].includes(d.kind));

// ---- Game state -----------------------------------------------------------
const player = {
  x: 1560, y: 1780, facing: -Math.PI / 2, speed: 0,
  hearts: 5, maxHearts: 5, stamina: 1, walkPhase: 0,
  swordSwing: 0, swingCooldown: 0, invulnerable: 0, mounted: null,
};
const horse = { x: 1660, y: 1920, facing: Math.PI, gallopPhase: 0 };
const boat = { x: 1040, y: 1920, facing: Math.PI };
const warden = {
  x: 3060, y: 1360, hearts: 24, maxHearts: 24, active: false,
  defeated: false, slamCharge: 0, slamCooldown: 2, hurtFlash: 0, facing: Math.PI / 2,
};
const state = {
  started: false, questStep: 0, questDone: false,
  lanternsLit: new Set(), shardsCollected: new Set(), chestsOpened: new Set(),
  coins: 0, herbGathered: false, crystalTaken: false, crystalCarried: false,
  beaconLit: false, mapOpen: false, helpOpen: false,
  dialogue: null, toast: null, toastTimer: 0, time: 0, dayPhase: 0.32,
};
const wisps = [];
const particles = [];
const drops = [];

const WISP_HOMES = [
  [760, 820], [560, 520], [980, 640], [2820, 1140], [3220, 1520],
  [2960, 1560], [3060, 1960], [3360, 2240], [3080, 700], [1980, 560],
  [480, 1760], [2240, 1120],
];
function spawnWisps() {
  wisps.length = 0;
  WISP_HOMES.forEach(([x, y], i) => {
    wisps.push({ x, y, homeX: x, homeY: y, hearts: 3, seed: i * 1.7, hurtFlash: 0, biteCooldown: 0, respawnTimer: 0 });
  });
}
spawnWisps();

// ---- Persistence (skipped in screenshot mode) -----------------------------
const SAVE_KEY = 'emberfall-vale-save-v1';
function saveGame() {
  if (shotMode) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      questStep: state.questStep, questDone: state.questDone,
      lanternsLit: [...state.lanternsLit], shardsCollected: [...state.shardsCollected],
      chestsOpened: [...state.chestsOpened], coins: state.coins,
      herbGathered: state.herbGathered, crystalTaken: state.crystalTaken,
      crystalCarried: state.crystalCarried, beaconLit: state.beaconLit,
      wardenDefeated: warden.defeated, x: player.x, y: player.y,
    }));
  } catch { /* private mode: play on without saving */ }
}
function loadGame() {
  if (shotMode) return;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const save = JSON.parse(raw);
    state.questStep = save.questStep || 0;
    state.questDone = Boolean(save.questDone);
    state.lanternsLit = new Set(save.lanternsLit || []);
    state.shardsCollected = new Set(save.shardsCollected || []);
    state.chestsOpened = new Set(save.chestsOpened || []);
    state.coins = save.coins || 0;
    state.herbGathered = Boolean(save.herbGathered);
    state.crystalTaken = Boolean(save.crystalTaken);
    state.crystalCarried = Boolean(save.crystalCarried);
    state.beaconLit = Boolean(save.beaconLit);
    warden.defeated = Boolean(save.wardenDefeated);
    if (save.x) { player.x = save.x; player.y = save.y; }
  } catch { /* a broken save never blocks the adventure */ }
}
loadGame();

// ---- Quest helpers --------------------------------------------------------
function currentQuest() {
  if (state.questDone) return null;
  const step = QUEST_STEPS[state.questStep];
  return { ...step, step: state.questStep + 1 };
}
function objectivePoint() {
  const quest = currentQuest();
  if (!quest) return null;
  if (quest.id === 'lightLanterns') {
    let nearest = null;
    let best = Infinity;
    LANTERN_POSTS.forEach((post, i) => {
      if (state.lanternsLit.has(i)) return;
      const d = Math.hypot(post.x - player.x, post.y - player.y);
      if (d < best) { best = d; nearest = post; }
    });
    return nearest;
  }
  if (Array.isArray(quest.target)) return { x: quest.target[0], y: quest.target[1] };
  const place = landmarkById(quest.target);
  return { x: place.x, y: place.y };
}
function questProgress() {
  const quest = currentQuest();
  if (quest && quest.id === 'lightLanterns') return Math.min(3, state.lanternsLit.size);
  return 0;
}
function advanceQuest(toastText) {
  state.questStep++;
  if (state.questStep >= QUEST_STEPS.length) state.questDone = true;
  showToast(toastText);
  soundEffects.questAdvance();
  saveGame();
}
function showToast(text) {
  state.toast = text;
  state.toastTimer = 3.6;
}
function showDialogue(speaker, text, onDone) {
  state.dialogue = { speaker, text, onDone };
}

// ---- Input ----------------------------------------------------------------
const keys = new Set();
let mouseX = viewWidth / 2;
let mouseY = viewHeight / 2;
let mouseSeen = false;

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  if (key === 'enter' && !state.started) beginAdventure();
  if (!state.started) return;
  if (key === 'm') state.mapOpen = !state.mapOpen;
  if (key === 'h') state.helpOpen = !state.helpOpen;
  if (key === 'escape') { state.mapOpen = false; state.helpOpen = false; }
  if (key === 'n') showToast(toggleMute() ? 'Sound off' : 'Sound on');
  if (key === 'r') resetAdventure();
  if (key === 'e') interact();
  if (key === ' ') {
    if (state.dialogue) closeDialogue();
    else swingSword();
  }
  keys.add(key);
});
window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
canvas.addEventListener('mousemove', (event) => {
  mouseX = event.clientX;
  mouseY = event.clientY;
  mouseSeen = true;
});
canvas.addEventListener('mousedown', () => {
  if (!state.started) { beginAdventure(); return; }
  if (state.dialogue) { closeDialogue(); return; }
  swingSword();
});

function beginAdventure() {
  state.started = true;
  startAudio();
  startMusic(() => currentDistrictId());
  if (state.questStep === 0 && !shotMode) {
    showToast('Welcome to Emberfall Vale — Elder Maren waits by the well');
  }
}
function resetAdventure() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
  window.location.reload();
}
function closeDialogue() {
  const done = state.dialogue && state.dialogue.onDone;
  state.dialogue = null;
  if (done) done();
}
function currentDistrictId() {
  if (isInLake(player.x, player.y)) return 'lake';
  let best = 'village';
  let bestScore = Infinity;
  for (const district of DISTRICTS) {
    const score = Math.hypot(player.x - district.x, player.y - district.y);
    if (score < bestScore) { bestScore = score; best = district.id; }
  }
  return best;
}

// ---- Combat ---------------------------------------------------------------
function swingSword() {
  if (player.swingCooldown > 0 || player.mounted === 'boat' || state.mapOpen) return;
  player.swordSwing = 1;
  player.swingCooldown = 0.42;
  soundEffects.swordSwing();
  const reach = player.mounted === 'horse' ? 96 : 84;
  let hitSomething = false;
  for (const wisp of wisps) {
    if (wisp.hearts <= 0) continue;
    const d = Math.hypot(wisp.x - player.x, wisp.y - player.y);
    if (d < reach) {
      wisp.hearts -= 1;
      wisp.hurtFlash = 0.25;
      const angle = Math.atan2(wisp.y - player.y, wisp.x - player.x);
      wisp.x += Math.cos(angle) * 34;
      wisp.y += Math.sin(angle) * 34;
      burst(wisp.x, wisp.y, '#a98fe8', 8);
      hitSomething = true;
      if (wisp.hearts <= 0) {
        soundEffects.wispScatter();
        burst(wisp.x, wisp.y, '#ffb35c', 18);
        drops.push({ x: wisp.x, y: wisp.y, kind: Math.random() < 0.45 ? 'heart' : 'coin', timer: 14 });
        wisp.respawnTimer = 45;
        showToast('Shade wisp scattered!');
      }
    }
  }
  if (warden.active && !warden.defeated) {
    const d = Math.hypot(warden.x - player.x, warden.y - player.y);
    if (d < reach + 46) {
      warden.hearts -= 2;
      warden.hurtFlash = 0.25;
      burst(warden.x, warden.y - 30, '#ffb35c', 12);
      hitSomething = true;
      if (warden.hearts <= 0) defeatWarden();
    }
  }
  if (hitSomething) soundEffects.swordHit();
}
function defeatWarden() {
  warden.defeated = true;
  warden.active = false;
  burst(warden.x, warden.y - 40, '#ffb35c', 60);
  burst(warden.x, warden.y - 40, '#a98fe8', 40);
  soundEffects.bossSlam();
  state.coins += 40;
  if (currentQuest() && currentQuest().id === 'defeatWarden') {
    advanceQuest('The Stone Warden crumbles! +40 coins — the Dawn Crystal waits north-east');
  } else {
    showToast('The Stone Warden crumbles! +40 coins');
  }
  saveGame();
}
function hurtPlayer(amount, fromX, fromY) {
  if (player.invulnerable > 0) return;
  player.hearts -= amount;
  player.invulnerable = 0.9;
  soundEffects.hurt();
  burst(player.x, player.y - 20, '#e85d6e', 10);
  const angle = Math.atan2(player.y - fromY, player.x - fromX);
  player.x += Math.cos(angle) * 36;
  player.y += Math.sin(angle) * 36;
  if (player.hearts <= 0) {
    player.hearts = player.maxHearts;
    player.x = 1560;
    player.y = 1780;
    player.mounted = null;
    showToast('You wake by the village well, lantern still burning');
  }
}
function burst(x, y, colour, count) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 150;
    particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 40,
      life: 0.7 + Math.random() * 0.5, maxLife: 1.2, colour, size: 2.5 + Math.random() * 3.5,
    });
  }
}

// ---- Interaction ----------------------------------------------------------
function nearestInteraction() {
  const near = (x, y, radius) => Math.hypot(x - player.x, y - player.y) < radius;
  if (player.mounted === 'horse') return { label: 'E — Dismount Ember', action: dismountHorse };
  if (player.mounted === 'boat') {
    if (near(1140, 1920, 190) || near(330, 2180, 220)) {
      return { label: 'E — Step ashore', action: dismountBoat };
    }
    return null;
  }
  const quest = currentQuest();
  // Quest interactions outrank ambient ones (a lantern post stands by
  // both Elder Maren and the beacon, and must not steal their E press).
  if (quest && quest.id === 'meetElder' && near(1560, 1560, 96)) {
    return { label: 'E — Talk to Elder Maren', action: talkToElder };
  }
  if (quest && quest.id === 'fetchHerb' && near(700, 600, 110)) {
    return { label: 'E — Gather the Moonherb', action: gatherHerb };
  }
  if (quest && quest.id === 'claimCrystal' && near(3180, 480, 130)) {
    return { label: 'E — Take the Dawn Crystal', action: claimCrystal };
  }
  if (quest && quest.id === 'lightBeacon' && near(1980, 740, 140)) {
    return { label: 'E — Light the Dawn Beacon', action: lightBeacon };
  }
  for (let i = 0; i < LANTERN_POSTS.length; i++) {
    const post = LANTERN_POSTS[i];
    if (!state.lanternsLit.has(i) && near(post.x, post.y, 78)) {
      return { label: 'E — Light the lantern', action: () => lightLantern(i) };
    }
  }
  if (near(1560, 1560, 96)) {
    return {
      label: 'E — Elder Maren',
      action: () => showDialogue('Elder Maren', state.questDone
        ? 'The beacon burns and the vale sleeps safe. You are its lantern now, traveller.'
        : 'Follow the amber dots, dear. The map (M) always knows the road.'),
    };
  }
  if (near(horse.x, horse.y, 92)) return { label: 'E — Ride Ember the horse', action: mountHorse };
  if (near(boat.x, boat.y, 120)) return { label: 'E — Take the lake boat', action: mountBoat };
  for (const villager of VILLAGERS) {
    if (near(villager.x, villager.y, 84)) {
      return { label: `E — Talk to ${villager.name}`, action: () => showDialogue(villager.name, villager.line) };
    }
  }
  for (let i = 0; i < CHESTS.length; i++) {
    const chest = CHESTS[i];
    if (!state.chestsOpened.has(i) && near(chest.x, chest.y, 80)) {
      return { label: 'E — Open the chest', action: () => openChest(i) };
    }
  }
  return null;
}
function interact() {
  if (state.dialogue) { closeDialogue(); return; }
  if (state.mapOpen || state.helpOpen) return;
  const found = nearestInteraction();
  if (found) found.action();
}
function talkToElder() {
  showDialogue('Elder Maren',
    'Traveller, the Hollow Dawn is coming and our lanterns have gone dark. Light three village lanterns, fetch a Moonherb from Whisper Pinewood, cross the vale to the Ruins of Aurel, and face what guards them. Then bring the Dawn Crystal home to Beacon Hill.',
    () => advanceQuest('Quest updated: light 3 village lanterns (E at a post)'));
}
function lightLantern(index) {
  state.lanternsLit.add(index);
  const post = LANTERN_POSTS[index];
  burst(post.x, post.y - 62, '#ffb35c', 16);
  soundEffects.lanternLit();
  const quest = currentQuest();
  if (quest && quest.id === 'lightLanterns' && state.lanternsLit.size >= 3) {
    advanceQuest('The village glows again! Now gather a Moonherb in Whisper Pinewood, north-west');
  } else {
    showToast(`Lantern lit (${Math.min(3, state.lanternsLit.size)}/3 for the quest)`);
  }
  saveGame();
}
function gatherHerb() {
  state.herbGathered = true;
  burst(700, 580, '#bfe8c8', 20);
  advanceQuest('Moonherb gathered! Cross the vale east to the Ruins of Aurel — ride, sail, or walk');
}
function claimCrystal() {
  state.crystalTaken = true;
  state.crystalCarried = true;
  burst(3180, 420, '#bfe6ff', 30);
  advanceQuest('The Dawn Crystal hums in your satchel — carry it to Beacon Hill, north of the village');
}
function lightBeacon() {
  state.beaconLit = true;
  state.crystalCarried = false;
  soundEffects.beaconLit();
  burst(1980, 620, '#ffb35c', 70);
  advanceQuest('The Dawn Beacon burns! Emberfall Vale is safe');
  showDialogue('Emberfall Vale',
    'Dawn breaks over six districts at once: lanterns in the village, sails on the lake, pines whispering, snow shining, dunes gold, and the old ruins quiet at last. The vale is yours to roam — twelve ember shards still hide at its corners.');
}
function mountHorse() {
  player.mounted = 'horse';
  soundEffects.mountHorse();
  showToast('Riding Ember — Shift to gallop, E to dismount');
}
function dismountHorse() {
  horse.x = player.x;
  horse.y = player.y;
  horse.facing = player.facing;
  player.mounted = null;
  player.x += Math.cos(player.facing + Math.PI / 2) * 44;
  player.y += Math.sin(player.facing + Math.PI / 2) * 44;
}
function mountBoat() {
  player.mounted = 'boat';
  player.x = boat.x;
  player.y = boat.y;
  soundEffects.splash();
  showToast('Sailing — WASD to steer, E at a dock to step ashore');
}
function dismountBoat() {
  boat.x = player.x;
  boat.y = player.y;
  player.mounted = null;
  const dock = Math.hypot(1140 - player.x, 1920 - player.y) < Math.hypot(330 - player.x, 2180 - player.y)
    ? { x: 1200, y: 1900 } : { x: 380, y: 2160 };
  player.x = dock.x;
  player.y = dock.y;
  soundEffects.splash();
}
function openChest(index) {
  state.chestsOpened.add(index);
  state.coins += 25;
  player.hearts = Math.min(player.maxHearts, player.hearts + 1);
  soundEffects.chestOpen();
  burst(CHESTS[index].x, CHESTS[index].y - 16, '#ffd98a', 22);
  showToast('Chest opened: +25 coins and a heart');
  saveGame();
}

// ---- Movement and collision ----------------------------------------------
function isBlocked(x, y) {
  if (x < 50 || y < 50 || x > WORLD.width - 50 || y > WORLD.height - 50) return true;
  if (player.mounted === 'boat') {
    return !isInLake(x, y, 26);
  }
  if (isWater(x, y)) return true;
  for (const house of HOUSES) {
    if (Math.abs(x - house.x) < house.w / 2 + 14 && Math.abs(y - house.y) < house.h / 2 + 10) return true;
  }
  if (Math.abs(x - 1720) < 108 && Math.abs(y - 1620) < 74) return true; // the inn
  for (const item of solidDecor) {
    const dx = x - item.x;
    const dy = y - item.y;
    if (dx * dx + dy * dy < 26 * 26) return true;
  }
  return false;
}
function movePlayer(dt) {
  let dx = 0;
  let dy = 0;
  if (keys.has('w') || keys.has('arrowup')) dy -= 1;
  if (keys.has('s') || keys.has('arrowdown')) dy += 1;
  if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
  if (keys.has('d') || keys.has('arrowright')) dx += 1;
  const moving = dx !== 0 || dy !== 0;
  const sprinting = keys.has('shift') && player.stamina > 0.02;
  let speed = 238;
  if (player.mounted === 'horse') speed = sprinting ? 560 : 400;
  else if (player.mounted === 'boat') speed = 330;
  else if (sprinting) speed = 372;
  if (sprinting && moving && player.mounted !== 'boat') {
    player.stamina = Math.max(0, player.stamina - dt * 0.32);
  } else {
    player.stamina = Math.min(1, player.stamina + dt * 0.22);
  }
  player.speed = moving ? speed : 0;
  if (moving) {
    const length = Math.hypot(dx, dy);
    dx /= length;
    dy /= length;
    player.facing = Math.atan2(dy, dx);
    const stepX = dx * speed * dt;
    const stepY = dy * speed * dt;
    if (!isBlocked(player.x + stepX, player.y)) player.x += stepX;
    if (!isBlocked(player.x, player.y + stepY)) player.y += stepY;
    player.walkPhase += dt * (player.mounted === 'horse' ? 11 : 9);
    if (player.mounted === 'horse') {
      horse.x = player.x;
      horse.y = player.y;
      horse.facing = player.facing;
      horse.gallopPhase += dt * (sprinting ? 13 : 9);
      if (Math.random() < 0.35) {
        particles.push({
          x: player.x - dx * 34, y: player.y + 26, vx: -dx * 40, vy: -18,
          life: 0.6, maxLife: 0.6, colour: 'rgba(220,200,160,0.8)', size: 4,
        });
      }
    }
    if (player.mounted === 'boat') {
      boat.x = player.x;
      boat.y = player.y;
      boat.facing = player.facing;
      if (Math.random() < 0.5) {
        particles.push({
          x: player.x - dx * 44, y: player.y + 18, vx: -dx * 30, vy: 6,
          life: 0.8, maxLife: 0.8, colour: 'rgba(255,255,255,0.75)', size: 3.5,
        });
      }
    }
  } else if (mouseSeen && !state.dialogue) {
    // Idle facing follows the mouse, so clicks aim the sword.
    const camera = cameraPosition();
    const worldMouseX = camera.x + mouseX / WORLD_SCALE;
    const worldMouseY = camera.y + mouseY / WORLD_SCALE;
    if (Math.hypot(worldMouseX - player.x, worldMouseY - player.y) > 30) {
      player.facing = Math.atan2(worldMouseY - player.y, worldMouseX - player.x);
    }
  }
}

// The world is drawn at 0.8 scale so more of the vale — roads, landmarks
// and the route ahead — is visible at once; the HUD stays full size.
const WORLD_SCALE = 0.8;
function cameraPosition() {
  const worldViewWidth = viewWidth / WORLD_SCALE;
  const worldViewHeight = viewHeight / WORLD_SCALE;
  return {
    x: Math.max(0, Math.min(WORLD.width - worldViewWidth, player.x - worldViewWidth / 2)),
    y: Math.max(0, Math.min(WORLD.height - worldViewHeight, player.y - worldViewHeight / 2)),
  };
}

// ---- World simulation -----------------------------------------------------
function updateWorld(dt) {
  state.time += dt;
  state.dayPhase = (state.dayPhase + dt / 420) % 1;
  if (state.toastTimer > 0) state.toastTimer -= dt;
  player.swordSwing = Math.max(0, player.swordSwing - dt * 3.2);
  player.swingCooldown = Math.max(0, player.swingCooldown - dt);
  player.invulnerable = Math.max(0, player.invulnerable - dt);

  if (state.started && !state.mapOpen && !state.helpOpen && !state.dialogue) movePlayer(dt);

  // Wisps drift home, chase nearby heroes, and bite on contact.
  for (const wisp of wisps) {
    wisp.hurtFlash = Math.max(0, wisp.hurtFlash - dt);
    wisp.biteCooldown = Math.max(0, wisp.biteCooldown - dt);
    if (wisp.hearts <= 0) {
      wisp.respawnTimer -= dt;
      if (wisp.respawnTimer <= 0) {
        wisp.hearts = 3;
        wisp.x = wisp.homeX;
        wisp.y = wisp.homeY;
      }
      continue;
    }
    const distToPlayer = Math.hypot(player.x - wisp.x, player.y - wisp.y);
    const chasing = state.started && distToPlayer < 330 && player.mounted !== 'boat';
    const targetX = chasing ? player.x : wisp.homeX + Math.sin(state.time * 0.7 + wisp.seed) * 60;
    const targetY = chasing ? player.y - 10 : wisp.homeY + Math.cos(state.time * 0.9 + wisp.seed) * 44;
    const angle = Math.atan2(targetY - wisp.y, targetX - wisp.x);
    const speed = chasing ? 118 : 42;
    if (Math.hypot(targetX - wisp.x, targetY - wisp.y) > 8) {
      wisp.x += Math.cos(angle) * speed * dt;
      wisp.y += Math.sin(angle) * speed * dt;
    }
    if (chasing && distToPlayer < 44 && wisp.biteCooldown <= 0) {
      wisp.biteCooldown = 1.1;
      hurtPlayer(1, wisp.x, wisp.y);
    }
  }

  // The Warden wakes when the quest brings you to the ruins (or close).
  const quest = currentQuest();
  if (!warden.defeated && state.started) {
    const distToWarden = Math.hypot(player.x - warden.x, player.y - warden.y);
    if (!warden.active && distToWarden < 430) {
      warden.active = true;
      showToast('The Stone Warden wakes! Dodge the red slam rings');
      soundEffects.bossSlam();
    }
    if (warden.active) {
      warden.hurtFlash = Math.max(0, warden.hurtFlash - dt);
      warden.slamCooldown -= dt;
      if (warden.slamCharge > 0) {
        warden.slamCharge += dt / 0.95;
        if (warden.slamCharge >= 1) {
          warden.slamCharge = 0;
          warden.slamCooldown = 2.6;
          soundEffects.bossSlam();
          burst(warden.x, warden.y + 44, '#c9b183', 34);
          if (Math.hypot(player.x - warden.x, player.y - warden.y) < 205 && player.mounted !== 'boat') {
            hurtPlayer(1, warden.x, warden.y);
          }
        }
      } else if (distToWarden < 250 && warden.slamCooldown <= 0) {
        warden.slamCharge = 0.001;
      } else if (distToWarden > 96) {
        const angle = Math.atan2(player.y - warden.y, player.x - warden.x);
        warden.facing = angle;
        warden.x += Math.cos(angle) * 74 * dt;
        warden.y += Math.sin(angle) * 74 * dt;
      }
      if (distToWarden > 900) warden.active = false;
    }
  }

  // Quest step: reaching the ruins.
  if (quest && quest.id === 'crossVale' && Math.hypot(player.x - 2920, player.y - 1280) < 210) {
    advanceQuest('The Ruins of Aurel — something huge stirs in the Warden Court');
  }

  // Pickups: shards and drops.
  EMBER_SHARDS.forEach(([x, y], i) => {
    if (state.shardsCollected.has(i)) return;
    if (Math.hypot(x - player.x, y - player.y) < 52 && player.mounted !== 'boat') {
      state.shardsCollected.add(i);
      state.coins += 10;
      soundEffects.pickupShard();
      burst(x, y, '#ffb35c', 18);
      showToast(`Ember shard found (${state.shardsCollected.size}/12) · +10 coins`);
      saveGame();
    }
  });
  for (let i = drops.length - 1; i >= 0; i--) {
    const drop = drops[i];
    drop.timer -= dt;
    if (drop.timer <= 0) { drops.splice(i, 1); continue; }
    if (Math.hypot(drop.x - player.x, drop.y - player.y) < 46) {
      if (drop.kind === 'heart') {
        player.hearts = Math.min(player.maxHearts, player.hearts + 1);
        showToast('Heart restored');
      } else {
        state.coins += 5;
        soundEffects.pickupCoin();
      }
      drops.splice(i, 1);
    }
  }

  // Particles and ambient district motes.
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 130 * dt;
  }
  if (Math.random() < 0.55) {
    const district = currentDistrictId();
    const colours = {
      pinewood: 'rgba(190,255,210,0.85)', snowpeak: 'rgba(255,255,255,0.95)',
      dunes: 'rgba(255,225,160,0.85)', ruins: 'rgba(200,190,255,0.8)',
      village: 'rgba(255,220,150,0.85)', beacon: 'rgba(255,220,150,0.85)',
      lake: 'rgba(190,230,255,0.85)',
    };
    particles.push({
      x: player.x + (Math.random() - 0.5) * viewWidth,
      y: player.y + (Math.random() - 0.5) * viewHeight,
      vx: 14 + Math.random() * 26, vy: district === 'snowpeak' ? 34 : -10 - Math.random() * 16,
      life: 2.6, maxLife: 2.6, colour: colours[district], size: 2 + Math.random() * 2.4,
    });
  }
}

// ---- Rendering ------------------------------------------------------------
function drawWorld() {
  const camera = cameraPosition();
  const worldViewWidth = viewWidth / WORLD_SCALE;
  const worldViewHeight = viewHeight / WORLD_SCALE;
  const toScreenX = (wx) => wx - camera.x;
  const toScreenY = (wy) => wy - camera.y;
  ctx.save();
  ctx.scale(WORLD_SCALE, WORLD_SCALE);
  ctx.drawImage(terrainCanvas, camera.x, camera.y, worldViewWidth, worldViewHeight, 0, 0, worldViewWidth, worldViewHeight);
  drawWaterSparkle(ctx, camera, state.time, worldViewWidth, worldViewHeight);

  // The amber route ribbon on the ground toward the objective.
  const objective = objectivePoint();
  if (state.started && objective && !state.mapOpen) {
    const points = routePoints(player, objective);
    ctx.fillStyle = 'rgba(255,179,92,0.85)';
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      const steps = Math.floor(length / 76);
      for (let s = 1; s <= Math.min(steps, 26); s++) {
        const t = (s * 76) / length;
        const x = toScreenX(a.x + (b.x - a.x) * t);
        const y = toScreenY(a.y + (b.y - a.y) * t);
        if (x < -20 || y < -20 || x > worldViewWidth + 20 || y > worldViewHeight + 20) continue;
        const pulse = 3.6 + Math.sin(state.time * 5 - s) * 1.1;
        ctx.beginPath();
        ctx.arc(x, y, pulse, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Light beam and bouncing star at the objective itself.
    const ox = toScreenX(objective.x);
    const oy = toScreenY(objective.y);
    if (ox > -80 && oy > -160 && ox < worldViewWidth + 80 && oy < worldViewHeight + 80) {
      const beam = ctx.createLinearGradient(0, oy - 190, 0, oy);
      beam.addColorStop(0, 'rgba(255,190,90,0)');
      beam.addColorStop(1, 'rgba(255,190,90,0.4)');
      ctx.fillStyle = beam;
      ctx.fillRect(ox - 15, oy - 190, 30, 190);
      ctx.fillStyle = '#ffb35c';
      ctx.font = 'bold 30px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('★', ox, oy - 96 + Math.sin(state.time * 3.4) * 7);
    }
  }

  // Y-sorted drawables: decor, houses, landmarks, people, creatures, hero.
  const drawables = [];
  const inView = (x, y, margin = 190) => {
    const sx = toScreenX(x);
    const sy = toScreenY(y);
    return sx > -margin && sy > -margin && sx < worldViewWidth + margin && sy < worldViewHeight + margin;
  };
  for (const item of decor) {
    if (inView(item.x, item.y)) drawables.push({ y: item.y, draw: () => drawDecor(ctx, item, state.time) });
  }
  for (const house of HOUSES) {
    if (inView(house.x, house.y, 260)) {
      drawables.push({ y: house.y + house.h / 2, draw: () => drawHouse(ctx, { ...house, x: toScreenX(house.x), y: toScreenY(house.y) }) });
    }
  }
  for (const place of LANDMARKS) {
    if (place.kind === 'elder' || place.kind === 'arena') continue;
    if (inView(place.x, place.y, 320)) {
      drawables.push({
        y: place.y + 40,
        draw: () => {
          drawLandmark(ctx, { ...place, x: toScreenX(place.x), y: toScreenY(place.y) }, state.time, state);
          drawPlaceLabel(toScreenX(place.x), toScreenY(place.y), place);
        },
      });
    }
  }
  LANTERN_POSTS.forEach((post, i) => {
    if (inView(post.x, post.y)) {
      drawables.push({ y: post.y, draw: () => drawLanternPost(ctx, toScreenX(post.x), toScreenY(post.y), state.lanternsLit.has(i), state.time) });
    }
  });
  EMBER_SHARDS.forEach(([x, y], i) => {
    if (!state.shardsCollected.has(i) && inView(x, y)) {
      drawables.push({ y, draw: () => drawEmberShard(ctx, toScreenX(x), toScreenY(y), state.time) });
    }
  });
  CHESTS.forEach((chest, i) => {
    if (inView(chest.x, chest.y)) {
      drawables.push({ y: chest.y, draw: () => drawChest(ctx, toScreenX(chest.x), toScreenY(chest.y), state.chestsOpened.has(i)) });
    }
  });
  for (const villager of VILLAGERS) {
    if (inView(villager.x, villager.y)) {
      drawables.push({
        y: villager.y,
        draw: () => {
          drawVillager(ctx, toScreenX(villager.x), toScreenY(villager.y), villager.coat, state.time, villager.x * 0.01);
          if (Math.hypot(villager.x - player.x, villager.y - player.y) < 190) {
            drawNameTag(toScreenX(villager.x), toScreenY(villager.y) - 52, villager.name);
          }
        },
      });
    }
  }
  if (inView(1560, 1560)) {
    drawables.push({
      y: 1560,
      draw: () => {
        drawElder(ctx, toScreenX(1560), toScreenY(1560), state.time);
        drawNameTag(toScreenX(1560), toScreenY(1560) - 66, 'Elder Maren');
      },
    });
  }
  if (player.mounted !== 'horse' && inView(horse.x, horse.y, 260)) {
    drawables.push({
      y: horse.y,
      draw: () => {
        drawHorse(ctx, toScreenX(horse.x), toScreenY(horse.y), horse.facing, 0, false);
        if (Math.hypot(horse.x - player.x, horse.y - player.y) < 320) {
          drawNameTag(toScreenX(horse.x), toScreenY(horse.y) - 76, 'Ember — your horse');
        }
      },
    });
  }
  if (player.mounted !== 'boat' && inView(boat.x, boat.y, 260)) {
    drawables.push({ y: boat.y, draw: () => drawBoat(ctx, toScreenX(boat.x), toScreenY(boat.y), boat.facing, state.time, false) });
  }
  for (const wisp of wisps) {
    if (wisp.hearts > 0 && inView(wisp.x, wisp.y)) {
      drawables.push({ y: wisp.y, draw: () => drawWisp(ctx, toScreenX(wisp.x), toScreenY(wisp.y), state.time, wisp.seed, wisp.hurtFlash) });
    }
  }
  if (!warden.defeated && inView(warden.x, warden.y, 360)) {
    drawables.push({
      y: warden.y + 40,
      draw: () => {
        if (warden.slamCharge > 0) {
          ctx.strokeStyle = 'rgba(232,93,110,0.9)';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.ellipse(toScreenX(warden.x), toScreenY(warden.y), 205 * warden.slamCharge, 150 * warden.slamCharge, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = 'rgba(232,93,110,0.16)';
          ctx.beginPath();
          ctx.ellipse(toScreenX(warden.x), toScreenY(warden.y), 205, 150, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        drawWarden(ctx, toScreenX(warden.x), toScreenY(warden.y), state.time, warden.slamCharge, warden.hurtFlash);
      },
    });
  }
  for (const drop of drops) {
    if (inView(drop.x, drop.y)) {
      drawables.push({
        y: drop.y,
        draw: () => {
          const bob = Math.sin(state.time * 4 + drop.x) * 4;
          ctx.font = 'bold 24px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = drop.kind === 'heart' ? '#e85d6e' : '#ffd98a';
          ctx.fillText(drop.kind === 'heart' ? '♥' : '●', toScreenX(drop.x), toScreenY(drop.y) - 12 + bob);
        },
      });
    }
  }
  // The hero (with mount) — blinking while invulnerable.
  drawables.push({
    y: player.y + 10,
    draw: () => {
      if (player.invulnerable > 0 && Math.floor(state.time * 14) % 2 === 0) ctx.globalAlpha = 0.45;
      if (player.mounted === 'horse') {
        drawHorse(ctx, toScreenX(player.x), toScreenY(player.y), player.facing, horse.gallopPhase, true);
      } else if (player.mounted === 'boat') {
        drawBoat(ctx, toScreenX(player.x), toScreenY(player.y), player.facing, state.time, true);
      } else {
        drawHero(ctx, toScreenX(player.x), toScreenY(player.y), player.facing, player.speed > 0 ? player.walkPhase : 0, player.swordSwing);
      }
      ctx.globalAlpha = 1;
    },
  });
  drawables.sort((a, b) => a.y - b.y);
  for (const item of drawables) item.draw();

  // Particles above the world.
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.fillStyle = p.colour;
    ctx.beginPath();
    ctx.arc(toScreenX(p.x), toScreenY(p.y), p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Day-cycle tint: dawn gold, noon clear, dusk violet, night deep blue.
  const phase = state.dayPhase;
  let tint = null;
  if (phase < 0.12) tint = `rgba(255,170,90,${0.16 * (1 - phase / 0.12)})`;
  else if (phase > 0.52 && phase < 0.68) tint = `rgba(120,80,160,${0.2 * Math.sin((phase - 0.52) / 0.16 * Math.PI)})`;
  else if (phase >= 0.68) tint = 'rgba(20,30,80,0.34)';
  if (tint) {
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, worldViewWidth, worldViewHeight);
  }
  ctx.restore();
}

function drawNameTag(x, y, name) {
  ctx.font = 'bold 13px Georgia, serif';
  const w = ctx.measureText(name).width + 18;
  ctx.fillStyle = 'rgba(24,30,48,0.78)';
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - 13, w, 22, 11);
  ctx.fill();
  ctx.fillStyle = '#fdf6e3';
  ctx.textAlign = 'center';
  ctx.fillText(name, x, y + 3);
}
function drawPlaceLabel(x, y, place) {
  if (place.kind === 'inn') return; // the inn carries its own sign
  const dist = Math.hypot(place.x - player.x, place.y - player.y);
  if (dist > 1050) return;
  ctx.save();
  ctx.globalAlpha = dist < 620 ? 0.95 : 0.55;
  drawNameTag(x, y - 118, place.name);
  ctx.restore();
}

function drawHud() {
  if (!state.started) {
    drawTitle(ctx, viewWidth, viewHeight, state.time);
    return;
  }
  const quest = currentQuest();
  const objective = objectivePoint();
  if (state.mapOpen) {
    drawFullMap(ctx, viewWidth, viewHeight, player, objective, quest, state.time);
    return;
  }
  if (state.helpOpen) {
    drawHelp(ctx, viewWidth, viewHeight);
    return;
  }
  const distance = objective
    ? Math.round(Math.hypot(objective.x - player.x, objective.y - player.y) / 10)
    : null;
  drawQuestCard(ctx, quest, questProgress(), distance);
  drawMinimap(ctx, viewWidth, player, objective, state.time);
  const objectiveAngle = objective ? Math.atan2(objective.y - player.y, objective.x - player.x) : null;
  drawCompass(ctx, viewWidth, player.facing, objectiveAngle);
  drawVitals(ctx, viewHeight, player, state.shardsCollected.size, state.coins);
  drawControlsHint(ctx, viewWidth, viewHeight, player.mounted);
  if (state.toast && state.toastTimer > 0) {
    drawToast(ctx, viewWidth, state.toast, Math.min(1, state.toastTimer));
  }
  if (warden.active && !warden.defeated) {
    drawBossBar(ctx, viewWidth, viewHeight, 'THE STONE WARDEN', Math.max(0, warden.hearts / warden.maxHearts));
  }
  if (!state.dialogue && !state.mapOpen && !state.helpOpen) {
    const found = nearestInteraction();
    if (found) drawPrompt(ctx, viewWidth / 2, viewHeight - 118, found.label);
  }
  if (state.dialogue) drawDialogue(ctx, viewWidth, viewHeight, state.dialogue.speaker, state.dialogue.text);
}

// ---- Maker screenshot scenes (?shot=cover|horse|ruins|map) ----------------
// Real renders of the game's own code, staged at the four moments that
// show the map, the character, the route, the landmarks, the task and
// crossing the world on horseback.
function stageScreenshot() {
  state.started = true;
  if (shotMode === 'cover') {
    state.questStep = 1;
    state.lanternsLit = new Set([0]);
    state.coins = 35;
    state.shardsCollected = new Set([11]);
    player.x = 1560; player.y = 1780; player.facing = -0.5;
    horse.x = 1740; horse.y = 1930; horse.facing = Math.PI;
    state.dayPhase = 0.06;
  } else if (shotMode === 'horse') {
    state.questStep = 2;
    state.lanternsLit = new Set([0, 1, 2]);
    state.coins = 65;
    state.shardsCollected = new Set([11]);
    player.x = 1030; player.y = 960; player.facing = -2.25;
    player.mounted = 'horse';
    horse.x = player.x; horse.y = player.y; horse.facing = player.facing;
    horse.gallopPhase = 1.2;
    state.dayPhase = 0.3;
  } else if (shotMode === 'ruins') {
    state.questStep = 4;
    state.lanternsLit = new Set([0, 1, 2]);
    state.herbGathered = true;
    state.coins = 120;
    state.shardsCollected = new Set([0, 1, 4, 11]);
    player.x = 2900; player.y = 1530; player.facing = -0.35;
    player.swordSwing = 0.55;
    warden.x = 3060; warden.y = 1390; warden.active = true;
    warden.hearts = 15; warden.slamCharge = 0.55;
    horse.x = 2780; horse.y = 1540; horse.facing = 0.4;
    state.dayPhase = 0.6;
    showToast('The Stone Warden wakes!');
  } else if (shotMode === 'map') {
    state.questStep = 3;
    state.lanternsLit = new Set([0, 1, 2]);
    state.herbGathered = true;
    state.coins = 80;
    state.shardsCollected = new Set([0, 1, 11]);
    player.x = 1560; player.y = 1700; player.facing = -0.6;
    state.mapOpen = true;
    state.dayPhase = 0.3;
  }
}
if (shotMode) stageScreenshot();
if (query.get('debug')) {
  // Maker play-test hook (?debug=1): lets an automated browser drive the
  // hero and read state; never active in normal play.
  window.emberfallDebug = { player, state, horse, boat, warden, wisps, interact, swingSword };
}

// ---- Main loop ------------------------------------------------------------
let lastTimestamp = performance.now();
function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  updateWorld(dt);
  drawWorld();
  drawHud();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
