// audio.js — every sound is synthesised with WebAudio; no audio files.
// Bell tolls use inharmonic partials, the gull is a falling chirp, the
// ferry horn is two detuned saws through a low-pass, and the harbour lap
// is filtered noise swelling on a slow LFO.
"use strict";
const HarbourAudio = (() => {
  let ctx = null;
  let master = null;
  let muted = false;
  let lapStarted = false;

  function ensureContext() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(ctx.destination);
    return ctx;
  }

  function tone(freq, start, dur, gain, type) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(gain, start + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g); g.connect(master);
    osc.start(start); osc.stop(start + dur + 0.05);
  }

  function click() {
    if (!ensureContext()) return;
    tone(660, ctx.currentTime, 0.07, 0.08, "triangle");
  }

  function step() {
    if (!ensureContext()) return;
    tone(92 + Math.random() * 18, ctx.currentTime, 0.09, 0.05, "sine");
  }

  function pickup() {
    if (!ensureContext()) return;
    const t = ctx.currentTime;
    tone(523, t, 0.12, 0.09, "triangle");
    tone(784, t + 0.09, 0.18, 0.09, "triangle");
  }

  function creak() {
    if (!ensureContext()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.linearRampToValueAtTime(88, t + 0.45);
    g.gain.setValueAtTime(0.035, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    const f = ctx.createBiquadFilter();
    f.type = "lowpass"; f.frequency.value = 420;
    osc.connect(f); f.connect(g); g.connect(master);
    osc.start(t); osc.stop(t + 0.55);
  }

  // A harbour bell: hum, prime, tierce and nominal partials, long decay.
  function bellToll(big) {
    if (!ensureContext()) return;
    const t = ctx.currentTime;
    const base = big ? 196 : 262;
    const partials = [[0.5, 0.20, 4.2], [1, 0.30, 3.4], [1.19, 0.14, 2.2],
                      [1.5, 0.10, 1.8], [2, 0.16, 2.6], [2.74, 0.05, 0.9]];
    for (const [mult, gain, dur] of partials) tone(base * mult, t, dur, gain, "sine");
  }

  function gullCry() {
    if (!ensureContext()) return;
    const t = ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const s = t + i * 0.34;
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(1480, s);
      osc.frequency.exponentialRampToValueAtTime(920, s + 0.26);
      g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(0.045, s + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, s + 0.28);
      const f = ctx.createBiquadFilter();
      f.type = "bandpass"; f.frequency.value = 1600; f.Q.value = 2.5;
      osc.connect(f); f.connect(g); g.connect(master);
      osc.start(s); osc.stop(s + 0.32);
    }
  }

  function ferryHorn() {
    if (!ensureContext()) return;
    const t = ctx.currentTime;
    for (const freq of [98, 147]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const f = ctx.createBiquadFilter();
      osc.type = "sawtooth"; osc.frequency.value = freq;
      f.type = "lowpass"; f.frequency.value = 520;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.16, t + 0.35);
      g.gain.setValueAtTime(0.16, t + 1.5);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
      osc.connect(f); f.connect(g); g.connect(master);
      osc.start(t); osc.stop(t + 2.7);
    }
  }

  function matchStrike() {
    if (!ensureContext()) return;
    const t = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.22);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 2400;
    const g = ctx.createGain(); g.gain.value = 0.16;
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t);
    tone(1180, t + 0.16, 0.5, 0.03, "sine");
  }

  // Gentle water lapping against the piles, started on first interaction.
  function startHarbourLap() {
    if (lapStarted || !ensureContext()) return;
    lapStarted = true;
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = last * 0.96 + (Math.random() * 2 - 1) * 0.04;
      data[i] = last * 2.4;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 640;
    const g = ctx.createGain(); g.gain.value = 0.05;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.14;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.028;
    lfo.connect(lfoGain); lfoGain.connect(g.gain);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(); lfo.start();
  }

  function toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.9;
    return muted;
  }

  return { click, step, pickup, creak, bellToll, gullCry, ferryHorn,
           matchStrike, startHarbourLap, toggleMute, ensureContext };
})();
