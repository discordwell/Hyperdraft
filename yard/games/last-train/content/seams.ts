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
// - What is said at the stops that ask something of her (`STOP_SCENES`; mechanics/road/stops.ts names which, by id): an Unknown
//   stop's scene as the train comes to it, and what its choice is answered with; a rider's first lines, the ones of a rider
//   who stood there before, and those once she is aboard; a Wreck's line; the Devil's, one for each offer, and his price.
//
// A line that turns on what the run has done (bible `only`) is chosen by the run's flags as its picture is shown.

import type { EnemyId, EndingSays, EndingSlot, Line, PersonDef, Speaker } from "../../../packages/core/src/index.ts";
import { HERO, flagId, personId } from "../../../packages/core/src/index.ts";
import type { Line as StoryLine, Scene } from "../../../packages/lint/src/story/types.ts";
import { story } from "../bible/story.ts";
import { EVENTS, EVENT_KEYS } from "./events/index.ts";
import { DEALS, OFFER_KEYS } from "./events/offers.ts";
import { foe } from "./keys.ts";
import { RIDERS, RIDER_KEYS } from "./riders.ts";

/** The bible's speakers the pack holds as foes: the Devil and the two bosses who speak at a seam. */
const FOES: Readonly<Record<string, EnemyId>> = { villain: foe("devil"), "boss-1": foe("hangman"), "boss-2": foe("company_town") };

/** What a foe who speaks here is called between the fights, where it isn't his name in his own: the last fight alone is with The Devil Himself. */
const CALLED: Readonly<Record<string, string>> = { villain: "The Devil" };

/** The content's speaker for the bible's: the hero, a foe, or a person of the pack. */
function speakerOf(by: StoryLine["by"]): Speaker {
  if (by === "player" || by === "narrator") return HERO;
  const enemy = FOES[by];
  return enemy === undefined ? { by: "person", person: personId(by) } : { by: "enemy", enemy, ...(CALLED[by] === undefined ? {} : { cast: CALLED[by] }) };
}

const lineOf = (l: StoryLine): Line => (l.by === "narrator" ? { who: HERO, says: l.text, narrated: true } : { who: speakerOf(l.by), says: l.text });

/** The story's scene by its key; a key the bible lacks fails as the pack loads. */
function scene(key: string): Scene {
  const s = story.scenes.find((x) => x.key === key);
  if (s === undefined) throw new Error(`content/seams.ts: the bible has no scene ${key}`);
  return s;
}

/** Lines as a scene's pictures, two lines a picture. */
function twoByTwo(key: string, lines: readonly StoryLine[]): { readonly panel: string; readonly says: EndingSays }[] {
  return Array.from({ length: Math.ceil(lines.length / 2) }, (_, i) => {
    const two = lines.slice(i * 2, i * 2 + 2).map(lineOf);
    return { panel: `scene/${key}`, says: two.length === 1 ? [two[0]!] : [two[0]!, two[1]!] };
  });
}

/** The same, a scene whose lines turn on a flag of the run (`only`) told each way: its pictures with the flag set, else without. */
function picturesOf(key: string, lines: readonly StoryLine[]): EndingSlot[] {
  const flags = [...new Set(lines.flatMap((l) => (l.only === undefined ? [] : [l.only.replace(/^!/, "")])))];
  if (flags.length === 0) return twoByTwo(key, lines).map((p): EndingSlot => [{ when: [], ...p }]);
  if (flags.length > 1) throw new Error(`content/seams.ts: ${key} turns on ${flags.join(" and ")}, and a scene turns on one`);
  const [flag] = flags as [string];
  const told = [true, false].map((set) => ({ set, pictures: twoByTwo(key, lines.filter((l) => l.only === undefined || (l.only === flag) === set)) }));
  return Array.from({ length: Math.max(...told.map((t) => t.pictures.length)) }, (_, i) => {
    const ways = told.flatMap(({ set, pictures }) => (pictures[i] === undefined ? [] : [{ when: [{ cond: "flag" as const, flag: flagId(flag), set }], ...pictures[i] }]));
    return ways as unknown as EndingSlot;
  });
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

// ---- what is said at a stop ------------------------------------------------------------------------------------------

/** A line of the bible's strings, and who says it. */
function stringLine(path: string, by: StoryLine["by"]): StoryLine {
  const said = story.strings?.find((x) => x.path === path);
  if (said === undefined) throw new Error(`content/seams.ts: the bible has no ${path}`);
  return { by, text: said.text };
}

/** Each line said at a stop, by its scene's id, with the story's scene it is drawn as. */
const STOP_LINES: readonly (readonly [string, string, readonly StoryLine[]])[] = [
  ...EVENT_KEYS.flatMap((key) => {
    const s = scene(key);
    const out = s.close === undefined || s.close.text === "" ? [] : [s.close];
    return [
      [key, key, [...(s.opening === undefined ? [] : [s.opening]), ...(s.lines ?? [])]] as const,
      ...Object.entries(s.answers ?? {}).map(([choice, lines]) => [`${key}/${choice}`, key, lines] as const),
      [`${key}/out`, key, out] as const,
    ];
  }),
  ...RIDER_KEYS.flatMap((who) => {
    const { scene: key, hail } = RIDERS[who];
    const lines = spoken(scene(key));
    return [[`ride/${who}`, key, lines.slice(0, hail)] as const, [`ride/${who}/again`, key, scene(key).answers?.["again"] ?? lines.slice(0, hail)] as const, [`ride/${who}/aboard`, key, lines.slice(hail)] as const];
  }),
  ...([["wreck-1", "wreck/act-1", "stoker"], ["wreck-2", "wreck/act-2", "ox"], ["wreck-3", "wreck/act-3", "yokemate"]] as const).map(([id, path, by]) => [id, id, [stringLine(path, by)]] as const),
  ...Object.entries(DEALS).map(([act, { scene: key }]) => [`deal-${act}`, key, [scene(key).opening!]] as const),
  ...OFFER_KEYS.map((k) => [`deal/${k}`, "a1-deal", [stringLine(`offer/${k}`, "villain")]] as const),
  ["deal/price", "a1-deal", [stringLine("offer/price", "villain")]],
  ["deal/taken", "a2-deal", [scene("a2-deal").close!]],
];

/** What is said at the stops that ask something of her, by id (core `MapRules.stopScenes`); an id with nothing said is not one. */
export const STOP_SCENES: Readonly<Record<string, readonly EndingSlot[]>> = Object.fromEntries(
  STOP_LINES.flatMap(([id, key, lines]) => (lines.length === 0 ? [] : [[id, picturesOf(key, lines)]])),
);

/** The people who speak at the seams, in the row scenes and at the stops, for the pack's `people`: each the bible's cast member of that id. */
export const PEOPLE: readonly PersonDef[] = [
  ...new Set(
    [...SEAM_SCENES.flatMap((s) => s.lines ?? []), ...ROW_SCENES.flatMap(spoken), ...STOP_LINES.flatMap(([, , lines]) => lines)]
      .map((l) => l.by)
      .filter((by) => by !== "player" && by !== "narrator" && FOES[by] === undefined),
  ),
].map((by) => {
  const who = story.cast.find((c) => c.id === by);
  if (who === undefined) throw new Error(`content/seams.ts: the bible's cast has no ${by}`);
  return { id: personId(by), name: who.name };
});
