// The story's lines as the content says them (A1, the unit run): who says each, and how a scene's lines become a
// cutscene's pictures. The words live once, in bible/story.ts; the run's map (map.ts), the acts' seams (acts.ts) and the
// bosses' openings (fights.ts) read them here.

import type { Condition, EndingSays, EndingSlot, Line, PersonDef, Speaker } from "../../../packages/core/src/index.ts";
import { personId } from "../../../packages/core/src/index.ts";
import type { Line as StoryLine, Scene } from "../../../packages/lint/src/story/types.ts";
import { story } from "../bible/story.ts";
import { foeId } from "./foes.ts";
import type { Piece } from "./kit.ts";
import { holds } from "./kit.ts";

/** A person's content key, by the story's role: `delve_smith`. */
const personKey = (role: string): string => `delve_${role}`;

/** The people who speak in the run's scenes, by the story's roles (story 4). */
const SPEAKING: readonly string[] = ["smith", "surveyor", "trader"];

/** The pack's `people`: Keld, Marl and Tansy. */
export const PEOPLE: readonly PersonDef[] = SPEAKING.map((role) => {
  const who = story.cast.find((c) => c.id === role);
  if (who === undefined) throw new Error(`content/told.ts: the story's cast has no ${role}`);
  return { id: personId(personKey(role)), name: who.name };
});

/**
 * The story's speaker as the content's. The narration and Wren's own lines are the hero's (core `augie`), which a
 * cutscene shows plain, as narration; the King and the Mason are their foes; Keld, Marl and Tansy are people.
 */
export function speakerOf(by: StoryLine["by"]): Speaker {
  if (by === "narrator" || by === "player") return { by: "augie" };
  if (by === "villain") return { by: "enemy", enemy: foeId("stowe") };
  if (by === "boss-2") return { by: "enemy", enemy: foeId("maren") };
  if (SPEAKING.includes(by)) return { by: "person", person: personId(personKey(by)) };
  throw new Error(`content/told.ts: nobody in the content says the story's ${by}`);
}

export const lineOf = (l: StoryLine): Line => ({ who: speakerOf(l.by), says: l.text });

/** A story scene, by its key. */
export function sceneOf(key: string): Scene {
  const s = story.scenes.find((x) => x.key === key);
  if (s === undefined) throw new Error(`content/told.ts: the story has no scene ${key}`);
  return s;
}

/** The story's "when" of a line the kit decides (story 7.4), as the piece it reads. */
const KIT_WHEN: Readonly<Record<string, Piece>> = {
  "if the kit holds the bucket": "dew",
  "if the kit holds a horn": "song",
  "if the kit holds the sack": "colour",
  "if the kit holds the shield": "warmth",
};

const AFTER = /^after the fight/i;

/**
 * Lines as the pictures of one scene, all of one picture (`panel`, `scene/<key>` unless the art run names its own): two
 * lines a picture (`EndingSays` holds at most two), and a line the kit decides alone in its own, shown only while the kit
 * holds its piece (rule 105).
 */
export function panelsOf(key: string, lines: readonly StoryLine[], panel = `scene/${key}`): EndingSlot[] {
  const out: EndingSlot[] = [];
  let held: Line[] = [];
  const flush = (): void => {
    for (let i = 0; i < held.length; i += 2) {
      const two = held.slice(i, i + 2);
      const says: EndingSays = two.length === 1 ? [two[0]!] : [two[0]!, two[1]!];
      out.push([{ when: [], panel, says }]);
    }
    held = [];
  };
  for (const l of lines) {
    const piece = l.when === undefined ? undefined : KIT_WHEN[l.when];
    if (piece === undefined) {
      held.push(lineOf(l));
      continue;
    }
    flush();
    const when: readonly Condition[] = [holds(piece)];
    out.push([{ when, panel, says: [lineOf(l)] }]);
  }
  flush();
  return out;
}

/** What a scene says before its fight: its opening, then its lines up to the first after the fight. */
export function beforeTheFight(s: Scene): StoryLine[] {
  const lines = s.lines ?? [];
  const after = lines.findIndex((l) => AFTER.test(l.when ?? ""));
  return [...(s.opening === undefined ? [] : [s.opening]), ...(after < 0 ? lines : lines.slice(0, after))];
}

/** What a scene says after its fight: its lines from the first after the fight, then its close. */
export function afterTheFight(s: Scene): StoryLine[] {
  const lines = s.lines ?? [];
  const after = lines.findIndex((l) => AFTER.test(l.when ?? ""));
  return [...(after < 0 ? [] : lines.slice(after)), ...(s.close === undefined ? [] : [s.close])];
}

/** Every line of a scene in order: its opening, its lines, its close. */
export const allOf = (s: Scene): StoryLine[] => [...(s.opening === undefined ? [] : [s.opening]), ...(s.lines ?? []), ...(s.close === undefined ? [] : [s.close])];

/** A cutscene's pictures (an act's closing or opening, the ending): its lines whole, under `panel` where it is given. */
export const cutscene = (key: string, panel?: string): EndingSlot[] => panelsOf(key, allOf(sceneOf(key)), panel);

/**
 * A boss's opening line (ask T7-boss-opening; LN46): the first line of its story scene said by somebody, the narration
 * aside, since a fight's opening line is shown as said (Wren's to the Great Tor, which does not speak; the Mason's and the
 * King's their own).
 */
export function bossOpening(act: number): Line {
  const s = sceneOf(`a${act}.boss`);
  const said = (s.lines ?? []).find((l) => l.by !== "narrator" && l.when === undefined);
  if (said === undefined) throw new Error(`content/told.ts: the boss scene a${act}.boss has no line said by anybody`);
  return lineOf(said);
}
