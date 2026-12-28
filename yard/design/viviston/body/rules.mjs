// All Hands: the deck is the body. Six places face the foe, six lie behind them.
// A shot takes what stands in its place, else what lies behind, else the heart.
// The state is plain JSON; step() never changes its input.

export const N = 6;
export const BREATH = 3;
export const LATE = 6; // from this turn on, every gun fires one more each turn

// aim: 'foe' (a part of a foe), 'scar' (a scar on the hull), '' (nothing)
export const CARDS = {
  arm: { name: 'Arm', cost: 1, stop: 1, aim: 'foe', text: '7 damage.' },
  box: { name: 'Container', cost: 1, stop: 2, aim: 'foe', cargo: 1, text: '13 damage. Gone for good.' },
  skin: { name: 'Skin', cost: 1, stop: 1, aim: '', text: 'Cover here and on both sides.' },
  tendon: { name: 'Tendon', cost: 0, stop: 1, aim: '', text: '2 free moves.' },
  lung: { name: 'Lung', cost: 0, stop: 1, aim: '', text: '2 breath.' },
  heave: { name: 'Heave', cost: 1, stop: 1, aim: '', text: 'Every hole in front is filled from behind.' },
  spite: { name: 'Spite', cost: 1, stop: 1, aim: 'foe', text: '4 damage.', hit: 'When hit: 14 to what shot it.' },
  stem: { name: 'Stem', cost: 1, stop: 1, aim: '', text: 'Heals the scars around it, in front and behind.' },
  // not in the plain deck
  hollow: { name: 'Hollow', cost: 1, stop: 1, aim: 'foe', text: '5 damage for each hole in front.' },
  chorus: { name: 'Chorus', cost: 3, stop: 1, aim: 'foe', text: '1 damage for each living card in all of her.' },
  keloid: { name: 'Keloid', cost: 1, stop: 1, aim: 'foe', text: '4 damage for each scar on the hull.' },
  phantom: { name: 'Phantom', cost: 0, stop: 1, aim: 'scar', text: 'A scar acts once as what it was. Then it is gone for good.' },
  bait: { name: 'Bait', cost: 1, stop: 3, aim: '', text: '2 breath next turn.', stand: 'Shots at the places beside it come here.' },
  knot: { name: 'Knot', cost: 0, stop: 1, aim: '', text: 'The next card acts twice.', stand: 'Cards beside it answer hits twice.' },
  sac: { name: 'Sac', cost: 1, stop: 1, aim: '', text: '4 to every part of every foe.', hit: 'When hit: 8 to every part of every foe.' },
  egg: { name: 'Egg', cost: 1, stop: 1, aim: '', text: 'Hits itself.', hit: 'When hit: hatches into a Maw.' },
  maw: { name: 'Maw', cost: 1, stop: 2, aim: 'foe', text: '18 damage.' },
  goad: { name: 'Goad', cost: 0, stop: 1, aim: 'foe', text: '4 damage. That part aims everything at this place.' },
  cannon: { name: 'Taken gun', cost: 1, stop: 1, aim: 'foe', text: '16 damage. Hits the card on its right.' },
  ram: { name: 'Ram', cost: 1, stop: 1, aim: 'foe', text: '5 damage for each hit the cards beside it could stop.' },
  net: { name: 'Net', cost: 0, stop: 1, aim: '', text: 'What is thrown this turn comes back.' },
  plate: { name: 'Plate', cost: 0, stop: 3, aim: '', text: 'Cover here.', stand: 'Whole again each time it comes up.' },
  lance: { name: 'Taken lance', cost: 2, stop: 1, aim: 'foe', text: '12 damage, and 12 more each time it is used.' },
  battery: { name: 'Taken battery', cost: 2, stop: 2, aim: 'foe', text: '14 damage. Stays in its place.', stays: 1 },
  hook: { name: 'Taken hook', cost: 1, stop: 1, aim: 'foe', text: '6 damage. What is behind it comes up into its place.' },
  eye: { name: 'Taken eye', cost: 1, stop: 1, aim: '', text: '12 to every part that is shooting into a hole.' },
  allhands: { name: 'All hands', cost: 3, stop: 1, aim: 'foe', text: 'Every other card in front acts, for nothing.' },
};

