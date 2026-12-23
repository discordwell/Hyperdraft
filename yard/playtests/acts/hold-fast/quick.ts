// The third answer, for the line that has a name: hands catch a ship, one of them throws it at the next in the same turn, and all
// of them are free. Is it there, does a player play it, and what does it lose when it does not?
//
//   node quick.ts YARD --fights DIR --from TWO-looks-quick-release [--who TWO] [--n 200] [--deals 8] [--part 0/2] [--seconds 600] --out DIR
//   node quick.ts --read DIR
//   node quick.ts YARD --pairs --fights DIR ... --out DIR   the same fights by the player and by the one that sees the line (`sees`);
//                                            --line break: every hand on a ship that would break of it this turn
//   node quick.ts --read-pairs DIR
//   node quick.ts YARD --made [--log]          positions made by hand, where the line is there and clearly the best
//
// At the start of each turn every such line is laid out, whoever is asked. The player's own turn and the best line are then played
// on, by QUICK, to the end of the fight, on the same deals of what is hidden: one half of the deals chooses the line, the other
// half says what it is worth, so that the best of many does not look better than it is.

import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { type Build, flag, load, type Who } from "./build.ts";
import { columns, f1, half, mean, pm, share } from "./count.ts";
import { fight, whoOf } from "./fight.ts";
import { Watch, without } from "./ledger.ts";
import type { FightRow } from "./runs.ts";
import { read } from "./turns.ts";
import { sample } from "./without.ts";

export type Play = (k: any, s: any, d: () => number) => readonly string[];
const holding = (a: any, id: string): boolean => a.on === id || a.also.includes(id);
/** Whether a hand's words, or somebody's aboard, let it throw a ship in the turn that caught it. */
const flings = (f: any, a: any): boolean => [f.def(a), ...a.learned.map((l: any) => f.def(l)), ...f.crew.map((m: any) => m.d)].some((d: any) => d.on.again !== undefined && d.on.flies !== undefined);

