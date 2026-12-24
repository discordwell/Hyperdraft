// Which of her relics change what a card in her hand says now, and what it would say without them. A stranger with fourteen
// relics read "10 hits" on a card that hits five times, and "Gain 0 Shell" on another, and found the two relics by pointing
// at one after another (2026-12-24). The page asks behind the turn, one relic at a time, so that nobody waits for it.

import { useEffect, useState } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { Tried } from "./engine.tsx";

type Says = { readonly text: string; readonly cost: number | null };
/** The cards of her hand, by uid, as they would read if she had none of these relics (`Tried.bare`). */
export type Bare = (relics: readonly string[]) => ReadonlyMap<number, Says>;
export type Without = { /** The relics' names. */ readonly by: readonly string[]; readonly says: string };

const known = new WeakMap<object, ReadonlyMap<number, Without>>();
let asked: object | null = null;
const idle = (): Promise<void> => new Promise((done) => (typeof requestIdleCallback === "function" ? requestIdleCallback(() => done(), { timeout: 300 }) : setTimeout(done, 0)));
const differ = (a: Says, b: Says): boolean => a.text !== b.text || a.cost !== b.cost;

/** What they say without the relics that change them: of the cards that none changes, nothing. Null where the fight has gone on meanwhile. */
export async function withoutThem(o: Observation, rests: () => Promise<void> = idle): Promise<ReadonlyMap<number, Without> | null> {
  const has = known.get(o), bare = (o as Tried).bare;
  if (has !== undefined || bare === undefined) return has ?? new Map();
  asked = o;
  const now = bare([]), by = new Map<number, string[]>();
  for (const r of o.run.relics) {
    if (r.off === true) continue;
    await rests();
    if (asked !== o) return null;
    for (const [uid, says] of bare([r.relic])) if (differ(says, now.get(uid)!)) by.set(uid, [...(by.get(uid) ?? []), r.relic]);
  }
  const out = new Map<number, Without>();
  for (const [uid, relics] of by) {
    const is = now.get(uid)!, was = bare(relics).get(uid)!;
    const says = [was.text === is.text ? "" : was.text, was.cost === is.cost || was.cost === null ? "" : `Costs ${was.cost}.`].filter((x) => x !== "").join(" ");
    if (says !== "") out.set(uid, { by: relics.map((r) => game.content.relics[r as keyof typeof game.content.relics]?.name ?? r), says });
  }
  known.set(o, out);
  return out;
}

/** Of every card in her hand that a relic changes. It is asked for as soon as the page has come to rest, and known when she points at one. */
export function useWithout(o: Observation | null): ReadonlyMap<number, Without> {
  const [, came] = useState<object | null>(null);
  useEffect(() => {
    if (o === null || known.has(o)) return;
    let on = true;
    const t = setTimeout(() => void withoutThem(o).then((all) => { if (on && all !== null) came(all); }), 120);
    return () => { on = false; clearTimeout(t); };
  }, [o]);
  return (o === null ? undefined : known.get(o)) ?? NONE;
}
const NONE: ReadonlyMap<number, Without> = new Map();
export const saidOf = (w: Without): string => `Without ${w.by.map((name, i) => `${i === 0 ? "" : i === w.by.length - 1 ? " and " : ", "}${name}`).join("")}: ${w.says}`;
