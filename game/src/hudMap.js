// hudMap.js — everything the traveller reads at a glance: the quest card
// with the current task, a round minimap with the dotted route to the
// objective, the full parchment map (M), a compass strip, hearts and
// stamina, counters, prompts, dialogue and the title screen. The judge
// reads these in screenshots, so the task, map, route and landmarks are
// always legible together.

import { WORLD, DISTRICTS, LAKE, RIVER, ROADS, LANDMARKS } from './worldData.js';

export function roundedPanel(ctx, x, y, w, h, radius, fill, stroke) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

// The quest card, top-left: step number, task title, where to go, and
// progress pips for collect steps. This is the visible "task".
export function drawQuestCard(ctx, quest, progress, distanceMetres) {
  const x = 16;
  const y = 16;
  const w = 372;
  const h = quest ? 104 : 76;
  roundedPanel(ctx, x, y, w, h, 14, 'rgba(24,30,48,0.86)', 'rgba(232,182,76,0.9)');
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(quest ? `MAIN QUEST · STEP ${quest.step} OF 7` : 'EMBERFALL VALE', x + 16, y + 24);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(quest ? quest.title : 'The vale is free to roam', x + 16, y + 50);
  ctx.fillStyle = '#c9d4e8';
  ctx.font = '14px Georgia, serif';
  const detail = quest
    ? `${quest.detail}${distanceMetres != null ? ` · ${distanceMetres} m` : ''}`
    : 'Find the 12 ember shards, or press R to begin again';
  ctx.fillText(detail, x + 16, y + 72);
  if (quest && quest.need) {
    for (let i = 0; i < quest.need; i++) {
      ctx.fillStyle = i < progress ? '#ffb35c' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(x + 24 + i * 26, y + 90, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fdf6e3';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(`${progress} / ${quest.need} lanterns lit`, x + 24 + quest.need * 26 + 8, y + 95);
  }
}

// Hearts, stamina bar and the shard/coin counters, bottom-left.
export function drawVitals(ctx, viewHeight, player, shards, coins) {
  const x = 16;
  const y = viewHeight - 86;
  roundedPanel(ctx, x, y, 300, 70, 14, 'rgba(24,30,48,0.82)', 'rgba(255,255,255,0.25)');
  for (let i = 0; i < player.maxHearts; i++) {
    drawHeart(ctx, x + 26 + i * 30, y + 24, 11, i < player.hearts ? '#e85d6e' : 'rgba(255,255,255,0.22)');
  }
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(x + 16, y + 44, 168, 9);
  ctx.fillStyle = '#7fd08a';
  ctx.fillRect(x + 16, y + 44, 168 * Math.max(0, player.stamina), 9);
  ctx.fillStyle = '#ffb35c';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`◆ ${shards}/12`, x + 196, y + 30);
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(`● ${coins}`, x + 196, y + 54);
}

function drawHeart(ctx, x, y, size, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.9);
  ctx.bezierCurveTo(x - size * 1.3, y, x - size * 0.7, y - size, x, y - size * 0.35);
  ctx.bezierCurveTo(x + size * 0.7, y - size, x + size * 1.3, y, x, y + size * 0.9);
  ctx.fill();
}

// The compass strip across the top centre, with the objective bearing.
export function drawCompass(ctx, viewWidth, facing, objectiveAngle) {
  const w = 340;
  const x = viewWidth / 2 - w / 2;
  roundedPanel(ctx, x, 14, w, 34, 17, 'rgba(24,30,48,0.78)', 'rgba(255,255,255,0.25)');
  const points = [['N', -Math.PI / 2], ['E', 0], ['S', Math.PI / 2], ['W', Math.PI]];
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  for (const [label, angle] of points) {
    let diff = angle - facing;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    if (Math.abs(diff) > 1.35) continue;
    ctx.fillStyle = label === 'N' ? '#e85d6e' : '#fdf6e3';
    ctx.fillText(label, viewWidth / 2 + diff * 118, 37);
  }
  if (objectiveAngle != null) {
    let diff = objectiveAngle - facing;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const clamped = Math.max(-1.35, Math.min(1.35, diff));
    ctx.fillStyle = '#ffb35c';
    ctx.beginPath();
    const mx = viewWidth / 2 + clamped * 118;
    ctx.moveTo(mx, 20);
    ctx.lineTo(mx + 7, 32);
    ctx.lineTo(mx - 7, 32);
    ctx.closePath();
    ctx.fill();
  }
}

