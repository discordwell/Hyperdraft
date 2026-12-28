// How often a card's number is not what a foe takes, where two or more stand. A game on core is played at random; wherever
// that is so, every card of the hand that hits is played on each foe on a copy, and its number is held against what the
// first hit on each of them takes. A new player reads the number and picks the foe by it (ADDENDUM-795, 27 December 2026).
//
//   node loops/says-deals.ts --game <id> [--seconds 25]

import { pathToFileURL } from "node:url";
import { join } from "node:path";
import type { Game, GameState } from "../packages/core/src/index.ts";
import { newRun, observe, seed, step } from "../packages/core/src/index.ts";
import { gameArg, readManifest } from "../packages/core/node/manifest.ts";

const argv = process.argv.slice(2), at = argv.indexOf("--seconds"), m = readManifest(gameArg(argv));
const until = Date.now() + Number(at < 0 ? 25 : argv[at + 1]) * 1000;
if (m.pack === undefined) throw new Error(`${m.id} has rules of its own: this plays games on core`);
const game = ((await import(pathToFileURL(join(m.root, m.pack.module)).href)) as Record<string, Game>)[m.pack.export]!;

let r = 7;
const rand = (n: number): number => ((r = (r * 1103515245 + 12345) % 2147483648), Math.floor((r / 2147483648) * n));

/** What stands on a card before its hit: one number, "8 to 12", "4 or 7", "5, 6 and 9". */
const NUMBERS = /(\d+(?:(?:, and |, | and | or | to )\d+)*)(?: (?:more )?damage\b|\s*×)/;
type Hit = { readonly e?: string; readonly children?: readonly Hit[]; readonly attack?: boolean; readonly amount: number; readonly target?: { readonly uid?: number; readonly enemy?: number } | number };
const hitsIn = (all: readonly Hit[]): readonly Hit[] => all.flatMap((b) => (b.children !== undefined ? hitsIn(b.children) : b.e === "hit" && b.attack === true ? [b] : []));
const whom = (h: Hit): number | undefined => (typeof h.target === "object" ? (h.target.uid ?? h.target.enemy) : h.target);

/** What each foe takes from this card, by the first hit on it. */
function takes(s: GameState, plays: ReturnType<typeof observe>["legal"]): ReadonlyMap<number, number> {
  const out = new Map<number, number>();
  for (const { action } of plays) {
    const then = step(game, s, action), first = new Map<number, number>();
    if (!then.ok) continue;
    for (const h of hitsIn(then.events as unknown as readonly Hit[])) {
      const on = whom(h);
      if (on !== undefined && !first.has(on)) first.set(on, h.amount);
    }
    const aimed = action.t === "play" ? (action.target as number | null) : null;
    for (const [on, n] of first) if (aimed === null || aimed === on) out.set(on, n);
  }
  return out;
}

const seen = { moments: 0, one: 0, wrong: 0, several: 0, off: 0 };
const kinds = new Map<string, { n: number; readonly text: string; readonly takes: string }>();
let runs = 0;
while (Date.now() < until) {
  let s = newRun(game, { seed: seed(1000 + ++runs), difficulty: runs % 2 === 0 ? "hard" : "regular" });
  for (let n = 0; n < 900 && Date.now() < until; n++) {
    const { legal, screen } = observe(game, s);
    if (legal.length === 0) break;
    if (screen.view === "encounter" && screen.enemies.length >= 2 && screen.pending === null) {
      seen.moments++;
      for (const c of screen.hand) {
        const each = [...takes(s, legal.filter((l) => l.action.t === "play" && l.action.card === c.uid)).values()], said = NUMBERS.exec(c.text)?.[1]?.match(/\d+/g)?.map(Number);
        if (each.length < 2 || said === undefined) continue;
        const one = said.length === 1, right = one ? each.every((a) => a === said[0]) : Math.min(...said) === Math.min(...each) && Math.max(...said) === Math.max(...each);
        seen[one ? "one" : "several"]++;
        if (right) continue;
        seen[one ? "wrong" : "off"]++;
        const had = kinds.get(c.name);
        if (had === undefined) kinds.set(c.name, { n: 1, text: c.text.replaceAll("\n", " ").slice(0, 150), takes: each.join(" / ") });
        else had.n++;
      }
    }
    const plays = legal.filter((l) => l.action.t === "play"), end = legal.find((l) => l.action.t === "endTurn");
    const pick = plays.length > 0 && (end === undefined || rand(10) < 8) ? plays[rand(plays.length)]! : end !== undefined && rand(3) > 0 ? end : legal[rand(legal.length)]!;
    const then = step(game, s, pick.action);
    if (!then.ok) break;
    s = then.state;
  }
}
const share = (n: number, of: number): string => `${n} of ${of} (${((100 * n) / Math.max(1, of)).toFixed(1)} in 100)`;
console.log(`${m.title}: ${runs} runs, ${seen.moments} moments with two foes or more`);
console.log(`one number, and a foe takes another: ${share(seen.wrong, seen.one)}; several, and they are not the least and the most: ${share(seen.off, seen.several)}`);
for (const [name, k] of [...kinds].sort((a, b) => b[1].n - a[1].n).slice(0, 7)) console.log(`  ${k.n} × ${name}: "${k.text}" | takes ${k.takes}`);
