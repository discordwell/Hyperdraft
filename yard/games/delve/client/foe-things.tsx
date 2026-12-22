// What a foe has of its own on Wren's course, over the blocks and under the marks (2026-12-22, the foes' round): the
// Stone Hound's head over its block, a stone let fall on one. Where each is comes from the course as the page sees it
// (`CourseView.foes`, `blocks[].stone`); while a turn is replayed, what the foe has done so far moves it (`DelveView.signs`).
// They take no press and say nothing: the signs do (signs.tsx).

import type { FoeSign } from "../mechanics/types.ts";
import { at as place } from "../../../packages/shell/src/ui/place.ts";
import type { CourseView } from "./shape.tsx";
import { foeThing, type FoeThing } from "./skin/foe-things.ts";
import { blockAt, cellAt, type FightLayout } from "./table.tsx";

/** A cell of a thing's model, of a block's width: a thing is as coarse as the foe it came from. */
const CELL = .026;

type Layer = "behind" | "front";
/** One thing: what it is, whose, the block it is over, and where its foot stands, in blocks from the cell's left and from `from` down. */
type Thing = { readonly key: string; readonly thing: FoeThing; readonly block: number; readonly layer: Layer; readonly x: number; readonly y: number; readonly from: "cell" | "face"; readonly over?: boolean };

/** The blocks a foe's head is over: the marks of each stand from its left. */
export const headsOver = (course: Pick<CourseView, "foes">): ReadonlySet<number> => new Set(course.foes.flatMap((f) => (f.ask === "hound" && f.at !== undefined ? [f.at] : [])));

/**
 * Every thing of the foes' on the course now. `covered`: the blocks a laid card lies over. `signs`: what the foes have
 * done so far in the turn being replayed.
 */
export function thingsOn(course: Pick<CourseView, "foes" | "blocks">, covered: ReadonlySet<number>, signs: readonly FoeSign[]): readonly Thing[] {
  const heads = course.foes.flatMap((f): Thing[] => {
    if (f.ask !== "hound" || f.at === undefined || f.at >= course.blocks.length) return [];
    const at = f.at;
    // It looks over what is there from behind it, and comes down over it with its teeth.
    const high = covered.has(at) || course.blocks[at]!.stands !== null;
    const bites = signs.some((s) => s.foe === f.uid && s.kind === "bite");
    const where = high ? ({ from: "cell", y: bites ? .62 : .27 } as const) : ({ from: "face", y: bites ? .3 : .15 } as const);
    return [{ key: `head-${f.uid}`, thing: bites ? "hound-bites" : "hound", block: at, layer: bites ? "front" : "behind", x: bites ? .66 : .74, ...where, ...(bites ? { over: true } : {}) }];
  });
  const last = (block: number): FoeSign["kind"] | undefined => signs.filter((s) => (s.kind === "stone" || s.kind === "breaks") && "block" in s.on && s.on.block === block).at(-1)?.kind;
  const stones = course.blocks.flatMap((b): Thing[] => {
    const now = last(b.at);
    return now === "stone" || (b.stone === true && now === undefined) ? [{ key: `stone-${b.at}`, thing: "stone", block: b.at, layer: "front", x: .46, y: .27, from: "face" }] : [];
  });
  return [...heads, ...stones];
}

/** The things of one layer: behind the blocks and what lies on them, or in front of the blocks and under the cards. */
export function FoeThings(props: { readonly layer: Layer; readonly course: CourseView; readonly covered: ReadonlySet<number>; readonly signs: readonly FoeSign[]; readonly l: FightLayout }) {
  const c = props.l.course, cell = c.block * CELL;
  return (
    <>
      {thingsOn(props.course, props.covered, props.signs)
        .filter((t) => t.layer === props.layer)
        .map((t) => {
          const d = foeThing(t.thing);
          const r = t.from === "face" ? blockAt(c, t.block) : cellAt(c, t.block);
          const box = { x: r.x + t.x * c.block - d.x * cell, y: r.y + t.y * c.block - (d.h - d.y) * cell, w: d.w * cell, h: d.h * cell };
          return <span key={t.key} aria-hidden="true" data-foe-thing={t.thing} data-over={t.block} style={{ ...place(box), display: "block", lineHeight: 0, pointerEvents: "none", ...(t.over === true ? { zIndex: 3 } : {}) }} dangerouslySetInnerHTML={{ __html: d.svg }} />;
        })}
    </>
  );
}
