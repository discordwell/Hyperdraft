// Default 11 of this story's method: one object carries the hook (B 5.14: "the $4 is the problem: it's totally
// inconsistent"). Each named object is held by someone at every seam and at the end, and the words that name the hook
// never turn up in a scene that does not carry that object: no coincidence. Whether the hook fits the tone is a reader's.

import type { Finding, StoryRule } from "./rule.ts";
import { guarded } from "./rule.ts";
import { linesOf } from "./runs.ts";

export const hookObject: StoryRule = {
  id: "hook-object",
  rule: "default 11",
  kind: "method",
  method: "11",
  needs: ["objects", "seams"],
  what: "Each named object is traced through every seam with no gap, and the hook's words appear only where that object is carried.",
  read(story) {
    return guarded(this, story, () => {
      const found: Finding[] = [];
      const seams = [...story.seams.map((s) => `${s.from}-${s.to}`), "end"];
      // An object is traced from the act a scene first brings it in, through every later seam, to the end.
      for (const o of story.objects) {
        const first = Math.min(...story.scenes.filter((s) => (s.objects ?? []).includes(o.id)).map((s) => s.act));
        if (!Number.isFinite(first)) { found.push({ code: "story.object-never-introduced", path: o.id, message: `no scene brings in ${o.name}` }); continue; }
        const due = [...story.seams.filter((s) => s.from >= first).map((s) => `${s.from}-${s.to}`), "end"];
        for (const at of due) if (o.held[at] === undefined) found.push({ code: "story.object-gap", path: `${o.id}@${at}`, message: `nobody holds ${o.name} at ${at === "end" ? "the end" : `the seam ${at}`}` });
      }
      let mentions = 0;
      for (const o of story.objects.filter((x) => x.hook !== undefined)) {
        const said = new RegExp(`\\b(${o.hook!.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "i");
        for (const s of story.scenes) {
          const carries = (s.objects ?? []).includes(o.id) || (s.names?.objects ?? []).includes(o.id);
          for (const l of linesOf(s))
            if (said.test(l.text)) {
              mentions++;
              if (!carries) found.push({ code: "story.hook-coincidence", path: s.key, message: `"${l.text}" names the hook in ${s.title}, which does not carry ${o.name}: a second one by coincidence` });
            }
        }
      }
      return { read: true, examined: story.objects.length, found, printed: [`${story.objects.length} named objects over ${seams.length} seams and the end; the hook named ${mentions} times`] };
    });
  },
};
