// ─── sound: a score and effects generated from the film's own timeline ─────
const m2f = m => 440 * Math.pow(2, (m - 69) / 12);
function buildScore(ac) {
  const R = rng(4242);
  const master = ac.createGain(); master.gain.value = 1.0;
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = .008; comp.release.value = .25; comp.knee.value = 8;
  master.connect(comp); comp.connect(ac.destination);
  // reverb
  const ir = ac.createBuffer(2, ac.sampleRate * 2.6, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c), r = rng(77 + c); for (let i = 0; i < d.length; i++) d[i] = (r() * 2 - 1) * Math.pow(1 - i / d.length, 2.6); }
  const rev = ac.createConvolver(); rev.buffer = ir; const revG = ac.createGain(); revG.gain.value = .32; rev.connect(revG); revG.connect(master);
  const noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  { const d = noise.getChannelData(0), r = rng(5); for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1; }
  function bus(pan = 0, wet = .25) { const p = ac.createStereoPanner(); p.pan.value = pan; p.connect(master); const s = ac.createGain(); s.gain.value = wet; p.connect(s); s.connect(rev); return p; }
  function envG(t, a, peak, dec, hold = 0) { const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a);
    if (hold) g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(.0001, t + a + hold + dec); return g; }
  function osc(type, f, t0, t1) { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t0); o.start(t0); o.stop(t1); return o; }
  function nz(t0, t1) { const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; s.start(t0, R() * 1.5); s.stop(t1); return s; }
  // instruments
  function pluck(t, f, v, pan = 0, dec = .7) {
    const o = osc('triangle', f, t, t + dec + .1), o2 = osc('sine', f * 2, t, t + dec + .1), lp = ac.createBiquadFilter(); lp.type = 'lowpass';
    lp.frequency.setValueAtTime(3800, t); lp.frequency.exponentialRampToValueAtTime(500, t + dec);
    const g = envG(t, .004, v, dec), g2 = ac.createGain(); g2.gain.value = .3;
    o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(bus(pan, .22));
  }
  function bell(t, f, v, pan = 0, dec = 1.8) {
    const g = envG(t, .003, v, dec), out = bus(pan, .5); g.connect(out);
    osc('sine', f, t, t + dec + .1).connect(g);
    const g2 = envG(t, .002, v * .35, dec * .25); g2.connect(out); osc('sine', f * 4.01, t, t + dec * .3).connect(g2);
    const g3 = envG(t, .003, v * .25, dec * .6); g3.connect(out); osc('triangle', f * 2, t, t + dec).connect(g3);
  }
  function pad(t, dur, notes, v, pan = 0, cut = 1100) {
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(cut * .6, t); lp.frequency.linearRampToValueAtTime(cut, t + dur * .5); lp.frequency.linearRampToValueAtTime(cut * .7, t + dur);
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(1, dur * .3)); g.gain.setValueAtTime(v, t + dur - Math.min(1.2, dur * .3)); g.gain.linearRampToValueAtTime(0, t + dur);
    lp.connect(g); g.connect(bus(pan, .45));
    for (const m of notes) for (const det of [-7, 7]) { const o = osc('sawtooth', m2f(m), t, t + dur); o.detune.value = det; const k = ac.createGain(); k.gain.value = .5 / notes.length; o.connect(k); k.connect(lp); }
  }
  function bass(t, f, dur, v) {
    const g = envG(t, .01, v, dur * .9, dur * .1); g.connect(bus(0, .05));
    osc('sine', f, t, t + dur + .1).connect(g);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380; const k = ac.createGain(); k.gain.value = .5;
    osc('triangle', f, t, t + dur + .1).connect(lp); lp.connect(k); k.connect(g);
  }
  function flute(t, f, dur, v, pan = .1) {
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .07); g.gain.setValueAtTime(v * .9, t + Math.max(.08, dur - .1)); g.gain.linearRampToValueAtTime(0, t + dur + .08);
    g.connect(bus(pan, .4));
    const o = osc('sine', f, t, t + dur + .1), lfo = osc('sine', 5.2, t, t + dur + .1), ld = ac.createGain();
    ld.gain.setValueAtTime(0, t); ld.gain.linearRampToValueAtTime(f * .007, t + Math.min(.4, dur)); lfo.connect(ld); ld.connect(o.frequency);
    o.connect(g);
    const o2 = osc('triangle', f, t, t + dur + .1), k = ac.createGain(); k.gain.value = .18; o2.connect(k); k.connect(g);
    const n = nz(t, t + dur + .1), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 3; const kn = ac.createGain(); kn.gain.value = .12; n.connect(bp); bp.connect(kn); kn.connect(g);
  }
  function drum(t, low, v, pan = 0) {
    if (low) { const g = envG(t, .002, v, .3); g.connect(bus(pan, .15)); const o = osc('sine', 130, t, t + .35); o.frequency.exponentialRampToValueAtTime(52, t + .25); o.connect(g);
      const n = nz(t, t + .08), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500; const gn = envG(t, .001, v * .4, .06); n.connect(lp); lp.connect(gn); gn.connect(bus(pan, .1)); }
    else { const n = nz(t, t + .1), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 1.4; const g = envG(t, .001, v, .07); n.connect(bp); bp.connect(g); g.connect(bus(pan, .2));
      const g2 = envG(t, .001, v * .3, .05); g2.connect(bus(pan, .1)); osc('sine', 620, t, t + .07).connect(g2); }
  }
  function thump(t, v, pan = 0) { const g = envG(t, .002, v, .16); g.connect(bus(pan, .12)); const o = osc('sine', 190, t, t + .2); o.frequency.exponentialRampToValueAtTime(62, t + .14); o.connect(g);
    const n = nz(t, t + .04), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; const gn = envG(t, .001, v * .35, .03); n.connect(lp); lp.connect(gn); gn.connect(bus(pan, .1)); }
  function knock(t, v, pan = 0) { const n = nz(t, t + .12), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 950; bp.Q.value = 5; const g = envG(t, .001, v, .09); n.connect(bp); bp.connect(g); g.connect(bus(pan, .3));
    const g2 = envG(t, .001, v * .8, .1); g2.connect(bus(pan, .3)); const o = osc('sine', 280, t, t + .14); o.frequency.exponentialRampToValueAtTime(190, t + .1); o.connect(g2); }
  function whoosh(t0, t1, v, f0, f1, pan = 0) { const n = nz(t0, t1), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.1;
    bp.frequency.setValueAtTime(f0, t0); bp.frequency.exponentialRampToValueAtTime(f1, t1);
    const g = ac.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, lerp(t0, t1, .7)); g.gain.linearRampToValueAtTime(0, t1); n.connect(bp); bp.connect(g); g.connect(bus(pan, .5)); }
  function creak(t0, t1, v) { const o = osc('sawtooth', 70, t0, t1), r = rng(3), n = 64, curve = new Float32Array(n);
    for (let i = 0; i < n; i++) curve[i] = 60 + 50 * Math.sin(i * .5) * Math.sin(i * .13) + r() * 25;
    o.frequency.setValueCurveAtTime(curve, t0, t1 - t0);
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1000; bp.Q.value = 5;
    const g = ac.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + .15); g.gain.setValueAtTime(v, t1 - .3); g.gain.linearRampToValueAtTime(0, t1);
    o.connect(bp); bp.connect(g); g.connect(bus(0, .4)); }
  function rumble(t0, t1, v, f = 240, pan = 0) { const n = nz(t0, t1), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = f;
    const g = ac.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + .4); g.gain.setValueAtTime(v, t1 - .5); g.gain.linearRampToValueAtTime(0, t1);
    n.connect(lp); lp.connect(g); g.connect(bus(pan, .1)); }
  function clack(t, v, pan = 0) { const n = nz(t, t + .05), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 3; const g = envG(t, .001, v, .04); n.connect(bp); bp.connect(g); g.connect(bus(pan, .2)); }
  function chirp(t, v, pan) { for (let k = 0; k < 2 + ((R() * 3) | 0); k++) { const s = t + k * .11, f = 3000 + R() * 1400, g = envG(s, .005, v, .06); g.connect(bus(pan, .35));
    const o = osc('sine', f, s, s + .09); o.frequency.exponentialRampToValueAtTime(f * 1.35, s + .04); o.frequency.exponentialRampToValueAtTime(f * .9, s + .08); o.connect(g); } }
  function pop(t, v, pan = 0) { const g = envG(t, .002, v, .14); g.connect(bus(pan, .3)); const o = osc('sine', 380, t, t + .18); o.frequency.exponentialRampToValueAtTime(980, t + .1); o.connect(g); }
  function water(t0, t1, v) { const n = nz(t0, t1), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 650; bp.Q.value = .6;
    const g = ac.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + 1.5); g.gain.setValueAtTime(v, t1 - 1.5); g.gain.linearRampToValueAtTime(0, t1);
    n.connect(bp); bp.connect(g); g.connect(bus(-.3, .3)); }

  // ── the garden theme (C major, I–vi–IV–V)
  const CH = [[48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50]];
  const MEL = [
    [[0, .5, 76], [.5, .5, 79], [1, 1, 84], [2, .5, 83], [2.5, .5, 79], [3, 1, 76]],
    [[0, .5, 81], [.5, .5, 84], [1, 1, 88], [2, .5, 86], [2.5, .5, 84], [3, 1, 81]],
    [[0, .5, 77], [.5, .5, 81], [1, .5, 84], [1.5, .5, 81], [2, 1, 79], [3, 1, 77]],
    [[0, .5, 79], [.5, .5, 83], [1, 1, 86], [2, .5, 83], [2.5, .5, 81], [3, 1, 79]],
  ];
  function garden(t0, t1, beat, lvl = 1, claps = false) {
    for (let b = 0; t0 + b * 4 * beat < t1; b++) {
      const bs = t0 + b * 4 * beat, ch = CH[b % 4];
      for (const [st, len, m] of MEL[b % 4]) { const t = bs + st * beat; if (t < t1) bell(t, m2f(m), .045 * lvl, .15, 1.1); }
      for (let e = 0; e < 8; e++) { const t = bs + e * beat / 2; if (t < t1) pluck(t, m2f(ch[e % 3] + 12 + (e > 3 ? 12 * (e % 2) : 0)), .05 * lvl, e % 2 ? .35 : -.35, .5); }
      for (const k of [0, 2]) { const t = bs + k * beat; if (t < t1) bass(t, m2f(ch[0] - 12 + (k === 2 && claps ? 7 : 0)), beat * 1.6, .16 * lvl); }
      if (claps) for (const k of [1, 3]) { const t = bs + k * beat; if (t < t1) drum(t, false, .1, 0); }
    }
  }
  garden(0.1, 13.6, .6, 1);
  for (let t = .8; t < 24; t += .9 + R() * 2.2) chirp(t, .025, R() * 1.4 - .7);
  // mystery: pads, sparse high bells
  pad(13.4, 5.2, [57, 60, 64, 69], .05, -.1, 900); pad(18.4, 5.8, [53, 57, 60, 65], .05, .1, 1000);
  for (let t = 14.2, k = 0; t < 23.5; t += .85, k++) bell(t, m2f([81, 84, 88, 86, 84, 81, 76, 79][k % 8] + 0), .025, (k % 3 - 1) * .4, 2.2);
  // ball: touches and kicks
  for (const c of ballContacts()) { const x = ballAt(c.t).x, pan = clamp((x - camGarden(c.t).x) / 1200, -.8, .8);
    if (c.kick) thump(c.t, .32, pan); else thump(c.t, .1 + Math.min(.18, Math.sqrt(c.h) / 120), pan); }
  for (const t of [18.9, 19.25, 19.6]) knock(t, .4, -.05);
  creak(20.3, 21.7, .09);
  for (let k = 0; k < 16; k++) bell(20.4 + k * .075, m2f([72, 76, 79, 84][k % 4] + 12 * Math.floor(k / 4)), .03, (k % 5 - 2) * .2, 1.6);
  for (let j = 0; j < 4; j++) whoosh(24.2 + j * .85 + .45, 24.2 + j * .85 + 1.1, .08, 500, 2400, .2);
  pad(24.0, 5.6, [60, 64, 67, 72], .055, 0, 1500);
  whoosh(27.2, 29.6, .2, 250, 5000);
  for (let k = 0; k < 14; k++) bell(28.2 + k * .085, m2f(96 - k * 2), .025, (k % 2 ? .4 : -.4), 1.2);
  // the village: D dorian, frame drum, reed flute, an oud-ish pluck over a drone
  bell(29.45, m2f(38), .12, 0, 4); bell(29.45, m2f(62), .05, 0, 3);
  water(29.6, 64, .02);
  pad(29.6, 34.6, [38, 45, 50], .045, 0, 700);
  const BV = .667;
  const FL = [
    [[0, 1, 69], [1, .5, 72], [1.5, 1.5, 74], [3, .5, 72], [3.5, .5, 69]],
    [[0, 1, 67], [1, 1, 69], [2, 1, 65], [3, 1, 64]],
    [[0, 1, 62], [1, .5, 65], [1.5, .5, 67], [2, 2, 69]],
    [[0, .5, 72], [.5, .5, 71], [1, 1, 69], [2, 1, 67], [3, 1, 69]],
  ];
  for (let b = 0; 31 + b * 4 * BV < 64; b++) {
    const bs = 31 + b * 4 * BV, potter = bs > 42 && bs < 52, cart = bs >= 57;
    for (let e = 0; e < 8; e++) { const t = bs + e * BV / 2; if (t < 64) pluck(t, m2f([50, 57, 62, 65, 62, 57, 50, 57][e]), potter ? .03 : .042, e % 2 ? .3 : -.3, .45); }
    const pat = potter ? [[0, 1]] : [[0, 1], [1.5, 0], [2, 0], [2.5, 1], [3.5, 0]].concat(cart ? [[3, 0], [3.75, 0]] : []);
    for (const [k, low] of pat) { const t = bs + k * BV; if (t < 64) drum(t, low, low ? .32 : .14, low ? 0 : .25); }
    if (bs >= 32) for (const [st, len, m] of FL[b % 4]) { const t = bs + st * BV; if (t < 63.8) { flute(t, m2f(m), len * BV * .95, potter ? .045 : .07); if (cart) flute(t, m2f(m + 12), len * BV * .95, .03, -.2); } }
  }
  rumble(30.4, 41.6, .06, 260, 0);
  for (let t = 30.6; t < 41.4; t += 1.1) rumble(t, t + .7, .05, 180, .1);
  rumble(36.4, 39.9, .05, 320, -.2);
  { const g = ac.createGain(); g.gain.setValueAtTime(0, 43); g.gain.linearRampToValueAtTime(.025, 44); g.gain.setValueAtTime(.025, 50.5); g.gain.linearRampToValueAtTime(0, 51.5); g.connect(bus(.2, .2));
    const o = osc('sine', 110, 43, 51.6), trem = osc('sine', 7.5 / TAU * 8 / 8, 43, 51.6), td = ac.createGain(); td.gain.value = .01; trem.connect(td); td.connect(g.gain); o.connect(g); }
  knock(56.3, .5, .1); knock(56.45, .3, .1);
  rumble(57.4, 64.2, .08, 200, .1);
  { let last = 0; for (let t = 57; t < 64; t += .01) { const r = Math.floor((cartX(t) - CART0) / (TAU * WHEEL_R / 2)); if (r > last) { clack(t, .06, .2); last = r; } } }
  // goodbye
  pad(64, 5.6, [50, 57, 62, 65], .05, 0, 900);
  [[64.2, 74], [64.7, 72], [65.2, 69], [65.7, 67], [66.2, 65], [66.7, 64], [67.2, 62]].forEach(([t, m]) => flute(t, m2f(m), .5, .06));
  for (let j = 0; j < 4; j++) whoosh(66.1 + j * .55 + .3, 66.1 + j * .55 + .9, .08, 500, 2400, -.2);
  whoosh(67.4, 69.6, .2, 250, 5000);
  for (let k = 0; k < 14; k++) bell(68.4 + k * .075, m2f(84 + (k % 7) * 2), .025, (k % 2 ? .4 : -.4), 1.2);
  // home: the garden theme returns, then the race
  bell(69.45, m2f(48), .1, 0, 3); bell(69.45, m2f(72), .05, 0, 3);
  for (let i = 0; i < 4; i++) pop(69.7 + i * .3 + .1, .05, -.2 + i * .15);
  garden(70.4, 78, .6, .9);
  for (let t = 70.6; t < 78; t += 1.1 + R() * 2) chirp(t, .02, R() * 1.4 - .7);
  thump(73.35, .35, 0); whoosh(74.1, 74.8, .07, 1200, 400, -.4); pop(75.3, .07, -.1); pop(75.9, .06, .1);
  for (let k = 0; k < 8; k++) bell(76.75 + k * .06, m2f(84 + [0, 4, 7, 12, 16, 19, 24, 28][k]), .03, (k % 3 - 1) * .4, 1.4);
  garden(78, 85.2, .5, 1.05, true);
  rumble(78, 85.4, .07, 300, 0);
  { let last = 0; for (let t = 78; t < 85.3; t += .01) { const r = Math.floor((homeCart(t) - BUILD_X) / (TAU * 46 / 2)); if (r > last) { clack(t, .04, 0); last = r; } } }
  whoosh(80.4, 84.4, .06, 600, 2600, 0);
  // the ending
  for (const [t, m] of [[85.3, 79], [85.55, 76], [85.85, 84]]) bell(t, m2f(m), .07, 0, 2.4);
  pad(85.3, 4.6, [48, 55, 60, 64, 67], .06, 0, 1300);
  bass(85.3, m2f(36), 3.8, .16);
  for (let k = 0; k < 10; k++) bell(86.4 + k * .1, m2f([72, 76, 79, 84, 88][k % 5] + (k > 4 ? 12 : 0)), .022, (k % 3 - 1) * .4, 2);
  return master;
}
const SR = 48000;
async function renderScore() {
  const oc = new OfflineAudioContext(2, SR * DURATION, SR);
  buildScore(oc);
  return oc.startRendering();
}
function wavB64(buf) {
  const n = buf.length, ch = buf.numberOfChannels, dv = new DataView(new ArrayBuffer(44 + n * ch * 2));
  const ws = (o, s) => [...s].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
  ws(0, 'RIFF'); dv.setUint32(4, 36 + n * ch * 2, true); ws(8, 'WAVE'); ws(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true);
  dv.setUint16(22, ch, true); dv.setUint32(24, SR, true); dv.setUint32(28, SR * ch * 2, true); dv.setUint16(32, ch * 2, true); dv.setUint16(34, 16, true);
  ws(36, 'data'); dv.setUint32(40, n * ch * 2, true);
  const data = [...Array(ch)].map((_, c) => buf.getChannelData(c));
  for (let i = 0, o = 44; i < n; i++) for (let c = 0; c < ch; c++, o += 2) dv.setInt16(o, Math.max(-1, Math.min(1, data[c][i])) * 32767, true);
  const bytes = new Uint8Array(dv.buffer); let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
