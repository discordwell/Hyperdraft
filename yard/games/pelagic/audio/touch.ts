// What her own hand is heard by (packages/shell/src/game.ts `GameAudio.touch`, `page`, `over`, `model`): the pointer
// passing over a thing, a control pressed, a card or a fish taken up and put down, and the water that goes by as a page,
// a picture or a panel turns. cues.ts says how the hunt is heard; this says how the page is, and it lies under the hunt.
//
// One press makes one touch, and one turn of the page behind it where the page turns. What a play, an ink or an order does
// is told by its own cue or by what changes on the page, so the press that makes it is not heard beside it.

import type { PageKind, SoundAsk, Touch, Touched } from "../../../packages/shell/src/game.ts";
import type { Hand, LoomSound, Murmur, One, PelagicSound, Rung } from "./cues.ts";
import { rungOf } from "./cues.ts";

type Heard = Hand | LoomSound | Murmur | One | Extract<PelagicSound, `mana.${string}`>;
type Ask = SoundAsk & { readonly sound: Heard };
const ask = (sound: Heard, more: Omit<SoundAsk, "sound"> = {}): Ask => ({ sound, ...more });

/** What a page holds beside its kind: what is open over it and what of the turn is set. client/audio.ts reads it off the model. */
export type Held = {
  readonly drawer: string | null;
  /** The shop's list of the deck is open. */
  readonly list: boolean;
  /** The follower taken up by a click, waiting for its place. */
  readonly fish: number | null;
  /** How many cards are in Maren's arms. */
  readonly arms: number;
  /** The word the seahorse has stirred for. */
  readonly asks: string | null;
  /** The turn the orders are for, or null where none are given; and each follower's order. */
  readonly turn: number | null;
  readonly orders: ReadonlyMap<number, string>;
  /** The cards that stay at home. */
  readonly home: string;
  /** How many steps UNDO can take back. */
  readonly undo: number;
};

/** Cards whose press is heard by where they go: on the deck's page to the other row or nowhere, out of one of Maren's arms, and out of a look into her hand. */
const GOES: ReadonlySet<string | undefined> = new Set(["home", "down", "arms", "look"]);
/** The press of each control, by its key or its name: the first that fits. Null: what it does is heard, and it is not. */
const PRESSES: readonly (readonly [RegExp, Ask | null])[] = [
  [/^endTurn:/, ask("ui.end")],
  [/^(start|again)$/, ask("ui.start")],
  [/^undo$|^shelf:/, ask("ui.undo")],
  [/^(play|ink|ink-up|order):|^aim|^follower:/, null],
  [/^(rules|plan)$/, ask("ui.open")],
  [/^(back|drawer-close|intro-skip|spend:back|skipCard|leaveRelic)$/, ask("ui.press", { rate: 0.86 })],
  [/^(continue|new-run|new-regular|new-hard|to-title|intro-continue|scene-continue|finishStudy|leaveFence)$|^(travel|offDuty|mech:fall:way):/, ask("ui.go")],
  [/^(takeCard|buyCard|takeRelic|buyRelic|upgrade|mech:fall:practice):/, ask("ui.lift")],
  [/^scryPlace:/, null],
  // It is heard again as it lands in the pool.
  [/^stone:/, ask("ui.lift", { rate: 1.18 })],
  [/^spend:/, ask("ui.put")],
];
const SMALL = ask("ui.press");
/** What she is offered, as it comes to its place in the water, each after the first a little higher; and as it lands where it went (client/offered.tsx `landed`). */
const LANDS: readonly (readonly [RegExp, (id: string) => Ask])[] = [
  [/^shows:/, (id) => ask("ui.put", { rate: 1.3 + 0.14 * Number(id.slice(6)), gain: -5 })],
  // As her turn comes round six may fall within a quarter of a second, among the cards she draws: the scale mana has, a little under it.
  [/^drips:/, (id) => ask(rungOf("mana", Math.min(9, Number(id.slice(6))) as Rung) as Heard, { gain: -4 })],
  [/^lands:(hand|pool)$/, () => ask("ui.put", { rate: 1.12 })],
  [/^lands:/, () => ask("ui.back", { rate: 0.8, gain: -3 })],
];

