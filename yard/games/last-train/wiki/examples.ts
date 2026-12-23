// The examples in the game's words (packages/wiki/src/examples.ts `ExampleWords`, `ExampleStyle`): each act of an example
// (examples/*.ts) is said as a player would do it, each check of the train or the ash as what the screen shows then, and
// every card and foe by its name.
//
// - 2026-12-13, LN216 and LN217: the owner's words, "carriage" and "activate", as in terms.ts. The lines of what happened
//   under each act are the game's own narration (mechanics/train/words.ts `TRAIN_TELLS`).
// - The events of an act are told by those lines, so a check of them adds the order the carriages activated in and
//   nothing else.
// - An example fought in the last act names no foe: the site shows its boss and its fights only to a reader who asks.

import type { Json, MechCheck } from "../../../packages/core/src/index.ts";
import type { ExampleMoment, ExampleStyle, ExampleWords, ModuleAct } from "../../../packages/wiki/src/examples.ts";
import { story } from "../bible/story.ts";
import { OFFERS, OFFER_KEYS } from "../content/events/offers.ts";
import { WRECK } from "../content/events/wreck.ts";
import { game } from "../content/index.ts";
import { RIDER_KEYS } from "../content/riders.ts";
import { riderChoice } from "../mechanics/road/riders.ts";
import { allOwed } from "../mechanics/road/terms.ts";
import type { Lever } from "../mechanics/types.ts";
import { ASH, TRAIN } from "../mechanics/types.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import type { TrainView } from "../mechanics/train/view.ts";
import { numberWord } from "../mechanics/train/say.ts";

const listed = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
/** Things one after another: "Coal Shovel, then Steam Hammer". */
const inTurn = (xs: readonly string[]): string => xs.join(", then ");
const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const count = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;

/** What the train shows at the moment, in a fight. */
const trainAt = (m: ExampleMoment): TrainView | null => m.shown as unknown as TrainView | null;

/** One lay of an end of the turn's payload: the card by its label, or by its uid where the fight made it, on its carriage. */
type Lay = { readonly card: string; readonly flatcar: number };
/** An end of the turn's payload as the train takes it (mechanics/train/payload.ts): the lays, and where the lever stands. */
function endOf(payload: string, m: ExampleMoment): { readonly lays: readonly Lay[]; readonly lever: Lever } {
  const lays = [...payload.matchAll(/(?:\{([^}]+)\}|(\d+))@(\d+)/g)].map((x) => ({ card: m.card(x[1] ?? `#${x[2]}`), flatcar: Number(x[3]) }));
  return { lays, lever: payload.endsWith(":wo") ? "wide" : payload.endsWith(":hb") ? "highball" : "end" };
}
const laid = (lays: readonly Lay[]): string => listed(lays.map((l) => `${l.card} on carriage ${l.flatcar}`));

/** What ends a turn at each notch of the lever, as a player does it. */
const ENDS: Readonly<Record<Lever, string>> = { end: "end the turn", highball: "end the turn with a Highball", wide: "end the turn Wide open" };
/** An end of the turn as a player does it: "Lay Coal Shovel on carriage 1, then end the turn with a Highball." */
function endSaid(payload: string, m: ExampleMoment): string {
  const { lays, lever } = endOf(payload, m);
  return `${lays.length === 0 ? cap(ENDS[lever]) : `Lay ${laid(lays)}, then ${ENDS[lever]}`}.`;
}

/** Whether an end of the turn can be made: "You can lay Brace 1 on carriage 3." */
function canEnd(payload: string, is: boolean, m: ExampleMoment): string {
  const { lays, lever } = endOf(payload, m);
  const can = is ? "can" : "can't";
  const pull: Readonly<Record<Lever, string>> = { end: "", highball: "Highball", wide: "go Wide open" };
  if (lays.length === 0) return `You ${can} ${lever === "end" ? "end the turn" : pull[lever]}.`;
  return `You ${can} lay ${laid(lays)}${lever === "end" ? "" : ` and ${pull[lever]}`}.`;
}

