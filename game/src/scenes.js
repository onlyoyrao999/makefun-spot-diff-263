// scenes.js — the three painted pictures. Each scene draws itself twice:
// variant 0 is the original, variant 1 is the twin with nine quiet changes.
// Every change is listed in `differences` with the spot a player must click.

export const PANEL_W = 560;
export const PANEL_H = 420;

// ---- small painting helpers -------------------------------------------------
function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill();
}
function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function rrect(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}
function poly(ctx, points, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath(); ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}
function cloud(ctx, x, y, s, fill = 'rgba(255,255,255,.92)') {
  ellipse(ctx, x, y, 34 * s, 15 * s, fill);
  ellipse(ctx, x - 24 * s, y + 5 * s, 24 * s, 12 * s, fill);
  ellipse(ctx, x + 26 * s, y + 5 * s, 26 * s, 12 * s, fill);
  ellipse(ctx, x + 2 * s, y - 9 * s, 22 * s, 14 * s, fill);
}
function bird(ctx, x, y, s, color = '#3d4a57') {
  ctx.strokeStyle = color; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 11 * s, y); ctx.quadraticCurveTo(x - 4 * s, y - 7 * s, x, y);
  ctx.quadraticCurveTo(x + 4 * s, y - 7 * s, x + 11 * s, y);
  ctx.stroke();
}
function flower(ctx, x, y, petal, center = '#f7c948', s = 1) {
  line(ctx, x, y + 16 * s, x, y + 2 * s, '#3f7d3a', 2.4 * s);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    circle(ctx, x + Math.cos(a) * 6 * s, y + Math.sin(a) * 6 * s, 5 * s, petal);
  }
  circle(ctx, x, y, 4 * s, center);
}
function tulip(ctx, x, y, color, s = 1) {
  line(ctx, x, y + 20 * s, x, y + 4 * s, '#3f7d3a', 2.6 * s);
  ellipse(ctx, x - 6 * s, y + 14 * s, 7 * s, 3 * s, '#4c9450', -0.6);
  poly(ctx, [[x - 7 * s, y - 8 * s], [x - 2 * s, y - 1 * s], [x + 2 * s, y - 8 * s],
             [x + 7 * s, y - 1 * s], [x + 6 * s, y + 7 * s], [x - 6 * s, y + 7 * s]], color);
}
function cat(ctx, x, y, body, stripe) {
  // Sitting cat, seen from the side-front: haunch, chest, head, tail curl.
  ellipse(ctx, x, y, 17, 15, body);
  ellipse(ctx, x + 4, y - 16, 12, 16, body);
  circle(ctx, x + 6, y - 36, 12, body);
  poly(ctx, [[x - 4, y - 44], [x - 2, y - 56], [x + 5, y - 46]], body);
  poly(ctx, [[x + 9, y - 46], [x + 16, y - 56], [x + 18, y - 43]], body);
  ctx.strokeStyle = body; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 14, y + 8);
  ctx.quadraticCurveTo(x - 30, y + 4, x - 27, y - 14); ctx.stroke();
  ctx.strokeStyle = stripe; ctx.lineWidth = 3;
  for (const dy of [-22, -14]) {
    ctx.beginPath(); ctx.moveTo(x - 4, y + dy); ctx.lineTo(x + 12, y + dy - 2); ctx.stroke();
  }
  circle(ctx, x + 2, y - 37, 1.8, '#26221c');
  circle(ctx, x + 11, y - 37, 1.8, '#26221c');
  poly(ctx, [[x + 5, y - 32], [x + 9, y - 32], [x + 7, y - 29]], '#c7512f');
  line(ctx, x - 2, y - 31, x - 12, y - 33, 'rgba(38,34,28,.55)', 1.2);
  line(ctx, x + 14, y - 31, x + 24, y - 33, 'rgba(38,34,28,.55)', 1.2);
  ellipse(ctx, x + 12, y + 13, 9, 4, body);
}

