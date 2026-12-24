// characterArt.js — every sprite in Emberfall Vale is drawn with canvas
// shapes at run time: the lantern-bearer hero, the rideable horse, the
// lake boat, villagers, shade wisps, the Stone Warden boss, houses,
// landmarks and trees. No image files, no network — just painterly code.

function shadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = 'rgba(20,35,25,0.28)';
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// The hero: teal hooded cloak, ember lantern in one hand, sword in the
// other. `facing` is an angle; `walkPhase` swings cloak and legs.
export function drawHero(ctx, x, y, facing, walkPhase, swordSwing) {
  const bob = Math.abs(Math.sin(walkPhase)) * 3;
  shadow(ctx, x, y + 22, 20, 7);
  ctx.save();
  ctx.translate(x, y - bob);
  const flip = Math.cos(facing) < 0 ? -1 : 1;
  ctx.scale(flip, 1);
  // Cloak: a bell of deep teal with a gold hem.
  ctx.fillStyle = '#1f6f6b';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.quadraticCurveTo(20, -18, 17 + Math.sin(walkPhase) * 3, 22);
  ctx.quadraticCurveTo(0, 28, -17 - Math.sin(walkPhase) * 3, 22);
  ctx.quadraticCurveTo(-20, -18, 0, -34);
  ctx.fill();
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-16, 20);
  ctx.quadraticCurveTo(0, 27, 16, 20);
  ctx.stroke();
  // Belt, satchel and boots.
  ctx.fillStyle = '#6e4f33';
  ctx.fillRect(-11, 2, 22, 6);
  ctx.fillStyle = '#a67c52';
  ctx.fillRect(-16, 6, 10, 12);
  ctx.fillStyle = '#4a3524';
  ctx.fillRect(-11 + Math.sin(walkPhase) * 6, 22, 8, 7);
  ctx.fillRect(4 - Math.sin(walkPhase) * 6, 22, 8, 7);
  // Hood and face.
  circle(ctx, 0, -30, 15, '#175a57');
  circle(ctx, 3, -28, 10, '#f2c49b');
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.arc(3, -33, 10, Math.PI, Math.PI * 2);
  ctx.fill();
  circle(ctx, 7, -27, 1.8, '#2b2118');
  // Lantern arm (front) with a warm glow.
  const glow = ctx.createRadialGradient(24, 2, 2, 24, 2, 46);
  glow.addColorStop(0, 'rgba(255,190,90,0.55)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  circle(ctx, 24, 2, 46, glow);
  ctx.strokeStyle = '#175a57';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(10, -8);
  ctx.lineTo(22, -4);
  ctx.stroke();
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(18, -4, 12, 16);
  circle(ctx, 24, 4, 5, '#ffd98a');
  // Sword arm; swings in an arc when attacking.
  const swing = swordSwing > 0 ? -2.2 + (1 - swordSwing) * 3.4 : 0.55;
  ctx.save();
  ctx.translate(-10, -8);
  ctx.rotate(swing);
  ctx.strokeStyle = '#175a57';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-8, 10);
  ctx.stroke();
  ctx.strokeStyle = '#dfe6ee';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-8, 10);
  ctx.lineTo(-26, 30);
  ctx.stroke();
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-13, 13);
  ctx.lineTo(-4, 20);
  ctx.stroke();
  ctx.restore();
  if (swordSwing > 0) {
    ctx.strokeStyle = 'rgba(255,240,200,0.75)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 52, -2.4 + (1 - swordSwing) * 3.2, -1.7 + (1 - swordSwing) * 3.2);
    ctx.stroke();
  }
  ctx.restore();
}

