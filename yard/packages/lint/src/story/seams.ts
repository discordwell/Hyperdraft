// Default 8 of this story's method: cutscenes cap each act (B 5.14: "We should have cutscenes in between acts, both to
// cap off the previous act and to provide motivation for the new act ... you heal and you should just heal fully or
// near-fully in between acts"). Every seam has a closing, an opening, a heal, and no fight between a boss's close and the
// next safe place. Neither has to name a boss: one exists in its own act only, and an act may have several (the owner,
// 2026-12-24).

import type { Finding, StoryRule } from "./rule.ts";
import { guarded, words } from "./rule.ts";
import { linesOf } from "./runs.ts";
import type { Story } from "./types.ts";

export const seams: StoryRule = {
  id: "seams",
  rule: "default 8",
  kind: "method",
  method: "8",
  needs: ["seams"],
  what: "Every seam between acts has a closing, a heal, an opening, and no fight before the next safe place.",
  read(story: Story) {
    return guarded(this, story, () => {
      const found: Finding[] = [];
      const printed: string[] = [];
      const scene = (k: string) => story.scenes.find((s) => s.key === k);
      const acts = [...new Set(story.scenes.map((s) => s.act))].sort((a, b) => a - b);
      for (let i = 1; i < acts.length; i++) {
        const from = acts[i - 1]!;
        const to = acts[i]!;
        const at = `seam ${from}-${to}`;
        const seam = story.seams.find((x) => x.from === from && x.to === to);
        if (seam === undefined) { found.push({ code: "story.no-seam", path: at, message: `nothing is played between act ${from} and act ${to}` }); continue; }
        const closing = seam.steps.find((x) => x.kind === "closing");
        const opening = seam.steps.find((x) => x.kind === "opening");
        const heal = seam.steps.find((x) => x.kind === "heal");
        const closeScene = closing?.kind === "closing" ? scene(closing.scene) : undefined;
        const openScene = opening?.kind === "opening" ? scene(opening.scene) : undefined;
        if (closeScene === undefined) found.push({ code: "story.no-closing", path: at, message: `no closing cutscene caps act ${from}` });
        if (openScene === undefined) found.push({ code: "story.no-opening", path: at, message: `no opening cutscene sets up act ${to}` });
        if (heal?.kind !== "heal" || heal.regular <= 0 || heal.hard <= 0) found.push({ code: "story.no-heal", path: at, message: "the player is not healed between acts" });
        // From the boss's close to the first safe place, nothing is a fight.
        const start = seam.steps.findIndex((x) => x.kind === "boss-close");
        const safe = seam.steps.findIndex((x) => x.kind === "safe");
        if (safe < 0) found.push({ code: "story.no-safe-place", path: at, message: `act ${to} starts with no safe place before its first case` });
        for (const [j, step] of seam.steps.entries()) {
          if (step.kind !== "case" || j < start || (safe >= 0 && j > safe)) continue;
          const s = scene(step.scene);
          if (s?.fight === true) found.push({ code: "story.fight-after-boss", path: s.key, message: `${s.title} is a forced fight between act ${from}'s boss and the next safe place` });
        }
        printed.push(`${at}: ${seam.steps.map((x) => (x.kind === "heal" ? `heal ${Math.round(x.regular * 100)}%/${Math.round(x.hard * 100)}% of missing HP` : x.kind)).join(" > ")}`);
        // The story's own word budget for a cutscene, its act card counted. A cutscene is screens, and a screen has a budget;
        // a line has none (docs/yard/harness/WORDS.md rule 6, HG-C 2026-12-09: a check that held each line to a panel's
        // count of about twelve words is how the first game's lines became telegrams).
        const card = seam.steps.find((x) => x.kind === "act-card");
        for (const s of [closeScene, openScene]) {
          if (s === undefined || story.limits === null) continue;
          const total = linesOf(s).reduce((n, l) => n + words(l.text), 0) + (s === openScene && card?.kind === "act-card" ? words(card.words) : 0);
          if (total > story.limits.cutsceneWords) found.push({ code: "story.cutscene-long", path: s.key, message: `${s.title} is ${total} words, over the story's ${story.limits.cutsceneWords} a cutscene` });
        }
      }
      return { read: true, examined: Math.max(0, acts.length - 1), found, printed };
    });
  },
};