/** Every such line that can be begun now: as few hands as catch the ship, that hand first, free hands before those that must come over from something else. */
export function quickLines(b: Build, k: any, s: any): string[][] {
  const f = new b.engine.Fight(k, s), out: string[][] = [], { can, step } = b.engine;
  for (const a of s.arms) {
    if (!flings(f, a)) continue;
    for (const x of s.foes) {
      if (x.tame) continue;
      const to = (h: any): string | null => ["grab", "move"].map((v) => `${v}:${h.id}:${x.id}`).find((key) => can(k, s, key)) ?? null;
      const mine = holding(a, x.id) ? [] : [to(a)];
      if (mine[0] === null) continue;
      const rest = s.arms.filter((h: any) => h !== a && !holding(h, x.id)).map((h: any) => ({ key: to(h), free: h.on === null, power: f.power(h, x.id) })).filter((h: any) => h.key !== null).sort((p: any, q: any) => Number(q.free) - Number(p.free) || q.power - p.power);
      let at = s;
      const keys: string[] = [], caught = (): boolean => { const g = new b.engine.Fight(k, at), y = g.foe(x.id); return y !== undefined && g.caught(y); };
      const press = (key: string): boolean => { if (!can(k, at, key)) return false; const r = step(k, at, key, true); at = r.state; keys.push(key); return !r.showed; };
      let ok = mine.every((key) => press(key as string));
      for (const h of rest) { if (!ok || caught()) break; ok = press(h.key as string); }
      if (!ok || !caught()) continue;
      for (const g of s.foes) if (g.id !== x.id && can(k, at, `throw:${x.id}:${g.id}`)) out.push([...keys, `throw:${x.id}:${g.id}`]);
    }
  }
  return out;
}
/** For each ship: hand after hand on it, free ones first and the strongest first, until it would break as the turn ends. */
export function breakLines(b: Build, k: any, s: any): string[][] {
  const { can, step, forecast } = b.engine, f = new b.engine.Fight(k, s), out: string[][] = [];
  for (const x of s.foes) for (const movers of [false, true]) {
    const hands = s.arms.filter((h: any) => !holding(h, x.id) && (movers || h.on === null)).sort((p: any, q: any) => Number(q.on === null) - Number(p.on === null) || f.power(q, x.id) - f.power(p, x.id));
    let at = s;
    const keys: string[] = [], gone = (): boolean => at.over !== null || !forecast(k, at).state.foes.some((g: any) => g.id === x.id);
    if (gone()) continue;
    for (const h of hands) {
      const key = ["grab", "move"].map((v) => `${v}:${h.id}:${x.id}`).find((key) => can(k, at, key));
      if (key === undefined) continue;
      const r = step(k, at, key, true);
      at = r.state;
      keys.push(key);
      if (r.showed || gone()) break;
    }
    if (gone()) out.push(keys);
  }
  return out;
}
/** Whether this turn throws a ship that was not caught when it began. */
export const throwsQuick = (s: any, keys: readonly string[]): boolean => keys.some((key) => { const [v, x] = key.split(":"); return v === "throw" && x?.[0] === "f" && s.foes.some((f: any) => f.id === x && !f.tame); });
const press = (b: Build, k: any, from: any, keys: readonly string[]): any => { let s = from; for (const key of keys) if (b.engine.can(k, s, key)) s = b.engine.step(k, s, key, true).state; return s; };
/** What the rest of the fight comes to after this turn on this deal: blood left, less forty for a fight lost. */
function after(b: Build, k: any, s: any, keys: readonly string[], deal: number): { v: number; turns: number } {
  let x = press(b, k, b.engine.guess(k, s, deal), keys);
  if (x.over === null) x = b.engine.step(k, x, "end", true).state;
  const e = x.over === null ? b.players.playOut(k, x, b.players.quick, deal) : x;
  return { v: e.over === "won" ? e.blood : -40, turns: e.turn - s.turn };
}
/** The same, counted: her acts and the ships' from this turn to the end. */
function counted(b: Build, k: any, s: any, keys: readonly string[], deal: number): { v: number; turns: number; acts: number; theirs: number } {
  let x = b.engine.guess(k, s, deal);
  const watch = new Watch(b.Watched, b.engine.copy, k, x), next = b.players.player(k, b.players.quick, deal);
  for (const key of keys) if (b.engine.can(k, x, key)) x = watch.press(x, key).s;
  if (x.over === null) x = watch.press(x, "end").s;
  for (let i = 0; i < 3000 && x.over === null && x.turn < 45; i++) x = watch.press(x, next(x)).s;
  const { turns } = watch.book;
  return { v: x.over === "won" ? x.blood : -40, turns: turns.length, acts: turns.reduce((n, t) => n + t.done, 0), theirs: turns.reduce((n, t) => n + t.foes.did, 0) };
}
/** The player, and before it plays its own turn it lays these lines beside it and looks a turn further, as it does for its own. */
export function sees(b: Build, play: Play, find: typeof quickLines = quickLines, on: { deals: number } = { deals: 2 }): Play {
  return (k, s, d) => {
    const own = play(k, s, d), seen = b.engine.guess(k, s, Math.floor(d() * 1e9));
    const lines = find(b, k, seen);
    if (lines.length === 0) return own;
    const { step, forecast } = b.engine, { value, quick } = b.players;
    const full = lines.map((l) => { const x = press(b, k, seen, l), keys = x.over === null ? [...l, ...quick(k, x, d)] : l; return { keys, v: value(k, forecast(k, press(b, k, seen, keys)).state) }; }).sort((p, q) => q.v - p.v).slice(0, 4);
    const deals = Array.from({ length: on.deals }, () => b.engine.guess(k, s, Math.floor(d() * 1e9)));
    const worth = (keys: readonly string[]): number => deals.reduce((n, from) => {
      let x = press(b, k, from, keys);
      if (x.over === null) x = step(k, x, "end", true).state;
      if (x.over === null) x = press(b, k, x, quick(k, x, d));
      return n + value(k, x.over === null ? forecast(k, x).state : x);
    }, 0);
    let top: readonly string[] = own, most = worth(own);
    for (const l of full) { const v = worth(l.keys); if (v > most) [top, most] = [l.keys, v]; }
    return top;
  };
}

