// A scene at every seam between acts (BRIEF 5.14, the owner: "We should have cutscenes in between acts, both to cap off
// the previous act and to provide motivation for the new act"). Read from the content, where the stage that writes the
// pack can mend it (`screen.scene-shown` reads the same seams on the recorded pages from T7 on; ask delve
// T7-map-gate-zero, which found it passing on "examined 0" for a game whose acts end with nothing shown): each act that
// leads to another ends on a scene the core plays as it goes (rule 186): the ending act's closing (`ActDef.closing`), the
// next act's opening (`ActDef.opening`), or on a map a scene by row on the next act's first row (`MapRules.scenes`).
// A game of one act built so far has no seam yet, and nothing to read.

import type { Game } from "../../../packages/core/src/index.ts";
import type { Check, Fault, Verdict } from "../types.ts";

const ROW = "B5.14-seam-shown";

/** Each seam between two acts of the content, and whether a scene plays at it. */
export function seamsOf(game: Game): readonly { readonly from: number; readonly to: number; readonly shown: boolean }[] {
  // A partial game (a screen check's test) may carry no acts.
  const acts = game.content.acts ?? [];
  const rowScene = (act: number) => (game.content.map?.scenes ?? []).some((x) => x.act === act && x.row === 0);
  return acts.slice(0, -1).map((a, i) => {
    const next = acts[i + 1]!;
    return { from: a.act, to: next.act, shown: (a.closing ?? []).length > 0 || (next.opening ?? []).length > 0 || rowScene(next.act) };
  });
}

const check: Check = {
  id: "content.act-seams",
  rows: [ROW],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "a scene missing between acts; the run goes on" },
  stages: ["T5", "A4", "F1", "F6"],
  plants: ["content.seam-bare"],
  needs:
    "Each act that leads to another ends on a scene the run plays: the act's closing or the next act's opening (core yard/packages/core/src/content.ts `ActDef.closing`, `ActDef.opening`: pictures, each with the lines said over it), or on a map a scene by row on the next act's first row; the story's seams say what each one shows.",
  async run(game, ctx): Promise<Verdict> {
    const seams = seamsOf(game);
    const faults: Fault[] = seams
      .filter((x) => !x.shown)
      .map((x) => ({
        code: "content.seam-bare",
        path: `content acts.${x.from}`,
        message: `act ${x.from} ends and act ${x.to} begins with no scene: no closing, no opening, no scene on the next act's first row`,
        row: ROW,
        fix: "give the seam its scene from the story's seams: the ending act's closing to cap it, the next act's opening to set it up, each a picture with the lines said over it",
      }));
    return {
      check: check.id,
      state: faults.length > 0 ? "fail" : "pass",
      examined: seams.length,
      stamp: { ...ctx.stamp, player: "none", difficulty: "both", acts: "all", seeds: "none" },
      faults,
      evidence: seams.length === 0 ? "one act: no seam between acts yet" : `${seams.length} seams between acts, ${seams.filter((x) => x.shown).length} with a scene`,
    };
  },
};

export default check;
