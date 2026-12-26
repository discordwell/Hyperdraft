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
//
// What only presses, and the lever's grip, are heard as the button goes down under the hand; what says more than that is
// heard as the press is made.

import { introScreens } from "../../../packages/shell/src/game.ts";
import type { SoundAsk, Touch, Touched } from "../../../packages/shell/src/game.ts";
import { LATEST_MS } from "../../../packages/shell/src/app/turn.ts";
import { sayTouch, thingAt } from "../../../packages/shell/src/audio/touch.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { refusals } from "../../../packages/shell/src/ui/refused.ts";
import { tips } from "../../../packages/shell/src/ui/Tip.tsx";
import { wiki } from "../../../packages/shell/src/wiki/store.ts";
import type { SharedSound } from "../../../packages/shell/src/audio/patches.ts";
import type { HandSound } from "../audio/hand.ts";
import type { TrainSound } from "../audio/sounds.ts";
import type { RiderKey } from "../content/riders.ts";
import { ON_BOARD } from "./board.tsx";
import { mapIsPage } from "./chart.tsx";
import { CAR_STANDS_HEARD, CLOSES_HEARD, COMES_HEARD, GOES, OWED_HEARD, PAID_HEARD, PULLED_HEARD, TAGGED_HEARD, aboardHeard, kindOf } from "./going.ts";
import { FOES } from "./heard.ts";
import { INTRO } from "./intro.ts";
import { MEETS } from "./leaf.ts";
import { BOOT_HEARD, HALTS_HEARD, POST_HEARD, WINS, landsHeard } from "./rail/says.ts";
import { RIDER_TALL } from "./road.tsx";
import type { Model } from "./shape.tsx";
import { CONTROL, FALLS_HOME_MS, ZONE } from "./shape.tsx";
import { presentedHand } from "./table.tsx";
import { TURNS } from "./turn.tsx";

type Ask = SoundAsk & { readonly sound: HandSound | TrainSound | SharedSound };
const ask = (sound: Ask["sound"], more: Omit<SoundAsk, "sound"> = {}): Ask => ({ sound, ...more });

const OPENS = ask("hand.book");
const SHUTS = ask("hand.book", { rate: 0.84, gain: -1 });
/** The station board (rows.tsx) comes up over the page and its flaps turn to what is on it; one of its flaps is turned by the hand, a choice made or a volume slid by a step; and it goes. */
const BOARD_UP = ask("board.flap", { gain: -5 });
export const FLAP_TURNS = ask("board.row");
const BOARD_GOES = ask("board.row", { rate: 0.78 });
const PRESS = ask("hand.press");
const GOES_ON = ask("hand.latch");
const GOES_BACK = ask("hand.latch", { rate: 0.88 });
const TAKES_BACK = ask("hand.undo");
const GRIP = ask("hand.grip");
const SKIPS = ask("hand.skip");
/** The next picture of the story runs along its rail and is home; one that does not run is only home. */
const PICTURE = ask("hand.slide");
const HOME = ask("hand.home");
/** The act's chart closes over a stop's page, or opens on one or on a fight: quicker than it is unrolled over the land a fight was won on (beats.tsx `day`). */
export const CHART_TURNS = ask("chart.open", { rate: 1.25, gain: -4 });

/** The chart called up over a page is put away: the same paper, quicker and lower. */
const CHART_AWAY = ask("chart.open", { rate: 1.5, gain: -9 });