type Ended = { readonly won: boolean; readonly to: number; readonly turns: number; readonly theirs: number };
type Row = { readonly seed: number; readonly nth: number; readonly act: number; readonly tier: string; readonly turn: number; readonly hand: boolean; readonly lines: number; readonly played: boolean; readonly own: number; readonly best: number; readonly ownTurns: number; readonly bestTurns: number; readonly sure: boolean; readonly moved: boolean; readonly line: readonly string[]; /** Where it was played: what the best turn without those words comes to, less what this one does. */ readonly saved: { readonly turns: number; readonly acts: number; readonly theirs: number; readonly blood: number } | null };
function savedBy(b: Build, k: any, s: any, own: readonly string[], play: Play, d: () => number, n: number): Row["saved"] {
  const other = play(without(k, "sling/metal"), s, d), deals = Array.from({ length: n }, (_, i) => 5000 + i * 77);
  const [x, y] = [own, other].map((keys) => deals.map((deal) => counted(b, k, s, keys, deal))) as [ReturnType<typeof counted>[], ReturnType<typeof counted>[]];
  const less = (of: "turns" | "acts" | "theirs" | "v"): number => mean(y.map((r) => r[of])) - mean(x.map((r) => r[of]));
  return { turns: less("turns"), acts: less("acts"), theirs: less("theirs"), blood: -less("v") };
}
const ownAnd = (b: Build, k: any, s: any, own: readonly string[], d: () => number, n: number, play: Play | null = null, find: typeof quickLines = quickLines): Omit<Row, "seed" | "nth" | "act" | "tier" | "turn" | "hand"> => {
  const seen = b.engine.guess(k, s, 7), lines = find(b, k, seen).map((l) => { const x = press(b, k, seen, l); return x.over === null ? [...l, ...b.players.quick(k, x, d)] : l; });
  const deals = Array.from({ length: n }, (_, i) => 1000 + i * 77), [a, z] = [deals.slice(0, n / 2), deals.slice(n / 2)];
  const best = lines.map((l) => ({ l, v: mean(a.map((x) => after(b, k, s, l, x).v)) })).sort((p, q) => q.v - p.v)[0]?.l ?? [];
  const mine = z.map((x) => after(b, k, s, own, x)), his = z.map((x) => after(b, k, s, best, x)), more = his.map((h, i) => h.v - (mine[i] as { v: number }).v);
  return { lines: lines.length, played: throwsQuick(s, own), own: mean(mine.map((x) => x.v)), best: mean(his.map((x) => x.v)), ownTurns: mean(mine.map((x) => x.turns)), bestTurns: mean(his.map((x) => x.turns)), sure: mean(more) - (Number.isFinite(half(more)) ? half(more) : 0) > 0, moved: best.some((key) => key.startsWith("move:")), line: best, saved: play !== null && throwsQuick(s, own) ? savedBy(b, k, s, own, play, d, 4) : null };
};

