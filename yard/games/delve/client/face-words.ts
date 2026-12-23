// What a card says on its face as it stands now: the words of its rules (mechanics/course/words.ts `faceWords`), with the
// numbers it will do. 2026-12-23, as asked: a card says what it does in words, the first thing it does the largest, and a
// number that will differ now is the one shown.

import type { CourseCardData, CourseTuning } from "../mechanics/types.ts";
import type { FaceWords } from "../mechanics/course/words.ts";
import { faceWords } from "../mechanics/course/words.ts";
import { kindNamed } from "../mechanics/course/who.ts";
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
  const said = faceWords(data, c.tier, c.t, c.own, c.counted === undefined ? undefined : { ...c.counted, rise: c.rise }), { first } = said;
  // None of the kind it names is there (Ambush with nobody new, Dazzle in the dark).
  if (data.ops.map(kindNamed).some((kind) => kind !== null && c.counted?.[kind] === 0)) return { ...said, first: first.replace(/\d+/, "0") };
  if (c.dealt !== undefined && c.dealt.length > 0 && (first === "" || first.startsWith("Hit "))) return turned(said, `Hit ${hits(c.dealt, said)}`);
  const guard = c.guards?.reduce((a, b) => a + b, 0) ?? 0;
  return first.startsWith("Guard ") && guard > 0 ? turned(said, `Guard ${guard}`) : said;
}

/** What goes on from a printed number to say how it comes to more ("6 more if the next card digs", "then 5 per Cairn"). */
const MORE = /^(?:then|plus|for each|\d+ more)\b/;

/** A face whose first thing comes to another number than is printed: a rule that goes on from the printed one keeps it, "Guard 12" over "6, 6 more if the next card digs". */
function turned({ first: printed, rest }: FaceWords, first: string): FaceWords {
  const [open = "", ...more] = rest, n = /\d+/.exec(printed)?.[0];
  return { first, rest: first === printed || n === undefined || !MORE.test(open) ? rest : [`${n}${/^(?:then|\d)/.test(open) ? "," : ""} ${open}`, ...more] };
}

/** The hits of the Work as laid, on the foe that takes the most of them: "12", "5\u00d73" for the same one again where its words do not say how often, and what they come to where they differ. */
function hits(dealt: readonly Struck[], { first, rest }: FaceWords): string {
  const by = new Map<number, Struck[]>();
  for (const d of dealt) by.set(d.foe, [...(by.get(d.foe) ?? []), d]);
  const sum = (all: readonly Struck[]): number => all.reduce((a, b) => a + b.amount, 0);
  const most = [...by.values()].reduce((a, b) => (sum(b) > sum(a) ? b : a)), n = most[0]!.amount;
  if (most.some((d) => d.amount !== n)) return `${sum(most)}`;
  // Hammer's words say "twice"; how often Landslide hits goes by its Cairns, and its words say the rule.
  const fires = new Set(most.map((d) => d.fire)).size, says = first !== "" && !first.includes("\u00d7") && !/\bwith (?:one|two)\b/.test(rest[0] ?? "");
  const times = says ? fires : most.length;
  return times > 1 ? `${n}\u00d7${times}` : `${n}`;
}
