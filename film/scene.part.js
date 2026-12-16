// ════ SCENE ═════════════════════════════════════════════════════════════════
// "The Door in the Tree". Three worlds on side-view stages; a camera {x, y, z} looks at world coordinates.
// Everything below is a function of t. Times are in FILM.md; picture and sound both read the data here.

const OUT = '#3a2a26';
const shade = (h, k) => rgba(mix(hex(h), [0, 0, 0], 1 - k));
const tint = (h, c, k) => rgba(mix(hex(h), hex(c), k));
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function inked(fill, lw = 5) { ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke(); ctx.fillStyle = fill; ctx.fill(); }
function circ(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); }
function ell(x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, TAU); }
const seg = (t, a, b) => clamp((t - a) / (b - a));

// ─── scene clock ────────────────────────────────────────────────────────────
const T_VILLAGE = 29.4, T_VDOOR = 64, T_HOME = 69.4;
const WHITE = [[27.8, 29.4, 30.6], [67.8, 69.4, 70.6]];               // whiteouts through the door: rise, peak (cut), fall

// ─── the four kids and the grown-ups ────────────────────────────────────────
const KIDS = [
  { skin: '#f3cba8', hair: '#7a4528', style: 'pony',  top: '#ffd23f', bottom: '#4f74b3', shoe: '#e0524a', coat: true, h: 1.0 },
  { skin: '#c88f66', hair: '#2b1d14', style: 'short', top: '#ef5a3c', bottom: '#34466b', shoe: '#f4f4f4', cap: '#d7263d', h: .9 },
  { skin: '#8a5636', hair: '#1c120c', style: 'curly', top: '#fbf3e3', bottom: '#4caf50', shoe: '#f4a261', overall: '#4caf50', h: .96 },
  { skin: '#f6d8bf', hair: '#e9b949', style: 'tuft',  top: '#3d8bfd', bottom: '#8b6b4a', shoe: '#40404a', glasses: true, h: 1.05 },
];
const ADULT = (o) => Object.assign({ h: 1.32, headScale: .8, robe: true, bottom: '#6b4a32', shoe: '#7a5532' }, o);
const WORKERS = [
  ADULT({ skin: '#b67a52', hair: '#2a1a10', style: 'short', top: '#e4cf9f', band: '#b5452f' }),
  ADULT({ skin: '#9c6644', hair: '#21150d', style: 'short', top: '#d8b878', band: '#3f6fa0', beardDark: true }),
  ADULT({ skin: '#c48a60', hair: '#2a1a10', style: 'short', top: '#ead9b0', band: '#c9822f' }),
];
const POTTER = ADULT({ skin: '#a8714b', hair: '#2b1b12', style: 'short', top: '#c46a3c', band: '#f0d58a' });
const CARPENTER = ADULT({ skin: '#b98160', hair: '#efeae0', style: 'bald', top: '#7b8a4a', beard: '#f3efe6' });
for (const d of [...KIDS, ...WORKERS, POTTER, CARPENTER]) {
  d.topB = shade(d.top, .78); d.bottomB = shade(d.bottom, .78); d.skinB = shade(d.skin, .85); d.shoeB = shade(d.shoe, .8);
}

