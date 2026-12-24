// The story's scenes the run plays between fights, as pictures of their lines, two lines a picture (core `EndingSays`
// holds at most two), each said by the content's speaker for the bible's: Daisy is the hero, the Devil and the bosses
// are their foes, and the crew are people of the pack (`PEOPLE`). The pictures' art is the graphics lane's: each is
// named `scene/<the scene's key>`.
//
// - The seams between acts (B5.14-seam-shown, gate `content.act-seams`; T5 r1 finding 4): each act that leads to another
//   closes on the story's closing scene, and the next opens on its opening scene, as the story's seams list them
//   (bible/story.ts `seams`: a1-close then a2-open, a2-close then a3-open).
// - The chart's row scenes (content/map.ts; story 6.2 and 13, "To A1"; ask T7-scene-days): The First Switch on Act 1's
//   row 1, before the first fight, and each act's midpoint (row 6) and late scene (row 10), each played as the train comes to its row, whatever
//   stop it then takes. First One's Free (day 1.5) is not one: no page plays it.
// - What is said at the stops that ask something of her (`STOP_SCENES`; mechanics/road/stops.ts names which, by id): one line
//   where an Unknown stop or a rider has one, as the train comes to it; what Lost and Herd answers one who asks; the Devil's
//   price. The rest say nothing, and what has no words has no page: a choice goes straight on to what it gives.
//
// A line that turns on what the run has done (bible `only`) is chosen by the run's flags as its picture is shown, and one
// about one of an act's several bosses (bible `boss`) by the boss the run was dealt; a whole scene about one plays in no
// other run. Where a scene's picture shows the act's own boss (bible `showsBoss`), a run with another has its words with
// `ON_THE_LAND` behind the picture's name: they are said over the train as it runs.

import type { Condition, EnemyId, EndingSays, EndingSlot, Line, PersonDef, Speaker } from "../../../packages/core/src/index.ts";
import { HERO, flagId, personId } from "../../../packages/core/src/index.ts";
import type { Line as StoryLine, Scene } from "../../../packages/lint/src/story/types.ts";
import { story } from "../bible/story.ts";
import { EVENT_KEYS } from "./events/index.ts";
import type { ActNo, FightKey } from "./keys.ts";
import { FIGHTS, FIGHT_KEYS, fight, fightsOf, foe } from "./keys.ts";
import { RIDERS, RIDER_KEYS } from "./riders.ts";

/** The fight that plays a boss's scene; null for a boss the bible has and the game has not yet. */
const fightOf = (sceneKey: string): FightKey | null => FIGHT_KEYS.find((k) => FIGHTS[k].kind === "boss" && FIGHTS[k].scene === sceneKey) ?? null;

/** The bible's speakers the pack holds as foes: each act's bosses, the Devil among them, by the first foe of their (first) fight. */
const FOES: Readonly<Record<string, EnemyId>> = Object.fromEntries(
  [...story.spine.bosses].reverse().flatMap((b) => {
    const key = fightOf(b.scene);
    if (key === null) return [];
    const [first] = FIGHTS[key].room;
    return [[b.boss, foe(typeof first === "string" ? first : first.foe)]];
  }),
);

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
function twoByTwo(panel: string, lines: readonly StoryLine[]): { readonly panel: string; readonly says: EndingSays }[] {
  return Array.from({ length: Math.ceil(lines.length / 2) }, (_, i) => {
    const two = lines.slice(i * 2, i * 2 + 2).map(lineOf);
    return { panel, says: two.length === 1 ? [two[0]!] : [two[0]!, two[1]!] };
  });
}

/** Behind a scene's picture's name: said over the running land, for the picture shows somebody who is not there. */
export const ON_THE_LAND = "@land";

/** What holds in a run that ends its act on this boss. The act's own waits in a run that was dealt nobody too. */
function waits(k: FightKey): readonly Condition[] {
  const [own, ...others] = fightsOf(FIGHTS[k].act, "boss");
  return k === own ? others.map((o) => ({ cond: "boss", case: fight(o), is: false })) : [{ cond: "boss", case: fight(k), is: true }];
}
/** The runs a scene plays in: every one, or those that end their act on the boss it is about. */
export function playsIn(s: Scene): readonly Condition[] {
  if (s.boss === undefined) return [];
  const k = fightOf(s.boss);
  if (k === null) throw new Error(`content/seams.ts: ${s.key} is about ${s.boss}, which is no boss's scene`);
  return waits(k);
}

/** One telling of a scene: the runs it is for, the lines it keeps and the picture it is drawn as. */
type Telling = { readonly when: readonly Condition[]; readonly keeps: (l: StoryLine) => boolean; readonly panel: string };

