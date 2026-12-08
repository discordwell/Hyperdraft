// Default 10's reward, of this story's method: an optional step pays (B 5.14: "if it is an objective, something should
// happen because of it ... I'd like it if you had a small benefit from all of them"). Any reward that is not empty;
// the owner's list ("something like ... a little bit more coin, or you get an extra card pick ...") is an example, so
// the kinds are counted and printed, never required.

import type { Finding, StoryRule } from "./rule.ts";
import { guarded } from "./rule.ts";

export const optionalStepPays: StoryRule = {
  id: "optional-step-pays",
  rule: "default 10, the reward",
  kind: "method",
  method: "10",
  needs: ["optional"],
  what: "Every optional step pays something at once when it fills; the kinds of pay are counted.",
  read(story) {
    return guarded(this, story, () => {
      const steps = story.scenes.filter((s) => s.optional !== undefined);
      const found: Finding[] = [];
      const kinds = new Map<string, number>();
      for (const s of steps) {
        const o = s.optional!;
        for (const p of o.pays) kinds.set(p.kind, (kinds.get(p.kind) ?? 0) + 1);
        if (o.pays.length === 0) found.push({ code: "story.step-pays-nothing", path: `${s.key}/optional`, message: `${o.name} (${s.title}) pays nothing when it fills${(o.sets ?? []).length > 0 ? `; it only sets ${o.sets!.join(", ")}` : ""}` });
      }
      return { read: true, examined: steps.length, found, printed: [`${steps.length} optional steps; pays by kind: ${[...kinds].map(([k, n]) => `${k} ${n}`).join(", ") || "none"}`] };
    });
  },
};
