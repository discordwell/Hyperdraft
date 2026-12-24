// Family `lights` (A3 r1; part P-lamplight): the lamplight road's new ops (synthesis 12.2 S35, S39's reveal) and the
// port's verb that shows every foe's move. The `light` op, what is lit and the leaf's price of a light stay in work.ts
// and value.ts (P-roads); counting lights is family `counts` (S10).
//
// Night Eyes fires in the Work, which comes at the end of Wren's turn, after the row is laid: a move shown "this turn"
// would show only while the foes act, too late to answer. So what it shows stays shown for the rest of the fight, as a
// light's does (A3 r1 P-lamplight, 2026-12-12; the decided "this turn" in content/pool/skeleton.ts read as the Work
// makes it).

import type { EncSim } from "../../../../../packages/core/src/index.ts";
import type { Built, CourseCardData, CourseState, HeldLight } from "../../types.ts";
import { COURSE } from "../../types.ts";
import { sizeAt } from "../tiers.ts";
import { isLight, isWall, lightStands, onCourse, works } from "./counts.ts";
import { is } from "./family.ts";
import type { Family, PortSlice } from "./family.ts";
import { gain } from "./walls.ts";

/**
 * The course's state with the mark Night Eyes leaves: every foe's move shows for the rest of the fight. The field is
 * `CourseState.revealed` once the integrator adds it to types.ts (the contract's); until then this file alone reads and
 * writes it.
 */
type Revealed = CourseState & { revealed?: true };

/**
 * Whether Night Eyes has shown every foe's move in this fight: the course's `intentHidden` (course/index.ts) hides no
 * intent while it holds, as no intent is hidden while a light stands.
 */
export const revealed = (c: CourseState): boolean => (c as Revealed).revealed === true;

// ---- a light a foe takes (2026-12-22, course/foes) -------------------------------------------------------------------

/** A light is set, or a wall is given one: it is the newest now. */
export function lightSet(c: CourseState, uid: number): void {
  c.lightsSet = [...(c.lightsSet ?? []).filter((u) => u !== uid), uid];
}

/** Wren's lights by when each was set, the newest first; a wall that holds a Lamp Niche's light is one. A light of a fight saved before the order was kept is older than any set since. */
export function lightsByAge(c: CourseState, data: (card: string) => CourseCardData): Built[] {
  const age = (b: Built): number => c.lightsSet?.indexOf(b.uid) ?? -1;
  return c.built.filter((b) => lightStands(b, data)).reverse().sort((a, b) => age(b) - age(a));
}

/** Whether a light is all a thing is: a foe takes it whole. A wall and a Cairn stay where they stand, and their light goes out. */
const onlyLight = (d: CourseCardData): boolean => isLight(d) && d.feeds === undefined && !isWall(d);

/** A foe takes a light: a thing leaves the course and is out of the fight while it is held, a wall or a Waymark goes dark. */
export function takeLight(c: CourseState, data: (card: string) => CourseCardData, light: Built): HeldLight {
  const d = data(light.card);
  if (onlyLight(d)) {
    c.built.splice(c.built.indexOf(light), 1);
    return { uid: light.uid, thing: { ...light } };
  }
  if (isLight(d)) light.dark = true;
  else delete light.lamp;
  return { uid: light.uid, thing: null };
}

/** A light a foe held is Wren's again at once: beside the course, or on the thing it was part of. False when that thing has gone. */
export function giveLight(c: CourseState, data: (card: string) => CourseCardData, held: HeldLight): boolean {
  if (held.thing === null) {
    const on = c.built.find((b) => b.uid === held.uid);
    if (on === undefined) return false;
    if (isLight(data(on.card))) delete on.dark;
    else on.lamp = true;
  } else {
    const first = c.built.findIndex((b) => b.at >= 0);
    c.built.splice(first === -1 ? c.built.length : first, 0, { ...held.thing, at: -1, width: 0 });
  }
  lightSet(c, held.uid);
  return true;
}