// Positions made by hand. The parts are the build's own; the ships are made up, so that what is best can be seen by adding.
type Spot = { readonly name: string; readonly deck: readonly string[]; readonly foes: readonly { hull: number; pull: number; hit: number }[]; readonly blood?: number; /** Hands that hold on to a container as the turn begins. */ readonly busy?: number; readonly aboard?: readonly string[]; /** What the best turn does, when it is not a ship caught and thrown at once. */ readonly does?: (b: Build, k: any, s: any, keys: readonly string[]) => boolean; /** What finds the line: quickLines, if it does not say. */ readonly find?: typeof quickLines };
const QR = "sling/metal";
export const SPOTS: readonly Spot[] = [
  { name: "two ships that break on each other", deck: ["palm", "palm", "palm", "palm", QR], foes: [{ hull: 20, pull: 8, hit: 9 }, { hull: 20, pull: 8, hit: 9 }] },
  { name: "two large ones: it takes all five hands", deck: ["palm", "palm", "palm", "palm", QR], foes: [{ hull: 30, pull: 14, hit: 14 }, { hull: 30, pull: 14, hit: 14 }] },
  { name: "three ships: the smallest thrown at the one that hits hardest", deck: ["palm", "palm", "palm", "palm", QR], foes: [{ hull: 18, pull: 8, hit: 6 }, { hull: 18, pull: 14, hit: 20 }, { hull: 40, pull: 14, hit: 5 }] },
  { name: "the ship that can be caught is not the one that hits", deck: ["palm", "palm", "palm", "palm", QR], foes: [{ hull: 25, pull: 6, hit: 1 }, { hull: 25, pull: 40, hit: 25 }] },
  { name: "three hands have to let go of containers for it", deck: ["palm", "palm", "palm", "palm", QR], busy: 3, foes: [{ hull: 25, pull: 14, hit: 14 }, { hull: 25, pull: 14, hit: 14 }] },
  { name: "Bernadette: one weak hand has the ship nobody can catch, and throws it at the other", deck: ["palm", "palm", "palm", "palm", "palm"], aboard: ["bernadette"], foes: [{ hull: 30, pull: 50, hit: 15 }, { hull: 30, pull: 50, hit: 15 }] },
  { name: "Bernadette: one hand on the only ship, and it does nothing", deck: ["palm", "palm", "palm", "palm", "palm"], aboard: ["bernadette"], foes: [{ hull: 60, pull: 50, hit: 25 }], does: (b, k, s, keys) => { const x = press(b, k, s, keys), f = new b.engine.Fight(k, x); return x.foes[0] === undefined || f.caught(x.foes[0]); } },
  { name: "Maud: hands left empty break the smaller ship before it fires", deck: ["palm", "palm", "palm", "palm", "palm"], aboard: ["maud"], foes: [{ hull: 12, pull: 50, hit: 25 }, { hull: 60, pull: 50, hit: 3 }], does: (b, k, s, keys) => b.engine.forecast(k, press(b, k, s, keys)).state.foes.every((f: any) => f.id !== "f1") },
  { name: "Second Lance: every other hand grabs, and it hits each time until the ship breaks", deck: ["looseOne", "palm", "palm", "palm", "palm"], foes: [{ hull: 26, pull: 50, hit: 25 }], find: breakLines, does: (b, k, s, keys) => { const x = press(b, k, s, keys); return x.over === "won" || b.engine.forecast(k, x).state.foes.length === 0; } },
];
export function spot(b: Build, x: Spot, dice: number): { k: any; s: any } {
  const { book } = b.known, foes = Object.fromEntries(x.foes.map((f, i) => [`made${i}`, { act: 1, hull: f.hull, pull: f.pull, wreck: 5, parts: [], n: {}, text: "", plan: () => [{ t: "shot", rib: i, n: f.hit }] }]));
  const k = b.engine.know({ ...book, foes: { ...book.foes, ...foes } });
  let s = b.engine.start(k, { seed: dice, group: "made", act: 1, rank: "fight", foes: x.foes.map((_, i) => `made${i}`), deck: x.deck.map((face, i) => { const [id, way = null] = face.split("/"); return { uid: `c${i}`, id, way }; }), people: (x.aboard ?? []).map((id) => ({ id, counts: {} })), places: ["plain", "plain", "plain", "plain", "plain"], blood: x.blood ?? 60, max: 70, containers: x.busy ? 5 : 0, lights: 30, city: 0, hits: 1, begins: [], carry: {} });
  let left = x.busy ?? 0;
  if (left > 0) {
    for (const a of s.arms) {
      const key = a.card === "palm" && left > 0 ? [...s.things].reverse().map((t: any) => `grab:${a.id}:${t.id}`).find((key: string) => b.engine.can(k, s, key)) : undefined;
      if (key) { s = b.engine.step(k, s, key).state; left--; }
    }
    // The next turn begins with those hands on their containers.
    s = b.engine.step(k, s, "end").state;
  }
  return { k, s };
}
if (process.argv.includes("--read")) {
  const dir = process.argv[3] as string, whos = [...new Set(readdirSync(dir).filter((f) => f.startsWith("quick-")).map((f) => f.split(".")[0]?.slice(6) as string))];
  const out: string[][] = [["at the start of a turn", "turns", "Quick Release in hand", "the line is there", "played then", "not played: turns", "better by, blood", "surely better", "lost by that, blood a fight", "played: better than the best line by", "each play saves: turns", "their acts", "her acts", "blood"]];
  for (const who of whos) {
    const all = readdirSync(dir).filter((f) => f.startsWith(`quick-${who}.`)).flatMap((f) => readFileSync(`${dir}/${f}`, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Row));
    const line = (name: string, of: readonly Row[]): void => {
      const fights = new Set(of.map((r) => `${r.seed}/${r.nth}`)).size, open = of.filter((r) => r.lines > 0), not = open.filter((r) => !r.played), did = open.filter((r) => r.played), sure = not.filter((r) => r.sure);
      out.push([name, `${of.length} in ${fights}`, share(of.filter((r) => r.hand).length, of.length), share(open.length, of.length), share(did.length, open.length), `${not.length}`, pm(not.map((r) => r.best - r.own)), `${sure.length}, by ${f1(mean(sure.map((r) => r.best - r.own)))}`, f1(sure.reduce((n, r) => n + r.best - r.own, 0) / fights), pm(did.map((r) => r.own - r.best)), ...(["turns", "theirs", "acts", "blood"] as const).map((of) => pm(did.flatMap((r) => (r.saved ? [r.saved[of]] : []))))]);
    };
    line(who, all);
    for (const act of [1, 2, 3]) line(`  act ${act}`, all.filter((r) => r.act === act));
  }
  console.log(columns(out));
} else if (process.argv.includes("--read-pairs")) {
  const dir = process.argv[3] as string, all = readdirSync(dir).filter((f) => f.startsWith("pairs.")).flatMap((f) => readFileSync(`${dir}/${f}`, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as { act: number; own: Ended; sees: Ended }));
  const line = (name: string, of: typeof all): string[] => [name, `${of.length}`, share(of.filter((r) => r.own.won).length, of.length), share(of.filter((r) => r.sees.won).length, of.length), pm(of.map((r) => r.own.turns - r.sees.turns), 2), pm(of.map((r) => r.own.theirs - r.sees.theirs), 2), pm(of.map((r) => r.sees.to - r.own.to), 2)];
  console.log(columns([["the same fights", "fights", "won by TWO", "won by TWO that sees it", "turns fewer", "their acts fewer", "blood saved"], line("all", all), ...[1, 2, 3].map((act) => line(`act ${act}`, all.filter((r) => r.act === act)))]));
} else if (import.meta.main && process.argv.includes("--made")) {
  const b = await load(process.argv[2] as string), log = process.argv.includes("--log"), rows: string[][] = [["the line is there and best", "QUICK plays it", "TWO", "STRONG", "TWO that sees it", "blood left at the end, TWO", "TWO that sees it", "with the line"]];
  for (const x of SPOTS) {
    const N = 12, out: string[] = [], left: string[] = [];
    let line: number[] = [], there = x.does !== undefined && x.find === undefined;
    for (const who of ["QUICK", "TWO", "STRONG", "sees"] as const) {
      const play: Play = who === "sees" ? sees(b, b.players.PLAYERS.TWO, x.find) : b.players.PLAYERS[who], did: boolean[] = [], v: number[] = [], w: number[] = [];
      for (let i = 0; i < N; i++) {
        const { k, s } = spot(b, x, 100 + i), d = b.players.roller(i + 1), own = play(k, s, d), r = x.does && !x.find ? { own: mean([1, 2].map((deal) => after(b, k, s, own, deal).v)), best: Number.NaN, line: [] } : ownAnd(b, k, s, own, d, 4, null, x.find);
        did.push((x.does ?? ((_b, _k, at, keys) => throwsQuick(at, keys)))(b, k, s, own)); v.push(r.own); w.push(r.best);
        // The parts have the build's own numbers: in another build the line may be gone.
        there ||= r.line.length > 0;
        if (log && i === 0) console.log(`${x.name}, ${who}: ${own.join(" ")}   (${f1(r.own)}); line: ${r.line.join(" ")} (${f1(r.best)})`);
      }
      out.push(`${did.filter(Boolean).length} of ${N}`);
      if (who === "TWO" || who === "sees") left.push(f1(mean(v)));
      line = w;
    }
    rows.push(there ? [x.name, ...out, ...left, f1(mean(line))] : [`${x.name}: not there in this build`]);
  }
  console.log(columns(rows));
} else if (import.meta.main) {
  const b = await load(process.argv[2] as string), who = flag("who", "TWO"), out = flag("out", "."), until = Date.now() + Number(flag("seconds", "600")) * 1000, n = Number(flag("deals", "8"));
  const [part = 0, of = 1] = flag("part", "0/1").split("/").map(Number), fights = sample(read<FightRow>(flag("fights", "."), "fights", flag("from", "TWO-looks-quick-release")).filter((f) => flag("line", "quick") === "break" || f.setup.deck.some((c: any) => c.id === "sling" && c.way === "metal")), Number(flag("n", "200")));
  mkdirSync(out, { recursive: true });
  if (process.argv.includes("--pairs")) {
    const find = flag("line", "quick") === "break" ? breakLines : quickLines;
    const two: Play = b.players.PLAYERS.TWO, end = (r: ReturnType<typeof fight>): Ended => ({ won: r.won, to: r.to, turns: r.turns, theirs: r.theirs });
    for (const [i, f] of fights.entries()) if (i % of === part && Date.now() < until) appendFileSync(`${out}/pairs.${part}.jsonl`, `${JSON.stringify({ act: f.act, seed: f.seed, nth: f.nth, own: end(fight(b, f.setup, "TWO")), sees: end(fight(b, f.setup, "TWO", { play: sees(b, two, find) })) })}\n`);
    process.exit();
  }
  const file = `${out}/quick-${who}.${part}.jsonl`, had = new Set((existsSync(file) ? readFileSync(file, "utf8").split("\n").filter(Boolean) : []).map((l) => { const r = JSON.parse(l) as Row; return `${r.seed}/${r.nth}`; }));
  // One fight looked at like this takes minutes on a busy machine: when the time is over it ends where it is, and its turns so far count.
  const OVER = new Error("the time is over");
  for (const [i, f] of fights.entries()) {
    if (i % of !== part || had.has(`${f.seed}/${f.nth}`) || Date.now() > until) continue;
    const base: Play = who === "sees" ? sees(b, b.players.PLAYERS.TWO) : whoOf(b, who as Who), rows: Row[] = [];
    let last = 0;
    try { fight(b, f.setup, "TWO", { play: (k, s, d) => {
      if (Date.now() > until) throw OVER;
      const own = base(k, s, d);
      if (s.turn === last) return own;
      last = s.turn;
      const g = new b.engine.Fight(k, s), hand = s.arms.some((a: any) => flings(g, a));
      const r = hand ? ownAnd(b, k, s, own, b.players.roller(s.turn), n, base) : { lines: 0, played: false, own: 0, best: 0, ownTurns: 0, bestTurns: 0, sure: false, moved: false, line: [], saved: null };
      rows.push({ seed: f.seed, nth: f.nth, act: f.act, tier: f.tier, turn: s.turn, hand, ...r });
      return own;
    } }); } catch (x) { if (x !== OVER) throw x; }
    appendFileSync(file, rows.map((r) => `${JSON.stringify(r)}\n`).join(""));
  }
}
