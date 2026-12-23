// What a card says on its face as it stands now: the words of its rules (mechanics/course/words.ts `faceWords`), with the
// numbers it will do. 2026-12-23, as asked: a card says what it does in words, the first thing it does the largest, and a
// number that will differ now is the one shown.

import type { CourseCardData, CourseTuning } from "../mechanics/types.ts";
import type { FaceWords } from "../mechanics/course/words.ts";
import { faceWords } from "../mechanics/course/words.ts";
import type { Struck } from "../mechanics/course/forecast.ts";
import type { LaidCounts } from "./table.tsx";
import { withRise } from "./table.tsx";

/** A card as it stands: at `tier`, of the metal `own`, with what Wren's Rise and her keepsakes add to a hit. Of a laid card, what it counts, the hits it deals and the Guard it gives in the Work as laid. */
export type Stands = {
  readonly data: CourseCardData;
  readonly tier: number;
  readonly t: CourseTuning;
  readonly own: number;
  readonly rise: number;
  readonly counted: LaidCounts | undefined;
  readonly dealt: readonly Struck[] | undefined;
  readonly guards: readonly number[] | undefined;
};

export function wordsNow(c: Stands): FaceWords {
  const data = c.rise === 0 ? c.data : { ...c.data, ops: c.data.ops.map((op) => withRise(op, c.rise)) };
  const said = faceWords(data, c.tier, c.t, c.own, c.counted === undefined ? undefined : { ...c.counted, rise: c.rise });
  if (said.first.startsWith("Hit ") && c.dealt !== undefined && c.dealt.length > 0) return { ...said, first: `Hit ${hits(c.dealt)}` };
  const guard = c.guards?.reduce((a, b) => a + b, 0) ?? 0;
  return said.first.startsWith("Guard ") && guard > 0 ? { ...said, first: `Guard ${guard}` } : said;
}

/** The hits of the Work as laid, on the foe that takes the most of them: "12", "5\u00d73" for the same one again, and what they come to where they differ. */
function hits(dealt: readonly Struck[]): string {
  const by = new Map<number, number[]>();
  for (const d of dealt) by.set(d.foe, [...(by.get(d.foe) ?? []), d.amount]);
  const sum = (all: readonly number[]): number => all.reduce((a, b) => a + b, 0);
  const most = [...by.values()].reduce((a, b) => (sum(b) > sum(a) ? b : a));
  return most.length > 1 && most.every((n) => n === most[0]) ? `${most[0]}\u00d7${most.length}` : `${sum(most)}`;
}
