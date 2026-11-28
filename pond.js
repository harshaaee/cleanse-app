'use strict';
/* Hindu "pond" ritual (SAMPLE). Night pond, full moon: strike a match, light the diya,
   lower it onto the water, ripples spread, it floats ~5 s, then the next screen.
   Everything here is drawn in code as a PLACEHOLDER; real photos/videos replace parts later
   (see ASSETS-hindu-step1.md). Uses globals: S, $, cv, ctx, W, H, resize, show, glow, stars, lerp,
   rtDiya, rtFlame, rtSay, DEITY, DIYAS. */

const POND = { style: 'pond', FLOAT_SECONDS: 5 };      // style: 'pond' | 'shrine' (old Monday/Saturday shrine scenes)
const POND_ASSETS = { bg: 'assets/hindu/pond-bg.jpg' }; // optional: used automatically when the file exists
const POND_IMG = {};
let PO = null;

function pdLoad() {
  Object.keys(POND_ASSETS).forEach(k => {
    if (POND_IMG[k] !== undefined) return;
    POND_IMG[k] = null;
    const i = new Image(); i.onload = () => { POND_IMG[k] = i; }; i.onerror = () => {}; i.src = POND_ASSETS[k];
  });
}
const pdEase = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const pdClamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- scene ----------
function pdScene(tm) {
  const wy = PO.wy;
  if (POND_IMG.bg) {
    const im = POND_IMG.bg, k = Math.max(W / im.width, H / im.height);
    ctx.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k);
    return;
  }
  let g = ctx.createLinearGradient(0, 0, 0, wy); g.addColorStop(0, '#02030c'); g.addColorStop(1, '#101c40');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, wy);
  stars(0.75, tm);
  const mx = W * 0.5, my = H * 0.2, mr = Math.min(W, H) * 0.11;
  glow(mx, my, mr * 4.5, '#cfe0ff', 0.4);
  ctx.fillStyle = '#f4f1e4'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(150,150,140,.35)';
  [[-0.3, -0.2, 0.22], [0.25, 0.15, 0.17], [-0.1, 0.35, 0.12], [0.3, -0.35, 0.1]].forEach(c => {
    ctx.beginPath(); ctx.arc(mx + c[0] * mr, my + c[1] * mr, c[2] * mr, 0, 7); ctx.fill();
  });
  g = ctx.createLinearGradient(0, wy, 0, H); g.addColorStop(0, '#0b1733'); g.addColorStop(1, '#030611');
  ctx.fillStyle = g; ctx.fillRect(0, wy, W, H - wy);
  for (let i = 0; i < 16; i++) {                           // moon reflection shimmer
    const y = wy + 8 + i * (H - wy) / 20, w = mr * (1.7 - i * 0.07) * (0.75 + 0.25 * Math.sin(tm * 1.6 + i));
    ctx.globalAlpha = Math.max(0, 0.42 - i * 0.025); ctx.fillStyle = '#e8f0ff';
    ctx.fillRect(mx - w / 2 + Math.sin(tm * 0.9 + i) * 7, y, w, 3);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#05070f'; ctx.beginPath(); ctx.moveTo(0, wy);  // far shoreline
  for (let x = 0; x <= W; x += 20) ctx.lineTo(x, wy - 10 - 8 * Math.sin(x / 40) - 6 * Math.sin(x / 13));
  ctx.lineTo(W, wy); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(200,220,255,.06)';                // gentle water lines
  for (let k = 0; k < 10; k++) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 10) { const yy = wy + 20 + k * (H - wy) / 11 + Math.sin(x / 40 + tm * 0.8 + k) * 2; x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); }
    ctx.stroke();
  }
}

function pdRipples() {
  PO.ripples.forEach(r => {
    const age = PO.clock - r.t; if (age < 0 || age > 2.7) return;
    [1, 0.66].forEach((m, i) => {
      const rad = (8 + age * 58) * m, a = Math.max(0, 1 - age / 2.7) * (i ? 0.4 : 0.7);
      ctx.strokeStyle = 'rgba(220,235,255,' + a + ')'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(r.x, r.y, rad, rad * 0.3, 0, 0, 7); ctx.stroke();
    });
  });
  ctx.lineWidth = 1;
}

