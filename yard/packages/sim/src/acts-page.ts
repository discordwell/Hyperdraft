// The four answers about the acts of one build, as tables: what `bin/acts.ts` writes beside its rows.

import type { Told } from "./acts-gain.ts";
import type { ActsRow, Always, Num, Stratum, ThingSum } from "./acts-read.ts";
import { gap, oneWay, strata, things } from "./acts-read.ts";
import { wilson } from "../../../harness/jobs/common.ts";

type Named = { readonly key: string; readonly name: string; readonly kind: string; readonly cost?: number | string | null; readonly act: number };
export type Pages = {
  readonly title: string;
  readonly commit: string;
  readonly best: readonly ActsRow[];
  readonly simple: readonly ActsRow[];
  readonly names: ReadonlyMap<string, Named>;
  readonly gains: readonly Told[];
  /** What the whole of it took. */
  readonly seconds: number;
};

const f1 = (n: number): string => (Number.isNaN(n) ? "-" : (Math.abs(n) < 0.005 ? 0 : n).toFixed(Math.abs(n) < 10 ? 2 : 1));
const pct = (n: number): string => (Number.isNaN(n) ? "-" : `${Math.round(100 * n)}%`);
const half = (n: Num): string => (Number.isNaN(n.give) ? f1(n.mean) : `${f1(n.mean)} ±${f1(n.give)}`);
const table = (head: readonly string[], rows: readonly (readonly string[])[]): string[] => [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`)];

function won(rows: readonly ActsRow[]): string {
  const n = rows.filter((r) => r.result === "won").length;
  if (rows.length === 0) return "no runs";
  const [from, to] = wilson(n, rows.length);
  return `${n} of ${rows.length} runs won (${Math.round(from)}-${Math.round(to)}%), ${rows[0]!.player}`;
}

/** Whether the two were set before the same starts: a reader takes two columns side by side for pairs. */
function startsSaid(best: readonly ActsRow[], simple: readonly ActsRow[]): string {
  const of = (rows: readonly ActsRow[]): Set<string> => new Set(rows.map((r) => `${r.seed} ${r.difficulty}`));
  const [b, s] = [of(best), of(simple)];
  const both = [...b].filter((x) => s.has(x)).length;
  return both === 0 ? "They have no start in common: only their averages can be compared." : `Starts: ${b.size} and ${s.size}, ${both} of them the same.`;
}

const TOP = 20;

export function page(p: Pages): string {
  const name = (key: string): string => p.names.get(key)?.name ?? key;
  const [best, simple] = [strata(p.best), strata(p.simple)];
  const kinds = [...new Map([...best, ...simple].map((s) => [`${s.act}${s.tier}`, s])).values()].sort((x, y) => x.act - y.act || "neb".indexOf(x.tier[0]!) - "neb".indexOf(y.tier[0]!));
  const of = (xs: readonly Stratum[], k: Stratum): Stratum | undefined => xs.find((s) => s.act === k.act && s.tier === k.tier);
  const two = (k: Stratum, f: (s: Stratum) => string): string => [best, simple].map((xs) => of(xs, k)).map((s) => (s === undefined ? "-" : f(s))).join(" / ");
  const g = gap(best, simple);
  const by = things(p.best);
  const held = new Map(by.map((t) => [t.key, t]));
  const lines = [
    `# ${p.title}, ${p.commit.slice(0, 9)}`,
    "",
    `The strongest: ${won(p.best)}. The simple one: ${won(p.simple)}. ${startsSaid(p.best, p.simple)}${p.seconds > 0 ? ` All of it took ${p.seconds} seconds.` : ""}`,
    "",
    "## 1. Turn by turn: the strongest / the simple one",
    "",
    ...table(["act, kind", "fights", "acts a turn", "of itself", "come back", "still open", "turns a fight", "acts a fight", "foes' acts a fight", "of those meant, denied", "by death, held, empty", "health a fight"],
      kinds.map((k) => [`${k.act} ${k.tier}`, two(k, (s) => String(s.fights)), two(k, (s) => f1(s.aTurn)), two(k, (s) => f1(s.self)), two(k, (s) => f1(s.back)), two(k, (s) => f1(s.idle)), two(k, (s) => half(s.turns)), two(k, (s) => f1(s.acts.mean)), two(k, (s) => half(s.foes)), two(k, (s) => pct(s.denied)), two(k, (s) => `${pct(s.how.dead)} ${pct(s.how.held)} ${pct(s.how.other)}`), two(k, (s) => half(s.lost))])),
    "",
    ...(g === null ? [] : [`Over the same mix of fights (${g.fights}) the strongest loses ${f1(g.lost[0])} health a fight and the simple one ${f1(g.lost[1])}; the foes act ${f1(g.foes[0])} and ${f1(g.foes[1])} times, in ${f1(g.turns[0])} and ${f1(g.turns[1])} turns, for ${f1(g.acts[0])} and ${f1(g.acts[1])} acts.${g.byMoves === null ? "" : ` Fewer acts of the foes are ${pct(g.byMoves)} of the gap in health, and what each act costs the rest.`}`, ""]),
    "## 2. Each thing",
    "",
    ...thingsTable(p, held, name),
    "",
    "## 3. Does the strongest player see it",
    "",
    ...table(["thing", "shown", "taken", "turns in hand", "could be played", "was"],
      best3(p, by).map((key) => {
        const t = held.get(key);
        return t === undefined ? [name(key), "0", "", "", "", ""] : [name(key), String(t.shown), t.shown === 0 ? "-" : `${t.taken} (${pct(t.taken / t.shown)})`, String(t.inHand), String(t.could), t.could === 0 ? "-" : `${t.did} (${pct(t.did / t.could)})`];
      })),
    "",
    "## 4. What always goes one way (open 30 times or more, one way in more than 95 of 100)",
    "",
    ...onlyWays(p.best, name),
    "",
  ];
  return lines.join("\n");
}