/** What the press of each control is heard by, by its action's key or its name: the first that fits. Null: its cue is heard as it lands, or the picture it turns is. */
const PRESSES: readonly (readonly [RegExp, Ask | null])[] = [
  [/^(play|lay|lift|travel):|^(intro|scene)-continue$|^sheet-close$/, null],
  // A volume answers for itself as it is let go, by the blow it is tried on (packages/shell/src/ui/settings.ts).
  [/^(music|effects)(-|$)/, null],
  // The arm is heard as it lands (beats.tsx, going.ts `leave`): this is the glove on it.
  [/^(endTurn:|(skipCard|leaveRelic|leaveFence|finishStudy)$|mech:train:(road:(on|enough)|buck:pass)$)/, GRIP],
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
  [/^(settings|credits|rules|plan)$/, BOARD_UP],
  [/^board-close$/, BOARD_GOES],
  [/^(sound|speed|motion|labels|record|skin)-/, FLAP_TURNS],
  [/^(deck|take-out-open|sell-open)$/, OPENS],
  [/^map$/, CHART_TURNS],
  [/^drawer-close$/, SHUTS],
  [/^(back|to-title)$/, GOES_BACK],
  [/^(new-(regular|hard)|lesson|continue|done-choosing)$|^(offDuty|mech:train:(road|buck|berth)):?/, GOES_ON],
];
/** An offered card is pressed as a card: what is done with it goes by where it lies. One laid on a carriage is taken off it, and heard as it goes. */
const OFFERED: Readonly<Record<string, Ask>> = { [ZONE.reward]: ask("hand.card"), [ZONE.shop]: ask("hand.pay"), [ZONE.shed]: ask("hand.better") };
const LAID = /^lay:/;

function pressed(on: Touched): Ask | null {
  if (on.kind === "card") return LAID.test(on.zone ?? "") ? null : (OFFERED[on.zone ?? ""] ?? PRESS);
  const its = PRESSES.find(([id]) => id.test(on.id));
  return its === undefined ? PRESS : its[1];
}
/** What a control says as it goes down, and not again as its press is made. A card's face goes down unsaid (packages/shell/src/audio/touch.ts). */
const sinks = (on: Touched, a: Ask | null): boolean => on.kind === "control" && (a === PRESS || a === GRIP);

/** The lever in the hand (lever.tsx), by what is said of it: its grip taken, a tooth its arm has come to, the arm let go of to fall home, and pulled by a key. */
export const LEVER_HEARD = { grip: "lever:grip", tooth: "lever:tooth", falls: "lever:falls", keyed: "lever:keyed" } as const;
const LIFTED: Readonly<Record<string, Ask>> = { [LEVER_HEARD.grip]: GRIP, [LEVER_HEARD.tooth]: ask("lever.notch", { gain: -7 }) };

/** What the page itself moves, by what is said of it (going.ts): what a fight paid is rolled in on its flatcar and that stands, who fell last lands and what comes down after him, her brakes go on, the money gets to the bar, a page that stood still closes on the chart, a slip of what is owed is written, the lever goes over as she goes on from an offer, her card lies on a station's reader, a rider lands on the train and says so, the tallest of them lowest; and the rope of a card that is aimed takes hold, small and quiet, for it does so at every foe it passes. */
const MOVED: Readonly<Record<string, Ask>> = {
  [COMES_HEARD]: ask("flatcar.comes"),
  [CAR_STANDS_HEARD]: ask("flatcar.stands"),
  [HALTS_HEARD]: ask("train.halts", { after: WINS, real: true }),
  [BOOT_HEARD]: ask("lands.boot"),
  [POST_HEARD]: ask("lands.post"),
  ...Object.fromEntries(Object.entries(FOES).map(([foe, { on, rate = 1 }]) => [landsHeard(foe), ask(on === "iron" ? "lands.iron" : "lands.body", { rate })])),
  [PAID_HEARD]: ask("scrip.in"),
  [CLOSES_HEARD]: CHART_TURNS,
  [OWED_HEARD]: ask("hand.mark"),
  [PULLED_HEARD]: ask("lever.drop"),
  [TAGGED_HEARD]: ask("hand.tags"),
  ...Object.fromEntries((Object.keys(RIDER_TALL) as RiderKey[]).flatMap((key) => {
    const [lands, moo] = aboardHeard(key);
    return [[lands, ask("train.couple", { rate: 0.86, gain: -3 })], [moo, ask("cow.moo", { rate: 0.6 + 0.11 / RIDER_TALL[key], gain: 3, after: 90 })]];
  })),
};

/** The lever pulled by its key: heard as a press on a notch is. The page takes a thing said to be lifted for one held until the pointer lets go, and nothing is held here. */
export const pullsByKey = (): void => sayTouch("back", { kind: "control", id: LEVER_HEARD.keyed });