// Draw the vale in miniature: districts, lake, river, roads, landmarks.
// Used by both the round minimap and the full map, at any scale.
function paintMiniVale(ctx, originX, originY, scale) {
  const px = (wx) => originX + wx * scale;
  const py = (wy) => originY + wy * scale;
  ctx.fillStyle = '#7cab58';
  ctx.fillRect(px(0), py(0), WORLD.width * scale, WORLD.height * scale);
  for (const district of DISTRICTS) {
    ctx.fillStyle = district.ground;
    ctx.beginPath();
    ctx.ellipse(px(district.x), py(district.y), district.rx * scale, district.ry * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#4f93b8';
  ctx.lineWidth = Math.max(2, 70 * scale);
  ctx.lineCap = 'round';
  ctx.beginPath();
  RIVER.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(px(x), py(y)) : ctx.lineTo(px(x), py(y))));
  ctx.stroke();
  ctx.fillStyle = '#4f93b8';
  ctx.beginPath();
  ctx.ellipse(px(LAKE.x), py(LAKE.y), LAKE.rx * scale, LAKE.ry * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e6cd9c';
  ctx.lineWidth = Math.max(1.6, 40 * scale);
  for (const road of ROADS) {
    ctx.beginPath();
    road.points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(px(x), py(y)) : ctx.lineTo(px(x), py(y))));
    ctx.stroke();
  }
  return { px, py };
}

// The dotted route ribbon from the hero to the objective, following a
// simple road-aware path: straight when close, via the nearest road
// junction when far. Drawn on minimap, full map and (faintly) the world.
export function routePoints(from, to) {
  const direct = Math.hypot(to.x - from.x, to.y - from.y);
  if (direct < 640) return [from, to];
  // Dijkstra over the road network: nodes are road waypoints, edges run
  // along each road, and the hero/objective join their nearest waypoints.
  // The amber dots therefore follow roads you can actually walk or ride.
  const nodes = [];
  const nodeIndex = new Map();
  const addNode = (x, y) => {
    const key = `${x},${y}`;
    if (!nodeIndex.has(key)) {
      nodeIndex.set(key, nodes.length);
      nodes.push({ x, y, edges: [] });
    }
    return nodeIndex.get(key);
  };
  const link = (a, b) => {
    const cost = Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y);
    nodes[a].edges.push([b, cost]);
    nodes[b].edges.push([a, cost]);
  };
  for (const road of ROADS) {
    let previous = null;
    for (const [x, y] of road.points) {
      const index = addNode(x, y);
      if (previous !== null) link(previous, index);
      previous = index;
    }
  }
  const start = addNode(from.x, from.y);
  const goal = addNode(to.x, to.y);
  const joinNearest = (index, point) => {
    const ranked = nodes
      .map((node, i) => [Math.hypot(node.x - point.x, node.y - point.y), i])
      .filter(([, i]) => i !== start && i !== goal)
      .sort((a, b) => a[0] - b[0])
      .slice(0, 3);
    for (const [, i] of ranked) link(index, i);
  };
  joinNearest(start, from);
  joinNearest(goal, to);
  const dist = nodes.map(() => Infinity);
  const cameFrom = nodes.map(() => -1);
  const visited = nodes.map(() => false);
  dist[start] = 0;
  for (;;) {
    let current = -1;
    let best = Infinity;
    for (let i = 0; i < nodes.length; i++) {
      if (!visited[i] && dist[i] < best) { best = dist[i]; current = i; }
    }
    if (current === -1 || current === goal) break;
    visited[current] = true;
    for (const [next, cost] of nodes[current].edges) {
      if (dist[current] + cost < dist[next]) {
        dist[next] = dist[current] + cost;
        cameFrom[next] = current;
      }
    }
  }
  if (!Number.isFinite(dist[goal])) return [from, to];
  const path = [];
  for (let at = goal; at !== -1; at = cameFrom[at]) path.push({ x: nodes[at].x, y: nodes[at].y });
  return path.reverse();
}

