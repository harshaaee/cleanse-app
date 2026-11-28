'use strict';
/* Hindu ritual: light a diya, drag it into place, pour milk on Shiva (Mon),
   Venkateswara deepam (Sat). Day and streak change the scene.
   Uses globals from app.js: S, $, cv, ctx, W, H, resize, show, glow, grad. */

const DEITY = [
  { n: 'Surya',        sym: '☀️', c: '#ff9a3c', msg: 'Sunday · Surya Deepam' },
  { n: 'Shiva',        sym: '🔱', c: '#7aa7ff', msg: 'Monday · Shiva Abhishekam (milk)', milk: true },
  { n: 'Hanuman',      sym: '🚩', c: '#ff6a3c', msg: 'Tuesday · Hanuman Deepam' },
  { n: 'Ganesha',      sym: '🐘', c: '#ffb347', msg: 'Wednesday · Ganesha Deepam' },
  { n: 'Guru',         sym: '🙏', c: '#ffd36b', msg: 'Thursday · Guru Deepam' },
  { n: 'Lakshmi',      sym: '🪷', c: '#ff7ac8', msg: 'Friday · Lakshmi Deepam' },
  { n: 'Venkateswara', sym: '',   c: '#ffd36b', msg: 'Saturday · Venkateswara Swamy Deepam', venk: true }
];
const DIYAS = {
  clay:   { name: 'Clay diya',          need: 0 },
  banana: { name: 'Banana-leaf lamp',   need: 0 },
  brass:  { name: 'Brass lamp',         need: 3 },
  five:   { name: 'Five-wick lamp',     need: 7 },
  gold:   { name: 'Golden akhanda lamp', need: 21 }
};
let R = null;

// ---------- home screen: today's puja + diya choice ----------
function hinduHome() {
  const d = DEITY[new Date().getDay()];
  $('diyaWrap').classList.remove('hidden');
  $('todayPuja').textContent = d.msg;
  const box = $('diyaChips');
  box.innerHTML = '';
  Object.keys(DIYAS).forEach(k => {
    const v = DIYAS[k], ok = S.streak >= v.need, b = document.createElement('button');
    b.className = 'chip' + ((S.diya || 'clay') === k ? ' on' : '') + (ok ? '' : ' locked');
    b.textContent = ok ? v.name : '🔒 ' + v.name + ' · ' + v.need + '-day streak';
    b.onclick = () => { if (!ok) return; S.diya = k; save(); hinduHome(); };
    box.appendChild(b);
  });
  const hb = $('handChips');
  if (hb) {
    hb.innerHTML = '';
    [['male', 'Male hand'], ['female', 'Female hand']].forEach(h => {
      const b = document.createElement('button');
      b.className = 'chip' + ((S.hand || 'male') === h[0] ? ' on' : '');
      b.textContent = h[1];
      b.onclick = () => { S.hand = h[0]; save(); hinduHome(); };
      hb.appendChild(b);
    });
  }
}