/** The lever takes nothing: a notch that can't be paid, or a key in the still moment after the foes' turn. */
export const takesNone = (): void => sayTouch("refused", { kind: "control", id: LEVER_HEARD.tooth });

/**
 * What opens or shuts with no control pressed: a thing's words, which a finger's tap or a right click holds open, and the
 * rules, opened by a word in them and shut by Escape or a press beside them.
 */
const OPENED: Readonly<Record<string, Ask>> = { "words:open": PRESS, "words:shut": ask("hand.press", { rate: 0.84, gain: -1 }), "rules:open": BOARD_UP, "rules:shut": BOARD_GOES };
const tell = (id: "words:open" | "words:shut" | "rules:open" | "rules:shut"): void => sayTouch("back", { kind: "control", id });

/** A card's sheet that a phone opened only to read is shut: by its mark, or by a press beside it (`e`) that nothing else answers. */
export function putsAway(e?: PointerEvent): void {
  const at = e?.target instanceof Element ? e.target : null;
  if ((thingAt(at)?.on.kind ?? "thing") === "thing" && at?.closest("[data-tip]") == null) tell("words:shut");
}

/** Hears what the shell tells no touch of: its words held open, its rules, and why a card can go nowhere. Called once, with the game's sound. */
export function hearsThePage(): void {
  let held: number | null = null;
  tips.subscribe(() => {
    const open = tips.get();
    const now = open?.pinned === true ? open.id : null;
    if (now === held) return;
    held = now;
    // Once the tap has said all it does: one on a thing that takes no press opens why, and is heard as refused.
    if (now !== null) return void setTimeout(tell, 0, "words:open");
    // Shut by Escape, or by a press that does nothing else, which the page then takes for itself. A press that goes on is
    // heard for what it does, and words a turn of the page takes with it are not heard to go.
    const e = globalThis.event;
    if (e?.type === "keydown") tell("words:shut");
    else if (e?.type === "pointerdown") queueMicrotask(() => e.defaultPrevented && tell("words:shut"));
  });
  let rules = wiki.isOpen();
  wiki.subscribe(() => {
    if (wiki.isOpen() === rules) return;
    rules = !rules;
    tell(rules ? "rules:open" : "rules:shut");
  });
  refusals.subscribe(() => {
    if (refusals.get() !== null) sayTouch("refused", { kind: "control", id: "why" });
  });
}

/** Cards that lie by the dozen, the whole deck of them: the pointer goes over them in silence. */
const MANY: ReadonlySet<string | undefined> = new Set([ZONE.deck, ZONE.remove, ZONE.shed]);
/** So it does over a card to pick, and over a stop of the chart she can't go to next: a sweep to one she can crosses dozens. */
const PASSED = /^(pick-out|upgrade):|^plot-/;

/** Beside each sound's three takes: the same press comes round the same only after fifteen. */
const WANDER = [1, 1.04, 0.975, 1.06, 1.015] as const;
/** Milliseconds: a sweep along a row of things is heard over some of them, and what the hand has just done is heard alone. */
const SWEEP = 60;
const AFTER_ONE = 140;
/** What is refused may be told twice, by the thing and by the words over it, and once more as the card flies home. */
const ONE_NO = 120;
/**
 * How long a press and the change it makes on the page are one move. They come in one breath of the browser, but for a press
 * that turns the page or lays something over it: the page that comes is drawn once the browser has its picture of the one
 * that goes, a second later at the most (packages/shell/src/app/turn.ts).
 */
const ONE_MOVE = { stays: 50, turns: LATEST_MS + 100 } as const;

/** The last page of the run's introduction: left from any before it, the rest is skipped. */
const LAST = `intro:${introScreens(INTRO).length - 1}`;

/** The next picture as it comes: in the opening, or over a page of the run. */
function comes(to: string, model: Model | null): readonly Ask[] {
  const { settings } = model?.shell ?? {};
  const k = settings === undefined ? 1 : levelOf(settings.motion) === "off" ? 0 : speedFactor[settings.speed];
  return k === 0 ? [HOME] : [{ ...PICTURE, rate: k ** -0.5 }, { ...HOME, after: MEETS * k * (to.startsWith("intro:") ? TURNS.leaves : GOES.closes) }];
}

