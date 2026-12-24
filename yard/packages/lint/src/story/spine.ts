// The spine (DESIGN 6.2): rule 2, a gate for any story, and defaults 2, 3 and 4 of this story's method.
//
// Rule 2: what the outline calls needed is stated by a scene every run sees, by its picture or in talk (never a line
// written to carry it: docs/yard/harness/WORDS.md rule 2); by default each boss and why it must fall (B 5.14:
// "why do we care about taking down the boss"). Default 2: the genre turn is one of those facts. Default 3: each boss's
// reason is felt before the fight. Default 4: one villain is behind every act, by the ties every run hears.

import type { Finding, StoryRule } from "./rule.ts";
import { guarded, plural } from "./rule.ts";
import { asDealt, everyRun, linesOf, spineOf, when } from "./runs.ts";
import type { FactId, PersonId, Scene, Story } from "./types.ts";

const states = (f: FactId) => (s: Scene) => (s.states ?? []).includes(f);
/** Whether a scene puts a person in front of the player: introduced, named, or speaking. */
const brings = (p: PersonId) => (s: Scene) => (s.meets ?? []).some((m) => m.person === p) || (s.names?.people ?? []).includes(p) || linesOf(s).some((l) => l.by === p);
const factOf = (story: Story, f: FactId) => story.facts.find((x) => x.id === f);
const nameOf = (story: Story, p: PersonId) => story.cast.find((c) => c.id === p)?.name ?? p;

/** Where a fact is stated at all, for the fix. */
const statedIn = (story: Story, f: FactId) => story.scenes.filter(states(f)).map((s) => s.key);

/** A boss with no reasons is simply there, one of several his act deals: the story owes no run a word of him before or after his fight. */
export const hasStory = (b: Story["spine"]["bosses"][number]): boolean => b.why.length > 0;

/** The facts every run must see: the outline's list and each boss's reasons. */
export const mustOf = (story: Story): readonly FactId[] => [...new Set([...story.spine.must, ...story.spine.bosses.flatMap((b) => b.why)])];

export const spineMust: StoryRule = {
  id: "spine-must",
  rule: "2",
  kind: "any-story",
  needs: ["spine", "facts"],
  what: "Every fact in spine.must, and each boss with why it must fall, is stated by a scene every run sees.",
  read(story) {
    return guarded(this, story, () => {
      const found: Finding[] = [];
      const must = mustOf(story);
      for (const f of must) {
        const fact = factOf(story, f);
        if (fact === undefined) { found.push({ code: "story.unknown-fact", path: `spine.must/${f}`, message: `the spine needs fact ${f}, which the story's facts do not hold` }); continue; }
        // The reasons of a boss his act deals one of are owed to the runs that were dealt him.
        const owed = story.spine.must.includes(f) ? [story] : story.spine.bosses.filter((b) => b.why.includes(f)).map((b) => asDealt(story, b));
        if (!owed.every((s) => everyRun(s, states(f)))) {
          const where = statedIn(story, f);
          found.push({ code: "story.must-off-spine", path: `spine.must/${f}`, message: `"${fact.says}" is not stated by a scene every run sees${where.length === 0 ? "; no scene states it" : `; only ${where.join(", ")} states it`}: shown in its picture or said as it would come out in talk, never a line written to carry it` });
        }
      }
      for (const b of story.spine.bosses.filter(hasStory))
        if (!everyRun(asDealt(story, b), brings(b.boss), (s) => when(s) <= when(story.scenes.find((x) => x.key === b.scene) ?? s)))
          found.push({ code: "story.boss-off-spine", path: `spine.bosses/${b.boss}`, message: `${nameOf(story, b.boss)}, act ${b.act}'s boss, is not put in front of every run by the time of the fight` });
      const acts = [...new Set(story.scenes.map((s) => s.act))].sort((a, b) => a - b);
      return {
        read: true,
        examined: must.length + story.spine.bosses.length,
        found,
        printed: [
          `${plural(must.length, "fact")} every run must see, ${plural(story.spine.bosses.length, "boss", "bosses")}`,
          ...acts.map((a) => `act ${a}: ${spineOf(story).filter((s) => s.act === a).reduce((n, s) => n + linesOf(s).length, 0)} spine lines`),
        ],
      };
    });
  },
};

