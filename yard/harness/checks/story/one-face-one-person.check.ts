// Rule 9, a gate for any story: every enemy and person has a picture of their own (B 5.14: "the same chick that you've
// seen in three different acts"; "Every new monster needs a new skin."). Read on the bible's pictures and on the
// manifest: which painting the client shows for each person, enemy and name. Its class comes from the rule's kind in
// packages/lint/src/story (run.ts `storyCheck`).
//
// Beside the gate's faults it hands a reader the likeness list (DESIGN 6.2, 7.3): pairs of different people whose
// paintings are as alike as one person's own, measured by `tools/art/check` (its `likeness` and `likenessList`, reused
// with this story's map of who each painting shows). "Three files of one face are still one face."

import { looksOf } from "../../../packages/lint/src/story/index.ts";
import type { Story } from "../../../packages/lint/src/story/index.ts";
import { storyCheck } from "./run.ts";

/** The art check's id for a picture (`bust/dot`, `person/dot`, `char/ragman`) as a file name (`bust.dot`, `char.ragman.idle`). */
const fileOfId = (id: string): string => (id.startsWith("char/") ? `char.${id.slice(5)}.idle` : id.replace("/", "."));

/** Who each painting shows, by the story's reading: its owner, or the person whose look it is. */
export function ownersOf(story: Story): ReadonlyMap<string, string> {
  const owner = new Map<string, string>();
  for (const [p, keys] of looksOf(story)) for (const k of keys) if (!owner.has(k)) owner.set(k, p);
  for (const pic of story.pictures) if (pic.person !== undefined) owner.set(pic.key, pic.person);
  return owner;
}

export default storyCheck("one-face-one-person", {
  rows: ["B5.14-skin"],
  stages: ["G1", "G3", "F1"],
  plants: ["story.painting-two-names"],
  more: async ({ content, art }) => {
    if (content === null) return { entries: [], evidence: "likeness: the content was not read in this run" };
    if (art === null) return { entries: [], evidence: "likeness: not read; the game's art run is not on disk (set YARD_ART_RUNS to it)" };
    const { readBatch } = await import("../../../tools/art/check/batch.ts");
    const { likeness } = await import("../../../tools/art/check/pixels.ts");
    const { likenessList } = await import("../../../tools/art/check/rules.ts");
    const { acceptedFor } = await import("../../../tools/art/check/check.ts");
    const pictures = readBatch(art).pictures.filter((p) => p.kind === "bust" || p.kind === "person" || (p.kind === "char" && p.pose === "idle"));
    const owner = ownersOf(content);
    const personOf = (id: string) => owner.get(fileOfId(id)) ?? id;
    const nameOf = (id: string) => content.cast.find((c) => c.id === personOf(id))?.name ?? personOf(id);
    const lk = likeness(pictures.map((p) => ({ id: p.kind === "char" ? `char/${p.id}` : p.key, path: p.path, head: p.kind !== "bust" })));
    const r = likenessList(lk, personOf, acceptedFor(content.game.replace(/'s content$/, "")));
    const entries = (r.entries ?? []).map((e) => {
      const [a, b] = e.split(" ~ ") as [string, string];
      const named = (id: string) => (nameOf(id) === id ? id : `${id} (${nameOf(id)})`);
      return `likeness, for a reader: ${named(a)} ~ ${named(b)}`;
    });
    return { entries, evidence: [r.line, ...r.printed.map((p) => `  ${p}`)].join("\n") };
  },
});
