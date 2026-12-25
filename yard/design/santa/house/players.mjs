// The lazy plans and the player that looks ahead. All weigh the same plans (the keys before 'end'); only what each looks at differs.
import { step, legal, over, forecast, CARDS } from "./rules.mjs";

const sig = (s) => `${s.at}${s.gave ? "g" : ""}|${s.energy}|${s.hp}|${s.coat}|${s.silent}|${s.noise}|${s.snow}${s.thunder}${s.bells}${s.rebound}|${s.hand.map((h) => h.c).sort()}|${s.foes.map((f) => [f.at, f.asleep, f.left, f.daze, f.size])}`;
export const rest = (s) => (s.gave ? s.at : 13 - s.at);

/** Every position this turn can be brought to, each with its keys. The first found are the shortest. */
export function plans(s, cap = 500) {
  const seen = new Set([sig(s)]), all = [{ s, keys: [] }];
  for (let i = 0; i < all.length && all.length < cap; i++) {
    const p = all[i]; if (over(p.s)) continue;
    for (const o of legal(p.s)) {
      if (o.kind === "end" || o.same) continue;
      const nx = step(p.s, o.key).state, k = sig(nx); if (seen.has(k)) continue;
      seen.add(k); all.push({ s: nx, keys: [...p.keys, o.key] });
    }
  }
  return all;
}

/** What a position is worth to somebody who knows the game. */
export function worth(s) {
  if (s.over === "won") return 1000 + s.hp * 3;
  if (s.over === "lost") return -1000 - rest(s) * 5;
  const r = rest(s), t = s.night - s.turn + 1;
  let v = s.hp * 1.5 - r * 4 - Math.max(0, r - 2.4 * t) * 14 + (s.snow + s.bells + s.thunder + s.rebound) * 3;
  for (const f of s.foes) {
    if (f.kind === "tap") { if (f.size && (!s.gave || f.at < s.at)) v -= f.size; continue; }
    const ahead = !s.gave || f.at <= s.at, risk = f.asleep ? 0.45 * (1 - f.left / f.ears) : f.daze ? 0.6 : 1;
    v -= f.hit * risk * (ahead ? 1 : 0.35);
  }
  return v;
}
const best = (list, f) => { let b, bv = -Infinity; for (const p of list) { const v = f(p); if (v > bv) { bv = v; b = p; } } return b; };
const end = (p) => (over(p.s) ? p.s : forecast(p.s).state);
const cards = (p) => p.keys.filter((k) => k.startsWith("card"));
/** The pile as a player knows it: what is in it, not in which order. */
function shuffled(s, k) { const c = step({ ...s, rng: s.rng }, "end") && { ...s, draw: s.draw.slice(), rng: (s.rng ^ (k * 0x9e3779b1)) | 0 }; let r = c.rng >>> 0 || 1; for (let i = c.draw.length - 1; i > 0; i--) { r = (Math.imul(r, 1103515245) + 12345) >>> 0; const j = (r >>> 8) % (i + 1); [c.draw[i], c.draw[j]] = [c.draw[j], c.draw[i]]; } return c; }

const LOST = (s) => (s.over === "lost" ? -1e6 : s.over === "won" ? 1e6 : 0);
export const LAZY = {
  "run, look at nothing": (p) => { const e = p.s; return LOST(e) - rest(e) * 100 + e.energy - p.keys.length * 0.01; },
  "as quiet as can be": (p) => { const e = p.s; return LOST(e) - e.noise * 100 - rest(e); },
  "safest place each turn": (p) => { const e = end(p); return (e.over === "won" ? 1e6 : 0) + e.hp * 100 - rest(e); },
  "hide every turn, then go": (p) => LOST(p.s) + p.s.coat * 100 - rest(p.s),
  "never a card, only walk": (p) => (cards(p).length ? -1e9 : 0) + worth(end(p)),
  "one step a turn": (p) => { const e = end(p); return LOST(e) - (p.keys.filter((k) => /:r/.test(k)).length > 1 ? 1e4 : 0) + e.hp * 10 - rest(e) * 100; },
  "anything": () => 0,
};
let r0 = 1; const any = (k) => ((r0 = (Math.imul(r0, 1664525) + 1013904223) >>> 0) >>> 8) % k;

export function choose(s, who) {
  const list = plans(shuffled(s, 7), who === "looks ahead" ? 900 : 400);
  if (who === "anything") return list[any(list.length)];
  if (LAZY[who]) return best(list, LAZY[who]);
  if (who === "this turn only") return best(list, (p) => worth(end(p)));
  // looks three turns ahead: the best dozen of this turn, two more turns of each played out on two shuffles
  const top = list.map((p) => ({ p, v: worth(end(p)) })).sort((a, b) => b.v - a.v).slice(0, 14);
  return best(top, ({ p }) => {
    let sum = 0;
    for (const k of [11, 23]) {
      let x = end({ s: shuffled(p.s, k) });
      for (let d = 0; d < 2 && !over(x); d++) x = end(best(plans(x, 120), (q) => worth(end(q))));
      sum += worth(x);
    }
    return sum;
  }).p;
}

export function play(s, who, log) {
  for (let g = 0; !over(s) && g < 200; g++) {
    const plan = choose(s, who); let drew = false;
    for (const k of plan.keys) { const r = step(s, k); s = r.state; log?.push(k); if (over(s)) break; if (r.events.some((e) => e.t === "draw")) { drew = true; break; } }
    if (over(s)) break;
    if (drew && plan.keys.length) continue;
    log?.push("end"); s = step(s, "end").state;
  }
  return s;
}
