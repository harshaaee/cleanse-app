'use strict';
/* Cleanse – a small ritual of peace. Vanilla JS, no build step. */

// ---------- CONFIG ----------
const CONFIG = {
  PAYMENT_MODE: 'demo',          // 'demo' | 'razorpay' (see README)
  PRICE: { INR: '₹10', USD: '$1' },
  METER_START: 87,
  METER_FLOOR: 5,                // never reaches zero
  METER_CAP: 95,
  CREEP_PER_HOUR: 1,             // meter creeps back up
  ANIM_SECONDS: 6.5
};

// ---------- FAITHS (themes) ----------
const FAITHS = {
  hindu:    { name:'Hindu',     emoji:'🪔', meter:'Sins',   c:['#120a2e','#ff7a18','#ffd36b'], line:'Diyas float down the Ganga, carrying your burdens away.', end:'Om Shanti. May peace be with you.' },
  christian:{ name:'Christian', emoji:'🕯️', meter:'Sins',   c:['#0b0b1a','#5b6cff','#ffe29a'], line:'A candle is lit. Light falls through the stained glass.', end:'Go in peace. You are loved.' },
  muslim:   { name:'Muslim',    emoji:'🌙', meter:'Sins',   c:['#050b2a','#2a5bd7','#f6e7a8'], line:'Light rises under the crescent as your dua ascends.', end:'May Allah grant you peace.' },
  sikh:     { name:'Sikh',      emoji:'☬',  meter:'Sins',   c:['#1a0f00','#d9961a','#ffe08a'], line:'Golden light ripples across the still sarovar.', end:'Waheguru. Chardi Kala.' },
  buddhist: { name:'Buddhist',  emoji:'🪷', meter:'Sins',   c:['#04202a','#e8789a','#ffe3ee'], line:'A lotus opens on still water. Let it go.', end:'May you be free and at peace.' },
  atheist:  { name:'Atheist / Secular', emoji:'🌅', meter:'Guilt', c:['#05061a','#ff9a4a','#ffe9b8'], line:'Night gives way to sunrise. A clean slate.', end:'Reset. Start fresh.' },
  other:    { name:'Other / Spiritual', emoji:'✨', meter:'Weight', c:['#0d0a24','#8a5bff','#7be0d0'], line:'Soft light gathers and lifts what you carry.', end:'Peace to you.' }
};

// ---------- STATE ----------
const KEY = 'cleanse.v1';
let S = load();
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) return s; } catch (e) {}
  return { user: null, faith: null, meter: CONFIG.METER_START, last: Date.now(), streak: 0, lastDay: '', total: 0 };
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
const $ = id => document.getElementById(id);
const today = () => new Date().toDateString();

function currentMeter() {
  const hrs = (Date.now() - S.last) / 36e5;
  return Math.min(CONFIG.METER_CAP, Math.round(S.meter + hrs * CONFIG.CREEP_PER_HOUR));
}

// ---------- NAV ----------
function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  $(id).classList.add('active');
  window.scrollTo(0, 0);
}
function applyTheme() {
  const f = FAITHS[S.faith];
  if (!f) return;
  const r = document.documentElement.style;
  r.setProperty('--c1', f.c[0]); r.setProperty('--c2', f.c[1]); r.setProperty('--c3', f.c[2]); r.setProperty('--bg', f.c[0]);
}

// ---------- LOGIN ----------
$('btnOtp').onclick = () => {
  const n = $('inName').value.trim(), p = $('inPhone').value.replace(/\D/g, '');
  if (!n) return ($('loginErr').textContent = 'Please enter your name.');
  if (p.length < 10) return ($('loginErr').textContent = 'Enter a valid 10-digit number.');
  $('loginErr').textContent = '';
  $('loginStep1').classList.add('hidden');
  $('loginStep2').classList.remove('hidden');
};
$('btnLogin').onclick = () => {
  if ($('inOtp').value !== '1234') return ($('loginErr').textContent = 'Wrong OTP (demo OTP is 1234).');
  S.user = { name: $('inName').value.trim(), phone: $('inPhone').value.replace(/\D/g, '') };
  save();
  start();
};
$('btnLogout').onclick = () => { S.user = null; save(); location.reload(); };

// ---------- FAITH PICK ----------
function buildFaiths() {
  const g = $('faithGrid');
  g.innerHTML = '';
  Object.entries(FAITHS).forEach(([k, f]) => {
    const b = document.createElement('button');
    b.innerHTML = '<span>' + f.emoji + '</span>' + f.name;
    b.onclick = () => { S.faith = k; save(); applyTheme(); home(); };
    g.appendChild(b);
  });
}
$('btnChange').onclick = () => show('s-faith');

