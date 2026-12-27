p='Blows.tsx'; s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(a[:70],s.count(a))
    s=s.replace(a,b)
sub("import { BLOW, BORN, CAST, GROWS, Now, SET, SWALLOWED, THEIRS_BORN, armedAt, burnsIn, cardIn, inTime, lookOf, meltedOf, setsIn, type Doing } from './doing';",
"import { BLOW, BORN, CAST, GROWS, HEAVY, Now, SET, SMOKES, SWALLOWED, THEIRS_BORN, armedAt, burnsIn, cardIn, inTime, lookOf, meltedOf, type Doing } from './doing';")
# likenesses
sub("""  // One that dies into its hearth is the same thing in another place then: a likeness of it stays, to be struck and to burn.
""","""  // One that dies into its hearth, or is sent home, is the same thing in another place then: a likeness of it stays, to be struck and to burn, or to be lost in the smoke.
""")
sub("    for (const id of doing.ashes.keys()) {\n","    for (const id of [...doing.ashes.keys(), ...doing.home.keys()]) {\n")
sub("  /** Likenesses of those that die into a hearth. */","  /** Likenesses of those that die into a hearth, or are sent home. */")
sub("""  const gathers = (source?.kind === 'spell' ? CAST : 40) * slow, rose = new Set(d.rises.values());
  /** After how many ms a stone is gone from its bed. */
  const leaves = (id: string) => (melted.has(id) ? d.melts : rose.has(id) ? gathers : 0);
""","""  const rose = new Map([...d.rises].map(([id, stone]) => [stone, d.lands.get(id)!]));
  /** After how many ms a stone is gone from its bed. */
  const leaves = (id: string) => (melted.has(id) ? d.melts : rose.get(id)?.starts ?? 0);
""")
sub("""      copy.style.visibility = 'hidden';
    }
  }
  // The others close""","""      copy.style.visibility = 'hidden';
    } else if (d.home.has(copy.dataset.own ?? '')) for (const a of copy.getAnimations?.() ?? []) { // the likeness stands; this one goes to their hand, once the smoke has it
      const waits = d.home.get(copy.dataset.own!)!.at + SMOKES;
      a.effect?.updateTiming({ delay: waits });
      go(copy, [{ opacity: 0 }, { opacity: 0 }], { duration: waits });
    }
  }
  // The others close""")
sub("""    const closes = Math.max(...fallen.map((id) => d.hits.get(id)?.at ?? HIT_MS)) + 300 * slow;
""","""    const closes = Math.max(...fallen.map((id) => { const home = d.home.get(id); return home ? home.at + SMOKES - 300 * slow : d.hits.get(id)?.at ?? HIT_MS; })) + 300 * slow;
""")
sub("""    if (lay && d.kind === 'hit') return""","""    const self = [...d.rises].find(([, stone]) => stone === id)?.[0];
    if (self) return spot(self); // it has stepped out of the fire, and does what it does from where it stands
    if (lay && d.kind === 'hit') return""")
