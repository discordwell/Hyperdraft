// A tiny made-up fight, only to prove the players: a ship of three cells on ten by ten squares that must go two ahead, and two foes.
// Hiding wins it about three times in four, and the table has to say so. It is no toy and nobody should play it. What is measured on it are the players; `K` is what the tests of the tool turn.

export const GRID = 'square';
export const LINEUPS = [{ id: 'lancers', name: 'Two that kill along the line ahead' }, { id: 'rams', name: 'Two that ram' }, { id: 'mixed', name: 'One of each' }];
export const NAMES = { guns: 'A full side', torpedo: 'Torpedo', corvette: 'Corvette', plating: 'Brace a side' };
export const K = { size: [10, 10], wide: 1, long: 3, at: [4, 7], hull: 40, delay: 1, load: 2, crew: 2, torpedoes: 3, corvettes: 2, guns: 5, reach: 5, hits: 1.25, foes: 2 };

const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const SIDES = ['bow', 'starboard', 'stern', 'port'];
const FOE = { lancer: { hull: 16, hit: 7, go: 2 }, ram: { hull: 14, hit: 8, go: 3 } };
const roll = (s) => { s.dice = (Math.imul(s.dice ^ (s.dice >>> 15), 0x2c1b3c6d) + 0x6d2b79f5) >>> 0; return s.dice / 4294967296; };
const copy = (s) => JSON.parse(JSON.stringify(s));
const cellsOf = (k, b) => { const [dx, dy] = DIRS[b.d], out = []; for (let a = (k.long - 1) / 2; a >= -(k.long - 1) / 2; a--) for (let c = -(k.wide - 1) / 2; c <= (k.wide - 1) / 2; c++) out.push([b.x + dx * a - dy * c, b.y + dy * a + dx * c]); return out; };
const isHers = (k, b, [x, y]) => { const [dx, dy] = DIRS[b.d], a = (x - b.x) * dx + (y - b.y) * dy, c = (x - b.x) * dy - (y - b.y) * dx; return Math.abs(a) <= (k.long - 1) / 2 && Math.abs(c) <= (k.wide - 1) / 2; };
/** Her outermost cells on one side: a gun stands on each. */
const edge = (k, b, i) => { const [dx, dy] = DIRS[(b.d + i) % 4]; return cellsOf(k, b).filter(([x, y]) => !isHers(k, b, [x + dx, y + dy])); };
const on = (s, [x, y]) => x >= 0 && y >= 0 && x < s.k.size[0] && y < s.k.size[1];
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const fits = (s, b) => cellsOf(s.k, b).every((c) => on(s, c));