// ---- Scene 1: The Garden Cottage -------------------------------------------
function drawGarden(ctx, twin, t) {
  skyGradient(ctx, [[0, '#a8dcf2'], [0.55, '#d8f0e4'], [1, '#fdf3d0']]);
  // Sun — the twin's sun has lost its smile and turned tangerine.
  const sx = 74, sy = 66;
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(Math.sin(t * 0.4) * 0.05);
  ctx.strokeStyle = twin ? '#e07b39' : '#f2b234'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 36, Math.sin(a) * 36);
    ctx.lineTo(Math.cos(a) * 47, Math.sin(a) * 47);
    ctx.stroke();
  }
  ctx.restore();
  circle(ctx, sx, sy, 31, twin ? '#f08c3c' : '#ffd94d');
  circle(ctx, sx, sy, 31, 'rgba(255,255,255,0)');
  if (!twin) {
    circle(ctx, sx - 10, sy - 4, 3, '#8a5a12');
    circle(ctx, sx + 10, sy - 4, 3, '#8a5a12');
    ctx.strokeStyle = '#8a5a12'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(sx, sy + 3, 12, 0.25, Math.PI - 0.25); ctx.stroke();
    ellipse(ctx, sx - 18, sy + 6, 6, 4, 'rgba(240,140,90,.65)');
    ellipse(ctx, sx + 18, sy + 6, 6, 4, 'rgba(240,140,90,.65)');
  }
  cloud(ctx, 205 + Math.sin(t * 0.25) * 6, 58, 0.95);
  cloud(ctx, 452 + Math.cos(t * 0.2) * 5, 46, 0.8);
  cloud(ctx, 338, 92, 0.55, 'rgba(255,255,255,.75)');
  // Birds — one is missing from the twin.
  bird(ctx, 240, 100 + Math.sin(t * 2) * 2, 1);
  if (!twin) bird(ctx, 274, 84 + Math.cos(t * 2.2) * 2, 0.9);
  bird(ctx, 308, 104 + Math.sin(t * 1.8 + 1) * 2, 0.8);
  // Rolling hills and meadow.
  ellipse(ctx, 90, 392, 300, 130, '#9ed08a');
  ellipse(ctx, 500, 402, 320, 140, '#8cc47c');
  rect(ctx, 0, 336, PANEL_W, 84, '#79b968');
  ellipse(ctx, 280, 352, 330, 42, '#84c171');
  // Winding path to the door.
  poly(ctx, [[392, 318], [424, 318], [452, 420], [368, 420]], '#ecd9ae');
  for (const [px, py, pr] of [[404, 336, 9], [412, 362, 12], [404, 392, 14]]) {
    ellipse(ctx, px, py, pr, pr * 0.45, '#dcc491');
  }
  // Apple tree — the twin is one apple short.
  poly(ctx, [[104, 330], [116, 330], [113, 252], [107, 252]], '#7a4b2a');
  line(ctx, 110, 268, 78, 226, '#7a4b2a', 9);
  line(ctx, 111, 262, 146, 220, '#7a4b2a', 8);
  for (const [x, y, r, c] of [[110, 190, 56, '#4c9450'], [70, 216, 38, '#57a35a'],
      [152, 214, 40, '#57a35a'], [110, 152, 42, '#5fae62'], [82, 172, 34, '#6cba6d'],
      [140, 170, 34, '#6cba6d']]) circle(ctx, x, y, r, c);
  const apples = [[82, 196], [118, 158], [150, 206], [98, 228], [134, 182], [66, 222]];
  apples.forEach(([x, y], i) => {
    if (twin && i === 4) return; // the missing apple at (134,182)
    circle(ctx, x, y, 7.5, '#d63b2f');
    circle(ctx, x - 2.5, y - 2.5, 2.4, 'rgba(255,255,255,.75)');
    line(ctx, x, y - 7, x + 2, y - 12, '#5d3a1e', 2);
  });
  // Cottage.
  rect(ctx, 296, 196, 168, 124, '#fdf6e3');
  rect(ctx, 296, 196, 168, 10, '#f3e3bd');
  poly(ctx, [[282, 200], [380, 128], [478, 200]], '#b5502f');
  poly(ctx, [[282, 200], [380, 128], [478, 200], [462, 200], [380, 142], [298, 200]], '#c9603c');
  for (let i = 0; i < 6; i++) line(ctx, 308 + i * 26, 188 - Math.abs(i - 2.5) * 4, 322 + i * 26, 196 - Math.abs(i - 2.5) * 4, 'rgba(120,45,20,.35)', 3);
  // Chimney and smoke — the twin puffs only twice.
  rect(ctx, 424, 118, 26, 48, '#a9603f');
  rect(ctx, 420, 110, 34, 10, '#8a4b2e');
  const puffs = twin ? [[440, 92, 11], [452, 70, 14]] : [[440, 94, 10], [450, 74, 13], [464, 50, 16]];
  for (const [x, y, r] of puffs) {
    circle(ctx, x + Math.sin(t + y) * 2, y, r, 'rgba(255,255,255,.88)');
    circle(ctx, x - r * 0.5, y + 3, r * 0.65, 'rgba(255,255,255,.75)');
  }
  // Window with curtains — blue in the original, pink in the twin.
  rrect(ctx, 314, 222, 52, 56, 6, '#8a5a33');
  rrect(ctx, 319, 227, 42, 46, 4, '#bfe6f2');
  const curtain = twin ? '#e77fa2' : '#4a7fb5';
  poly(ctx, [[319, 227], [336, 227], [331, 273], [319, 273]], curtain);
  poly(ctx, [[361, 227], [344, 227], [349, 273], [361, 273]], curtain);
  line(ctx, 340, 227, 340, 273, '#8a5a33', 3);
  rect(ctx, 310, 278, 60, 10, '#a9603f');
  flower(ctx, 322, 272, '#e2543e', '#f7c948', 0.8);
  flower(ctx, 340, 270, '#f2f0e6', '#e0a526', 0.8);
  flower(ctx, 358, 272, '#9b6dd6', '#f7c948', 0.8);
  // Round attic window.
  circle(ctx, 380, 182, 15, '#8a5a33');
  circle(ctx, 380, 182, 11.5, '#ffe9a8');
  line(ctx, 380, 171, 380, 193, '#8a5a33', 2.5);
  line(ctx, 369, 182, 391, 182, '#8a5a33', 2.5);
  // Door — the twin has no wreath.
  rrect(ctx, 392, 238, 44, 82, 18, '#2e7d6b');
  rrect(ctx, 398, 246, 32, 66, 13, '#35907c');
  circle(ctx, 426, 282, 4, '#f7c948');
  if (!twin) {
    ctx.strokeStyle = '#3f7d3a'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(414, 262, 11, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(ctx, 414 + Math.cos(a) * 11, 262 + Math.sin(a) * 11, 3, i % 2 ? '#e2543e' : '#f7c948');
    }
  }
  // Picket fence and the cat — orange here, grey in the twin.
  for (let x = 8; x < PANEL_W; x += 34) {
    if (x > 372 && x < 448) continue; // gap for the path
    poly(ctx, [[x, 330], [x + 7, 318], [x + 14, 330], [x + 14, 356], [x, 356]], '#f7efdc');
  }
  rect(ctx, 0, 336, 380, 6, '#e8dcc0');
  rect(ctx, 448, 336, 112, 6, '#e8dcc0');
  cat(ctx, 508, 306, twin ? '#8d9299' : '#e88a3c', twin ? '#6b7076' : '#c96a24');
  // Flower beds — one tulip changes colour in the twin.
  const tulips = [[36, '#e2543e'], [70, '#f7c948'], [104, '#e77fa2'], [140, '#e2543e'],
                  [186, twin ? '#f7c948' : '#9b6dd6'], [224, '#e77fa2'], [258, '#e2543e'],
                  [486, '#9b6dd6'], [522, '#e2543e']];
  for (const [x, c] of tulips) tulip(ctx, x, 382, c, 1.15);
  flower(ctx, 52, 402, '#f2f0e6', '#e0a526', 0.9);
  flower(ctx, 206, 404, '#e77fa2', '#fff3da', 0.9);
  flower(ctx, 292, 398, '#f7c948', '#c7512f', 0.9);
  flower(ctx, 470, 404, '#f2f0e6', '#e0a526', 0.9);
  // Watering can — teal here, red in the twin.
  const can = twin ? '#c7512f' : '#2e8b8b';
  rrect(ctx, 52, 352, 34, 26, 5, can);
  poly(ctx, [[52, 358], [34, 344], [40, 338], [54, 348]], can);
  circle(ctx, 36, 340, 6, can);
  ctx.strokeStyle = can; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(92, 362, 11, -1.2, 1.2); ctx.stroke();
  ctx.beginPath(); ctx.arc(69, 352, 13, Math.PI, 0); ctx.stroke();
  // Bushes and grass tufts.
  for (const [x, y] of [[272, 322], [486, 352], [168, 338]]) {
    circle(ctx, x, y, 20, '#57a35a'); circle(ctx, x + 18, y + 4, 15, '#4c9450');
    circle(ctx, x - 16, y + 5, 14, '#6cba6d');
  }
  ctx.strokeStyle = '#5da354'; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = 14 + ((i * 83) % 532), y = 356 + ((i * 37) % 56);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y - 8);
    ctx.moveTo(x + 4, y); ctx.lineTo(x + 6, y - 9); ctx.stroke();
  }
}

