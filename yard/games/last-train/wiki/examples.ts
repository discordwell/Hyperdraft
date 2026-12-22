// The examples in the game's words (packages/wiki/src/examples.ts `ExampleWords`, `ExampleStyle`): each act of an example
// (examples/*.ts) is said as a player would do it, each check of the train or the ash as what the screen shows then, and
// every card and foe by its name.
//
// - 2026-12-13, LN216 and LN217: the owner's words, "carriage" and "activate", as in terms.ts. The lines of what happened
//   under each act are the game's own narration (mechanics/train/words.ts `TRAIN_TELLS`), which says "car" and "fires".
// - The events of an act are told by those lines, so a check of them adds the order the carriages activated in and
//   nothing else.

import type { Json, MechCheck } from "../../../packages/core/src/index.ts";
import type { ExampleMoment, ExampleStyle, ExampleWords, ModuleAct } from "../../../packages/wiki/src/examples.ts";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { ASH, TRAIN } from "../mechanics/types.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import type { TrainView } from "../mechanics/train/words.ts";
import { numberWord } from "../mechanics/train/words.ts";

const listed = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
/** Things one after another: "Coal Shovel, then Steam Hammer". */
const inTurn = (xs: readonly string[]): string => xs.join(", then ");
const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const count = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;

/** What the train shows at the moment, in a fight. */
const trainAt = (m: ExampleMoment): TrainView | null => m.shown as unknown as TrainView | null;

/** One lay of an end of the turn's payload: the card by its label, or by its uid where the fight made it, on its flatcar. */
type Lay = { readonly card: string; readonly flatcar: number };
/** An end of the turn's payload as the train takes it (mechanics/train/payload.ts): the lays, and whether it calls a highball. */
function endOf(payload: string, m: ExampleMoment): { readonly lays: readonly Lay[]; readonly highball: boolean } {
  const lays = [...payload.matchAll(/(?:\{([^}]+)\}|(\d+))@(\d+)/g)].map((x) => ({ card: m.card(x[1] ?? `#${x[2]}`), flatcar: Number(x[3]) }));
  return { lays, highball: payload.endsWith(":hb") };
}
const laid = (lays: readonly Lay[]): string => listed(lays.map((l) => `${l.card} on flatcar ${l.flatcar}`));

/** An end of the turn as a player does it: "Lay Coal Shovel on flatcar 1, then end the turn and highball." */
function endSaid(payload: string, m: ExampleMoment): string {
  const { lays, highball } = endOf(payload, m);
  const end = highball ? "end the turn with a highball" : "end the turn";
  return `${lays.length === 0 ? cap(end) : `Lay ${laid(lays)}, then ${end}`}.`;
}

/** Whether an end of the turn can be made: "You can lay Brace 1 on flatcar 3." */
function canEnd(payload: string, is: boolean, m: ExampleMoment): string {
  const { lays, highball } = endOf(payload, m);
  const can = is ? "can" : "can't";
  if (lays.length === 0) return highball ? `You ${can} highball.` : `You ${can} end the turn.`;
  return `You ${can} lay ${laid(lays)}${highball ? " and highball" : ""}.`;
}

/** Why a carriage sits out the pass, as the view gives it. */
function sitsSaid(n: number, why: Json): string {
  if (why === "boarder") return `The carriage on flatcar ${n} sits out: a foe stands on it.`;
  if (why === "drag") return `The carriage on flatcar ${n} sits out: Drag holds it.`;
  return `The carriage on flatcar ${n} doesn't sit out.`;
}

/** What the train shows at a path of its view (words.ts `TrainView`), as a sentence; null for a path no example reads. */
function trainShown(path: string, is: Json, m: ExampleMoment): string | null {
  const on = /^flatcars\.(\d+)(?:\.(.+))?$/.exec(path);
  if (on !== null) {
    const n = Number(on[1]) + 1;
    const seen = trainAt(m)?.flatcars[n - 1];
    switch (on[2]) {
      case undefined:
        return is === null ? `There is no flatcar ${n}.` : null;
      case "flatcar":
        return `Your train has a flatcar ${n}.`;
      case "card":
        return is === null ? `Flatcar ${n} is free.` : null;
      case "card.key":
      case "card.uid":
        return `${seen?.card?.name ?? KINDS[is as keyof typeof KINDS]?.name ?? "A card"} is on flatcar ${n}.`;
      case "sits":
        return sitsSaid(n, is);
      case "boarded":
        return is === true ? `A foe stands on the carriage on flatcar ${n}.` : `No foe stands on flatcar ${n}.`;
      default:
        return null;
    }
  }
  switch (path) {
    case "heat":
      return `You have ${is} Heat.`;
    case "drag":
      return `You have ${is === 0 ? "no" : is} Drag.`;
    case "free":
      return is === 0 ? "No flatcar is free." : `${count(is as number, "flatcar")} ${is === 1 ? "is" : "are"} free.`;
    case "built":
      return `The Company Town has built ${count(is as number, "model")}.`;
    case "hook": {
      const held = (is as readonly string[]).map((label) => m.card(label));
      return held.length === 0 ? "The hook holds no card." : `The hook holds ${listed(held)}.`;
    }
    case "named":
      return (is as readonly number[]).length === 0 ? "No intent names a carriage." : `An intent names the carriage on flatcar ${listed((is as readonly number[]).map(String))}.`;
    case "repeats":
      return `${count(is as number, "repeat activation")} this turn.`;
    case "drawnPast":
      return `You have drawn ${count(is as number, "card")} past your hand this turn.`;
    default:
      return null;
  }
}

