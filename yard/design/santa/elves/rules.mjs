// "Send them out": all the rules of the toy. No page, no imports. The state is plain JSON.
//
// A turn is a day and its night. By day jobs come home (at once, before the player acts), then the player sends helpers out.
// 'end' is the night: the foes strike, whoever is at home stops 3 each. Then it is the next day and what is due comes home.

/** What a helper at home stops, what a day can count at most, how many cards a day brings, how many a hand holds. */
export const STOPS = 4, LIGHTS = 3, DEAL = 2, OPENING = 5, HAND = 8, MOST = 9, LATE = 8, LATER = 3;

/** A job: `h` helpers for `t` turns, and what it brings. A call: no helpers, and it bends the line now. */
export const CARDS = {
  errand: { name: 'Errand', h: 1, t: 1, dmg: 2 },
  snow: { name: 'Snowballs', h: 1, t: 1, dmg: 4 },
  axe: { name: 'Axe', h: 1, t: 2, dmg: 8 },
  log: { name: 'Log', h: 2, t: 3, dmg: 28 },
  sledge: { name: 'Sledge', h: 2, t: 2, all: 12 },
  boards: { name: 'Shutters', h: 1, t: 1, shield: 7 },
  ball: { name: 'Rolling ball', h: 1, t: 3, grow: 6 },
  choir: { name: 'Choir', h: 1, t: 2, mates: 5 },
  house: { name: 'Full house', h: 1, t: 2, house: 3 },
  news: { name: 'Post', h: 1, t: 1, draw: 1 },
  friend: { name: 'New hand', h: 1, t: 2, helper: 1, once: true },
  whistle: { name: 'Whistle', on: 'job', sooner: 1 },
  wait: { name: 'Wait', on: 'job', later: 1 },
  again: { name: 'Again', on: 'job', again: true },
  candle: { name: 'Candle', on: 'day', light: 1 },
  road: { name: 'Fast road', on: 'line', sooner: 1 },
  bar: { name: 'Bar the door', on: 'line', bar: 3 },
  fourth: { name: 'Fourth light', on: 'line', cap: 1, once: true },
};
export const aims = (c) => Boolean(CARDS[c].dmg || CARDS[c].grow || CARDS[c].mates || CARDS[c].house);

const pile = (o) => Object.entries(o).flatMap(([c, n]) => Array(n).fill(c));
export const DECKS = {
  plain: { name: 'Plain', cards: pile({ snow: 3, axe: 3, boards: 3, log: 1, whistle: 1, wait: 1 }) },
  once: { name: 'All at once', cards: pile({ choir: 3, log: 2, axe: 1, boards: 2, candle: 1, wait: 1, whistle: 1, fourth: 1 }) },
  long: { name: 'The long way', cards: pile({ ball: 3, log: 2, axe: 1, boards: 2, again: 2, wait: 1, road: 1 }) },
  many: { name: 'Many hands', cards: pile({ friend: 2, house: 3, snow: 1, sledge: 1, news: 1, boards: 2, bar: 1, candle: 1 }) },
};

const foe = {
  /** Hits every third turn, to the minute. */
  clock: (hp, hit, phase = 0) => ({ type: 'clock', hp, max: hp, hit, phase }),
  /** Hits every other turn. */
  flick: (hp, hit, phase = 0) => ({ type: 'flick', hp, max: hp, hit, phase }),
  /** Hits `more` harder each turn, until something reaches it. */
  grow: (hp, hit, more) => ({ type: 'grow', hp, max: hp, hit, now: hit, more }),
  /** Gets up again, unless `need` lands on it in one day. */
  rise: (hp, hit, need) => ({ type: 'rise', hp, max: hp, hit, need, down: false }),
  /** Three nights in turn; what gets through on the last puts a helper in the sack, until `need` lands in one day. */
  sack: (hp, hits, need) => ({ type: 'sack', hp, max: hp, hits, need }),
};
export const FIGHTS = {
  hour: { name: 'To the minute', foes: (x) => [foe.clock(x ? 90 : 58, x ? 42 : 28), foe.grow(x ? 72 : 46, x ? 9 : 5, x ? 6 : 4)] },
  rise: { name: 'Gets up again', foes: (x) => [foe.rise(x ? 26 : 20, x ? 8 : 6, x ? 36 : 28), foe.flick(x ? 52 : 40, x ? 20 : 15), foe.rise(x ? 26 : 20, x ? 8 : 6, x ? 36 : 28)] },
  three: { name: 'One of each', foes: (x) => [foe.grow(x ? 50 : 32, x ? 7 : 4, x ? 5 : 4), foe.rise(x ? 26 : 18, x ? 9 : 6, x ? 36 : 26), foe.clock(x ? 56 : 36, x ? 34 : 24)] },
  sack: { name: 'The one with the sack', foes: (x) => [foe.sack(x ? 195 : 130, x ? [10, 22, 36] : [6, 15, 25], x ? 40 : 30)] },
};

