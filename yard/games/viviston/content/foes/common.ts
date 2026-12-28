// What several foes do in the same way.

import type { Act, C, Hand, SeenFoe, SeenThing } from "../../fight/types.ts";
import { PER, WHOLE } from "../../rules/siege.ts";

export type Roll = (n: number) => number;
/** One swing along her side: bays next to each other, and in each a blow that one container stops (asked for so, 2026-12-23). */
export const row = (roll: Roll, bays: number, n: number): Act[] => { const from = roll(6 - bays); return Array.from({ length: bays }, (_, i): Act => ({ t: "shot", rib: from + i, n })); };
/** Several blows, each at a bay of its own. `t`: they fly as missiles, and are there a turn later (asked for so, 2026-12-23). */
export function strewn(roll: Roll, bays: number, n: number, t: "shot" | "lob" = "shot"): Act[] {
  const left = [0, 1, 2, 3, 4];
  return Array.from({ length: bays }, (): Act => ({ t, rib: left.splice(roll(left.length), 1)[0] ?? 0, n }));
}

/**
 * How a ship strikes on Hard that is at its most dangerous as it comes: a swing at so many bays that lands caught or not, and after that one blow a turn that a grip stops.
 * Whoever breaks a ship a turn never saw its second blow, and held the first: now the first one asks for a container or a caught ship before the bay, and holding is worth
 * as much as ever from then on. The blows are small and blunt, whatever it strikes with on Regular (asked for so, 2026-12-25).
 */
export const asItComes = (f: SeenFoe, turn: number, roll: Roll, n: { readonly bays: number; readonly hit: number }): Act[] =>
  (turn === (f.since ?? 1) ? row(roll, n.bays, n.hit).map((a): Act => ({ ...a, always: true })) : row(roll, 1, n.hit)).map((a) => ({ ...a, blunt: true }));
/** On Hard in the last act: on as many bays as on Regular in every turn, a tenth harder (`evened`), and as it comes caught or not. The last fight of a run, and one that began before 28 December 2026, has it as `asItComes`. */
export const everyTurn = (c: Pick<C, "s">, f: SeenFoe, turn: number, roll: Roll, n: { readonly bays: number; readonly hit: number; readonly wide: number; readonly each: number }): Act[] =>
  (c.s.even === undefined || c.s.rank === "boss" ? asItComes(f, turn, roll, n) : row(roll, n.wide, n.each).map((a): Act => ({ ...a, blunt: true, even: 1, ...(turn === (f.since ?? 1) ? { always: true } : {}) })));
/** Wording asked for so, 2026-12-25. */
export const AS_IT_COMES = "As it comes it strikes {bays:word} bays side by side, caught or not. After that it strikes one.";
/** For a ship with `pieces`. "It breaks in five pieces" was read as something that falls off it (found 2026-12-25). */
/** What the city does in the battle, said on each of the three flagships: one can win by the lights and has to know it (these words asked for so, 2026-12-27). */
export const strikes = (whom: string, of: string, breaks: string): string => `For every {ten} lights the city strikes ${whom} once: a quarter of ${of} hull. Break ${breaks} or light all {forty}, and you have won.`;
/** The numbers in it. */
export const MARKS = { ten: PER, forty: WHOLE } as const;
export type Marks = { readonly [K in keyof typeof MARKS]: number };
export const IN_PIECES = "Its hull is {pieces:word} pieces, and a turn breaks one at most.";

/** An act that goes on though the ship is caught where `goes` is 1: on Hard (asked for so, 2026-12-24). */
export const goesOn = (n: { readonly goes: number }, a: Act): Act => (n.goes === 1 ? { ...a, always: true } : a);

/** The moment it is caught, what it took is adrift again, and a free hand can have it back in the same turn. */
export const dropsWhenCaught = (c: C, f: SeenFoe): void => { if (f.has.length > 0 && c.caught(f)) c.drops(f); };

/** What it takes if there is something to take, and otherwise the shot it had planned. Told again after every act of hers. */
export function takesOrFires(c: C, f: SeenFoe, prey: SeenThing | undefined): void {
  dropsWhenCaught(c, f);
  const a = f.acts[0];
  if (a?.t !== "shot" && a?.t !== "seize") return;
  if (prey && a.id !== prey.id) {
    if (a.t === "shot") c.memo(f, "blows", JSON.stringify(f.acts));
    c.setActs(f, [{ t: "seize", id: prey.id }]);
  } else if (!prey && a.t === "seize") c.setActs(f, f.memo["blows"] === undefined ? [{ t: "shot", rib: Number(f.memo["rib"]), n: Number(f.memo["n"]) }] : (JSON.parse(String(f.memo["blows"])) as Act[]));
}

/**
 * What no hand takes, no container stops and catching doesn't end: such a ship is to be broken, not held. A little of it on nearly every ship, as the price
 * of fights that a perfect turn makes free, asked nothing of whoever plays. So it is the whole nature of two (Leech, Eider), large enough to change
 * what one does (asked for so, 2026-12-23), and what hangs on the Haul's hooks has it, each a little, until it is taken (2026-12-24).
 */
export const graze = (n: number): Act => ({ t: "graze", n, always: true });
export const GRAZES = { graze: { text: "Burns you for {n}.", run: (c: C, _f: SeenFoe, _n: never, act: Act): void => c.lose(act.n ?? 0) } } as const;

/** It names the hands it is after, one with each of its acts `t`: the first of these. `always`: caught or not. */
export function names(c: C, f: SeenFoe, t: string, hands: readonly Hand[], always?: true): void {
  const was = f.acts.filter((a) => a.t === t);
  if (was.every((a, i) => a.id === hands[i]?.id && a.always === always)) return;
  let i = 0;
  c.setActs(f, f.acts.map((a) => { if (a.t !== t) return a; const id = hands[i++]?.id; return { t, ...(id === undefined ? {} : { id }), ...(always && { always }) }; }));
}