/** What goes home between two hunts says its own sounds as it gets there (client/homing.tsx), as a touch of this name and the sound's. */
export const HOMING = "homing:";

/** What is heard of a place while she does nothing (client/murmur.ts) is said as a touch of this name and the sound's. It is not her hand's, so nothing of hers waits for it. */
export const PLACE = "place:";
/** `<sound>@<rate>`: no two the same. */
const murmur = (said: string): Ask => ask(said.split("@")[0] as Murmur, { rate: Number(said.split("@")[1] ?? 1) });
const placed = (what: Touch, on: Touched): Ask | null => (what === "back" && on.id.startsWith(PLACE) ? murmur(on.id.slice(PLACE.length)) : null);

/** What is heard of a boss as it comes in (client/looms.ts) is said so too, by the stage, at the moment it is seen. */
export const LOOM = "looms:";
/** How far the music sinks under each. */
const SINKS: Readonly<Partial<Record<LoomSound, number>>> = { "boss.hush": 46, "boss.nears": 46 };
const loomed = (what: Touch, on: Touched): Ask | null => {
  if (what !== "back" || !on.id.startsWith(LOOM)) return null;
  const [sound, ready] = on.id.slice(LOOM.length).split("@") as [LoomSound, string?];
  // Asked for once ahead of time and not heard: the shell draws a sound when it is first wanted, and these are wanted to the moment.
  return ask(sound, ready === undefined ? { dip: SINKS[sound] ?? 10 } : { gain: -100 });
};

/** A fish is a bigger thing in the hand than a card, and a pearl a smaller one. */
const heldRate = (on: Touched): Omit<SoundAsk, "sound"> => (on.id.startsWith("follower:") ? FISH : /^stone:/.test(on.id) ? { rate: 1.18 } : {});
const FISH = { rate: 0.86 } as const;

/** A thing's size under the pointer, by how low its bubble is: what ends her turn, a card, a follower, a control. */
const sizeOf = (on: Touched): number => (on.kind === "card" ? 0.88 : /^(endTurn:|start$)/.test(on.id) ? 0.82 : on.id.startsWith("follower:") ? 0.94 : 1.04);
/** Beside the sound's three takes, so that no two in a row are the same and the row of them comes round only after fifteen. */
const WANDER = [1, 1.05, 0.98, 1.08, 1.02] as const;
/** What the great fish has for sale: he says No himself. A keepsake's button there is named after it. */
const sells = (on: Touched): boolean => on.zone === "shop" || on.id === "removal" || on.id.startsWith("keepsake:");
/** His teeth meet 100 ms after the press (client/shop.tsx `NO`), and a sound begins 25 ms after it is asked for. */
const MEETS = 80;
/** Milliseconds: the pointer goes over a row of things in a sweep and is heard over some; and what her hand has just done is left alone. */
const SWEEP = 70;
const AFTER_ONE = 160;

/** How deep a page lies: she goes down to it, or comes back up. */
const DEPTH: Readonly<Record<PageKind, number>> = { title: 0, newRun: 1, run: 2, service: 3, rest: 3, fight: 4, reward: 5, ending: 6 };

/** The water as one page turns to another; `story`: on the story's first picture, over it. */
export function turned(from: PageKind, to: PageKind, story = false): Ask | null {
  if (story && DEPTH[from] < DEPTH.run) return ask("ui.whale");
  // The plunge into a hunt is heard as it begins (`fight.start`), and a run's end has a sound of its own.
  if ((from === "run" && to === "fight") || to === "ending") return null;
  if (from === "title" && to === "newRun") return ask("ui.turn");
  if (from === "newRun" && to === "title") return ask("ui.turn", { rate: 0.88 });
  if (DEPTH[from] < DEPTH.run && to === "run") return ask("ui.slope");
  // A hunt is over: she comes up to what it paid.
  if (to === "reward") return ask("ui.up");
  return DEPTH[to] > DEPTH[from] ? ask("ui.down") : ask("ui.up");
}