const best3 = (p: Pages, by: readonly ThingSum[]): string[] => {
  const single = p.gains.filter((t) => !t.thing.key.includes(" + ")).map((t) => t.thing.key);
  return (single.length > 0 ? single : by.map((t) => t.key).filter((k) => p.names.has(k) || p.names.size === 0)).slice(0, TOP);
};

function thingsTable(p: Pages, held: ReadonlyMap<string, ThingSum>, name: (key: string) => string): string[] {
  const events = (key: string): string[] => {
    const t = held.get(key);
    if (t === undefined) return ["-", "-", "-", "-", "-", "-"];
    return [String(t.fights), f1(t.energy + t.cards), f1(t.self), f1(t.back), f1(t.dead + t.held + t.other), t.runs === 0 ? "-" : `${t.won} of ${t.runs}`];
  };
  const head = ["thing", "cost", "fights held", "gives", "saves", "returns", "denies", "runs won with it"];
  if (p.gains.length === 0)
    return table(head, [...held.values()].filter((t) => t.fights >= 10).sort((x, y) => y.all - x.all).slice(0, 2 * TOP).map((t) => [name(t.key), String(p.names.get(t.key)?.cost ?? ""), ...events(t.key)]));
  const taken = (t: Told): string[] => [`${half(t.gain.turns)} of ${f1(t.gain.plain.turns)}`, `${half(t.gain.foes)} of ${f1(t.gain.plain.foes)}`, half(t.gain.lost), `${t.gain.died[0]}/${t.gain.died[1]} of ${t.gain.fights}`];
  const [one, pairs] = [p.gains.filter((t) => !t.thing.key.includes(" + ")), p.gains.filter((t) => t.thing.key.includes(" + "))];
  const middle = Math.floor(one.length / 2);
  return [
    "By the rules' events a fight it was held in; by taking it away: turns, foes' acts and health saved a fight, and fights lost with it / with a blank.", "",
    ...table([...head, "turns fewer", "foes' acts fewer", "health", "lost"], [...one.slice(0, TOP), ...one.slice(middle, middle + 5)].map((t) => [t.thing.name, String(t.thing.cost ?? ""), ...events(t.thing.key), ...taken(t)])),
    "",
    ...table(["two together", "turns fewer", "foes' acts fewer", "health", "lost"], pairs.slice(0, 10).map((t) => [t.thing.name, ...taken(t)])),
  ];
}

function onlyWays(rows: readonly ActsRow[], name: (key: string) => string): string[] {
  const { between, within } = oneWay(rows);
  const say = (what: string): string => what.replace(/(card|relic):[\w-]+/g, (k) => name(k));
  const row = (a: Always): string[] => [a.at === "turn" ? "in a turn" : a.at, say(/^[\w-]+$/.test(a.what) && a.at === "turn" ? `card:${a.what}` : a.what), String(a.open), String(a.took), `${pct(a.share)} (${pct(a.from)}-${pct(a.to)})`];
  return table(["where", "what", "open", "taken", "share"], [...between, ...within].map(row));
}
