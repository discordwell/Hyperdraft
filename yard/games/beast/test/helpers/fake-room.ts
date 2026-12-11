// A fake room for the press (types.ts `PressPort`): a few things with a nerve, the nerve each has left, a strain and a
// class, and a log of every call the press makes on the port. The press unit's tests play the pen's rules on it with no
// engine (synthesis 19.1, 2: "every promise of the pen is proved on it first"). A thing's Fright reads as the real port
// reads it: its nerve less the nerve it has left, plus its panic in `pen.past`.

import { PEN_TUNING } from "../../mechanics/pen/tuning.ts";
import { emptyPen } from "../../mechanics/pen/press.ts";
import type { PenEvent, PenState, PenTuning, PressPort, ThingClass, ThingView } from "../../mechanics/types.ts";
import { key } from "../../mechanics/types.ts";

/** A thing as a test writes it. `fright` may run past `nerve`: the rest is its panic. */
export type ThingSpec = {
  readonly enemy?: string;
  readonly nerve: number;
  readonly strain: number;
  readonly fright?: number;
  readonly cls?: ThingClass;
  readonly porter?: boolean;
};

/** A thing in the room: what the port reports and what the press did to it. */
export type FakeThing = {
  readonly uid: number;
  readonly enemy: string;
  readonly nerve: number;
  left: number;
  readonly strain: number;
  readonly cls: ThingClass;
  readonly porter: boolean;
  /** Lost its next move (core `hesitate`). */
  held: boolean;
  riled: boolean;
  /** The halves of its shown hit a burst riled it by: 1 at a fight's first burst, 2 at its second (S21). */
  riledHalves: number;
  shaken: boolean;
};

/** One public event of the pen, as the port was given it. */
export type Emitted = { readonly ev: PenEvent; readonly n: number; readonly foe?: number };

export type Room = {
  readonly pen: PenState;
  readonly port: PressPort;
  /** The things still on the board, in board order. */
  readonly board: FakeThing[];
  /** Each batch the press caged, in order. */
  readonly caged: number[][];
  readonly events: Emitted[];
  /** The thing with this uid, on the board or caged. */
  readonly thing: (uid: number) => FakeThing;
  /** A thing's Fright as the port reads it. */
  readonly fright: (uid: number) => number;
  /** Every event of one name. */
  readonly said: (ev: PenEvent) => Emitted[];
};

/** The draft tuning: `PEN_TUNING`, with a test's changes over it. */
export const tuning = (over: Partial<PenTuning> = {}): PenTuning => ({ ...PEN_TUNING, ...over });

/** A pen as a fight starts, with a test's changes over it. */
export const penWith = (over: Partial<PenState> = {}): PenState => ({ ...emptyPen(0), ...over });

/**
 * A room of `specs`, uids from 1 in order. `inside` names the uids already behind the door. The room shares `pen` with
 * the press, so a thing written past its nerve starts with that panic in `pen.past`.
 */
export function fakeRoom(pen: PenState, specs: readonly ThingSpec[], inside: readonly number[] = []): Room {
  const all: FakeThing[] = specs.map((s, i) => {
    const fright = s.fright ?? 0;
    const uid = i + 1;
    if (fright > s.nerve) pen.past[key(uid)] = fright - s.nerve;
    return {
      uid, enemy: s.enemy ?? `thing${uid}`, nerve: s.nerve, left: s.nerve - Math.min(fright, s.nerve), strain: s.strain,
      cls: s.cls ?? "safe", porter: s.porter ?? false, held: false, riled: false, riledHalves: 0, shaken: false,
    };
  });
  pen.inside.push(...inside);
  const board = [...all];
  const caged: number[][] = [];
  const events: Emitted[] = [];
  const thing = (uid: number): FakeThing => {
    const x = all.find((t) => t.uid === uid);
    if (x === undefined) throw new Error(`no thing ${uid}`);
    return x;
  };
  const onBoard = (uid: number): FakeThing => {
    const x = board.find((t) => t.uid === uid);
    if (x === undefined) throw new Error(`thing ${uid} is not on the board`);
    return x;
  };
  const fright = (uid: number): number => {
    const x = thing(uid);
    return x.nerve - x.left + (pen.past[key(uid)] ?? 0);
  };
  const view = (x: FakeThing): ThingView => ({
    uid: x.uid, enemy: x.enemy, nerve: x.nerve, fright: fright(x.uid), strain: x.strain, cls: x.cls, porter: x.porter,
  });
  const port: PressPort = {
    things: () => board.map(view),
    loseNerve: (uid, n) => {
      const x = onBoard(uid);
      const took = Math.max(0, Math.min(n, x.left));
      x.left -= took;
      return took;
    },
    restoreNerve: (uid, left) => {
      const x = onBoard(uid);
      x.left = Math.min(x.nerve, left);
    },
    hold: (uid) => {
      onBoard(uid).held = true;
    },
    rile: (uid, halves) => {
      const x = onBoard(uid);
      x.riled = true;
      x.riledHalves = halves;
    },
    shake: (uid, on) => {
      onBoard(uid).shaken = on;
    },
    cage: (uids) => {
      for (const u of uids) board.splice(board.indexOf(onBoard(u)), 1);
      caged.push([...uids]);
    },
    emit: (ev, n, foe) => {
      events.push(foe === undefined ? { ev, n } : { ev, n, foe });
    },
  };
  return { pen, port, board, caged, events, thing, fright, said: (ev) => events.filter((e) => e.ev === ev) };
}
