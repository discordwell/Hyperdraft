// The fourth answer's proof: whole runs from the same starts with one choice turned round, and nothing else.
//
//   node turned.ts YARD --who QUICK --taste looks --arms base,home-never,... --seeds 1001-1300 [--part 0/2] [--seconds 600] --out DIR
//   node turned.ts --read DIR[,DIR] WHO
//
// One row a run in DIR/turned-WHO.<part>.jsonl. The reading compares every arm with `base`, start by start.

import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { type Build, flag, load, pilotOf, type Taste, type Who } from "./build.ts";
import { columns, mean, pm, share, sign } from "./count.ts";

type Choose = (s: any) => string;
type Turned = { readonly said: string; readonly by: (b: Build, own: Choose) => Choose };
const open = (b: Build, s: any): string[] => b.content.run.legal(s).map((a: any) => a.key);
const at = (s: any): string => (s.asks[0] ? s.asks[0].ask : s.place.at);
/** Another key where this holds; else the player's own. */
const instead = (what: (b: Build, s: any, keys: string[], own: Choose) => string | null | undefined): Turned["by"] => (b, own) => (s) => {
  if (at(s) === "fight" || at(s) === "chart" && !open(b, s).includes("feed")) return own(s);
  return what(b, s, open(b, s), own) ?? own(s);
};
export const TURNED: Readonly<Record<string, Turned>> = {
  base: { said: "as the player chooses", by: (_b, own) => own },
  "home-never": { said: "in a port, nobody goes home", by: instead((_b, s, _k, own) => (at(s) === "port" && s.place.home ? own({ ...s, place: { ...s.place, home: false } }) : null)) },
  "home-palm": { said: "the first hand to go home is a Palm and not a Suture", by: instead((_b, s) => (at(s) === "home" ? ((c) => (c ? `home:${c.uid}` : null))(s.deck.find((c: any) => c.id === "palm" && c.way === null)) : null)) },
  "aboard-nobody": { said: "nobody who asks comes aboard", by: instead((_b, s, keys) => (at(s) === "aboard" && keys.includes("nobody") ? "nobody" : null)) },
  "quiet-further": { said: "in quiet water a hand grows further, whenever it can", by: instead((_b, s, keys) => (at(s) === "quiet" && keys.includes("further") && s.place.done === 0 ? "further" : null)) },
  "quiet-grow": { said: "in quiet water a new part is grown, whenever it can", by: instead((_b, s, keys) => (at(s) === "quiet" && keys.includes("grow") && s.place.done === 0 ? "grow" : null)) },
  "quiet-leave": { said: "in quiet water nothing is done", by: instead((_b, s, keys) => (at(s) === "quiet" && keys.includes("leave") ? "leave" : null)) },
  "signal-leave": { said: "every signal is let go by", by: instead((_b, s, keys) => (at(s) === "signal" && keys.includes("leave") ? "leave" : null)) },
  "graveyard-none": { said: "nothing is lifted in a wreck field", by: instead((_b, s) => (at(s) === "graveyard" ? "done" : null)) },
  "blood-buy": { said: "in a port blood is bought whenever a third is missing", by: instead((_b, s, keys) => { const i = at(s) === "port" && s.blood < (s.bloodMax * 2) / 3 ? s.place.deals.findIndex((d: any, k: number) => d.goods.kind === "blood" && keys.includes(`deal:${k}`)) : -1; return i >= 0 ? `deal:${i}` : null; }) },
  "feed-always": { said: "a container is eaten on the chart whenever it can be", by: instead((_b, s, keys) => (at(s) === "chart" && keys.includes("feed") ? "feed" : null)) },
  "quick-release": {
    said: "the first hand that grows further is the Sling, into Quick Release",
    by: instead((_b, s) => {
      if (at(s) !== "further") return null;
      const [ask] = s.asks, mine = s.deck.find((c: any) => c.id === "sling" && c.way === null);
      if (s.deck.some((c: any) => c.id === "sling" && c.way === "metal")) return null;
      if (ask.uid !== null) return s.deck.find((c: any) => c.uid === ask.uid)?.id === "sling" ? "way:metal" : null;
      return mine ? `pick:${mine.uid}` : null;
    }),
  },
};
export type Ran = { readonly arm: string; readonly seed: number; readonly won: boolean; readonly act: number; readonly fights: number; readonly blood: number; readonly turns: number; readonly quick: number };