/** What the ash shows at a path of its view (mechanics/ash/index.ts `AshView`). */
function ashShown(path: string, is: Json): string | null {
  switch (path) {
    case "cinders":
      return is === 0 ? "There is no Cinder in your hand or your draw pile." : `${count(is as number, "Cinder")} ${is === 1 ? "is" : "are"} in your hand and draw pile.`;
    case "owed":
      return is === 0 ? "No Cinder is still to land." : `${count(is as number, "Cinder")} will land on your next draw.`;
    case "burns":
      return is === true ? "A Cinder still in your hand when you end your turn burns you." : "A Cinder still in your hand when you end your turn stays there.";
    default:
      return null;
  }
}

/** The train's run as the module keeps it between fights (mechanics/types.ts `TrainRun`). */
function carriedSaid(path: string, is: Json): string | null {
  switch (path) {
    case "flatcars":
      return `Your train has ${count(is as number, "flatcar")} for the run.`;
    case "backCar":
      return is === "home" ? "Your train has all its flatcars." : "The Hangman Express has one of your flatcars.";
    default:
      return null;
  }
}

/** The carriages that would activate, each fire written `Label@place:tier`, with `x2` on a card's second. */
function forecastSaid(payload: string, fires: readonly string[], m: ExampleMoment): string {
  const { lays, highball } = endOf(payload, m);
  const how = lays.length === 0 ? (highball ? "with a highball" : "") : `with ${laid(lays)}${highball ? " and a highball" : ""}`;
  const names = fires.map((f) => m.card(/^(.+?)@/.exec(f)?.[1] ?? f));
  const then = names.length === 0 ? "no carriage would activate" : `${inTurn(names)} would activate`;
  return `If you ended the turn now${how === "" ? "" : ` ${how}`}, ${then}.`;
}

/**
 * The order the carriages activated in, from the events of an act (`firing:0@place/Label`, the place its flatcar less 1),
 * or null where no two did: the narration over it says each of them, and every other event, in its own line.
 */
function activatedSaid(are: readonly string[], m: ExampleMoment): string | null {
  const fired = are.flatMap((e) => {
    const x = /^firing:\d+@\d+\/(.+)$/.exec(e);
    return x === null ? [] : [m.card(x[1]!)];
  });
  return fired.length < 2 ? null : `In order, ${inTurn(fired)} activated.`;
}

/** The game's sentence for each module check of its examples (packages/core examples/types.ts `MechCheck`). */
export const exampleWords: ExampleWords = (c: MechCheck, m: ExampleMoment) => {
  switch (c.check) {
    case "observed":
      return c.id === TRAIN ? trainShown(c.at, c.is, m) : c.id === ASH ? ashShown(c.at, c.is) : null;
    case "carried":
      return c.id === TRAIN ? carriedSaid(c.at, c.is) : null;
    case "events":
      return c.id === TRAIN ? activatedSaid(c.are, m) : null;
    case "forecast":
      return forecastSaid(c.payload, c.fires, m);
    case "can":
      if (c.do.do === "endTurn" && "payload" in c.do) return canEnd(c.do.payload, c.is, m);
      if (c.do.do === "hub") return `You ${c.is ? "can" : "can't"} sell ${offered(c.do.payload, m)}.`;
      return null;
    case "offered":
      return c.are.length === 0 ? "The stop has nothing more to choose." : `You can ${listed(c.are.map((x) => x.charAt(0).toLowerCase() + x.slice(1)))}.`;
    case "inDeck":
      return c.is ? `${m.card(c.card)} is in your deck.` : `${m.card(c.card)} is gone from your deck.`;
    default:
      return null;
  }
};

/** The card an answer to The Offer names (`offer:{Label}`). */
const offered = (payload: string, m: ExampleMoment): string => m.card(/\{([^}]+)\}/.exec(payload)?.[1] ?? payload);

/** A kind of stop by the word the map shows for it. */
const stopWord = (kind: string): string => Object.entries(game.content.map?.kinds ?? {}).find(([k]) => k === kind)?.[1].word ?? kind;
/** A scene between fights by its title. */
const sceneTitle = (id: string): string => story.scenes.find((s) => s.key === id)?.title ?? id;

/** An act of the train as a player does it. */
function actSaid(a: ModuleAct, m: ExampleMoment): string {
  switch (a.do) {
    case "endTurn":
      return endSaid(a.payload, m);
    case "hub":
      return `Sell ${offered(a.payload, m)}.`;
    case "stop":
      return `Stop at ${/^The /.test(stopWord(a.kind)) ? stopWord(a.kind) : `a ${stopWord(a.kind)}`}.`;
    case "scene":
      return `Roll on. The scene “${sceneTitle(a.id)}” plays.`;
  }
}

/** A coupled card leaves the piles for the train, and the engine keeps it with the exhausted ones. */
const PILES: ExampleStyle["piles"] = { exhausted: "Cards on the train or exhausted" };

export const exampleStyle: ExampleStyle = { act: actSaid, shown: true, piles: PILES };