// ---------- stylised hand + match (placeholders for the real footage) ----------
function pdHand(x, y, s, kind, rot) {
  const female = kind === 'female', skin = female ? '#d8a077' : '#b27a52', shade = female ? '#c28b63' : '#9a6540';
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s * (female ? 0.88 : 1), s);
  ctx.fillStyle = skin; ctx.fillRect(-17, 0, 34, 260);
  ctx.fillStyle = shade; ctx.fillRect(10, 0, 7, 260);
  if (female) { ctx.strokeStyle = '#e6b94a'; ctx.lineWidth = 4; [30, 42, 54].forEach(b => { ctx.beginPath(); ctx.moveTo(-17, b); ctx.lineTo(17, b); ctx.stroke(); }); }
  ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(0, -6, 25, 28, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = skin; ctx.lineCap = 'round'; ctx.lineWidth = 11;
  [[-15, -28, -17, -58], [-5, -32, -5, -66], [6, -32, 7, -64], [16, -28, 20, -54]].forEach(f => {
    ctx.beginPath(); ctx.moveTo(f[0], f[1]); ctx.lineTo(f[2], f[3]); ctx.stroke();
  });
  ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-20, -2); ctx.lineTo(-38, -28); ctx.stroke();
  ctx.lineCap = 'butt'; ctx.restore();
}
function pdMatch(x, y, lit, alpha, tm) {
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#d9b878'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(x + 8, y + 80); ctx.stroke();
  ctx.fillStyle = lit > 0.3 ? '#3a1a10' : '#b32a1c'; ctx.beginPath(); ctx.ellipse(x, y + 4, 6, 8, 0, 0, 7); ctx.fill();
  ctx.restore(); ctx.lineCap = 'butt';
  if (lit > 0) rtFlame(x, y - 2, lit * 14 * alpha, tm);
}

// ---------- drawing ----------
function pdDraw() {
  const tm = PO.clock, afloat = PO.phase === 'drop' || PO.phase === 'float' || PO.phase === 'end';
  ctx.clearRect(0, 0, W, H);
  pdScene(tm); pdRipples();
  if (PO.phase === 'float' || PO.phase === 'end') {          // streak lamps drift on the water too
    PO.extra.forEach(e => {
      const a = pdClamp((PO.ft - e.d) / 0.8, 0, 1); if (a <= 0) return;
      ctx.globalAlpha = a;
      rtDiya(e.x + Math.sin(tm * 0.7 + e.ph) * 8 + PO.ft * 4, e.y + Math.sin(tm + e.ph) * 2, PO.type, 1, e.s, tm + e.ph);
      ctx.globalAlpha = 1;
    });
  }
  if (afloat && PO.wlit > 0) glow(PO.dx, PO.dy + 10, 85 * PO.ds, '#ffb347', 0.35);   // flame light on the water
  if (!afloat || PO.phase === 'drop') pdHand(PO.dx, PO.dy + 38 + PO.hand * 280, 1, PO.kind, 0);
  rtDiya(PO.dx, PO.dy, PO.type, PO.wlit, PO.ds, tm);
  if (afloat) {                                              // diya sitting in the water
    ctx.strokeStyle = 'rgba(220,235,255,.35)'; ctx.beginPath(); ctx.ellipse(PO.dx, PO.dy + 20 * PO.ds, 40 * PO.ds, 9 * PO.ds, 0, 0, 7); ctx.stroke();
  }
  if (!afloat && PO.matchA > 0.02) {
    pdMatch(PO.mpx, PO.mpy, PO.mlit, PO.matchA, tm);
    ctx.globalAlpha = PO.matchA; pdHand(PO.mpx + 10, PO.mpy + 100, 1, PO.kind, -0.08); ctx.globalAlpha = 1;
  }
  PO.sparks.forEach(s => { ctx.globalAlpha = Math.max(0, s.l); ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.arc(s.x, s.y, 2.2 * s.l + 0.5, 0, 7); ctx.fill(); });
  ctx.globalAlpha = 1;
  const d = DEITY[new Date().getDay()];
  ctx.textAlign = 'center'; ctx.shadowColor = '#000'; ctx.shadowBlur = 8; ctx.fillStyle = '#fff';
  ctx.font = '600 16px system-ui, sans-serif'; ctx.fillText(d.msg, W / 2, 38);
  ctx.font = '14px system-ui, sans-serif'; ctx.fillStyle = '#ffd36b';
  ctx.fillText('🔥 ' + S.streak + '-day streak · ' + (PO.n + 1) + (PO.n ? ' lamps' : ' lamp'), W / 2, 60);
  ctx.shadowBlur = 0;
  if (PO.phase === 'end') { ctx.fillStyle = 'rgba(0,0,0,' + pdClamp(PO.et / 0.9, 0, 1) + ')'; ctx.fillRect(0, 0, W, H); }
}

