// What she did by a step, as UNDO ("before you sent Bosun to strike", engine.tsx) and "Why did I lose?" (lookback/words.ts) both
// tell it, each by the names it has for who and what. A card played and an ink turn by themselves (the shell's session/did.ts).

import type { Did } from "../../../packages/shell/src/engine.ts";
import { didOf } from "../../../packages/shell/src/session/did.ts";
import { isRefused, parseAct } from "../mechanics/how.ts";
import { FALL } from "../mechanics/types.ts";
import type { OrderChoice } from "./shape.tsx";

/** Those of hers with no card, whose name on the page is what they are, and several of them. */
export const NO_NAME: ReadonlyMap<string, string> = new Map([["Fry", "fry"], ["Pup", "pups"], ["Ghost", "ghosts"], ["Kin", "kin"]]);
/** A follower's name as it stands in a sentence: "Whisk", "a ghost". */
export const inWords = (name: string): string => (NO_NAME.has(name) ? `a ${name.toLowerCase()}` : name);

const same = (what: string): Pick<Did, "did" | "done"> => ({ did: what, done: what });

/** What a follower was told, in one word for each order. `strike`: the one it guards against, "" for several that are not named; `at`: the part of the hunter's it strikes. */
export function orderDid(kind: OrderChoice["kind"], who: string, strike: string | null, at: string | null = null): Did {
  if (kind === "w") return { do: `let ${who} wait`, ...same(`let ${who} wait`), who };
  const guards = strike === "" ? "guard" : `guard against ${strike}`;
  const does = kind === "e" ? "eat" : kind === "s" ? `strike${at === null ? "" : ` at ${at}`}` : guards;
  const what = `${who} to ${does}${kind !== "g" && strike !== null ? ` and ${guards}` : ""}`;
  return kind === "e" ? { do: `tell ${what}`, ...same(`told ${what}`), who } : { do: `send ${what}`, ...same(`sent ${what}`), who };
}

export const lightDid = (strikes: string): Did => ({ do: `halve ${strikes}`, ...same(`halved ${strikes}`) });

/** An act of the pack's by its key and the name the page has for it, or null for any other key. */
export function actDid(key: string, name: string, whoIs: (follower: number) => string): Did | null {
  const act = key.startsWith(`mech:${FALL}:`) ? parseAct(key.slice(`mech:${FALL}:`.length)) : null;
  if (act === null || isRefused(act)) return null;
  if (act.act === "ink") return { ...didOf(name), not: "did not ink" };
  if (act.act === "stones") return didOf(name.replace(/^Stones: (.*)$/, "Choose $1 for your stones"));
  const who = whoIs(act.follower);
  if (act.act === "rise") return { do: `tell ${who} to rise`, ...same(`told ${who} to rise`), who };
  const acts = name.slice(name.indexOf(" acts") + " acts".length);
  return { do: `have ${who} act${acts}`, ...same(`had ${who} act${acts}`), who };
}