/** A picture of the story gone on from: into the next, or off the last of them to the game. */
function turned(from: string | null, to: string | null, model: Model | null): Ask | readonly Ask[] | null {
  if (from === null || !/^(intro|scene):/.test(from)) return null;
  if (from.startsWith("intro:") && from !== LAST && to?.startsWith("intro:") !== true) return SKIPS;
  return to === null ? GOES_ON : comes(to, model);
}

/** What the page's own state says was done where no control was pressed. A step the run took is its cues'. */
function changed(from: Model, to: Model): Ask | null {
  // UNDO is a step back that the shell says in words, to a screen reader: nothing else on the page tells it from a step.
  if (to.shell.revision !== from.shell.revision) return to.shell.undoDepth < from.shell.undoDepth && to.shell.announce[0]?.startsWith("Taken back") === true ? TAKES_BACK : null;
  if (to.shell.drawer !== from.shell.drawer) {
    const board = ON_BOARD.has(to.shell.drawer ?? from.shell.drawer);
    if (to.shell.drawer === CONTROL.map) return CHART_TURNS;
    if (to.shell.drawer === null && from.shell.drawer === CONTROL.map) return CHART_AWAY;
    return to.shell.drawer === null ? (board ? BOARD_GOES : SHUTS) : board ? BOARD_UP : OPENS;
  }
  if (to.removing !== from.removing) return to.removing === undefined ? SHUTS : OPENS;
  return null;
}

/**
 * What a step did, at Instant: no cue of it is heard there (packages/shell/src/audio/player.ts), so a card played, laid or
 * taken off a carriage and a stop gone to are heard as the page shows them done. A turn ended has its grip.
 */
function atOnce(from: Model, to: Model): Ask | null {
  if (to.shell.settings.speed !== "instant" || to.shell.revision <= from.shell.revision) return null;
  if (kindOf(from) === "chart") return kindOf(to) === "chart" ? null : ask("lever.notch");
  if (from.obs?.fight == null) return null;
  // The last card played wins the fight. One that goes on may have set its sight on another foe, which is heard for itself (audio.ts).
  if (to.obs?.fight == null) return ask("card.play");
  const [more, held] = [to.obs.lays.length - from.obs.lays.length, new Set(presentedHand(to)?.hand.map((c) => c.uid))];
  if (more !== 0) return more > 0 ? ask("train.lay") : ask("hand.back");
  return presentedHand(from)?.hand.some((c) => !held.has(c.uid)) === true ? ask("card.play") : null;
}

/** The shell says `over` of a thing the keys' focus comes to as well, from within the browser's own event for it. */
const byFocus = (): boolean => globalThis.event?.type === "focusin";