# rose stones burst by weight
sub("""    sheet.add(acts.glow(from, 74 * u * small, cold ? '#9fc8ff' : '#ffb04a', goes, 420), acts.embers(from, 12, u * small, goes, { up: 260, wide: 1.2, ms: 640, cool: cold }));
""","""    const bears = Math.max(0, (rose.get(id)?.weight ?? 0) - HEAVY); // the fire that a giant steps out of leaps higher
    sheet.add(acts.glow(from, (74 + bears * 9) * u * small, cold ? '#9fc8ff' : '#ffb04a', goes, 420 + bears * 20), acts.embers(from, 12 + Math.round(bears * 3), u * small, goes, { up: 260 + bears * 30, wide: 1.2, ms: 640 + bears * 25, cool: cold }));
""")
a=s.index("  // ---- a minion is set into the window\n"); b=s.index("  // ---- a spell: its round is held up to the sun\n")
s=s[:a]+"""  /** What lies on a thing goes with it: it may be on its way to another place in its row, or grow, while that is seen. */
  const rides = (e: HTMLElement, at: Spot, w: number) => (act: Act): Act => ({ ...act, draw(x, t, s) {
    const r = e.getBoundingClientRect(), now = centre(r), size = r.width / w;
    x.translate(now.x, now.y);
    x.scale(size, size);
    x.translate(-at.x, -at.y);
    act.draw(x, t, s);
  } });
  /** It comes down in its frame, out of a hand or out of the fire: that gives under it, light runs out along the leads, splinters and dust jump, and what is near rattles. */
  const comesDown = (id: string, e: HTMLElement, to: Spot, weight: number, lies: number, who: 'you' | 'foe', on = (act: Act) => act) => {
    const wide = e.offsetWidth, foot = { x: to.x, y: to.y + e.offsetHeight * 0.46 };
    go(e, [{ transform: `translateY(${weight * 0.35 * pane}px) scale(${1.02 + weight * 0.003}, ${0.975 - weight * 0.004})` }, { transform: `translateY(${-weight * 0.12 * pane}px) scale(.995,1.008)`, offset: 0.45 }, { transform: 'none' }], { duration: 150 + weight * 9, delay: lies, composite: 'add' });
    go(e.querySelector('.hs-glass'), [{ filter: 'brightness(1.9)' }, { filter: 'brightness(1)' }], { duration: 300, delay: lies });
    sheet.add(on(acts.ripple(to, box(l.half[who]), leads, who === 'foe' ? '#cfe8ff' : '#fff0b0', t0 + lies, (150 + weight * 46) * pane, 420 + weight * 22, 0.45 + weight * 0.045)));
    for (const side of [-1, 1]) sheet.add(on(acts.splinters({ x: foot.x + side * wide * 0.46, y: foot.y }, { n: 3 + Math.round(weight * 0.8), colours: ['#fff6d6', '#ffd98a', '#d8c9b0'], u: pane, way: side > 0 ? -0.5 : Math.PI + 0.5, spread: 1.3, speed: 230 + weight * 26, size: 2.4 + weight * 0.12 }, t0 + lies, 420)));
    if (weight >= 5) sheet.add(acts.dust(to.x - wide, to.x + wide, glass.y, Math.round(weight * 2), u, t0 + lies + 70));
    rattle(to, weight * 0.55, lies, [id]);
    if (weight < 5.5) return;
    // The table feels it: the stones hop in their beds.
    for (const w of ['you', 'foe'] as const) for (const [i, stone] of board[w].hearth.entries()) {
      const bed = bedOf(w, i), hop = ((weight - 3) * 1.1 * u) / (1 + Math.hypot(bed.x - to.x, bed.y - to.y) / (900 * u));
      if (d.born !== stone && !d.ashes.has(stone)) go(el(`thing:${stone}`), [{ transform: 'none', easing: 'ease-out' }, { transform: `translateY(${-hop}px) rotate(${i % 2 ? 3 : -3}deg)`, offset: 0.4, easing: 'ease-in' }, { transform: 'none', offset: 0.8 }, { transform: `translateY(${-hop * 0.2}px)`, offset: 0.9 }, { transform: 'none' }], { duration: 170 + weight * 8, delay: lies + 20 + i * 6, composite: 'add' });
    }
  };
  /** How high over its place one hangs before it comes down, and how large it is there. */
  const hangs = (weight: number) => ({ up: (18 + weight * 2.5) * pane, size: 1.13 + weight * 0.008 });

  // ---- a minion is set into the window
  if (d.set) {
    const id = d.set, e = el(`thing:${id}`), out = letGo ?? eye?.rect ?? null, to = stands.get(id);
    if (e && to) {
      const { at: lies, weight } = d.lands.get(id)!, { up, size } = hangs(weight), far = out ? { x: centre(out).x - to.x, y: centre(out).y - to.y, grown: Math.min(eye ? 4 : 1.6, out.width / e.offsetWidth) } : { x: 0, y: -50 * pane, grown: 1.15 };
      go(e, [
        { transform: `translate(${far.x}px, ${far.y}px) scale(${Math.max(0.6, far.grown)})`, zIndex: 40, easing: 'cubic-bezier(.3,.6,.5,1)' },
        { transform: `translate(${far.x * 0.12}px, ${far.y * 0.12 - up}px) scale(${size})`, zIndex: 40, offset: 0.56, easing: 'cubic-bezier(.7,0,1,.6)' },
        { transform: 'none', zIndex: 40 },
      ], { duration: lies });
      if (eye) shines(e, lies);
      comesDown(id, e, to, weight, lies, by);
      paid(to);
    }
  }

  // ---- those that are called: their glass flies there and is put together; one with weight over its place, and it falls into it
  d.called.forEach((id) => {
    const e = el(`thing:${id}`), to = stands.get(id), c = cardIn(d, id), who = board.you.minions.includes(id) ? 'you' as const : 'foe' as const;
    if (!e || !to || !c) return;
    const { starts, at: stood, weight } = d.lands.get(id)!, heavy = weight >= HEAVY, { up, size } = heavy ? hangs(weight) : { up: 0, size: 1 }, ms = stood - starts, joined = ms * (heavy ? 0.6 : 1);
    const stone = d.rises.get(id), lay = stone && (['you', 'foe'] as const).find((w) => before[w].hearth.includes(stone)), from = (lay ? bedOf(lay, before[lay].hearth.indexOf(stone)) : d.source ? origin(d.source) : undefined) ?? spot(board[who].hero) ?? to;
    const job = jobOf(c.art, 'pane', who === 'you' ? 'warm' : 'cool', k, l.pane), w = e.offsetWidth, h = e.offsetHeight, on = rides(e, to, w), nth = [...d.lands.keys()].indexOf(id);
    const hides = go(e, [{ opacity: 0 }, { opacity: 0 }], { duration: 3000 });
    const put = (picture: ImageBitmap | undefined, late: number) => {
      const gone = performance.now() - t0, begins = Math.max(gone, starts), shows = begins - gone + (picture ? joined : 0), lies = shows + ms - joined;
      if (picture) sheet.add(on(acts.comes({ x: to.x - (w * size) / 2, y: to.y - (h * size) / 2 - up, w: w * size, h: h * size }, picture, from, nth + late, t0 + begins, joined)));
      hides?.cancel();
      go(e, [{ opacity: 0 }, { opacity: 0 }], { duration: shows });
      if (heavy) {
        go(e, [{ transform: `translateY(${-up}px) scale(${size})`, zIndex: 40, easing: 'cubic-bezier(.7,0,1,.6)' }, { transform: 'none', zIndex: 40 }], { duration: ms - joined, delay: shows });
        sheet.add(on(acts.glow({ x: to.x, y: to.y - up }, 150 * pane, '#fff4cc', t0 + gone + shows - 20, 300)));
        comesDown(id, e, to, weight, gone + lies, who, on);
        return;
      }
      sheet.add(on(acts.ripple(to, box(l.half[who]), leads, who === 'foe' ? '#cfe8ff' : '#fff0b0', t0 + gone + lies, 240 * pane, 440, 0.6)), on(acts.glow(to, 130 * pane, '#fff4cc', t0 + gone + lies - 40, 300)));
      go(e, [{ transform: 'scale(1.06)' }, { transform: 'scale(.985)', offset: 0.5 }, { transform: 'none' }], { duration: 220, delay: lies, composite: 'add' });
    };
    const there = baked(job);
    if (there) put(there.on, 0);
    else void Promise.race([bake(job), new Promise<null>((late) => setTimeout(late, 340, null))]).then((made) => put(made?.on, 1)); // its glass is not cut yet
  });

  // ---- those that are sent home: smoke takes them where they stand, and out of it they are on their way
  for (const [id, { at, weight }] of d.home) {
    const like = gone.get(id), e = el(`thing:${id}`), b = body(id);
    if (!like || !b) continue;
    sheet.add(acts.smoke({ x: b.at.x - b.w / 2, y: b.at.y - b.h / 2, w: b.w, h: b.h }, Math.round(9 + weight * 1.5), pane, t0 + at - 30, SMOKES + 420 + weight * 16));
    rattle(b.at, (weight - 3) * 0.4, at + SMOKES, [id]);
    go(like, [{ transform: 'none' }, { transform: `translateY(${-4 * pane}px) scale(1.02)`, offset: 0.4 }, { transform: `translateY(${-10 * pane}px) scale(.9)` }], { duration: SMOKES, delay: at, easing: 'ease-in' });
    go(like, [{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }], { duration: SMOKES, delay: at, fill: 'forwards' });
    setTimeout(() => like.remove(), at + SMOKES + 20);
    const slid = came(e), there = slid && { translate: `${slid.x}px ${slid.y}px`, scale: String(slid.grown), zIndex: 40 }, ms = 320;
    if (!e || !there) continue;
    const waits = at + SMOKES - 30, whole = waits + ms;
    go(e, [{ ...there, opacity: 0 }, { ...there, opacity: 0, offset: waits / whole, easing: 'cubic-bezier(.4,0,.25,1)' }, { opacity: 1, offset: (waits + 60) / whole }, { translate: '0 0', scale: '1', opacity: 1, zIndex: 40 }], { duration: whole });
  }

"""+s[b:]
# grown uses rides
sub("""    // It swells, and may be closing a gap meanwhile: what lies on it goes with it.
    const on = (act: Act): Act => ({ ...act, draw(x, t, s) {
      const r = e.getBoundingClientRect(), at = centre(r), size = r.width / b.w;
      x.translate(at.x, at.y);
      x.scale(size, size);
      x.translate(-b.at.x, -b.at.y);
      act.draw(x, t, s);
    } });
""","""    const on = rides(e, b.at, b.w); // it swells, and may be closing a gap meanwhile
""")
open(p,'w').write(s)
p='paint/acts.ts'; s=open(p).read()
s=s.rstrip('\n')+"""

/** Smoke that a thing is lost in: it billows up from its foot, stands before it, and thins out. */
export function smoke(r: Rect, n: number, u: number, t0: number, ms: number): Act {
  const all = Array.from({ length: n }, (_, i) => {
    const low = i / n; // the first come from the foot, the last hide its head
    return { x: r.x + r.w * rnd(0.08, 0.92), y: r.y + r.h * (1 - 0.85 * low) + rnd(-8, 8) * u, r: r.w * rnd(0.26, 0.42), late: 0.13 * low + rnd(0, 0.03), up: rnd(20, 70) * u, way: rnd(-34, 34) * u, tone: pick(['214 208 222', '178 170 190', '142 134 158']) };
  });
  return {
    t0, ms, draw(x, t) {
      for (const p of all) {
        const v = clamp((t - p.late) / (1 - p.late)), s = p.r * (0.45 + 0.75 * out(v));
        if (!v) continue;
        const X = p.x + p.way * v, Y = p.y - p.up * out(v), g = x.createRadialGradient(X, Y, 0, X, Y, s);
        g.addColorStop(0, `rgb(${p.tone} / .92)`);
        g.addColorStop(0.55, `rgb(${p.tone} / .62)`);
        g.addColorStop(1, `rgb(${p.tone} / 0)`);
        x.globalAlpha = clamp(v * 9) * (1 - v) ** 1.3;
        x.fillStyle = g;
        x.fillRect(X - s, Y - s, 2 * s, 2 * s);
      }
    },
  };
}
"""
open(p,'w').write(s)
p='sound.ts'; s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(a[:70],s.count(a))
    s=s.replace(a,b)