// ---------- HOME ----------
function setRing(m) {
  const C = 502.65;
  $('ringFg').style.strokeDashoffset = C * (1 - m / 100);
  $('ringFg').style.stroke = 'hsl(' + Math.round(120 * (1 - m / 100)) + ',80%,58%)';
  $('meterNum').textContent = Math.round(m);
}
function home() {
  const f = FAITHS[S.faith];
  applyTheme();
  const m = currentMeter();
  $('hello').textContent = 'Hello, ' + S.user.name + ' ' + f.emoji;
  $('meterLabel').textContent = f.meter;
  $('homeLine').textContent = f.line;
  $('stStreak').textContent = S.streak;
  $('stTotal').textContent = S.total;
  setRing(m);
  if (S.faith === 'hindu' && typeof hinduHome === 'function') hinduHome(); else $('diyaWrap').classList.add('hidden');
  show('s-home');
}
$('btnCleanse').onclick = () => $('payModal').classList.remove('hidden');

// ---------- PAYMENT ----------
let cur = 'INR', meth = 'UPI';
document.querySelectorAll('#curSeg button').forEach(b => b.onclick = () => {
  cur = b.dataset.cur;
  document.querySelectorAll('#curSeg button').forEach(x => x.classList.toggle('on', x === b));
  $('btnPay').textContent = 'Pay ' + CONFIG.PRICE[cur];
});
document.querySelectorAll('#methSeg button').forEach(b => b.onclick = () => {
  meth = b.dataset.m;
  document.querySelectorAll('#methSeg button').forEach(x => x.classList.toggle('on', x === b));
});
$('btnPay').textContent = 'Pay ' + CONFIG.PRICE[cur];
$('btnPayCancel').onclick = () => $('payModal').classList.add('hidden');

// Replace the body of this function to go live (see README: Razorpay).
function startPayment(currency, method) {
  return new Promise((resolve, reject) => {
    if (CONFIG.PAYMENT_MODE === 'demo') return setTimeout(resolve, 1200);
    reject(new Error('Payment mode not configured'));
  });
}
$('btnPay').onclick = async () => {
  const b = $('btnPay');
  b.disabled = true; b.textContent = 'Processing…';
  try {
    await startPayment(cur, meth);
    $('payModal').classList.add('hidden');
    runCleanse();
  } catch (e) {
    alert('Payment failed: ' + e.message);
  }
  b.disabled = false; b.textContent = 'Pay ' + CONFIG.PRICE[cur];
};

// ---------- CLEANSE ----------
let after = 0, before = 0, drop = 0;
function runCleanse() {
  before = currentMeter();
  drop = 8 + Math.floor(Math.random() * 7);
  after = Math.max(CONFIG.METER_FLOOR, before - drop);
  drop = before - after;
  S.meter = after; S.last = Date.now(); S.total += 1;
  const t = today(), y = new Date(Date.now() - 864e5).toDateString();
  if (S.lastDay !== t) { S.streak = S.lastDay === y ? S.streak + 1 : 1; S.lastDay = t; }
  save();
  if (S.faith === 'hindu' && typeof playRitual === 'function') playRitual(result);
  else playScene(S.faith, result);
}

// ---------- RESULT ----------
function result() {
  const f = FAITHS[S.faith];
  $('shEmoji').textContent = f.emoji;
  $('shBig').textContent = drop > 0 ? 'Let go of ' + drop + '%' : 'Already at peace';
  $('shText').textContent = f.end;
  $('shFrom').textContent = before + '%';
  $('shTo').textContent = after + '%';
  $('copyMsg').textContent = '';
  show('s-result');
}
$('btnCopy').onclick = async () => {
  const f = FAITHS[S.faith];
  const txt = f.emoji + ' I let go of ' + drop + '% of my ' + f.meter.toLowerCase() + ' today (' + before + '% → ' + after + '%). ' + S.streak + '-day streak. Try Cleanse 🙏';
  try { await navigator.clipboard.writeText(txt); $('copyMsg').textContent = 'Copied! Paste it in WhatsApp or Instagram.'; }
  catch (e) { $('copyMsg').textContent = txt; }
};
$('btnAgain').onclick = home;

