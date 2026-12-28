// Whose ships the taken parts come from, and what every weapon of a people has in common: one word on the card, and one rule (decided 2026-12-26: a people's
// weapons are to be felt in the hand, and not only named). A part whose own rule would fight with that word has none, and says so here.

import { type Trait, trait } from "../../fight/types.ts";
import type { C, Hand } from "../../fight/types.ts";

export type Maker = "melk" | "bitaxi" | "court";
/** Nobody's here: her own, and what was Viviston's before somebody stole it (Rebel Radio, Ship Hook). */
export const MADE: Readonly<Record<Maker, readonly string[]>> = {
  melk: ["bagOfBolts", "bootScraper", "cargoVise", "coldHands", "dogLead", "fishSlice", "frontDoor", "goodBoots", "goodSilver", "halfABridge", "jackInTheBox", "keelhaul", "niceGun", "pileUp", "politeCough", "readingLamp", "somebodysAnchor", "stillTicking", "teaUrn", "wrongWayUp", "tugOfWar"],
  bitaxi: ["bigLoudOne", "churchOrgan", "hatStand", "inTow", "longNose", "looseOne", "paperweight", "sorryGun", "tinOpener"],
  court: ["bilgePump", "captainsChair", "convoyLine", "dinnerGong", "doorstop", "kettleLid", "letterbox", "oneWithButtons", "sundayBest", "trapeze"],
};
export const CITYS: readonly string[] = ["burningGlass", "coatHooks"];

/** Every turn it is there it has one grip less, and it takes no place from the hands that come: more hands for a while, and none that stays on a ship. */
export function comesBack(c: C, a: Hand, before?: (id: string) => void): void {
  // What the Absolute shuts in stays there, as it says: these hands lay free the next turn, and as many new ones beside them (found 2026-12-27).
  if (a.stuck !== null) return;
  const ships = c.held(a).filter((id) => c.foe(id) !== undefined);
  for (const id of ships) { before?.(id); if (c.held(a).includes(id)) c.letGo(a, "made", id); }
  // What it holds besides it keeps, and is a hand like any other then.
  if (a.on !== null) return;
  if (ships.length === 0) c.grip(a, -1);
  if (a.grip <= 0) return;
  staysOn(c, a);
}
/** It stays, and as many new hands come as if it had gone. */
function staysOn(c: C, a: Hand): void {
  if (a.memo["stays"] === 1) return;
  c.memo(a, "stays", 1);
  c.more(c.placesOf(a), a.id);
}

/** Whether another hand holds a ship with it, or the chain it is in does and all of it pulls there (Tug of War). */
const besides = (c: C, a: Hand): boolean => c.held(a).some((id) => c.foe(id) !== undefined && c.holders(id).length > 1) || (c.hand(a.on) !== undefined && c.s.foes.some((f) => c.grips(a, f.id)));
/** The hand it would send again, if it is put on this one. */
export const orders = (c: Pick<C, "hand" | "s">, a: Pick<Hand, "id">, id: string): Hand | undefined => { const b = c.hand(id); return b !== undefined && b.id !== a.id && b.acted && b.out <= 0 && b.stuck === null && b.memo["ordered"] !== c.s.turn ? b : undefined; };
export const TRAITS: Readonly<Record<Maker, Trait>> = {
  melk: trait({
    // It stays, and yet a new hand comes: what counts is how many hands act, not how strong one gets. As long as it kept its place, who had only iron won 26 of 100 whole runs on Hard, with only ceramic
    // 61, however fast the iron grew (counted 2026-12-26). On a ship only: on a container two of them stayed for nothing, for as many turns as one cared to wait.
    // When its ship broke it opened with all the others and was spent: so it was lost each time it succeeded. These words (asked for so by the lead, 2026-12-26).
    name: "Holds on", text: "While another hand holds the same ship, its grip doesn't fall, and a new hand comes in its place. When the ship breaks, it's back next turn.",
    on: { places: (c, a, _n, p) => (besides(c, a) ? 0 : p), tire: (c, a, _n, t) => (besides(c, a) ? 0 : t),
      broke: (c, a, _n, what) => { if (what.kind === "foe") c.memo(a, "fell", c.s.turn); },
      // One that has the wreck in it stays by itself.
      night: (c, a) => { if (a.memo["fell"] === c.s.turn && a.on === null && a.grip > 0) staysOn(c, a); } },
  }),
  bitaxi: trait({
    name: "Comes back", text: "As the turn ends it lets go of its ship. Next turn it is there again beside your new hands, 1 weaker.",
    // In Tow may have brought it back already.
    on: { night: (c, a) => { if (a.memo["stays"] !== 1) comesBack(c, a); } },
  }),
  court: trait({
    // Without the 3 an order was worth nothing: it only spends one hand's act on another (counted 2026-12-26). A fixed number, since two that gave each other their grip would double it.
    name: "Gives orders", text: "Put it on a hand that has acted: that hand gets 3 stronger and can act again, once a turn. Next turn a new hand comes in its place.",
    on: {
      places: (c, a, _n, p) => (c.hand(a.on) !== undefined ? 0 : p),
      canGrab: (c, a, _n, id) => (orders(c, a, id) === undefined ? undefined : true),
      grab: (c, a, _n, id) => { const b = orders(c, a, id); if (b === undefined) return; c.memo(b, "ordered", c.s.turn); c.grip(b, 3); c.again(b); },
    },
  }),
};
/** `paperweight` can't grab, and is itself what comes back. */
const WITHOUT: readonly string[] = ["paperweight"];
const BY: ReadonlyMap<string, Maker> = new Map((Object.keys(MADE) as Maker[]).flatMap((who) => MADE[who].map((id) => [id, who] as const)));
export const makerOf = (id: string): Maker | null => BY.get(id) ?? null;
/** The word its people give a part, and what it does; undefined: it has none. */
export const traitOf = (id: string): Trait | undefined => { const who = makerOf(id); return who === null || WITHOUT.includes(id) ? undefined : TRAITS[who]; };