/** A scene told for each boss its act may deal, where its lines or its picture turn on which; once for all where they don't. */
function byBoss(s: Scene, lines: readonly StoryLine[]): readonly Telling[] {
  const panel = `scene/${s.key}`;
  for (const l of lines) if (l.boss !== undefined && fightOf(l.boss) === null) throw new Error(`content/seams.ts: ${s.key} has a line for ${l.boss}, which is no boss's scene`);
  if (s.boss !== undefined || (s.showsBoss !== true && lines.every((l) => l.boss === undefined))) return [{ when: playsIn(s), keeps: () => true, panel }];
  return fightsOf(s.act as ActNo, "boss").map((k, i): Telling => ({ when: waits(k), keeps: (l) => l.boss === undefined || l.boss === FIGHTS[k].scene, panel: i === 0 || s.showsBoss !== true ? panel : `${panel}${ON_THE_LAND}` }));
}

/** A scene whose lines turn on a flag of the run (`only`) told each way: with the flag set, and without. */
function byFlag(key: string, lines: readonly StoryLine[]): readonly Omit<Telling, "panel">[] {
  const flags = [...new Set(lines.flatMap((l) => (l.only === undefined ? [] : [l.only.replace(/^!/, "")])))];
  if (flags.length > 1) throw new Error(`content/seams.ts: ${key} turns on ${flags.join(" and ")}, and a scene turns on one`);
  const [flag] = flags;
  if (flag === undefined) return [{ when: [], keeps: () => true }];
  return [true, false].map((set) => ({ when: [{ cond: "flag" as const, flag: flagId(flag), set }], keeps: (l: StoryLine) => l.only === undefined || (l.only === flag) === set }));
}

/** A scene's lines as its pictures, told for the boss and the flag the run has. */
function picturesOf(s: Scene, lines: readonly StoryLine[]): EndingSlot[] {
  const told = byBoss(s, lines).flatMap((b) =>
    byFlag(s.key, lines).map((f) => ({ when: [...b.when, ...f.when], pictures: twoByTwo(b.panel, lines.filter((l) => b.keeps(l) && f.keeps(l))) })),
  );
  return Array.from({ length: Math.max(0, ...told.map((t) => t.pictures.length)) }, (_, i) =>
    told.flatMap(({ when, pictures }) => (pictures[i] === undefined ? [] : [{ when, ...pictures[i] }])) as unknown as EndingSlot,
  );
}

/** A seam's scene as its pictures: its lines. */
const cutscene = (key: string): EndingSlot[] => picturesOf(scene(key), scene(key).lines ?? []);

/** A scene's spoken lines, in order: its way in, its lines, its way out; a way its picture carries (no words) is the picture's. */
const spoken = (s: Scene): StoryLine[] => [...(s.opening === undefined ? [] : [s.opening]), ...(s.lines ?? []), ...(s.close === undefined ? [] : [s.close])].filter((l) => l.text !== "");

/** The story's scenes the chart plays as the train comes to their row (the header's list), in the story's order. */
export const ROW_SCENES: readonly Scene[] = story.scenes.filter((s) => s.slot === "midpoint" || s.slot === "late" || (s.slot === "office" && Number.isInteger(s.day)));

/** A row scene's pictures: every line of it that is spoken. */
export const rowPictures = (s: Scene): EndingSlot[] => picturesOf(s, spoken(s));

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

/** The seams' scenes, as the story's seams name them. */
const SEAM_SCENES: readonly Scene[] = story.seams.flatMap((s) => s.steps.flatMap((x) => (x.kind === "closing" || x.kind === "opening" ? [scene(x.scene)] : [])));

// ---- what is said at a stop ------------------------------------------------------------------------------------------

/** What the Devil asks for his offers, said once for both. */
function price(): StoryLine {
  const said = story.strings?.find((x) => x.path === "offer/price");
  if (said === undefined) throw new Error("content/seams.ts: the bible has no offer/price");
  return { by: "villain", text: said.text };
}

/** Each line said at a stop, by its scene's id, with the story's scene it is drawn as. */
const STOP_LINES: readonly (readonly [string, string, readonly StoryLine[]])[] = [
  ...EVENT_KEYS.flatMap((key) => {
    const s = scene(key);
    return [[key, key, spoken(s)] as const, ...Object.entries(s.answers ?? {}).map(([choice, lines]) => [`${key}/${choice}`, key, lines] as const)];
  }),
  ...RIDER_KEYS.map((who) => [`ride/${who}`, RIDERS[who].scene, spoken(scene(RIDERS[who].scene))] as const),
  ["deal/price", "a1-deal", [price()]],
];

/** What is said at the stops that ask something of her, by id (core `MapRules.stopScenes`); an id with nothing said is not one. */
export const STOP_SCENES: Readonly<Record<string, readonly EndingSlot[]>> = Object.fromEntries(
  STOP_LINES.flatMap(([id, key, lines]) => (lines.length === 0 ? [] : [[id, picturesOf(scene(key), lines)]])),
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
