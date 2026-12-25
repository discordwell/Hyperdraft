// The hits a laid card's face says and the hits it deals (A4 r2, LN446, LN447): read by the tests that hold the damage
// preview to the fight (preview-is-the-fight.test.tsx, later-fires.test.tsx).

import type { Struck } from "../../mechanics/course/forecast.ts";
import { byStruck } from "../../mechanics/course/forecast.ts";
import type { CourseCardData, CourseOp } from "../../mechanics/types.ts";

type Said = { readonly first?: string | undefined; readonly text: string };

/** All a face says its hits come to: "Hit 8" once, or as often as its number says ("8×2") or the words after it ("twice."). Null for a face that opens on something else. */
function saidHit(face: Said): number | null {
  const m = /^Hit (\d+)(?:×(\d+))?$/.exec(face.first ?? "");
  return m === null ? null : Number(m[1]) * Number(m[2] ?? 1) * (/(?:^|, )twice\.$/.test(face.text.split("\n")[0]!) ? 2 : 1);
}

/** Whether what a card says it hits is one foe: the front one or the last, and so each hit another of its own. Else its number is what one foe takes of it, as with a hit whose rest goes on to the next. */
const atOne = (ops: readonly CourseOp[]): boolean => ops.every((op) => (!("who" in op) || op.who === "front" || op.who === "farthest") && !("overflow" in op && op.overflow !== undefined));
/** What lands of a laid card: of hits at one foe all of them, wherever each lands (once where it strikes two pieces of one at a time), and of hits on every foe what comes to the one that takes the most. */
function lands(hits: readonly Struck[], one: boolean): number {
  const sum = (all: readonly Struck[]): number => all.reduce((n, h) => n + h.amount, 0);
  if (!one) return Math.max(0, ...byStruck(hits).map(sum));
  const pieces = new Map<string, number>();
  for (const h of hits) if (h.piece !== undefined) pieces.set(`${h.fire}:${h.strike}`, Math.max(h.amount, pieces.get(`${h.fire}:${h.strike}`) ?? 0));
  return sum(hits.filter((h) => h.piece === undefined)) + [...pieces.values()].reduce((a, b) => a + b, 0);
}

/**
 * What is wrong with a laid card's face against the hits it deals: null where it says them, or opens on something else. A digger that
 * hits nobody has dug, and says its words. `spread`: a card before it has its hits strike every foe. 2026-12-25: a Hammer whose second
 * hit fell short, or that went twice, was let pass.
 */
export function wrongHit(face: Said, hits: readonly Struck[], { digs, ops }: Pick<CourseCardData, "digs" | "ops">, spread = false): string | null {
  const said = saidHit(face), deals = lands(hits, atOne(ops) && !spread);
  if (said === null) return face.first === "" && deals > 0 ? `says no number and deals ${deals}` : null;
  return said === deals || (deals === 0 && digs !== undefined) ? null : `says ${said} ("${face.first} ${face.text.split("\n")[0]}") and deals ${deals} (${hits.map((h) => `${h.amount} on ${h.foe}`).join(", ")})`;
}
