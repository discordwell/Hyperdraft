// Default 7 of this story's method: the genre turn is teased, never sprung (B 5.14: "If we're going to do this sudden
// switch into the occult, I think it's kind of good to tease it a little bit."). Every tagged hint before the turn, said
// in a line or drawn in a picture (docs/yard/harness/WORDS.md rule 2), has
// a plain cover story in the same scene, the first hint nothing explains comes at the turn, and the count rises by act.
// A reader judges whether a cover story reads as innocent; this lists the hints for one.

import type { Finding, StoryRule } from "./rule.ts";
import { guarded } from "./rule.ts";
import { linesOf, when } from "./runs.ts";

export const turnTeased: StoryRule = {
  id: "turn-teased",
  rule: "default 7",
  kind: "method",
  method: "7",
  needs: ["hints", "spine"],
  what: "Each tagged hint before the turn has an innocent reading in the same scene, the first unexplained one is the turn, and the count of hints rises act by act.",
  read(story) {
    return guarded(this, story, () => {
      const t = story.spine.turn;
      const turn = t === null ? undefined : story.scenes.find((s) => s.key === t.scene);
      if (t === null || turn === undefined) return { read: true, examined: 0, found: [{ code: "story.no-turn", path: "spine.turn", message: "the bible takes default 7 and has no turn scene to tease" }], printed: [] };
      // A hint is said in a line or drawn in a picture (WORDS rule 2), and read the same either way.
      const hintsOf = (s: (typeof story.scenes)[number]) => [...linesOf(s).flatMap((l) => (l.hint === undefined ? [] : [{ text: l.text, hint: l.hint }])), ...(s.drawn ?? []).map((d) => ({ text: d.what, hint: d.hint }))];
      const hints = story.scenes.flatMap((s) => hintsOf(s).map((l) => ({ s, l })));
      const found: Finding[] = [];
      for (const { s, l } of hints)
        if (when(s) < when(turn) && l.hint.cover === null) found.push({ code: "story.turn-sprung", path: s.key, message: `"${l.text}" in ${s.title} hints at the turn before ${turn.title} with no plain cover story said beside it` });
      if (!hintsOf(turn).some((l) => l.hint.cover === null)) found.push({ code: "story.turn-unmarked", path: turn.key, message: `${turn.title}, the turn, holds no line or picture that nothing explains` });
      const acts = [...new Set(story.scenes.map((s) => s.act))].sort((a, b) => a - b);
      const per = acts.map((a) => hints.filter((h) => h.s.act === a).length);
      for (let i = 1; i < per.length; i++) if (per[i]! <= per[i - 1]!) found.push({ code: "story.tease-flat", path: `act ${acts[i]}`, message: `act ${acts[i]} holds ${per[i]} hints against act ${acts[i - 1]}'s ${per[i - 1]}; the count should rise act by act` });
      return {
        read: true,
        examined: hints.length,
        found,
        printed: [`hints by act: ${acts.map((a, i) => `${a}: ${per[i]}`).join(", ")}`, ...hints.filter((h) => when(h.s) < when(turn)).map(({ s, l }) => `${s.key}: "${l.text}" (cover: ${l.hint.cover ?? "none"})`)],
      };
    });
  },
};