sub("""  cast: v(620, -9, (s) => {""","""  rises: v(900, -7, (s) => { // the fire leaps out of a bed and somebody comes together over his place; he lands at 0.46, with a voice of `SETS`
    flame(s, 0, 0.5, 96, 1.1);
    s.burst({ at: 0, dur: 0.5, type: 'lowpass', freq: 260, to: 620, q: 0.6, attack: 0.34, peak: 1.1 });
    for (let i = 0; i < 12; i++) glass(s, 0.3 * (1 - (1 - i / 12) ** 1.6), s.between(1100, 2900), 0.05, 0.08 + 0.02 * i);
    embers(s, 0.05, 0.6, 18, 0.5);
  }, 2),
  cast: v(620, -9, (s) => {""")
sub("""  vanish: v(320, -14, (s) => {""","""  home: v(460, -9, (s) => { // smoke, and one who was there is not: a puff, and its glass is drawn away
    s.burst({ at: 0, dur: 0.3, type: 'lowpass', freq: 900, to: 260, q: 0.6, attack: 0.012, peak: 1.5 });
    thud(s, 0, 150, 0.1, 0.5);
    glass(s, 0.13, s.vary(note('E5'), 0.02), 0.2, 0.3);
    swish(s, 0.12, 0.16, 700, 2600, 0.7);
  }, 2),
  homeGreat: v(760, -6, (s) => { // the same with a giant in it: the frame is empty, and the leads settle
    thud(s, 0, 96, 0.26, 0.9);
    s.burst({ at: 0, dur: 0.46, type: 'lowpass', freq: 620, to: 150, q: 0.6, attack: 0.014, peak: 2 });
    swish(s, 0.12, 0.22, 320, 1500, 0.9);
    creak(s, 0.14, 0.26, 130, 0.35);
    leads(s, 0.17, 6, 0.24, 0.7);
  }, 2),
  vanish: v(320, -14, (s) => {""")