/**
 * The blocks beside a card on blocks `b` to `end`: the one before it and the one after it, on the course. A thing beside
 * the course (`b` -1) has none.
 */
const besideBlocks = (b: number, end: number, len: number): number[] => (b < 0 ? [] : [b - 1, end + 1].filter((x) => x >= 0 && x < len));

export const LIGHT_OPS: Family<"spread" | "reveal" | "lampWalls"> = {
  spread: {
    part: "P-lamplight",
    fields: { at: is.word("next") },
    // The Work reads the mark for the block's every fire (work.ts `fire`: its `foes` names every foe there), so a Swing
    // Through after Cast the Light makes the next card strike every foe twice.
    fire: (op, x) => {
      for (const b of x.reach(op.at, x.end)) x.w.spread[b] = true;
    },
    words: (op) => (op.at === "next" ? "whatever the next card does to a foe, it does to every foe" : "every card to the right does to every foe whatever it does to one"),
    // No card that stands holds it: a move's worth is what its Work did, which the leaf already reads.
    worth: () => 0,
    scales: () => [],
  },
  reveal: {
    part: "P-lamplight",
    fields: {},
    fire: (_op, x) => {
      x.port.reveal();
      x.port.emit("revealed", x.port.foes().length, { card: x.s.uid, block: x.b });
    },
    words: () => "every foe's next move shows for the rest of the fight",
    // No card that stands holds it; what a shown move is worth is the next turn's play, which the leaf does not see.
    worth: () => 0,
    scales: () => [],
  },
  // A4 r3 (2026-12-19; LN468, the owner's example, built as given: "lamp niche makes it that adjacent walls gain a
  // persistent light (instead of staying)"; LN479): the walls on the blocks beside it each hold a light for the rest of
  // the fight, while they stand, and the niche itself keeps no block. A wall standing beside it takes the light as the
  // niche fires; a wall laid on the block after it in the same Work takes it as the Work builds it (work.ts `build`), so
  // "Wall, Lamp Niche, Wall" lights both. The light is the wall's (`Built.lamp`): it counts in the lights lit while the
  // wall stands, goes dark while it lies flat, and goes with it when it breaks or is thrown down. 2026-12-22: both walls
  // are lit before either gains, so each counts the other's light.
  lampWalls: {
    part: "P-lamplight",
    fields: { size: is.size },
    fire: (op, x) => {
      const each = sizeAt(x.r.t, op.size, x.tier);
      const walls: Built[] = [];
      let lit = 0;
      for (const nb of besideBlocks(x.b, x.end, x.c.len)) {
        const wall = x.c.built.find((t) => works(t) && t.at >= 0 && t.at <= nb && nb < t.at + t.width && isWall(x.r.data(t.card)));
        if (wall !== undefined) {
          walls.push(wall);
          if (wall.lamp !== true) {
            wall.lamp = true;
            lightSet(x.c, wall.uid);
            lit++;
          }
        } else if (nb > x.end) x.w.lampAt[nb] = { card: x.s.uid, each };
      }
      if (lit > 0) x.port.emit("lamped", lit, { card: x.s.uid, block: x.b });
      for (const wall of walls) if (onCourse(wall) && !x.port.over()) gain(x, wall, each * x.count("light"));
    },
    words: (op, s) => `the walls beside it hold a light for as long as they stand, and each gains ${s.n(op.size)} health for each light lit`,
    // A move: what it did is the Work's, and the leaf prices the lit walls as lights standing (value.ts `lightWorth`).
    worth: () => 0,
    scales: () => [],
  },
};

/** The real port's light verb (port.ts joins it): it marks the course, and the course's `intentHidden` reads the mark (`revealed`). */
export const lightPort = (es: EncSim): PortSlice<"reveal"> => ({
  reveal: () => {
    const c = es.enc.mech?.[COURSE] as unknown as Revealed | undefined;
    if (c !== undefined) c.revealed = true;
  },
});
