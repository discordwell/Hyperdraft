// The room of SCP-3125 gives way (2026-12-25, as asked, BRIEF 5.168: “for the rest of the fight the world will occasionally
// flicker to show 3125's horrible native dimension. I loved the grey man screen-darkening effect; this is going to be kinda
// like that!”). From its second fight's beginning on, at uneven moments and always as a limb comes or strikes, the walls are
// gone for a fifth to half a second: there is its own place, all of it, and its eye on him (skin/own-place.ts). As in the Grey
// Man's dark one figure is left, he; and what hangs from it. Everybody and everything else is gone, his cage first of all, and
// so is every sound of the room. What the player reads stays as it is: plates, signs, cards, END TURN.
//
// Never more than three times in a second, and with motion off never: there it is one slow change, as a limb comes.

import { useLayoutEffect, useRef } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { ownStage } from "../../../packages/shell/src/cinema/available.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { BOSSES_LATER } from "./acts.ts";
import { run } from "./door.tsx";
import { OPENS } from "./last-opens.ts";
import { closing, heldNow } from "./script-shots.ts";
import { HERO, type Model, thingFigure } from "./shape.tsx";
import { ease } from "./skin/foe-pose.ts";
import { DESK_ROOM, HATCH, RUTH_AT } from "./skin/room-acts.ts";
import { cornerNow, roomIs, thereIs } from "./skin/whole-now.ts";
import type { FightLayout } from "./table.tsx";
import { DESK, cageOf, pageObs, standing } from "./table.tsx";

/** One time the room gives way, in ms: how long all of it lasts, and in the first of two that follow each other, how long the first is and how long the room is back between them. */
export type Blink = { readonly for: number; readonly first?: number; readonly slow?: true };
/** How long the room is there again between two (asked for so of the Grey Man, 2026-12-23: a light between two darks stays on at least 120 ms, or does not come on at all). */
const BACK = 130;
/** The slow one, with nothing else moving: how long it comes, stands and goes. */
const SLOW = { comes: 900, stands: 700, goes: 1100 } as const;
/** From one of these to the next, ms: never the same twice running, and never two in a second but where one is a double. */
const APART = { least: 5000, most: 14000, close: 1100 } as const;
/** When it gives way for a limb that comes, for one that strikes and for the number that turns, after each begins. */
const AFTER = { comes: 60, strikes: 210, turns: OPENS.field.turns } as const;

/** How much of its own place is there `ms` into one, 0 to 1; null once it is over. Pure. */
export function givesAt(b: Blink, ms: number): number | null {
  if (b.slow === true) {
    const { comes, stands, goes } = SLOW;
    return ms >= comes + stands + goes ? null : 0.92 * ease(ms, 0, comes) * (1 - ease(ms, comes + stands, comes + stands + goes));
  }
  if (b.first === undefined) return ms < b.for ? 1 : null;
  return ms < b.first ? 1 : ms < b.first + BACK ? 0 : ms < b.for ? 1 : null;
}
/** One of them by a throw of three dice: a fifth to half a second in all, one in three of them a double. */
export const blinkBy = (long: number, twice: number, first: number): Blink => (twice < 0.34 ? { first: 60 + 50 * first, for: 330 + 170 * long } : { for: 200 + 230 * long });
/** How long till the next. */
export const nextIn = (dice: number): number => APART.least + (APART.most - APART.least) * dice;

/** How near its eye is on each turn of the fight: from the first limb on it comes nearer, and at last there is nothing else. */
export const nearOn = (turn: number): 0 | 1 | 2 => (turn < 4 ? 0 : turn < 6 ? 1 : 2);

const IN_IT = "data-in-its-place";
/** What is his, and not in its place: his cage and his cells, his camera. Their numbers and prices stay. */
const GONE = ["[data-open-cage] > span", "[data-cell-drawn]", "[data-cell-left]", "[data-camera]", "[data-in-front]"].map((x) => `[${IN_IT}] ${x}`).join(", ") + " { visibility: hidden !important }";

/** Whether the room may give way now: in its second fight, from its opening to the last thing the machine asks, with nothing told that has the camera to itself. */
function mayGive(m: Model): boolean {
  const gate = cageOf(pageObs(m))?.gate;
  return gate?.beastMode === true && gate.stage === "script" && gate.turn <= 7 && closing(m) === null && heldNow(m) === null && m.told?.opens === undefined;
}