if (process.argv.includes("--read")) {
  const [, , , dir = ".", who = "QUICK"] = process.argv;
  const rows = dir.split(",").flatMap((d) => readdirSync(d).filter((f) => f.startsWith(`turned-${who}.`)).flatMap((f) => readFileSync(`${d}/${f}`, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Ran)));
  // A run is the same however often it is played: two commands on one folder may have played it twice.
  const all = [...new Map(rows.map((r) => [`${r.arm} ${r.seed}`, r])).values()];
  const base = new Map(all.filter((r) => r.arm === "base").map((r) => [r.seed, r]));
  const lines = [...new Set(all.map((r) => r.arm))].filter((a) => a !== "base").map((arm) => {
    const pairs = all.filter((r) => r.arm === arm && base.has(r.seed)).map((r) => [base.get(r.seed) as Ran, r] as const), a = pairs.filter(([p, q]) => p.won && !q.won).length, b = pairs.filter(([p, q]) => !p.won && q.won).length;
    return [TURNED[arm]?.said ?? arm, share(pairs.filter(([p]) => p.won).length, pairs.length), share(pairs.filter(([, q]) => q.won).length, pairs.length), pm(pairs.map(([p, q]) => 100 * (Number(q.won) - Number(p.won))), 0), `${a} : ${b}, ${sign(a, b).toFixed(2)}`, pm(pairs.map(([p, q]) => q.fights - p.fights)), pm(pairs.map(([p, q]) => q.blood / Math.max(1, q.fights) - p.blood / Math.max(1, p.fights)), 2)];
  });
  console.log(columns([[`${who}, the other answer`, "won as it chooses", "won with the other", "runs in 100 more", "only as it chooses : only the other, chance", "fights won more", "blood a fight more"], ...lines]));
  void mean;
} else if (import.meta.main) {
  const b = await load(process.argv[2] as string), who = flag("who", "QUICK") as Who, taste = flag("taste", "looks") as Taste, dir = flag("out", "."), arms = flag("arms", Object.keys(TURNED).join(",")).split(",");
  const [a = 1001, z = 1100] = flag("seeds", "1001-1100").split("-").map(Number), [part = 0, of = 1] = flag("part", "0/1").split("/").map(Number), until = Date.now() + Number(flag("seconds", "600")) * 1000;
  mkdirSync(dir, { recursive: true });
  const file = `${dir}/turned-${who}.${part}.jsonl`, had = new Set((existsSync(file) ? readFileSync(file, "utf8").split("\n").filter(Boolean) : []).map((l) => { const r = JSON.parse(l) as Ran; return `${r.arm} ${r.seed}`; }));
  for (let seed = a + part; seed <= z; seed += of) for (const arm of arms) {
    if (had.has(`${arm} ${seed}`) || Date.now() > until) continue;
    const p = b.runs.play(seed, "hard", (TURNED[arm] as Turned).by(b, pilotOf(b, who, taste, seed))), won = p.fights.filter((f: any) => f.won);
    appendFileSync(file, `${JSON.stringify({ arm, seed, won: p.won, act: p.act, fights: won.length, blood: p.fights.reduce((n: number, f: any) => n + f.from - f.to, 0), turns: p.fights.reduce((n: number, f: any) => n + f.turns, 0), quick: p.end.deck.filter((c: any) => c.id === "sling" && c.way === "metal").length } satisfies Ran)}\n`);
  }
}