const PICTURE = /^(intro|scene):/;
const STORY: Readonly<Record<string, Ask>> = { "intro:1": ask("ui.hollis"), "intro:2": ask("ui.pack") };
/** The water as what lies over a page turns: a picture of the story into the next, and off the last one down to the slope, whose stops come up one below another. */
export function overTurned(from: string | null, to: string | null): Ask | null {
  if (from === null || !PICTURE.test(from)) return null;
  return to === null ? ask("ui.slope") : (STORY[to] ?? ask("ui.picture"));
}

/** What a change of the page itself is heard by, where no cue tells it. */
export function changed(from: Held, to: Held): Ask | null {
  if (from.drawer !== to.drawer) return ask(to.drawer === null ? "ui.close" : "ui.open");
  if (from.list !== to.list) return ask(to.list ? "ui.open" : "ui.close");
  // UNDO is heard as itself, whatever it takes back.
  if (to.undo < from.undo) return null;
  if (to.fish !== null && to.fish !== from.fish) return ask("ui.lift", FISH);
  if (from.turn !== null && from.turn === to.turn && [...to.orders].some(([f, o]) => from.orders.has(f) && from.orders.get(f) !== o)) return ask("ui.put");
  // A card sent to the other row of the deck's page. One that goes home for a card just taken has its cue.
  if (to.drawer !== null && to.home !== from.home) return ask("ui.put");
  if (to.asks !== null && to.asks !== from.asks) return ask("place.bubbles", { rate: 1.25 });
  if (to.arms > from.arms) return ask("ui.put", { rate: 1.12 });
  return null;
}

/** Her hand, on a clock in ms. `touch` answers each touch of the page, `changed` each change of it; `acted`: something happened that a card she carried did. */
export function hand(now: () => number): { readonly touch: (what: Touch, on: Touched) => Ask | null; readonly changed: (from: Held, to: Held) => Ask | null; readonly acted: () => void } {
  /** A card or a fish is in the air, and the pointer over a thing is over where it would go. */
  let carried = false;
  let overs = 0;
  let quietUntil = Number.NEGATIVE_INFINITY;
  const of = (what: Touch, on: Touched): Ask | null => {
    switch (what) {
      case "over":
        return carried || now() < quietUntil ? null : ask(on.kind === "card" && on.zone === "hand" ? "ui.sand" : "ui.over", { rate: sizeOf(on) * WANDER[overs++ % WANDER.length]! });
      case "down":
        // A button gives under the finger, softly and lower than it answers as it is let go (the lead, 2026-12-23). What is
        // taken up from here, or tells what it does by itself, does not.
        return on.kind !== "control" || on.id.startsWith("stone:") || PRESSES.some(([id, a]) => a === null && id.test(on.id)) ? null : ask("ui.press", { rate: 0.7 * sizeOf(on), gain: -9 });
      case "press":
        carried = false;
        if (on.kind === "card") return GOES.has(on.zone) ? null : ask("ui.lift");
        for (const [id, a] of PRESSES) if (id.test(on.id)) return a;
        return SMALL;
      case "lift":
        carried = true;
        return ask("ui.lift", heldRate(on));
      case "back":
        if (on.id.startsWith(HOMING)) return ask(on.id.slice(HOMING.length) as One);
        carried = false;
        for (const [id, lands] of LANDS) if (id.test(on.id)) return lands(on.id);
        return ask("ui.back", heldRate(on));
      case "refused":
        carried = false;
        return sells(on) ? ask("ui.teeth", { after: MEETS }) : ask("ui.refused");
    }
  };
  return {
    touch: (what, on) => {
      const place = placed(what, on) ?? loomed(what, on);
      if (place !== null) return place;
      const a = of(what, on);
      if (a !== null) quietUntil = now() + (what === "over" ? SWEEP : AFTER_ONE);
      return a;
    },
    changed: (from, to) => {
      const a = changed(from, to);
      if (to.fish !== from.fish) carried = to.fish !== null;
      else if (a !== null) carried = false;
      return a;
    },
    acted: () => void (carried = false),
  };
}