export function make(k) {
  const start = (seed, lineup, difficulty) => {
    const s = { k, hard: difficulty !== 'regular', dice: (seed * 2654435761) >>> 0, turn: 1, crew: k.crew, me: { x: k.at[0], y: k.at[1], d: 0, hull: k.hull, sh: [4, 4, 4, 4], ready: [0, 0, 0, 0] }, wheel: null, foes: [], small: [], torp: k.torpedoes, corv: k.corvettes, next: 1 };
    roll(s);
    const kinds = Array.from({ length: k.foes }, (_, i) => ({ lancers: 'lancer', rams: 'ram' })[lineup] ?? ['lancer', 'ram'][i % 2]);
    kinds.forEach((kind, i) => { s.foes.push({ id: `f${i + 1}`, kind, x: Math.floor((i + roll(s)) * (k.size[0] / k.foes)), y: Math.floor(roll(s) * 3), d: 2, hull: Math.round(FOE[kind].hull * (s.hard ? 1.25 : 1)), fire: [] }); });
    for (const f of s.foes) aim(s, f);
    return s;
  };

  const over = (s) => (s.me.hull <= 0 ? 'lost' : s.foes.length === 0 ? 'won' : null);

  const legal = (s) => {
    const a = [{ key: 'end', kind: 'end', text: 'End the turn' }];
    const add = (key, kind, text) => a.push({ key, kind, text });
    if (over(s)) return a;
    for (const i of [1, 3]) if (s.me.ready[i] === 0) add(`fire:${SIDES[i]}`, 'fire', `Fire the ${SIDES[i]} side`);
    if (s.crew <= 0) return a;
    if (!s.wheel) { add('helm:port', 'helm', 'Wheel to port'); add('helm:starboard', 'helm', 'Wheel to starboard'); add('helm:slow', 'helm', 'One ahead, not two'); }
    for (const i of [1, 3]) if (s.me.ready[i] === -1) add(`load:${SIDES[i]}`, 'load', `Load the ${SIDES[i]} side`);
    for (let i = 0; i < 4; i++) if (s.me.sh[i] < 4) add(`brace:${SIDES[i]}`, 'brace', `Brace ${SIDES[i]}`);
    if (s.torp > 0) add('torpedo', 'small', 'A torpedo from the bow');
    if (s.corv > 0 && !s.small.some((x) => x.kind === 'corvette')) for (const i of [0, 1, 3]) add(`corvette:${SIDES[i]}`, 'small', `A corvette to ${SIDES[i]}`);
    return a;
  };

  /** Hits her on the side the shot came from, a foe or a small ship. */
  const hit = (s, ev, by, target, dmg, d) => {
    if (target === s.me) {
      const side = (d - s.me.d + 6) % 4;
      const stopped = Math.min(s.me.sh[side], dmg);
      s.me.sh[side] -= stopped; s.me.hull -= dmg - stopped;
      ev.push({ t: 'hit', by, to: 'me', dmg: dmg - stopped, stopped });
    } else {
      const took = Math.min(target.hull, dmg);
      target.hull -= took;
      ev.push({ t: 'hit', by, to: target.id, dmg: took, stopped: 0 });
    }
  };
  const bury = (s) => { s.foes = s.foes.filter((f) => f.hull > 0); s.small = s.small.filter((x) => x.hull > 0); };
  const thing = (s, c, not) => (s.me !== not && isHers(s.k, s.me, c) ? s.me : (s.foes.find((f) => f !== not && f.hull > 0 && same([f.x, f.y], c)) ?? s.small.find((x) => x !== not && x.hull > 0 && same([x.x, x.y], c)) ?? null));

  /** A foe takes aim: squares, which it will hit at the next end whoever is there by then. */
  function aim(s, f) {
    const at = (dir, n) => Array.from({ length: n }, (_, i) => [f.x + DIRS[dir][0] * (i + 1), f.y + DIRS[dir][1] * (i + 1), dir]).filter((c) => on(s, c));
    f.fire = f.kind === 'lancer' ? at(f.d, 6) : [0, 1, 2, 3].flatMap((d) => at(d, 1));
  }

  /** Each foe looks for a square and a heading from which its fire covers most of her. */
  function drive(s, f) {
    const me = cellsOf(s.k, s.me);
    let best = null, most = -Infinity;
    for (const t of [0, 1, 3]) {
      const d = (f.d + t) % 4;
      for (let n = 0; n <= FOE[f.kind].go; n++) {
        const to = { ...f, d, x: f.x + DIRS[d][0] * n, y: f.y + DIRS[d][1] * n };
        if (!on(s, [to.x, to.y]) || (n > 0 && thing(s, [to.x, to.y], f))) break;
        const was = f.fire; const g = { ...to }; aim(s, g);
        const covers = g.fire.filter((c) => isHers(s.k, s.me, c)).length;
        const v = covers * 10 - Math.min(...me.map((m) => Math.abs(m[0] - to.x) + Math.abs(m[1] - to.y))) + roll(s);
        f.fire = was;
        if (v > most) { most = v; best = g; }
      }
    }
    if (best) Object.assign(f, best);
  }

  const turnHer = (s, by) => { const b = { ...s.me, d: (s.me.d + by + 4) % 4 }; if (fits(s, b)) s.me.d = b.d; };
  const helm = (s, what) => { if (what === 'port') turnHer(s, -1); else if (what === 'starboard') turnHer(s, 1); };

  const step = (from, key) => {
    const s = copy(from), ev = [];
    const [what, arg] = key.split(':');
    const use = (id) => ev.push({ t: 'use', id });
    if (what === 'fire') {
      const i = SIDES.indexOf(arg), d = (s.me.d + i) % 4;
      const struck = new Set();
      use('guns');
      for (const c of edge(s.k, s.me, i)) for (let n = 1; n <= s.k.reach; n++) {
        const t = thing(s, [c[0] + DIRS[d][0] * n, c[1] + DIRS[d][1] * n], s.me);
        if (t) { hit(s, ev, 'guns', t, s.k.guns, d); struck.add(t); break; }
      }
      ev.push({ t: 'side', side: arg, hits: [...struck].filter((t) => s.foes.includes(t)).length });
      s.me.ready[i] = s.k.load === 0 ? 0 : -1;
      if (s.k.load === 0) s.me.ready[i] = 1;
      bury(s);
      return { state: s, events: ev };
    }
    if (what !== 'end') {
      s.crew--;
      if (what === 'helm') { if (s.k.delay === 0) { s.wheel = { what: arg, in: 0 }; helm(s, arg); } else s.wheel = { what: arg, in: s.k.delay }; }
      if (what === 'load') s.me.ready[SIDES.indexOf(arg)] = s.k.load;
      if (what === 'brace') { s.me.sh[SIDES.indexOf(arg)] = 4; use('plating'); }
      const beside = (i, n) => { const [dx, dy] = DIRS[(s.me.d + i) % 4]; return [s.me.x + dx * n, s.me.y + dy * n]; };
      if (what === 'torpedo') { s.torp--; const [x, y] = beside(0, (s.k.long + 1) / 2); use('torpedo'); if (on(s, [x, y]) && !thing(s, [x, y])) s.small.push({ id: `s${s.next++}`, kind: 'torpedo', x, y, d: s.me.d, hull: 1 }); }
      if (what === 'corvette') { s.corv--; const i = SIDES.indexOf(arg); const [x, y] = beside(i, ((i === 0 ? s.k.long : s.k.wide) + 1) / 2); use('corvette'); if (on(s, [x, y]) && !thing(s, [x, y])) s.small.push({ id: `s${s.next++}`, kind: 'corvette', x, y, d: s.me.d, hull: 8 }); }
      return { state: s, events: ev };
    }
    const wheelNow = s.wheel && s.wheel.in === 0;
    const slow = () => s.wheel?.what === 'slow' && s.wheel.in === 0;
    const go = () => {
      for (let n = 0; n < (slow() ? 1 : 2); n++) {
        const [dx, dy] = DIRS[s.me.d];
        const to = { ...s.me, x: s.me.x + dx, y: s.me.y + dy };
        if (!fits(s, to)) { s.me.hull -= 1; ev.push({ t: 'hit', by: 'the edge', to: 'me', dmg: 1, stopped: 0 }); for (const by of [1, -1]) { const b = { ...s.me, d: (s.me.d + by + 4) % 4 }; if (fits(s, { ...b, x: b.x + DIRS[b.d][0], y: b.y + DIRS[b.d][1] })) { s.me.d = b.d; break; } } if (!fits(s, { ...s.me, x: s.me.x + DIRS[s.me.d][0], y: s.me.y + DIRS[s.me.d][1] })) s.me.d = (s.me.d + 2) % 4; break; }
        const ahead = () => { for (const c of edge(s.k, to, 0)) { const t = thing(s, c, s.me); if (t) return t; } return null; };
        const t = ahead();
        if (t) { hit(s, ev, 'her bow', t, 6, s.me.d); if (s.foes.includes(t)) hit(s, ev, t.id, s.me, 3, (s.me.d + 2) % 4); bury(s); if (ahead()) break; }
        s.me.x = to.x; s.me.y = to.y;
        for (const x of s.small) if (x.kind === 'corvette') { const c = [x.x + dx, x.y + dy]; if (on(s, c) && !thing(s, c, x)) { x.x = c[0]; x.y = c[1]; } }
      }
    };
    // With orders at once she is gone before they fire; otherwise they fire at where she still is.
    if (s.k.delay === 0) go();
    for (const f of s.foes) {
      const done = new Set();
      for (const [x, y, d] of f.fire) {
        const t = thing(s, [x, y], f);
        if (!t || done.has(t)) continue;
        if (f.kind === 'lancer' && done.size > 0) break;
        done.add(t);
        hit(s, ev, f.id, t, Math.round(FOE[f.kind].hit * s.k.hits), d);
        if (f.kind === 'ram' && t === s.me) hit(s, ev, f.id, f, 2, d);
      }
    }
    bury(s);
    if (s.k.delay > 0) { if (s.wheel) s.wheel.in--; if (s.wheel?.in === 0) helm(s, s.wheel.what); go(); }
    for (const t of s.small.filter((x) => x.kind === 'torpedo')) for (let n = 0; n < 3 && t.hull > 0; n++) {
      const c = [t.x + DIRS[t.d][0], t.y + DIRS[t.d][1]];
      if (!on(s, c)) { t.hull = 0; break; }
      const o = thing(s, c, t);
      if (o) { hit(s, ev, 'torpedo', o, 10, t.d); t.hull = 0; } else { t.x = c[0]; t.y = c[1]; }
    }
    bury(s);
    for (const f of s.foes) drive(s, f);
    if (wheelNow || s.wheel?.in === 0) s.wheel = null;
    s.me.ready = s.me.ready.map((n) => (n > 0 ? n - 1 : n));
    s.turn++; s.crew = s.k.crew;
    return { state: s, events: ev };
  };

  const see = (s) => ({
    turn: s.turn, size: s.k.size,
    me: {
      cells: cellsOf(s.k, s.me), facing: DIRS[s.me.d], hull: Math.max(0, s.me.hull), hullMax: s.k.hull,
      shields: Object.fromEntries(SIDES.map((n, i) => [n, s.me.sh[i]])),
      ready: { port: s.me.ready[3] === 0, starboard: s.me.ready[1] === 0 },
      orders: [...(s.wheel && s.wheel.in > 0 ? [{ text: s.wheel.what === 'slow' ? 'one ahead' : `wheel to ${s.wheel.what}`, in: s.wheel.in }] : []), ...[1, 3].filter((i) => s.me.ready[i] > 0).map((i) => ({ text: `loading ${SIDES[i]}`, in: s.me.ready[i] }))],
    },
    foes: s.foes.map((f) => ({ id: f.id, kind: f.kind, cells: [[f.x, f.y]], facing: DIRS[f.d], hull: f.hull, hullMax: Math.round(FOE[f.kind].hull * (s.hard ? 1.25 : 1)) })),
    small: s.small.map((x) => ({ id: x.id, kind: x.kind, mine: true, cells: [[x.x, x.y]] })),
  });
  return { GRID, LINEUPS, NAMES, start, legal, step, over, see, guess: (s, seed) => ({ ...copy(s), dice: (seed * 2654435761 + 1) >>> 0 }), now: (s) => ({ ...copy(s), k: { ...s.k, delay: 0 } }) };
}

export const { start, legal, step, over, see, guess, now } = make(K);