/** The lesson: one foe, and the cards in this order. */
export const LESSON = { foes: () => [foe.clock(48, 32)], cards: ['axe', 'snow', 'boards', 'axe', 'snow', 'boards', 'log', 'snow', 'axe', 'boards', 'snow', 'axe'] };

// ---- small things

const copy = (s) => ({
  ...s, foes: s.foes.map((f) => ({ ...f })), jobs: s.jobs.map((j) => ({ ...j })), hand: s.hand.slice(), draw: s.draw.slice(), discard: s.discard.slice(), candles: { ...s.candles },
});
const roll = (s, n) => { s.rng = (s.rng + 0x6d2b79f5) >>> 0; let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * n); };
const shuffle = (s, list) => { for (let i = list.length - 1; i > 0; i--) { const j = roll(s, i + 1); [list[i], list[j]] = [list[j], list[i]]; } return list; };
export const up = (f) => f.hp > 0 || f.down === true;
export const home = (s) => s.helpers - s.sack - s.jobs.reduce((a, j) => a + j.h, 0);
/** Who holds the door tonight: those at home, and those who wait at the door with what they bring. */
export const door = (s) => home(s) + s.jobs.reduce((a, j) => a + (j.left <= j.wait ? j.h : 0), 0);
export const stops = (s) => door(s) * (STOPS + s.bar) + s.shield;
/** How often everything counts that comes home on a day with `n` jobs. */
export const lights = (s, n, day = s.turn) => (n === 0 ? 0 : Math.min(s.cap, n + (s.candles[day] ?? 0)));

/** What a foe strikes for on the night of this turn. */
export function blow(s, f) {
  if (f.hp <= 0) return 0;
  const T = s.turn;
  const n = f.type === 'clock' ? (T % 3 === f.phase ? f.hit : 0) : f.type === 'flick' ? (T % 2 === f.phase ? f.hit : 0) : f.type === 'grow' ? f.now : f.type === 'sack' ? f.hits[(T - 1) % 3] : f.hit;
  return n > 0 && T >= LATE ? n + LATER * (T - LATE + 1) : n;
}
export const takes = (s, f) => f.type === 'sack' && (s.turn - 1) % 3 === 2;

// ---- the fight

export function start({ seed = 1, fight = 'hour', deck = 'plain', health = 40 } = {}) {
  const [id, hard] = String(fight).split('-');
  const s = {
    seed, fight, deck, rng: (seed * 2654435761) >>> 0, turn: 1, hp: health, hpMax: health, helpers: 5, sack: 0, shield: 0, bar: 0, cap: LIGHTS, landed: 0, candles: {},
    errand: true, next: 1, foes: [], jobs: [], hand: [], draw: [], discard: [],
  };
  const lesson = id === 'lesson';
  s.foes = (lesson ? LESSON : FIGHTS[id]).foes(hard === 'hard').map((f, i) => ({ id: `f${i + 1}`, ...f, today: 0 }));
  const cards = (lesson ? LESSON.cards : Array.isArray(deck) ? deck : DECKS[deck].cards).map((c) => ({ id: s.next++, c }));
  s.draw = lesson ? cards : shuffle(s, cards);
  // The opening hand has something that is back tomorrow and something for the door, if the deck has them.
  for (const want of ['boards', 'snow']) { const i = s.draw.findIndex((k) => k.c === want); if (i >= OPENING) s.draw.unshift(...s.draw.splice(i, 1)); }
  deal(s, lesson ? 3 : OPENING, []);
  return s;
}

function deal(s, n, ev) {
  for (let i = 0; i < n && s.hand.length < HAND; i++) {
    if (s.draw.length === 0) { if (s.discard.length === 0) return; s.draw = shuffle(s, s.discard); s.discard = []; }
    const k = s.draw.shift();
    s.hand.push(k);
    ev.push({ t: 'draw', card: k.id, c: k.c });
  }
}

