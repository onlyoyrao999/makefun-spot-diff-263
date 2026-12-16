// game.js — Twin Gardens: state, input, timer, scoring and the marker layer.
// The pictures themselves live in scenes.js; chimes in audio.js.
import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import { playFound, playWrong, playHint, playWin, playTick } from './audio.js';

const $ = (id) => document.getElementById(id);
const canvases = [$('canvas-left'), $('canvas-right')];
const contexts = canvases.map((c) => c.getContext('2d'));
const wraps = document.querySelectorAll('.canvas-wrap');

const PACES = {
  cozy: { label: 'Cozy', seconds: 240, reach: 1.15 },
  sharp: { label: 'Sharp', seconds: 180, reach: 1 },
  eagle: { label: 'Eagle eye', seconds: 120, reach: 0.85 },
};

const state = {
  sceneIndex: 0,
  found: new Set(),
  foundAt: new Map(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsUsed: 0,
  secondsLeft: PACES.sharp.seconds,
  pace: 'sharp',
  playing: true,
  won: false,
  hintIndex: -1,
  hintUntil: 0,
  wrongMarks: [], // {x, y, panel, at}
  ripples: [],    // {x, y, at}
  hover: null,    // {x, y, panel}
  magnifier: { x: PANEL_W / 2, y: PANEL_H / 2, panel: 0, shown: false },
  completed: new Set(),
  frozen: false,  // screenshot presets freeze the clock
  lastTickSecond: -1,
};

const scene = () => SCENES[state.sceneIndex];
const remaining = () => scene().differences.length - state.found.size;

// ---- HUD --------------------------------------------------------------------
function buildTabs() {
  const nav = $('scene-tabs');
  nav.innerHTML = '';
  SCENES.forEach((s, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.innerHTML = `${i + 1}. ${s.name}` +
      (state.completed.has(i) ? '<span class="done">&#10003;</span>' : '');
    btn.classList.toggle('active', i === state.sceneIndex);
    btn.addEventListener('click', () => startScene(i));
    nav.appendChild(btn);
  });
}

function say(text, kind = '') {
  const el = $('message');
  el.textContent = text;
  el.className = kind;
}

function refreshHud() {
  $('remaining').textContent = remaining();
  const dots = $('found-dots');
  dots.innerHTML = '';
  scene().differences.forEach((_, i) => {
    const dot = document.createElement('i');
    if (state.found.has(i)) dot.className = 'found';
    dots.appendChild(dot);
  });
  const total = PACES[state.pace].seconds;
  const s = Math.max(0, Math.ceil(state.secondsLeft));
  $('clock').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  $('clock').classList.toggle('low', state.playing && s <= 20);
  $('time-fill').style.width = `${Math.max(0, Math.min(100, (state.secondsLeft / total) * 100))}%`;
  $('score').textContent = state.score;
  $('combo').textContent = state.streak >= 2
    ? `${state.streak} in a row — streak bonus growing`
    : state.found.size ? 'Keep the streak alive' : 'Find one to start a streak';
  $('hint').disabled = !state.playing || remaining() === 0;
  document.querySelectorAll('.scene-name').forEach((el) => { el.textContent = scene().name; });
}

// ---- scene flow -------------------------------------------------------------
function startScene(index, keepScore = false) {
  state.sceneIndex = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  state.found = new Set();
  state.foundAt = new Map();
  state.streak = 0;
  state.mistakes = 0;
  state.hintsUsed = 0;
  if (!keepScore) state.score = 0;
  state.secondsLeft = PACES[state.pace].seconds;
  state.playing = true;
  state.won = false;
  state.hintIndex = -1;
  state.wrongMarks = [];
  state.ripples = [];
  state.lastTickSecond = -1;
  $('overlay').hidden = true;
  buildTabs();
  refreshHud();
  say(`${scene().tagline} ${scene().differences.length} differences to find.`);
}

function finishScene(wonGame) {
  state.playing = false;
  state.won = wonGame;
  let timeBonus = 0;
  if (wonGame) {
    timeBonus = Math.round(state.secondsLeft) * 2;
    state.score += timeBonus;
    state.completed.add(state.sceneIndex);
    playWin();
  }
  buildTabs();
  refreshHud();
  const foundCount = state.found.size;
  const total = scene().differences.length;
  $('overlay-kicker').textContent = wonGame ? 'Scene complete' : 'Time up';
  $('overlay-title').textContent = wonGame
    ? (state.completed.size === SCENES.length ? 'All three scenes solved!' : 'Every difference found!')
    : `${foundCount} of ${total} found`;
  let bestNote = '';
  if (wonGame) {
    try {
      const key = `twin-gardens-best-${scene().id}`;
      const previous = Number(localStorage.getItem(key) || 0);
      if (state.score > previous) {
        localStorage.setItem(key, String(state.score));
        bestNote = previous ? ' A new personal best for this scene!' : '';
      } else if (previous) {
        bestNote = ` Your best here is ${previous}.`;
      }
    } catch { /* private mode: best scores simply do not persist */ }
  }
  $('overlay-body').textContent = wonGame
    ? `You circled all ${total} changes in ${scene().name}.${bestNote}`
    : `The clock beat you in ${scene().name} — the rings show what you caught.`;
  $('overlay-stats').innerHTML =
    `<div><strong>${state.score}</strong><span>Score</span></div>` +
    `<div><strong>${wonGame ? `+${timeBonus}` : state.mistakes}</strong><span>${wonGame ? 'Time bonus' : 'Wrong clicks'}</span></div>` +
    `<div><strong>${state.bestStreak}</strong><span>Best streak</span></div>`;
  $('overlay-next').textContent =
    state.sceneIndex === SCENES.length - 1 ? 'Back to the garden' : 'Next scene';
  setTimeout(() => { $('overlay').hidden = false; }, wonGame ? 950 : 350);
}

// ---- marking ----------------------------------------------------------------
function markAt(x, y, panel) {
  if (!state.playing) return;
  const diffs = scene().differences;
  const reach = PACES[state.pace].reach;
  let best = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist < d.r * reach + 8 && dist < bestDist) { best = i; bestDist = dist; }
  });

  if (best >= 0 && state.found.has(best)) {
    say('That one is already circled — keep hunting.', '');
    return;
  }
  if (best >= 0) {
    state.found.add(best);
    state.foundAt.set(best, performance.now());
    state.ripples.push({ x: diffs[best].x, y: diffs[best].y, at: performance.now() });
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const points = 100 + (state.streak - 1) * 25;
    state.score += points;
    if (state.hintIndex === best) state.hintIndex = -1;
    playFound(state.streak);
    say(remaining() === 0
      ? `Found it — ${diffs[best].label}. That was the last one!`
      : `Found it — ${diffs[best].label}. +${points} pts, ${remaining()} to go.`, 'good');
    refreshHud();
    if (remaining() === 0) finishScene(true);
    return;
  }

  // Wrong spot: shake, red cross, five seconds gone.
  state.mistakes += 1;
  state.streak = 0;
  state.secondsLeft = Math.max(0, state.secondsLeft - 5);
  state.wrongMarks.push({ x, y, panel, at: performance.now() });
  playWrong();
  const wrap = wraps[panel];
  wrap.classList.remove('shake');
  void wrap.offsetWidth;
  wrap.classList.add('shake');
  say('Nothing differs there — minus 5 seconds. Compare the same spot on both panels.', 'bad');
  refreshHud();
  if (state.secondsLeft <= 0) finishScene(false);
}