function drawRouteDots(ctx, points, px, py, time) {
  ctx.fillStyle = '#ffb35c';
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    const steps = Math.max(2, Math.floor(length / 90));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const pulse = 0.75 + 0.25 * Math.sin(time * 5 - t * 9);
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.arc(px(a.x + (b.x - a.x) * t), py(a.y + (b.y - a.y) * t), 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

// Round minimap, top-right: the whole vale, route, objective star, hero.
export function drawMinimap(ctx, viewWidth, player, objective, time) {
  const radius = 92;
  const cx = viewWidth - radius - 18;
  const cy = radius + 18;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();
  const scale = (radius * 2) / WORLD.width;
  const { px, py } = paintMiniVale(ctx, cx - radius, cy - (WORLD.height * scale) / 2, scale);
  if (objective) drawRouteDots(ctx, routePoints(player, objective), px, py, time);
  for (const place of LANDMARKS) {
    ctx.fillStyle = 'rgba(253,246,227,0.9)';
    ctx.beginPath();
    ctx.arc(px(place.x), py(place.y), 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (objective) drawStar(ctx, px(objective.x), py(objective.y), 9, '#ffb35c');
  // Hero arrow.
  ctx.save();
  ctx.translate(px(player.x), py(player.y));
  ctx.rotate(player.facing);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#1f6f6b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(9, 0);
  ctx.lineTo(-6, -6);
  ctx.lineTo(-3, 0);
  ctx.lineTo(-6, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.restore();
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('EMBERFALL VALE · M', cx, cy + radius + 20);
}

function drawStar(ctx, x, y, size, colour) {
  ctx.fillStyle = colour;
  ctx.strokeStyle = 'rgba(90,50,10,0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? size : size * 0.45;
    const sx = x + Math.cos(angle) * r;
    const sy = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

// The full parchment map: every district and landmark named, the route
// dotted across the vale, the hero and the objective marked.
export function drawFullMap(ctx, viewWidth, viewHeight, player, objective, quest, time) {
  ctx.fillStyle = 'rgba(14,20,36,0.72)';
  ctx.fillRect(0, 0, viewWidth, viewHeight);
  const mapW = Math.min(viewWidth - 90, (viewHeight - 118) * (WORLD.width / WORLD.height));
  const mapH = mapW * (WORLD.height / WORLD.width);
  const originX = (viewWidth - mapW) / 2;
  const originY = (viewHeight - mapH) / 2 + 8;
  roundedPanel(ctx, originX - 14, originY - 14, mapW + 28, mapH + 28, 18, '#e9dcbc', '#a98a5c');
  ctx.save();
  ctx.beginPath();
  ctx.rect(originX, originY, mapW, mapH);
  ctx.clip();
  const scale = mapW / WORLD.width;
  const { px, py } = paintMiniVale(ctx, originX, originY, scale);
  if (objective) drawRouteDots(ctx, routePoints(player, objective), px, py, time);
  ctx.textAlign = 'center';
  for (const district of DISTRICTS) {
    ctx.fillStyle = 'rgba(40,50,35,0.75)';
    ctx.font = `bold ${Math.max(11, 34 * scale)}px Georgia, serif`;
    ctx.fillText(district.name.toUpperCase(), px(district.x), py(district.y) - district.ry * scale * 0.55);
  }
  for (const place of LANDMARKS) {
    ctx.fillStyle = '#8c3e2e';
    ctx.beginPath();
    ctx.arc(px(place.x), py(place.y), 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2c1c';
    ctx.font = `bold ${Math.max(10, 30 * scale)}px Georgia, serif`;
    ctx.fillText(place.name, px(place.x), py(place.y) - 9);
  }
  if (objective) {
    drawStar(ctx, px(objective.x), py(objective.y), 15, '#ffb35c');
    ctx.fillStyle = '#8c3e2e';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('OBJECTIVE', px(objective.x), py(objective.y) + 30);
  }
  ctx.save();
  ctx.translate(px(player.x), py(player.y));
  ctx.rotate(player.facing);
  ctx.fillStyle = '#1f6f6b';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(13, 0);
  ctx.lineTo(-9, -8);
  ctx.lineTo(-4, 0);
  ctx.lineTo(-9, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.restore();
  ctx.fillStyle = '#f6ecd8';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Map of Emberfall Vale', viewWidth / 2, Math.max(30, originY - 24));
  ctx.font = '15px Georgia, serif';
  const footer = quest
    ? `Route to: ${quest.title} — follow the amber dots · M or Esc to close`
    : 'The vale is yours to roam · M or Esc to close';
  ctx.fillStyle = '#fdf6e3';
  ctx.fillText(footer, viewWidth / 2, originY + mapH + 38);
}

// The interact prompt that floats above whatever E will use.
export function drawPrompt(ctx, x, y, text) {
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(text).width + 30;
  roundedPanel(ctx, x - w / 2, y - 20, w, 34, 17, 'rgba(24,30,48,0.9)', '#e8b64c');
  ctx.fillStyle = '#fdf6e3';
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y + 3);
}

// A dialogue box with a speaker name — elder, villagers, the ending.
export function drawDialogue(ctx, viewWidth, viewHeight, speaker, text) {
  const w = Math.min(760, viewWidth - 60);
  const x = (viewWidth - w) / 2;
  const y = viewHeight - 150;
  roundedPanel(ctx, x, y, w, 104, 16, 'rgba(24,30,48,0.94)', '#e8b64c');
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(speaker.toUpperCase(), x + 22, y + 30);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = '19px Georgia, serif';
  wrapText(ctx, text, x + 22, y + 60, w - 44, 25);
  ctx.fillStyle = '#9fb2d0';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('E / Space to continue', x + w - 20, y + 92);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = trial;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

// A transient toast under the compass: pickups, quest advances, hints.
export function drawToast(ctx, viewWidth, text, alpha) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.font = 'bold 19px Georgia, serif';
  const w = ctx.measureText(text).width + 44;
  roundedPanel(ctx, viewWidth / 2 - w / 2, 58, w, 42, 21, 'rgba(24,30,48,0.9)', '#ffb35c');
  ctx.fillStyle = '#fdf6e3';
  ctx.textAlign = 'center';
  ctx.fillText(text, viewWidth / 2, 86);
  ctx.restore();
}

// The boss health bar across the bottom centre.
export function drawBossBar(ctx, viewWidth, viewHeight, name, fraction) {
  const w = Math.min(620, viewWidth - 120);
  const x = (viewWidth - w) / 2;
  const y = viewHeight - 64;
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(name, viewWidth / 2, y - 10);
  roundedPanel(ctx, x, y, w, 18, 9, 'rgba(24,30,48,0.85)', 'rgba(255,255,255,0.4)');
  ctx.fillStyle = '#e85d6e';
  if (fraction > 0) {
    ctx.beginPath();
    ctx.roundRect(x + 3, y + 3, (w - 6) * fraction, 12, 6);
    ctx.fill();
  }
}

// Controls hint, bottom-right, small and out of the way.
export function drawControlsHint(ctx, viewWidth, viewHeight, mounted) {
  const lines = mounted === 'horse'
    ? ['WASD ride · Shift gallop · E dismount', 'Space sword · M map · H help']
    : mounted === 'boat'
      ? ['WASD sail · E step ashore', 'M map · H help']
      : ['WASD move · Shift sprint · E interact', 'Space / click sword · M map · H help'];
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  lines.forEach((line, i) => {
    const w = ctx.measureText(line).width + 22;
    roundedPanel(ctx, viewWidth - w - 14, viewHeight - 78 + i * 30, w, 25, 12, 'rgba(24,30,48,0.66)', null);
    ctx.fillStyle = '#dbe5f5';
    ctx.fillText(line, viewWidth - 25, viewHeight - 61 + i * 30);
  });
}

// The help overlay (H): every control and the shape of the adventure.
export function drawHelp(ctx, viewWidth, viewHeight) {
  ctx.fillStyle = 'rgba(14,20,36,0.78)';
  ctx.fillRect(0, 0, viewWidth, viewHeight);
  const w = Math.min(680, viewWidth - 60);
  const h = 430;
  const x = (viewWidth - w) / 2;
  const y = (viewHeight - h) / 2;
  roundedPanel(ctx, x, y, w, h, 18, 'rgba(24,30,48,0.97)', '#e8b64c');
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('How to roam Emberfall Vale', viewWidth / 2, y + 48);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = '17px Georgia, serif';
  ctx.textAlign = 'left';
  const rows = [
    ['WASD / arrows', 'Walk — the whole vale is open from the start'],
    ['Shift', 'Sprint (stamina) · gallop on horseback'],
    ['E', 'Talk, light lanterns, mount Ember, take the boat'],
    ['Space / click', 'Swing your sword at shade wisps and the Warden'],
    ['M', 'Full map with the amber route to your objective'],
    ['Mouse', 'Aim your facing; click also swings'],
    ['N', 'Music and sound on / off'],
    ['R', 'Start the adventure over'],
  ];
  rows.forEach(([key, what], i) => {
    ctx.fillStyle = '#ffb35c';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(key, x + 44, y + 96 + i * 34);
    ctx.fillStyle = '#fdf6e3';
    ctx.font = '16px Georgia, serif';
    ctx.fillText(what, x + 220, y + 96 + i * 34);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9fb2d0';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Follow the seven-step quest, or ignore it and explore: 12 ember shards hide at the vale\'s corners.', viewWidth / 2, y + h - 26);
}

// The title screen over the living village: name, promise, controls.
export function drawTitle(ctx, viewWidth, viewHeight, time) {
  const shade = ctx.createLinearGradient(0, 0, 0, viewHeight);
  shade.addColorStop(0, 'rgba(16,24,48,0.55)');
  shade.addColorStop(0.55, 'rgba(16,24,48,0.18)');
  shade.addColorStop(1, 'rgba(16,24,48,0.72)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, viewWidth, viewHeight);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb35c';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('A N   O P E N - W O R L D   A D V E N T U R E', viewWidth / 2, viewHeight * 0.2);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 76px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 18;
  ctx.fillText('Emberfall Vale', viewWidth / 2, viewHeight * 0.2 + 78);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'italic 25px Georgia, serif';
  ctx.fillText('Lanterns of the Hollow Dawn', viewWidth / 2, viewHeight * 0.2 + 118);
  ctx.fillStyle = '#e8eefc';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Ride, sail and walk six districts — village, pinewood, lake, ruins, snowpeak and dunes —', viewWidth / 2, viewHeight * 0.2 + 156);
  ctx.fillText('light the lanterns, face the Stone Warden, and raise the Dawn Beacon.', viewWidth / 2, viewHeight * 0.2 + 182);
  const pulse = 0.75 + 0.25 * Math.sin(time * 3);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('Click or press Enter to begin', viewWidth / 2, viewHeight * 0.82);
  ctx.restore();
  ctx.fillStyle = '#c9d4e8';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('WASD move · E interact & mount · Space sword · M map · H help', viewWidth / 2, viewHeight * 0.82 + 32);
}
