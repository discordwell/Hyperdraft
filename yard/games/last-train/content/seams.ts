// The story's scenes the run plays between fights, as pictures of their lines, two lines a picture (core `EndingSays`
// holds at most two), each said by the content's speaker for the bible's: Daisy is the hero, the Devil and the bosses
// are their foes, and the crew are people of the pack (`PEOPLE`). The pictures' art is the graphics lane's: each is
// named `scene/<the scene's key>`.
//
// - The seams between acts (B5.14-seam-shown, gate `content.act-seams`; T5 r1 finding 4): each act that leads to another
//   closes on the story's closing scene, and the next opens on its opening scene, as the story's seams list them
//   (bible/story.ts `seams`: a1-close then a2-open, a2-close then a3-open). The opening goes on into the act's call, the
//   talk aboard the train as the act begins (`call`); Act 1's is the introduction's last screen (client/intro.ts).
// - The chart's row scenes (content/map.ts; story 6.2 and 13, "To A1"; ask T7-scene-days): The First Switch on Act 1's
//   row 1, before the first fight, and each act's midpoint (row 6) and late scene (row 10), each played as the train comes to its row, whatever
//   stop it then takes. First One's Free (day 1.5) is not one: it is the run's opening choice after the first fight.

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

/** Lines as a scene's pictures, two lines a picture. */
function picturesOf(key: string, lines: readonly StoryLine[]): EndingSlot[] {
  const out: EndingSlot[] = [];
  for (let i = 0; i < lines.length; i += 2) {
    const two = lines.slice(i, i + 2).map(lineOf);
    const says: EndingSays = two.length === 1 ? [two[0]!] : [two[0]!, two[1]!];
    out.push([{ when: [], panel: `scene/${key}`, says }]);
  }
  return out;
}

/** A seam's scene as its pictures: its lines. */
const cutscene = (key: string): EndingSlot[] => picturesOf(key, scene(key).lines ?? []);

/** A scene's spoken lines, in order: its way in, its lines, its way out; a way its picture carries (no words) is the picture's. */
const spoken = (s: Scene): StoryLine[] => [...(s.opening === undefined ? [] : [s.opening]), ...(s.lines ?? []), ...(s.close === undefined ? [] : [s.close])].filter((l) => l.text !== "");

/** The story's scenes the chart plays as the train comes to their row (the header's list), in the story's order. */
export const ROW_SCENES: readonly Scene[] = story.scenes.filter((s) => s.slot === "midpoint" || s.slot === "late" || (s.slot === "office" && Number.isInteger(s.day)));

/** A row scene's pictures: every line of it that is spoken. */
export const rowPictures = (s: Scene): EndingSlot[] => picturesOf(s.key, spoken(s));

/** The scene the story's seams play at each step of a seam, by the act it closes or opens. */
function seamScene(act: number, kind: "closing" | "opening"): string | null {
  for (const seam of story.seams) {
    if ((kind === "closing" ? seam.from : seam.to) !== act) continue;
    const step = seam.steps.find((x) => x.kind === kind);
    if (step !== undefined && "scene" in step) return step.scene;
  }
  return null;
}

/** The talk aboard as an act begins (the story's slot `call`), which its opening goes on into. */
function callOf(act: number): Scene {
  const s = story.scenes.find((x) => x.act === act && x.slot === "call");
  if (s === undefined) throw new Error(`content/seams.ts: the bible has no call of act ${act}`);
  return s;
}

/** An act's closing and opening cutscenes, from the story's seams, its opening with its call; absent where the seam names none. */
export function seamsOf(act: number): { readonly closing?: readonly EndingSlot[]; readonly opening?: readonly EndingSlot[] } {
  const closing = seamScene(act, "closing");
  const opening = seamScene(act, "opening");
  return { ...(closing === null ? {} : { closing: cutscene(closing) }), ...(opening === null ? {} : { opening: [...cutscene(opening), ...cutscene(callOf(act).key)] }) };
}

/** The seams' scenes, as the story's seams name them, each opening with its act's call. */
const SEAM_SCENES: readonly Scene[] = story.seams.flatMap((s) => s.steps.flatMap((x) => (x.kind === "closing" ? [scene(x.scene)] : x.kind === "opening" ? [scene(x.scene), callOf(s.to)] : [])));

/** The people who speak at the seams and in the row scenes, for the pack's `people`: each the bible's cast member of that id. */
export const PEOPLE: readonly PersonDef[] = [
  ...new Set(
    [...SEAM_SCENES.flatMap((s) => s.lines ?? []), ...ROW_SCENES.flatMap(spoken)]
      .map((l) => l.by)
      .filter((by) => by !== "player" && by !== "narrator" && FOES[by] === undefined),
  ),
].map((by) => {
  const who = story.cast.find((c) => c.id === by);
  if (who === undefined) throw new Error(`content/seams.ts: the bible's cast has no ${by}`);
  return { id: personId(by), name: who.name };
});