// ---- Scene 2: Harbor Morning ------------------------------------------------
function drawHarbor(ctx, twin, t) {
  skyGradient(ctx, [[0, '#f7c98b'], [0.45, '#fbe3b8'], [0.72, '#cfe8ef'], [1, '#a8d4e2']]);
  // Low sun — a cloud drifts across it in the twin.
  circle(ctx, 472, 92, 34, '#ffb347');
  circle(ctx, 472, 92, 44, 'rgba(255,179,71,.25)');
  if (twin) cloud(ctx, 466, 88, 1.05, 'rgba(255,244,224,.96)');
  else cloud(ctx, 392, 58, 0.8, 'rgba(255,244,224,.9)');
  cloud(ctx, 150 + Math.sin(t * 0.2) * 6, 52, 0.9, 'rgba(255,246,230,.92)');
  cloud(ctx, 300, 40, 0.6, 'rgba(255,246,230,.8)');
  // Gulls — one fewer in the twin.
  bird(ctx, 168, 92 + Math.sin(t * 2) * 2, 1.05, '#54626e');
  if (!twin) bird(ctx, 208, 70 + Math.cos(t * 2.3) * 2, 0.95, '#54626e');
  bird(ctx, 252, 98 + Math.sin(t * 1.7 + 2) * 2, 0.85, '#54626e');
  bird(ctx, 120, 122 + Math.cos(t * 1.9) * 2, 0.8, '#54626e');
  // Distant headland.
  ellipse(ctx, 548, 268, 190, 62, '#7fae9b');
  ellipse(ctx, 30, 282, 150, 48, '#8fbaa6');
  // Sea.
  const sea = ctx.createLinearGradient(0, 252, 0, PANEL_H);
  sea.addColorStop(0, '#5fb3c9'); sea.addColorStop(1, '#2e7d9b');
  ctx.fillStyle = sea; ctx.fillRect(0, 252, PANEL_W, PANEL_H - 252);
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    const x = 16 + ((i * 97 + Math.sin(t * 1.4 + i) * 7) % 520);
    const y = 272 + ((i * 41) % 132);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 12, y - 5, x + 26, y); ctx.stroke();
  }
  ellipse(ctx, 472, 300, 46, 60, 'rgba(255,183,92,.28)');
  // Rocky point and lighthouse — one stripe turns teal in the twin,
  // and its lamp goes dark.
  poly(ctx, [[18, 300], [150, 300], [132, 252], [44, 252]], '#8a7a68');
  poly(ctx, [[44, 252], [132, 252], [118, 300], [58, 300]], '#9a8874');
  for (let i = 0; i < 5; i++) {
    const y = 252 - i * 30, w = 30 - i * 2.4;
    const stripe = i % 2 === 0 ? '#f4ead6' : (twin && i === 1 ? '#2e8b8b' : '#c7512f');
    poly(ctx, [[92 - w / 2, y], [92 + w / 2, y], [92 + (w - 2.4) / 2, y - 30], [92 - (w - 2.4) / 2, y - 30]], stripe);
  }
  rect(ctx, 74, 96, 36, 8, '#4a3b2c');
  rrect(ctx, 79, 104, 26, 22, 3, twin ? '#5d6a72' : '#ffd94d');
  if (!twin) {
    poly(ctx, [[105, 108], [196, 92], [196, 132], [105, 122]], 'rgba(255,217,77,.30)');
    circle(ctx, 92, 115, 7, '#fff3b0');
  }
  poly(ctx, [[72, 96], [92, 74], [112, 96]], '#4a3b2c');
  circle(ctx, 92, 72, 4, '#c7512f');
  rrect(ctx, 85, 228, 14, 24, 6, '#4a3b2c');
  circle(ctx, 92, 196, 5, '#33414d');
  circle(ctx, 92, 160, 5, '#33414d');
  // Sailboat — the twin's sail is blue and its flag is gone.
  const bob = Math.sin(t * 1.6) * 3;
  ctx.save(); ctx.translate(0, bob);
  line(ctx, 300, 128, 300, 262, '#6b4a2e', 4);
  poly(ctx, [[306, 140], [306, 248], [366, 248]], twin ? '#4a7fb5' : '#fdf6e3');
  if (!twin) poly(ctx, [[306, 196], [306, 222], [338, 222], [322, 196]], '#e2543e');
  poly(ctx, [[294, 152], [294, 248], [248, 248]], '#f3e3bd');
  if (!twin) poly(ctx, [[300, 128], [330, 136], [300, 146]], '#c7512f');
  poly(ctx, [[238, 262], [372, 262], [348, 292], [262, 292]], '#8a5a33');
  rect(ctx, 238, 256, 134, 9, '#a96f42');
  circle(ctx, 282, 276, 6, '#fdf6e3'); circle(ctx, 306, 276, 6, '#fdf6e3'); circle(ctx, 330, 276, 6, '#fdf6e3');
  ctx.restore();
  ellipse(ctx, 304, 300, 72, 7, 'rgba(255,255,255,.4)');
  // Small rowboat.
  poly(ctx, [[150, 330], [216, 330], [202, 348], [162, 348]], '#2e7d6b');
  rect(ctx, 150, 324, 66, 8, '#35907c');
  line(ctx, 196, 326, 224, 308, '#8a5a33', 4);
  // Jumping fish — absent in the twin.
  if (!twin) {
    const fx = 388, fy = 340 + Math.sin(t * 2.4) * 4;
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(-0.5);
    ellipse(ctx, 0, 0, 17, 8, '#e88a3c');
    poly(ctx, [[-14, 0], [-26, -9], [-26, 9]], '#c96a24');
    circle(ctx, 9, -2, 2.4, '#26221c');
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2;
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath(); ctx.arc(fx + dx, fy + 18, 6, Math.PI, 0); ctx.stroke();
    }
  }
  // Buoy — red in the original, green in the twin.
  const buoy = twin ? '#2e9b6b' : '#d63b2f';
  poly(ctx, [[118, 378], [142, 378], [136, 352], [124, 352]], buoy);
  rect(ctx, 121, 362, 18, 7, '#fdf6e3');
  circle(ctx, 130, 346, 5, buoy);
  ellipse(ctx, 130, 382, 22, 5, 'rgba(255,255,255,.45)');
  // Dock with crates — one crate fewer in the twin.
  rect(ctx, 420, 356, 140, 10, '#8a5a33');
  for (let x = 428; x < 556; x += 26) rect(ctx, x, 366, 9, 42, '#75502e');
  for (let x = 420; x < 556; x += 24) line(ctx, x, 356, x, 366, 'rgba(60,38,18,.4)', 2);
  const crate = (x, y, s) => {
    rrect(ctx, x, y, s, s, 3, '#c99a5e');
    line(ctx, x, y, x + s, y + s, '#a87c44', 3);
    line(ctx, x + s, y, x, y + s, '#a87c44', 3);
    ctx.strokeStyle = '#a87c44'; ctx.lineWidth = 3; ctx.strokeRect(x + 2, y + 2, s - 4, s - 4);
  };
  crate(486, 322, 34); crate(522, 322, 34);
  if (!twin) crate(504, 288, 34);
  // Barrels and a coiled rope on the dock.
  rrect(ctx, 438, 322, 26, 34, 7, '#7a4b2a');
  line(ctx, 438, 332, 464, 332, '#4a3b2c', 3);
  line(ctx, 438, 346, 464, 346, '#4a3b2c', 3);
  ctx.strokeStyle = '#d8c49c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(476, 348, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(476, 348, 4.5, 0, Math.PI * 2); ctx.stroke();
  // Shore houses behind the dock.
  for (const [x, wall, roof] of [[428, '#fdf6e3', '#b5502f'], [486, '#f7e3c2', '#2e7d6b']]) {
    rect(ctx, x, 262, 46, 42, wall);
    poly(ctx, [[x - 5, 264], [x + 23, 240], [x + 51, 264]], roof);
    rrect(ctx, x + 8, 274, 12, 14, 2, '#ffe9a8');
    rrect(ctx, x + 27, 274, 12, 30, 5, '#6b4a2e');
  }
}

