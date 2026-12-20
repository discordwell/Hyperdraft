// The scenes at the seams between acts (B5.14-seam-shown, gate `content.act-seams`; T5 r1 finding 4): each act that
// leads to another closes on the story's closing scene, and the next opens on its opening scene, as the story's seams
// list them (bible/story.ts `seams`: a1-close then a2-open, a2-close then a3-open). Each scene is pictures of its lines,
// two lines a picture (core `EndingSays` holds at most two), each said by the content's speaker for the bible's: Daisy
// is the hero, the Devil and the bosses are their foes, and the crew are people of the pack (`PEOPLE`). The pictures'
// art is the graphics lane's: each is named `scene/<the scene's key>`.

import type { EnemyId, EndingSays, EndingSlot, Line, PersonDef, Speaker } from "../../../packages/core/src/index.ts";
import { HERO, personId } from "../../../packages/core/src/index.ts";
import type { Line as StoryLine, Scene } from "../../../packages/lint/src/story/types.ts";
import { story } from "../bible/story.ts";
import { foe } from "./keys.ts";

/** The bible's speakers the pack holds as foes: the Devil and the two bosses who speak at a seam. */
const FOES: Readonly<Record<string, EnemyId>> = { villain: foe("devil"), "boss-1": foe("hangman"), "boss-2": foe("company_town") };

/** The content's speaker for the bible's: the hero, a foe, or a person of the pack. */
function speakerOf(by: StoryLine["by"]): Speaker {
  if (by === "player" || by === "narrator") return HERO;
  const enemy = FOES[by];
  return enemy === undefined ? { by: "person", person: personId(by) } : { by: "enemy", enemy };
}

const lineOf = (l: StoryLine): Line => (l.by === "narrator" ? { who: HERO, says: l.text, narrated: true } : { who: speakerOf(l.by), says: l.text });

/** The story's scene by its key; a key the bible lacks fails as the pack loads. */
function scene(key: string): Scene {
  const s = story.scenes.find((x) => x.key === key);
  if (s === undefined) throw new Error(`content/seams.ts: the bible has no scene ${key}`);
  return s;
}

/** A scene's lines as its pictures, two lines a picture. */
function cutscene(key: string): EndingSlot[] {
  const lines = scene(key).lines ?? [];
  const out: EndingSlot[] = [];
  for (let i = 0; i < lines.length; i += 2) {
    const two = lines.slice(i, i + 2).map(lineOf);
    const says: EndingSays = two.length === 1 ? [two[0]!] : [two[0]!, two[1]!];
    out.push([{ when: [], panel: `scene/${key}`, says }]);
  }
  return out;
}

/** The scene the story's seams play at each step of a seam, by the act it closes or opens. */
function seamScene(act: number, kind: "closing" | "opening"): string | null {
  for (const seam of story.seams) {
    if ((kind === "closing" ? seam.from : seam.to) !== act) continue;
    const step = seam.steps.find((x) => x.kind === kind);
    if (step !== undefined && "scene" in step) return step.scene;
  }
  return null;
}

/** An act's closing and opening cutscenes, from the story's seams; absent where the seam names none. */
export function seamsOf(act: number): { readonly closing?: readonly EndingSlot[]; readonly opening?: readonly EndingSlot[] } {
  const closing = seamScene(act, "closing");
  const opening = seamScene(act, "opening");
  return { ...(closing === null ? {} : { closing: cutscene(closing) }), ...(opening === null ? {} : { opening: cutscene(opening) }) };
}

/** The people who speak at the seams, for the pack's `people`: each the bible's cast member of that id. */
export const PEOPLE: readonly PersonDef[] = [
  ...new Set(
    story.seams
      .flatMap((s) => s.steps.flatMap((x) => ((x.kind === "closing" || x.kind === "opening") && "scene" in x ? [x.scene] : [])))
      .flatMap((key) => (scene(key).lines ?? []).map((l) => l.by))
      .filter((by) => by !== "player" && by !== "narrator" && FOES[by] === undefined),
  ),
].map((by) => {
  const who = story.cast.find((c) => c.id === by);
  if (who === undefined) throw new Error(`content/seams.ts: the bible's cast has no ${by}`);
  return { id: personId(by), name: who.name };
});
