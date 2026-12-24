// How far a figure of the 3D stage is drawn round the place it stands on, as a fight draws it: measured on the figure
// itself, with no picture taken.

import * as THREE from "three";
import { game } from "../../content/index.ts";
import { keyOf, staysIn } from "../../mechanics/cage/foes/index.ts";
import { figureAir, look } from "../art.tsx";
import type { Stance } from "../skin/foe-acts.ts";
import { DOORMAN_READY, READY, stanced } from "../skin/foe-acts.ts";
import { inFight } from "../skin/theatre.tsx";

/** What the 3D stage draws of a figure's height, and how far over its feet its middle is (packages/shell/src/cinema/stage.tsx `UNIT`, `MIDDLE`). */
export const UNIT = 0.92;
export const MIDDLE = 0.53;
/** Held still, and through its sway and its breath. */
const TIMES = [0, 0.7, 1.3, 1.9, 2.6, 3.3, 4] as const;
/**
 * It goes into how it stands from the first moment it moves (skin/cast.ts `into`), so it moves once before it is measured.
 * Regression (seen on the page, 2026-12-24): measured on its way down, SCP-096 sat sobbing in a ring twice its height.
 */
const SETS_OUT = 0.2;

/** In its own heights: left and right of its feet, and over them. */
export type Drawn = { readonly left: number; readonly right: number; readonly up: number };
const known = new Map<string, Drawn>();

/** How far it is drawn at the most, standing as its art key says. */
export function drawnOf(art: string): Drawn {
  const was = known.get(art);
  if (was !== undefined) return was;
  const { root, animate } = inFight(art);
  const built = { at: root.position.clone(), turn: root.quaternion.clone(), size: root.scale.clone() };
  const all = new THREE.Box3();
  for (const t of TIMES) {
    root.position.copy(built.at);
    root.quaternion.copy(built.turn);
    root.scale.copy(built.size);
    animate(t, 0, 0);
    root.updateMatrixWorld(true);
    all.union(new THREE.Box3().setFromObject(root, true));
    if (t === 0) animate(SETS_OUT, 0, 0);
  }
  const drawn = { left: -all.min.x * UNIT, right: all.max.x * UNIT, up: MIDDLE + all.max.y * UNIT };
  known.set(art, drawn);
  return drawn;
}

/** How a thing stands in the row by its own rule (table.tsx `stanceOf`), beside how it stands before a blow (`READY`). */
const BY_RULE: Readonly<Record<string, readonly Stance[]>> = {
  hands: ["holds"], clerk: ["snaps"], copy: ["apes"], vents: ["hides"], kennel_dog: ["listens"], head: ["order"], big_moth: ["leans"], spider: ["thins"],
  scp_2006: ["seen_it"], scp_1471: ["lays_by"], scp_939: ["hears"], scp_3199: ["egg"], scp_096: ["sobs", "seen"], scp_173: ["watched"], scp_035: ["fell"], scp_049: ["writes"], scp_106: ["in_wall"], scp_914: ["ajar", "gapes", "fine", "veryFine", "rough", "coarse"],
  gate_one: Object.values(DOORMAN_READY), gate_two: Object.values(DOORMAN_READY), gate_chains: Object.values(DOORMAN_READY), gate_fire: Object.values(DOORMAN_READY),
};

const up2 = (n: number): number => Math.ceil(Math.round(n * 1e4) / 100) / 100;
/** The box of a figure's art key as `CAST_DRAWN` has it: rounded up, so no part is left out. */
const boxOf = (art: string): readonly [number, number, number] => {
  const { left, right, up } = drawnOf(art);
  return [up2(left), up2(right), up2(up)];
};
/** Every figure of the row that has a second art key for as long as it is up off the floor, or on its feet (table.tsx `sceneWith`). */
const STANDS_UP = ["extra_dog"];
/**
 * What `CAST_DRAWN` says, measured: every figure at rest and as its next move, its own rule or its sleep has it stand; and
 * as its rule and its move have it together, where that is more than both, or much less.
 */
export function measured(): Readonly<Record<string, Readonly<Record<string, readonly [number, number, number]>>>> {
  const all: Record<string, Record<string, readonly [number, number, number]>> = {};
  // One that stays in the cage is drawn there and never in the row.
  for (const id of Object.keys(game.content.enemies).filter((x) => !staysIn(x))) {
    const key = keyOf(id), of = look.figureArt(id), ready = READY[key] ?? [], moves = typeof ready === "string" ? [ready] : Object.values(ready), rules = BY_RULE[key] ?? [];
    for (const art of [of, ...(figureAir(of) > 0 || STANDS_UP.includes(key) ? [`${of}_up`] : [])]) {
      const boxes: Record<string, readonly [number, number, number]> = (all[art] ??= { rest: boxOf(art) });
      for (const so of [...moves, ...rules, "sleeps" as const]) boxes[so] = boxOf(stanced(art, so));
      for (const rule of rules) for (const move of moves) {
        const both = boxOf(stanced(art, rule, move));
        if (rule !== move && both.some((n, i) => ((past) => past > 0.02 || past < -0.1)(n - Math.max(boxes[rule]![i]!, boxes[move]![i]!)))) boxes[`${rule}+${move}`] = both;
      }
    }
  }
  return all;
}
