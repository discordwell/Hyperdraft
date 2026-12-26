// The acts of which `try` says that nothing would change, and which change something that the interface itself shows
// afterwards, for `told.ts`. Whoever judges a card by `try` puts such a one down as worth nothing.
// Regression (2026-12-25): careful runs of Santa Claude tried cards that send somebody away or set an alarm, and were told so.

import type { Game, GameState, LegalAction } from "../packages/core/src/index.ts";
import { observe } from "../packages/core/src/index.ts";
import { actionNames } from "../packages/protocol/src/index.ts";
import { masked } from "./told-match.ts";
import type { Interface } from "./told-text.ts";

/** What is so now, without what every act does: the hand has a card less, a pile one more, and its cost is paid. */
function linesNow(text: string): readonly string[] {
  let hand = false;
  return text.split("\nActions:")[0]!.split("\n").filter((l) => {
    if (/^\S/.test(l)) hand = l.startsWith("Hand:");
    return !hand && !/^(?:== |You: |Draw pile|Your hand holds )|^\S[^:]* carried to next turn|^\s*$/.test(l);
  });
}

/** A line's parts: what stands in brackets stays with what it explains. "If you end the turn and neither ..." is told only while there is such an end. */
const partsOf = (line: string): readonly string[] => line.trim().replace(/ if you end the turn\b.*$/, "").split(/;\s|[,.]\s(?![^()]*\))/);
/** What the parts are of: a foe, a word at the margin. */
const headOf = (line: string): string => /^\s*([^:(]{1,40}):/.exec(line)?.[1] ?? "";

/** What of the screen is another after an act, each as it was and as it is. `paid`: the energy before it and after it. */
export function changesOf(before: string, after: string, paid: readonly [number, number]): readonly string[] {
  const was = linesNow(before), had = new Set(was);
  return linesNow(after).filter((l) => !had.has(l)).flatMap((line) => {
    const head = headOf(line), old = was.filter((l) => headOf(l) === head).flatMap(partsOf);
    const news = partsOf(line).filter((p) => !old.includes(p)).flatMap((p): string[] => {
      const from = old.find((q) => masked(q) === masked(p));
      if (from === undefined) return [`"${p}"`];
      const [a, b] = [from, p].map((x) => x.match(/\d+/g) ?? []), moved = b!.flatMap((n, k) => (n === a![k] ? [] : [[Number(a![k]), Number(n)]]));
      return moved.every(([x, y]) => x === paid[0] && y === paid[1]) ? [] : [`"${from}" is then "${p}"`];
    });
    return news.length === 0 ? [] : [`${head === "" || news[0]!.startsWith(`"${head}`) ? "" : `${head}: `}${news.join(", ")}`];
  });
}

export type Silent = { readonly act: string; readonly state: number; readonly changes: readonly string[] };
/** How often an act of one name is tried, over all states: a card may do nothing here and something there. */
const TIMES = 3;

/** Each act of a fight, tried in the first states that have it. `after`: the state it leads to. */
export async function silentActs(o: { readonly text: Interface; readonly game: Game; readonly states: readonly (GameState | null)[]; readonly name: (i: number) => string; readonly shown: readonly string[]; readonly after: (i: number, act: LegalAction) => GameState | null }): Promise<readonly Silent[]> {
  const met = new Map<string, number>();
  const acts = o.states.flatMap((s, i) => {
    if (s === null || s.screen.screen !== "encounter") return [];
    return actionNames(observe(o.game, s)).filter((n) => {
      const it = n.name.replace(/#?\d+/g, "").trim(), times = met.get(it) ?? 0;
      if (n.legal.action.t === "endTurn" || times >= TIMES) return false;
      met.set(it, times + 1);
      return true;
    }).map((n) => ({ i, n }));
  });
  const out: Silent[] = [];
  const one = async ({ i, n }: (typeof acts)[number], k: number): Promise<void> => {
    if (!/nothing (?:else )?would change/i.test((await o.text.tried(o.name(i), o.states[i]!, n.legal.key)) ?? "")) return;
    const next = o.after(i, n.legal);
    if (next === null || next.screen.screen !== "encounter") return;
    const energy = (s: GameState): number => (s.screen.screen === "encounter" ? s.screen.enc.player.energy : 0);
    const changes = changesOf(o.shown[i]!, await o.text.show(`${o.name(i)}f${k.toString(16)}`, next), [energy(o.states[i]!), energy(next)]);
    if (changes.length > 0) out.push({ act: n.name, state: i, changes });
  };
  for (let k = 0; k < acts.length; k += 4) await Promise.all(acts.slice(k, k + 4).map((a, j) => one(a, k + j)));
  return out.sort((a, b) => a.state - b.state || a.act.localeCompare(b.act));
}