function useHint() {
  if (!state.playing || remaining() === 0) return;
  const unfound = scene().differences
    .map((_, i) => i)
    .filter((i) => !state.found.has(i));
  state.hintIndex = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintUntil = performance.now() + 2600;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 40);
  state.streak = 0;
  playHint();
  say('The dashed ring is breathing near one difference — watch both panels. (−40 pts)', '');
  refreshHud();
}

// ---- drawing the marker layer ------------------------------------------------
function drawMarkers(ctx, panel, now) {
  const diffs = scene().differences;
  // Found rings, mirrored on both panels, with a little pop when fresh.
  diffs.forEach((d, i) => {
    if (!state.found.has(i)) return;
    const age = (now - (state.foundAt.get(i) || 0)) / 1000;
    const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.22 : 1;
    const r = Math.max(20, d.r * 0.82) * pop;
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(255,250,240,.95)';
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = '#c7512f';
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
    // Number badge at the ring's shoulder.
    const bx = d.x + r * 0.72, by = d.y - r * 0.72;
    ctx.fillStyle = '#c7512f';
    ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#fffaf0';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String([...state.found].indexOf(i) + 1), bx, by + 0.5);
  });
  // Expanding ripple on a fresh find.
  state.ripples = state.ripples.filter((r) => now - r.at < 650);
  for (const r of state.ripples) {
    const u = (now - r.at) / 650;
    ctx.strokeStyle = `rgba(46,125,107,${0.75 * (1 - u)})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(r.x, r.y, 18 + u * 46, 0, Math.PI * 2); ctx.stroke();
  }
  // Hint: a dashed, breathing ring around one unfound difference.
  if (state.hintIndex >= 0 && now < state.hintUntil) {
    const d = diffs[state.hintIndex];
    const r = Math.max(30, d.r) + Math.sin(now / 160) * 5;
    ctx.save();
    ctx.setLineDash([8, 7]);
    ctx.lineDashOffset = -now / 40;
    ctx.lineWidth = 3.4;
    ctx.strokeStyle = '#2e7d6b';
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  } else if (state.hintIndex >= 0) {
    state.hintIndex = -1;
  }
  // Wrong-click crosses fade out.
  state.wrongMarks = state.wrongMarks.filter((m) => now - m.at < 1100);
  for (const m of state.wrongMarks) {
    if (m.panel !== panel) continue;
    const u = (now - m.at) / 1100;
    ctx.strokeStyle = `rgba(199,81,47,${1 - u})`;
    ctx.lineWidth = 4; ctx.lineCap = 'round';
    const s = 11;
    ctx.beginPath();
    ctx.moveTo(m.x - s, m.y - s); ctx.lineTo(m.x + s, m.y + s);
    ctx.moveTo(m.x + s, m.y - s); ctx.lineTo(m.x - s, m.y + s);
    ctx.stroke();
  }
  // Hover / keyboard magnifier, mirrored faintly on the other panel.
  const focus = state.hover || (state.magnifier.shown ? state.magnifier : null);
  if (focus && state.playing) {
    const mine = focus.panel === panel;
    ctx.save();
    ctx.strokeStyle = mine ? 'rgba(44,36,24,.85)' : 'rgba(44,36,24,.35)';
    ctx.lineWidth = mine ? 2.4 : 1.6;
    if (!mine) ctx.setLineDash([4, 5]);
    ctx.beginPath(); ctx.arc(focus.x, focus.y, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(focus.x - 24, focus.y); ctx.lineTo(focus.x - 10, focus.y);
    ctx.moveTo(focus.x + 10, focus.y); ctx.lineTo(focus.x + 24, focus.y);
    ctx.moveTo(focus.x, focus.y - 24); ctx.lineTo(focus.x, focus.y - 10);
    ctx.moveTo(focus.x, focus.y + 10); ctx.lineTo(focus.x, focus.y + 24);
    ctx.stroke();
    ctx.restore();
  }
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.playing && !state.frozen) {
    state.secondsLeft -= dt;
    const whole = Math.ceil(state.secondsLeft);
    if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      playTick();
    }
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      refreshHud();
      finishScene(false);
    } else if (Math.floor(now / 250) !== Math.floor((now - dt * 1000) / 250)) {
      refreshHud();
    }
  }
  const t = state.frozen ? 2.4 : now / 1000;
  contexts.forEach((ctx, panel) => {
    ctx.clearRect(0, 0, PANEL_W, PANEL_H);
    scene().draw(ctx, panel === 1, t);
    drawMarkers(ctx, panel, now);
  });
  requestAnimationFrame(frame);
}

// ---- input ------------------------------------------------------------------
function panelPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}
canvases.forEach((canvas, panel) => {
  canvas.addEventListener('pointermove', (e) => {
    state.hover = { ...panelPoint(e, canvas), panel };
  });
  canvas.addEventListener('pointerleave', () => { state.hover = null; });
  canvas.addEventListener('pointerdown', (e) => {
    const p = panelPoint(e, canvas);
    state.magnifier = { ...p, panel, shown: true };
    markAt(p.x, p.y, panel);
  });
});

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  const step = e.shiftKey ? 4 : 15;
  const m = state.magnifier;
  if (key.startsWith('arrow')) {
    e.preventDefault();
    m.shown = true;
    state.hover = null;
    if (key === 'arrowleft') m.x -= step;
    if (key === 'arrowright') m.x += step;
    if (key === 'arrowup') m.y -= step;
    if (key === 'arrowdown') m.y += step;
    if (m.x < 0) { m.x = PANEL_W + m.x; m.panel = 0; }
    if (m.x > PANEL_W) { m.x -= PANEL_W; m.panel = 1; }
    m.y = Math.max(8, Math.min(PANEL_H - 8, m.y));
  } else if (key === 'enter' || key === ' ') {
    if (document.activeElement?.tagName === 'BUTTON' ||
        document.activeElement?.tagName === 'SELECT') return;
    e.preventDefault();
    m.shown = true;
    markAt(m.x, m.y, m.panel);
  } else if (key === 'tab') {
    m.panel = 1 - m.panel;
    m.shown = true;
  } else if (key === 'h') useHint();
  else if (key === 'r') startScene(state.sceneIndex);
  else if (key === 'n') startScene(state.sceneIndex + 1, true);
  else if (['1', '2', '3'].includes(key)) startScene(Number(key) - 1);
});

$('hint').addEventListener('click', useHint);
$('restart').addEventListener('click', () => startScene(state.sceneIndex));
$('difficulty').addEventListener('change', (e) => {
  state.pace = e.target.value;
  startScene(state.sceneIndex);
  say(`${PACES[state.pace].label} pace: ${PACES[state.pace].seconds / 60} minutes on the clock.`);
});
$('overlay-next').addEventListener('click', () => startScene(state.sceneIndex + 1, true));
$('overlay-again').addEventListener('click', () => startScene(state.sceneIndex));

// ---- screenshot presets (?shot=garden|harbor|market|win) --------------------
// Real gameplay states, frozen, so the maker can photograph the game as played.
function applyShotPreset(name) {
  const presets = {
    garden: { scene: 0, found: [0, 3, 6], score: 350, seconds: 132, streak: 3,
      message: 'Found it — the cat turned grey. +150 pts, 6 to go.' },
    harbor: { scene: 1, found: [1, 3, 5, 7], score: 550, seconds: 104, streak: 2,
      message: 'Found it — the buoy turned green. +125 pts, 5 to go.' },
    market: { scene: 2, found: [0, 4], score: 225, seconds: 151, streak: 2, hint: 5,
      message: 'The dashed ring is breathing near one difference — watch both panels. (−40 pts)' },
    win: { scene: 0, found: [0, 1, 2, 3, 4, 5, 6, 7, 8], score: 1310, seconds: 86, streak: 9 },
  };
  const preset = presets[name];
  if (!preset) return false;
  startScene(preset.scene);
  state.frozen = true;
  const longAgo = performance.now() - 5000;
  preset.found.forEach((i) => { state.found.add(i); state.foundAt.set(i, longAgo); });
  state.score = preset.score;
  state.secondsLeft = preset.seconds;
  state.streak = preset.streak;
  state.bestStreak = preset.streak;
  if (preset.hint !== undefined) {
    state.hintIndex = preset.hint;
    state.hintUntil = performance.now() + 60000;
  }
  if (name === 'win') {
    state.completed.add(0);
    buildTabs();
    finishScene(true);
    $('overlay').hidden = false; // show the win card now, not after its delay
  } else if (preset.message) {
    say(preset.message, 'good');
  }
  refreshHud();
  return true;
}

const shot = new URLSearchParams(location.search).get('shot');
if (!shot || !applyShotPreset(shot)) startScene(0);
requestAnimationFrame(frame);
