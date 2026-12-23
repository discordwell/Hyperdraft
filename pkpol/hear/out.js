(() => {
  // src/table/games/pokemon/sound.ts
  var voice = (ms, level, draw, variants = 3) => ({ ms, level, variants, draw });
  function swish(s, at, dur, from, to, peak = 1) {
    s.burst({ at, dur, type: "bandpass", freq: s.vary(from, 0.07), to: s.vary(to, 0.07), q: 1, attack: dur * 0.25, peak });
  }
  function card(s, at, heavy, peak = 1) {
    s.burst({ at, dur: 0.03 + heavy * 0.03, type: "bandpass", freq: s.vary(2300 - heavy * 900, 0.08), q: 0.9, attack: 8e-4, peak: peak * 0.8 });
    s.tone({ type: "triangle", freq: s.vary(330 - heavy * 90, 0.05), to: 210 - heavy * 50, at, dur: 0.06 + heavy * 0.06, peak: peak * 0.5, attack: 1e-3 });
    s.tone({ type: "sine", freq: s.vary(150 - heavy * 45, 0.05), to: 78, at, dur: 0.07 + heavy * 0.12, peak: peak * (0.3 + heavy * 0.6), attack: 2e-3 });
  }
  function glass(s, at, f, decay, peak = 1) {
    const base = s.vary(f, 0.012);
    s.modal(at, [{ f: base, decay, amp: peak * 0.7 }, { f: base * 2.71, decay: decay * 0.5, amp: peak * 0.3 }, { f: base * 5.2, decay: decay * 0.2, amp: peak * 0.12 }]);
  }
  function thump(s, at, f, dur, peak = 1) {
    s.tone({ type: "sine", freq: s.vary(f, 0.05), to: f * 0.5, at, dur, peak: peak * 0.7, attack: 1e-3 });
    s.tone({ type: "triangle", freq: s.vary(f * 2.6, 0.05), to: f * 1.5, at, dur: dur * 0.6, peak: peak * 0.6, attack: 1e-3 });
    s.burst({ at, dur: dur * 0.5, type: "bandpass", freq: s.vary(1100, 0.1), to: 380, q: 0.7, attack: 1e-3, peak: peak * 0.8 });
  }
  function crowd(s, at, rise, hold, fall, freq, peak = 1) {
    for (const [part, q] of [[1, 1.2], [1.9, 1.6]]) {
      s.chain(s.noise(at, rise + hold + fall), s.filter("bandpass", s.vary(freq * part, 0.04), q), s.swell(at, rise, hold, fall, peak / part));
    }
  }
  var CASTS = {
    // The way of an attack to whom it hits, by the Energy it is made of: heard from its beginning, over before the contact.
    Fire: voice(620, -9, (s) => {
      s.burst({ at: 0, dur: 0.55, type: "bandpass", freq: 320, to: 950, q: 0.6, attack: 0.16 });
      s.grains({ at: 0.06, span: 0.44, count: 26, dur: [4e-3, 0.016], freq: [900, 3600], q: 2, db: [-20, -7], accel: 0.8 });
    }, 2),
    Water: voice(620, -10, (s) => {
      s.burst({ at: 0, dur: 0.55, type: "bandpass", freq: 700, to: 2100, q: 0.8, attack: 0.2 });
      for (let i = 0; i < 9; i++) s.tone({ type: "sine", freq: s.between(420, 900), to: s.between(1e3, 1900), at: 0.04 + i * 0.055, dur: 0.05, peak: 0.28 });
    }, 2),
    Grass: voice(520, -11, (s) => {
      s.grains({ at: 0, span: 0.42, count: 34, dur: [6e-3, 0.022], freq: [1800, 5200], q: 1.6, db: [-16, -4], accel: 0.75 });
      swish(s, 0.1, 0.34, 900, 2300, 0.6);
    }, 2),
    Lightning: voice(560, -9, (s) => {
      s.chain(s.osc("sawtooth", 92, 0, 0.5, 188), s.filter("bandpass", 1500, 1.3, { to: 3300, at: 0, until: 0.5 }), s.swell(0, 0.34, 0.1, 0.06, 0.6));
      s.grains({ at: 0.04, span: 0.46, count: 30, dur: [1e-3, 6e-3], freq: [2500, 7500], q: 2, db: [-18, -2], accel: 0.6 });
    }, 2),
    Psychic: voice(680, -11, (s) => {
      for (const [f, to, amp] of [[392, 523, 0.5], [588, 790, 0.35], [1180, 1560, 0.12]]) s.chain(s.osc("sine", f, 0, 0.62, to), s.swell(0, 0.4, 0.08, 0.14, amp));
      s.burst({ at: 0.05, dur: 0.5, type: "bandpass", freq: 2600, to: 5200, q: 3, attack: 0.3, peak: 0.25 });
    }, 2),
    Darkness: voice(680, -10, (s) => {
      s.chain(s.osc("sawtooth", 138, 0, 0.6, 82), s.filter("lowpass", 900, 1.1, { to: 300, at: 0, until: 0.6 }), s.swell(0, 0.36, 0.1, 0.16, 0.7));
      s.burst({ at: 0, dur: 0.58, type: "bandpass", freq: 1500, to: 420, q: 1.4, attack: 0.3, peak: 0.5 });
    }, 2),
    Fighting: voice(420, -11, (s) => {
      s.grains({ at: 0, span: 0.24, count: 16, dur: [8e-3, 0.03], freq: [300, 1200], q: 1, db: [-14, -5], accel: 0.7 });
      swish(s, 0.14, 0.24, 500, 1500);
    }, 2),
    Metal: voice(460, -12, (s) => {
      s.burst({ at: 0, dur: 0.36, type: "bandpass", freq: 2400, to: 4700, q: 5, attack: 0.2 });
      glass(s, 0.04, 1240, 0.3, 0.3);
    }, 2),
    Dragon: voice(560, -9, (s) => {
      s.chain(s.osc("sawtooth", 118, 0, 0.5, 74), s.filter("lowpass", 1300, 1.2, { to: 420, at: 0, until: 0.5 }), s.swell(0, 0.14, 0.18, 0.2, 0.6));
      swish(s, 0.08, 0.42, 420, 1700, 0.9);
    }, 2),
    Colorless: voice(360, -12, (s) => swish(s, 0, 0.32, 520, 1900), 2)
  };
  var SPARKS = {
    Fire: voice(420, -9, (s) => {
      s.burst({ at: 0, dur: 0.3, type: "lowpass", freq: 2400, to: 300, attack: 4e-3 });
      s.grains({ at: 0.03, span: 0.34, count: 18, dur: [4e-3, 0.014], freq: [1100, 4e3], q: 2, db: [-16, -6], accel: 1.3 });
    }, 2),
    Water: voice(420, -9, (s) => {
      s.burst({ at: 0, dur: 0.26, type: "bandpass", freq: 2600, to: 700, q: 0.6, attack: 3e-3 });
      for (let i = 0; i < 7; i++) s.tone({ type: "sine", freq: s.between(700, 1500), to: s.between(300, 600), at: 0.05 + i * 0.045, dur: 0.05, peak: 0.25 });
    }, 2),
    Lightning: voice(380, -7, (s) => {
      s.burst({ at: 0, dur: 0.05, type: "highpass", freq: 2200, attack: 4e-4 });
      s.grains({ at: 0.02, span: 0.3, count: 22, dur: [1e-3, 5e-3], freq: [1800, 7e3], q: 1.5, db: [-14, 0], accel: 1.4 });
    }, 2),
    Psychic: voice(520, -10, (s) => {
      glass(s, 0, 880, 0.42);
      glass(s, 0.02, 1318, 0.34, 0.6);
    }, 2),
    Darkness: voice(460, -9, (s) => s.chain(s.osc("sawtooth", 190, 0, 0.4, 55), s.filter("lowpass", 1100, 1.4, { to: 200, at: 0, until: 0.4 }), s.env(0, 4e-3, 0.42, 0.9)), 2),
    Grass: voice(320, -10, (s) => s.grains({ at: 0, span: 0.22, count: 22, dur: [5e-3, 0.02], freq: [1300, 4200], q: 1.4, db: [-10, -2], accel: 1.5 }), 2),
    Metal: voice(620, -9, (s) => s.modal(0, [{ f: s.vary(610, 0.02), decay: 0.5, amp: 0.6 }, { f: 1690, decay: 0.34, amp: 0.4 }, { f: 3310, decay: 0.2, amp: 0.25 }]), 2)
  };
  var PLACE = { "Beach Court": "shore", "Festival Grounds": "evening", "Battle Cage": "hall" };
  var DEEP = 170;
  var LIGHT = 50;
  var side = (id, b) => !id ? 0 : id === b.you.active || b.you.bench.includes(id) ? -0.35 : 0.35;
  function happens(b, m) {
    const pan = side(b.on, m.before);
    switch (b.kind) {
      case "strike":
        return [{ voice: `cast${b.type ?? "Colorless"}`, pan: side(b.by, m.before) }];
      case "damage": {
        const n = b.n ?? 0;
        if (!n) return [{ voice: "blocked", pan }];
        const yours = !!b.on && pan < 0;
        const blow = { voice: n >= DEEP ? "slam" : n <= LIGHT ? "graze" : "hit", pan, gain: n >= DEEP ? Math.min(2, (n - DEEP) / 60) : (n - 110) / 40 };
        return [blow, ...b.type && SPARKS[b.type] ? [{ voice: `spark${b.type}`, pan, gain: n <= LIGHT ? -4 : 0 }] : [], ...yours && n > LIGHT ? [{ voice: "hurt", after: 0.05 }] : []];
      }
      case "counters":
      case "poison":
      case "burn":
      case "recoil":
        return [{ voice: "counter", pan }];
      case "heal":
        return [{ voice: "heal", pan }];
      case "status":
        return [{ voice: "status", pan }];
      case "shrug":
      case "well":
        return [{ voice: "heal", pan, gain: -4 }];
      case "ko":
        return [{ voice: "fall", pan }];
      case "prize":
        return [{ voice: "prize", after: 0.05 }, ...(b.n ?? 1) > 1 ? [{ voice: "prize", after: 0.17, gain: 1 }] : []];
      case "flip":
        return [{ voice: "coin" }, { voice: b.heads ? "heads" : "tails", after: 0.56 }];
      case "draw":
        return Array.from({ length: Math.min(b.n ?? 1, 5) }, (_, i) => ({ voice: "draw", after: i * 0.06, gain: -i }));
      case "find":
      case "recover":
      case "look":
      case "mulligan":
        return [{ voice: "spread" }];
      case "discard":
        return [{ voice: "spread", gain: -3 }];
      case "nothing":
        return [{ voice: "refuse" }];
      default:
        return [];
    }
  }
  var sound_default = {
    voices: {
      // the hand
      over: voice(50, -23, (s) => s.burst({ at: 0, dur: 0.03, type: "bandpass", freq: s.vary(3e3, 0.1), q: 1.4, attack: 3e-3 })),
      lift: voice(130, -17, (s) => {
        swish(s, 0, 0.1, 1300, 2700);
        s.tone({ type: "triangle", freq: s.vary(420, 0.04), to: 520, at: 0, dur: 0.05, peak: 0.2 });
      }),
      aim: voice(90, -18, (s) => glass(s, 0, 1046, 0.07)),
      drop: voice(220, -8, (s) => card(s, 0, 0.45)),
      back: voice(170, -16, (s) => {
        swish(s, 0, 0.12, 2300, 1e3);
        card(s, 0.1, 0, 0.4);
      }),
      refuse: voice(170, -13, (s) => {
        for (const at of [0, 0.075]) s.tone({ type: "triangle", freq: s.vary(185, 0.02), to: 150, at, dur: 0.06, peak: at ? 0.7 : 1 });
      }, 2),
      press: voice(80, -14, (s) => {
        s.burst({ at: 0, dur: 0.014, type: "bandpass", freq: s.vary(1900, 0.05), q: 1.3, attack: 6e-4 });
        s.tone({ type: "triangle", freq: 540, to: 430, at: 0, dur: 0.045, peak: 0.5, attack: 1e-3 });
      }),
      // the table
      play: voice(260, -8, (s) => {
        swish(s, 0, 0.07, 1500, 2600, 0.4);
        card(s, 0.045, 0.5);
      }),
      lands: voice(460, -5, (s) => {
        card(s, 0, 1);
        thump(s, 0, 104, 0.2, 0.6);
        s.grains({ at: 0.02, span: 0.26, count: 14, dur: [0.01, 0.04], freq: [500, 1800], q: 0.8, db: [-22, -12], accel: 1.6 });
      }),
      draw: voice(150, -13, (s) => swish(s, 0, s.vary(0.1, 0.1), 2700, 900)),
      deal: voice(130, -12, (s) => {
        swish(s, 0, 0.07, 2500, 1200);
        card(s, 0.055, 0.1, 0.6);
      }),
      spread: voice(420, -13, (s) => {
        for (let i = 0; i < 7; i++) s.burst({ at: i * 0.042 + s.between(0, 0.012), dur: 0.026, type: "bandpass", freq: s.between(1700, 3100), q: 1.3, attack: 1e-3, peak: 1 - i * 0.09 });
      }),
      energy: voice(640, -8, (s) => {
        s.burst({ at: 0, dur: 0.012, type: "bandpass", freq: 2600, q: 1.4, attack: 5e-4, peak: 0.8 });
        glass(s, 0, s.vary(784, 4e-3), 0.42);
        s.tone({ type: "triangle", freq: 196, at: 0, dur: 0.24, peak: 0.6, attack: 4e-3 });
        s.burst({ at: 0.03, dur: 0.4, type: "bandpass", freq: 1200, to: 3400, q: 2.2, attack: 0.16, peak: 0.16 });
      }),
      grow: voice(1300, -5, (s) => {
        s.burst({ at: 0, dur: 0.5, type: "bandpass", freq: 500, to: 4200, q: 1.1, attack: 0.36, peak: 0.6 });
        for (const [f, at] of [[220, 0], [330, 0.09], [495, 0.18], [742, 0.27]]) s.chain(s.osc("triangle", f, at, 0.55 - at, f * 1.5), s.swell(at, 0.3 - at / 2, 0.06, 0.12, 0.28));
        thump(s, 0.46, 130, 0.22, 0.8);
        for (const f of [440, 660, 990]) glass(s, 0.46, f, 0.7, 0.4);
      }, 2),
      stadium: voice(1500, -6, (s) => {
        s.burst({ at: 0, dur: 0.8, type: "bandpass", freq: 240, to: 1500, q: 0.6, attack: 0.3 });
        thump(s, 0.02, 88, 0.3, 0.7);
        crowd(s, 0.2, 0.35, 0.2, 0.6, 620, 0.5);
      }, 2),
      retreat: voice(300, -11, (s) => {
        swish(s, 0, 0.14, 2100, 800);
        swish(s, 0.11, 0.14, 900, 2200);
      }),
      ability: voice(560, -9, (s) => {
        s.brushed(294, 0, 0.36, 0.5);
        glass(s, 0.05, 1174, 0.4, 0.5);
        s.burst({ at: 0, dur: 0.3, type: "bandpass", freq: 900, to: 2800, q: 1.2, attack: 0.14, peak: 0.4 });
      }, 2),
      prize: voice(620, -7, (s) => {
        swish(s, 0, 0.12, 1500, 3e3, 0.5);
        s.modal(0.08, [{ f: s.vary(988, 4e-3), decay: 0.4, amp: 0.6 }, { f: 1482, decay: 0.32, amp: 0.4 }, { f: 2964, decay: 0.16, amp: 0.14 }]);
        card(s, 0.08, 0.2, 0.4);
      }, 2),
      // blows
      graze: voice(200, -8, (s) => {
        s.burst({ at: 0, dur: 0.05, type: "bandpass", freq: s.vary(1700, 0.08), to: 800, q: 0.9, attack: 8e-4 });
        thump(s, 0, 170, 0.09, 0.6);
      }),
      hit: voice(340, -3, (s) => {
        thump(s, 0, 118, 0.18);
        s.burst({ at: 0, dur: 0.06, type: "bandpass", freq: s.vary(1500, 0.08), q: 0.8, attack: 6e-4, peak: 0.9 });
      }),
      slam: voice(760, 0, (s) => {
        thump(s, 0, 92, 0.34);
        s.burst({ at: 0, dur: 0.09, type: "bandpass", freq: 1300, q: 0.6, attack: 6e-4 });
        s.burst({ at: 0.02, dur: 0.6, type: "lowpass", freq: 900, to: 160, attack: 0.01, peak: 0.5 });
        s.grains({ at: 0.06, span: 0.5, count: 18, dur: [0.01, 0.04], freq: [300, 1500], q: 0.9, db: [-18, -8], accel: 1.5 });
      }, 2),
      hurt: voice(420, -8, (s) => s.chain(s.osc("triangle", 233, 0, 0.36, 147), s.filter("lowpass", 1400), s.env(0, 0.01, 0.38, 1)), 2),
      blocked: voice(300, -7, (s) => {
        s.modal(0, [{ f: s.vary(720, 0.03), decay: 0.18, amp: 0.7 }, { f: 1130, decay: 0.12, amp: 0.4 }]);
        s.burst({ at: 0, dur: 0.012, type: "bandpass", freq: 2200, q: 1, attack: 5e-4, peak: 0.6 });
      }),
      counter: voice(200, -10, (s) => {
        s.modal(0, [{ f: s.vary(340, 0.03), decay: 0.1, amp: 0.8 }, { f: 910, decay: 0.05, amp: 0.35 }]);
        s.burst({ at: 0, dur: 0.01, type: "bandpass", freq: 2100, q: 1.2, attack: 5e-4, peak: 0.6 });
      }),
      heal: voice(560, -11, (s) => {
        for (const [i, f] of [523, 698, 880].entries()) glass(s, i * 0.075, f, 0.32, 0.6);
      }, 2),
      status: voice(420, -11, (s) => s.chain(s.osc("triangle", s.vary(415, 0.03), 0, 0.36, 277), s.filter("bandpass", 900, 1), s.env(0, 0.02, 0.36, 1)), 2),
      fall: voice(1150, -3, (s) => {
        s.tone({ type: "triangle", freq: 392, to: 98, at: 0.04, dur: 0.36, peak: 0.5, attack: 0.02 });
        swish(s, 0.1, 0.3, 1900, 420, 0.5);
        card(s, 0.42, 1, 1);
        thump(s, 0.42, 84, 0.3, 0.9);
        crowd(s, 0.34, 0.2, 0.08, 0.44, 540, 0.45);
      }, 2),
      // the coin
      coin: voice(640, -9, (s) => {
        glass(s, 0, 2350, 0.3, 0.8);
        for (let i = 0; i < 11; i++) s.modal(0.06 + i * 0.047, [{ f: s.vary(3100, 0.01), decay: 0.03, amp: 0.18 + 0.02 * i }]);
      }, 2),
      heads: voice(420, -8, (s) => {
        card(s, 0, 0.1, 0.5);
        glass(s, 0, 1568, 0.34);
        glass(s, 0.06, 2093, 0.3, 0.7);
      }, 1),
      tails: voice(360, -9, (s) => {
        card(s, 0, 0.3, 0.7);
        glass(s, 0, 932, 0.24, 0.7);
      }, 1),
      // the match
      end: voice(320, -10, (s) => {
        card(s, 0, 0.3, 0.7);
        s.tone({ type: "triangle", freq: 330, to: 247, at: 0.02, dur: 0.24, peak: 0.45, attack: 8e-3 });
      }, 2),
      turn: voice(780, -7, (s) => {
        for (const [i, f] of [330, 495].entries()) {
          s.brushed(f, i * 0.12, 0.5, 0.5);
          glass(s, i * 0.12, f * 2, 0.5, 0.35);
        }
      }, 1),
      theirs: voice(620, -12, (s) => {
        for (const [i, f] of [330, 247].entries()) s.brushed(f, i * 0.12, 0.38, 0.5);
      }, 1),
      begin: voice(1500, -5, (s) => {
        crowd(s, 0, 0.5, 0.2, 0.7, 640, 0.7);
        thump(s, 0.1, 98, 0.3, 0.6);
        for (const [i, f] of [247, 370, 494].entries()) s.brushed(f, 0.1 + i * 0.13, 0.7, 0.4);
      }, 1),
      win: voice(2600, -3, (s) => {
        crowd(s, 0.1, 0.4, 0.9, 1.1, 760, 0.9);
        for (const [f, at, dur] of [[294, 0, 0.5], [440, 0.16, 0.5], [587, 0.32, 0.6], [370, 0.52, 1.6], [587, 0.52, 1.6], [880, 0.52, 1.6]]) {
          s.brushed(f, at, dur, 0.4);
          glass(s, at, f * 2, dur * 0.8, 0.2);
        }
        thump(s, 0.52, 98, 0.4, 0.8);
      }, 1),
      loss: voice(2100, -6, (s) => {
        crowd(s, 0, 0.25, 0.2, 1.1, 430, 0.5);
        for (const [f, at] of [[330, 0], [294, 0.26], [220, 0.52]]) s.brushed(f, at, at > 0.5 ? 1.3 : 0.5, 0.5);
      }, 1),
      ...Object.fromEntries(Object.entries(CASTS).map(([type, v]) => [`cast${type}`, v])),
      ...Object.fromEntries(Object.entries(SPARKS).map(([type, v]) => [`spark${type}`, v]))
    },
    rooms: {
      /** Wind over grass, a few small birds far off, each a turn of two or three notes that never comes the same. */
      meadow: { seconds: 32, level: -25, draw(s) {
        s.from(-0.5, () => s.air({ type: "bandpass", freq: 420, q: 0.5, peak: 0.7, sways: { times: 3, by: 0.45, moves: 0.3 } }));
        s.from(0.5, () => s.air({ type: "bandpass", freq: 760, q: 0.6, peak: 0.45, sways: { times: 4, by: 0.5, moves: 0.35 } }));
        s.air({ type: "highpass", freq: 3600, peak: 0.05, sways: { times: 5, by: 0.6 } });
        s.strew(9, (at) => s.from(s.between(-0.9, 0.9), () => {
          const f = s.between(2300, 3900), n = 2 + Math.floor(s.rng() * 3);
          for (let i = 0; i < n; i++) s.tone({ type: "sine", freq: f * s.between(0.9, 1.15), to: f * s.between(0.85, 1.2), at: at + i * s.between(0.09, 0.17), dur: 0.09, attack: 0.02, peak: s.between(0.02, 0.06) });
        }));
      } },
      shore: { seconds: 36, tail: 5, level: -24, draw(s) {
        s.air({ type: "lowpass", freq: 520, peak: 0.35, sways: { times: 4, by: 0.4 } });
        s.strew(6, (at, i) => s.from(i % 2 ? 0.4 : -0.4, () => {
          s.chain(s.noise(at, 5), s.filter("bandpass", 500, 0.5, { to: 1300, at, until: at + 2 }), s.swell(at, 1.9, 0.2, 2.6, 0.7));
        }));
      } },
      evening: { seconds: 32, level: -25, draw(s) {
        s.air({ type: "bandpass", freq: 360, q: 0.5, peak: 0.5, sways: { times: 3, by: 0.4 } });
        s.air({ type: "bandpass", freq: 600, q: 1.3, peak: 0.35, sways: { times: 6, by: 0.35 } });
        s.strew(14, (at) => s.from(s.between(-0.9, 0.9), () => {
          for (let i = 0; i < 4; i++) s.tone({ type: "sine", freq: s.vary(4100, 0.02), at: at + i * 0.055, dur: 0.035, attack: 8e-3, peak: 0.022 });
        }));
      } },
      hall: { seconds: 28, level: -25, draw(s) {
        s.hum({ type: "triangle", freq: 98, peak: 0.16, lowpass: 420, sways: { times: 3, by: 0.3 } });
        s.air({ type: "bandpass", freq: 300, q: 0.6, peak: 0.6, sways: { times: 2, by: 0.3 } });
        s.air({ type: "bandpass", freq: 640, q: 1.4, peak: 0.35, sways: { times: 5, by: 0.4 } });
      } },
      /** One of the two has a Prize card or two left. */
      close: { seconds: 32, level: -28, draw(s) {
        s.hum({ type: "triangle", freq: 147, peak: 0.4, lowpass: 700, sways: { times: 8, by: 0.5 } });
        s.hum({ type: "sine", freq: 220, peak: 0.25, sways: { times: 5, by: 0.6 } });
      } }
    },
    room(at) {
      if (at.page !== "match" && at.page !== "end") return ["meadow"];
      const { board } = at;
      const name = board.stadium ? board.cards[board.stadium]?.name : void 0;
      const place = PLACE[name ?? ""] ?? "meadow";
      const near = at.page === "match" && board.turn > 0 && Math.min(board.you.prizes_left, board.foe.prizes_left) <= 2;
      return near ? [place, "close"] : [place];
    },
    hears(m) {
      if (m.beat) return happens(m.beat, m);
      if (m.is === "beat") {
        if (m.step.beats.length) return m.usual.filter((c) => !/^(hit|fall|blocked|draw)$/.test(c.voice));
        return m.usual;
      }
      switch (m.step.kind) {
        case "energy":
          return [{ voice: "draw" }, { voice: "energy", after: 0.27, pan: side(m.step.targets[0], m.before) }];
        case "bench":
          return [{ voice: "lands", after: 0.2, gain: -3, pan: m.theirs ? 0.6 : -0.6 }];
        case "evolve":
          return [{ voice: "grow", pan: side(m.step.targets[0], m.before) }];
        case "stadium":
        case "ability":
          return [{ voice: "ability" }];
        case "retreat":
          return [{ voice: "retreat" }, { voice: "lands", after: 0.28, gain: -2 }];
        case "promote":
          return [{ voice: "retreat", gain: -2 }, { voice: "lands", after: 0.28 }];
        case "attack":
          return [];
        case "play":
          return m.after.stadium !== m.before.stadium && m.after.stadium ? [{ voice: "play" }, { voice: "stadium", after: 0.12 }] : void 0;
        default:
          return void 0;
      }
    }
  };

  // src/table/audio/loud.ts
  function weighting(rate) {
    const [shelfK, passK] = [Math.tan(Math.PI * 1681.974450955533 / rate), Math.tan(Math.PI * 38.13547087602444 / rate)];
    const [Vh, shelfQ, passQ] = [10 ** (3.999843853973347 / 20), 0.7071752369554196, 0.5003270373238773];
    const Vb = Vh ** 0.4996667741545416;
    const [s, p] = [1 + shelfK / shelfQ + shelfK ** 2, 1 + passK / passQ + passK ** 2];
    return [
      [(Vh + Vb * shelfK / shelfQ + shelfK ** 2) / s, 2 * (shelfK ** 2 - Vh) / s, (Vh - Vb * shelfK / shelfQ + shelfK ** 2) / s, 2 * (shelfK ** 2 - 1) / s, (1 - shelfK / shelfQ + shelfK ** 2) / s],
      [1, -2, 1, 2 * (passK ** 2 - 1) / p, (1 - passK / passQ + passK ** 2) / p]
    ];
  }
  var db = (x) => x > 0 ? 20 * Math.log10(x) : -Infinity;
  var lufs = (power) => power > 0 ? -0.691 + 10 * Math.log10(power) : -Infinity;
  var HOPS = 40;
  var SLICE = 8;
  async function loudness(channels, rate, rest = () => null) {
    const hop = Math.round(rate / 100);
    const length = channels[0].length;
    const [[b0, b1, b2, a1, a2], [, , , c1, c2]] = weighting(rate);
    const power = new Float64Array(Math.ceil(length / hop));
    let peak = 0;
    for (const x of channels) {
      let s1 = 0, s2 = 0, p1 = 0, p2 = 0;
      for (let n = 0; n < power.length; n++) {
        const to = Math.min(length, (n + 1) * hop);
        let sum = 0;
        for (let i = n * hop; i < to; i++) {
          const v = x[i];
          if (v > peak) peak = v;
          else if (-v > peak) peak = -v;
          const w = v - a1 * s1 - a2 * s2;
          const y = b0 * w + b1 * s1 + b2 * s2;
          s2 = s1;
          s1 = w;
          const q = y - c1 * p1 - c2 * p2;
          const z = q - 2 * p1 + p2;
          p2 = p1;
          p1 = q;
          sum += z * z;
        }
        power[n] += sum;
        if (n % SLICE === 0) {
          const wait = rest();
          if (wait) await wait;
        }
      }
    }
    let run = 0, most = 0, all = 0;
    for (let n = 0; n < power.length; n++) {
      run += power[n] - (n >= HOPS ? power[n - HOPS] : 0);
      all += power[n];
      most = Math.max(most, run);
    }
    return { peak: db(peak), most: lufs(most / (HOPS * hop)), whole: lufs(all / length) };
  }

  // src/table/audio/synth.ts
  function seeded(seed) {
    let a = seed >>> 0;
    return () => {
      a = a + 1831565813 >>> 0;
      let t = a;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function seedOf(name, take) {
    let h = 2166136261;
    for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619);
    return (h >>> 0) + take * 7919;
  }
  var Synth = class {
    constructor(ctx, seed, seconds, tail = 0) {
      this.ctx = ctx;
      this.rng = seeded(seed);
      this.seconds = seconds;
      this.tail = tail;
      this.out = ctx.destination;
    }
    /** 0 to 1, from the seed. */
    rng;
    /** How long it is without its tail, in seconds, and the tail (0 for a voice). */
    seconds;
    tail;
    out;
    hiss = null;
    /** `x` moved by up to `part` of itself either way: 0.05 for a pitch that is never quite the same. */
    vary(x, part) {
      return x * (1 + (this.rng() * 2 - 1) * part);
    }
    /** A number from a to b. */
    between(a, b) {
      return a + this.rng() * (b - a);
    }
    /** White noise from `at` for `dur` seconds. */
    noise(at, dur) {
      if (!this.hiss) {
        const rate = this.ctx.sampleRate;
        this.hiss = this.ctx.createBuffer(1, rate * (this.tail ? 7 : 1), rate);
        const data = this.hiss.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = this.rng() * 2 - 1;
      }
      const source = this.ctx.createBufferSource();
      source.buffer = this.hiss;
      source.loop = true;
      source.start(at, this.rng() * this.hiss.duration * 0.9);
      source.stop(at + dur);
      return source;
    }
    /** A filter; with `glide`, its frequency goes from `freq` to `to` between `at` and `until`. */
    filter(type, freq, q = 0.707, glide) {
      const f = this.ctx.createBiquadFilter();
      f.type = type;
      f.Q.value = q;
      f.frequency.value = freq;
      if (glide) {
        f.frequency.setValueAtTime(freq, glide.at);
        f.frequency.exponentialRampToValueAtTime(glide.to, glide.until);
      }
      return f;
    }
    /** Opens over `attack` from `at`, then dies away: 60 dB down after `decay` seconds. */
    env(at, attack, decay, peak = 1) {
      const g = this.ctx.createGain();
      const open = at + Math.max(5e-4, attack);
      g.gain.setValueAtTime(0, 0);
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(peak, open);
      g.gain.setTargetAtTime(0, open, decay / 6.9);
      return g;
    }
    /** Swells in over `attack`, holds, and goes over `release`. */
    swell(at, attack, hold, release, peak = 1) {
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0, 0);
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(peak, at + attack);
      g.gain.setValueAtTime(peak, at + attack + hold);
      g.gain.linearRampToValueAtTime(0, at + attack + hold + release);
      return g;
    }
    /** An oscillator from `at` for `dur`; with `to`, its pitch glides there. */
    osc(type, freq, at, dur, to) {
      const o = this.ctx.createOscillator();
      o.type = type;
      o.frequency.value = freq;
      o.frequency.setValueAtTime(freq, at);
      if (to !== void 0) o.frequency.exponentialRampToValueAtTime(to, at + dur);
      o.start(at);
      o.stop(at + dur + 0.01);
      return o;
    }
    /** Joins nodes one after another and lets the last be heard. */
    chain(...nodes) {
      for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]);
      nodes[nodes.length - 1].connect(this.out);
    }
    /** Noise through a filter: a swish, a scrape, a thud, a spark. `to`: its band goes there. */
    burst(o) {
      const f = this.filter(o.type, o.freq, o.q, o.to === void 0 ? void 0 : { to: o.to, at: o.at, until: o.at + o.dur });
      this.chain(this.noise(o.at, o.dur + 0.02), f, this.env(o.at, o.attack ?? 2e-3, o.dur, o.peak));
    }
    /** A plucked tone. `to`: its pitch goes there (a drum falls). */
    tone(o) {
      this.chain(this.osc(o.type, o.freq, o.at, o.dur, o.to), this.env(o.at, o.attack ?? 3e-3, o.dur, o.peak));
    }
    /** Partials struck at once: wood, metal, glass, by how they lie and how long they ring. */
    modal(at, partials) {
      for (const p of partials) this.tone({ type: "sine", freq: p.f, at, dur: p.decay, peak: p.amp, attack: 1e-3 });
    }
    /** Short grains of noise over `span`: paper, crackle, gravel, chain. `accel` over 1 crowds them to the end, under 1 to the start. */
    grains(o) {
      for (let i = 0; i < o.count; i++) {
        const u = i === 0 ? 0 : (i + this.rng() * 0.8) / o.count;
        this.burst({
          at: o.at + o.span * u ** (o.accel ?? 1),
          dur: this.between(...o.dur),
          type: o.type ?? "bandpass",
          freq: this.between(...o.freq),
          q: o.q,
          peak: 10 ** (this.between(...o.db) / 20),
          attack: 8e-4
        });
      }
    }
    /** A soft bowed tone with a breath of noise. */
    brushed(freq, at, dur, peak = 1) {
      this.chain(this.osc("sawtooth", freq, at, dur), this.filter("lowpass", freq * 6, 0.9, { to: freq * 1.5, at, until: at + dur }), this.env(at, 0.018, dur, peak * 0.6));
      this.chain(this.osc("sine", freq, at, dur), this.env(at, 0.012, dur, peak * 0.5));
      this.burst({ at, dur: Math.min(0.12, dur), type: "bandpass", freq: freq * 8, q: 1.2, attack: 0.01, peak: peak * 0.12 });
    }
    // For a room.
    /** What `draw` draws stands there: -1 left, 1 right. (A voice has one channel: its cue's `pan` places it.) */
    from(pan, draw) {
      const was = this.out;
      const place = this.ctx.createStereoPanner();
      place.pan.value = pan;
      place.connect(was);
      this.out = place;
      draw();
      this.out = was;
    }
    /** `count` moments all over the round, never two at once: a drop, a creak, a far hammer. What rings past the end goes on at the beginning, as long as the tail. */
    strew(count, draw) {
      for (let i = 0; i < count; i++) draw(this.seconds * (i + this.between(0.1, 0.9)) / count, i);
    }
    /** Noise that never stops: wind, water, a hall, the hum of a street. `sways`: how it swells, `times` in a round (whole), by
     * `by` of its loudness; `moves`: its band goes up and down by that part of itself as it does. */
    air(o) {
      const f = this.filter(o.type, o.freq, o.q);
      if (o.sways?.moves) this.sway(f.frequency, o.sways.times, o.freq * o.sways.moves);
      this.chain(this.noise(0, this.seconds + this.tail), f, this.swaying(o.sways), this.across(Math.sqrt, o.peak ?? 1));
    }
    /** A tone that never stops: a pipe, a machine, a far choir. Its pitch is set to the nearest that goes round without a seam. */
    hum(o) {
      const freq = Math.max(1, Math.round(o.freq * this.seconds)) / this.seconds;
      const tone = this.osc(o.type, freq, 0, this.seconds + this.tail);
      this.chain(tone, ...o.lowpass ? [this.filter("lowpass", o.lowpass)] : [], this.swaying(o.sways), this.across((x) => x, o.peak ?? 1));
    }
    /** In over the tail and out over it again: as the end is laid over the beginning, the two make one. */
    across(curve, peak) {
      const g = this.ctx.createGain();
      g.gain.value = peak;
      if (!this.tail) return g;
      const rise = Float32Array.from({ length: 65 }, (_, i) => curve(i / 64) * peak);
      g.gain.setValueCurveAtTime(rise, 0, this.tail);
      g.gain.setValueCurveAtTime(rise.slice().reverse(), this.seconds, this.tail);
      return g;
    }
    swaying(sways) {
      const g = this.ctx.createGain();
      g.gain.value = 1;
      if (sways) this.sway(g.gain, sways.times, sways.by);
      return g;
    }
    /** Moves a value up and down by `by`, `times` in a round, from a moment of its own. */
    sway(value, times, by) {
      const wave = this.ctx.createOscillator();
      const depth = this.ctx.createGain();
      const turn = this.rng() * 2 * Math.PI;
      wave.setPeriodicWave(this.ctx.createPeriodicWave(new Float32Array([0, Math.sin(turn)]), new Float32Array([0, Math.cos(turn)]), { disableNormalization: true }));
      wave.frequency.value = Math.max(1, Math.round(times)) / this.seconds;
      depth.gain.value = by;
      wave.connect(depth).connect(value);
      wave.start(0);
    }
  };

  // src/table/audio/player.ts
  var TOP = { peak: -3, loud: -17 };
  var RATE = 48e3;
  var ROOM_RATE = 32e3;
  var TAIL = 3;
  var FADE_MS = 5;
  var SLICE_MS = 5;
  var gainOf = (db2) => 10 ** (db2 / 20);
  var idle = () => new Promise((go) => {
    if (typeof requestIdleCallback === "function") requestIdleCallback(() => go(), { timeout: 400 });
    else setTimeout(go, 16);
  });
  function breather() {
    let since = performance.now();
    return () => performance.now() - since < SLICE_MS ? null : idle().then(() => {
      since = performance.now();
    });
  }
  async function drawVoice(name, voice2, take, rest = breather()) {
    const seconds = voice2.ms / 1e3;
    const ctx = new OfflineAudioContext(1, Math.ceil(RATE * seconds), RATE);
    voice2.draw(new Synth(ctx, seedOf(name, take), seconds));
    const buffer = await ctx.startRendering();
    const data = buffer.getChannelData(0);
    const fade = Math.min(data.length, Math.round(RATE * FADE_MS / 1e3));
    for (let i = 0; i < fade; i++) data[data.length - 1 - i] *= i / fade;
    const { peak, most } = await loudness([data], RATE, rest);
    if (!(peak > -90)) return null;
    buffer.__name = name;
    return { buffer, gain: gainOf(voice2.level + Math.min(TOP.peak - peak, TOP.loud - most)) };
  }
  async function drawRoom(name, room, rest = breather()) {
    const tail = room.tail ?? TAIL;
    const ctx = new OfflineAudioContext(2, Math.ceil(ROOM_RATE * (room.seconds + tail)), ROOM_RATE);
    room.draw(new Synth(ctx, seedOf(name, 0), room.seconds, tail));
    const buffer = await ctx.startRendering();
    const round = Math.round(room.seconds * ROOM_RATE);
    const sides = [0, 1].map((c) => buffer.getChannelData(c));
    for (const side2 of sides) for (let i = round; i < side2.length; i++) side2[i % round] += side2[i];
    const { peak, whole } = await loudness(sides.map((side2) => side2.subarray(0, round)), ROOM_RATE, rest);
    if (!(peak > -90)) return null;
    buffer.__name = name;
    return { buffer, gain: gainOf(room.level + Math.min(TOP.peak - peak, TOP.loud - whole)) };
  }

  // ../../../../../tmp/pkpol/hear/entry.ts
  var third = (d, rate) => {
    let a = 0, b = 0, lo = 0, mid = 0, hi = 0;
    const k = (f) => 1 - Math.exp(-2 * Math.PI * f / rate), ka = k(200), kb = k(2e3);
    for (const x of d) {
      a += ka * (x - a);
      b += kb * (x - b);
      lo += a * a;
      mid += (b - a) ** 2;
      hi += (x - b) ** 2;
    }
    const all = lo + mid + hi || 1;
    return [lo, mid, hi].map((v) => Math.round(100 * v / all));
  };
  window.measure = async () => {
    const out = [];
    for (const [name, v] of Object.entries(sound_default.voices)) {
      const t = performance.now(), d = await drawVoice(name, v, 0);
      if (!d) {
        out.push([name, "SILENT"]);
        continue;
      }
      const x = d.buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > 3e-3) last = i;
      let max = 0, end = 0;
      for (const s of x) max = Math.max(max, Math.abs(s));
      for (let i = x.length - 960; i < x.length - 240; i++) end = Math.max(end, Math.abs(x[i]));
      const l = await loudness([x.map((s) => s * d.gain)], d.buffer.sampleRate);
      out.push([name, `${v.ms} ms, sounds ${Math.round(last / 48)}`, `level ${v.level}`, `peak ${l.peak.toFixed(1)}`, `loud ${l.most.toFixed(1)}`, `low/mid/high ${third(x, 48e3).join("/")}`, `first ${(Math.abs(x[0]) / max).toFixed(3)} end ${(end / max).toFixed(3)}`, `${Math.round(performance.now() - t)} ms to draw`]);
    }
    for (const [name, r] of Object.entries(sound_default.rooms)) {
      const t = performance.now(), d = await drawRoom(name, r);
      if (!d) {
        out.push([name, "SILENT"]);
        continue;
      }
      const n = Math.round(r.seconds * d.buffer.sampleRate), x = d.buffer.getChannelData(0).subarray(0, n), rms = (a, b) => {
        let s = 0;
        for (let i = a; i < b; i++) s += x[i] ** 2;
        return 10 * Math.log10(s / (b - a) + 1e-12);
      };
      const w = 3200, parts = Array.from({ length: Math.floor(n / w) }, (_, i) => rms(i * w, i * w + w));
      let step = 0;
      for (let i = 1; i < n; i++) step = Math.max(step, Math.abs(x[i] - x[i - 1]));
      out.push([`room ${name}`, `${r.seconds} s`, `level ${r.level}`, `seam ${(Math.abs(x[0] - x[n - 1]) / step).toFixed(2)} of its largest step`, `before/after the seam ${rms(n - 16e3, n).toFixed(1)}/${rms(0, 16e3).toFixed(1)} dB`, `quietest/loudest tenth ${Math.min(...parts).toFixed(0)}/${Math.max(...parts).toFixed(0)}`, `low/mid/high ${third(x, d.buffer.sampleRate).join("/")}`, `${Math.round(performance.now() - t)} ms to draw`]);
    }
    return out;
  };
})();