// ---- Scene 3: The Night Market ----------------------------------------------
function drawMarket(ctx, twin, t) {
  skyGradient(ctx, [[0, '#1d2440'], [0.55, '#33355e'], [1, '#5a4470']]);
  // Stars (one is the difference, near the moon).
  for (let i = 0; i < 46; i++) {
    const x = (i * 113) % 548 + 6, y = (i * 67) % 168 + 8;
    const tw = 0.55 + 0.45 * Math.sin(t * 2 + i * 1.7);
    circle(ctx, x, y, i % 7 === 0 ? 2.2 : 1.4, `rgba(255,244,200,${tw})`);
  }
  // Moon — crescent here, full in the twin.
  circle(ctx, 484, 62, 42, 'rgba(255,240,190,.16)');
  circle(ctx, 484, 62, 29, '#f7e7b4');
  if (!twin) circle(ctx, 499, 52, 25, '#232a4a');
  else {
    circle(ctx, 474, 54, 5, '#e3cd8f'); circle(ctx, 494, 74, 4, '#e3cd8f');
    circle(ctx, 490, 50, 3, '#e3cd8f');
  }
  // Rooftops silhouette.
  poly(ctx, [[0, 210], [70, 168], [150, 210], [150, 260], [0, 260]], '#2a2c4e');
  poly(ctx, [[400, 214], [478, 172], [560, 214], [560, 262], [400, 262]], '#2a2c4e');
  for (const [x, y] of [[36, 216], [92, 228], [446, 222], [508, 232]]) {
    rrect(ctx, x, y, 15, 19, 2, '#ffd94d');
    line(ctx, x + 7.5, y, x + 7.5, y + 19, '#8a6a2a', 2);
  }
  // String lights — one bulb burns blue in the twin.
  const bulbs = [];
  for (const [x0, x1, sag] of [[-10, 290, 44], [270, 570, 40]]) {
    ctx.strokeStyle = 'rgba(20,18,36,.85)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x0, 66);
    ctx.quadraticCurveTo((x0 + x1) / 2, 66 + sag * 2, x1, 60); ctx.stroke();
    for (let i = 1; i < 8; i++) {
      const u = i / 8;
      const x = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * ((x0 + x1) / 2) + u * u * x1;
      const y = (1 - u) * (1 - u) * 66 + 2 * (1 - u) * u * (66 + sag * 2) + u * u * 60;
      bulbs.push([x, y]);
    }
  }
  const bulbColors = ['#ffd94d', '#ff9d6b', '#ffd94d', '#a8e6b0', '#ffd94d', '#ff9d6b', '#ffd94d'];
  bulbs.forEach(([x, y], i) => {
    const isDiff = i === 10; // the bulb near (408, 96)
    const color = isDiff && twin ? '#5db9e8' : bulbColors[i % bulbColors.length];
    line(ctx, x, y, x, y + 7, 'rgba(20,18,36,.85)', 2);
    circle(ctx, x, y + 13, 10, isDiff && twin ? 'rgba(93,185,232,.30)' : 'rgba(255,217,77,.25)');
    circle(ctx, x, y + 13, 5.5, color);
    circle(ctx, x - 1.8, y + 11, 1.8, 'rgba(255,255,255,.85)');
  });
  // Bunting flags — one flag changes colour in the twin.
  ctx.strokeStyle = 'rgba(20,18,36,.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(8, 118); ctx.quadraticCurveTo(140, 152, 272, 118); ctx.stroke();
  const flagColors = ['#e2543e', '#f7c948', '#2e9b8b', '#e77fa2', '#e2543e', '#f7c948', '#2e9b8b'];
  for (let i = 0; i < 7; i++) {
    const u = (i + 0.5) / 7;
    const x = (1 - u) * (1 - u) * 8 + 2 * (1 - u) * u * 140 + u * u * 272;
    const y = (1 - u) * (1 - u) * 118 + 2 * (1 - u) * u * 152 + u * u * 118;
    const color = i === 3 && twin ? '#5db9e8' : flagColors[i];
    poly(ctx, [[x - 11, y], [x + 11, y], [x, y + 24]], color);
  }
  // Ground.
  rect(ctx, 0, 348, PANEL_W, 72, '#3d3358');
  ellipse(ctx, 280, 356, 330, 26, '#463b63');
  ctx.fillStyle = 'rgba(255,220,150,.14)';
  for (let i = 0; i < 16; i++) ellipse(ctx, 24 + ((i * 71) % 512), 372 + ((i * 29) % 38), 17, 4.5, 'rgba(255,220,150,.13)');

  // Left stall — awning stripes turn teal in the twin.
  const stall = (x, stripeA, stripeB) => {
    rect(ctx, x + 6, 238, 8, 116, '#6b4a2e');
    rect(ctx, x + 146, 238, 8, 116, '#6b4a2e');
    for (let i = 0; i < 6; i++) {
      poly(ctx, [[x + i * 27, 206], [x + (i + 1) * 27, 206], [x + (i + 1) * 27 - 6, 240], [x + i * 27 - 6, 240]],
           i % 2 ? stripeB : stripeA);
    }
    for (let i = 0; i < 6; i++) circle(ctx, x + i * 27 + 8, 242, 8, i % 2 ? stripeB : stripeA);
    rect(ctx, x, 316, 160, 12, '#8a5a33');
    rect(ctx, x + 4, 328, 152, 26, '#75502e');
  };
  stall(28, twin ? '#2e9b8b' : '#c7512f', '#fdf6e3');
  stall(372, '#7a4b8f', '#fdf6e3');
  // Left stall goods: bread and cheese.
  for (let i = 0; i < 4; i++) ellipse(ctx, 58 + i * 34, 306, 15, 9, '#e0a95e');
  for (let i = 0; i < 4; i++) line(ctx, 50 + i * 34, 301, 62 + i * 34, 306, '#b97f3a', 2.4);
  poly(ctx, [[132, 316], [168, 316], [168, 292]], '#f7c948');
  circle(ctx, 154, 306, 4, '#e0a526'); circle(ctx, 162, 311, 3, '#e0a526');
  // Right stall goods: potion bottles.
  const bottleColors = ['#5db9e8', '#a8e6b0', '#e77fa2', '#ffd94d'];
  bottleColors.forEach((c, i) => {
    const x = 402 + i * 34;
    rrect(ctx, x, 288, 18, 28, 6, c);
    rect(ctx, x + 6, 278, 6, 12, c);
    rect(ctx, x + 5, 274, 8, 6, '#c99a5e');
    circle(ctx, x + 6, 298, 2.6, 'rgba(255,255,255,.8)');
  });
  // Centre stall with the sign — a star here, a moon in the twin.
  rect(ctx, 216, 258, 8, 96, '#6b4a2e');
  rect(ctx, 336, 258, 8, 96, '#6b4a2e');
  poly(ctx, [[204, 262], [280, 216], [356, 262]], '#2e7d6b');
  poly(ctx, [[204, 262], [280, 216], [356, 262], [342, 262], [280, 228], [218, 262]], '#35907c');
  rect(ctx, 210, 322, 140, 11, '#8a5a33');
  rect(ctx, 214, 333, 132, 22, '#75502e');
  rrect(ctx, 248, 238, 64, 40, 8, '#4a3b2c');
  ctx.strokeStyle = '#c99a5e'; ctx.lineWidth = 2.5; ctx.strokeRect(252, 242, 56, 32);
  if (!twin) {
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 ? 6.5 : 14;
      const x = 280 + Math.cos(a) * r, y = 258 + Math.sin(a) * r;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill();
  } else {
    circle(ctx, 280, 258, 13, '#ffd94d');
    circle(ctx, 287, 253, 11, '#4a3b2c');
  }
  // Jars on the centre counter — one fewer in the twin.
  const jarColors = ['#e2543e', '#f7c948', '#a8e6b0', '#e77fa2'];
  jarColors.forEach((c, i) => {
    if (twin && i === 2) return; // missing jar near (296, 304)
    const x = 232 + i * 32;
    rrect(ctx, x, 296, 22, 26, 6, 'rgba(220,238,245,.85)');
    rrect(ctx, x + 3, 304, 16, 15, 4, c);
    rect(ctx, x + 2, 291, 18, 7, '#8a5a33');
  });
  // Hanging lanterns — the right one turns purple in the twin.
  const lantern = (x, y, color) => {
    const sway = Math.sin(t * 1.8 + x) * 3;
    line(ctx, x, y - 34, x + sway, y - 12, 'rgba(20,18,36,.85)', 2.2);
    ellipse(ctx, x + sway, y + 8, 17, 21, color);
    ellipse(ctx, x + sway, y + 8, 26, 28, 'rgba(255,190,90,.16)');
    ctx.strokeStyle = 'rgba(90,40,20,.45)'; ctx.lineWidth = 1.8;
    for (const dx of [-10, 0, 10]) {
      ctx.beginPath(); ctx.ellipse(x + sway, y + 8, Math.abs(dx) + 4, 20, 0, 0, Math.PI * 2); ctx.stroke();
    }
    rect(ctx, x + sway - 7, y - 15, 14, 5, '#4a3b2c');
    line(ctx, x + sway, y + 29, x + sway, y + 40, '#e0a526', 3);
  };
  lantern(108, 268, '#e2543e');
  lantern(452, 268, twin ? '#9b6dd6' : '#e2543e');
  // Pumpkins — one fewer in the twin.
  const pumpkin = (x, y, s) => {
    ellipse(ctx, x, y, 19 * s, 15 * s, '#e07b39');
    ellipse(ctx, x, y, 10 * s, 15 * s, '#ec8c4a');
    rect(ctx, x - 2.5 * s, y - 20 * s, 5 * s, 8 * s, '#3f7d3a');
  };
  pumpkin(56, 386, 1);
  pumpkin(102, 392, 0.85);
  if (!twin) pumpkin(142, 384, 0.7);
  // Cat on a crate, scarf red here and blue in the twin.
  rrect(ctx, 458, 352, 52, 40, 4, '#8a5a33');
  line(ctx, 458, 352, 510, 392, '#75502e', 3);
  line(ctx, 510, 352, 458, 392, '#75502e', 3);
  cat(ctx, 482, 338, '#33303e', '#23202c');
  ctx.strokeStyle = twin ? '#4a7fb5' : '#c7512f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(478, 312); ctx.quadraticCurveTo(490, 318, 500, 312); ctx.stroke();
  line(ctx, 498, 314, 504, 330, twin ? '#4a7fb5' : '#c7512f', 6);
}