/** What a job brings, before the lights: with `n` jobs home on its day and `there` helpers at home then. */
export const worth = (j, n, there) => {
  const c = CARDS[j.c];
  return c.dmg ?? c.all ?? c.shield ?? c.draw ?? c.helper ?? (c.grow ? c.grow * j.age : c.mates ? c.mates * n : c.house * there);
};

function strike(s, f, n, by, ev) {
  const was = f.hp;
  f.hp = Math.max(0, f.hp - n);
  f.today += n;
  if (f.type === 'grow') f.now = f.hit;
  if (f.type === 'sack' && s.sack > 0 && f.today >= f.need) { ev.push({ t: 'free', foe: f.id, n: s.sack }); s.sack = 0; }
  ev.push({ t: 'hit', foe: f.id, n, by, was, hp: f.hp });
}

/** These jobs come home now, together, and with whatever came home earlier today. */
function land(s, jobs, ev) {
  if (jobs.length === 0) return;
  s.landed += jobs.length;
  const n = s.landed, x = lights(s, n);
  const back = new Set(jobs.map((j) => j.id));
  s.jobs = s.jobs.filter((j) => !back.has(j.id) || j.again);
  ev.push({ t: 'home', jobs: jobs.map((j) => j.id), n, x });
  const done = jobs.map((j) => ({ ...j }));
  for (const j of s.jobs) if (back.has(j.id)) { j.again = false; j.left = j.t; j.age = 0; j.wait = 0; ev.push({ t: 'again', job: j.id }); }
  for (const j of done) if (CARDS[j.c].helper) { const more = Math.min(CARDS[j.c].helper * x, MOST - s.helpers); s.helpers += more; ev.push({ t: 'helper', job: j.id, n: more }); }
  const there = home(s);
  for (const j of done) {
    const c = CARDS[j.c], v = worth(j, n, there) * x;
    if (c.shield) { s.shield += v; ev.push({ t: 'shield', job: j.id, n: v }); }
    else if (c.all) { for (const f of s.foes) if (up(f)) strike(s, f, v, j.id, ev); }
    else if (aims(j.c)) { const f = s.foes.find((g) => g.id === j.to && up(g)) ?? s.foes.find((g) => g.hp > 0) ?? s.foes.find(up); if (f) strike(s, f, v, j.id, ev); }
    if (j.card !== null && !c.once && !j.again) s.discard.push({ id: j.card, c: j.c });
  }
  for (const f of s.foes) if (f.hp <= 0 && f.today > 0) {
    const down = f.type === 'rise' && f.today < f.need;
    if (f.down !== down || !f.gone) ev.push({ t: down ? 'down' : 'dead', foe: f.id });
    if (f.type === 'rise') f.down = down;
    f.gone = !down;
  }
  for (const j of done) if (CARDS[j.c].draw) deal(s, CARDS[j.c].draw * x, ev);
}

export const over = (s) => (s.hp <= 0 ? 'lost' : s.foes.some(up) ? null : 'won');

export function legal(s) {
  if (over(s) !== null) return [];
  const out = [], free = home(s), foes = s.foes.filter(up);
  const job = (key, c, kind) => {
    const k = CARDS[c];
    if (k.h > free) return;
    if (aims(c)) for (const f of foes) out.push({ key: `${key}>${f.id}`, kind, text: `${k.name}: ${k.h} for ${k.t}, to ${f.type}` });
    else out.push({ key, kind, text: `${k.name}: ${k.h} for ${k.t}` });
  };
  if (s.errand) job('errand', 'errand', 'errand');
  for (const { id, c } of s.hand) {
    const k = CARDS[c];
    if (k.h) job(`c${id}`, c, 'job');
    else if (k.on === 'job') { for (const j of s.jobs) if (!(k.again && j.again)) out.push({ key: `c${id}>j${j.id}`, kind: 'call', text: `${k.name}: ${CARDS[j.c].name}` }); }
    else if (k.on === 'day') { for (let d = 1; d <= 4; d++) out.push({ key: `c${id}>d${s.turn + d}`, kind: 'call', text: `${k.name}: in ${d}` }); }
    else if (!k.sooner || s.jobs.length > 0) out.push({ key: `c${id}`, kind: 'call', text: k.name });
  }
  out.push({ key: 'end', kind: 'end', text: 'End the turn' });
  return out;
}