/** Why a carriage sits out the pass, as the view gives it. */
function sitsSaid(n: number, why: Json): string {
  if (why === "boarder") return `Carriage ${n} sits out: a foe stands on it.`;
  if (why === "drag") return `Carriage ${n} sits out: Drag holds it.`;
  return `Carriage ${n} doesn't sit out.`;
}

/** What the train shows at a path of its view (words.ts `TrainView`), as a sentence; null for a path no example reads. */
function trainShown(path: string, is: Json, m: ExampleMoment): string | null {
  const on = /^flatcars\.(\d+)(?:\.(.+))?$/.exec(path);
  if (on !== null) {
    const n = Number(on[1]) + 1;
    const seen = trainAt(m)?.flatcars[n - 1];
    switch (on[2]) {
      case undefined:
        return is === null ? `There is no carriage ${n}.` : null;
      case "flatcar":
        return `Your train has a carriage ${n}.`;
      case "card":
        return is === null ? `Carriage ${n} is empty.` : null;
      case "card.key":
      case "card.uid":
        return `${seen?.card?.name ?? KINDS[is as keyof typeof KINDS]?.name ?? "A card"} is on carriage ${n}.`;
      case "sits":
        return sitsSaid(n, is);
      case "boarded":
        return is === true ? `A foe stands on carriage ${n}.` : `No foe stands on carriage ${n}.`;
      case "chip":
        return `Carriage ${n} says “${is}”`;
      case "cows":
        return is === 0 ? `There is no cow aboard carriage ${n}.` : `${count(is as number, "cow")} ${is === 1 ? "is" : "are"} aboard carriage ${n}.`;
      case "alight":
        return is === null ? `Carriage ${n} isn't alight.` : is === 1 ? `Carriage ${n} is alight, and burns up as this turn ends.` : `Carriage ${n} is alight, and burns up as your next turn ends.`;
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
      return is === 0 ? "No carriage is empty." : `${count(is as number, "carriage")} ${is === 1 ? "is" : "are"} empty.`;
    case "cab":
      return is === 0 ? "There is no cow in the cab." : `${count(is as number, "cow")} ${is === 1 ? "waits" : "wait"} in the cab.`;
    case "built":
      return `The Company Town has built ${count(is as number, "model")}.`;
    case "hook": {
      const held = (is as readonly string[]).map((label) => m.card(label));
      return held.length === 0 ? "The hook holds no card." : `The hook holds ${listed(held)}.`;
    }
    case "named":
      return (is as readonly number[]).length === 0 ? "No foe is going for a carriage." : `A foe is going for carriage ${listed((is as readonly number[]).map(String))}.`;
    case "repeats":
      return `${count(is as number, "repeat")} this turn.`;
    case "drawnPast":
      return `You have drawn ${count(is as number, "extra card")} this turn.`;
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
      return is === 0 ? "No Cinder is still to land." : `${count(is as number, "Cinder")} will land in your next hand.`;
    case "burns":
      return is === true ? "A Cinder still in your hand as your turn ends burns you." : "A Cinder still in your hand as your turn ends stays there.";
    default:
      return null;
  }
}

/** The train's run as the module keeps it between fights (mechanics/types.ts `TrainRun`). */
function carriedSaid(path: string, is: Json): string | null {
  switch (path) {
    case "flatcars":
      return `Your train has ${count(is as number, "carriage")} for the run.`;
    case "backCar":
      return is === "home" ? "Your back carriage is on the train." : "The Hangman has your back carriage.";
    case "road.bills":
      return `The Devil has a bill of sale on ${count((is as readonly number[]).length, "card")} of yours.`;
    case "owed":
      return is === null ? "Nothing waits for your next fight." : null;
    default: {
      // A debt or a gift that lasts the run, as the chart says it.
      const term = /^owed\.(\w+)\.run$/.exec(path)?.[1];
      return term === undefined || is !== true ? null : (allOwed(game, { owed: { [term]: { run: true } } })[0] ?? null);
    }
  }
}

/** The carriages that would activate, each fire written `Label@place:tier`, with `x2` on a card's second. */
function forecastSaid(payload: string, fires: readonly string[], m: ExampleMoment): string {
  const { lays, lever } = endOf(payload, m);
  const pulled: Readonly<Record<Lever, string>> = { end: "", highball: "a Highball", wide: "Wide open" };
  const how = lays.length === 0 ? (lever === "end" ? "" : lever === "wide" ? "Wide open" : "with a Highball") : `with ${laid(lays)}${lever === "end" ? "" : ` and ${pulled[lever]}`}`;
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
      if (c.do.do === "hub") return `You ${c.is ? "can" : "can't"} ${hubSaid(c.do.payload, m)}.`;
      return null;
    case "offered":
      return c.are.length === 0 ? "The stop has nothing more to choose." : `You can ${listed(c.are.map((x) => (x.startsWith("\"") ? `say “${x.slice(1, -1)}”` : x.charAt(0).toLowerCase() + x.slice(1))))}.`.replace(/\.”\.$/, ".”");
    case "inDeck":
      return c.is ? `${m.card(c.card)} is in your deck.` : `${m.card(c.card)} is gone from your deck.`;
    default:
      return null;
  }
};