// ---------- interaction ----------
function pdPos(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
function pdSpark() {
  for (let i = 0; i < 16; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, v = 60 + Math.random() * 140;
    PO.sparks.push({ x: PO.mpx, y: PO.mpy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1 });
  }
}
function pdDrop(x, y) {
  PO.phase = 'drop'; PO.dtm = 0; PO.dx = x; PO.y0 = PO.dy; PO.drag = null;
  PO.pyT = pdClamp(y, PO.wy + 60, H * 0.8);
  [0, 0.25, 0.5].forEach(dl => PO.ripples.push({ x: x, y: PO.pyT + 14, t: PO.clock + dl }));
  rtSay('🌙');
}
function pdDown(e) {
  if (!PO || PO.finished) return;
  try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  const p = pdPos(e);
  if (PO.phase === 'strike') { PO.phase = 'striking'; PO.st = 0; pdSpark(); rtSay('🔥'); return; }
  if (PO.phase === 'light') {
    if (Math.hypot(p.x - PO.mpx, p.y - PO.mpy) < 90) { PO.drag = 'match'; PO.ox = p.x - PO.mpx; PO.oy = p.y - PO.mpy; PO.mback = false; }
    else { PO.phase = 'auto'; PO.at = 0; PO.ax = PO.mpx; PO.ay = PO.mpy; }
    return;
  }
  if (PO.phase === 'place') {
    if (Math.hypot(p.x - PO.dx, p.y - PO.dy) < 90) { PO.drag = 'diya'; PO.ox = p.x - PO.dx; PO.oy = p.y - PO.dy; PO.dback = false; }
    else if (p.y > PO.wy + 20) pdDrop(p.x, p.y);
  }
}
function pdMove(e) {
  if (!PO || !PO.drag) return;
  const p = pdPos(e);
  if (PO.drag === 'match') { PO.mpx = p.x - PO.ox; PO.mpy = p.y - PO.oy; } else { PO.dx = p.x - PO.ox; PO.dy = p.y - PO.oy; }
}
function pdUp() {
  if (!PO || !PO.drag) return;
  const d = PO.drag; PO.drag = null;
  if (d === 'match') { if (Math.hypot(PO.mpx - PO.hx, PO.mpy - (PO.hy - 10)) < 55) { PO.phase = 'catching'; PO.ct = 0; } else PO.mback = true; }
  else if (PO.dy > PO.wy + 30) pdDrop(PO.dx, PO.dy); else PO.dback = true;
}

// ---------- flow ----------
function pdUpdate(dt) {
  PO.clock += dt;
  PO.sparks.forEach(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 260 * dt; s.l -= dt * 2.2; });
  PO.sparks = PO.sparks.filter(s => s.l > 0);
  PO.ripples = PO.ripples.filter(r => PO.clock - r.t < 2.7);
  const ph = PO.phase;
  if (ph === 'striking') {
    PO.st += dt; PO.mlit = pdClamp((PO.st - 0.35) / 0.8, 0, 1);
    if (PO.st >= 1.3) { PO.phase = 'light'; rtSay('Drag the match to the wick (or tap)'); }
  } else if (ph === 'light') {
    if (PO.mback) { PO.mpx += (PO.mx0 - PO.mpx) * Math.min(1, dt * 8); PO.mpy += (PO.my0 - PO.mpy) * Math.min(1, dt * 8); }
  } else if (ph === 'auto') {
    PO.at += dt / 0.9; const e = pdEase(Math.min(1, PO.at));
    PO.mpx = lerp(PO.ax, PO.hx + 4, e); PO.mpy = lerp(PO.ay, PO.hy - 12, e);
    if (PO.at >= 1) { PO.phase = 'catching'; PO.ct = 0; }
  } else if (ph === 'catching') {
    PO.ct += dt; PO.wlit = pdClamp(PO.ct / 1.4, 0, 1);
    PO.matchA = PO.ct < 0.9 ? 1 : pdClamp(1 - (PO.ct - 0.9) / 0.6, 0, 1);
    PO.mlit = PO.matchA;
    if (PO.ct >= 1.9) { PO.phase = 'place'; rtSay('Lower the diya onto the water'); }
  } else if (ph === 'place') {
    if (PO.dback) { PO.dx += (PO.hx - PO.dx) * Math.min(1, dt * 8); PO.dy += (PO.hy - PO.dy) * Math.min(1, dt * 8); }
  } else if (ph === 'drop') {
    PO.dtm += dt; PO.dy = lerp(PO.y0, PO.pyT, pdEase(Math.min(1, PO.dtm / 0.55)));
    PO.hand = pdEase(Math.min(1, PO.dtm / 1.0));
    if (PO.dtm >= 1.3) { PO.phase = 'float'; PO.ft = 0; PO.nr = 0.9; PO.fx = PO.dx; PO.fy = PO.dy; rtSay('Let it go… 🙏'); }
  } else if (ph === 'float') {
    PO.ft += dt;
    PO.dx = PO.fx + PO.ft * 9 + Math.sin(PO.ft * 1.3) * 5; PO.dy = PO.fy - PO.ft * 4 + Math.sin(PO.ft * 2.1) * 1.6;
    PO.ds = 1 - PO.ft * 0.04;
    if (PO.ft >= PO.nr) { PO.ripples.push({ x: PO.dx, y: PO.dy + 14, t: PO.clock }); PO.nr += 0.9; }
    if (PO.ft >= POND.FLOAT_SECONDS) { PO.phase = 'end'; PO.et = 0; }
  } else if (ph === 'end') {
    PO.et += dt; if (PO.et >= 0.9) pdFinish();
  }
}
function pdFrame(now) {
  if (!PO || PO.finished) return;
  const dt = Math.min(0.05, (now - PO.last) / 1000); PO.last = now;
  pdUpdate(dt);
  if (!PO || PO.finished) return;
  pdDraw();
  PO.raf = requestAnimationFrame(pdFrame);
}
function pdFinish() {
  const done = PO.done; PO.finished = true; cancelAnimationFrame(PO.raf);
  cv.onpointerdown = cv.onpointermove = cv.onpointerup = cv.onpointercancel = null;
  PO = null; done();
}
function playPond(done) {
  show('s-anim'); resize(); cancelAnimationFrame(raf); pdLoad();
  let type = S.diya || 'clay'; if (!DIYAS[type] || S.streak < DIYAS[type].need) type = 'clay';
  const now = performance.now(), wy = H * 0.5, n = Math.min(S.streak, 11) - 1;
  PO = {
    done, type, kind: S.hand || 'male', phase: 'strike', t0: now, last: now, raf: 0, finished: false, clock: 0,
    wy, hx: W * 0.36, hy: H * 0.74, dx: W * 0.36, dy: H * 0.74, ds: 1, dback: false, y0: 0, pyT: 0, dtm: 0, hand: 0,
    mx0: W * 0.74, my0: H * 0.6, mpx: W * 0.74, mpy: H * 0.6, mlit: 0, wlit: 0, matchA: 1, mback: false,
    sparks: [], ripples: [], drag: null, st: 0, at: 0, ct: 0, ft: 0, et: 0, nr: 0.9, fx: 0, fy: 0, n,
    extra: Array.from({ length: n }, (_, i) => ({ x: W * (0.12 + 0.76 * ((i * 0.37) % 1)), y: wy + (H - wy) * (0.16 + 0.5 * ((i * 0.53) % 1)), s: 0.5, d: 0.4 + i * 0.3, ph: i }))
  };
  cv.style.touchAction = 'none';
  cv.onpointerdown = pdDown; cv.onpointermove = pdMove; cv.onpointerup = pdUp; cv.onpointercancel = pdUp;
  rtSay('Tap to strike the match 🔥');
  PO.raf = requestAnimationFrame(pdFrame);
}
