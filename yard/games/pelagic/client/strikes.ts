// Her strikes, one after another as the engine tells them (mechanics/fall/round.ts `strikes`): who goes, what it meets,
// and what lands there. The turn played for good (score.ts) and its rehearsal in the water (board/rehearse.ts) read them
// from here alike, so what is promised softly comes in the same order.

import type { Told, Who } from "../mechanics/types.ts";
import { FALL_EV } from "../mechanics/types.ts";

/** One event of a strike: what a fish deals the kin that holds it, what comes back, or what reaches the hunter. `i`: its place where it was told. */
export type Blow = { readonly ev: "blow" | "hurt" | "strike"; readonly fish: number; readonly foe: number; readonly n: number; readonly i: number; /** Of a strike: it is what a blow carried past the kin. */ readonly past?: boolean };

/** One strike of hers. `kin`: what stops it, or null; `dealt` and `back`: what the two take of each other; `past`: what reaches the hunter. */
export type Clash = { readonly fish: number; readonly kin: number | null; readonly dealt: number; readonly back: number; readonly hunter: number | null; readonly past: number; readonly blows: readonly Blow[] };

const EVS = [FALL_EV.blow, FALL_EV.hurt, FALL_EV.strike] as const;
const isBlow = (ev: string): ev is Blow["ev"] => (EVS as readonly string[]).includes(ev);

/** The strikes in what was told, in their order. A strike is a blow, what comes back for it, and what goes on past to the hunter; or it reaches the hunter with nothing in its way. */
export function clashes(blows: readonly Blow[]): readonly Clash[] {
  const out: Blow[][] = [];
  for (const b of blows) {
    const last = out.at(-1);
    const place = (x: Blow): number => EVS.indexOf(x.ev);
    if (last !== undefined && last[0]!.fish === b.fish && place(last.at(-1)!) < place(b) && (b.ev === "strike" ? b.past === true : last.at(-1)!.foe === b.foe)) last.push(b);
    else out.push([b]);
  }
  return out.map((bs): Clash => {
    const of = (ev: Blow["ev"]): Blow | undefined => bs.find((b) => b.ev === ev);
    const [blow, hurt, strike] = [of("blow"), of("hurt"), of("strike")];
    return { fish: bs[0]!.fish, kin: blow?.foe ?? hurt?.foe ?? null, dealt: blow?.n ?? 0, back: hurt?.n ?? 0, hunter: strike?.foe ?? null, past: strike?.n ?? 0, blows: bs };
  });
}

/** An event told, as an event of a strike of hers; null for any other. What a kin does to her fish by itself is no strike of hers: it has no foe on its other side, or a cause that is no foe's. */
export function blowOf(t: { readonly ev: string; readonly n: number; readonly who?: Who | undefined; readonly foe?: Who | undefined; readonly cause?: Told["cause"] | undefined; readonly past?: true | undefined }, i: number): Blow | null {
  if (!isBlow(t.ev) || t.who === undefined || !("f" in t.who) || t.foe === undefined || !("e" in t.foe)) return null;
  if (t.ev === FALL_EV.hurt && t.cause?.by !== "foe") return null;
  return { ev: t.ev, fish: t.who.f, foe: Number(t.foe.e), n: t.n, i, ...(t.past === true ? { past: true } : {}) };
}

/** Her strikes in what END TURN will do, up to the hunt's turn. */
export const clashesTold = (told: readonly Told[], hunt: number | null): readonly Clash[] => clashes(told.slice(0, hunt ?? told.length).flatMap((t, i) => blowOf(t, i) ?? []));
