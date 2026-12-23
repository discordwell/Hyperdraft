// What the player's own hand is heard by on the page (packages/shell/src/game.ts `GameAudio.touch`, `over`, `model`): the
// sounds are audio/hand.ts's, and this says which answers what. It holds to three things.
//
// One move is answered once. What sounds by its own cue as the press lands (a card played or laid, the lever, the road
// taken) is left to it here, and a page that changes under a press that was heard says nothing more of its own.
//
// Whatever the hand does is answered, however it does it: a drawer shut by Escape or a press beside it, a card taken back
// by Ctrl+Z, a picture of the story gone on from by a press on the picture. None of those presses a control, so the change
// itself is heard.
//
// It answers with what the press does, never with how it turned out: what is won, healed or paid is the cue table's to say
// as it is seen to arrive (beats.tsx).

import { introScreens } from "../../../packages/shell/src/game.ts";
import type { SoundAsk, Touch, Touched } from "../../../packages/shell/src/game.ts";
import { LATEST_MS } from "../../../packages/shell/src/app/turn.ts";
import { sayTouch } from "../../../packages/shell/src/audio/touch.ts";
import { inputKind } from "../../../packages/shell/src/app/input.ts";
import type { InputKind } from "../../../packages/shell/src/app/input.ts";
import type { HandSound } from "../audio/hand.ts";
import type { TrainSound } from "../audio/sounds.ts";
import type { RiderKey } from "../content/riders.ts";
import { CLOSES_HEARD, COMES_HEARD, OWED_HEARD, PULLED_HEARD, aboardHeard } from "./going.ts";
import { INTRO } from "./intro.ts";
import { RIDER_TALL } from "./road.tsx";
import type { Model } from "./shape.tsx";
import { FALLS_HOME_MS, ZONE } from "./shape.tsx";

type Ask = SoundAsk & { readonly sound: HandSound | TrainSound };
const ask = (sound: Ask["sound"], more: Omit<SoundAsk, "sound"> = {}): Ask => ({ sound, ...more });

const OPENS = ask("hand.book");
const SHUTS = ask("hand.book", { rate: 0.84, gain: -1 });
const PRESS = ask("hand.press");
const GOES_ON = ask("hand.latch");
const GOES_BACK = ask("hand.latch", { rate: 0.88 });
const TAKES_BACK = ask("hand.undo");
const SKIPS = ask("hand.skip");
const PICTURE = ask("hand.slide");
/** The act's chart closes over a stop's page, or opens on one or on a fight: quicker than it is unrolled over the land a fight was won on (beats.tsx `day`). */
export const CHART_TURNS = ask("chart.open", { rate: 1.25, gain: -4 });

/** What the press of each control is heard by, by its action's key or its name: the first that fits. Null: its cue is heard as it lands, or the picture it turns is. */
const PRESSES: readonly (readonly [RegExp, Ask | null])[] = [
  [/^(play|lay|lift|travel):|^(intro|scene)-continue$|^sheet-close$/, null],
  // The arm is heard as it lands (beats.tsx, going.ts `leave`): this is the glove on it.
  [/^(endTurn:|skipCard$|leaveRelic$)/, ask("hand.grip")],
  [/^(start|again)$|^open:/, ask("hand.start")],
  [/^(intro-skip|scene-skip|skip-lesson)$/, SKIPS],
  [/^(takeCard:|mech:train:buck:(?!pass))/, ask("hand.card")],
  [/^(buyCard|buyRelic):/, ask("hand.pay")],
  [/^removeCard:/, ask("hand.gone")],
  [/^upgrade:/, ask("hand.better")],
  [/^(takeRelic:|mech:train:road:loose)/, ask("hand.fitting")],
  [/^offDuty:rest/, ask("hand.water")],
  [/^plot-/, ask("hand.mark")],
  [/^(undo|lesson-again)$/, TAKES_BACK],
  [/^(deck|settings|credits|rules|plan|take-out-open|sell-open)$/, OPENS],
  [/^drawer-close$/, SHUTS],
  [/^(back|to-title|leaveFence|finishStudy)$/, GOES_BACK],
  [/^(new-run|choose-run|continue|done-choosing)$|^(offDuty|mech:train:(road|buck|berth)):?/, GOES_ON],
];
/** An offered card is pressed as a card: what is done with it goes by where it lies. One laid on a carriage is taken off it, and heard as it goes. */
const OFFERED: Readonly<Record<string, Ask>> = { [ZONE.reward]: ask("hand.card"), [ZONE.shop]: ask("hand.pay"), [ZONE.shed]: ask("hand.better") };
const LAID = /^lay:/;