// ---------- SCENES ----------
const cv = $('cv'), ctx = cv.getContext('2d');
let W = 0, H = 0, raf = 0;
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const STARS = Array.from({ length: 90 }, () => ({ x: rnd(), y: rnd() * 0.7, r: rnd() * 1.6 + 0.3, p: rnd() * 6 }));
const lerp = (a, b, t) => a + (b - a) * t;
function hex(h) { return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); }
function mix(a, b, t) { const A = hex(a), B = hex(b); return 'rgb(' + A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',') + ')'; }
function grad(c0, c1) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function glow(x, y, r, col, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
function stars(a, tm) { ctx.fillStyle = '#fff'; STARS.forEach(s => { ctx.globalAlpha = a * (0.5 + 0.5 * Math.sin(tm * 2 + s.p)); ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, 7); ctx.fill(); }); ctx.globalAlpha = 1; }
function rise(col, p, tm, n) { for (let i = 0; i < n; i++) { const ph = (tm * 0.12 + i / n) % 1; const x = W * ((i * 37 % 100) / 100) + Math.sin(tm + i) * 14; glow(x, H * (1 - ph), 14 + (i % 4) * 4, col, Math.sin(ph * Math.PI) * 0.7 * Math.min(1, p * 3)); } }
function water(y, col, tm) { ctx.fillStyle = col; ctx.fillRect(0, y, W, H - y); ctx.strokeStyle = 'rgba(255,255,255,.12)'; for (let k = 0; k < 9; k++) { ctx.beginPath(); for (let x = 0; x <= W; x += 8) { const yy = y + 14 + k * 16 + Math.sin(x / 38 + tm * 1.3 + k) * 4; x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } ctx.stroke(); } }
function ripples(cx, cy, col, tm, n) { for (let i = 0; i < n; i++) { const ph = (tm * 0.25 + i / n) % 1; ctx.strokeStyle = col; ctx.globalAlpha = (1 - ph) * 0.6; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, cy, ph * W * 0.5, ph * W * 0.12, 0, 0, 7); ctx.stroke(); } ctx.globalAlpha = 1; ctx.lineWidth = 1; }
function flame(x, y, s, tm) { glow(x, y - s, s * 3, '#ffb347', 0.8); ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.ellipse(x, y - s, s * 0.45, s * (1 + 0.12 * Math.sin(tm * 12 + x)), 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.ellipse(x, y - s * 0.8, s * 0.2, s * 0.55, 0, 0, 7); ctx.fill(); }

const SCENES = {
  hindu(p, tm) {
    grad('#120a2e', '#ff7a18'); glow(W / 2, H * 0.5, W * 0.7, '#ffb347', 0.35);
    const wy = H * 0.55; water(wy, 'rgba(20,10,60,.75)', tm);
    for (let i = 0; i < 9; i++) {
      const x = ((i * 0.13 + p * 0.5 + 0.05) % 1.1) * W - W * 0.05, y = wy + 24 + (i % 4) * 48 + Math.sin(tm * 1.5 + i) * 4;
      ctx.fillStyle = '#8a4b1e'; ctx.beginPath(); ctx.ellipse(x, y, 22, 8, 0, 0, Math.PI); ctx.fill(); flame(x, y - 2, 9, tm + i);
    }
  },
  christian(p, tm) {
    grad('#0b0b1a', '#1b1740'); const cols = ['#e04a5a', '#4a8be0', '#e0c04a', '#4ae09a', '#a04ae0'];
    for (let i = 0; i < 5; i++) { const x = W * (0.2 + i * 0.15); ctx.fillStyle = cols[i]; ctx.globalAlpha = 0.5 * Math.min(1, p * 2); ctx.beginPath(); ctx.moveTo(x - 20, 40); ctx.lineTo(x + 20, 40); ctx.lineTo(W / 2 + (x - W / 2) * 0.2 + 30, H * 0.8); ctx.lineTo(W / 2 + (x - W / 2) * 0.2 - 30, H * 0.8); ctx.fill(); }
    ctx.globalAlpha = 1; ctx.fillStyle = '#f3e9d2'; ctx.fillRect(W / 2 - 12, H * 0.72, 24, H * 0.12); flame(W / 2, H * 0.72, 16, tm); rise('#ffe29a', p, tm, 14);
  },
  muslim(p, tm) {
    grad('#050b2a', '#1b2a6b'); stars(1, tm); const cx = W * 0.62, cy = H * 0.28, r = Math.min(W, H) * 0.12;
    glow(cx, cy, r * 3, '#f6e7a8', 0.4); ctx.fillStyle = '#f6e7a8'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    ctx.fillStyle = mix('#050b2a', '#1b2a6b', cy / H); ctx.beginPath(); ctx.arc(cx + r * 0.45, cy - r * 0.1, r * 0.85, 0, 7); ctx.fill();
    ctx.fillStyle = '#0a1240'; ctx.fillRect(0, H * 0.8, W, H * 0.2); ctx.beginPath(); ctx.arc(W * 0.3, H * 0.8, W * 0.14, Math.PI, 0); ctx.fill(); ctx.fillRect(W * 0.55, H * 0.55, 10, H * 0.25);
    rise('#f6e7a8', p, tm, 16);
  },
  sikh(p, tm) {
    grad('#1a0f00', '#4a2d05'); glow(W / 2, H * 0.5, W * 0.8, '#ffc94a', 0.4); const wy = H * 0.62;
    ctx.fillStyle = '#d9961a'; ctx.beginPath(); ctx.arc(W / 2, wy - 30, W * 0.16, Math.PI, 0); ctx.fill(); ctx.fillRect(W / 2 - W * 0.2, wy - 30, W * 0.4, 30);
    ctx.fillStyle = 'rgba(10,6,0,.75)'; ctx.fillRect(0, wy, W, H - wy); ctx.globalAlpha = 0.3; ctx.fillStyle = '#d9961a'; ctx.beginPath(); ctx.arc(W / 2, wy + 30, W * 0.16, 0, Math.PI); ctx.fill(); ctx.globalAlpha = 1;
    ripples(W / 2, wy + 50, '#ffe08a', tm, 5); rise('#ffe08a', p, tm, 10);
  },
  buddhist(p, tm) {
    grad('#04202a', '#0a4a52'); stars(0.4, tm); const wy = H * 0.55; water(wy, 'rgba(2,30,40,.8)', tm); ripples(W / 2, wy + 40, '#bff', tm, 4);
    const open = Math.min(1, p * 1.6), cx = W / 2, cy = wy + 30;
    for (let layer = 0; layer < 2; layer++) for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + layer * 0.31; ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.45); ctx.rotate(a);
      const len = (46 + layer * 20) * (0.3 + 0.7 * open); ctx.translate(0, -len * 0.55);
      ctx.fillStyle = layer ? '#e8789a' : '#ffc3d6'; ctx.globalAlpha = 0.92; ctx.beginPath(); ctx.ellipse(0, 0, 13 + 6 * open, len * 0.6, 0, 0, 7); ctx.fill(); ctx.restore();
    }
    ctx.globalAlpha = 1; glow(cx, cy - 8, 40, '#ffe3ee', 0.7 * open);
  },
  atheist(p, tm) {
    const e = Math.min(1, p * 1.2); grad(mix('#05061a', '#3a6fb0', e), mix('#0a0c2a', '#ffb870', e)); stars(1 - e, tm);
    const sy = lerp(H * 0.85, H * 0.5, e); glow(W / 2, sy, W * 0.6, '#ffd89a', 0.6 * e); ctx.fillStyle = '#fff1c8'; ctx.beginPath(); ctx.arc(W / 2, sy, 38, 0, 7); ctx.fill();
    ctx.fillStyle = mix('#05061a', '#16345a', e); ctx.fillRect(0, H * 0.62, W, H * 0.38); ctx.globalAlpha = 0.4 * e; ctx.fillStyle = '#ffd89a'; ctx.fillRect(W / 2 - 18, H * 0.62, 36, H * 0.2); ctx.globalAlpha = 1;
  },
  other(p, tm) {
    grad('#0d0a24', '#17104a'); const c = ['#8a5bff', '#7be0d0', '#ff7ac8'];
    for (let i = 0; i < 6; i++) glow(W * (0.5 + 0.35 * Math.sin(tm * 0.5 + i * 1.3)), H * (0.5 + 0.3 * Math.cos(tm * 0.4 + i * 2)), W * 0.4, c[i % 3], 0.35);
    stars(0.8, tm); rise('#fff', p, tm, 14);
  }
};

function resize() { const d = window.devicePixelRatio || 1; W = innerWidth > 480 ? 480 : innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cv.style.width = W + 'px'; ctx.setTransform(d, 0, 0, d, 0, 0); }
function playScene(faith, done) {
  show('s-anim'); resize();
  const f = FAITHS[faith], fn = SCENES[faith] || SCENES.other, text = $('animText');
  text.textContent = f.line; text.style.opacity = 1;
  const t0 = performance.now();
  cancelAnimationFrame(raf);
  (function frame(now) {
    const tm = (now - t0) / 1000, p = Math.min(1, tm / CONFIG.ANIM_SECONDS);
    ctx.clearRect(0, 0, W, H); fn(p, tm);
    if (p > 0.82) text.textContent = f.end;
    if (p >= 1) return done();
    raf = requestAnimationFrame(frame);
  })(t0);
}

// ---------- START ----------
function start() {
  buildFaiths();
  if (!S.user) return show('s-login');
  if (!S.faith) return show('s-faith');
  home();
}
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
start();