const list = (o) => Object.entries(o).flatMap(([id, n]) => Array(n).fill(id));
export const DECKS = {
  freighter: { name: 'Freighter', cards: list({ arm: 7, box: 5, skin: 4, tendon: 2, lung: 1, heave: 1, spite: 2, stem: 2 }) },
  spite: { name: 'Sore', cards: list({ arm: 2, spite: 4, sac: 2, egg: 2, bait: 2, knot: 2, goad: 2, cannon: 2, lung: 1, stem: 1, skin: 1, phantom: 1, tendon: 1, allhands: 1 }) },
  choir: { name: 'Leviathan', cards: list({ arm: 7, box: 5, skin: 4, tendon: 2, lung: 2, heave: 2, spite: 2, stem: 2, chorus: 5, plate: 3, hollow: 2, ram: 2, net: 1, keloid: 1 }) },
};

const DRONE = { k: 'gun', name: 'Drone', hp: 7, vol: [[1]], drone: 1 };
// A gun has a volley for each turn: the weight of each shot. It goes round.
// What she can grow between fights, for days.
export const GROWN = ['spite', 'hollow', 'sac', 'goad', 'bait', 'knot', 'egg', 'plate', 'ram', 'keloid', 'phantom', 'net', 'heave', 'chorus', 'allhands'];
export const DAYS = { all: 26, heal: 1, grow: 3, shot: 3 };

export const FIGHTS = {
  cutters: { name: 'Two cutters', foes: [
    { name: 'Cutter', parts: [{ k: 'core', hp: 62, vol: [[], [1], [1, 1]] }, { k: 'gun', name: 'Gun', gives: 'cannon', hp: 24, vol: [[1], [1, 1], [1, 1, 1]] }] },
    { name: 'Cutter', parts: [{ k: 'core', hp: 62, vol: [[], [1], [1]] }, { k: 'gun', name: 'Heavy gun', gives: 'battery', hp: 28, vol: [[1], [2], [2, 1]] }] },
  ] },
  lancer: { name: 'The lancer', foes: [
    { name: 'Lancer', parts: [{ k: 'core', hp: 108, vol: [[], [1], [1, 1]] }, { k: 'lance', name: 'Lance', gives: 'lance', hp: 70, w: 1 }, { k: 'gun', name: 'Gun', gives: 'cannon', hp: 20, vol: [[1], [1, 1], [1, 1]] }] },
  ] },
  swarm: { name: 'The nest', foes: [
    { name: 'Nest', parts: [{ k: 'core', hp: 104, nest: 1, vol: [[], [1], [2]] }, { k: 'hook', name: 'Hook', gives: 'hook', hp: 20, vol: [[], [1]] }, ...[0, 1, 2].map(() => ({ ...DRONE }))] },
  ] },
  dread: { name: 'Dreadnought', foes: [
    { name: 'Dreadnought', parts: [
      { k: 'core', hp: 104, vol: [[], [1], [1, 1]] }, { k: 'shutter', name: 'Shutter', gives: 'plate', hp: 30 },
      { k: 'eye', name: 'Eye', gives: 'eye', hp: 32, vol: [[1], [1, 1], [1, 1]] },
      { k: 'gun', name: 'Battery', gives: 'battery', hp: 30, vol: [[1], [2], [1, 1, 1]] },
      { k: 'hook', name: 'Hook', gives: 'hook', hp: 20, vol: [[], [1]] }] },
  ] },
};