function pressed(on: Touched): Ask | null {
  if (on.kind === "card") return LAID.test(on.zone ?? "") ? null : (OFFERED[on.zone ?? ""] ?? PRESS);
  const its = PRESSES.find(([id]) => id.test(on.id));
  return its === undefined ? PRESS : its[1];
}

/** The lever in the hand (lever.tsx), by what is said of it: its grip taken, a tooth its arm has come to, the arm let go of to fall home, and pulled by a key. */
export const LEVER_HEARD = { grip: "lever:grip", tooth: "lever:tooth", falls: "lever:falls", keyed: "lever:keyed" } as const;
const LIFTED: Readonly<Record<string, Ask>> = { [LEVER_HEARD.grip]: ask("hand.grip"), [LEVER_HEARD.tooth]: ask("lever.notch", { gain: -7 }) };

/** What the page itself moves, by what is said of it (going.ts): what a fight paid comes up, a page that stood still closes on the chart, a slip of what is owed is written, the lever goes over as she goes on from an offer, a rider lands on the train and says so, the tallest of them lowest. */
const MOVED: Readonly<Record<string, Ask>> = {
  [COMES_HEARD]: ask("hand.slide", { gain: -7 }),
  [CLOSES_HEARD]: CHART_TURNS,
  [OWED_HEARD]: ask("hand.mark"),
  [PULLED_HEARD]: ask("lever.drop"),
  ...Object.fromEntries((Object.keys(RIDER_TALL) as RiderKey[]).flatMap((key) => {
    const [lands, moo] = aboardHeard(key);
    return [[lands, ask("train.couple", { rate: 0.86, gain: -3 })], [moo, ask("cow.moo", { rate: 0.6 + 0.11 / RIDER_TALL[key], gain: 3, after: 90 })]];
  })),
};

/** The lever pulled by its key: heard as a press on a notch is. The page takes a thing said to be lifted for one held until the pointer lets go, and nothing is held here. */
export const pullsByKey = (): void => sayTouch("back", { kind: "control", id: LEVER_HEARD.keyed });

/** Cards that lie by the dozen, the whole deck of them: the pointer goes over them in silence. */
const MANY: ReadonlySet<string | undefined> = new Set([ZONE.deck, ZONE.remove, ZONE.shed]);
const PICKS = /^(pick-out|upgrade):/;

/** Beside each sound's three takes: the same press comes round the same only after fifteen. */
const WANDER = [1, 1.04, 0.975, 1.06, 1.015] as const;
/** Milliseconds: a sweep along a row of things is heard over some of them, and what the hand has just done is heard alone. */
const SWEEP = 60;
const AFTER_ONE = 140;
/**
 * How long a press and the change it makes on the page are one move. They come in one breath of the browser, but for a press
 * that turns the page or lays something over it: the page that comes is drawn once the browser has its picture of the one
 * that goes, a second later at the most (packages/shell/src/app/turn.ts).
 */
const ONE_MOVE = { stays: 50, turns: LATEST_MS + 100 } as const;

/** The last page of the run's introduction: left from any before it, the rest is skipped. */
const LAST = `intro:${introScreens(INTRO).length - 1}`;

/** A picture of the story gone on from: into the next, or off the last of them to the game. */
function turned(from: string | null, to: string | null): Ask | null {
  if (from === null || !/^(intro|scene):/.test(from)) return null;
  if (from.startsWith("intro:") && from !== LAST && to?.startsWith("intro:") !== true) return SKIPS;
  return to === null ? GOES_ON : PICTURE;
}