/** The hand, on a clock in ms: `touch` answers each touch of the page, `page` each turn from one to another, `over` each change of what lies over it, `model` each other change. `focused`: the thing told of now is come to by the keys' focus. */
export function hand(now: () => number, focused: () => boolean = byFocus) {
  /** Until when a change of the page is the last press's, which has been heard; one press makes one change. */
  let its = Number.NEGATIVE_INFINITY;
  let quiet = Number.NEGATIVE_INFINITY;
  let n = 0;
  /** The step the page stands on, and the card the hand has lifted since. */
  let step = -1;
  let up: { readonly card: string; readonly step: number } | null = null;
  /** The card lifted, until it is put back or a step is taken with it: one that comes back without it was sent home by an UNDO, which is heard for itself. */
  let lifted: string | null = null;
  let refused = Number.NEGATIVE_INFINITY;
  /** The page as it was last drawn, where that is known. */
  let last: Model | null = null;
  /** The drawer that is open. */
  let drawer: string | null = null;
  const wander = (a: Ask): Ask => ({ ...a, rate: (a.rate ?? 1) * WANDER[n++ % WANDER.length]! });
  const of = (what: Touch, on: Touched): Ask | null => {
    switch (what) {
      case "over":
        // What the keys' focus comes to is seen, by its ring.
        return focused() || now() < quiet || (on.kind === "card" && MANY.has(on.zone)) || PASSED.test(on.id) ? null : wander(ask("hand.over"));
      case "down":
      case "press": {
        // The sign of a drawer that is open shuts it, and the chart's does nothing where the chart is the page.
        if (on.id === CONTROL.map && drawer !== CONTROL.map && last !== null && mapIsPage(last)) return null;
        const a = on.id === "drawer-close" && ON_BOARD.has(drawer) ? BOARD_GOES : on.id === CONTROL.map && drawer === CONTROL.map ? CHART_AWAY : pressed(on);
        if (sinks(on, a) !== (what === "down")) return null;
        return a === PRESS ? wander(a) : a;
      }
      case "lift":
        if (on.kind === "card") lifted = on.id;
        return on.kind === "card" ? wander(ask("hand.lift")) : (LIFTED[on.id] ?? PRESS);
      case "back":
        if (on.kind === "card") {
          const its = on.id === lifted && now() >= refused;
          lifted = null;
          return its ? wander(ask("hand.back")) : null;
        }
        if (on.id === LEVER_HEARD.keyed) return ask("hand.grip");
        if (MOVED[on.id] !== undefined) return MOVED[on.id]!;
        // The arm falls home and lies down there, as it does when a turn has played out.
        return on.id === LEVER_HEARD.falls ? ask("lever.drop", { after: FALLS_HOME_MS, real: true, gain: -10, rate: 0.9 }) : null;
      case "refused": {
        const again = now() < refused;
        refused = now() + ONE_NO;
        return again ? null : ask("hand.no");
      }
    }
  };
  /** The page has changed, and says `a` where no press was heard to do it. */
  const alone = <A extends Ask | readonly Ask[] | null>(a: A): A | null => {
    const pressed = now() < its;
    its = Number.NEGATIVE_INFINITY;
    return pressed ? null : a;
  };
  return {
    touch: (what: Touch, on: Touched): Ask | null => {
      const opened = on.kind === "control" ? OPENED[on.id] : undefined;
      const a = opened === undefined ? of(what, on) : now() < refused ? null : alone(opened);
      if (opened === undefined && what !== "over" && what !== "down") up = what === "lift" && on.kind === "card" ? { card: on.id, step } : null;
      // What went down with a sound makes its change as the press is made.
      const did = a ?? (what === "press" && sinks(on, pressed(on)) ? pressed(on) : null);
      if (did === null) return null;
      if (what !== "over") its = now() + (what === "press" && did.sound !== PRESS.sound ? ONE_MOVE.turns : ONE_MOVE.stays);
      quiet = now() + (what === "over" ? SWEEP : AFTER_ONE);
      return a;
    },
    /** `to`: the page it turned to, or null where the game shows none of its own. */
    page: (to: Model | null): Ask | null => {
      const from = last;
      last = to;
      lifted = null;
      if (to !== null) step = to.shell.revision;
      return alone(from === null || to === null ? null : atOnce(from, to));
    },
    over: (from: string | null, to: string | null, model: Model | null = null): Ask | readonly Ask[] | null => {
      last = null;
      return alone(turned(from, to, model));
    },
    model: (from: Model, to: Model): Ask | null => {
      last = to;
      drawer = to.shell.drawer;
      step = to.shell.revision;
      if (step !== from.shell.revision) lifted = null;
      // The press that turns the sound on was told while it was off: the first thing it lets through is its own answer.
      if (!from.shell.settings.sound && to.shell.settings.sound) return FLAP_TURNS;
      // Dragged out over the open field and let go there, a card that could be for either of two foes is put down in its
      // row again and stands ready: it was never out of the hand, and only the page says that it lies there.
      const stands = to.aim !== null && to.aim !== from.aim && up?.card === String(to.aim) && up.step === from.shell.revision && step === from.shell.revision;
      const a = stands ? wander(ask("hand.back")) : (changed(from, to) ?? atOnce(from, to));
      return a === null && step === from.shell.revision ? null : alone(a);
    },
  };
}