export const turnOnSpine: StoryRule = {
  id: "turn-on-spine",
  rule: "default 2",
  kind: "method",
  method: "2",
  needs: ["spine", "facts"],
  what: "A genre turn is named on the spine: its fact is in spine.must and every run sees it.",
  read(story) {
    return guarded(this, story, () => {
      const t = story.spine.turn;
      if (t === null) return { read: true, examined: 0, found: [{ code: "story.no-turn", path: "spine.turn", message: "the bible takes default 2 and names no genre turn" }], printed: [] };
      const found: Finding[] = [];
      if (!story.spine.must.includes(t.fact)) found.push({ code: "story.turn-not-must", path: `spine.turn/${t.fact}`, message: `the genre turn ${t.fact} is not in spine.must` });
      if (!everyRun(story, states(t.fact))) found.push({ code: "story.turn-off-spine", path: `spine.turn/${t.fact}`, message: `the genre turn "${factOf(story, t.fact)?.says ?? t.fact}" is not stated by a scene every run sees: shown in its picture or said as it would come out in talk, never a line written to carry it` });
      return { read: true, examined: 1, found, printed: [`the turn: ${factOf(story, t.fact)?.says ?? t.fact}, at ${t.scene}`] };
    });
  },
};

/** People the player cares about: the detective's allies and the recurring cast. */
const cared = (story: Story, p: PersonId) => ["detective", "ally", "recurring"].includes(story.cast.find((c) => c.id === p)?.role ?? "");

export const bossReasonFelt: StoryRule = {
  id: "boss-reason-felt",
  rule: "default 3",
  kind: "method",
  method: "3",
  needs: ["spine", "facts", "cast"],
  what: "Spine lines before each boss's fight name what the boss did to someone the player cares about. A reader judges whether it is felt.",
  read(story) {
    return guarded(this, story, () => {
      const found: Finding[] = [];
      const printed: string[] = [];
      for (const b of story.spine.bosses.filter(hasStory)) {
        const fight = story.scenes.find((s) => s.key === b.scene);
        if (fight === undefined) { found.push({ code: "story.no-boss-scene", path: `spine.bosses/${b.boss}`, message: `${b.boss}'s fight ${b.scene} is no scene of the story` }); continue; }
        const harms = b.why.map((f) => factOf(story, f)).filter((f) => f?.harm?.by === b.boss && cared(story, f.harm.to));
        const before = harms.filter((f) => everyRun(asDealt(story, b), states(f!.id), (s) => when(s) < when(fight)));
        if (before.length === 0)
          found.push({ code: "story.reason-not-felt", path: `spine.bosses/${b.boss}`, message: `no spine line before ${fight.title} says what ${nameOf(story, b.boss)} did to someone the player cares about${harms.length === 0 ? " (no reason names such a harm)" : `; ${harms.map((f) => f!.id).join(", ")} come only in the fight or later`}` });
        printed.push(`${nameOf(story, b.boss)}: ${before.map((f) => `"${f!.says}"`).join("; ") || "nothing before the fight"}`);
      }
      return { read: true, examined: story.spine.bosses.length, found, printed };
    });
  },
};

export const villainGraph: StoryRule = {
  id: "villain-graph",
  rule: "default 4",
  kind: "method",
  method: "4",
  needs: ["spine", "facts"],
  what: "The graph of who pays, stakes or answers to whom, from lines every run sees, has a path from every boss up to the villain.",
  read(story) {
    return guarded(this, story, () => {
      const v = story.spine.villain;
      if (v === null) return { read: true, examined: 0, found: [{ code: "story.no-villain", path: "spine.villain", message: "the bible takes default 4 and names no villain" }], printed: [] };
      const up = new Map<PersonId, PersonId[]>();
      const heard = story.facts.filter((f) => f.tie !== undefined && everyRun(story, states(f.id)));
      for (const f of heard) up.set(f.tie!.from, [...(up.get(f.tie!.from) ?? []), f.tie!.to]);
      const found: Finding[] = [];
      for (const b of story.spine.bosses.filter((x) => x.boss !== v && hasStory(x))) {
        const seen = new Set<PersonId>([b.boss]);
        const queue = [b.boss];
        while (queue.length > 0) for (const n of up.get(queue.shift()!) ?? []) if (!seen.has(n)) { seen.add(n); queue.push(n); }
        if (!seen.has(v)) {
          const unheard = story.facts.filter((f) => f.tie?.from === b.boss && !heard.includes(f)).map((f) => f.id);
          found.push({ code: "story.boss-not-tied", path: `spine.bosses/${b.boss}`, message: `no line every run hears ties ${nameOf(story, b.boss)} to ${nameOf(story, v)}${unheard.length === 0 ? "" : `; ${unheard.join(", ")} tie them off the spine`}` });
        }
      }
      return { read: true, examined: story.spine.bosses.length, found, printed: heard.map((f) => `${f.tie!.from} ${f.tie!.how} ${f.tie!.to}`) };
    });
  },
};