// The rideable horse, Ember: chestnut coat, cream mane, red saddle blanket.
export function drawHorse(ctx, x, y, facing, gallopPhase, rider) {
  shadow(ctx, x, y + 30, 44, 11);
  ctx.save();
  ctx.translate(x, y);
  const flip = Math.cos(facing) < 0 ? -1 : 1;
  ctx.scale(flip, 1);
  const legSwing = Math.sin(gallopPhase) * 14;
  ctx.strokeStyle = '#7a4a2b';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  for (const [lx, phase] of [[-30, 0], [-18, Math.PI], [24, Math.PI], [36, 0]]) {
    ctx.beginPath();
    ctx.moveTo(lx, 12);
    ctx.lineTo(lx + Math.sin(gallopPhase + phase) * 12, 38);
    ctx.stroke();
  }
  // Tail and body.
  ctx.strokeStyle = '#f0e2c8';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-46, -12);
  ctx.quadraticCurveTo(-62, 6 + legSwing * 0.3, -56, 30);
  ctx.stroke();
  ctx.fillStyle = '#9c5f36';
  ctx.beginPath();
  ctx.ellipse(0, 0, 50, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b06f40';
  ctx.beginPath();
  ctx.ellipse(-4, -6, 42, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  // Neck, head, mane, ear, eye.
  ctx.fillStyle = '#9c5f36';
  ctx.beginPath();
  ctx.moveTo(30, -14);
  ctx.quadraticCurveTo(52, -38, 66, -34);
  ctx.quadraticCurveTo(78, -26, 70, -14);
  ctx.quadraticCurveTo(52, -2, 38, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f0e2c8';
  ctx.beginPath();
  ctx.moveTo(28, -18);
  ctx.quadraticCurveTo(48, -44, 62, -40);
  ctx.quadraticCurveTo(46, -30, 40, -6);
  ctx.quadraticCurveTo(30, -8, 28, -18);
  ctx.fill();
  ctx.fillStyle = '#7a4a2b';
  ctx.beginPath();
  ctx.moveTo(58, -40);
  ctx.lineTo(64, -52);
  ctx.lineTo(68, -38);
  ctx.closePath();
  ctx.fill();
  circle(ctx, 62, -28, 3, '#241812');
  circle(ctx, 72, -16, 2.4, '#5e3a20');
  // Saddle blanket and saddle.
  ctx.fillStyle = '#b8543e';
  ctx.fillRect(-20, -22, 40, 26);
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 3;
  ctx.strokeRect(-20, -22, 40, 26);
  ctx.fillStyle = '#6e4f33';
  ctx.beginPath();
  ctx.ellipse(0, -22, 17, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (rider) drawHero(ctx, x, y - 44, facing, 0, 0);
}

// The lake boat: wooden hull, striped sail, lantern at the prow.
export function drawBoat(ctx, x, y, facing, time, rider) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 1.8) * 2.5);
  const flip = Math.cos(facing) < 0 ? -1 : 1;
  ctx.scale(flip, 1);
  ctx.fillStyle = 'rgba(255,255,255,0.30)';
  ctx.beginPath();
  ctx.ellipse(0, 24, 58, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5230';
  ctx.beginPath();
  ctx.moveTo(-54, 2);
  ctx.quadraticCurveTo(0, 34, 58, 0);
  ctx.quadraticCurveTo(30, 12, -30, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#96683e';
  ctx.fillRect(-52, -4, 108, 9);
  // Mast and sail.
  ctx.strokeStyle = '#5e3f24';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.lineTo(0, -78);
  ctx.stroke();
  ctx.fillStyle = '#f6ecd8';
  ctx.beginPath();
  ctx.moveTo(3, -76);
  ctx.quadraticCurveTo(44, -48, 40, -12);
  ctx.lineTo(3, -12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b8543e';
  ctx.beginPath();
  ctx.moveTo(3, -58);
  ctx.quadraticCurveTo(34, -40, 36, -26);
  ctx.lineTo(3, -26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3e7d8c';
  ctx.beginPath();
  ctx.moveTo(-3, -70);
  ctx.quadraticCurveTo(-34, -46, -30, -14);
  ctx.lineTo(-3, -14);
  ctx.closePath();
  ctx.fill();
  circle(ctx, 52, -8, 6, '#ffd98a');
  ctx.restore();
  if (rider) drawHero(ctx, x - 18, y - 16, facing, 0, 0);
}

// A villager in a coloured coat, with a name the HUD can show nearby.
export function drawVillager(ctx, x, y, coat, time, seed) {
  const bob = Math.sin(time * 2 + seed) * 1.6;
  shadow(ctx, x, y + 20, 17, 6);
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.quadraticCurveTo(17, -10, 14, 20);
  ctx.quadraticCurveTo(0, 25, -14, 20);
  ctx.quadraticCurveTo(-17, -10, 0, -26);
  ctx.fill();
  circle(ctx, 0, -28, 11, '#f2c49b');
  ctx.fillStyle = '#4a3524';
  ctx.beginPath();
  ctx.arc(0, -31, 11, Math.PI, Math.PI * 2);
  ctx.fill();
  circle(ctx, -4, -27, 1.6, '#2b2118');
  circle(ctx, 4, -27, 1.6, '#2b2118');
  ctx.restore();
}

// Elder Maren: silver bun, plum robe, staff with an ember orb.
export function drawElder(ctx, x, y, time) {
  shadow(ctx, x, y + 22, 19, 7);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#6b3a6e';
  ctx.beginPath();
  ctx.moveTo(0, -32);
  ctx.quadraticCurveTo(21, -14, 18, 22);
  ctx.quadraticCurveTo(0, 28, -18, 22);
  ctx.quadraticCurveTo(-21, -14, 0, -32);
  ctx.fill();
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-17, 20);
  ctx.quadraticCurveTo(0, 27, 17, 20);
  ctx.stroke();
  circle(ctx, 0, -34, 12, '#f2c49b');
  circle(ctx, 0, -46, 7, '#e8e4da');
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.arc(0, -37, 12, Math.PI, Math.PI * 2);
  ctx.fill();
  circle(ctx, -4, -33, 1.7, '#2b2118');
  circle(ctx, 4, -33, 1.7, '#2b2118');
  ctx.strokeStyle = '#6e4f33';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(20, 22);
  ctx.lineTo(24, -44);
  ctx.stroke();
  const pulse = 7 + Math.sin(time * 3) * 1.5;
  const glow = ctx.createRadialGradient(24, -50, 1, 24, -50, 34);
  glow.addColorStop(0, 'rgba(255,170,80,0.8)');
  glow.addColorStop(1, 'rgba(255,170,80,0)');
  circle(ctx, 24, -50, 34, glow);
  circle(ctx, 24, -50, pulse, '#ffb35c');
  ctx.restore();
}

// A shade wisp: a violet flame with eyes, trailing sparks. It drifts
// toward the hero and bites; three sword hits scatter it.
export function drawWisp(ctx, x, y, time, seed, hurtFlash) {
  const hover = Math.sin(time * 3.2 + seed) * 5;
  shadow(ctx, x, y + 26, 16, 5);
  ctx.save();
  ctx.translate(x, y + hover);
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 44);
  glow.addColorStop(0, hurtFlash > 0 ? 'rgba(255,120,120,0.75)' : 'rgba(150,110,255,0.55)');
  glow.addColorStop(1, 'rgba(150,110,255,0)');
  circle(ctx, 0, 0, 44, glow);
  ctx.fillStyle = hurtFlash > 0 ? '#ff9a9a' : '#7a5fd0';
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.quadraticCurveTo(19, -8, 14, 10);
  ctx.quadraticCurveTo(8, 2, 5, 20);
  ctx.quadraticCurveTo(0, 8, -5, 20);
  ctx.quadraticCurveTo(-8, 2, -14, 10);
  ctx.quadraticCurveTo(-19, -8, 0, -26);
  ctx.fill();
  ctx.fillStyle = '#a98fe8';
  ctx.beginPath();
  ctx.ellipse(0, -6, 10, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, -5, -10, 2.6, '#1c1430');
  circle(ctx, 5, -10, 2.6, '#1c1430');
  ctx.restore();
}

// The Stone Warden: a mossy golem boss with a glowing core and slam arms.
export function drawWarden(ctx, x, y, time, slamPhase, hurtFlash) {
  const breathe = Math.sin(time * 1.6) * 3;
  shadow(ctx, x, y + 58, 58, 15);
  ctx.save();
  ctx.translate(x, y + breathe);
  const stone = hurtFlash > 0 ? '#c9a49a' : '#8d9484';
  const darkStone = hurtFlash > 0 ? '#a87f74' : '#6e7563';
  // Legs and torso of stacked boulders.
  ctx.fillStyle = darkStone;
  ctx.fillRect(-38, 26, 26, 36);
  ctx.fillRect(14, 26, 26, 36);
  ctx.fillStyle = stone;
  ctx.beginPath();
  ctx.ellipse(0, -6, 52, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = darkStone;
  ctx.beginPath();
  ctx.ellipse(-24, 12, 24, 20, 0.4, 0, Math.PI * 2);
  ctx.ellipse(26, -22, 22, 18, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Moss patches and cracks.
  ctx.fillStyle = '#5d7d4a';
  ctx.beginPath();
  ctx.ellipse(-30, -34, 20, 11, 0.5, 0, Math.PI * 2);
  ctx.ellipse(34, 16, 16, 9, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,48,38,0.6)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-14, -44);
  ctx.lineTo(-6, -26);
  ctx.lineTo(-16, -12);
  ctx.moveTo(30, -6);
  ctx.lineTo(20, 8);
  ctx.stroke();
  // Head with ember eyes under a stone brow.
  ctx.fillStyle = stone;
  ctx.beginPath();
  ctx.ellipse(0, -62, 30, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = darkStone;
  ctx.fillRect(-30, -76, 60, 13);
  circle(ctx, -11, -60, 4.5, '#ffb35c');
  circle(ctx, 11, -60, 4.5, '#ffb35c');
  ctx.fillStyle = '#4c5344';
  ctx.fillRect(-12, -46, 24, 5);
  // Arms: raised high while a slam is charging.
  const raise = slamPhase > 0 ? -70 * Math.sin(Math.min(1, slamPhase) * Math.PI) : 0;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 48, -28);
    ctx.rotate(side * (0.5 + raise / 90));
    ctx.fillStyle = darkStone;
    ctx.fillRect(-13, 0, 26, 52);
    ctx.fillStyle = stone;
    circle(ctx, 0, 60, 21, stone);
    ctx.fillStyle = '#5d7d4a';
    ctx.beginPath();
    ctx.ellipse(6, 50, 11, 7, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // The ember core in its chest.
  const pulse = 11 + Math.sin(time * 4) * 2;
  const glow = ctx.createRadialGradient(0, -4, 1, 0, -4, 44);
  glow.addColorStop(0, 'rgba(255,170,80,0.85)');
  glow.addColorStop(1, 'rgba(255,170,80,0)');
  circle(ctx, 0, -4, 44, glow);
  circle(ctx, 0, -4, pulse, '#ffb35c');
  circle(ctx, 0, -4, pulse * 0.5, '#ffe2ae');
  ctx.restore();
}

// A village house: cream walls, coloured roof, glowing windows, a sign.
export function drawHouse(ctx, house) {
  const { x, y, w, h, roof, label } = house;
  shadow(ctx, x, y + h / 2 + 8, w * 0.55, 14);
  ctx.fillStyle = '#f2e4c8';
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.strokeStyle = 'rgba(110,79,51,0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  // Roof with ridge shading.
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 16, y - h / 2 + 6);
  ctx.lineTo(x, y - h / 2 - 52);
  ctx.lineTo(x + w / 2 + 16, y - h / 2 + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.moveTo(x, y - h / 2 - 52);
  ctx.lineTo(x + w / 2 + 16, y - h / 2 + 6);
  ctx.lineTo(x, y - h / 2 + 6);
  ctx.closePath();
  ctx.fill();
  // Door, windows, chimney smoke.
  ctx.fillStyle = '#6e4f33';
  ctx.fillRect(x - 13, y + h / 2 - 44, 26, 44);
  circle(ctx, x + 7, y + h / 2 - 22, 2.5, '#e8b64c');
  for (const wx of [x - w / 2 + 18, x + w / 2 - 42]) {
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(wx, y - 12, 24, 24);
    ctx.strokeStyle = '#6e4f33';
    ctx.lineWidth = 3;
    ctx.strokeRect(wx, y - 12, 24, 24);
    ctx.beginPath();
    ctx.moveTo(wx + 12, y - 12);
    ctx.lineTo(wx + 12, y + 12);
    ctx.stroke();
  }
  ctx.fillStyle = '#9a8a7a';
  ctx.fillRect(x + w / 4, y - h / 2 - 44, 16, 30);
  // Hanging sign with the shop name.
  ctx.fillStyle = '#5e3f24';
  const signW = label.length * 7 + 16;
  ctx.fillRect(x - signW / 2, y - h / 2 + 12, signW, 20);
  ctx.fillStyle = '#f6ecd8';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x, y - h / 2 + 26);
}

// Landmark painters, one per kind in worldData.LANDMARKS.
export function drawLandmark(ctx, place, time, state) {
  const { x, y, kind } = place;
  if (kind === 'windmill') {
    shadow(ctx, x, y + 66, 46, 12);
    ctx.fillStyle = '#e8dcc2';
    ctx.beginPath();
    ctx.moveTo(x - 34, y + 66);
    ctx.lineTo(x - 20, y - 58);
    ctx.lineTo(x + 20, y - 58);
    ctx.lineTo(x + 34, y + 66);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b8543e';
    ctx.beginPath();
    ctx.moveTo(x - 28, y - 56);
    ctx.lineTo(x, y - 92);
    ctx.lineTo(x + 28, y - 56);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6e4f33';
    ctx.fillRect(x - 11, y + 26, 22, 40);
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(x - 9, y - 34, 18, 18);
    ctx.save();
    ctx.translate(x, y - 62);
    ctx.rotate(time * 0.45);
    ctx.fillStyle = '#f6ecd8';
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillRect(6, -9, 74, 18);
      ctx.strokeStyle = '#a67c52';
      ctx.lineWidth = 2;
      ctx.strokeRect(6, -9, 74, 18);
    }
    ctx.restore();
    circle(ctx, x, y - 62, 8, '#6e4f33');
  } else if (kind === 'lighthouse') {
    shadow(ctx, x, y + 78, 40, 11);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#f2e4c8' : '#b8543e';
      const wBottom = 44 - i * 4;
      const wTop = 40 - i * 4;
      ctx.beginPath();
      ctx.moveTo(x - wBottom / 2, y + 78 - i * 30);
      ctx.lineTo(x - wTop / 2, y + 48 - i * 30);
      ctx.lineTo(x + wTop / 2, y + 48 - i * 30);
      ctx.lineTo(x + wBottom / 2, y + 78 - i * 30);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#3a2c1c';
    ctx.fillRect(x - 16, y - 88, 32, 22);
    const beam = ctx.createRadialGradient(x, y - 77, 2, x, y - 77, 90);
    beam.addColorStop(0, 'rgba(255,220,140,0.75)');
    beam.addColorStop(1, 'rgba(255,220,140,0)');
    circle(ctx, x, y - 77, 90, beam);
    circle(ctx, x, y - 77, 9, '#ffe2ae');
    ctx.fillStyle = '#3a2c1c';
    ctx.beginPath();
    ctx.moveTo(x - 20, y - 88);
    ctx.lineTo(x, y - 108);
    ctx.lineTo(x + 20, y - 88);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'beacon') {
    shadow(ctx, x, y + 74, 52, 13);
    ctx.fillStyle = '#9aa0a8';
    ctx.beginPath();
    ctx.moveTo(x - 40, y + 74);
    ctx.lineTo(x - 24, y - 66);
    ctx.lineTo(x + 24, y - 66);
    ctx.lineTo(x + 40, y + 74);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(70,80,90,0.6)';
    ctx.lineWidth = 3;
    for (const ly of [-30, 6, 42]) {
      ctx.beginPath();
      ctx.moveTo(x - 32, y + ly);
      ctx.lineTo(x + 32, y + ly);
      ctx.stroke();
    }
    ctx.fillStyle = '#6e4f33';
    ctx.fillRect(x - 12, y + 34, 24, 40);
    // The brazier: cold stone, or a dawn flame once lit.
    ctx.fillStyle = '#4c5344';
    ctx.beginPath();
    ctx.ellipse(x, y - 72, 30, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    if (state.beaconLit) {
      const flicker = Math.sin(time * 9) * 5;
      const glow = ctx.createRadialGradient(x, y - 96, 2, x, y - 96, 120);
      glow.addColorStop(0, 'rgba(255,180,90,0.8)');
      glow.addColorStop(1, 'rgba(255,180,90,0)');
      circle(ctx, x, y - 96, 120, glow);
      ctx.fillStyle = '#ff9a3e';
      ctx.beginPath();
      ctx.moveTo(x - 20, y - 74);
      ctx.quadraticCurveTo(x - 6, y - 118 - flicker, x, y - 138 - flicker);
      ctx.quadraticCurveTo(x + 8, y - 116 + flicker, x + 20, y - 74);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd98a';
      ctx.beginPath();
      ctx.moveTo(x - 10, y - 74);
      ctx.quadraticCurveTo(x, y - 108 - flicker, x + 10, y - 74);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = '#5e3f24';
      ctx.fillRect(x - 16, y - 80, 32, 8);
    }
  } else if (kind === 'ruinGate' || kind === 'arena') {
    if (kind === 'ruinGate') {
      for (const side of [-1, 1]) {
        const px = x + side * 86;
        shadow(ctx, px, y + 52, 34, 10);
        ctx.fillStyle = '#b9bfa4';
        ctx.fillRect(px - 26, y - 96, 52, 148);
        ctx.fillStyle = '#9aa07e';
        ctx.fillRect(px - 32, y - 108, 64, 18);
        ctx.fillRect(px - 32, y + 38, 64, 16);
        ctx.fillStyle = '#5d7d4a';
        ctx.beginPath();
        ctx.ellipse(px + side * 12, y - 60, 18, 26, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#aab08c';
      ctx.fillRect(x - 112, y - 128, 224, 26);
      ctx.fillStyle = '#b8543e';
      ctx.font = 'bold 17px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('A U R E L', x, y - 110);
    }
  } else if (kind === 'shrine') {
    shadow(ctx, x, y + 40, 60, 13);
    ctx.fillStyle = '#cfe0ee';
    ctx.beginPath();
    ctx.ellipse(x, y + 26, 74, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const [ox, hgt, tilt] of [[-46, 92, -0.24], [0, 138, 0], [48, 104, 0.22], [-22, 66, -0.12], [26, 58, 0.14]]) {
      ctx.save();
      ctx.translate(x + ox, y + 26);
      ctx.rotate(tilt);
      const grad = ctx.createLinearGradient(0, -hgt, 0, 0);
      grad.addColorStop(0, '#bfe6ff');
      grad.addColorStop(1, '#5f9fd0');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-15, 0);
      ctx.lineTo(0, -hgt);
      ctx.lineTo(15, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.moveTo(-15, 0);
      ctx.lineTo(0, -hgt);
      ctx.lineTo(-2, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    if (!state.crystalTaken) {
      const hover = Math.sin(time * 2.4) * 6;
      const glow = ctx.createRadialGradient(x, y - 66 + hover, 2, x, y - 66 + hover, 56);
      glow.addColorStop(0, 'rgba(160,220,255,0.8)');
      glow.addColorStop(1, 'rgba(160,220,255,0)');
      circle(ctx, x, y - 66 + hover, 56, glow);
      ctx.fillStyle = '#d8f2ff';
      ctx.beginPath();
      ctx.moveTo(x, y - 92 + hover);
      ctx.lineTo(x + 15, y - 62 + hover);
      ctx.lineTo(x, y - 40 + hover);
      ctx.lineTo(x - 15, y - 62 + hover);
      ctx.closePath();
      ctx.fill();
    }
  } else if (kind === 'herbGrove') {
    const glow = ctx.createRadialGradient(x, y, 4, x, y, 90);
    glow.addColorStop(0, 'rgba(190,255,210,0.4)');
    glow.addColorStop(1, 'rgba(190,255,210,0)');
    circle(ctx, x, y, 90, glow);
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2;
      const hx = x + Math.cos(angle) * (26 + (i % 3) * 18);
      const hy = y + Math.sin(angle) * (18 + (i % 3) * 13);
      ctx.strokeStyle = '#4a7d4f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(hx, hy + 12);
      ctx.lineTo(hx, hy - 8);
      ctx.stroke();
      circle(ctx, hx, hy - 12, 6, '#e8f6ff');
      circle(ctx, hx, hy - 12, 2.6, '#9fd8ff');
    }
  } else if (kind === 'oasis') {
    blobEllipse(ctx, x, y + 16, 120, 52, '#e3cd9a');
    blobEllipse(ctx, x, y + 12, 96, 40, '#4f93b8');
    blobEllipse(ctx, x - 14, y + 8, 58, 24, '#63a9cc');
    for (const [ox, oy] of [[-118, -6], [112, 2], [-70, 44], [84, 48]]) drawPalm(ctx, x + ox, y + oy, 1.1);
  } else if (kind === 'dock') {
    ctx.fillStyle = '#8a6544';
    ctx.fillRect(x - 110, y - 16, 150, 34);
    ctx.fillStyle = '#a67c52';
    for (let i = 0; i < 7; i++) ctx.fillRect(x - 104 + i * 21, y - 14, 17, 30);
    ctx.fillStyle = '#6e4f33';
    for (const px of [x - 100, x - 40, x + 24]) ctx.fillRect(px, y + 14, 9, 22);
    ctx.fillStyle = '#b8543e';
    ctx.fillRect(x + 44, y - 34, 30, 24);
    ctx.fillStyle = '#3e7d8c';
    ctx.fillRect(x + 50, y - 52, 24, 20);
  } else if (kind === 'well') {
    shadow(ctx, x, y + 26, 38, 10);
    ctx.fillStyle = '#9aa0a8';
    ctx.beginPath();
    ctx.ellipse(x, y + 8, 36, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2e4a5e';
    ctx.beginPath();
    ctx.ellipse(x, y + 4, 27, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6e4f33';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x - 30, y + 8);
    ctx.lineTo(x - 30, y - 52);
    ctx.moveTo(x + 30, y + 8);
    ctx.lineTo(x + 30, y - 52);
    ctx.stroke();
    ctx.fillStyle = '#b8543e';
    ctx.beginPath();
    ctx.moveTo(x - 42, y - 50);
    ctx.lineTo(x, y - 76);
    ctx.lineTo(x + 42, y - 50);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5e3f24';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y - 52);
    ctx.lineTo(x, y - 22);
    ctx.stroke();
    ctx.fillStyle = '#8a6544';
    ctx.fillRect(x - 8, y - 22, 16, 13);
  } else if (kind === 'camp' || kind === 'caravan') {
    for (const [ox, oy, colour] of [[-52, 8, '#c96f4a'], [38, 20, '#3e7d8c'], [0, -34, '#e8b64c']]) {
      shadow(ctx, x + ox, y + oy + 30, 40, 10);
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.moveTo(x + ox - 44, y + oy + 30);
      ctx.lineTo(x + ox, y + oy - 46);
      ctx.lineTo(x + ox + 44, y + oy + 30);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.moveTo(x + ox, y + oy - 46);
      ctx.lineTo(x + ox + 44, y + oy + 30);
      ctx.lineTo(x + ox, y + oy + 30);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3a2c1c';
      ctx.beginPath();
      ctx.moveTo(x + ox - 11, y + oy + 30);
      ctx.lineTo(x + ox, y + oy + 2);
      ctx.lineTo(x + ox + 11, y + oy + 30);
      ctx.closePath();
      ctx.fill();
    }
    // Campfire between the tents.
    const flicker = Math.sin(time * 10) * 3;
    circle(ctx, x, y + 44, 26, 'rgba(255,170,80,0.35)');
    ctx.fillStyle = '#ff9a3e';
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 52);
    ctx.quadraticCurveTo(x, y + 22 - flicker, x + 10, y + 52);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.moveTo(x - 5, y + 52);
    ctx.quadraticCurveTo(x, y + 36 - flicker, x + 5, y + 52);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'inn') {
    drawHouse(ctx, { x, y, w: 190, h: 130, roof: '#8c3e2e', label: 'The Ember Inn' });
  }
}

function blobEllipse(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawPalm(ctx, x, y, scale) {
  shadow(ctx, x, y + 6, 20 * scale, 6 * scale);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#8a6544';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(8, -34, 20, -58);
  ctx.stroke();
  ctx.strokeStyle = '#3f8c4f';
  ctx.lineWidth = 6;
  for (let i = 0; i < 7; i++) {
    const angle = Math.PI * (0.08 + i * 0.15);
    ctx.beginPath();
    ctx.moveTo(20, -58);
    ctx.quadraticCurveTo(
      20 + Math.cos(angle) * 34, -58 - Math.sin(angle) * 30,
      20 + Math.cos(angle) * 52, -58 - Math.sin(angle) * 30 + 20,
    );
    ctx.stroke();
  }
  circle(ctx, 16, -54, 5, '#6e4f33');
  circle(ctx, 25, -52, 5, '#6e4f33');
  ctx.restore();
}

// Scattered decor: pines, round trees, cacti, pillars, rocks, flowers.
export function drawDecor(ctx, item, time) {
  const { kind, x, y, scale, variant } = item;
  if (kind === 'pine' || kind === 'snowPine') {
    shadow(ctx, x, y + 8, 22 * scale, 7 * scale);
    ctx.fillStyle = '#5e3f24';
    ctx.fillRect(x - 4 * scale, y - 14 * scale, 8 * scale, 18 * scale);
    const greens = kind === 'snowPine' ? ['#3a6b5e', '#47826f', '#57937d'] : ['#2c5a38', '#35704a', '#42865a'];
    for (let tier = 0; tier < 3; tier++) {
      const w = (40 - tier * 10) * scale;
      const baseY = y - (10 + tier * 26) * scale;
      ctx.fillStyle = greens[tier];
      ctx.beginPath();
      ctx.moveTo(x - w, baseY);
      ctx.lineTo(x, baseY - 42 * scale);
      ctx.lineTo(x + w, baseY);
      ctx.closePath();
      ctx.fill();
      if (kind === 'snowPine') {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.moveTo(x - w * 0.42, baseY - 24 * scale);
        ctx.lineTo(x, baseY - 42 * scale);
        ctx.lineTo(x + w * 0.42, baseY - 24 * scale);
        ctx.quadraticCurveTo(x, baseY - 16 * scale, x - w * 0.42, baseY - 24 * scale);
        ctx.fill();
      }
    }
  } else if (kind === 'roundTree') {
    shadow(ctx, x, y + 10, 26 * scale, 8 * scale);
    ctx.strokeStyle = '#6e4f33';
    ctx.lineWidth = 9 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y + 6);
    ctx.lineTo(x, y - 30 * scale);
    ctx.stroke();
    const canopies = [['#4a8c3f', '#5da34e', '#74ba62'], ['#7d9b3e', '#93b04e', '#a9c464'], ['#c97a3e', '#dd8f4a', '#eda65e'], ['#b8546e', '#cc6e86', '#e08aa0']];
    const palette = canopies[variant % canopies.length];
    circle(ctx, x - 20 * scale, y - 44 * scale, 24 * scale, palette[0]);
    circle(ctx, x + 20 * scale, y - 44 * scale, 24 * scale, palette[0]);
    circle(ctx, x, y - 62 * scale, 30 * scale, palette[1]);
    circle(ctx, x - 10 * scale, y - 72 * scale, 17 * scale, palette[2]);
    circle(ctx, x + 14 * scale, y - 58 * scale, 5 * scale, '#e85d4a');
    circle(ctx, x - 22 * scale, y - 50 * scale, 5 * scale, '#e85d4a');
  } else if (kind === 'cactus') {
    shadow(ctx, x, y + 8, 18 * scale, 6 * scale);
    ctx.fillStyle = '#3f8c5a';
    ctx.beginPath();
    ctx.ellipse(x, y - 30 * scale, 13 * scale, 36 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x - 20 * scale, y - 34 * scale, 8 * scale, 18 * scale, 0.3, 0, Math.PI * 2);
    ctx.ellipse(x + 20 * scale, y - 44 * scale, 8 * scale, 20 * scale, -0.3, 0, Math.PI * 2);
    ctx.fill();
    circle(ctx, x, y - 68 * scale, 6 * scale, '#e85d8a');
  } else if (kind === 'palm') {
    drawPalm(ctx, x, y, scale);
  } else if (kind === 'ruinPillar') {
    const hgt = (46 + variant * 22) * scale;
    shadow(ctx, x, y + 8, 20 * scale, 6 * scale);
    ctx.fillStyle = '#b9bfa4';
    ctx.fillRect(x - 13 * scale, y - hgt, 26 * scale, hgt);
    ctx.fillStyle = '#9aa07e';
    ctx.fillRect(x - 17 * scale, y - hgt - 8 * scale, 34 * scale, 10 * scale);
    ctx.fillRect(x - 17 * scale, y - 6 * scale, 34 * scale, 9 * scale);
    ctx.fillStyle = '#5d7d4a';
    ctx.beginPath();
    ctx.ellipse(x + 8 * scale, y - hgt * 0.55, 9 * scale, 16 * scale, 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'rock') {
    shadow(ctx, x, y + 6, 20 * scale, 6 * scale);
    ctx.fillStyle = '#8d9484';
    ctx.beginPath();
    ctx.moveTo(x - 22 * scale, y + 4);
    ctx.lineTo(x - 10 * scale, y - 20 * scale);
    ctx.lineTo(x + 8 * scale, y - 26 * scale);
    ctx.lineTo(x + 22 * scale, y + 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a8b09a';
    ctx.beginPath();
    ctx.moveTo(x - 10 * scale, y - 20 * scale);
    ctx.lineTo(x + 8 * scale, y - 26 * scale);
    ctx.lineTo(x + 4 * scale, y + 4);
    ctx.lineTo(x - 12 * scale, y + 4);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'crystal') {
    const hgt = 34 * scale;
    ctx.fillStyle = '#7fc4e8';
    ctx.beginPath();
    ctx.moveTo(x - 9 * scale, y);
    ctx.lineTo(x, y - hgt);
    ctx.lineTo(x + 9 * scale, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.moveTo(x - 9 * scale, y);
    ctx.lineTo(x, y - hgt);
    ctx.lineTo(x - 1, y);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'grassTuft') {
    ctx.strokeStyle = variant % 2 ? '#5d9c4a' : '#74ba62';
    ctx.lineWidth = 2.6 * scale;
    ctx.lineCap = 'round';
    for (let blade = -2; blade <= 2; blade++) {
      ctx.beginPath();
      ctx.moveTo(x + blade * 4 * scale, y);
      ctx.quadraticCurveTo(
        x + blade * 6 * scale, y - 12 * scale,
        x + blade * 9 * scale + Math.sin(time * 2 + x * 0.01) * 2, y - 19 * scale,
      );
      ctx.stroke();
    }
  } else if (kind === 'flowers') {
    const colours = ['#e85d8a', '#ffd98a', '#ffffff', '#a98fe8'];
    for (let i = 0; i < 6; i++) {
      const fx = x + Math.sin(i * 2.4 + variant) * 18 * scale;
      const fy = y + Math.cos(i * 1.9 + variant) * 10 * scale;
      circle(ctx, fx, fy, 3.4 * scale, colours[(i + variant) % colours.length]);
      circle(ctx, fx, fy, 1.4 * scale, '#fff3c8');
    }
  }
}

// A lantern post, lit or dark; the quest's first job.
export function drawLanternPost(ctx, x, y, lit, time) {
  shadow(ctx, x, y + 4, 13, 5);
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 54);
  ctx.stroke();
  if (lit) {
    const flicker = 1 + Math.sin(time * 7 + x) * 0.08;
    const glow = ctx.createRadialGradient(x, y - 62, 2, x, y - 62, 62 * flicker);
    glow.addColorStop(0, 'rgba(255,190,90,0.65)');
    glow.addColorStop(1, 'rgba(255,190,90,0)');
    circle(ctx, x, y - 62, 62 * flicker, glow);
  }
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(x - 9, y - 74, 18, 22);
  ctx.fillStyle = lit ? '#ffd98a' : '#5a6b7d';
  ctx.fillRect(x - 6, y - 71, 12, 16);
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 74);
  ctx.lineTo(x, y - 86);
  ctx.lineTo(x + 12, y - 74);
  ctx.closePath();
  ctx.fill();
}

// A floating ember shard collectible.
export function drawEmberShard(ctx, x, y, time) {
  const hover = Math.sin(time * 2.6 + x * 0.01) * 5;
  const glow = ctx.createRadialGradient(x, y + hover, 1, x, y + hover, 34);
  glow.addColorStop(0, 'rgba(255,160,70,0.7)');
  glow.addColorStop(1, 'rgba(255,160,70,0)');
  circle(ctx, x, y + hover, 34, glow);
  ctx.fillStyle = '#ff9a3e';
  ctx.beginPath();
  ctx.moveTo(x, y - 16 + hover);
  ctx.lineTo(x + 9, y + hover);
  ctx.lineTo(x, y + 16 + hover);
  ctx.lineTo(x - 9, y + hover);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe2ae';
  ctx.beginPath();
  ctx.moveTo(x, y - 9 + hover);
  ctx.lineTo(x + 5, y + hover);
  ctx.lineTo(x, y + 9 + hover);
  ctx.lineTo(x - 5, y + hover);
  ctx.closePath();
  ctx.fill();
}

// A treasure chest, closed or sprung open.
export function drawChest(ctx, x, y, opened) {
  shadow(ctx, x, y + 16, 26, 8);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(x - 24, y - 6, 48, 24);
  ctx.fillStyle = opened ? '#5e3f24' : '#96683e';
  if (opened) {
    ctx.save();
    ctx.translate(x - 24, y - 6);
    ctx.rotate(-0.9);
    ctx.fillRect(0, -16, 48, 16);
    ctx.restore();
    circle(ctx, x, y - 8, 20, 'rgba(255,210,110,0.5)');
  } else {
    ctx.beginPath();
    ctx.ellipse(x, y - 6, 24, 15, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(x - 4, y - 12, 8, 14);
  circle(ctx, x, y - 4, 3, '#6e4f33');
}
