// All the rules. Plain JSON state, no page. One rule: she splits what she was dealt into holds; each foe takes the hold it wants
// most and uses it on her every turn until it dies; she uses the hold that is left, once.

/** A card has two faces: `me` is what it does for her, once; `it` is what it does for a foe that holds it, every turn. `p` is its price. */
export const CARDS = {
  spine:    { name: 'Spine',      p: 3, kind: 'gun',   me: { hit: 6 },  it: { hit: 3 } },
  hide:     { name: 'Hide',       p: 2, kind: 'shell', me: { shell: 5 }, it: { shell: 2 } },
  crate:    { name: 'Crate',      p: 4, kind: 'cargo', me: {}, it: { feed: 6 } },
  lance:    { name: 'Lance',      p: 6, kind: 'gun',   me: { hit: 15 }, it: { hit: 5 } },
  stow:     { name: 'Stowaways',  p: 1, kind: 'folk',  me: { hit: 2 },  it: { bites: 3 } },
  swim:     { name: 'Swimmers',   p: 2, kind: 'folk',  me: { more: 2 }, it: { home: 1 } },
  egg:      { name: 'Egg',        p: 2, kind: 'flesh', me: { fatten: 3 }, it: { hatch: 2 } },
  gland:    { name: 'Gland',      p: 3, kind: 'flesh', me: { grow: 2 }, it: { rage: 1 } },
  label:    { name: 'False gold', p: 1, kind: 'cargo', look: 2, me: {}, it: {} },
  tarp:     { name: 'Tarp',       p: 2, kind: 'cargo', look: 0.5, me: { shell: 2 }, it: {} },
  volley:   { name: 'Volley',     p: 4, kind: 'gun',   me: { each: 3 }, it: { hit: 3 } },
  jaw:      { name: 'Jaw',        p: 5, kind: 'gun',   me: { alone: 20, hit: 4 }, it: { hit: 4 } },
  hook:     { name: 'Hook',       p: 2, kind: 'gun',   me: { hit: 3, back: 1 }, it: { hit: 1 } },
  burst:    { name: 'Fuse',       p: 4, kind: 'gun',   me: { held: 2 }, it: {} },
  carapace: { name: 'Carapace',   p: 5, kind: 'shell', me: { shell: 13 }, it: { shell: 5 } },
  nettle:   { name: 'Nettle',     p: 3, kind: 'shell', me: { shell: 4, sting: 1 }, it: { hit: 1 } },
  rust:     { name: 'Rust',       p: 3, kind: 'flesh', me: { rust: 1 }, it: {} },
  // What foes bring. It is hers when they die.
  siege:    { name: 'Siege gun',  p: 6, kind: 'gun',   me: { climb: 4 }, it: { climb: 2 } },
  maw:      { name: 'Maw',        p: 4, kind: 'gun',   me: { each: 4 }, it: { per: 1 } },
  plate:    { name: 'Plate',      p: 4, kind: 'shell', me: { shell: 9 }, it: { shell: 4 } },
  calf:     { name: 'Calf',       p: 3, kind: 'folk',  me: { hit: 3, calve: 1 }, it: { hit: 1 } },
};

/** What a foe looks at. A hold's score is this, summed, and doubled or halved by what lies in it. */
export const WANTS = {
  rich: { name: 'the richer', of: (c) => priceOf(c) },
  many: { name: 'the fuller', of: () => 1 },
  best: { name: 'the one with the finest piece', of: (c) => priceOf(c), top: true },
};

export const FIGHTS = [
  { name: 'Toll cutter',  foes: [{ name: 'Toll cutter', hp: 60, want: ['rich'], own: ['siege'] }] },
  { name: 'Locust',       foes: [{ name: 'Locust', hp: 50, want: ['many'], own: ['maw'] }] },
  { name: 'Cutter and Locust', foes: [{ name: 'Toll cutter', hp: 31, want: ['rich'], own: ['plate'] }, { name: 'Locust', hp: 31, want: ['many'], own: ['maw'] }] },
  { name: 'Collector',    foes: [{ name: 'Collector', hp: 62, want: ['best'], own: ['plate', 'siege'] }] },
  { name: 'Dreadnaught',  foes: [{ name: 'Dreadnaught', hp: 58, want: ['rich', 'many', 'best'], own: ['siege', 'plate'] }] },
];