/** What the page's own state says was done where no control was pressed. A step the run took is its cues'. */
function changed(from: Model, to: Model): Ask | null {
  // UNDO is a step back that the shell says in words, to a screen reader: nothing else on the page tells it from a step.
  if (to.shell.revision !== from.shell.revision) return to.shell.undoDepth < from.shell.undoDepth && to.shell.announce[0]?.startsWith("Taken back") === true ? TAKES_BACK : null;
  if (to.shell.drawer !== from.shell.drawer) return to.shell.drawer === null ? SHUTS : OPENS;
  if (to.removing !== from.removing) return to.removing === undefined ? SHUTS : OPENS;
  // On a phone Buck is met in a picture of his own, and what lies over the page has the one name on both (gift.tsx).
  if (to.seamAt > from.seamAt) return PICTURE;
  return null;
}

const sounds = ({ shell: { settings } }: Model): boolean => settings.sound && settings.effects > 0;

/** The hand, on a clock in ms: `touch` answers each touch of the page, `page` each turn from one to another, `over` each change of what lies over it, `model` each other change. */
export function hand(now: () => number, kind: () => InputKind = inputKind) {
  /** Until when a change of the page is the last press's, which has been heard; one press makes one change. */
  let its = Number.NEGATIVE_INFINITY;
  let quiet = Number.NEGATIVE_INFINITY;
  let n = 0;
  /** The step the page stands on, and the card the hand has lifted since. */
  let step = -1;
  let up: { readonly card: string; readonly step: number } | null = null;
  const wander = (a: Ask): Ask => ({ ...a, rate: (a.rate ?? 1) * WANDER[n++ % WANDER.length]! });
  const of = (what: Touch, on: Touched): Ask | null => {
    switch (what) {
      case "over":
        // The keys' focus comes to a thing too, and is seen to by its ring.
        return kind() !== "mouse" || now() < quiet || (on.kind === "card" && MANY.has(on.zone)) || PICKS.test(on.id) ? null : wander(ask("hand.over"));
      // One move is answered once: by what the press does, as the button is let go.
      case "down":
        return null;
      case "press": {
        const a = pressed(on);
        return a === PRESS ? wander(a) : a;
      }
      case "lift":
        return on.kind === "card" ? wander(ask("hand.lift")) : (LIFTED[on.id] ?? PRESS);
      case "back":
        if (on.kind === "card") return wander(ask("hand.back"));
        if (on.id === LEVER_HEARD.keyed) return ask("hand.grip");
        if (MOVED[on.id] !== undefined) return MOVED[on.id]!;
        // The arm falls home and lies down there, as it does when a turn has played out.
        return on.id === LEVER_HEARD.falls ? ask("lever.drop", { after: FALLS_HOME_MS, real: true, gain: -10, rate: 0.9 }) : null;
      case "refused":
        return ask("hand.no");
    }
  };
  /** The page has changed, and says `a` where no press was heard to do it. */
  const alone = <A extends Ask | null>(a: A): A | null => {
    const pressed = now() < its;
    its = Number.NEGATIVE_INFINITY;
    return pressed ? null : a;
  };
  return {
    touch: (what: Touch, on: Touched): Ask | null => {
      const a = of(what, on);
      if (what !== "over" && what !== "down") up = what === "lift" && on.kind === "card" ? { card: on.id, step } : null;
      if (a === null) return null;
      if (what !== "over") its = now() + (what === "press" && a.sound !== PRESS.sound ? ONE_MOVE.turns : ONE_MOVE.stays);
      quiet = now() + (what === "over" ? SWEEP : AFTER_ONE);
      return a;
    },
    page: () => alone(null),
    over: (from: string | null, to: string | null): Ask | null => alone(turned(from, to)),
    model: (from: Model, to: Model): Ask | null => {
      step = to.shell.revision;
      // The press that turns the sound on was told while it was off: the first thing it lets through is its own answer.
      if (!sounds(from) && sounds(to)) return wander(PRESS);
      // Dragged out over the open field and let go there, a card that could be for either of two foes is put down in its
      // row again and stands ready: it was never out of the hand, and only the page says that it lies there.
      const stands = to.aim !== null && to.aim !== from.aim && up?.card === String(to.aim) && up.step === from.shell.revision && step === from.shell.revision;
      const a = stands ? wander(ask("hand.back")) : changed(from, to);
      return a === null && step === from.shell.revision ? null : alone(a);
    },
  };
}
