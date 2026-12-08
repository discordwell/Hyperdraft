// Default 5 of this story's method: recurring people have wants and placed lines (B 5.14: "recurring characters ...
// that have motivation and personality"). Every person in two or more acts has a want and a line that plays; every
// line the cast list gives a person plays somewhere; nobody speaks after they are gone.

import type { Finding, StoryRule } from "./rule.ts";
import { guarded } from "./rule.ts";
import { linesOf, when } from "./runs.ts";
import type { PersonId, Scene, Story } from "./types.ts";

const flat = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const appearsIn = (p: PersonId, s: Scene) =>
  (s.meets ?? []).some((m) => m.person === p) || (s.names?.people ?? []).includes(p) || linesOf(s).some((l) => l.by === p);

/** The acts a person appears in. */
export const actsOf = (story: Story, p: PersonId): ReadonlySet<number> => new Set(story.scenes.filter((s) => appearsIn(p, s)).map((s) => s.act));

export const castWants: StoryRule = {
  id: "cast-wants",
  rule: "default 5",
  kind: "method",
  method: "5",
  needs: ["cast", "wants", "lines"],
  what: "Every recurring person has a want and a placed line, every voice line in the cast list plays, and no dead or gone person speaks again.",
  read(story) {
    return guarded(this, story, () => {
      const found: Finding[] = [];
      const recurring = story.cast.filter((c) => actsOf(story, c.id).size >= 2);
      for (const c of recurring) {
        if (c.want === undefined || c.want.trim() === "") found.push({ code: "story.no-want", path: c.id, message: `${c.name} recurs in acts ${[...actsOf(story, c.id)].join(", ")} and has no want` });
        if (!story.scenes.some((s) => linesOf(s).some((l) => l.by === c.id))) found.push({ code: "story.never-speaks", path: c.id, message: `${c.name} recurs and no line of theirs plays` });
      }
      for (const c of story.cast)
        for (const v of c.voice ?? [])
          if (!story.scenes.some((s) => linesOf(s).some((l) => l.by === c.id && flat(l.text).includes(flat(v)))))
            found.push({ code: "story.unplaced-line", path: c.id, message: `${c.name}'s line "${v}" plays on no screen` });
      for (const c of story.cast.filter((x) => x.gone !== undefined)) {
        const gone = story.scenes.find((s) => s.key === c.gone);
        if (gone === undefined) { found.push({ code: "story.unknown-scene", path: c.id, message: `${c.name} is gone at ${c.gone}, which is no scene` }); continue; }
        for (const s of story.scenes.filter((x) => when(x) > when(gone)))
          if (linesOf(s).some((l) => l.by === c.id)) found.push({ code: "story.gone-speaks", path: `${s.key}/${c.id}`, message: `${c.name} speaks in ${s.title}, after ${gone.title}, where they are gone` });
      }
      return { read: true, examined: story.cast.length, found, printed: [`${recurring.length} recurring people: ${recurring.map((c) => c.id).join(", ")}`] };
    });
  },
};
