// The stand-in music, made in the browser with no sound file: a tanpura drone, a slow santoor-like melody in Raag
// Yaman, a swarmandal sweep now and then, and the echo of a quiet hall. The melody is our own.
// A real recording replaces it: name the file in data-track on <audio id="music"> (see the README).
// scenes.js starts, fades and stops it; this file only makes the sound.
(function (root) {
  const SA = 146.83; // Sa of the tanpura (D). The melody sits one octave above it.
  const SEMI = { S: 0, R: 2, G: 4, M: 6, P: 7, D: 9, N: 11 }; // Yaman: every note natural, Ma tivra
  // 'S' is the middle Sa, ",N" the Ni below it, "S'" the Sa above.
  const hz = (name) => {
    let oct = 1, n = name;
    if (n[0] === ',') { oct = 0; n = n.slice(1); }
    if (n[n.length - 1] === "'") { oct = 2; n = n.slice(0, -1); }
    return SA * Math.pow(2, oct + SEMI[n] / 12);
  };
  const BEAT = 0.58; // seconds
  // [note, beats]. Each phrase comes to rest on Sa, Pa or the upper Sa, the way Yaman does.
  const PHRASES = [
    [[',N', 1], ['R', 1], ['G', 2], ['R', 1], ['G', 1], ['M', 1], ['P', 4]],
    [['P', 1], ['M', 1], ['G', 2], ['R', 1], [',N', 1], ['R', 1], ['S', 5]],
    [['G', 1], ['M', 1], ['D', 1], ['N', 1], ["S'", 4], ['N', 1], ["R'", 1], ["S'", 2], ['N', 1], ['D', 1], ['P', 4]],
    [['P', 1], ['D', 1], ['P', 1], ['M', 1], ['G', 2], ['R', 1], ['G', 1], ['M', 1], ['G', 1], ['R', 1], [',N', 1], ['R', 1], ['S', 6]],
    [["S'", 1], ["R'", 1], ["G'", 2], ["R'", 1], ["S'", 1], ['N', 1], ['D', 2], ['P', 1], ['M', 1], ['G', 1], ['R', 1], ['S', 5]],
  ];
  const ORDER = [0, 1, 2, 3, 0, 4, 2, 3];
  const SWEEP = ['S', 'R', 'G', 'M', 'P', 'D', 'N', "S'"];
  const DRONE = [SA * Math.pow(2, -1 + 7 / 12), SA, SA, SA / 2]; // Pa, Sa, Sa, low Sa: the tanpura's four strings
  const rnd = (a, b) => a + Math.random() * (b - a);

  function make(ctx) {
    const sr = ctx.sampleRate;
    const out = ctx.createGain();
    out.gain.value = 1.5;
    const press = ctx.createDynamicsCompressor();
    press.threshold.value = -16;
    press.ratio.value = 3;
    press.attack.value = 0.01;
    press.release.value = 0.4;
    press.connect(out);

    // The hall: noise that dies away over three seconds, darker as it goes.
    const hall = ctx.createConvolver();
    const ir = ctx.createBuffer(2, Math.floor(sr * 3), sr);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      let low = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / d.length;
        low += (Math.random() * 2 - 1 - low) * (0.5 - 0.42 * t);
        d[i] = low * Math.pow(1 - t, 3.2);
      }
    }
    hall.buffer = ir;
    const wet = ctx.createGain();
    wet.gain.value = 0.5;
    hall.connect(wet).connect(press);

    const strings = ctx.createGain(); // the santoor and the swarmandal
    strings.connect(press);
    strings.connect(hall);
    const drone = ctx.createGain(); // the tanpura
    drone.connect(press);
    const droneSend = ctx.createGain();
    droneSend.gain.value = 0.35;
    drone.connect(droneSend).connect(hall);

    // A struck string: a burst of noise that goes round a loop as long as one wave of the note and softens each time
    // round (Karplus-Strong). One buffer per pitch, made once.
    const made = new Map();
    const struck = (f) => {
      const key = Math.round(f * 10);
      if (made.has(key)) return made.get(key);
      const N = Math.max(2, Math.round(sr / f - 0.5));
      const secs = Math.min(4.2, Math.max(2.4, 900 / f));
      const len = Math.floor(sr * secs);
      const buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
      // The hammer's first shape on the string: each overtone a little softer than the one below it, and those that
      // have a still point where the hammer lands left out. The same recipe every time, so every note has one voice.
      const top = Math.min(24, Math.floor(N / 2) - 1);
      for (let n = 1; n <= top; n++) {
        const a = Math.abs(Math.sin(n * Math.PI * 0.17)) / Math.pow(n, 1.15), ph = Math.random() * 6.2832;
        for (let i = 0; i < N; i++) d[i] += a * Math.sin((6.2832 * n * i) / N + ph);
      }
      const keep = Math.pow(0.001, N / (sr * secs)); // gone by the end of the buffer
      for (let i = N; i < len; i++) d[i] = keep * 0.5 * (d[i - N] + d[i - N - (i > N ? 1 : 0)]);
      let peak = 0;
      for (let i = 0; i < len; i++) peak = Math.max(peak, Math.abs(d[i]));
      const fade = Math.floor(sr * 0.05);
      for (let i = 0; i < len; i++) d[i] = (d[i] / (peak || 1)) * Math.min(1, i / 48, (len - i) / fade);
      const v = { buf, rate: (f * (N + 0.5)) / sr };
      made.set(key, v);
      return v;
    };
    const strike = (f, when, vel) => {
      const s = struck(f);
      // A santoor note is a pair of strings a hair apart, which is what makes it shimmer.
      [[1, vel, 0], [1.0019, vel * 0.55, 0.006]].forEach(([tune, v, late]) => {
        const src = ctx.createBufferSource(), g = ctx.createGain();
        src.buffer = s.buf;
        src.playbackRate.value = s.rate * tune;
        g.gain.value = v;
        src.connect(g).connect(strings);
        src.start(when + late);
      });
    };

    // A tanpura string: many overtones, and a brightness that blooms just after the pluck and then sinks.
    const re = new Float32Array(26), im = new Float32Array(26);
    for (let n = 1; n < 26; n++) im[n] = (n % 2 ? 1 : 0.75) / Math.pow(n, 0.8);
    const wave = ctx.createPeriodicWave(re, im);
    const pluckDrone = (f, when, vel) => {
      const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
      o.setPeriodicWave(wave);
      o.frequency.value = f;
      lp.type = 'lowpass';
      lp.Q.value = 2.5;
      lp.frequency.setValueAtTime(700, when);
      lp.frequency.linearRampToValueAtTime(2400, when + 0.7);
      lp.frequency.exponentialRampToValueAtTime(420, when + 5.2);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(vel, when + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 5.6);
      o.connect(lp).connect(g).connect(drone);
      o.start(when);
      o.stop(when + 5.7);
    };

    // What comes next. Both lines keep their own place in time, so a pause picks up exactly where it stopped.
    let droneAt = ctx.currentTime + 0.12, string = 0;
    let tuneAt = ctx.currentTime + 3.2, turn = 0, note = 0; // the drone settles first
    const nextNote = () => {
      const phrase = PHRASES[ORDER[turn % ORDER.length]];
      if (note === 0 && turn % 2 === 0) {
        // a swarmandal sweep up the scale opens every other phrase
        SWEEP.forEach((n, i) => strike(hz(n), tuneAt - 1.1 + i * 0.075, 0.05 + i * 0.006));
      }
      const [name, beats] = phrase[note];
      const long = beats >= 4;
      const when = tuneAt + rnd(-0.012, 0.012);
      strike(hz(name), when, (long ? 0.3 : 0.24) + rnd(-0.03, 0.03));
      if (long) {
        // a long note is kept alive the santoor way: a few soft strikes that slow down and fade
        let t = when + BEAT * 0.75, v = 0.13, gap = BEAT * 0.5;
        for (let k = 0; k < 4 && t < tuneAt + beats * BEAT - 0.4; k++) {
          strike(hz(name), t, v);
          t += gap;
          gap *= 1.22;
          v *= 0.72;
        }
      }
      tuneAt += beats * BEAT;
      if (++note >= phrase.length) {
        note = 0;
        turn++;
        tuneAt += 3 * BEAT; // a breath between phrases
      }
    };
    const schedule = (until) => {
      while (droneAt < until) {
        pluckDrone(DRONE[string % 4], droneAt, string % 4 === 3 ? 0.085 : 0.06);
        string++;
        droneAt += 1.32;
      }
      while (tuneAt < until + 1.2) nextNote(); // the sweep starts a second before its phrase
    };
    return { out, schedule };
  }

  root.JHTune = { make };
})(this);
