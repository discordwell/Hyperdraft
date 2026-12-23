// What a card of hers does to whoever it hurts, as it is seen and heard to get there. Few kinds, each of them well made and
// chosen here by what the card is: the drawing is board/skin-works.ts's, its motion board/works.ts's, and how hard it lands
// a strike's own (blow.ts), so a card's 4 is felt as a strike's 4 is.

import type { FigureId, SoundAsk } from "../../../packages/shell/src/game.ts";
import type { One } from "../audio/cues.ts";
import { force } from "./blow.ts";

/**
 * Something small darts at it and hangs there by its teeth; one of her own arms; hot water, out of her own siphon or up from
 * under it; the bed torn open; her ink; one of her own fish, hurled. And what her arm does beside a strike of one of hers:
 * it knocks that one on its way, or has hold of whom it strikes. And food of the fall that is Vented: each goes up hot from
 * where it lies. `sends`: what a keepsake does to a foe, or one of hers to several, a small hard thing out of whoever does it. `stings`:
 * the threads that Sting goes by: they reach, cling, and are drawn in again. `gives`: what a keepsake does for one of hers,
 * or without hurting: a drop of light out of it, that goes into whoever it is for.
 */
export const WORKS = ["bites", "arm", "jet", "boils", "quake", "ink", "hurls", "knocks", "holds", "vents", "sends", "stings", "gives"] as const;
export type Works = (typeof WORKS)[number];

/** By the card, or the card kept, that does it. A card not named here is one of her arms. */
const OF: Readonly<Record<string, Works>> = { nip: "bites", jet: "jet", scald_them: "boils", hot_plume: "boils", the_bloom: "boils", quake: "quake", black_water: "ink", cannonball: "hurls" };
export const worksOf = (card: string): Works => (Object.hasOwn(OF, card) ? OF[card]! : "arm");

/** The cards that have one of hers strike, and what her arm does to the one or to the other. */
const BESIDE: Readonly<Record<string, "knocks" | "holds">> = { punch: "knocks", grab: "holds" };
export const besideOf = (card: string): "knocks" | "holds" | null => (Object.hasOwn(BESIDE, card) ? BESIDE[card]! : null);

/** From the card let go to the contact, in ms at Normal: it gathers, and goes. */
export const COMES: Readonly<Record<Works, number>> = { bites: 330, arm: 340, jet: 310, boils: 320, quake: 340, ink: 340, hurls: 430, knocks: 240, holds: 330, vents: 320, sends: 230, stings: 160, gives: 230 };
/** The part of that in which it gathers. */
export const GATHERS: Readonly<Record<Works, number>> = { bites: 0.42, arm: 0.42, jet: 0.4, boils: 0.25, quake: 0.3, ink: 0.4, hurls: 0.42, knocks: 0.35, holds: 0.36, vents: 0.36, sends: 0.22, stings: 0, gives: 0.16 };
/** From one Vent at the hunter to the next, in ms at Normal, where one thing burns food several times over: quicker and quicker, and however many they are in no more than this long. */
const VENTED = [270, 230, 200, 175] as const;
const VENTS = 1300;
export function ventsOf(n: number): readonly number[] {
  const gaps = Array.from({ length: Math.max(0, n - 1) }, (_, i) => VENTED[i] ?? 155);
  const k = Math.min(1, VENTS / gaps.reduce((sum, x) => sum + x, 1));
  return [COMES.vents, ...gaps.map((x) => x * k)];
}
/** Food that falls to be Vented is seen to fall this long first. */
export const FALLS_MS = 130;
/** How long what comes of it waits for it. One of hers sets out while her arm still goes for whom it strikes, and is there as she has hold. */
export const WAITS: Readonly<Record<Works, number>> = { ...COMES, holds: 110 };

/** The second thing sent and each after it, of the time of the first; how long one is felt at the most, in ms; and how long it is waited for in the hunt's own turn. */
export const SENT = { quicker: 0.7, felt: 140, meanwhile: 120 } as const;
/** Where a gift of a keepsake's goes that is for no figure: the food as it lies, the bed where one of hers will rise, and a card in her hand. */
export const GIVEN = { heap: "heap", bed: "bed", card: (uid: number): string => `card:${uid}` } as const;

/** What it says beside who does it: how, to whom, and the keepsake that does it. */
export const doing = (how: Works, to: readonly FigureId[], kept?: string): string => `${how}>${to.join("+")}${kept === undefined ? "" : `<${kept}`}`;
export const readDoing = (to: string | undefined): { readonly how: Works; readonly to: readonly FigureId[]; readonly kept: string | null } => {
  const [what = "", kept = null] = (to ?? "").split("<");
  const [how = "arm", all = ""] = what.split(">");
  return { how: how as Works, to: all === "" ? [] : all.split("+"), kept };
};

/** What is heard of it on its way, and with the hit itself (audio/cues.ts) as it lands: the harder, the louder. */
const COMING: Readonly<Partial<Record<Works, One>>> = { bites: "works.dart", arm: "works.arm", jet: "works.jet", boils: "works.boil", quake: "works.quake", ink: "works.ink", hurls: "works.arm", knocks: "works.arm", holds: "works.arm", sends: "works.dart" };
const LANDING: Readonly<Partial<Record<Works, One>>> = { bites: "works.snap", arm: "works.slap", jet: "works.hiss", boils: "works.hiss", hurls: "works.slap", knocks: "works.slap", holds: "works.slap", vents: "works.hiss", sends: "works.snap" };
export function heardOf(how: Works, n: number, lands: boolean): SoundAsk | null {
  const sound = (lands ? LANDING : COMING)[how];
  return sound === undefined ? null : { sound, rate: 1, gain: Math.round((force(n) * 7 - 3) * 10) / 10 };
}