function limb(x0, y0, a1, l1, a2, l2, w, col) {          // angles from straight down, positive swings toward +x (forward)
  const x1 = x0 + Math.sin(a1) * l1, y1 = y0 + Math.cos(a1) * l1, x2 = x1 + Math.sin(a2) * l2, y2 = y1 + Math.cos(a2) * l2;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = OUT; ctx.lineWidth = w + 8; ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
  return [x2, y2, a2];
}
function leg(d, back, hipY, a, knee) {
  const [x, y] = limb(0, hipY, a, 50, a - knee, 50, 27, back ? d.bottomB : d.bottom);
  ell(x + 9, y + 2, 21, 12); inked(back ? d.shoeB : d.shoe, 4.5);
}
function arm(d, back, a, bend) {
  const [x, y] = limb(0, -170, a, 44, a + bend, 40, 21, back ? d.topB : d.top);
  circ(x, y, 11.5); inked(back ? d.skinB : d.skin, 4);
}
// p: { x, y, s, face, phase, amp, jump, armF, armB, kick, sit, sitLegs, lean, mouth, look, blink, wave, alpha, push }
function drawChar(d, p) {
  const s = (p.s ?? 1) * d.h, amp = p.amp ?? 0, ph = p.phase ?? 0, sit = p.sit ?? 0;
  ctx.save();
  ctx.globalAlpha = p.alpha ?? 1;
  ctx.translate(p.x, p.y - (p.jump ?? 0));
  ctx.scale(s * (p.face ?? 1), s);
  ctx.rotate(p.lean ?? 0);
  const bob = -Math.abs(Math.cos(ph)) * 6 * Math.min(amp, 1) + (p.bob ?? 0);
  ctx.translate(0, bob);
  const swing = Math.sin(ph) * .62 * Math.min(amp, 1.5);
  const hipY = -100 + sit * (p.sitLegs === 'hang' ? 40 : 66);
  // legs: thigh angle and knee bend
  const hang = p.sitLegs === 'hang';
  const lF = lerp(swing + (p.kick ?? 0) * 1.15, 1.5, sit), kF = lerp(Math.max(0, Math.cos(ph)) * .85 * Math.min(amp, 1.4), hang ? 1.25 : .15, sit);
  const lB = lerp(-swing, hang ? 1.35 : 1.42, sit), kB = lerp(Math.max(0, -Math.cos(ph)) * .85 * Math.min(amp, 1.4), hang ? 1.1 : .1, sit);
  // arms: swing opposite the legs unless posed
  const wave = p.wave ? Math.sin(p.wave * 14) * .35 : 0;
  const aF = p.armF ?? -swing * .9, aB = p.armB ?? swing * .9;
  ctx.save(); ctx.translate(-6, 0); arm(d, true, aB, .35); ctx.restore();
  leg(d, true, hipY, lB, kB);
  if (!d.robe) leg(d, false, hipY, lF, kF);
  else { ctx.save(); leg(d, false, hipY, lF, kF); ctx.restore(); }
  // torso
  if (d.robe) {
    ctx.beginPath(); ctx.moveTo(-36, -196); ctx.quadraticCurveTo(-40, -110, -50, hipY + 62 - sit * 20);
    ctx.lineTo(54, hipY + 62 - sit * 20); ctx.quadraticCurveTo(44, -110, 38, -196); ctx.closePath(); inked(d.top);
    ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,.1)'; ctx.fillRect(-70, -200, 50, 300);
    ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(18, -200, 40, 300); ctx.restore();
    if (d.band) { ctx.fillStyle = d.band; ctx.fillRect(-38, -118, 80, 12); }
  } else {
    const bot = d.coat ? -72 : -88;
    ctx.beginPath(); ctx.moveTo(-34, -194); ctx.quadraticCurveTo(-38, -140, d.coat ? -46 : -38, bot);
    ctx.lineTo(d.coat ? 50 : 42, bot); ctx.quadraticCurveTo(42, -140, 38, -194); ctx.closePath(); inked(d.top);
    ctx.save(); ctx.clip();
    if (d.overall) {
      ctx.fillStyle = d.overall; ctx.fillRect(-40, -130, 90, 60); rr(-16, -165, 44, 40, 6); ctx.fill();
      ctx.strokeStyle = shade(d.overall, .7); ctx.lineWidth = 3; ctx.strokeRect(-10, -158, 32, 22);
      circ(-10, -160, 4); ctx.fillStyle = '#ffd166'; ctx.fill(); circ(24, -160, 4); ctx.fill();
    }
    if (d.coat) { ctx.strokeStyle = shade(d.top, .75); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(20, -190); ctx.lineTo(24, bot); ctx.stroke();
      for (const y of [-160, -130, -100]) { circ(30, y, 4); ctx.fillStyle = shade(d.top, .7); ctx.fill(); } }
    ctx.fillStyle = 'rgba(0,0,0,.1)'; ctx.fillRect(-70, -200, 46, 140);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(22, -200, 30, 140);
    ctx.restore();
  }
  drawHead(d, p);
  arm(d, false, aF + wave, p.armF !== undefined && p.armF > 1.2 ? .15 : .35);
  ctx.restore();
}
function hairCap(d, poly) {
  ctx.save(); ctx.beginPath(); poly.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.clip();
  circ(-2, -4, 66); inked(d.hair, 5); ctx.restore();
}
function drawHead(d, p) {
  const hs = d.headScale ?? 1, blink = p.blink ?? 0, look = p.look ?? 0, mouth = p.mouth ?? 'smile';
  ctx.save(); ctx.translate(10, -252 + (d.robe ? 20 : 0)); ctx.rotate(p.tilt ?? 0); ctx.scale(hs, hs);
  // back hair
  if (d.style === 'pony') { const sw = Math.sin((p.phase ?? 0) * 2) * .25 * Math.min(p.amp ?? 0, 1);
    ctx.save(); ctx.translate(-58, -6); ctx.rotate(.55 + sw); ell(-8, 30, 22, 40); inked(d.hair); ctx.restore(); }
  if (d.style === 'curly') for (let i = 0; i < 9; i++) { const a = PI * .6 + i * .27; circ(Math.cos(a) * 60 - 6, Math.sin(a) * -60 - 2, 22); inked(d.hair, 4.5); }
  // neck, ear, head
  ctx.fillStyle = d.skinB; ctx.fillRect(-12, 40, 24, 28);
  circ(0, 0, 60); inked(d.skin, 5);
  ctx.save(); circ(0, 0, 60); ctx.clip(); circ(-34, 18, 50); ctx.fillStyle = 'rgba(80,30,20,.1)'; ctx.fill();
  circ(26, -30, 30); ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fill(); ctx.restore();
  // hair on top
  if (d.style === 'pony') hairCap(d, [[-90, 50], [-90, -90], [80, -90], [70, -34], [30, -40], [4, -30], [-20, -6], [-34, 30], [-44, 60]]);
  if (d.style === 'short') hairCap(d, [[-90, 40], [-90, -90], [80, -90], [64, -36], [30, -38], [-18, -18], [-34, 20], [-46, 40]]);
  if (d.style === 'curly') { hairCap(d, [[-90, 50], [-90, -90], [80, -90], [72, -38], [36, -46], [0, -30], [-26, 0], [-38, 40]]);
    for (let i = 0; i < 6; i++) { circ(-40 + i * 20, -56 + Math.abs(i - 2.5) * 6, 17); ctx.fillStyle = d.hair; ctx.fill(); } }
  if (d.style === 'tuft') { hairCap(d, [[-90, 40], [-90, -90], [80, -90], [70, -36], [34, -40], [-12, -24], [-30, 14], [-44, 40]]);
    ctx.beginPath(); ctx.moveTo(-18, -58); ctx.quadraticCurveTo(-14, -92, 14, -84); ctx.quadraticCurveTo(-2, -78, 8, -62); ctx.closePath(); inked(d.hair, 4.5); }
  if (d.style === 'bald') { ctx.save(); circ(0, 0, 60); ctx.clip(); ctx.fillStyle = d.hair; ctx.fillRect(-70, -8, 34, 40); ctx.restore(); }
  // ear
  circ(-14, 6, 12); inked(d.skin, 4); circ(-14, 6, 5); ctx.fillStyle = 'rgba(120,50,40,.25)'; ctx.fill();
  if (d.band) { ctx.save(); circ(0, 0, 61); ctx.clip(); ctx.fillStyle = d.band; ctx.save(); ctx.rotate(-.12); ctx.fillRect(-70, -38, 140, 13); ctx.restore(); ctx.restore(); }
  // eyes
  const ey = -4, ex = [24, 48];
  for (const [i, x] of ex.entries()) {
    const sc = i ? .9 : 1, open = 1 - blink;
    if (open < .2) { ctx.beginPath(); ctx.moveTo(x - 7, ey); ctx.quadraticCurveTo(x, ey + 4, x + 7, ey); ctx.strokeStyle = OUT; ctx.lineWidth = 4; ctx.stroke(); continue; }
    const big = mouth === 'o' ? 1.15 : 1;
    ell(x + look * 3, ey, 8 * sc * big, 10.5 * sc * big * open); ctx.fillStyle = '#2a1d1a'; ctx.fill();
    circ(x + look * 3 + 2.5, ey - 4 * open, 3 * sc); ctx.fillStyle = '#fff'; ctx.fill();
  }
  // brows
  ctx.strokeStyle = shade(d.hair === '#efeae0' ? '#a9a39a' : d.hair, .9); ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  const br = mouth === 'o' ? -26 : -20;
  for (const x of ex) { ctx.beginPath(); ctx.moveTo(x - 8, br + 2); ctx.quadraticCurveTo(x, br - 3, x + 8, br + 1); ctx.stroke(); }
  // cheek, nose
  circ(30, 18, 10); ctx.fillStyle = 'rgba(240,110,110,.32)'; ctx.fill();
  ctx.beginPath(); ctx.arc(60, 8, 7, -1.2, 1.6); ctx.strokeStyle = shade(d.skin, .7); ctx.lineWidth = 3.5; ctx.stroke();
  // beard
  if (d.beard) { ctx.beginPath(); ctx.moveTo(-10, 16); ctx.quadraticCurveTo(10, 90, 44, 70); ctx.quadraticCurveTo(64, 56, 58, 20);
    ctx.quadraticCurveTo(40, 34, 26, 30); ctx.quadraticCurveTo(8, 34, -10, 16); inked(d.beard, 4.5); }
  if (d.beardDark) { ctx.save(); circ(0, 0, 60); ctx.clip(); ctx.beginPath(); ctx.moveTo(-14, 14); ctx.quadraticCurveTo(20, 76, 62, 28);
    ctx.lineTo(62, 70); ctx.lineTo(-14, 70); ctx.fillStyle = 'rgba(40,25,18,.55)'; ctx.fill(); ctx.restore(); }
  // mouth
  ctx.lineCap = 'round';
  if (mouth === 'open') { ctx.beginPath(); ctx.moveTo(26, 26); ctx.quadraticCurveTo(40, 30, 54, 24); ctx.quadraticCurveTo(44, 52, 30, 40); ctx.closePath(); inked('#8c2f2f', 3.5);
    ctx.save(); ctx.clip(); circ(40, 46, 9); ctx.fillStyle = '#e8737a'; ctx.fill(); ctx.restore(); }
  else if (mouth === 'o') { ell(40, 32, 6, 8); inked('#7a2a2a', 3.5); }
  else { ctx.beginPath(); ctx.moveTo(28, 26); ctx.quadraticCurveTo(40, 38, 54, 24); ctx.strokeStyle = OUT; ctx.lineWidth = 4.5; ctx.stroke(); }
  // glasses
  if (d.glasses) { ctx.strokeStyle = '#3a3a48'; ctx.lineWidth = 4;
    for (const [i, x] of ex.entries()) { circ(x, ey, i ? 13 : 14.5); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(ex[0] + 14, ey - 2); ctx.lineTo(ex[1] - 13, ey - 2); ctx.moveTo(ex[0] - 14, ey - 2); ctx.lineTo(-6, -2); ctx.stroke(); }
  // cap
  if (d.cap) { ctx.save(); ctx.beginPath(); ctx.arc(-2, -6, 64, PI * 1.06, PI * 1.98); ctx.quadraticCurveTo(0, -30, -66, -20); ctx.closePath(); inked(d.cap, 5);
    ell(52, -26, 40, 10, .08); inked(shade(d.cap, .85), 4.5); circ(-4, -68, 6); ctx.fillStyle = shade(d.cap, .7); ctx.fill(); ctx.restore(); }
  // rim light from the key (behind the head, upper back)
  ctx.save(); circ(0, 0, 60); ctx.clip(); ctx.beginPath(); ctx.arc(0, 0, 58, PI * 1.05, PI * 1.55); ctx.strokeStyle = 'rgba(255,240,200,.55)'; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
  ctx.restore();
}
function shadowAt(x, y, s, jump = 0, a = .2) { ell(x, y + 2, 62 * s * (1 - clamp(jump / 400) * .5), 13 * s, 0); ctx.fillStyle = `rgba(40,30,20,${a * (1 - clamp(jump / 300) * .6)})`; ctx.fill(); }

// a mover: position from keys, and walking from the distance travelled (pure in t)
function walker(keys, t, stride = 40) {
  const x = keyed(t, keys), v = (keyed(t + .04, keys) - keyed(t - .04, keys)) / .08;
  return { x, phase: x / stride, amp: clamp(Math.abs(v) / 170, 0, 1.45), v };
}

// ─── props ──────────────────────────────────────────────────────────────────
function drawBall(x, y, r, rot) {
  ctx.save(); ctx.translate(x, y); circ(0, 0, r); inked('#e63946', 4.5);
  ctx.save(); ctx.clip(); ctx.rotate(rot);
  ctx.fillStyle = '#fff4e0'; ctx.fillRect(-r, -r * .22, r * 2, r * .44);
  ctx.restore();
  ctx.save(); circ(0, 0, r); ctx.clip(); circ(-r * .35, -r * .4, r * .45); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
  circ(r * .3, r * .5, r * .9); ctx.fillStyle = 'rgba(80,0,0,.12)'; ctx.fill(); ctx.restore();
  ctx.restore();
}
function drawCloud(x, y, s, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(255,255,255,.95)';
  for (const [cx, cy, r] of [[-70, 10, 42], [-20, -12, 58], [40, -4, 50], [90, 14, 36], [10, 22, 44]]) { circ(cx, cy, r); ctx.fill(); }
  ctx.fillStyle = 'rgba(150,180,220,.18)'; ell(10, 46, 120, 16); ctx.fill();
  ctx.restore();
}
const TREE_LEAVES = table(46, 301, r => ({ a: r() * TAU, d: Math.sqrt(r()), s: .55 + r() * .5, ph: r() * 9 }));
const BARK = table(14, 77, r => ({ x: (r() - .5) * 2, l: .4 + r() * .5, y: r() }));
function drawTree(x, gy, t, pal) {
  // trunk: wide roots narrowing into two big limbs
  ctx.beginPath();
  ctx.moveTo(x - 210, gy + 6); ctx.quadraticCurveTo(x - 140, gy - 30, x - 125, gy - 160);
  ctx.quadraticCurveTo(x - 110, gy - 330, x - 190, gy - 520); ctx.lineTo(x - 90, gy - 560);
  ctx.quadraticCurveTo(x - 30, gy - 430, x, gy - 440); ctx.quadraticCurveTo(x + 40, gy - 450, x + 110, gy - 580);
  ctx.lineTo(x + 200, gy - 540); ctx.quadraticCurveTo(x + 110, gy - 330, x + 128, gy - 160);
  ctx.quadraticCurveTo(x + 140, gy - 30, x + 220, gy + 6); ctx.closePath();
  const g = ctx.createLinearGradient(x - 200, 0, x + 200, 0);
  g.addColorStop(0, shade(pal.bark, .72)); g.addColorStop(.55, pal.bark); g.addColorStop(1, tint(pal.bark, '#ffe0b0', .25));
  inked(g, 6);
  ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(50,25,15,.28)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const b of BARK) { const bx = x + b.x * 120, by = gy - 40 - b.y * 380; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + 10, by - 40 * b.l, bx - 4, by - 90 * b.l); ctx.stroke(); }
  ctx.restore();
  // canopy: dark mass, then lit clusters
  const cx = x, cy = gy - 700, sway = Math.sin(t * .8) * 4;
  for (const pass of [0, 1, 2]) for (const L of TREE_LEAVES) {
    const lx = cx + Math.cos(L.a) * L.d * 430 + sway * L.d, ly = cy + Math.sin(L.a) * L.d * 230 - pass * 14;
    const r = (pass === 2 ? 52 : 92) * L.s;
    circ(lx + (pass === 2 ? -10 : 0), ly - (pass === 2 ? 18 : 0), r);
    ctx.fillStyle = pass === 0 ? shade(pal.leaf, .62) : pass === 1 ? pal.leaf : tint(pal.leaf, '#fff6c0', .32);
    if (pass === 0) { ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(); }
    if (pass !== 2 || L.ph > 4.5) ctx.fill();
  }
}
// an arched wooden door in a trunk; open 0..1 swings it on its left hinge; glow 0..1 lights the gaps and the world around it
function drawDoor(x, gy, open, glow, t) {
  const w = 120, h = 172, l = x - w / 2, top = gy - h;
  const arch = () => { ctx.beginPath(); ctx.moveTo(l, gy); ctx.lineTo(l, top + w / 2); ctx.arc(x, top + w / 2, w / 2, PI, 0); ctx.lineTo(l + w, gy); ctx.closePath(); };
  arch(); ctx.lineWidth = 16; ctx.strokeStyle = '#5a3620'; ctx.stroke();
  // inside: the other world's light
  arch(); const g = ctx.createRadialGradient(x, gy - 70, 10, x, gy - 70, 140);
  g.addColorStop(0, '#fffbe8'); g.addColorStop(.5, '#ffe58a'); g.addColorStop(1, '#ffb347');
  ctx.fillStyle = glow > .05 ? g : '#2a1810'; ctx.fill();
  if (glow > .05) { ctx.save(); arch(); ctx.clip(); ctx.globalAlpha = .5 * glow;
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * .7; ctx.beginPath(); ctx.moveTo(x, gy - 70); ctx.arc(x, gy - 70, 200, a, a + .18); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); }
    ctx.restore(); }
  // the panel, foreshortened as it swings open
  const pw = w * Math.cos(open * 1.35);
  ctx.save(); ctx.beginPath(); ctx.moveTo(l, gy); ctx.lineTo(l, top + w / 2); ctx.arc(x, top + w / 2, w / 2, PI, 0); ctx.lineTo(l + w, gy); ctx.closePath(); ctx.clip();
  ctx.translate(l, 0); ctx.scale(Math.max(.02, pw / w), 1); ctx.translate(-l, 0);
  arch(); ctx.fillStyle = open > .02 ? '#6e4426' : '#8b5a2b'; ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,10,.5)'; ctx.lineWidth = 4;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(l + i * w / 4, top + 6); ctx.lineTo(l + i * w / 4, gy); ctx.stroke(); }
  ctx.fillStyle = '#4a2c18'; ctx.fillRect(l + 6, top + 60, w - 12, 10); ctx.fillRect(l + 6, gy - 50, w - 12, 10);
  circ(l + w - 22, gy - 82, 8); inked('#f2c14e', 3.5);
  ctx.restore();
  arch(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
  // light leaking out of the gaps
  if (glow > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = glow * (open > .05 ? 1 : .8);
    arch(); ctx.lineWidth = 5; ctx.strokeStyle = '#ffd86b'; ctx.shadowColor = '#ffcf4a'; ctx.shadowBlur = 24; ctx.stroke(); ctx.restore(); }
}
function doorGlow(x, y, glow, r = 520) {                        // light spilling onto the world (additive), drawn after the characters
  if (glow <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,214,120,${.55 * glow})`); g.addColorStop(.35, `rgba(255,180,80,${.22 * glow})`); g.addColorStop(1, 'rgba(255,160,60,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
// a solid wheel of three planks, a batten and a hub
function drawWheel(x, y, r, rot, dark = 0, wood = '#b07a45') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  circ(0, 0, r); inked(dark ? shade(wood, .6) : wood, 5);
  ctx.save(); circ(0, 0, r); ctx.clip();
  ctx.strokeStyle = 'rgba(60,30,15,.5)'; ctx.lineWidth = 3.5;
  for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * r * .34, -r); ctx.lineTo(k * r * .34, r); ctx.stroke(); }
  ctx.fillStyle = dark ? 'rgba(0,0,0,.25)' : shade(wood, .75); ctx.fillRect(-r, -r * .12, r * 2, r * .24);
  ctx.strokeStyle = 'rgba(255,230,190,.25)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, r - 7, PI * 1.1, PI * 1.6); ctx.stroke();
  ctx.restore();
  circ(0, 0, r * .17); inked(dark ? '#3d2614' : '#6b4226', 4);
  ctx.restore();
}

// ─── backgrounds ────────────────────────────────────────────────────────────
let CAM = { x: 0, y: 0, z: 1 };
function applyCam(f = 1) {
  const z = 1 + (CAM.z - 1) * f;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-CAM.x * f, -CAM.y);
}
const CLOUDS = table(9, 41, r => ({ x: -600 + r() * 5200, y: 120 + r() * 260, s: .6 + r() * .7, v: 6 + r() * 8 }));
const FLOWERS = table(160, 55, r => ({ x: -1200 + r() * 7200, d: r(), c: ['#ff6b8b', '#ffd23f', '#ffffff', '#b388ff', '#ff9f43'][(r() * 5) | 0], s: .7 + r() * .6 }));
const TUFTS = table(260, 66, r => ({ x: -1200 + r() * 7200, d: r(), h: 10 + r() * 16 }));
function gyGarden(x, home) { return home ? 860 + clamp((x - 2700) / 1600) * 480 : 860; }
function drawGarden(t, home) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, home ? '#7fb8e8' : '#86cdf7'); sky.addColorStop(.6, home ? '#ffd9a0' : '#d7f0ff'); sky.addColorStop(1, home ? '#ffe9c2' : '#f2fbff');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // sun
  const sx = home ? 300 : 1620, sy = home ? 300 : 150;
  const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 300);
  sg.addColorStop(0, 'rgba(255,250,220,1)'); sg.addColorStop(.18, 'rgba(255,240,180,.9)'); sg.addColorStop(1, 'rgba(255,230,160,0)');
  ctx.fillStyle = sg; ctx.fillRect(sx - 300, sy - 300, 600, 600);
  // clouds (screen-anchored, slow parallax)
  applyCam(.15);
  for (const c of CLOUDS) drawCloud(c.x + t * c.v, c.y + (CAM.y - 560) * .85, c.s, .9);
  // far hills
  for (const [f, col, base, amp, seed] of [[.3, home ? '#a9c98a' : '#9fd39a', 690, 60, 1], [.55, home ? '#8fbd6c' : '#7ec46e', 745, 45, 2]]) {
    applyCam(f); ctx.beginPath(); ctx.moveTo(-3000, 1400);
    for (let x = -3000; x <= 9000; x += 40) ctx.lineTo(x, base + Math.sin(x * .0021 + seed) * amp + Math.sin(x * .0057 + seed * 3) * amp * .4);
    ctx.lineTo(9000, 1400); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  }
  applyCam(1);
  // hedge and fence along the back of the lawn
  for (let x = -1200; x < 2700; x += 110) { circ(x, 742 + Math.sin(x) * 6, 70); ctx.fillStyle = '#5da84a'; ctx.fill(); }
  for (let x = -1200; x < 2700; x += 110) { circ(x + 30, 720 + Math.cos(x) * 8, 40); ctx.fillStyle = '#7cc35a'; ctx.fill(); }
  ctx.fillStyle = '#f7efe1'; ctx.strokeStyle = 'rgba(58,42,38,.55)'; ctx.lineWidth = 3;
  for (let x = -1200; x < 2650; x += 64) { ctx.beginPath(); ctx.moveTo(x, 800); ctx.lineTo(x, 712); ctx.lineTo(x + 14, 696); ctx.lineTo(x + 28, 712); ctx.lineTo(x + 28, 800); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.fillRect(-1200, 730, 3850, 12); ctx.fillRect(-1200, 770, 3850, 12);
  // lawn
  ctx.beginPath(); ctx.moveTo(-1500, 2200);
  for (let x = -1500; x <= 7000; x += 50) ctx.lineTo(x, gyGarden(x, home) - 66);
  ctx.lineTo(7000, 2200); ctx.closePath();
  const lg = ctx.createLinearGradient(0, 780, 0, 1500); lg.addColorStop(0, home ? '#8cc65a' : '#86cc5c'); lg.addColorStop(1, home ? '#5e9c3c' : '#5aa63e');
  ctx.fillStyle = lg; ctx.fill();
  if (home) { ctx.fillStyle = 'rgba(255,190,90,.10)'; ctx.fill(); }
}
function drawGardenFront(t, home) {
  for (const f of FLOWERS) { const y = gyGarden(f.x, home) - 50 + f.d * 210; if (f.d < .25) continue;
    ctx.save(); ctx.translate(f.x, y); ctx.scale(f.s, f.s); ctx.fillStyle = f.c;
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; circ(Math.cos(a) * 7, Math.sin(a) * 7, 6); ctx.fill(); }
    circ(0, 0, 4.5); ctx.fillStyle = '#ffb703'; ctx.fill(); ctx.restore(); }
  ctx.strokeStyle = '#4e9636'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const g of TUFTS) { const y = gyGarden(g.x, home) - 40 + g.d * 260, sw = Math.sin(t * 1.5 + g.x) * 3;
    ctx.beginPath(); ctx.moveTo(g.x - 6, y); ctx.lineTo(g.x - 9 + sw, y - g.h); ctx.moveTo(g.x, y); ctx.lineTo(g.x + sw, y - g.h * 1.3); ctx.moveTo(g.x + 6, y); ctx.lineTo(g.x + 10 + sw, y - g.h); ctx.stroke(); }
}
const SAND = table(220, 91, r => ({ x: -800 + r() * 6000, y: r(), s: 2 + r() * 4 }));
const REEDS = table(120, 92, r => ({ x: -800 + r() * 6000, h: 50 + r() * 70, l: (r() - .5) * .4 }));
const PALMS = [[-180, 1.0], [880, .85], [1980, 1.1], [2900, .9], [3900, 1.05], [4700, .95]];
const HOUSES = [[150, 260, 170], [600, 220, 140], [1640, 300, 180], [2950, 260, 160], [3550, 240, 190], [4200, 280, 150]];
function drawPalm(x, gy, s, t) {
  ctx.save(); ctx.translate(x, gy); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-18, 0); ctx.quadraticCurveTo(-30, -200, 10, -400); ctx.lineTo(30, -400); ctx.quadraticCurveTo(-4, -200, 18, 0); ctx.closePath(); inked('#9a6b42', 5);
  ctx.strokeStyle = 'rgba(60,35,20,.4)'; ctx.lineWidth = 3;
  for (let y = -30; y > -390; y -= 28) { ctx.beginPath(); ctx.moveTo(-16 + (y / -400) * 20, y); ctx.lineTo(14 + (y / -400) * 20, y - 6); ctx.stroke(); }
  for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i - 3) * .48 + Math.sin(t * .9 + i) * .04;
    ctx.save(); ctx.translate(20, -402); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(80, -30, 170, 30); ctx.quadraticCurveTo(80, 0, 0, 10); ctx.closePath(); inked(i % 2 ? '#5e9a3a' : '#6fae45', 4);
    ctx.restore(); }
  ctx.restore();
}
function drawHouse(x, gy, w, h) {
  rr(x, gy - h, w, h, 10); inked('#c98f5c', 5);
  ctx.save(); rr(x, gy - h, w, h, 10); ctx.clip();
  ctx.strokeStyle = 'rgba(110,60,30,.25)'; ctx.lineWidth = 3;
  for (let y = gy - h + 26; y < gy; y += 26) for (let bx = x + ((y / 26) % 2) * 22; bx < x + w; bx += 44) ctx.strokeRect(bx, y, 44, 26);
  ctx.fillStyle = 'rgba(255,220,170,.2)'; ctx.fillRect(x + w * .65, gy - h, w * .35, h);
  ctx.restore();
  rr(x + w * .38, gy - h * .55, w * .24, h * .55, [w * .12, w * .12, 0, 0]); inked('#4a2a18', 4);
  ctx.fillStyle = '#8a5a34'; for (let i = 0; i < 4; i++) { rr(x + 10 + i * (w - 30) / 3, gy - h + 12, 14, 14, 3); ctx.fill(); }
  ctx.fillStyle = '#b88050'; ctx.fillRect(x - 8, gy - h - 6, w + 16, 12);
}
function drawVillage(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#7aa7d8'); sky.addColorStop(.45, '#f7c58f'); sky.addColorStop(.75, '#ffd9a0'); sky.addColorStop(1, '#ffe8bd');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // low sun with a halo; brighter while the cart rolls
  const flare = env(t, 58, 60, 63, 64.5);
  const sx = 1500 - (CAM.x - 1200) * .04, sy = 470;
  const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 520 + flare * 200);
  sg.addColorStop(0, '#fffbe6'); sg.addColorStop(.12, 'rgba(255,236,170,.95)'); sg.addColorStop(.4, `rgba(255,190,110,${.35 + flare * .25})`); sg.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
  applyCam(.12); for (const c of CLOUDS) drawCloud(c.x * .8 + t * c.v * .5, c.y + 40, c.s * .8, .55);
  // far hills and a stepped temple on the horizon
  applyCam(.3);
  ctx.beginPath(); ctx.moveTo(-3000, 1400);
  for (let x = -3000; x <= 9000; x += 40) ctx.lineTo(x, 700 + Math.sin(x * .0017) * 40 + Math.sin(x * .005) * 14);
  ctx.lineTo(9000, 1400); ctx.closePath(); ctx.fillStyle = '#e8b98a'; ctx.fill();
  ctx.fillStyle = '#d9a477';
  for (let i = 0; i < 4; i++) ctx.fillRect(1150 - 170 + i * 45, 640 - i * 38, 340 - i * 90, 40);
  ctx.fillRect(1130, 520, 40, 26);
  // river
  applyCam(.6);
  const rg = ctx.createLinearGradient(0, 760, 0, 830); rg.addColorStop(0, '#6fbfbf'); rg.addColorStop(1, '#3f8f95');
  ctx.fillStyle = rg; ctx.fillRect(-3000, 752, 12000, 90);
  ctx.strokeStyle = 'rgba(255,240,200,.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 60; i++) { const x = -1500 + i * 160 + ((t * 30 + i * 37) % 160), y = 768 + (i % 4) * 16; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 36, y); ctx.stroke(); }
  ctx.strokeStyle = '#7f9a3e'; ctx.lineWidth = 4;
  for (const r of REEDS) { ctx.beginPath(); ctx.moveTo(r.x, 760); ctx.quadraticCurveTo(r.x + r.l * 40, 760 - r.h * .6, r.x + r.l * 70 + Math.sin(t + r.x) * 4, 760 - r.h); ctx.stroke(); }
  // houses and palms behind the path
  applyCam(.85);
  for (const [x, w, h] of HOUSES) drawHouse(x, 860, w, h);
  for (const [x, s] of PALMS) drawPalm(x, 866, s, t);
  applyCam(1);
  // the sand path
  const gg = ctx.createLinearGradient(0, 850, 0, 1300); gg.addColorStop(0, '#f0d39b'); gg.addColorStop(1, '#d9b072');
  ctx.fillStyle = gg; ctx.fillRect(-2000, 846, 9000, 900);
  ctx.fillStyle = 'rgba(150,100,50,.18)'; for (const s of SAND) { circ(s.x, 860 + s.y * 360, s.s); ctx.fill(); }
}

// ─── text ───────────────────────────────────────────────────────────────────
const LINES = [
  { t0: 15.6, t1: 19.6, text: 'דלת קטנה... בתוך העץ?' },
  { t0: 31.6, t1: 41.2, text: 'פעם, כדי להזיז דברים כבדים, גלגלו אותם על בולי עץ' },
  { t0: 43.4, t1: 51.2, text: 'גם הקדרים השתמשו בגלגל: לסובב חימר' },
  { t0: 53.6, t1: 62.6, text: 'לפני יותר מ-5,000 שנה חיברו שני גלגלים עם מוט, וכך נולדה העגלה' },
];
const TITLE = { t0: 85.8, t1: 89.6, text: 'הגלגל: המצאה בת יותר מ-5,000 שנה' };
function setLine(text, px, maxW) {                                    // white rounded type with a soft brown outline, baked once at SS×
  const font = `800 ${px}px Rubik, sans-serif`;
  const [, mx] = canvas(8, 8); mx.font = font;
  const lines = balanced(mx, text, maxW), lh = px * 1.3, pad = px * .6, w = maxW + pad * 2, h = lines.length * lh + pad * 2;
  const [c, x] = canvas(Math.ceil(w * SS), Math.ceil(h * SS)); x.scale(SS, SS);
  x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.lineJoin = 'round';
  lines.forEach((l, i) => { const y = pad + lh * (i + .5);
    x.shadowColor = 'rgba(40,20,10,.45)'; x.shadowBlur = 18 * SS; x.shadowOffsetY = 4 * SS;
    x.strokeStyle = '#4a2a1c'; x.lineWidth = px * .24; x.strokeText(l, w / 2, y);
    x.shadowColor = 'transparent'; x.fillStyle = '#fffaf0'; x.fillText(l, w / 2, y); });
  return { c, w, h };
}
let textReady = false;
const textCache = new Map();
const sprite = (l, px, mw) => { if (!textCache.has(l)) textCache.set(l, setLine(l.text, px, mw)); return textCache.get(l); };
function drawText(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (const l of LINES) { if (t < l.t0 - .05 || t > l.t1 + .7) continue;
    const sp = sprite(l, 54, 1300), out = 1 - smooth((t - l.t1) / .6);
    drawRise(sp, W / 2, H * .935 - sp.h, easeIO((t - l.t0) / .9), out); }
  if (t > TITLE.t0 - .05) { const sp = sprite(TITLE, 92, 1500); drawRise(sp, W / 2, H * .17, easeIO((t - TITLE.t0) / 1.1), 1); }
}

// ─── GARDEN (0 – 29.4) ──────────────────────────────────────────────────────
const P = [600, 790, 1060, 1320];                                      // where the kids play
const TREE_X = 2350, DOOR_GY = 860;
// the ball: pieces of flight; each piece bounces with the listed heights (first = the kick's arc)
const BALL = [
  { t0: 0.0,  t1: 3.9,  x0: 120,  x1: 835,  hs: [300, 190, 110, 50, 18] },
  { t0: 4.6,  t1: 5.5,  x0: 835,  x1: 1105, hs: [70], by: 1 },
  { t0: 6.0,  t1: 7.0,  x0: 1105, x1: 1275, hs: [95], by: 2 },
  { t0: 7.5,  t1: 8.9,  x0: 1275, x1: 645,  hs: [230, 40], by: 3 },
  { t0: 9.6,  t1: 10.6, x0: 645,  x1: 835,  hs: [80], by: 0 },
  { t0: 10.9, t1: 11.7, x0: 835,  x1: 1365, hs: [50, 16], by: 1 },
  { t0: 11.8, t1: 12.9, x0: 1365, x1: 2330, hs: [430], by: 3 },
  { t0: 12.9, t1: 13.6, x0: 2330, x1: 2430, hs: [40, 12] },
];
const BALL_R = 30;
function ballAt(t) {
  let pc = BALL[0];
  for (const b of BALL) if (t >= b.t0) pc = b;
  const u = seg(t, pc.t0, pc.t1);
  const x = lerp(pc.x0, pc.x1, pc === BALL[BALL.length - 1] ? 1 - (1 - u) * (1 - u) : u);
  const w = pc.hs.map(h => Math.sqrt(h)), tot = w.reduce((a, b) => a + b, 0);
  let acc = 0, y = 0;
  if (u < 1) for (let i = 0; i < w.length; i++) { const a = acc / tot, b = (acc + w[i]) / tot; if (u <= b) { const k = (u - a) / (b - a); y = pc.hs[i] * 4 * k * (1 - k); break; } acc += w[i]; }
  return { x, y: DOOR_GY - BALL_R - y, rot: x / BALL_R, h: y };
}
function ballContacts() {                                             // for the sound: every touch of the ground, and every kick
  const out = [];
  for (const pc of BALL) { const w = pc.hs.map(h => Math.sqrt(h)), tot = w.reduce((a, b) => a + b, 0); let acc = 0;
    if (pc.by !== undefined) out.push({ t: pc.t0, kick: true });
    for (let i = 0; i < w.length; i++) { acc += w[i]; out.push({ t: pc.t0 + (pc.t1 - pc.t0) * acc / tot, h: pc.hs[i] }); } }
  return out.filter(c => c.t < 13.7);
}
const ENTER_ORDER = [1, 0, 2, 3];
const TREE_SPOTS = [2150, 2232, 2480, 2575];
function gardenKids(t) {
  const enter = [[[0, -420], [1.0, -420], [4.3, P[0]]], [[0, -250], [.9, -250], [4.0, P[1]]], [[0, -330], [1.3, -330], [4.5, P[2]]], [[0, -520], [1.6, -520], [5.2, P[3]]]];
  const toTree = [[13.4, 16.6], [13.3, 16.9], [13.6, 17.3], [13.5, 17.6]];
  const ball = ballAt(t);
  return KIDS.map((d, i) => {
    const keys = [...enter[i], [toTree[i][0], P[i]], [toTree[i][1], TREE_SPOTS[i]]];
    const j = ENTER_ORDER.indexOf(i), te = 24.2 + j * .85;
    keys.push([te, TREE_SPOTS[i]], [te + .7, TREE_X + (i === 1 ? -4 : 4)]);
    const m = walker(keys, t);
    let face = t < 13.2 && t > 4 ? (ball.x - m.x > -8 ? 1 : -1) : (m.v < -20 ? -1 : 1);
    if (t > 17.6 && t < te) face = m.x < TREE_X ? 1 : -1;
    const p = { x: m.x, y: DOOR_GY, s: 1, face, phase: m.phase, amp: m.amp, mouth: 'smile' };
    // kicks: the passer swings the front leg
    for (const b of BALL) if (b.by === i) p.kick = Math.max(p.kick ?? 0, env(t, b.t0 - .25, b.t0, b.t0 + .05, b.t0 + .3) * (b === BALL[6] ? 1.3 : 1));
    if (t > 4 && t < 11.8 && i === 2) p.jump = Math.max(0, Math.sin(seg(t, 8.0, 8.55) * PI)) * 70;
    if (t > 4.5 && t < 11.7 && Math.sin(t * 2.3 + i * 1.7) > .55) p.mouth = 'open';
    if (t > 11.9 && t < 15) p.mouth = 'o';
    if (t >= 15 && t < 24) p.mouth = t > 21 ? 'open' : 'o';
    if (t > 7.6 && t < 8.9 && i === 0) p.armF = -.6;
    // the knock (red cap): three raps from 18.9
    if (i === 1 && t > 18.5 && t < 20.3) { const k = seg(t, 18.5, 18.8) * (1 - seg(t, 20.0, 20.3)); p.armF = lerp(-swingOf(m), 1.75 + Math.max(0, Math.sin((t - 18.9) * TAU / .35)) * .3, k); p.face = 1; }
    if (t > 21.6 && t < te && (i === 0 || i === 3)) p.armF = 2.6 * env(t, 21.6, 22.0, 23.2, 23.6);   // "come on!"
    p.look = Math.sin(t * .7 + i) * .5;
    p.blink = blinkAt(t, i);
    // stepping into the light: smaller and gone
    const fade = seg(t, te + .55, te + 1.05);
    if (fade > 0) { p.s = 1 - fade * .35; p.alpha = 1 - fade; p.y = DOOR_GY - fade * 6; }
    return p;
  });
}
const swingOf = m => Math.sin(m.phase) * .62 * Math.min(m.amp, 1.5) * .9;
function blinkAt(t, i) { const per = 3.1 + i * .7, k = ((t + i * 1.3) % per) / per; return k > .965 ? 1 : 0; }
function camGarden(t) {
  if (t < 12.2) return { x: keyed(t, [[0, 330], [2.6, 690], [4.6, 960]]), y: keyed(t, [[0, 770], [4.6, 560]]), z: keyed(t, [[0, 1.85], [2.2, 1.6], [4.6, 1]], true) };
  return { x: keyed(t, [[12.2, 960], [14.4, 1750], [17.2, 2330], [26.6, 2345], [29.4, TREE_X]]),
           y: keyed(t, [[12.2, 560], [17.2, 610], [26.6, 640], [29.4, DOOR_GY - 82]]),
           z: keyed(t, [[12.2, 1], [17.2, 1.18], [26.6, 1.24], [29.4, 11]], true) };
}
function doorGarden(t) {
  const open = easeIO(seg(t, 20.3, 21.6));
  const glow = t < 14 ? 0 : Math.max(.18 + .12 * Math.sin(t * 3) * (1 - open), 0) * smooth(seg(t, 14, 15.5)) + open * .82;
  return { open, glow };
}
function drawGardenScene(t) {
  CAM = camGarden(t);
  drawGarden(t, false);
  const ball = ballAt(t), kids = gardenKids(t), dg = doorGarden(t);
  if (t > 12.3) drawBall(ball.x, ball.y, BALL_R, ball.rot);
  drawTree(TREE_X, DOOR_GY, t, { bark: '#8a5a3c', leaf: '#5fae4a' });
  drawDoor(TREE_X, DOOR_GY, dg.open, dg.glow, t);
  for (const p of kids) shadowAt(p.x, DOOR_GY, p.s, p.jump ?? 0, .2 * (p.alpha ?? 1));
  if (t <= 12.3) shadowAt(ball.x, DOOR_GY, .5, ball.h, .22);
  // the kid stepping through is drawn first (furthest in)
  const order = [0, 1, 2, 3].sort((a, b) => (kids[b].alpha ?? 1) - (kids[a].alpha ?? 1));
  for (const i of order) drawChar(KIDS[i], kids[i]);
  if (t <= 12.3) drawBall(ball.x, ball.y, BALL_R, ball.rot);
  doorGlow(TREE_X, DOOR_GY - 80, dg.glow * (.5 + .5 * dg.open), 560);
  drawGardenFront(t, false);
}

// ─── VILLAGE (29.4 – 69.4) ──────────────────────────────────────────────────
const VDOOR_X = 380, VG = 880;
const STONE0 = 1150, LOG_R = 22;
const stoneX = t => STONE0 + 240 * smooth(seg(t, 30.4, 41.6)) + Math.sin(seg(t, 30.4, 41.6) * PI * 10) * 4;
// logs: rolling under the sledge at half its speed; log A drops out behind and is rolled to the front by two kids
function logXs(t) {
  const d = stoneX(t) - STONE0;
  const a = d < 100 ? STONE0 - 100 + d / 2 : keyed(t, [[36.4, STONE0 - 50], [39.9, 1545]]);
  return [a, STONE0 + 20 + d / 2, STONE0 + 140 + d / 2];
}
const CART0 = 3920, WHEEL_R = 70;
const cartX = t => keyed(t, [[57, CART0], [58.2, CART0 + 40], [64, 4760]]);
function villageKids(t) {
  return KIDS.map((d, i) => {
    let keys, face = 1, p;
    if (t < T_VDOOR) {
      const te = 29.6 + i * .35;
      const watch = [820, 900, 975, 1045][i];
      keys = [[te, VDOOR_X], [te + .9, [560, 640, 720, 800][i]], [32.0 + i * .2, [560, 640, 720, 800][i]], [34.0 + i * .2, watch]];
      if (i >= 2) keys.push([36.0, watch], [36.4, i === 2 ? 1030 : 990], [39.9, i === 2 ? 1480 : 1440], [40.6, i === 2 ? 1480 : 1440]);
      keys.push([41.6 + i * .15, i < 2 ? watch : (i === 2 ? 1480 : 1440)], [44.0 + i * .15, [2580, 2662, 3060, 3135][i]]);
      keys.push([52.0 + i * .12, [2580, 2662, 3060, 3135][i]], [54.0 + i * .12, [3550, 3630, 3710, 3785][i]]);
      const m = walker(keys, t);
      face = m.v < -20 ? -1 : 1;
      p = { x: m.x, y: VG, s: 1, face, phase: m.phase, amp: m.amp, mouth: 'smile', look: 0 };
      // tumbling out of the door
      const pop = seg(t, te - .05, te + .3); p.alpha = pop; p.jump = Math.sin(seg(t, te, te + .9) * PI) * 60;
      if (t < te - .05) p.alpha = 0;
      // watching the stone, then pushing the log (bent, arms forward)
      if (t > 32 && t < 42) p.mouth = (t > 36.4 && t < 40 && i >= 2) ? 'open' : 'o';
      if (i >= 2 && t > 36.3 && t < 40.1) { p.lean = .3 * env(t, 36.3, 36.6, 39.8, 40.1); p.armF = p.armB = 1.45 * env(t, 36.3, 36.6, 39.8, 40.1); }
      if (t > 40.2 && t < 41.8 && i >= 2) { p.jump = Math.max(0, Math.sin(seg(t, 40.3, 40.8) * PI)) * 50; p.armF = 2.8 * env(t, 40.2, 40.4, 41.2, 41.6); p.mouth = 'open'; }
      // at the potter: lean in and stare
      if (t > 44 && t < 52) { face = i < 2 ? 1 : -1; p.face = face; p.mouth = 'o'; p.look = 1; p.lean = .08 * env(t, 44.4, 45, 51, 51.8); }
      // at the carpenter, then pushing the cart
      if (t > 54 && t < 57.4) { p.face = 1; p.mouth = t > 56.3 ? 'open' : 'o'; }
      if (t >= 57.4) {
        const cx = cartX(t), slot = [[-190, 1], [-255, 1], [-200, 0], [-266, 0]][i];
        const pushKeys = [[57.4, [3550, 3630, 3710, 3785][i]], [57.9, CART0 + slot[0]]];
        const m2 = t < 57.9 ? walker(pushKeys, t) : { x: cx + slot[0], phase: (cx + slot[0]) / 40, amp: clamp((cartX(t + .04) - cartX(t - .04)) / .08 / 150, 0, 1.4) };
        Object.assign(p, { x: m2.x, phase: m2.phase, amp: m2.amp, face: 1, mouth: 'open', lean: .32, armF: 1.4, armB: 1.35, back: slot[1] });
      }
    } else {
      // shot B: running back to the door, a wave goodbye, in one by one
      const stop = 560 + i * 80, tin = 66.1 + i * .55;
      keys = [[64, 1300 + i * 110], [64.9, stop], [tin - .05, stop], [tin + .5, VDOOR_X + 6]];
      const m = walker(keys, t);
      p = { x: m.x, y: VG, s: 1, face: t > 64.9 && t < tin ? 1 : -1, phase: m.phase, amp: m.amp, mouth: 'open' };
      if (t > 64.9 && t < tin) { p.armF = 2.7; p.wave = t; }
      const fade = seg(t, tin + .35, tin + .85);
      if (fade > 0) { p.s = 1 - fade * .35; p.alpha = 1 - fade; }
    }
    p.blink = blinkAt(t, i);
    return p;
  });
}
function camVillage(t) {
  if (t >= T_VDOOR) return { x: keyed(t, [[64, 760], [67.6, 620], [69.4, VDOOR_X]]), y: keyed(t, [[64, 610], [67.6, 640], [69.4, VG - 82]]), z: keyed(t, [[64, 1.1], [67.6, 1.2], [69.4, 11]], true) };
  if (t >= 57.4) { const x = t < 58.6 ? keyed(t, [[57.4, 3830], [58.6, cartX(58.6) - 120]]) : cartX(t) - 120; return { x, y: keyed(t, [[57.4, 610], [58.6, 600]]), z: keyed(t, [[57.4, 1.1], [60, 1.0]]) }; }
  return { x: keyed(t, [[29.4, VDOOR_X + 160], [31.4, 640], [33.4, 1150], [41.6, 1320], [43.8, 2820], [51.8, 2840], [54.0, 3830]]),
           y: keyed(t, [[29.4, VG - 82], [30.6, 640], [33.4, 570], [41.6, 575], [43.8, 640], [51.8, 640], [54, 610]]),
           z: keyed(t, [[29.4, 6], [30.6, 1.25], [33.4, 1.0], [41.6, 1.0], [43.8, 1.28], [51.8, 1.3], [54, 1.1]], true) };
}
function drawSledge(t) {
  const sx = stoneX(t), base = VG - LOG_R * 2;
  logXs(t).forEach(x => { ctx.save(); ctx.translate(x, VG - LOG_R); ctx.rotate((x - STONE0) / LOG_R);
    circ(0, 0, LOG_R); inked('#a87447', 4.5); circ(0, 0, LOG_R * .6); ctx.strokeStyle = 'rgba(70,35,15,.5)'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(LOG_R * .8, 0); ctx.stroke(); ctx.restore(); });
  rr(sx - 160, base - 22, 320, 22, 6); inked('#8a5a34', 4.5);
  ctx.beginPath(); ctx.moveTo(sx - 130, base - 22); ctx.lineTo(sx - 118, base - 222); ctx.lineTo(sx + 112, base - 214); ctx.lineTo(sx + 128, base - 22); ctx.closePath();
  const g = ctx.createLinearGradient(sx - 130, 0, sx + 130, 0); g.addColorStop(0, '#a89a8a'); g.addColorStop(1, '#d8cbb8'); inked(g, 5);
  ctx.strokeStyle = 'rgba(70,60,50,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx - 60, base - 200); ctx.lineTo(sx - 40, base - 150); ctx.lineTo(sx - 70, base - 100); ctx.moveTo(sx + 50, base - 60); ctx.lineTo(sx + 80, base - 90); ctx.stroke();
  return { ropeX: sx + 160, ropeY: base - 14 };
}
function workers(t) {
  const sx = stoneX(t), v = (stoneX(t + .04) - stoneX(t - .04)) / .08;
  return WORKERS.map((d, i) => { const x = sx + 300 + i * 92;
    return { x, y: VG, s: 1, face: 1, phase: x / 30, amp: clamp(v / 30, .2, .8), lean: .34, armF: -.95, armB: -.75, mouth: 'smile', blink: blinkAt(t, i + 5) }; });
}
function drawPotter(t) {
  const x = 2840, y = VG;
  // awning on poles
  ctx.fillStyle = '#7a5232'; for (const px of [2570, 3160]) { rr(px - 8, y - 450, 16, 450, 4); inked('#8a5f3a', 4); }
  ctx.beginPath(); ctx.moveTo(2520, y - 440); ctx.lineTo(3210, y - 455); ctx.lineTo(3190, y - 405); ctx.lineTo(2540, y - 395); ctx.closePath(); inked('#d8b66a', 5);
  ctx.strokeStyle = 'rgba(120,80,30,.4)'; ctx.lineWidth = 3; for (let k = 2550; k < 3190; k += 22) { ctx.beginPath(); ctx.moveTo(k, y - 440); ctx.lineTo(k - 4, y - 398); ctx.stroke(); }
  // pots drying
  for (const [px, s] of [[2615, 1], [2650, .8], [3120, .9]]) { ctx.save(); ctx.translate(px, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-18, 0); ctx.quadraticCurveTo(-34, -40, -12, -62); ctx.lineTo(12, -62); ctx.quadraticCurveTo(34, -40, 18, 0); ctx.closePath(); inked('#c0703f', 4); ctx.restore(); }
  // the wheel: a low turned disc on a post, spun by the potter
  rr(x - 14, y - 96, 28, 96, 6); inked('#7a5232', 4.5);
  const spin = t * 7.5, rx = 92, ry = 20, top = y - 104;
  ell(x, top + 8, rx, ry); inked('#6b4226', 4.5);
  ell(x, top, rx, ry); inked('#9c6a40', 4.5);
  for (let k = 0; k < 8; k++) { const a = spin + k * TAU / 8, sn = Math.sin(a); if (sn < -.2) continue;
    circ(x + Math.cos(a) * rx * .8, top + sn * ry * .8, 4); ctx.fillStyle = `rgba(60,30,15,${.25 + .35 * sn})`; ctx.fill(); }
  // the pot rising on it
  const grow = smooth(seg(t, 43.5, 50.5)), ph = 34 + grow * 70, bw = 30 + grow * 10;
  ctx.beginPath(); ctx.moveTo(x - bw, top); ctx.bezierCurveTo(x - bw - 26 * grow, top - ph * .45, x - 12, top - ph * .8, x - 16, top - ph);
  ctx.lineTo(x + 16, top - ph); ctx.bezierCurveTo(x + 12, top - ph * .8, x + bw + 26 * grow, top - ph * .45, x + bw, top); ctx.closePath(); inked('#b8693a', 4.5);
  ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,220,180,.4)'; ctx.lineWidth = 3;
  for (let k = 0; k < 5; k++) { const yy = top - 10 - k * ph / 5 - ((t * 40) % (ph / 5)); ctx.beginPath(); ctx.ellipse(x, yy, bw + 6, 4, 0, 0, PI); ctx.stroke(); }
  ctx.restore();
}
function potterPose(t) { return { x: 2975, y: VG, s: 1, face: -1, sit: 1, sitLegs: 'hang', armF: 1.45 + Math.sin(t * 2) * .05, armB: 1.3, mouth: 'smile', blink: blinkAt(t, 7), look: 1, tilt: .12 }; }
function drawStool(x) { rr(x - 46, VG - 74, 92, 16, 5); inked('#8a5f3a', 4); for (const k of [-34, 26]) { rr(x + k, VG - 60, 10, 60, 3); inked('#7a5232', 3.5); } }
function wheelPose(t) {                                               // the near wheel: in the carpenter's hands, then onto the axle
  const ax = CART0 + 10, ay = VG - WHEEL_R;
  if (t >= 57) { const cx = cartX(t); return { x: cx + 10, y: ay, rot: (cx - CART0) / WHEEL_R }; }
  return { x: keyed(t, [[53.6, 4140], [55.0, 4100], [56.3, ax]]), y: keyed(t, [[53.6, VG - 70], [54.6, VG - 210], [55.4, VG - 200], [56.3, ay]]), rot: keyed(t, [[53.6, 0], [56.3, -1.2]]) };
}
function carpenterPose(t) {
  const w = wheelPose(t), hold = t < 56.4;
  const p = { x: keyed(t, [[53.6, 4240], [55.6, 4140], [57, 4140]]), y: VG, s: 1, face: -1, mouth: t > 57.8 ? 'open' : 'smile', blink: blinkAt(t, 9) };
  const m = walker([[53.6, 4240], [55.6, 4140]], t); p.phase = m.phase; p.amp = m.amp;
  if (hold) { p.armF = p.armB = keyed(t, [[53.6, .4], [54.6, 1.6], [56.3, 1.4]]); p.lean = .1; }
  if (t > 57.8) { p.armF = 1.9; p.armB = 2.7; p.jump = Math.max(0, Math.sin((t - 57.8) * 5)) * 18 * env(t, 57.8, 58, 62, 63); }
  return p;
}
function drawCart(t) {
  const cx = t >= 57 ? cartX(t) : CART0, w = wheelPose(t), wr = t >= 57 ? (cx - CART0) / WHEEL_R : 0;
  drawWheel(cx + 36, VG - WHEEL_R - 16, WHEEL_R, wr, 1);              // far wheel, already on
  ctx.fillStyle = '#5a3a22'; rr(cx - 10, VG - WHEEL_R - 8, 60, 14, 6); ctx.fill();   // axle
  rr(cx - 125, VG - 205, 250, 110, 10); inked('#c08a52', 5);
  ctx.save(); rr(cx - 125, VG - 205, 250, 110, 10); ctx.clip(); ctx.strokeStyle = 'rgba(80,40,15,.35)'; ctx.lineWidth = 3;
  for (let y = VG - 180; y < VG - 95; y += 28) { ctx.beginPath(); ctx.moveTo(cx - 125, y); ctx.lineTo(cx + 125, y); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,230,190,.2)'; ctx.fillRect(cx + 60, VG - 205, 65, 110); ctx.restore();
  if (t < 57) { rr(cx - 135, VG - 140, 14, 140, 4); inked('#7a5232', 3.5); rr(cx + 120, VG - 140, 14, 140, 4); inked('#7a5232', 3.5); }  // blocks it rests on
  return { w, wr };
}
function drawVillageScene(t) {
  CAM = camVillage(t);
  drawVillage(t);
  const shotB = t >= T_VDOOR;
  // the door tree at the left
  const vOpen = shotB ? 1 : 1 - easeIO(seg(t, 31.6, 32.6)) * .0, vGlow = shotB ? 1 : lerp(1, .35, smooth(seg(t, 30.8, 33)));
  drawTree(VDOOR_X, VG, t, { bark: '#9a6a44', leaf: '#6f9a3a' });
  drawDoor(VDOOR_X, VG, vOpen, vGlow, t);
  const kids = villageKids(t);
  if (!shotB) {
    // rollers
    const wk = workers(t);
    for (const p of wk) shadowAt(p.x, VG, 1.3);
    const rope = drawSledge(t);
    for (const [i, p] of wk.entries()) drawChar(WORKERS[i], p);
    ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(rope.ropeX, rope.ropeY);
    for (const p of wk) ctx.lineTo(p.x - 52, p.y - 170); ctx.stroke();
    // potter
    drawPotter(t); drawStool(2985);
    shadowAt(2975, VG, 1.3);
    drawChar(POTTER, potterPose(t));
    // carpenter and the cart
    ctx.fillStyle = '#b07a45'; for (let k = 0; k < 4; k++) { rr(4320 + k * 8, VG - 18 - k * 18, 180, 18, 4); inked(k % 2 ? '#a06a3a' : '#b98250', 3.5); }
    for (const p of kids) if (p.back) { shadowAt(p.x, VG, 1); drawChar(KIDS[kids.indexOf(p)], Object.assign({}, p, { y: VG - 12, s: .95 })); }
    const cp = carpenterPose(t);
    shadowAt(cp.x, VG, 1.3);
    if (t >= 57) drawChar(CARPENTER, cp);
    const c = drawCart(t);
    if (t < 56.4) { drawChar(CARPENTER, cp); drawWheel(c.w.x, c.w.y, WHEEL_R, c.w.rot); }
    else if (t < 57) { drawWheel(c.w.x, c.w.y, WHEEL_R, c.w.rot); drawChar(CARPENTER, cp); }
    else drawWheel(c.w.x, c.w.y, WHEEL_R, c.w.rot);
  }
  for (const [i, p] of kids.entries()) if (!p.back) { if ((p.alpha ?? 1) > .05) shadowAt(p.x, VG, p.s, p.jump ?? 0, .2 * (p.alpha ?? 1)); drawChar(KIDS[i], p); }
  doorGlow(VDOOR_X, VG - 80, vGlow, shotB ? 620 : 520);
  // foreground reeds framing the bottom corners
  ctx.strokeStyle = '#6f8a32'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const r of REEDS) { if ((r.x | 0) % 3) continue; const x = r.x * 1.1, y = VG + 230; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + r.l * 60, y - r.h, x + r.l * 120 + Math.sin(t * 1.2 + r.x) * 6, y - r.h * 1.8); ctx.stroke(); }
}

// ─── HOME (69.4 – 90) ───────────────────────────────────────────────────────
const BUILD_X = 1950;
const homeCart = t => keyed(t, [[78, BUILD_X], [80.4, 2690], [84.4, 4300], [85.3, 4520]]);
const gyH = x => gyGarden(x, true);
function slopeAt(x) { return Math.atan2(gyH(x + 30) - gyH(x - 30), 60); }
function homeKids(t) {
  const out = [], riders = [1, 2];
  const cx = homeCart(t);
  for (let i = 0; i < 4; i++) {
    const te = 69.7 + i * .3, rest = [1760, 1835, 2120, 2195][i];
    let keys = [[te, TREE_X], [te + .9, rest]];
    if (riders.includes(i)) keys.push([77.5, rest], [77.95, BUILD_X + (i === 1 ? -38 : 34)]);
    let m = walker(keys, t), p = { x: m.x, y: gyH(m.x), s: 1, face: m.v < -20 ? -1 : 1, phase: m.phase, amp: m.amp, mouth: 'smile' };
    p.alpha = seg(t, te - .05, te + .25); if (t < te - .05) p.alpha = 0;
    p.jump = Math.sin(seg(t, te, te + .9) * PI) * 50;
    if (t > 71.2 && t < 77.9) { p.face = rest < BUILD_X ? 1 : -1; p.mouth = 'o'; }
    if (t > 73.2 && t < 77.9) p.mouth = Math.sin(t * 3 + i) > 0 ? 'open' : 'smile';
    if (t > 76.9 && t < 77.6) { p.jump = Math.sin(seg(t, 76.9 + i * .05, 77.5) * PI) * 55; p.armF = 2.7; p.mouth = 'open'; }
    if (t >= 77.95) {
      const side = i === 0 ? -160 : -225;
      if (riders.includes(i)) { p.rider = true; p.sit = 1; p.sitLegs = 'hang'; p.mouth = 'open'; p.dx = i === 1 ? -38 : 34; p.face = 1;
        p.armF = t > 80.6 && t < 84.6 ? 2.9 : .9; p.armB = t > 80.6 && t < 84.6 ? 2.6 : .7; }
      else {
        const x = t < 78.2 ? lerp(m.x, cx + side, seg(t, 77.95, 78.2)) : cx + side - (t > 80.4 ? 30 * seg(t, 80.4, 81) : 0);
        const v = (homeCart(t + .04) - homeCart(t - .04)) / .08;
        Object.assign(p, { x, y: gyH(x), phase: x / 44, amp: clamp(v / 150, .3, 1.5), face: 1, mouth: 'open', lean: t < 80.4 ? .3 : .12 });
        if (t < 80.4) { p.armF = 1.4; p.armB = 1.3; } else if (i === 0) p.armF = 2.6;
      }
    }
    if (t >= 85.2) {
      const spot = [4330, 4420, 4650, 4740][i], sit = smooth(seg(t, 85.4 + i * .15, 86.0 + i * .15));
      const x0 = riders.includes(i) ? 4520 + (i === 1 ? -38 : 34) : 4520 - 160 + (i === 3 ? -65 : 0);
      const x = lerp(x0, spot, smooth(seg(t, 85.2, 85.9 + i * .1)));
      Object.assign(p, { x, y: gyH(x), sit, sitLegs: 'ground', rider: false, phase: 0, amp: 0, lean: 0, face: spot < 4520 ? 1 : -1, mouth: 'open',
        jump: Math.sin(seg(t, 85.2, 85.9) * PI) * 40, armF: lerp(.9, .2, sit), armB: .3, bob: sit * Math.abs(Math.sin((t + i) * 9)) * -5, tilt: sit * Math.sin((t + i * .7) * 4.5) * .12 });
    }
    p.blink = blinkAt(t, i);
    out.push(p);
  }
  return out;
}
function camHome(t) {
  if (t < 78) return { x: keyed(t, [[69.4, TREE_X], [70.4, 2200], [72.6, 1980]]), y: keyed(t, [[69.4, 780], [70.4, 640], [72.6, 600]]), z: keyed(t, [[69.4, 6], [70.4, 1.25], [72.6, 1.2]], true) };
  const cx = homeCart(t), k = seg(t, 78, 79);
  const follow = { x: cx + 160, y: gyH(cx) - 300, z: 1.05 };
  if (t < 85.3) return { x: lerp(1980, follow.x, smooth(k)), y: lerp(600, follow.y, smooth(k)), z: lerp(1.2, 1.05, smooth(k)) };
  const e = smooth(seg(t, 85.3, 87.5));
  return { x: lerp(follow.x, 4530, e), y: lerp(follow.y, gyH(4530) - 330, e), z: lerp(1.05, .92, e) };
}
function drawHomeCart(t, kids) {
  const cx = homeCart(t), y = gyH(cx), a = slopeAt(cx), lid = 46, wr = (cx - BUILD_X) / lid;
  const crate = smooth(seg(t, 72.9, 73.4)), drop = (1 - crate) * -500, squash = 1 + Math.sin(seg(t, 73.35, 73.7) * PI) * .12;
  const handle = smooth(seg(t, 74.2, 74.8)), lidF = smooth(seg(t, 75.2, 75.55)), lidB = smooth(seg(t, 75.8, 76.15));
  if (t < 72.9) return;
  ctx.save(); ctx.translate(cx, y); ctx.rotate(a);
  if (lidB > 0) { ctx.save(); ctx.translate(-50 + 26, -lid - 14); ctx.scale(lidB, lidB); drawWheel(0, 0, lid, wr, 1, '#9aa4b0'); ctx.restore();
    ctx.save(); ctx.translate(70 + 26, -lid - 14); ctx.scale(lidB, lidB); drawWheel(0, 0, lid, wr, 1, '#9aa4b0'); ctx.restore(); }
  if (handle > 0) { ctx.fillStyle = '#d9a35a'; rr(-120 - (1 - handle) * 600, -lid - 7, 260, 14, 7); inked('#d9a35a', 3.5); }
  // riders sit in the crate: back wall, kids, front wall
  ctx.save(); ctx.translate(0, drop); ctx.scale(1, 1 / squash); ctx.translate(0, 0);
  const top = -lid - 128;
  rr(-110, top, 220, 112, 8); inked('#d2a46a', 5);
  for (const p of kids) if (p.rider) { const q = Object.assign({}, p, { x: p.dx, y: top + 70, lean: 0 }); drawChar(KIDS[kids.indexOf(p)], q); }
  ctx.beginPath(); ctx.rect(-110, top + 34, 220, 78); inked('#e0b57a', 5);
  ctx.strokeStyle = 'rgba(90,50,20,.4)'; ctx.lineWidth = 3; for (const yy of [top + 60, top + 86]) { ctx.beginPath(); ctx.moveTo(-108, yy); ctx.lineTo(108, yy); ctx.stroke(); }
  ctx.fillStyle = 'rgba(90,50,20,.55)'; ctx.font = '800 26px Rubik, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('★', 0, top + 82);
  ctx.restore();
  if (lidF > 0) for (const lx of [-50, 70]) { ctx.save(); ctx.translate(lx, -lid); ctx.scale(lidF, lidF); drawWheel(0, 0, lid, wr, 0, '#c6ced8'); ctx.restore(); }
  ctx.restore();
  // a sparkle when it is done
  const sp = env(t, 76.7, 76.9, 77.3, 77.8);
  if (sp > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,240,170,${sp})`;
    for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, r = 150 + seg(t, 76.7, 77.8) * 60; ctx.save(); ctx.translate(cx + Math.cos(a) * r, y - 110 + Math.sin(a) * r * .6); ctx.rotate(t * 3);
      ctx.beginPath(); for (let q = 0; q < 8; q++) { const rr2 = q % 2 ? 4 : 16, aa = q / 8 * TAU; ctx.lineTo(Math.cos(aa) * rr2, Math.sin(aa) * rr2); } ctx.fill(); ctx.restore(); } ctx.restore(); }
}
function drawHomeScene(t) {
  CAM = camHome(t);
  drawGarden(t, true);
  const dGlow = 1 - smooth(seg(t, 71.2, 72.6)), dOpen = 1 - easeIO(seg(t, 71.4, 72.4));
  drawTree(TREE_X, DOOR_GY, t, { bark: '#8a5a3c', leaf: '#6aae44' });
  drawDoor(TREE_X, DOOR_GY, dOpen, dGlow, t);
  const kids = homeKids(t), cx = homeCart(t);
  if (t > 72.9) shadowAt(cx, gyH(cx), 1.8);
  for (const [i, p] of kids.entries()) if (!p.rider && (p.alpha ?? 1) > .05) shadowAt(p.x, p.y, 1, p.jump ?? 0);
  drawHomeCart(t, kids);
  for (const [i, p] of kids.entries()) if (!p.rider) drawChar(KIDS[i], p);
  doorGlow(TREE_X, DOOR_GY - 80, dGlow, 560);
  drawGardenFront(t, true);
  // warm evening grade
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,170,80,.35)'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
}