/** Every choice of a stop the examples take, by its key: its name as the stop says it. */
const CHOICES: ReadonlyMap<string, string> = new Map([
  ...RIDER_KEYS.map(riderChoice).map((c) => [c.key, c.name] as const),
  ...WRECK.map((c) => [c.key, c.name] as const),
  ...OFFER_KEYS.map((k) => [k, OFFERS[k].name] as const),
]);

/**
 * An act of the train that is no end of the turn, as a verb: the sight moved (`aim:<foe>`), a card laid in the turn
 * (`lay:{Label}@n`) or taken back (`lift:{Label}`), a card sold to the shop (`road:sell/{Label}`), or a stop's choice (`road:<its key>`).
 */
function hubSaid(payload: string, m: ExampleMoment): string {
  const at = /^aim:(\d+)$/.exec(payload);
  if (at !== null) return `set your sight on ${m.enemy(Number(at[1])) ?? "that foe"}`;
  const lay = /^lay:(.+)$/.exec(payload);
  if (lay !== null) {
    const { lays } = endOf(lay[1]!, m);
    return `lay ${laid(lays)}${trainAt(m)?.flatcars[lays[0]!.flatcar - 1]?.card == null ? "" : ", over the card there"}`;
  }
  const lift = /^lift:\{([^}]+)\}$/.exec(payload);
  if (lift !== null) return `take ${m.card(lift[1]!)} back`;
  const chosen = /^road:(\w+)$/.exec(payload)?.[1];
  if (chosen !== undefined) {
    const name = CHOICES.get(chosen);
    return name === undefined ? "choose none of them, and keep rolling" : `choose “${name}”`;
  }
  return `sell ${m.card(/\{([^}]+)\}/.exec(payload)?.[1] ?? payload)}`;
}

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
      return `${cap(hubSaid(a.payload, m))}.`;
    case "stop":
      return `Stop at ${/^The /.test(stopWord(a.kind)) ? stopWord(a.kind) : `a ${stopWord(a.kind)}`}.`;
    case "scene":
      return `Roll on. The scene “${sceneTitle(a.id)}” plays.`;
  }
}

/** A coupled card leaves the piles for the train, and the engine keeps it with the exhausted ones. */
const PILES: ExampleStyle["piles"] = { exhausted: "Cards on the train or exhausted" };

export const exampleStyle: ExampleStyle = { act: actSaid, shown: true, piles: PILES, unnamed: true };
