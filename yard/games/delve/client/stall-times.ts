// When things change hands at the stall by the road, for the picture (stall-moves.tsx, gave.tsx) and the sound (beats.tsx)
// alike, so that each is heard as it is seen to land (2026-12-23, as asked: "by mouse, picture and sound together"). ms at
// Normal, from the step.

import type { GameEvent } from "../../../packages/core/src/index.ts";
import type { Beat, MotionLevel } from "../../../packages/shell/src/game.ts";
import type { DelveSound } from "../audio/cues.ts";
import type { EventPage } from "./event.ts";
import type { DelveObs } from "./shape.tsx";

/** A card given for a ware: to the honesty box's slot, and down through it. */
export const GIVEN = { goes: 210, sinks: 90 } as const;
/** The ware it pays for: it leaves its shelf as the box has what pays for it, and lands in the pack. */
export const WARE = { waits: 170, goes: 320 } as const;

/** What any other page gives (gave.tsx): how long it takes to where it is kept, how long it stands first where it can be read, and how long its place there answers it. */
export const FLY = { ms: 620, read: 500, dug: 1100, lands: 260 } as const;

/** A card the crusher takes: into its mouth, and down between its stones in two turns; its scraps fall meanwhile. */
export const CRUSHED = { goes: 200, turns: 2, turn: 150 } as const;
/** Gold: so many coins at most, one after another from her purse to the slot. */
export const COINS = { goes: 230, sinks: 50, apart: 40, each: 25, least: 2, most: 5 } as const;

/** Whether the step from one page to the next paid for what it took, at a place where one pays: into the stonecutter's box, the tinker's bowl, or the forge's fire and its pot. */
export const paysAt = (before: EventPage | undefined, after: EventPage | undefined): boolean => (before?.id === "bench" || before?.id === "tinker" || before?.id === "melt" || before?.id === "cups") && before.chose === null && after != null && after.chose !== null;
/** How much gold such a step paid, whatever it won. */
export const goldPaid = (before: EventPage | undefined, after: EventPage | undefined): number => (after?.chose == null ? 0 : (before?.choices[after.chose]?.pays ?? []).reduce((n, x) => (x.k === "gold" ? n + Math.abs(x.n) : n), 0));

/** How many coins `gold` is seen as. */
export const coinsFor = (gold: number): number => (gold <= 0 ? 0 : Math.min(COINS.most, Math.max(COINS.least, Math.ceil(gold / COINS.each))));
/** How long after the step the last of them is in: as long as her purse's gold runs down. */
export const coinsIn = (gold: number): number => COINS.goes + (coinsFor(gold) - 1) * COINS.apart;
/** Each coin rings at its own pitch. */
const PITCH = [1, 1.12, 0.94, 1.19, 1.06] as const;

/** What she pays is heard to leave her as she lets go of it, under what then takes it: the stall answered a press with nothing for a quarter of a second (played by mouse, 2026-12-24). */
const LEAVES = { card: { beat: "sound", sound: "card.take", gain: -4, rate: 1.1 }, gold: { beat: "sound", sound: "gold.lands", gain: -6, rate: 0.9 } } as const satisfies Readonly<Record<string, Beat>>;

/** So much gold leaves her purse, and each coin rings as it lands. */
export const coinsHeard = (gold: number): readonly Beat[] => [LEAVES.gold, ...Array.from({ length: coinsFor(gold) }, (_, i): Beat => ({ beat: "sound", sound: "stall.coin", rate: PITCH[i]!, after: COINS.goes + i * COINS.apart }))];

type Handed = Extract<GameEvent, { readonly e: "cardGained" | "cardRemoved" | "relic" | "gold" }>;

/** What is heard as a card, a keepsake or gold changes hands: at the stall as it lands, where the page moves; anywhere else at once. */
export function handedBeats(e: Handed, at: { readonly obs: DelveObs | null; readonly before?: DelveObs | null; readonly level?: MotionLevel }): readonly Beat[] {
  const heard = (sound: DelveSound, after: number): readonly Beat[] => [{ beat: "sound", sound, ...(after === 0 ? {} : { after }) }];
  const [was, is] = [at.before?.inner.screen, at.obs?.inner.screen];
  // At an event's place what is paid goes the same way (places.tsx).
  const stall = was?.view === "fence" && is?.view === "fence" ? { crushed: is.removalUsed && !was.removalUsed, burnt: false } : paysAt(at.before?.event, at.obs?.event) ? { crushed: false, burnt: at.before?.event?.id === "melt" } : null;
  const waits = (ms: number): number => (stall === null || at.level === "off" ? 0 : ms);
  switch (e.e) {
    case "cardGained":
      return heard("card.gain", waits(WARE.waits + WARE.goes));
    case "relic":
      return heard("keepsake.take", waits(WARE.waits + WARE.goes));
    case "gold": {
      if (stall === null || e.delta >= 0) return heard("ore.pay", 0);
      if (at.level === "off") return heard("stall.coin", 0);
      // At the tinker's rug they are in his bowl before the cups go round (place-times.ts).
      return at.before?.event?.id === "cups" ? [] : coinsHeard(-e.delta);
    }
    case "cardRemoved":
      if (stall === null) return heard("card.remove", 0);
      return [...(at.level === "off" ? [] : [LEAVES.card]), ...(stall.crushed ? [...heard("stall.mill", waits(CRUSHED.goes)), ...heard("card.remove", waits(CRUSHED.goes + CRUSHED.turn / 2))] : heard(stall.burnt ? "night.burn" : "stall.slot", waits(GIVEN.goes)))];
  }
}
