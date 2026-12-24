// terrainPainter.js — paints the whole vale once onto an off-screen canvas:
// district ground, the lake and river, sandy roads between landmarks, the
// bridge, village plaza and arena floor. The game then blits the visible
// slice each frame, so a 3840x2560 world costs one drawImage.

import { WORLD, DISTRICTS, LAKE, RIVER, BRIDGE, ROADS, HOUSES, makeSeededRandom } from './worldData.js';

function blob(ctx, x, y, rx, ry, colour, random, wobble = 0.16) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  const steps = 26;
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    const r = 1 + (random() - 0.5) * wobble;
    const px = x + Math.cos(angle) * rx * r;
    const py = y + Math.sin(angle) * ry * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function strokePath(ctx, points, width, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length - 1; i++) {
    const mx = (points[i][0] + points[i + 1][0]) / 2;
    const my = (points[i][1] + points[i + 1][1]) / 2;
    ctx.quadraticCurveTo(points[i][0], points[i][1], mx, my);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last[0], last[1]);
  ctx.stroke();
}

// Speckle a region with small marks so flat ground reads as grass, snow,
// sand or stone at a glance in a thumbnail.
function speckle(ctx, region, count, colours, size, random) {
  ctx.save();
  ctx.globalAlpha = 0.45;
  for (let i = 0; i < count; i++) {
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(random());
    const x = region.x + Math.cos(angle) * radius * region.rx;
    const y = region.y + Math.sin(angle) * radius * region.ry;
    ctx.fillStyle = colours[Math.floor(random() * colours.length)];
    ctx.beginPath();
    ctx.ellipse(x, y, size * (0.6 + random()), size * 0.45 * (0.6 + random()), random() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function paintTerrain() {
  const canvas = document.createElement('canvas');
  canvas.width = WORLD.width;
  canvas.height = WORLD.height;
  const ctx = canvas.getContext('2d');
  const random = makeSeededRandom(777);

  // Base meadow with a soft north-south light.
  const base = ctx.createLinearGradient(0, 0, 0, WORLD.height);
  base.addColorStop(0, '#8fbc66');
  base.addColorStop(0.55, '#7cab58');
  base.addColorStop(1, '#6f9c50');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  // District grounds, layered from the edges inward.
  for (const district of DISTRICTS) {
    blob(ctx, district.x, district.y, district.rx, district.ry, district.ground, random);
    blob(ctx, district.x, district.y, district.rx * 0.68, district.ry * 0.68, district.accent, random, 0.22);
    ctx.globalAlpha = 0.35;
    blob(ctx, district.x, district.y, district.rx * 0.45, district.ry * 0.45, district.ground, random, 0.26);
    ctx.globalAlpha = 1;
  }

  // Frostveil's peak: white cap with blue shadow facets.
  blob(ctx, 3180, 420, 430, 300, '#f4f8fc', random, 0.1);
  ctx.fillStyle = 'rgba(150,180,210,0.5)';
  for (const [fx, fy, fw] of [[3000, 380, 180], [3300, 470, 220], [3150, 560, 260]]) {
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + fw, fy + 60);
    ctx.lineTo(fx + fw * 0.4, fy + 130);
    ctx.closePath();
    ctx.fill();
  }

  // Dune ridges: long pale arcs across the sand.
  ctx.strokeStyle = 'rgba(255,240,200,0.55)';
  ctx.lineWidth = 16;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.arc(2850 + i * 90, 2380 - i * 36, 320 + i * 26, Math.PI * 1.15, Math.PI * 1.75);
    ctx.stroke();
  }

  // Ground texture per district.
  const byId = (id) => DISTRICTS.find((d) => d.id === id);
  speckle(ctx, byId('pinewood'), 900, ['#35603f', '#4a7a50', '#2c4f36'], 6, random);
  speckle(ctx, byId('snowpeak'), 700, ['#ffffff', '#cfe0ee', '#e8f1f8'], 7, random);
  speckle(ctx, byId('dunes'), 800, ['#f2d9a0', '#deb96f', '#e8c98a'], 7, random);
  speckle(ctx, byId('ruins'), 600, ['#8a906e', '#aab08c', '#7c8266'], 6, random);
  speckle(ctx, byId('village'), 700, ['#8fbc66', '#6f9c50', '#a5c97a'], 5.5, random);
  speckle(ctx, byId('beacon'), 500, ['#93b46a', '#75954f'], 5.5, random);
  speckle(ctx, { x: 1920, y: 1280, rx: 1920, ry: 1280 }, 1400, ['rgba(255,255,255,0.10)', 'rgba(40,80,40,0.10)'], 8, random);

  // The river, then the lake with a sandy shore and deep centre.
  strokePath(ctx, RIVER, 78, '#c9b183');
  strokePath(ctx, RIVER, 62, '#4f93b8');
  strokePath(ctx, RIVER, 36, '#63a9cc');
  blob(ctx, LAKE.x, LAKE.y, LAKE.rx + 46, LAKE.ry + 40, '#e3cd9a', random, 0.06);
  blob(ctx, LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, '#4f93b8', random, 0.05);
  blob(ctx, LAKE.x, LAKE.y, LAKE.rx * 0.72, LAKE.ry * 0.7, '#3f7fa8', random, 0.08);
  blob(ctx, LAKE.x - 90, LAKE.y - 40, LAKE.rx * 0.4, LAKE.ry * 0.38, '#356f96', random, 0.1);

  // Roads: dark edge, sandy body, pale centre — readable from the map.
  for (const road of ROADS) {
    strokePath(ctx, road.points, 46, '#a98a5c');
    strokePath(ctx, road.points, 36, '#d9bd8a');
    strokePath(ctx, road.points, 24, '#e6cd9c');
  }

  // Village plaza and the Warden Court arena floor.
  blob(ctx, 1560, 1700, 300, 230, '#d9bd8a', random, 0.08);
  blob(ctx, 1560, 1700, 240, 180, '#e6cd9c', random, 0.1);
  ctx.fillStyle = '#b9bfa4';
  ctx.beginPath();
  ctx.ellipse(3060, 1400, 250, 190, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a906e';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.ellipse(3060, 1400, 215, 160, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(184,84,62,0.65)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(3060, 1400, 150, 108, 0, 0, Math.PI * 2);
  ctx.stroke();

  // House garden plots so the village reads as tended, not scattered.
  for (const house of HOUSES) {
    blob(ctx, house.x, house.y + house.h * 0.75, house.w * 0.62, 42, '#67934a', random, 0.2);
  }

  // The bridge over the river on Beacon Road: planks and rails.
  ctx.save();
  ctx.translate(BRIDGE.x, BRIDGE.y);
  ctx.rotate(BRIDGE.angle);
  ctx.fillStyle = '#8a6544';
  ctx.fillRect(-120, -34, 240, 68);
  ctx.fillStyle = '#a67c52';
  for (let i = -5; i <= 5; i++) ctx.fillRect(i * 22 - 9, -32, 18, 64);
  ctx.fillStyle = '#6e4f33';
  ctx.fillRect(-120, -40, 240, 8);
  ctx.fillRect(-120, 32, 240, 8);
  ctx.restore();

  // World edge: a soft dark vignette of wild hills so bounds feel natural.
  const edge = ctx.createRadialGradient(1920, 1280, 1500, 1920, 1280, 2500);
  edge.addColorStop(0, 'rgba(20,40,30,0)');
  edge.addColorStop(1, 'rgba(20,40,30,0.45)');
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  return canvas;
}

// Animated water sparkle drawn over the lake and river each frame.
export function drawWaterSparkle(ctx, camera, time, viewWidth, viewHeight) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const seed = i * 137.5;
    const x = LAKE.x + Math.sin(seed) * LAKE.rx * 0.82;
    const y = LAKE.y + Math.cos(seed * 1.7) * LAKE.ry * 0.8;
    const sx = x - camera.x;
    const sy = y - camera.y;
    if (sx < -60 || sy < -30 || sx > viewWidth + 60 || sy > viewHeight + 30) continue;
    const w = 16 + 10 * Math.sin(time * 1.6 + seed);
    ctx.beginPath();
    ctx.moveTo(sx - w, sy);
    ctx.quadraticCurveTo(sx, sy - 4, sx + w, sy);
    ctx.stroke();
  }
  ctx.restore();
}