// ---------- drawing ----------
function rtFlame(x, y, sz, tm) {
  if (sz <= 0.5) return;
  const h = sz * (1 + 0.12 * Math.sin(tm * 12 + x * 0.3));
  glow(x, y - h, h * 3.2, '#ffb347', 0.7 * Math.min(1, sz / 8));
  ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.ellipse(x, y - h * 0.9, h * 0.42, h, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.ellipse(x, y - h * 0.7, h * 0.2, h * 0.55, 0, 0, 7); ctx.fill();
}

function rtDiya(x, y, type, lit, s, tm) {
  ctx.save();
  const oil = rx => { ctx.fillStyle = '#e8b04a'; ctx.beginPath(); ctx.ellipse(x, y - s, rx * s, 4 * s, 0, 0, 7); ctx.fill(); };
  let wicks = [0];
  if (type === 'banana') {
    // plantain-stem slice base
    ctx.fillStyle = '#e9e4b0'; ctx.beginPath(); ctx.ellipse(x, y + 22 * s, 34 * s, 9 * s, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#b9b27a'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(x, y + 22 * s, 24 * s, 6 * s, 0, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y + 22 * s, 13 * s, 3 * s, 0, 0, 7); ctx.stroke();
    // folded banana-leaf boat
    ctx.fillStyle = '#4f9d3a'; ctx.beginPath();
    ctx.moveTo(x - 42 * s, y - 6 * s);
    ctx.quadraticCurveTo(x - 30 * s, y + 22 * s, x, y + 22 * s);
    ctx.quadraticCurveTo(x + 30 * s, y + 22 * s, x + 42 * s, y - 6 * s);
    ctx.quadraticCurveTo(x, y + 4 * s, x - 42 * s, y - 6 * s); ctx.fill();
    ctx.fillStyle = '#6cc04a';
    ctx.beginPath(); ctx.moveTo(x - 42 * s, y - 6 * s); ctx.lineTo(x - 50 * s, y - 18 * s); ctx.lineTo(x - 34 * s, y - 3 * s); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 42 * s, y - 6 * s); ctx.lineTo(x + 50 * s, y - 18 * s); ctx.lineTo(x + 34 * s, y - 3 * s); ctx.fill();
    ctx.strokeStyle = '#2f6f25';
    ctx.beginPath(); ctx.moveTo(x - 36 * s, y); ctx.quadraticCurveTo(x, y + 14 * s, x + 36 * s, y); ctx.stroke();
    ctx.fillStyle = '#ff9a1a';
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(x - 30 * s + i * 12 * s, y + 20 * s, 4 * s, 0, 7); ctx.fill(); }
    oil(22);
  } else if (type === 'brass' || type === 'five' || type === 'gold') {
    const wide = type === 'five' ? 46 : type === 'gold' ? 40 : 32;
    const col = type === 'gold' ? '#ffd24a' : '#e0aa2a', dark = type === 'gold' ? '#c99a10' : '#a87a12';
    ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(x, y + 30 * s, 26 * s, 7 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = col; ctx.fillRect(x - 5 * s, y + 8 * s, 10 * s, 22 * s);
    ctx.beginPath(); ctx.ellipse(x, y, wide * s, 15 * s, 0, 0, Math.PI); ctx.closePath(); ctx.fill();
    ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(x, y, wide * s, 9 * s, 0, 0, 7); ctx.fill();
    oil(wide - 6);
    if (type === 'five') wicks = [-30, -15, 0, 15, 30];
    if (type === 'gold') wicks = [-18, 0, 18];
  } else {
    ctx.fillStyle = '#b5651d'; ctx.beginPath(); ctx.ellipse(x, y, 36 * s, 16 * s, 0, 0, Math.PI); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a4513'; ctx.beginPath(); ctx.ellipse(x, y, 36 * s, 10 * s, 0, 0, 7); ctx.fill();
    oil(30);
  }
  wicks.forEach(off => {
    const wx = x + off * s;
    ctx.fillStyle = '#2a1a10'; ctx.fillRect(wx - 1.5 * s, y - 10 * s, 3 * s, 8 * s);
    rtFlame(wx, y - 10 * s, lit * 9 * s * (wicks.length > 1 ? 0.85 : 1), tm);
  });
  if (lit > 0) glow(x, y, 70 * s, '#ffb347', 0.3 * lit);
  ctx.restore();
}

function rtShrine(d, tm) {
  grad('#0c0718', '#2a1208');
  glow(W / 2, H * 0.4, W * 0.8, d.c, 0.22 + 0.05 * Math.sin(tm * 2));
  ctx.strokeStyle = 'rgba(255,211,107,.35)'; ctx.lineWidth = 6; ctx.beginPath();
  ctx.moveTo(W * 0.15, H * 0.64); ctx.lineTo(W * 0.15, H * 0.28);
  ctx.arc(W / 2, H * 0.28, W * 0.35, Math.PI, 0); ctx.lineTo(W * 0.85, H * 0.64); ctx.stroke(); ctx.lineWidth = 1;
  ctx.fillStyle = '#1b0f08'; ctx.fillRect(0, H * 0.68, W, H * 0.32);
  ctx.fillStyle = 'rgba(255,211,107,.12)'; ctx.fillRect(0, H * 0.68, W, 4);
}

function rtLingam(tm) {
  const cx = W / 2, top = H * 0.4, bot = H * 0.6, r = 30, milk = R.milk;
  // trident
  ctx.strokeStyle = '#9aa3b5'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(W * 0.24, bot + 10); ctx.lineTo(W * 0.24, H * 0.3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(W * 0.24 - 14, H * 0.34); ctx.lineTo(W * 0.24 - 14, H * 0.28); ctx.moveTo(W * 0.24 + 14, H * 0.34); ctx.lineTo(W * 0.24 + 14, H * 0.28);
  ctx.moveTo(W * 0.24 - 14, H * 0.34); ctx.quadraticCurveTo(W * 0.24, H * 0.38, W * 0.24 + 14, H * 0.34); ctx.moveTo(W * 0.24, H * 0.3); ctx.lineTo(W * 0.24, H * 0.25); ctx.stroke(); ctx.lineWidth = 1;
  // base (yoni)
  ctx.fillStyle = '#2b2b36'; ctx.beginPath(); ctx.ellipse(cx, bot + 6, W * 0.2, 18, 0, 0, 7); ctx.fill();
  // lingam body
  ctx.save(); ctx.beginPath(); ctx.moveTo(cx - r, bot); ctx.lineTo(cx - r, top);
  ctx.ellipse(cx, top, r, r, 0, Math.PI, 0); ctx.lineTo(cx + r, bot); ctx.closePath();
  ctx.fillStyle = '#15151c'; ctx.fill(); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(cx - r, top - r, 12, bot - top + r);
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(cx - r, top + 30 + i * 12); ctx.lineTo(cx + r, top + 30 + i * 12); ctx.stroke(); }
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.92; ctx.fillStyle = '#fbfbf5'; ctx.fillRect(cx - r, top - r, r * 2, milk * (bot - top + r)); ctx.globalAlpha = 1;
  ctx.restore();
  // milk pool
  ctx.globalAlpha = 0.85 * milk; ctx.fillStyle = '#fbfbf5'; ctx.beginPath(); ctx.ellipse(cx, bot + 6, W * 0.2 * milk, 14 * milk, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  // bilva leaves
  ctx.fillStyle = '#3f9a4a';
  [-12, 0, 12].forEach(o => { ctx.beginPath(); ctx.ellipse(cx + o, top - r - 4, 7, 14, o * 0.04, 0, 7); ctx.fill(); });
  // pot + stream
  const px = cx + 40, py = H * 0.14;
  ctx.fillStyle = '#d9a21a'; ctx.beginPath(); ctx.ellipse(px, py, 24, 18, R.pour ? -0.7 : 0, 0, 7); ctx.fill();
  if (R.pour && milk < 1) {
    ctx.strokeStyle = 'rgba(251,251,245,.95)'; ctx.lineWidth = 7; ctx.beginPath();
    ctx.moveTo(px - 18, py + 14);
    ctx.bezierCurveTo(px - 30, py + 60, cx + 6 + Math.sin(tm * 9) * 3, top - 70, cx, top - r - 6); ctx.stroke(); ctx.lineWidth = 1;
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 5; i++) { const ph = (tm * 1.4 + i / 5) % 1; ctx.beginPath(); ctx.arc(cx + (i - 2) * 10, top + ph * (bot - top), 3, 0, 7); ctx.fill(); }
  }
}

function rtVenk(tm) {
  const cx = W / 2;
  glow(cx, H * 0.36, 110, '#ffd36b', 0.35 + 0.08 * Math.sin(tm * 2));
  ctx.fillStyle = '#d9a21a'; ctx.beginPath(); ctx.ellipse(cx, H * 0.62, 70, 12, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#10142e'; ctx.beginPath();
  ctx.moveTo(cx - 34, H * 0.35); ctx.lineTo(cx + 34, H * 0.35); ctx.lineTo(cx + 46, H * 0.62); ctx.lineTo(cx - 46, H * 0.62); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx, H * 0.35 + i * 18, 22 - i * 3, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
  ctx.lineWidth = 1;
  const hy = H * 0.31;
  ctx.fillStyle = '#4a2e1e'; ctx.beginPath(); ctx.ellipse(cx, hy, 22, 26, 0, 0, 7); ctx.fill();
  // crown (kireetam)
  ctx.fillStyle = '#ffd36b'; ctx.beginPath();
  ctx.moveTo(cx - 24, hy - 12); ctx.lineTo(cx - 14, hy - 38); ctx.lineTo(cx, hy - 54); ctx.lineTo(cx + 14, hy - 38); ctx.lineTo(cx + 24, hy - 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff5a4a'; ctx.beginPath(); ctx.arc(cx, hy - 34, 4, 0, 7); ctx.fill();
  // namam on forehead
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; ctx.beginPath();
  ctx.moveTo(cx - 8, hy - 12); ctx.lineTo(cx - 8, hy - 1); ctx.quadraticCurveTo(cx, hy + 3, cx + 8, hy - 1); ctx.lineTo(cx + 8, hy - 12); ctx.stroke();
  ctx.strokeStyle = '#e83a2a'; ctx.beginPath(); ctx.moveTo(cx, hy - 12); ctx.lineTo(cx, hy); ctx.stroke(); ctx.lineWidth = 1;
  // half-closed eyes
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.ellipse(cx - 9, hy + 8, 5, 2.2, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 9, hy + 8, 5, 2.2, 0, 0, 7); ctx.fill();
}

function rtDeity(d, tm) {
  if (d.milk) return rtLingam(tm);
  if (d.venk) return rtVenk(tm);
  ctx.font = '110px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
  glow(W / 2, H * 0.4, 120, d.c, 0.4);
  ctx.fillText(d.sym, W / 2, H * 0.4);
  ctx.textBaseline = 'alphabetic';
}

// ---------- ritual flow ----------
function rtSay(t) { const el = $('animText'); el.textContent = t; el.style.opacity = 1; }
function rtPos(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
function rtPlace() { R.phase = 'settle'; R.st = 0; R.drag = false; R.x = R.tx; R.y = R.ty; rtSay('Placed 🙏'); }

function rtDown(e) {
  if (!R || R.finished) return;
  try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  const p = rtPos(e);
  if (R.phase === 'light') { R.phase = 'lighting'; rtSay('🔥'); return; }
  if (R.phase === 'place') {
    if (Math.hypot(p.x - R.tx, p.y - R.ty) < 70) return rtPlace();
    if (Math.hypot(p.x - R.x, p.y - R.y) < 90) { R.drag = true; R.ox = p.x - R.x; R.oy = p.y - R.y; R.back = false; }
  } else if (R.phase === 'milk') R.pour = true;
}
function rtMove(e) { if (!R || !R.drag) return; const p = rtPos(e); R.x = p.x - R.ox; R.y = p.y - R.oy; }
function rtUp() {
  if (!R) return;
  if (R.drag) { R.drag = false; if (Math.hypot(R.x - R.tx, R.y - R.ty) < 70) rtPlace(); else R.back = true; }
  R.pour = false;
}

function rtUpdate(dt) {
  const d = R.d, n = R.extras;
  if (R.phase === 'lighting') {
    R.lit += dt / 0.9;
    if (R.lit >= 1) { R.lit = 1; R.phase = 'place'; rtSay('Drag the diya to the glowing spot (or tap the spot)'); }
  } else if (R.phase === 'place' && R.back) {
    R.x += (R.sx - R.x) * Math.min(1, dt * 8); R.y += (R.sy - R.y) * Math.min(1, dt * 8);
    if (Math.hypot(R.x - R.sx, R.y - R.sy) < 2) R.back = false;
  } else if (R.phase === 'settle') {
    R.st += dt;
    if (R.st >= 0.6) {
      R.pt = 0;
      if (d.milk) { R.phase = 'milk'; rtSay('Hold the screen to pour milk on the Shiva lingam 🥛'); }
      else { R.phase = 'extras'; rtSay(d.venk ? 'Govinda… Govinda…' : (n ? 'Your streak lights more lamps 🔥' : 'Peace 🙏')); }
    }
  } else if (R.phase === 'milk') {
    if (R.pour) R.milk = Math.min(1, R.milk + dt * 0.4);
    if (R.milk >= 1) { R.phase = 'extras'; R.pt = 0; rtSay(n ? 'Your streak lights more lamps 🔥' : 'Om Namah Shivaya 🙏'); }
  } else if (R.phase === 'extras') {
    R.pt += dt;
    if (R.pt > n * 0.35 + 0.9) { R.phase = 'end'; R.pt = 0; rtSay(rtEndText()); }
  } else if (R.phase === 'end') {
    R.pt += dt;
    if (R.pt > 6) rtFinish();
  }
}

function rtEndText() {
  const d = R.d;
  let t = d.venk ? 'Om Namo Venkatesaya 🙏' : d.milk ? 'Om Namah Shivaya 🙏' : 'Shubham 🙏';
  Object.keys(DIYAS).forEach(k => { if (DIYAS[k].need && DIYAS[k].need === S.streak) t += '\nNew lamp unlocked: ' + DIYAS[k].name + ' ✨'; });
  return t;
}

function rtDraw(tm) {
  const d = R.d;
  ctx.clearRect(0, 0, W, H);
  rtShrine(d, tm); rtDeity(d, tm);
  // streak lamps
  const n = R.extras;
  if (n && (R.phase === 'extras' || R.phase === 'end')) {
    const sp = Math.min(58, (W / 2 - 26) / (Math.ceil(n / 2) + 0.5)), sc = Math.min(0.7, sp / 62);
    for (let i = 0; i < n; i++) {
      const x = W / 2 + (i % 2 ? 1 : -1) * (Math.floor(i / 2) + 1) * sp;
      const lit = (R.phase === 'extras' || R.phase === 'end') ? rtClamp((R.phase === 'end' ? 99 : R.pt) - i * 0.35, 0, 0.6) / 0.6 : 0;
      rtDiya(x, R.ty + 10, R.type, lit, sc, tm + i);
    }
  }
  // target ring
  if (R.phase === 'place') {
    ctx.strokeStyle = 'rgba(255,211,107,' + (0.5 + 0.4 * Math.sin(tm * 5)) + ')'; ctx.setLineDash([8, 6]); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(R.tx, R.ty + 16, 52, 18, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 1;
  }
  let y = R.y;
  if (R.phase === 'settle') y = R.ty - Math.abs(Math.sin(R.st * 9)) * 14 * (1 - R.st / 0.6);
  if (R.phase === 'light') glow(R.x, R.y - 10, 60 + 8 * Math.sin(tm * 5), '#ffd36b', 0.25);
  rtDiya(R.x, y, R.type, R.lit, 1, tm);
  // banner
  ctx.textAlign = 'center'; ctx.shadowColor = '#000'; ctx.shadowBlur = 8; ctx.fillStyle = '#fff';
  ctx.font = '600 16px system-ui, sans-serif'; ctx.fillText(d.msg, W / 2, 38);
  ctx.font = '14px system-ui, sans-serif'; ctx.fillStyle = '#ffd36b';
  ctx.fillText('🔥 ' + S.streak + '-day streak · ' + (n + 1) + (n ? ' lamps' : ' lamp'), W / 2, 60);
  ctx.shadowBlur = 0;
}
function rtClamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

function rtFrame(now) {
  if (!R || R.finished) return;
  const dt = Math.min(0.05, (now - R.last) / 1000); R.last = now;
  rtUpdate(dt);
  if (!R || R.finished) return;
  rtDraw((now - R.t0) / 1000);
  R.raf = requestAnimationFrame(rtFrame);
}

function rtFinish() {
  const done = R.done;
  R.finished = true; cancelAnimationFrame(R.raf);
  cv.onpointerdown = cv.onpointermove = cv.onpointerup = cv.onpointercancel = null;
  R = null;
  done();
}

function playRitual(done) {
  if (typeof POND !== 'undefined' && POND.style === 'pond' && typeof playPond === 'function') return playPond(done);
  show('s-anim'); resize();
  cancelAnimationFrame(raf);
  const d = DEITY[new Date().getDay()];
  let type = S.diya || 'clay';
  if (!DIYAS[type] || S.streak < DIYAS[type].need) type = 'clay';
  const now = performance.now();
  R = {
    done, d, type, phase: 'light', lit: 0, milk: 0, pour: false, drag: false, back: false, st: 0, pt: 0, finished: false,
    extras: Math.min(S.streak, 11) - 1, sx: W / 2, sy: H * 0.84, x: W / 2, y: H * 0.84, tx: W / 2, ty: H * 0.72,
    t0: now, last: now, raf: 0
  };
  cv.style.touchAction = 'none';
  cv.onpointerdown = rtDown; cv.onpointermove = rtMove; cv.onpointerup = rtUp; cv.onpointercancel = rtUp;
  rtSay('Tap to light the diya 🔥');
  R.raf = requestAnimationFrame(rtFrame);
}