// ---- chance ----
function rnd(s) {
  s.rng = (s.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export function shuffle(s, a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// ---- the state ----
const cc = (c) => (c ? { ...c } : null);
export function clone(s) {
  return {
    ...s,
    front: s.front.map(cc), back: s.back.map(cc), pile: s.pile.map(cc), disc: s.disc.map(cc),
    gone: s.gone.slice(), cover: s.cover.slice(), shots: s.shots.map((x) => ({ ...x })),
    foes: s.foes.map((f) => ({ ...f, parts: f.parts.map((p) => ({ ...p, held: p.held ? p.held.map(cc) : p.held })) })),
  };
}

export function start({ seed = 1, fight = 'cutters', deck = 'freighter', help = 0 } = {}) {
  const ids = Array.isArray(deck) ? deck : DECKS[deck].cards;
  const s = {
    seed, rng: (seed * 2654435761) | 0, fight, turn: 0, breath: 0, next: 0, moves: 0, twice: 0, net: 0, over: null,
    front: Array(N).fill(null), back: Array(N).fill(null), pile: [], disc: [], gone: [], cover: Array(N).fill(0), shots: [],
    foes: FIGHTS[fight].foes.map((f) => ({ name: f.name, parts: f.parts.map((p) => ({ name: 'Core', ...p, max: p.hp, hurt: 0 })) })),
  };
  s.pile = shuffle(s, ids.map((e, u) => { const { id, scar = 0 } = typeof e === 'string' ? { id: e } : e; return { u, id, hp: scar ? 0 : CARDS[id].stop, scar }; }));
  for (let i = 0; i < N; i++) s.back[i] = draw(s);
  roll(s, []);
  // Viviston's own guns: help falls on the first foe, its shutter first
  if (help) hurt(s, 0, 0, help, [], undefined);
  return s;
}
// Her body as the next fight finds it: scars stay, a cracked container is whole again, a hatched egg is an egg.
export const after = (s) => [...s.front, ...s.back, ...s.pile, ...s.disc, ...s.foes.flatMap((f) => f.parts.flatMap((p) => p.held || []))]
  .filter(Boolean).sort((a, b) => a.u - b.u).map((c) => ({ id: c.egg ? 'egg' : c.id, scar: c.scar }));

function draw(s) {
  if (!s.pile.length && s.disc.length) { s.pile = shuffle(s, s.disc); s.disc = []; }
  return s.pile.pop() || null;
}

const live = (c) => !!c && !c.scar;
export const living = (s) => { let n = 0; for (const a of [s.front, s.back, s.pile, s.disc]) for (const c of a) if (live(c)) n++; return n; };
export const holes = (s) => s.front.reduce((n, c) => n + (live(c) ? 0 : 1), 0);

// The hull rolls: what was in front goes round, what was behind comes up, and the foes take aim.
function roll(s, ev) {
  s.turn++;
  for (const c of [...s.front, ...s.back]) if (c) delete c.done;
  for (const c of s.front) if (c) s.disc.push(c);
  for (let i = 0; i < N; i++) s.front[i] = s.back[i], s.back[i] = null;
  for (let i = 0; i < N; i++) if (!s.front[i]) s.front[i] = draw(s);
  for (let i = 0; i < N; i++) s.back[i] = draw(s);
  for (const c of s.front) if (live(c) && c.id === 'plate') c.hp = CARDS.plate.stop;
  s.cover = Array(N).fill(0);
  s.breath = BREATH + s.next; s.next = 0; s.moves = 1; s.twice = 0; s.net = 0;
  s.shots = [];
  s.foes.forEach((f, fi) => f.parts.forEach((p, pi) => {
    p.hurt = 0;
    if (p.hp <= 0 || !(p.vol || p.k === 'lance')) return;
    const vol = volley(s, p);
    if (p.k === 'eye') return; // it aims at the end, into holes
    const at = shuffle(s, [0, 1, 2, 3, 4, 5]);
    vol.forEach((w, i) => s.shots.push({ f: fi, p: pi, at: at[i % N], w }));
  }));
  ev.push({ t: 'turn', turn: s.turn });
}
export function volley(s, p) {
  const v = p.k === 'lance' ? [p.w] : p.vol[(s.turn - 1) % p.vol.length].slice();
  for (let i = LATE; i <= s.turn; i++) v.push(1);
  return v;
}

// Every shot as it would come now, the Eye's among them: bow to stern.
export function aimed(s) {
  const out = s.shots.filter((x) => s.foes[x.f].parts[x.p].hp > 0).map((x) => ({ ...x }));
  s.foes.forEach((f, fi) => f.parts.forEach((p, pi) => {
    if (p.k !== 'eye' || p.hp <= 0) return;
    const v = volley(s, p);
    for (let i = 0, k = 0; i < N && k < v.length; i++) if (!live(s.front[i])) out.push({ f: fi, p: pi, at: p.goad ?? i, w: v[k++], eye: 1 });
  }));
  return out.sort((a, b) => a.at - b.at || a.f - b.f || a.p - b.p);
}

// ---- what cards do ----
function hurt(s, f, p, n, ev, from) {
  const foe = s.foes[f];
  let part = foe.parts[p];
  if (!part || part.hp <= 0 || n <= 0) return;
  if (part.k === 'core') {
    const g = foe.parts.findIndex((x) => x.k === 'shutter' && x.hp > 0);
    if (g >= 0) { p = g; part = foe.parts[g]; }
  }
  part.hp = Math.max(0, part.hp - n); part.hurt += n;
  ev.push({ t: 'dmg', f, p, n, left: part.hp, from });
  if (part.hp > 0) return;
  if (part.held) { for (const c of part.held) s.disc.push(c); part.held = []; }
  if (part.k === 'core') for (const x of foe.parts) { if (x.held) { for (const c of x.held) s.disc.push(c); x.held = []; } if (x.hp > 0) { x.hp = 0; x.whole = 1; } }
  if (s.foes.every((x) => x.parts[0].hp <= 0)) { s.over = 'won'; ev.push({ t: 'won' }); }
}
const all = (s, n, ev, from) => { for (let f = 0; f < s.foes.length; f++) for (let p = s.foes[f].parts.length - 1; p >= 0; p--) if (s.foes[f].parts[p].hp > 0) hurt(s, f, p, n, ev, from); };

// The part aimed at, or the next one whole when it is gone.
function still(s, t) {
  if (t && s.foes[t.f].parts[t.p].hp > 0) return t;
  const order = t ? [t.f, ...s.foes.keys()] : [...s.foes.keys()];
  for (const f of order) { const p = s.foes[f].parts.findIndex((x) => x.hp > 0); if (p >= 0) return { f, p }; }
  return null;
}

// A card is hit where it lies. by: {f,p} is what shot it.
function strike(s, row, i, w, by, ev) {
  const c = s[row][i];
  const took = Math.min(w, c.hp);
  c.hp -= took;
  const lost = c.hp <= 0;
  ev.push({ t: 'hit', row, i, u: c.u, took, lost });
  if (lost) {
    if (c.id === 'egg') { c.egg = 1; c.id = 'maw'; c.hp = CARDS.maw.stop; ev.push({ t: 'hatch', row, i, u: c.u }); }
    else if (CARDS[c.id].cargo) { s.gone.push(c.id); s[row][i] = null; }
    else c.scar = 1;
  }
  const times = 1 + (row === 'front' ? [i - 1, i + 1].filter((j) => live(s.front[j]) && s.front[j].id === 'knot').length : 0);
  for (let k = 0; k < times && !s.over; k++) {
    const t = by && still(s, by);
    if (c.id === 'spite' && t) hurt(s, t.f, t.p, 14, ev, c.u);
    if (c.id === 'sac') all(s, 8, ev, c.u);
  }
  return took;
}

function act(s, c, i, t, ev) {
  const id = c.id;
  const dmg = (n) => { const x = still(s, t); if (x) hurt(s, x.f, x.p, n, ev, c.u); return x; };
  const beside = [i - 1, i + 1].filter((j) => j >= 0 && j < N);
  switch (id) {
    case 'arm': dmg(7); break;
    case 'box': dmg(13); break;
    case 'maw': dmg(18); break;
    case 'spite': dmg(4); break;
    case 'skin': for (const j of [i, ...beside]) s.cover[j]++; break;
    case 'plate': s.cover[i]++; break;
    case 'tendon': s.moves += 2; break;
    case 'lung': s.breath += 2; break;
    case 'bait': s.next += 2; break;
    case 'net': s.net = 1; break;
    case 'knot': s.twice++; break;
    case 'heave':
      for (let j = 0; j < N; j++) if (!live(s.front[j]) && s.back[j]) { [s.front[j], s.back[j]] = [s.back[j], s.front[j]]; ev.push({ t: 'up', i: j, u: s.front[j].u }); }
      break;
    case 'stem':
      for (const row of ['front', 'back']) for (const j of [i - 1, i, i + 1]) {
        const x = s[row][j];
        if (x && x.scar) { x.scar = 0; x.hp = CARDS[x.id].stop; ev.push({ t: 'heal', row, i: j, u: x.u }); }
      }
      break;
    case 'hollow': dmg(5 * holes(s)); break;
    case 'chorus': dmg(living(s) + 1); break;
    case 'keloid': dmg(4 * [...s.front, ...s.back].filter((x) => x && x.scar).length); break;
    case 'sac': all(s, 4, ev, c.u); break;
    case 'egg': c.egg = 1; c.id = 'maw'; c.hp = CARDS.maw.stop; ev.push({ t: 'hatch', u: c.u }); break;
    case 'goad': {
      const x = dmg(4);
      if (x && s.foes[x.f].parts[x.p].hp > 0) { s.foes[x.f].parts[x.p].goad = i; for (const q of s.shots) if (q.f === x.f && q.p === x.p) q.at = i; }
      break;
    }
    case 'cannon': { const x = dmg(16); if (live(s.front[i + 1]) && !s.over) strike(s, 'front', i + 1, 1, still(s, x), ev); break; }
    case 'lance': c.n = (c.n || 0) + 1; dmg(12 * c.n); break;
    case 'battery': dmg(14); break;
    case 'hook': dmg(6); if (!s.front[i] && s.back[i]) { s.front[i] = s.back[i]; s.back[i] = null; ev.push({ t: 'up', i, u: s.front[i].u }); } break;
    case 'eye': {
      const into = new Set(aimed(s).filter((x) => !live(s.front[x.at])).map((x) => `${x.f}.${x.p}`));
      for (const k of into) { const [f, p] = k.split('.').map(Number); hurt(s, f, p, 12, ev, c.u); }
      break;
    }
    case 'ram': dmg(5 * beside.reduce((n, j) => n + (live(s.front[j]) ? s.front[j].hp : 0) + s.cover[j], 0)); break;
    case 'allhands': for (let j = 0; j < N && !s.over; j++) if (live(s.front[j]) && !s.front[j].done) use(s, j, t, ev, true); break;
  }
}

function use(s, i, t, ev, free) {
  const c = s.front[i], d = CARDS[c.id];
  if (!free) s.breath -= d.cost;
  let times = 1;
  if (c.id !== 'knot' && s.twice) { times += s.twice; s.twice = 0; }
  ev.push({ t: 'use', i, u: c.u, id: c.id });
  s.front[i] = null;
  if (d.aim === 'scar') {
    // Phantom: the scar acts from the place where it lies, and goes.
    const pos = t && t.scar !== undefined ? t.scar : [...s.front, ...s.back].findIndex((x) => x && x.scar);
    const row = pos < N ? 'front' : 'back', j = pos % N, x = pos >= 0 ? s[row][j] : null;
    if (x && x.scar) { s[row][j] = null; s.gone.push(x.id); for (let k = 0; k < times && !s.over; k++) act(s, x, j, null, ev); }
  } else for (let k = 0; k < times && !s.over; k++) act(s, c, i, t, ev);
  if (d.stays && !s.front[i]) { c.done = 1; s.front[i] = c; }
  else if (d.cargo && !s.net) s.gone.push(c.id);
  else { c.hp = CARDS[c.id].stop; s.disc.push(c); }
}

// ---- the enemy turn ----
function volleys(s, ev) {
  for (const x of aimed(s)) {
    if (s.over) return;
    const part = s.foes[x.f].parts[x.p];
    if (part.hp <= 0) { ev.push({ t: 'dead', ...x }); continue; }
    let i = x.at;
    if (!(live(s.front[i]) && s.front[i].id === 'bait')) {
      const j = [i - 1, i + 1].find((k) => live(s.front[k]) && s.front[k].id === 'bait');
      if (j !== undefined) i = j;
    }
    const e = { t: 'shot', f: x.f, p: x.p, at: x.at, to: i, w: x.w, ends: '' };
    ev.push(e);
    let w = x.w;
    if (s.cover[i]) { const k = Math.min(w, s.cover[i]); s.cover[i] -= k; w -= k; e.ends = 'cover'; }
    for (const row of ['front', 'back']) {
      if (w <= 0 || s.over) break;
      const c = s[row][i];
      if (!live(c)) continue;
      e.ends = row;
      if (part.k === 'hook') { s[row][i] = null; (part.held ||= []).push(c); ev.push({ t: 'taken', row, i, u: c.u }); w = 0; break; }
      w -= strike(s, row, i, w, x, ev);
    }
    if (w > 0 && !s.over) { e.ends = 'heart'; s.over = 'lost'; ev.push({ t: 'lost', at: i }); }
  }
}
function foesAct(s, ev) {
  for (const f of s.foes) {
    for (const p of f.parts) { delete p.goad; if (p.k === 'lance' && p.hp > 0) p.w = p.hurt >= 10 ? 1 : p.w + 1; }
    if (f.parts[0].nest && f.parts[0].hp > 0) {
      for (let k = 0; k < f.parts[0].nest; k++) {
        const d = { ...DRONE, max: DRONE.hp, hurt: 0 }, at = f.parts.findIndex((p) => p.drone && p.hp <= 0);
        if (at >= 0) f.parts[at] = d; else if (f.parts.length < 9) f.parts.push(d);
      }
    }
  }
}

// ---- moves ----
const at = (s, k) => (k < N ? s.front[k] : s.back[k - N]);
const put = (s, k, c) => { if (k < N) s.front[k] = c; else s.back[k - N] = c; };

export function targets(s, id) {
  const aim = CARDS[id].aim;
  if (aim === 'foe') return s.foes.flatMap((f, fi) => f.parts.flatMap((p, pi) => (p.hp > 0 ? [`${fi}.${pi}`] : [])));
  if (aim === 'scar') return [...s.front, ...s.back].flatMap((c, k) => (c && c.scar ? [`s${k}`] : []));
  return ['-'];
}
export function legal(s) {
  if (s.over) return [];
  const out = [];
  for (let i = 0; i < N; i++) {
    const c = s.front[i];
    if (!live(c) || c.done || CARDS[c.id].cost > s.breath) continue;
    for (const t of targets(s, c.id)) out.push({ key: `use:${i}:${t}`, kind: 'use', text: `${CARDS[c.id].name} ${t}` });
  }
  if (s.moves > 0 || s.breath > 0) for (let a = 0; a < 2 * N; a++) for (let b = a + 1; b < 2 * N; b++) if (at(s, a) || at(s, b)) out.push({ key: `move:${a}:${b}`, kind: 'move', text: `Move ${a} ${b}` });
  out.push({ key: 'end', kind: 'end', text: 'End turn' });
  return out;
}

export function step(state, key) {
  const s = clone(state), ev = [];
  if (s.over) return { state: s, events: ev };
  const [kind, a, b] = key.split(':');
  if (kind === 'use') {
    const t = b[0] === 's' ? { scar: +b.slice(1) } : b === '-' ? null : { f: +b.split('.')[0], p: +b.split('.')[1] };
    use(s, +a, t, ev, false);
  } else if (kind === 'move') {
    if (s.moves > 0) s.moves--; else s.breath--;
    const x = at(s, +a), y = at(s, +b);
    put(s, +a, y); put(s, +b, x);
    ev.push({ t: 'move', a: +a, b: +b });
  } else {
    volleys(s, ev);
    if (!s.over) { foesAct(s, ev); roll(s, ev); }
  }
  return { state: s, events: ev };
}
export const forecast = (s) => step(s, 'end');
export const over = (s) => s.over;
