// HANDS: all the rules. The state is plain JSON; step() never changes what it is given.
// A card is one of her hands. A hand that still holds something at the end of the turn stays; the rest are drawn new.
// Each hand has one act a turn, a grab or a throw. A hand that let go, threw or slipped is limp until the turn ends.

export const HANDS = 5, RIBS = 5, BLOOD = 40, DRIFT = 2, LATE = 4;

// grip: what it does to a thing each turn, and how many turns it holds. takes: how many of her five places it fills.
export const CARDS = {
  palm:    { name: 'Palm',     grip: 3, text: '' },
  sling:   { name: 'Sling',    grip: 2, text: 'Throws the turn it grabs.' },
  seam:    { name: 'Seam',     grip: 2, text: 'Three times its grip on a wound.' },
  hook:    { name: 'Hook',     grip: 1, text: 'Whatever it holds is caught.' },
  vise:    { name: 'Vise',     grip: 3, text: 'Never tires on a foe.' },
  mother:  { name: 'Mother',   grip: 2, text: 'A hand it holds has twice the grip.' },
  cluster: { name: 'Cluster',  grip: 1, text: 'Grabs: two more hands.' },
  catcher: { name: 'Catcher',  grip: 2, text: 'Can take a shot out of the air.' },
  whip:    { name: 'Whip',     grip: 2, text: 'Lets go: 4 to every foe.' },
  mouth:   { name: 'Mouth',    grip: 3, text: 'Drinks what it squeezes from a foe.' },
  nursery: { name: 'Nursery',  grip: 3, text: 'What it holds grows by 5 a turn.' },
  tether:  { name: 'Tether',   grip: 3, text: 'What is left of what it throws comes back.' },
  fist:    { name: 'Fist',     grip: 7, text: 'Hits a foe with its grip. Holds nothing.' },
  plate:   { name: 'Plate',    grip: 3, text: 'On a bare rib: grows a plate of 7.' },
  itch:    { name: 'Itch',     grip: 2, text: 'Lets go: +2 grip for this fight.' },
  every:   { name: 'Everyone', grip: 1, text: '+1 grip for each other hand that holds.' },
  raw:     { name: 'Raw',      grip: 2, text: '+2 grip for each open wound.' },
  scab:    { name: 'Scab',     grip: 3, text: 'A wound that closes in it becomes a plate as large as it was.' },
  breath:  { name: 'Breath',   grip: 2, text: 'Grabs: no hand tires this turn.' },
  nerve:   { name: 'Nerve',    grip: 3, text: 'A wreck in it shoots its number at the weakest foe.' },
  great:   { name: 'Great arm', grip: 7, takes: 2, text: '' },
};
export const DECKS = {
  plain: ['palm', 'palm', 'palm', 'palm', 'palm', 'seam', 'seam', 'sling', 'sling', 'great'],
  strong: ['palm', 'palm', 'seam', 'sling', 'great', 'vise', 'vise', 'mother', 'mother', 'cluster', 'nursery', 'tether', 'breath', 'mouth'],
  wild: ['palm', 'palm', 'raw', 'raw', 'scab', 'whip', 'itch', 'catcher', 'hook', 'every', 'nerve', 'plate', 'fist'],
};