sub("""  if (d.set) {
    const c = cardIn(d, d.set), weight = ((c?.attack ?? 1) + (c?.health ?? 1)) / 2 + (c?.cost ?? 0) * 0.35;
    put(SETS.find(([least]) => weight >= least)![1], setsIn(by) * slow, 0, side(d, d.set));
  }
""","""  let nthCalled = 0;
  for (const [id, { at: lies, weight }] of d.lands) { // out of a hand, or out of the fire: a giant is as heavy
    const heavy = weight >= HEAVY;
    if (id !== d.set) put(heavy ? 'rises' : 'gather', lies - 460, nthCalled++ ? -3 : 0, side(d, id));
    if (id === d.set || heavy) put(SETS.find(([least]) => weight >= least)![1], lies, 0, side(d, id));
  }
  for (const [id, { at: lost, weight }] of d.home) put(weight >= GREAT_HOME ? 'homeGreat' : 'home', lost, Math.min(0, weight - 4), side(d, id));
""")
sub("""  d.called.forEach((id, i) => put('gather', ((spell ? CAST : 40) + 460) * slow - 460 + i * 90, i ? -3 : 0, side(d, id)));
""","")
sub("""    else if (!dies) put('vanish', 60);
""","")
sub("const SETS: ","""const GREAT_HOME = 6;
const SETS: """)
sub("import { BLOW, BORN, CAST, SWALLOWED, THEIRS_BORN, armedAt, cardIn, doingOf, lookOf, meltedOf, setsIn, slowness, type Doing } from './doing';","import { BLOW, BORN, CAST, HEAVY, SWALLOWED, THEIRS_BORN, armedAt, cardIn, doingOf, lookOf, meltedOf, slowness, type Doing } from './doing';")
sub("""    const c = cardIn(d, id), dies = board[who].graveyard.includes(id) || board[who].hearth.includes(id) || !board.cards[id];
    if (dies && nth < 3)""","""    const c = cardIn(d, id);
    if (!d.home.has(id) && nth < 3)""")
open(p,'w').write(s)
