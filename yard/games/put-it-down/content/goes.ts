// Which of a run's keys and things have to do with each other: what the small number on whatever is offered counts (the shell's
// ui/WorksWith.tsx). The verbs know it (fight/cards.ts `makes` and `reads`, fight/door.ts `makes`), but they say more than the keys
// do: As We Were is better with a second throw, and its words never speak of one. The owner, 28 December (BRIEF 5.237): "I do like
// my "unstated combos" where you kind of have to figure it out." So what a verb makes or counts is told here only where the
// sentence of that verb names it; where it does not, the page says nothing, and nobody has to remember to leave it out. The Velvet
// Cushion names the middle seat, and is left out all the same: what goes with it is to be found out (content/artifacts.ts).

import type { Asked } from "../../../packages/shell/src/kept/look.ts";
import type { Use } from "../../../packages/run/src/index.ts";
import type { Count } from "../fight/beam.ts";
import { makes } from "../fight/door.ts";
import { ARTIFACTS } from "./artifacts.ts";
import { words } from "./words.ts";

/** `rolls`: a crate that can roll, where `crate` is a key with one in it; `noise`: a count of the music there was; `his`: what he can carry. */
type What = Count | "rolls" | "noise" | "seat" | "push" | "his";
type Any = Use & { readonly v: string; readonly per?: string; readonly e?: unknown };

/** By what word a sentence names what the verbs call so, and what it is here. */
const TOLD: Readonly<Record<string, readonly [said: RegExp, what: What]>> = { tip: [/throw/, "swing"], crate: [/crate/, "rolls"], rung: [/rung/, "rung"], music: [/music/i, "music"] };
const told = (kinds: readonly string[], text: string): What[] => kinds.flatMap((k) => (TOLD[k]?.[0].test(text) === true ? [TOLD[k][1]] : []));

/** What stands in the sentences besides, and the verbs do not say. */
const MAKES: Readonly<Record<string, (u: Any) => What | null>> = {
  sing: () => "seat", push: () => "push", racket: () => "noise", chorus: (u) => (u.per === "music" ? "noise" : null),
  carry: (u) => (u.e === 0 ? "his" : null), straps: () => "his", worn: () => "his", his: () => "his", tied: () => "his", calm: () => "his", brings: () => "rolls",
};
const COUNTS: ReadonlySet<string> = new Set<Count>(["swing", "crate", "music", "rung"]);
const READS: Readonly<Record<string, (u: Any, text: string) => readonly What[]>> = {
  chorus: (u) => (COUNTS.has(u.per ?? "") ? [u.per as Count] : []), hit: () => ["crate"], seat: () => ["seat"], inside: () => ["seat"], one: () => ["his"], heft: () => ["his"],
  // Where it takes a crate that stands there already, and brings none of its own.
  prop: (_, text) => (/crate that stands/.test(text) ? ["rolls"] : []),
  beats: () => ["noise"], spare: () => ["rung"], rides: () => ["rolls", "push"],
};

type Ways = { readonly makes: ReadonlySet<What>; readonly reads: ReadonlySet<What>; readonly names: boolean };
const known = new Map<string, Ways>();
function waysOf(x: Asked): Ways {
  const key = "card" in x ? `${x.card}+${x.tier}` : x.thing, had = known.get(key);
  if (had !== undefined) return had;
  const uses = ("card" in x ? words.face(x.card, x.tier).does : ((ARTIFACTS as Readonly<Record<string, { readonly always?: readonly Use[] }>>)[x.thing]?.always ?? [])) as readonly Any[];
  const each = uses.map((u) => ({ u, text: words.words([u]) }));
  const ways: Ways = {
    makes: new Set(["card" in x ? makes(x.card, x.tier) : [], ...each.map(({ u, text }) => [...told(words.makes([u]), text), ...((w) => (w == null ? [] : [w]))(MAKES[u.v]?.(u))])].flat()),
    reads: new Set(each.flatMap(({ u, text }) => [...told(words.reads([u]), text), ...(READS[u.v]?.(u, text) ?? [])])),
    // It counts the keys of the deck, or speaks of a kind of them: none of them is worth saying too.
    names: each.some(({ text }) => /in your deck|\bkeys? (?:that|break)\b/.test(text)),
  };
  known.set(key, ways);
  return ways;
}
const feeds = (a: Ways, b: Ways): boolean => [...a.makes].some((w) => b.reads.has(w));

export const together = (a: Asked, b: Asked): boolean => ((x, y) => feeds(x, y) || feeds(y, x))(waysOf(a), waysOf(b));
export const names = (a: Asked): boolean => waysOf(a).names;