// pull: the grip that catches it. wreck: the number of what it leaves.
export const FOES = {
  pike:   { name: 'Pike',   hull: 26, pull: 6, wreck: 6, act: (f, t, r) => t > 1 && (t + f.slot) % 3 === 2 ? [{ t: 'shot', rib: r(RIBS), n: 14 }] : [{ t: 'shot', rib: r(RIBS), n: 7 }] },
  gnat:   { name: 'Gnat',   hull: 10, pull: 4, wreck: 4, act: (f, t, r) => [{ t: 'shot', rib: r(RIBS), n: 5 }] },
  mortar: { name: 'Mortar', hull: 42, pull: 8, wreck: 8, act: (f, t, r) => t % 2 ? [{ t: 'lob', rib: r(RIBS), n: 10 }, { t: 'lob', rib: r(RIBS), n: 10 }] : [{ t: 'lob', rib: r(RIBS), n: 18 }] },
  comb:   { name: 'Comb',   hull: 42, pull: 10, wreck: 12, act: (f, t, r) => { const a = r(RIBS); return t % 3 === 0 ? [{ t: 'shot', rib: a, n: 14 }] : [0, 2, 3].map((d) => ({ t: 'shot', rib: (a + d) % RIBS, n: 4 })); } },
  warden: { name: 'Warden', hull: 48, pull: 12, wreck: 16, act: (f, t, r) => t % 3 === 0 ? [{ t: 'shot', rib: r(RIBS), n: 16 }] : t % 3 === 1 ? [{ t: 'claw' }, { t: 'shot', rib: r(RIBS), n: 5 }] : [{ t: 'shot', rib: r(RIBS), n: 7 }, { t: 'shot', rib: r(RIBS), n: 7 }] },
  claw:   { name: 'Claw',   hull: 6, pull: 99, wreck: 4, claw: true, act: () => [] },
};
export const FIGHTS = {
  pikes: { name: 'Three pikes', foes: ['pike', 'pike', 'pike'] },
  mortar: { name: 'Mortar and gnats', foes: ['gnat', 'mortar', 'gnat', 'gnat'] },
  comb: { name: 'The comb', foes: ['comb', 'gnat'] },
  warden: { name: 'The warden', foes: ['warden'] },
};