export function GivesWay(props: { readonly m: Model; readonly l: Pick<FightLayout, "stage" | "stands"> }) {
  const { m, l } = props, store = useStore(), settings = useSnap().shell.settings;
  const off = levelOf(settings.motion) === "off", pace = Math.max(0.05, speedFactor[settings.speed]);
  const at = useRef<HTMLElement>(null);
  const gate = cageOf(pageObs(m))?.gate, room = gate?.stage === "part" || gate?.stage === "script", again = gate?.beastMode === true;
  // What the stage is told of him, as it draws.
  const him = l.stands.get(HERO);
  if (room && him !== undefined) {
    const u = 5 / l.stage.h, desk = l.stands.get(thingFigure(standing(m).find((e) => e.enemy === BOSSES_LATER.enemies.terminal)?.uid as unknown as number ?? DESK));
    // The hatch she comes in by, in the measure the computer is drawn in (packages/shell/src/cinema/stage.tsx `UNIT`, `MIDDLE`).
    const by = desk === undefined ? 0 : (0.92 * desk.height) / (DESK_ROOM.high[1] - DESK_ROOM.low[1]), middle = (DESK_ROOM.high[1] + DESK_ROOM.low[1]) / 2;
    const hatch = desk === undefined ? null : { x: (desk.feet.x + RUTH_AT.hatch.x * by - l.stage.x - l.stage.w / 2) * u, y: (l.stage.y + l.stage.h / 2 - desk.feet.y + 0.53 * desk.height + (RUTH_AT.hatch.y + HATCH.up - middle) * by) * u, w: HATCH.w * by * u, h: HATCH.h * by * u };
    // Once her finger has been on the key its eye is out, and one is no longer sure that there is anything behind the gap.
    roomIs({ hatch, seen: again && !(gate.turn > 7 && closing(m) === null), again, him: { x: (him.feet.x - l.stage.x - l.stage.w / 2) * u, y: (l.stage.y + l.stage.h / 2 - him.feet.y + 0.72 * him.height) * u, h: him.height * u } });
  }
  const now = useRef({ m, off, pace });
  now.current = { m, off, pace };
  const ends = useRef<(() => void) | null>(null), last = useRef(-Infinity), nth = useRef(0), next = useRef(0);

  /** The room gives way, from here on. */
  const gives = (b: Blink, after = 0): void => {
    // Where the page draws no 3D there is no other place to show (a browser that cannot, or that lost it).
    if (!ownStage() || store.clock.now() + after - last.current < APART.close) return;
    ends.current?.();
    last.current = store.clock.now() + after;
    next.current = last.current + nextIn(Math.random());
    const n = ++nth.current, near = nearOn(cageOf(pageObs(now.current.m))?.gate?.turn ?? 2), page = at.current?.closest("[data-region=fight]") ?? null;
    let was: number | null = 0, heard = false;
    const show = (level: number, ms: number): void => {
      thereIs(level === 0 ? null : { level, near, ms, nth: n });
      if (page !== null) page.toggleAttribute(IN_IT, level > 0 && b.slow !== true);
      store.stageApi?.draw();
    };
    const stop = run(store.clock, (real) => {
      const ms = real - after, level = ms < 0 ? 0 : givesAt(b, ms);
      // With motion off nothing is taken from the ear either (as asked, 2026-12-25).
      if (ms >= 0 && !heard && b.slow !== true) {
        heard = true;
        store.send({ kind: "local", msg: { t: "heard", what: "gives", step: b.for } });
      }
      if (level === null) {
        if (was !== null) show(0, 0);
        was = null;
        return false;
      }
      if (level > 0 || was !== level) show(level, ms);
      was = level;
      return true;
    });
    ends.current = () => {
      stop();
      show(0, 0);
      ends.current = null;
    };
  };
  useLayoutEffect(() => () => { ends.current?.(); thereIs(null); }, []);

  // A limb comes, and all that are loose strike.
  const limbs = standing(m).filter((e) => e.enemy === BOSSES_LATER.enemies.spider).length, came = useRef(limbs);
  useLayoutEffect(() => {
    const more = limbs > came.current;
    came.current = limbs;
    if (!more || !again || m.told === null) return;
    if (off) gives({ for: 0, slow: true });
    else gives(blinkBy(0.6, 1, 0), AFTER.comes * pace);
  }, [limbs]);
  const strikes = again && !off && m.told?.strikes !== undefined && m.told.strikes !== HERO ? m.told.strikes : null, struck = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (strikes !== null && struck.current === null) gives(blinkBy(0.2, 1, 0), AFTER.strikes * pace);
    struck.current = strikes;
  }, [strikes]);
  // The number beside its sign turns from 1 to 2 (last-opens.ts).
  const turns = !off && m.told?.opens?.on === "field";
  useLayoutEffect(() => { if (turns) gives({ for: 260 }, AFTER.turns * pace); }, [turns]);
  // And by itself, whenever it likes.
  const free = !off && again && mayGive(m);
  useLayoutEffect(() => {
    if (!free) return;
    next.current = store.clock.now() + nextIn(Math.random());
    return run(store.clock, () => {
      if (store.clock.now() < next.current) return true;
      // Not under a page that lies over the fight, nor in a window nobody looks at.
      if (document.hidden || document.querySelector("[role=dialog]") !== null) next.current = store.clock.now() + 2000;
      else gives(blinkBy(Math.random(), Math.random(), Math.random()));
      return true;
    });
  }, [free, store]);
  // The one time in a fight that the little window on the sleeping screen goes exactly into its corner is heard (skin/computer.ts).
  useLayoutEffect(() => {
    if (!room || off) return;
    let was = false;
    return run(store.clock, () => {
      const is = cornerNow();
      if (is && !was) store.send({ kind: "local", msg: { t: "heard", what: "corner" } });
      was = is;
      return true;
    });
  }, [room, off, store]);
  if (!room) return null;
  return <i ref={at} aria-hidden="true" style={{ display: "none" }}><style>{GONE}</style></i>;
}
