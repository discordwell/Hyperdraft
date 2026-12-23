// What a card of hers does to whoever it hurts, as it is seen and heard to get there. Few kinds, each of them well made and
// chosen here by what the card is: the drawing is board/skin-works.ts's, its motion board/works.ts's, and how hard it lands
// a strike's own (blow.ts), so a card's 4 is felt as a strike's 4 is.

import type { FigureId, SoundAsk } from "../../../packages/shell/src/game.ts";
import type { One } from "../audio/cues.ts";
import { force } from "./blow.ts";

/** Something small darts at it and hangs there by its teeth; one of her own arms; hot water, out of her own siphon or up from under it; the bed torn open; her ink; what lay in the fall, burning. */
export type Works = "bites" | "arm" | "jet" | "boils" | "quake" | "ink" | "vent";

/** By the card, or the card kept, that does it. A card not named here is one of her arms. */
const OF: Readonly<Record<string, Works>> = { nip: "bites", jet: "jet", scald_them: "boils", hot_plume: "boils", the_bloom: "boils", quake: "quake", black_water: "ink" };
export const worksOf = (card: string): Works => (Object.hasOwn(OF, card) ? OF[card]! : "arm");

/** From the card let go to the contact, in ms at Normal: it gathers, and goes. */
export const COMES: Readonly<Record<Works, number>> = { bites: 330, arm: 340, jet: 310, boils: 320, quake: 340, ink: 340, vent: 420 };
/** The part of that in which it gathers. */
export const GATHERS: Readonly<Record<Works, number>> = { bites: 0.42, arm: 0.42, jet: 0.4, boils: 0.25, quake: 0.3, ink: 0.4, vent: 0 };

/** What it says beside who does it: how, and to whom. */
export const doing = (how: Works, to: readonly FigureId[]): string => `${how}>${to.join("+")}`;
export const readDoing = (to: string | undefined): { readonly how: Works; readonly to: readonly FigureId[] } => {
  const [how = "arm", all = ""] = (to ?? "").split(">");
  return { how: how as Works, to: all === "" ? [] : all.split("+") };
};

/** What is heard of it on its way, and with the hit itself (audio/cues.ts) as it lands: the harder, the louder. */
const COMING: Readonly<Partial<Record<Works, One>>> = { bites: "works.dart", arm: "works.arm", jet: "works.jet", boils: "works.boil", quake: "works.quake", ink: "works.ink" };
const LANDING: Readonly<Partial<Record<Works, One>>> = { bites: "works.snap", arm: "works.slap", jet: "works.hiss", boils: "works.hiss", vent: "works.hiss" };
export function heardOf(how: Works, n: number, lands: boolean): SoundAsk | null {
  const sound = (lands ? LANDING : COMING)[how];
  return sound === undefined ? null : { sound, rate: 1, gain: Math.round((force(n) * 7 - 3) * 10) / 10 };
}
