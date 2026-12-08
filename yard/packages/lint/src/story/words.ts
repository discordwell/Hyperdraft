// The words (DESIGN 6.2): rule 10's words, a gate for any story, and default 12's refrains, a list.
//
// Rule 10, the words: no player-facing string says a thing has no effect (B 5.14: "the fact that they have no impact
// AND that you say they have no impact is truly, worst of all possible worlds"). Default 12, the tone: a refrain is
// said once a speaker.

import type { Finding, StoryRule } from "./rule.ts";
import { guarded, plural, words } from "./rule.ts";
import { linesOf } from "./runs.ts";
import type { Story } from "./types.ts";

/** Phrases that tell the player something they did, or can do, has no effect. Read in every player-facing string. */
export const SAYS_NO_EFFECT = /\b(no (effect|impact)|never needs? it|reads it yet|nothing in the game reads)\b/i;
/**
 * "Does nothing", read in story text only: the scenes' lines, optional steps, and strings marked as story. The rules
 * say truthfully that an intent or a Scene does nothing this turn (Hesitate, rule 155); those are mechanics, and they
 * are counted and printed, not judged.
 */
export const STORY_DOES_NOTHING = /\bdoes nothing\b/i;

export const noTextSaysNoEffect: StoryRule = {
  id: "no-text-says-no-effect",
  rule: "10, the words",
  kind: "any-story",
  needs: [],
  what: "No player-facing string says that a thing has no effect.",
  read(story) {
    return guarded(this, story, () => {
      const texts: { path: string; text: string; story: boolean }[] = [
        ...story.scenes.flatMap((s) => [
          ...linesOf(s).map((l, i) => ({ path: `${s.key}/line ${i + 1}`, text: l.text, story: true })),
          ...(s.optional === undefined ? [] : [{ path: `${s.key}/optional`, text: s.optional.name, story: true }]),
        ]),
        ...story.strings,
      ];
      const found: Finding[] = [];
      let mechanics = 0;
      for (const t of texts) {
        if (SAYS_NO_EFFECT.test(t.text) || (t.story && STORY_DOES_NOTHING.test(t.text)))
          found.push({ code: "story.says-no-effect", path: t.path, message: `says a thing has no effect: "${t.text.length > 140 ? `${t.text.slice(0, 140)}...` : t.text}"` });
        else if (STORY_DOES_NOTHING.test(t.text)) mechanics++;
      }
      return {
        read: true,
        examined: texts.length,
        found,
        printed: [`${plural(texts.length, "string")} read`, `${plural(mechanics, "rule string")} say an intent or a Scene does nothing (mechanics, not story text; not judged)`],
      };
    });
  },
};

/** A line's sentences, compared without case or punctuation; only those of three words or more can be a refrain. */
const sentences = (text: string): readonly string[] =>
  text
    .split(/(?<=[.!?]["”’]?)\s+/)
    .map((s) => s.toLowerCase().replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim())
    .filter((s) => words(s) >= 3);

export const refrains: StoryRule = {
  id: "refrains",
  rule: "default 12, the tone",
  kind: "method",
  method: "12",
  needs: ["lines"],
  what: "Every line that repeats a refrain is listed; a refrain is said once a speaker.",
  read(story) {
    return guarded(this, story, () => {
      // A sentence said again by the same speaker in another scene. A group's members, and one scene's variants, are
      // one telling: a run sees one of them.
      const said = new Map<string, Map<string, Set<string>>>();
      for (const s of story.scenes) {
        const telling = s.group ?? s.key;
        for (const l of linesOf(s))
          for (const sen of sentences(l.text)) {
            const bySpeaker = said.get(sen) ?? new Map<string, Set<string>>();
            bySpeaker.set(l.by, new Set([...(bySpeaker.get(l.by) ?? []), telling]));
            said.set(sen, bySpeaker);
          }
      }
      const found: Finding[] = [];
      let shared = 0;
      for (const [sen, bySpeaker] of said) {
        if (bySpeaker.size > 1) shared++;
        for (const [by, where] of bySpeaker)
          if (where.size > 1 && by !== "narrator") found.push({ code: "story.refrain-repeated", path: `${by}: ${sen}`, message: `${by} says "${sen}" in ${where.size} scenes: ${[...where].join(", ")}` });
      }
      return { read: true, examined: said.size, found, printed: [`${plural(said.size, "sentence")} of three words or more; ${plural(shared, "refrain")} said by more than one speaker (allowed once a speaker)`] };
    });
  },
};