const copy = (s) => structuredCloneFast(s);
function structuredCloneFast(v) {
  if (Array.isArray(v)) { const a = new Array(v.length); for (let i = 0; i < a.length; i++) a[i] = structuredCloneFast(v[i]); return a; }
  if (v && typeof v === 'object') { const o = {}; for (const k in v) o[k] = structuredCloneFast(v[k]); return o; }
  return v;
}
/** One throw of the fight's own dice: 0 to n-1. */
function roll(s, n) {
  s.dice = (s.dice + 0x6d2b79f5) >>> 0;
  let t = s.dice; t = Math.imul(t ^ (t >>> 15), 1 | t); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % n;
}
const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = roll(s, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---- looking ----
export const foe = (s, id) => s.foes.find((f) => f.id === id);
export const thing = (s, id) => s.things.find((x) => x.id === id);
export const arm = (s, id) => s.arms.find((a) => a.id === id);
export const holders = (s, id) => s.arms.filter((a) => a.on === id);
export const wound = (s, id) => id[0] === 'w' ? s.wounds[+id.slice(1)] : null;
const isOpen = (s, r) => s.wounds[r].n > 0 && !holders(s, 'w' + r).length;

/** The grip a hand has on what it holds, as things stand. */
export function power(s, a, on = a.on) {
  let g = a.grip;
  if (a.card === 'every') g += s.arms.filter((b) => b.on && b !== a).length;
  if (a.card === 'raw') for (let r = 0; r < RIBS; r++) if (isOpen(s, r) && on !== 'w' + r) g += 2;
  if (a.card === 'seam' && on && on[0] === 'w') g *= 3;
  for (const b of s.arms) if (b.card === 'mother' && b.on === a.id) g *= 2;
  return g;
}
export const gripOn = (s, id) => holders(s, id).reduce((n, a) => n + power(s, a), 0);
export function caught(s, f) {
  const h = holders(s, f.id);
  return h.length > 0 && (h.some((a) => a.card === 'hook') || gripOn(s, f.id) >= f.pull);
}
/** What stands in front of a rib. */
export const front = (s, rib) => s.things.find((x) => x.rib === rib && holders(s, x.id).length) ?? s.foes.find((f) => f.rib === rib && caught(s, f));
const inHand = (s, id) => (thing(s, id) || foe(s, id));
const places = (s) => s.arms.reduce((n, a) => n + (CARDS[a.card].takes ?? 1), 0);
export const limit = (s) => Math.max(2, HANDS - s.foes.filter((f) => FOES[f.kind].claw).length);
/** What she keeps if it ends as it stands: what is in her hands, and the cargo still on her back. */
export const keeps = (s) => s.things.filter((x) => x.home !== null && x.kind === 'crate' || holders(s, x.id).length).map((x) => ({ id: x.id, kind: x.kind, name: x.name, n: x.n }));

// ---- a fight ----
export function start({ seed = 1, fight = 'pikes', deck = 'plain', health = BLOOD } = {}) {
  const s = { fight, dice: (seed * 2654435761) >>> 0, turn: 1, blood: health, max: health, next: 1, arms: [], deck: [], gone: [], foes: [], things: [], wounds: [], rest: false, over: null };
  const list = Array.isArray(deck) ? deck : DECKS[deck];
  s.deck = shuffle(s, list.map((card, i) => ({ id: 'a' + i, card, plus: 0 })));
  for (let r = 0; r < RIBS; r++) s.wounds.push({ n: 0, was: 0 });
  for (const r of [0, 1, 3, 4]) s.things.push({ id: 'c' + r, kind: 'crate', name: 'Container', n: 7, rib: null, home: r, left: null });
  for (const k of FIGHTS[fight].foes) enter(s, k);
  draw(s, HANDS);
  aim(s);
  return s;
}
function enter(s, kind) {
  const d = FOES[kind];
  const slot = [0, 1, 2, 3, 4, 5].find((i) => !s.foes.some((f) => f.slot === i));
  s.foes.push({ id: 'f' + s.next++, kind, hull: d.hull, max: d.hull, pull: d.pull, slot, rib: null, tame: false, acts: [] });
}
function aim(s) { for (const f of s.foes) f.acts = FOES[f.kind].act(f, s.turn, (n) => roll(s, n)).map((a) => a.n && s.turn > LATE ? { ...a, n: a.n + 3 * (s.turn - LATE) } : a); }
function draw(s, upto, ev) {
  while (places(s) < upto) {
    if (!s.deck.length) { if (!s.gone.length) return; s.deck = shuffle(s, s.gone); s.gone = []; }
    const c = s.deck.pop();
    s.arms.push({ id: c.id, card: c.card, plus: c.plus, grip: CARDS[c.card].grip + c.plus, on: null, acted: false, threw: false, limp: false });
    ev?.push({ t: 'draw', arm: c.id });
  }
}

// ---- doing ----
/** A hand lets go of what it holds and is limp. What nobody holds any more drifts or breaks loose. */
function letGo(s, a, ev) {
  const on = a.on;
  if (!on) return;
  a.on = null; a.limp = true;
  ev.push({ t: 'letgo', arm: a.id, from: on });
  for (const b of s.arms) if (b.on === a.id) letGo(s, b, ev);
  if (!holders(s, on).length) {
    const x = thing(s, on), f = foe(s, on);
    if (x) { x.rib = null; x.left = DRIFT; }
    if (f) { f.rib = null; f.tame = false; }
  }
  if (a.card === 'itch') { a.plus += 2; a.grip += 2; }
  if (a.card === 'whip') { for (const f of [...s.foes]) hurt(s, f, 4, ev, a.id); }
}
function hurt(s, f, n, ev, by) {
  f.hull -= n;
  ev.push({ t: 'hurt', id: f.id, n, by, left: Math.max(0, f.hull) });
  if (f.hull <= 0) breaks(s, f, ev);
}
/** A foe breaks. Held, its wreck stays in the strongest hand; otherwise it drifts. */
function breaks(s, f, ev) {
  if (!s.foes.includes(f)) return;
  const hs = holders(s, f.id).sort((a, b) => power(s, b) - power(s, a));
  s.foes.splice(s.foes.indexOf(f), 1);
  const w = { id: 'k' + s.next++, kind: 'wreck', name: `${FOES[f.kind].name}'s wreck`, of: f.kind, n: FOES[f.kind].wreck, rib: null, home: null, left: DRIFT };
  s.things.push(w);
  ev.push({ t: 'break', id: f.id, wreck: w.id });
  if (hs.length) { w.left = null; w.rib = f.rib; for (const a of hs.slice(1)) letGo(s, a, ev); hs[0].on = w.id; }
}
function vanish(s, x, ev) {
  for (const a of holders(s, x.id)) letGo(s, a, ev);
  s.things.splice(s.things.indexOf(x), 1);
  ev.push({ t: 'gone', id: x.id });
}
/** The hand that would throw it: one that holds it and has its act left. A Sling has a second act, for a throw. */
export const thrower = (s, id) => holders(s, id).find((a) => !a.acted) ?? holders(s, id).find((a) => a.card === 'sling' && !a.threw);
// A living foe flies only once it has been held caught through the end of a turn.
const mayThrow = (s, id) => (!foe(s, id) || foe(s, id).tame) && !!thrower(s, id);

export function legal(s) {
  const out = [];
  if (s.over) return out;
  const add = (key, kind, text) => out.push({ key, kind, text });
  for (const a of s.arms) {
    if (a.on) { add(`drop:${a.id}`, 'drop', 'Let go'); continue; }
    if (a.acted || a.limp) continue;
    if (a.card === 'fist') { for (const f of s.foes) add(`grab:${a.id}:${f.id}`, 'strike', 'Hit'); continue; }
    const to = (id, text) => add(`grab:${a.id}:${id}`, 'grab', text);
    for (const f of s.foes) { to(f.id, 'Hold'); if (a.card === 'catcher') f.acts.forEach((x, i) => { if (x.t === 'shot' && !caught(s, f)) add(`grab:${a.id}:x${f.id}.${i}`, 'grab', 'Catch the shot'); }); }
    for (const x of s.things) to(x.id, 'Hold');
    for (let r = 0; r < RIBS; r++) { if (s.wounds[r].n > 0) to('w' + r, 'Hold shut'); if (a.card === 'plate' && !front(s, r)) add(`grab:${a.id}:r${r}`, 'grab', 'Grow a plate'); }
    for (const b of s.arms) if (b.on) add(`grab:${a.id}:${b.id}`, 'grab', 'Hold this hand');
  }
  const held = [...s.things.filter((x) => holders(s, x.id).length), ...s.foes.filter((f) => caught(s, f))];
  for (const x of held) {
    for (let r = 0; r < RIBS; r++) if (x.rib !== r) add(`put:${x.id}:${r}`, 'put', 'Stand it here');
    if (mayThrow(s, x.id)) for (const f of s.foes) if (f.id !== x.id) add(`throw:${x.id}:${f.id}`, 'throw', 'Throw');
  }
  add('end', 'end', 'End turn');
  return out;
}
export function step(state, key) {
  const s = copy(state), ev = [];
  const [verb, who, to] = key.split(':');
  if (verb === 'end') end(s, ev);
  else if (verb === 'drop') letGo(s, arm(s, who), ev);
  else if (verb === 'grab') grab(s, arm(s, who), to, ev);
  else if (verb === 'put') {
    const x = inHand(s, who), other = front(s, +to);
    if (other && other !== x) other.rib = x.rib;
    x.rib = +to; ev.push({ t: 'put', id: who, rib: +to });
  } else if (verb === 'throw') hurl(s, inHand(s, who), foe(s, to), ev);
  return { state: s, events: ev };
}
function grab(s, a, to, ev) {
  a.acted = true;
  if (a.card === 'fist') { a.limp = true; ev.push({ t: 'strike', arm: a.id, to }); hurt(s, foe(s, to), power(s, a), ev, a.id); return; }
  if (to[0] === 'x') { // a shot, out of the air
    const [fid, i] = to.slice(1).split('.'), f = foe(s, fid);
    const shot = f.acts.splice(+i, 1)[0];
    const x = { id: 's' + s.next++, kind: 'shell', name: 'Shell', n: shot.n, rib: null, home: null, left: null };
    s.things.push(x); to = x.id;
  }
  if (to[0] === 'r') { const x = { id: 'p' + s.next++, kind: 'plate', name: 'Plate', n: 7, rib: +to.slice(1), home: null, left: null }; s.things.push(x); to = x.id; }
  a.on = to;
  const x = thing(s, to);
  if (x) { x.left = null; if (x.home !== null) { if (!front(s, x.home)) x.rib = x.home; x.home = null; } if (x.land !== undefined) x.land = null; }
  ev.push({ t: 'grab', arm: a.id, to });
  if (a.card === 'cluster') draw(s, places(s) + 2, ev);
  if (a.card === 'breath') s.rest = true;
}
/** Both lose the smaller number. */
function hurl(s, x, f, ev) {
  const live = !!foe(s, x.id), n = live ? x.hull : x.n, m = Math.min(n, f.hull);
  const hs = holders(s, x.id), tether = hs.find((a) => a.card === 'tether');
  ev.push({ t: 'throw', id: x.id, to: f.id, n: m });
  const by = thrower(s, x.id); by.acted = by.threw = true;
  const back = tether && !live && n > m;
  for (const a of hs) if (!(back && a === tether)) letGo(s, a, ev);
  if (live) { if (s.foes.includes(x)) hurt(s, x, m, ev, f.id); }
  else if (back) { x.n -= m; tether.acted = tether.threw = true; }
  else vanish(s, x, ev);
  if (s.foes.includes(f)) hurt(s, f, m, ev, x.id);
}

function end(s, ev) {
  // 1. Everything held is worked.
  const work = s.arms.filter((a) => a.on && a.on[0] !== 'a').map((a) => ({ a, on: a.on, n: power(s, a) }));
  const sum = {};
  for (const w of work) sum[w.on] = (sum[w.on] ?? 0) + w.n;
  const locked = new Set(s.foes.filter((f) => caught(s, f)).map((f) => f.id));
  for (const { a, on, n } of work) {
    const f = foe(s, on);
    if (f && a.card === 'mouth') { const d = Math.min(n, f.hull, s.max - s.blood); if (d > 0) { s.blood += d; ev.push({ t: 'drink', n: d }); } }
    if (a.card === 'nursery') { const x = thing(s, on); if (x) { x.n += 5; ev.push({ t: 'grow', id: on, n: 5 }); } else if (f) { f.hull += 5; ev.push({ t: 'grow', id: on, n: 5 }); } }
  }
  for (const on in sum) {
    if (on[0] === 'f') { const f = foe(s, on); if (f) { ev.push({ t: 'squeeze', id: on, n: sum[on] }); hurt(s, f, sum[on], ev, 'hands'); } }
    if (on[0] === 'w') {
      const w = wound(s, on);
      w.n = Math.max(0, w.n - sum[on]);
      ev.push({ t: 'knit', rib: +on.slice(1), n: sum[on], left: w.n });
      if (!w.n) {
        const hs = holders(s, on), scab = hs.find((a) => a.card === 'scab');
        for (const a of hs) if (a !== scab) letGo(s, a, ev);
        if (scab) { const x = { id: 'p' + s.next++, kind: 'plate', name: 'Plate', n: w.was, rib: front(s, +on.slice(1)) ? null : +on.slice(1), home: null, left: null }; s.things.push(x); scab.on = x.id; }
        w.was = 0;
      }
    }
  }
  for (const a of s.arms) if (a.card === 'nerve' && s.foes.length) {
    const x = thing(s, a.on ?? '');
    if (x?.kind === 'wreck') { const f = s.foes.reduce((p, q) => q.hull < p.hull ? q : p); ev.push({ t: 'gun', id: x.id, to: f.id, n: x.n }); hurt(s, f, x.n, ev, x.id); }
  }
  // 2. What the hands left of each wound bleeds.
  for (let r = 0; r < RIBS; r++) if (s.wounds[r].n > 0) { s.blood -= s.wounds[r].n; ev.push({ t: 'bleed', rib: r, n: s.wounds[r].n }); }
  if (s.blood <= 0) { s.blood = 0; s.over = 'lost'; return; }
  if (!s.foes.length) { s.over = 'won'; s.kept = keeps(s); return; }
  // 3. Shells that were in the air land, then the foes that are not caught act.
  for (const x of s.things.filter((x) => x.land !== undefined && x.land !== null)) { ev.push({ t: 'land', id: x.id, rib: x.land, n: x.n }); const { land, n } = x; vanish(s, x, ev); hit(s, land, n, ev, x.id); }
  for (const f of [...s.foes]) {
    if (!s.foes.includes(f) || locked.has(f.id) && caught(s, f)) continue;
    for (const a of f.acts) {
      if (a.t === 'shot') hit(s, a.rib, a.n, ev, f.id);
      if (a.t === 'lob') { const x = { id: 's' + s.next++, kind: 'shell', name: 'Shell', n: a.n, rib: null, home: null, left: null, land: a.rib }; s.things.push(x); ev.push({ t: 'lob', by: f.id, id: x.id, rib: a.rib, n: a.n }); }
      if (a.t === 'claw' && s.foes.filter((q) => q.kind === 'claw').length < 3) { enter(s, 'claw'); ev.push({ t: 'claw' }); }
    }
  }
  // 4. Every hand that holds tires. One that another hand holds does not.
  const kept = new Set(s.arms.map((a) => a.on).filter((o) => o && o[0] === 'a'));
  if (!s.rest) for (const a of [...s.arms]) if (a.on && !kept.has(a.id) && !(a.card === 'vise' && a.on[0] === 'f')) { a.grip--; if (a.grip <= 0) { ev.push({ t: 'slip', arm: a.id }); letGo(s, a, ev); } }
  // 5. What drifts goes. Hands that hold nothing are changed for new ones.
  for (const x of [...s.things]) if (x.left !== null && !holders(s, x.id).length) { x.left--; if (x.left < 0) vanish(s, x, ev); }
  for (const f of s.foes) { f.tame = locked.has(f.id) && holders(s, f.id).length > 0; if (!caught(s, f)) f.rib = null; }
  s.rest = false;
  for (const a of [...s.arms]) if (!a.on) { s.arms.splice(s.arms.indexOf(a), 1); s.gone.push({ id: a.id, card: a.card, plus: a.plus }); }
  for (const a of s.arms) { a.acted = a.threw = a.limp = false; }
  s.turn++;
  draw(s, limit(s), ev);
  aim(s);
}
/** A shot at a rib: what stands in front takes it, and the rest opens a wound. */
function hit(s, rib, n, ev, by) {
  const x = front(s, rib);
  let left = n;
  if (x) {
    const f = foe(s, x.id), has = f ? f.hull : x.n, m = Math.min(has, n);
    left = n - m;
    ev.push({ t: 'block', by, rib, id: x.id, n: m });
    if (f) hurt(s, f, m, ev, by); else { x.n -= m; if (x.n <= 0) vanish(s, x, ev); }
  }
  if (left > 0) { const w = s.wounds[rib]; w.n += left; w.was = w.n; ev.push({ t: 'wound', by, rib, n: left, now: w.n }); }
}

export const forecast = (s) => step(s, 'end');
export const over = (s) => s.over;
/** The same fight as she knows it: what she cannot see is dealt again. */
export function guess(state, n) {
  const s = copy(state);
  s.dice = (s.dice ^ Math.imul(n + 1, 0x9e3779b1)) >>> 0;
  s.deck = shuffle(s, s.deck);
  return s;
}