export function step(state, key) {
  const s = copy(state), ev = [];
  if (over(s) !== null) return { state: s, events: ev };
  if (key === 'end') { night(s, ev); return { state: s, events: ev }; }
  const [who, to] = key.split('>');
  const at = s.hand.findIndex((k) => `c${k.id}` === who);
  const c = who === 'errand' ? 'errand' : s.hand[at]?.c, k = CARDS[c];
  if (!k || (who === 'errand' && !s.errand)) throw new Error(`not legal: ${key}`);
  const card = who === 'errand' ? null : s.hand.splice(at, 1)[0].id;
  if (k.h) {
    if (k.h > home(s) || (aims(c) && !s.foes.some((f) => f.id === to && up(f)))) throw new Error(`not legal: ${key}`);
    if (card === null) s.errand = false;
    const j = { id: s.next++, c, card, h: k.h, t: k.t, left: k.t, age: 0, wait: 0, again: false, to: aims(c) ? to : null };
    s.jobs.push(j);
    ev.push({ t: 'send', job: j.id });
    return { state: s, events: ev };
  }
  if (!k.once) s.discard.push({ id: card, c });
  const j = k.on === 'job' ? s.jobs.find((x) => `j${x.id}` === to) : null;
  if (k.on === 'job' && !j) throw new Error(`not legal: ${key}`);
  if (k.sooner) {
    const all = j ? [j] : s.jobs;
    for (const x of all) { x.left -= k.sooner; x.wait = Math.max(0, x.wait - k.sooner); }
    ev.push({ t: 'sooner', jobs: all.map((x) => x.id) });
    land(s, all.filter((x) => x.left <= 0), ev);
  } else if (k.later) { j.left += k.later; j.wait += k.later; ev.push({ t: 'later', jobs: [j.id] }); }
  else if (k.again) { j.again = true; ev.push({ t: 'mark', job: j.id }); }
  else if (k.light) { const d = Number(to?.slice(1)); if (!(d > s.turn && d <= s.turn + 4)) throw new Error(`not legal: ${key}`); s.candles[d] = (s.candles[d] ?? 0) + k.light; ev.push({ t: 'candle', day: d }); }
  else if (k.bar) { s.bar += k.bar; ev.push({ t: 'bar' }); }
  else if (k.cap) { s.cap += k.cap; ev.push({ t: 'cap' }); }
  return { state: s, events: ev };
}

function night(s, ev) {
  let left = stops(s);
  for (const f of s.foes) {
    const n = blow(s, f);
    if (n === 0) continue;
    const stopped = Math.min(left, n), through = n - stopped;
    left -= stopped;
    s.hp = Math.max(0, s.hp - through);
    ev.push({ t: 'blow', foe: f.id, n, stopped, through, hp: s.hp });
    if (through > 0 && takes(s, f) && s.sack < 2 && home(s) > 0) { s.sack++; ev.push({ t: 'sack', foe: f.id }); }
  }
  if (s.hp <= 0) return;
  for (const f of s.foes) {
    if (f.type === 'grow' && f.hp > 0 && f.today === 0) { f.now += f.more; ev.push({ t: 'grow', foe: f.id, now: f.now }); }
    if (f.down) { f.down = false; f.hp = f.max; ev.push({ t: 'up', foe: f.id }); }
    f.today = 0;
  }
  delete s.candles[s.turn];
  s.shield = 0; s.bar = 0; s.landed = 0; s.errand = true; s.turn++;
  for (const j of s.jobs) { j.left--; j.age++; }
  ev.push({ t: 'day', turn: s.turn });
  land(s, s.jobs.filter((j) => j.left <= 0), ev);
  if (over(s) === null) deal(s, DEAL, ev);
}

export const forecast = (state) => step(state, 'end');

/** The line ahead: this night and the next `n - 1`, if nothing more is done. Each: who strikes, what is stopped, what is left of the health, what came home that morning. It goes on past the last of the health, so that what the foes will do is always there to be read. */
export function ahead(state, n = 5) {
  const MORE = 100000, days = [];
  let s = { ...state, hp: state.hp + MORE }, events = [];
  for (let i = 0; i < n; i++) {
    const done = over(s) !== null, r = done ? { state: s, events: [] } : step(s, 'end'), blows = r.events.filter((e) => e.t === 'blow');
    days.push({
      turn: state.turn + i, state: { ...s, hp: Math.max(0, s.hp - MORE) }, over: done, came: events, blows, stops: done ? 0 : stops(s), door: done ? 0 : door(s),
      loses: blows.reduce((a, e) => a + e.through, 0), hp: Math.max(0, (blows.at(-1)?.hp ?? s.hp) - MORE),
    });
    events = r.events;
    s = r.state;
  }
  return days;
}
