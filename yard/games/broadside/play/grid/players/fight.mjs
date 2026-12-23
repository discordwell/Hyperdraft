// One fight by one player, and what there is to count in it.

import { placeOf } from './board.mjs';
import { comes, dice, plan, take } from './minds.mjs';

export const LONG = 40; // turns after which a fight has stalled

/** Loads a toy: a folder with a rules.mjs, or the file. */
export async function toy(path) {
  const { existsSync, statSync } = await import('node:fs');
  const { resolve, join } = await import('node:path');
  const { pathToFileURL } = await import('node:url');
  const at = resolve(path);
  if (!existsSync(at)) throw new Error(`no toy at ${path}`);
  return import(pathToFileURL(statSync(at).isDirectory() ? join(at, 'rules.mjs') : at).href);
}

/**
 * What the helm could still do about the hits that are coming. She goes on as she goes, and then again with each order to the
 * helm; at the first ends where any order leaves her elsewhere, who hits her still? A hit is dodged whole when some order takes
 * all of it away, and lessened when some order takes a part.
 */
function dodge(rules, state) {
  const helms = rules.legal(state).filter((a) => a.kind === 'helm');
  if (helms.length === 0) return null;
  const on = comes(rules, state, 4);
  const ways = helms.map((a) => comes(rules, rules.step(state, a.key).state, 4));
  const first = [0, 1, 2, 3].find((i) => ways.some((w) => w.cells[i] !== on.cells[i]));
  if (first === undefined) return { stuck: true, aimed: 0, whole: 0, less: 0, fire: false, clear: false };
  const sum = (r) => { const by = {}; for (const h of r.hits.slice(first, first + 2)) for (const [k, n] of Object.entries(h)) by[k] = (by[k] ?? 0) + n; return by; };
  const come = sum(on), theirs = ways.map(sum);
  const out = { stuck: false, aimed: 0, whole: 0, less: 0, fire: Object.keys(come).length > 0, clear: theirs.some((w) => Object.keys(w).length === 0) };
  for (const [by, n] of Object.entries(come)) {
    const least = Math.min(...theirs.map((w) => w[by] ?? 0));
    out.aimed++;
    if (least === 0) out.whole++; else if (least < n) out.less++;
  }
  return out;
}

/** What THREE saw in its choice: whether it was one. */
function choice(rules, state, looked) {
  const v = looked.map((p) => p.plain);
  const byHelm = {};
  for (const p of looked) byHelm[p.helm.split('+')[0]] = Math.max(byHelm[p.helm.split('+')[0]] ?? -Infinity, p.plain);
  const h = Object.values(byHelm);
  const me = rules.see(state).me;
  const least = Math.min(...looked.map((p) => me.hull - rules.see(p.next).me.hull));
  return {
    same: Math.max(...v) - Math.min(...v) < 1, helm: h.length > 1, helmSame: h.length > 1 && Math.max(...h) - Math.min(...h) < 1,
    hurt: least >= me.hullMax / 10, doomed: Math.max(...v) < -900,
  };
}

/** Plays it out. `look` is called at every turn with what was seen and done, for the teller. */
export function fightOut(rules, who, seed, lineup, difficulty, look) {
  const rnd = dice(seed * 31 + 7);
  let s = rules.start(seed, lineup, difficulty);
  const theirs = rules.see(s).foes.reduce((a, f) => a + f.hull, 0);
  const full = rules.see(s).me.hull;
  const log = { who, seed, lineup, won: false, stalled: false, turns: 0, lost: 0, ends: [], ids: {}, sides: 0, empty: 0, dodge: [], choice: [] };
  const had = {};
  const of = (id) => (log.ids[id] ??= { used: 0, harm: 0, kept: 0 });
  const kinds = {}; // the small ships' numbers, by what they are
  const press = (key) => {
    const r = rules.step(s, key);
    const foes = new Set(rules.see(s).foes.map((f) => f.id));
    for (const x of [...(rules.see(s).small ?? []), ...(rules.see(r.state).small ?? [])]) if (x.mine) kinds[x.id] = x.kind;
    for (const e of r.events) {
      if (e.t === 'use') of(e.id).used++;
      else if (e.t === 'side') { log.sides++; if (!e.hits) log.empty++; }
      else if (e.t === 'hit') {
        if (foes.has(e.to) && !foes.has(e.by)) of(e.by).harm += e.dmg;
        // What a small ship of hers took from them would have gone on.
        if (kinds[e.to] && foes.has(e.by)) of(kinds[e.to]).kept += e.dmg + (e.stopped ?? 0);
      }
    }
    s = r.state;
    return r.events;
  };
  while (rules.over(s) === null && log.turns < LONG) {
    for (let key; (key = take(rules, s, had)); ) press(key);
    const before = s;
    const { keys, looked } = plan(rules, who, s, { theirs, rnd });
    if (looked) {
      log.choice.push(choice(rules, s, looked));
      const d = dodge(rules, s);
      if (d) log.dodge.push(d);
    }
    const events = [];
    const done = [];
    for (const key of [...keys, 'end']) if (rules.over(s) === null && rules.legal(s).some((a) => a.key === key)) { events.push(...press(key)); done.push(key); }
    const seen = rules.see(s), at = placeOf(rules.GRID, seen);
    if (at) log.ends.push({ ...at, did: [...new Set(done.map((k) => k.split(':')[0]))].filter((k) => k !== 'end').sort().join(' ') });
    look?.({ before, keys: done, events, after: s, looked });
    log.turns++;
  }
  log.won = rules.over(s) === 'won';
  log.stalled = rules.over(s) === null;
  log.lost = (full - Math.max(0, rules.see(s).me.hull)) / rules.see(s).me.hullMax;
  return log;
}