const n = (k, v) => Array(v).fill(k);
export const DECKS = {
  plain: { name: 'Merchant', cards: [...n('spine', 4), ...n('hide', 3), ...n('crate', 3), 'lance', 'stow', 'swim'] },
  gifts: { name: 'Gifts', cards: [...n('stow', 2), 'egg', 'label', 'burst', 'calf', ...n('crate', 3), 'hook', 'swim', ...n('hide', 2), ...n('spine', 3)] },
  few:   { name: 'One mouth', cards: [...n('jaw', 2), ...n('tarp', 2), ...n('gland', 1), 'carapace', 'nettle', 'rust', 'lance', ...n('crate', 3), 'volley', 'hide'] },
};
export const HEALTH = 40;
export const HAND = 5;
export const TEETH = 12; // a foe that takes nothing bites for its teeth, and they grow
export const GROW = 4;

export const priceOf = (c) => CARDS[c.k].p + (c.x ?? 0);

function roll(s) { s.rng = (s.rng + 0x6d2b79f5) | 0; let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(roll(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** Cards are never changed in place, so a copy of the lists is a copy of the state. */
const copy = (s) => ({ ...s, her: { ...s.her }, foes: s.foes.map((f) => ({ ...f, held: f.held.slice() })), holds: s.holds.map((h) => h.slice()), deck: s.deck.slice(), disc: s.disc.slice(), grown: s.grown.slice() });

export function start({ seed = 1, fight = 0, deck = 'plain', health = HEALTH } = {}) {
  const f = FIGHTS[fight];
  const list = Array.isArray(deck) ? deck : DECKS[deck].cards;
  const s = {
    rng: (seed * 2654435761) | 0, turn: 0, uid: list.length + 20, fight, aim: 0, extra: 0, fresh: 0, rust: 0, end: null,
    her: { hp: health, max: health }, grown: [], holds: [], disc: [],
    foes: f.foes.map((o, i) => ({ name: o.name, hp: o.hp, max: o.hp, want: o.want, teeth: TEETH, held: o.own.map((k, j) => ({ u: list.length + i * 10 + j, k, own: 1 })) })),
    deck: list.map((k, u) => ({ u, k })),
  };
  shuffle(s, s.deck);
  deal(s, []);
  return s;
}

export const living = (s) => s.foes.map((f, i) => i).filter((i) => s.foes[i].hp > 0);
export const wantOf = (s, i, ahead = 0) => { const w = s.foes[i].want; return w[(s.turn - 1 + ahead) % w.length]; };
export const over = (s) => s.end;

function deal(s, ev) {
  s.turn++;
  const holds = living(s).length + 1;
  s.holds = Array.from({ length: holds }, () => []);
  const got = [];
  for (let i = 0; i < s.fresh; i++) got.push({ u: s.uid++, k: 'crate' });
  for (let i = 0; i < HAND + s.extra; i++) {
    if (s.deck.length === 0) { s.deck = shuffle(s, s.disc); s.disc = []; }
    if (s.deck.length === 0) break;
    got.push(s.deck.pop());
  }
  s.extra = 0; s.fresh = 0;
  got.forEach((c, i) => s.holds[i % holds].push(c));
  ev.push({ t: 'deal', cards: got.map((c) => c.u) });
}

/** How good a hold looks to a foe. */
export function score(s, i, hold) {
  const { of, top } = WANTS[wantOf(s, i)];
  let sum = 0, look = 1;
  for (const c of hold) { sum = top ? Math.max(sum, of(c)) : sum + of(c); look *= CARDS[c.k].look ?? 1; }
  return Math.floor(sum * look);
}

/** Who takes what: for each living foe in turn, the hold it takes, or -1 when its best two look the same. */
export function choices(s) {
  const left = s.holds.map((_, h) => h), out = [];
  for (const i of living(s)) {
    let best = -1, at = -1, tie = false;
    for (const h of left) { const v = score(s, i, s.holds[h]); if (v > best) { best = v; at = h; tie = false; } else if (v === best) tie = true; }
    if (tie) at = -1; else left.splice(left.indexOf(at), 1);
    out.push({ foe: i, hold: at });
  }
  return { takes: out, hers: left };
}

export function legal(s) {
  if (s.end) return [];
  const out = [];
  s.holds.forEach((hold, h) => { for (const c of hold) for (let g = 0; g < s.holds.length; g++) if (g !== h) out.push({ key: `m:${c.u}:${g}`, kind: 'move', text: `${CARDS[c.k].name} to hold ${g + 1}` }); });
  for (const i of living(s)) if (i !== s.aim) out.push({ key: `a:${i}`, kind: 'aim', text: `Aim at ${s.foes[i].name}` });
  out.push({ key: 'end', kind: 'end', text: 'End turn' });
  return out;
}

export function step(state, key) {
  if (state.end) throw new Error('the fight is over');
  const s = copy(state), ev = [];
  const [what, a, b] = key.split(':');
  if (what === 'm') {
    const from = s.holds.findIndex((h) => h.some((c) => c.u === +a));
    if (from < 0 || !s.holds[+b] || from === +b) throw new Error(`no such move: ${key}`);
    const c = s.holds[from].find((x) => x.u === +a);
    s.holds[from] = s.holds[from].filter((x) => x !== c);
    s.holds[+b].push(c);
  } else if (what === 'a') {
    if (!(s.foes[+a]?.hp > 0)) throw new Error(`no such foe: ${key}`);
    s.aim = +a;
  } else if (what === 'end') finish(s, ev);
  else throw new Error(`no such key: ${key}`);
  return { state: s, events: ev };
}
export const forecast = (state) => step(state, 'end');

/** How hard one held piece hits this turn. */
export function blow(s, f, c) {
  const it = CARDS[c.k].it;
  if (!(it.hit || it.per || it.climb) || s.turn === 1) return 0; // nothing it holds fires on the first turn
  let v = it.hit ?? (it.per ? it.per * f.held.length : it.climb * (s.turn - 1));
  for (const h of f.held) v += CARDS[h.k].it.rage ?? 0;
  return Math.max(0, v - s.rust);
}

function finish(s, ev) {
  const { takes, hers } = choices(s);
  // 1. They take.
  for (const { foe, hold } of takes) {
    const f = s.foes[foe];
    f.shell = 0; f.took = hold < 0 ? 0 : s.holds[hold].length;
    if (hold < 0) { ev.push({ t: 'none', foe }); continue; }
    ev.push({ t: 'take', foe, hold, cards: s.holds[hold].map((c) => c.u) });
    f.held.push(...s.holds[hold]);
    for (const c of s.holds[hold]) { const n = CARDS[c.k].it.feed; if (n) { f.hp += n; ev.push({ t: 'feed', foe, by: c.u, n }); } }
  }
  // 2. What was given bites, from inside: shells do not stop it.
  for (const { foe } of takes) {
    const f = s.foes[foe], stay = [];
    for (const c of f.held) {
      const it = CARDS[c.k].it;
      if (it.bites) hurt(s, ev, foe, it.bites, c, true);
      if (it.hatch) hurt(s, ev, foe, priceOf(c) * it.hatch, c, true);
      if (it.hatch) s.disc.push({ u: c.u, k: c.k });
      else if (it.home) { s.disc.push(c); ev.push({ t: 'home', by: c.u, foe }); } else stay.push(c);
    }
    if (f.hp > 0) f.held = stay;
    f.shell = f.held.reduce((a, c) => a + Math.max(0, (CARDS[c.k].it.shell ?? 0)), 0);
  }
  // 3. She uses what is left.
  const mine = hers.flatMap((h) => s.holds[h]);
  const keep = [];
  let shell = 0, sting = false;
  for (const c of mine) {
    const m = CARDS[c.k].me;
    if (m.grow) { s.grown.push(c); ev.push({ t: 'grow', by: c.u }); }
    if (m.rust) { s.rust += m.rust; ev.push({ t: 'rust', by: c.u, n: m.rust }); }
    if (m.shell) { shell += m.shell; ev.push({ t: 'shell', by: c.u, n: m.shell }); }
    if (m.sting) sting = true;
    if (m.more) { s.extra += m.more; ev.push({ t: 'more', by: c.u, n: m.more }); }
    if (m.calve) { s.fresh += m.calve; ev.push({ t: 'calve', by: c.u, n: m.calve }); }
  }
  const plus = s.grown.reduce((a, c) => a + CARDS[c.k].me.grow, 0);
  const target = () => { if (!(s.foes[s.aim]?.hp > 0)) { const l = living(s); if (l.length === 0) return -1; s.aim = l[0]; } return s.aim; };
  for (const c of mine) {
    const m = CARDS[c.k].me, i = target();
    if (i < 0) break;
    const pile = hers.map((h) => s.holds[h]).find((h) => h.includes(c));
    let hit = m.alone && pile.length === 1 ? m.alone : m.hit ?? 0;
    if (m.each) hit = m.each * pile.length;
    if (m.climb) hit = m.climb * s.turn;
    if (m.held) hit = m.held * s.foes[i].held.length;
    const took = m.back ? s.foes[i].held.filter((x) => !x.own) : [];
    if (took.length) {
      const f = s.foes[i], best = took.reduce((a, b) => (priceOf(b) > priceOf(a) ? b : a));
      f.held = f.held.filter((x) => x !== best);
      s.disc.push(best);
      ev.push({ t: 'back', by: c.u, foe: i, card: best.u });
    }
    if (hit > 0 && CARDS[c.k].kind === 'gun') hit += plus;
    if (hit > 0) hurt(s, ev, i, hit, c, false);
  }
  for (const c of mine) { const m = CARDS[c.k].me; if (m.grow) continue; s.disc.push(m.fatten ? { ...c, x: (c.x ?? 0) + m.fatten } : c); if (m.fatten) ev.push({ t: 'fatten', by: c.u, n: m.fatten }); }
  // 4. Those still alive use everything they hold.
  ev.push({ t: 'fire', shell });
  for (const i of living(s)) {
    const f = s.foes[i];
    for (const c of f.held.slice()) {
      if (f.hp <= 0) break;
      const v = blow(s, f, c); if (!v) continue;
      const stop = Math.min(shell, v); shell -= stop; s.her.hp -= v - stop;
      ev.push({ t: 'hurt', foe: i, by: c.u, n: v - stop, stop });
      if (sting && stop) hurt(s, ev, i, stop, c, true);
    }
    if (f.hp > 0 && !f.took) { const bite = f.teeth; f.teeth += GROW; const stop = Math.min(shell, bite); shell -= stop; s.her.hp -= bite - stop; ev.push({ t: 'hurt', foe: i, by: -1, n: bite - stop, stop }); }
  }
  if (living(s).length === 0) s.end = 'won';
  else if (s.her.hp <= 0) { s.her.hp = 0; s.end = 'lost'; }
  else { if (!(s.foes[s.aim].hp > 0)) s.aim = living(s)[0]; deal(s, ev); }
  if (s.end) { s.holds = []; ev.push({ t: s.end }); }
}

function hurt(s, ev, i, v, c, inside) {
  const f = s.foes[i];
  if (f.hp <= 0) return;
  const stop = inside ? 0 : Math.min(f.shell, v);
  f.shell -= stop;
  const got = Math.min(f.hp, v - stop);
  f.hp -= got;
  ev.push({ t: 'hit', foe: i, by: c.u, n: got, stop, inside });
  if (f.hp === 0) { ev.push({ t: 'dead', foe: i, back: f.held.map((x) => x.u) }); s.disc.push(...f.held.filter((x) => !s.disc.some((y) => y.u === x.u))); f.held = []; }
}