export const SCENES = [
  {
    id: 'garden',
    name: 'The Garden Cottage',
    tagline: 'A sunny morning, a cat on the fence, and nine small changes.',
    draw: drawGarden,
    differences: [
      { x: 74, y: 66, r: 40, label: 'the sun lost its smile' },
      { x: 274, y: 84, r: 27, label: 'a bird flew away' },
      { x: 456, y: 62, r: 32, label: 'one smoke puff fewer' },
      { x: 134, y: 182, r: 25, label: 'an apple is missing' },
      { x: 340, y: 250, r: 32, label: 'the curtains changed colour' },
      { x: 414, y: 262, r: 27, label: 'the door wreath is gone' },
      { x: 508, y: 292, r: 34, label: 'the cat turned grey' },
      { x: 186, y: 382, r: 26, label: 'a tulip changed colour' },
      { x: 64, y: 360, r: 30, label: 'the watering can turned red' },
    ],
  },
  {
    id: 'harbor',
    name: 'Harbor Morning',
    tagline: 'Gulls, a sailboat and a lighthouse that blinks differently.',
    draw: drawHarbor,
    differences: [
      { x: 472, y: 92, r: 40, label: 'a cloud covers the sun' },
      { x: 208, y: 70, r: 27, label: 'a gull is missing' },
      { x: 92, y: 115, r: 26, label: 'the lighthouse lamp went dark' },
      { x: 92, y: 207, r: 27, label: 'a lighthouse stripe turned teal' },
      { x: 315, y: 137, r: 25, label: 'the boat flag is gone' },
      { x: 330, y: 212, r: 38, label: 'the sail changed colour' },
      { x: 388, y: 340, r: 32, label: 'the jumping fish vanished' },
      { x: 130, y: 364, r: 28, label: 'the buoy turned green' },
      { x: 521, y: 305, r: 30, label: 'a crate is missing from the dock' },
    ],
  },
  {
    id: 'market',
    name: 'The Night Market',
    tagline: 'Lanterns, bunting and a cat who changed scarves.',
    draw: drawMarket,
    differences: [
      { x: 484, y: 62, r: 36, label: 'the crescent moon filled in' },
      { x: 420, y: 118, r: 26, label: 'a string-light bulb burns blue' },
      { x: 140, y: 148, r: 28, label: 'a bunting flag changed colour' },
      { x: 108, y: 222, r: 40, label: 'the stall awning turned teal' },
      { x: 280, y: 258, r: 30, label: 'the sign shows a moon, not a star' },
      { x: 452, y: 276, r: 32, label: 'a lantern turned purple' },
      { x: 307, y: 308, r: 26, label: 'a jar is missing from the counter' },
      { x: 142, y: 384, r: 27, label: 'a pumpkin is missing' },
      { x: 490, y: 322, r: 32, label: 'the cat swapped its scarf' },
    ],
  },
];