// ─── the frame ──────────────────────────────────────────────────────────────
function whiteout(t) {
  let a = 0;
  for (const [r, p, f] of WHITE) a = Math.max(a, t < p ? smooth(seg(t, r, p)) : 1 - smooth(seg(t, p, f)));
  return a;
}
function drawScene(t) {
  if (t < T_VILLAGE) drawGardenScene(t);
  else if (t < T_HOME) drawVillageScene(t);
  else drawHomeScene(t);
  const wo = whiteout(t);
  if (wo > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0);
    const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * .75);
    g.addColorStop(0, `rgba(255,253,240,${wo})`); g.addColorStop(.6, `rgba(255,236,170,${wo})`); g.addColorStop(1, `rgba(255,205,120,${wo})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (textReady) drawText(t);
}
const SHOTS = [
  { id: 'garden', start: 0, end: T_VILLAGE, readAt: 8, action: 'kids play ball, find the door, step through' },
  { id: 'village', start: T_VILLAGE, end: T_VDOOR, readAt: 60, action: 'rollers, the potter, the first cart' },
  { id: 'goodbye', start: T_VDOOR, end: T_HOME, readAt: 65.5, action: 'wave and back through the door' },
  { id: 'home', start: T_HOME, end: DURATION, readAt: 82, action: 'build a cart, race, title' },
];
const MARKS = [...LINES.map(l => l.t0), TITLE.t0];
// ════ END SCENE ═════════════════════════════════════════════════════════════
