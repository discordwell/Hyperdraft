// The first game's bible takes its lines from the game (BUILD-WORDS.md W12: "the bible's lines follow the table"). Run
// from yard/:
//
//   node games/four-dollars/bible/write-told.ts            writes games/four-dollars/bible/told.ts
//   node games/four-dollars/bible/write-told.ts --check    writes nothing; fails when told.ts differs from what it would write
//
// Each scene of the bible is placed on what the game shows for it: a built case, an act's cutscene, the intro, the
// ending or an office day. The tool writes that place's lines as the story checks read them from the game
// (packages/lint/src/story/of-game.ts): the way in (a lead card's speech, or the line the fight opens on), the fight's lines,
// the close and the speech after it, each beside the face that says it, so no line is typed here. A scene placed on nothing says no line: the office's days
// and the act calls are pictures since W3 and W4. Speakers are the bible's cast ids where the cast holds the person.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Line as CoreLine } from "../../../packages/core/src/index.ts";
import { noir, noirStory } from "../../../packages/content-noir/src/index.ts";
import { contentOf } from "../../../packages/lint/src/story/of-game.ts";
import type { Line, Scene } from "../../../packages/lint/src/story/types.ts";

const yard = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const OUT = join(yard, "games/four-dollars/bible/told.ts");

/**
 * Where a bible scene stands in the game. `case`: a built case; `in: "frame"` where the plan brings it in with no lead
 * card (a spine case the game reaches by a card: Section Four, the Last Rally), so its way in is the line its fight
 * opens on. `card`: a case the plan holds and the game does not build, brought in by a built lead card, its close drawn.
 */
type Place =
  | { readonly case: string; readonly in?: "frame" }
  | { readonly card: string }
  | { readonly cutscene: string }
  | { readonly intro: true }
  | { readonly ending: true }
  | { readonly day: readonly [1 | 2 | 3, number] }
  | { readonly none: string };

const PLACES: Readonly<Record<string, Place>> = {
  "a1.intro": { intro: true },
  "a1.call": { none: "no act call (W3)" },
  "a1.room": { case: "somebodys_been_in_her_room" },
  "a1.night-court": { case: "night_court" },
  "a1.fulton": { case: "fulton_street_at_dawn" },
  "a1.office": { none: "the office's caption and tooltip are cut (W4)" },
  "a1.jungle": { case: "the_jungle_under_the_viaduct" },
  "a1.wine-cellar": { case: "wine_cellar" },
  "a1.letter": { case: "ashworth_study" },
  "a1.water-tower": { case: "chalk_on_the_water_tower" },
  "a1.gray-homburg": { case: "the_gray_homburg" },
  "a1.clean-hands": { case: "a_clean_pair_of_hands" },
  "a1.shakedown": { case: "ninth_street_shakedown" },
  "a1.smoke": { case: "smoke_over_tar_street" },
  "a1.sorkin": { case: "sorkin_writes_everything_down" },
  "a1.big-sal": { case: "big_sals_back_office" },
  "a1.peacoat": { case: "twelve_dollars_and_a_watch" },
  "a1.school": { case: "the_school_on_cable_street" },
  "a1.day9": { day: [1, 9] },
  "a1.loft.cage": { case: "the_ledger_cage" },
  "a1.loft.vault": { case: "sorkins_vault" },
  "a1.loft.roofs": { case: "the_roofs" },
  "a1.close": { cutscene: "a1.closing" },
  "a2.open": { cutscene: "a2.opening" },
  "a2.call": { none: "no act call (W3)" },
  "a2.office": { none: "the office's caption and tooltip are cut (W4)" },
  "a2.section-four": { case: "section_four", in: "frame" },
  // Built (Her Mark 4b, story v2 C4): Nell's card brings it, the Miner opens it, and its close is drawn with no words.
  "a2.down-nine": { case: "down_number_nine" },
  "a2.day5": { none: "the toe tag's words are painted (plan:STORY.md §10.2)" },
  "a2.day7": { none: "an arrival is a picture (W4)" },
  "a2.day9": { none: "an arrival is a picture (W4)" },
  "a2.day10": { none: "the handbill's words are painted" },
  "a2.rally": { case: "union_hall_the_last_rally", in: "frame" },
  "a2.gate": { case: "sluice_gate_nine" },
  "a2.molly-b": { case: "crates_off_the_molly_b" },
  "a2.steward": { case: "the_steward_in_the_footing" },
  "a2.plates": { case: "glass_plates" },
  "a2.rosa": { case: "rosa_hears_things" },
  "a2.hill-account": { case: "the_hill_account" },
  "a2.last-call": { case: "last_call_at_the_gilded_bell" },
  "a2.furnace": { case: "the_deacons_furnace" },
  "a2.pour-night": { case: "pour_night" },
  "a2.benny": { case: "bennys_envelope" },
  "a2.policy-writer": { case: "the_policy_writer_act2" },
  "a2.pit-mouth": { case: "the_tunnel_mouth_act2" },
  "a2.close": { cutscene: "a2.closing" },
  "a3.open": { cutscene: "a3.opening" },
  "a3.call": { none: "no act call (W3)" },
  "a3.office": { none: "the office's caption and tooltip are cut (W4)" },
  "a3.ball": { case: "the_civic_improvement_ball" },
  "a3.day5": { none: "an arrival is a picture (W4)" },
  "a3.discovery": { case: "the_reading_room" },
  "a3.day9": { none: "an arrival is a picture (W4)" },
  "a3.mirrors": { case: "ashworths_mirrors" },
  "a3.choir": { case: "the_athenaeum_choir" },
  "a3.every-death": { case: "every_death_in_harrow" },
  "a3.man-in-rain": { case: "the_man_in_the_rain" },
  "a3.lamplighters": { case: "the_lamplighters_round" },
  "a3.stop-press": { case: "stop_press" },
  "a3.rats": { case: "rats_in_the_coal_cellar_act3" },
  "a3.coffee": { case: "coffee_in_the_jungle_act3" },
  "a3.last-car": { case: "the_last_car_up_the_hill_act3" },
  "a3.truck": { case: "a_truck_off_pier_nine_act3" },
  // Story v2 C10 (Her Mark 4c): the house is ten cases, one for each kit, with the same lines; the bible reads the first.
  "a3.house": { case: "the_ashworth_house_bell_candle" },
  "a3.ending": { ending: true },
};

/** The game's speaker ids the bible's cast names otherwise: a person's, a fighter's cast name, a bust's. */
const CAST: Readonly<Record<string, string>> = {
  // Act 2's Hale keeps the kind id mayor_hale (Her Mark 4b's ruling 3); one person in the bible. Since C10 (Her Mark 4c)
  // he is the one kind named Mayor Hale.
  mayor_hale: "hale",
  // The Miner (the kind's id stays `sandhog`, the split's ruling 3).
  sandhog: "miner",
  desk_sergeant: "sergeant",
  big_sal: "sal",
  cobbler: "feld",
  chairman: "gorski",
  inspector: "ostrow",
  benny_lusk: "benny",
  "Benny Lusk": "benny",
  "Stanley Kowalczyk": "stanley",
  "Fritz Haller": "haller",
  augie_paper: "augie",
};
/**
 * The spoken lines the game does not build yet (`plan:` and `new:` keys whose text the table keeps), placed in their
 * scene after the game's lines, by the speaker the table's `why` names. None since Her Mark 4c: Act 2's went as 4b built
 * them, and Ashworth's "Come in, Mr. Sloane. That one is yours." is the house's beat line (story v2 C10).
 */
const PLANNED: Readonly<Record<string, readonly { readonly key: string; readonly by: string }[]>> = {};

/**
 * Lines the game gives a stand-in until the story build makes the speaker the plan names (the table's `why`). None since
 * Her Mark 4b: Hale says "The water's fine." and Dunne tells the Rally's floor Augie is company, each as the game has it.
 */
const SPOKEN: readonly { readonly scene: string; readonly says: RegExp; readonly by: string }[] = [];

/** A line that hints at the turn (default 7), with nothing said beside it to explain it: the plan's fifth tapping. */
const HINTED: readonly { readonly scene: string; readonly says: RegExp; readonly hint: NonNullable<Line["hint"]> }[] = [
  { scene: "a2.section-four", says: /five of them tapping/, hint: { cover: null } },
];

/** The dates a line states (rule 12), found by the words that state them. */
const DATED: readonly { readonly scene: string; readonly says: RegExp; readonly dates: NonNullable<Line["dates"]> }[] = [
  { scene: "a1.intro", says: /^Ten years ago/, dates: [{ since: "dot-went-on-account", years: 10 }, { person: "dot", age: 9, year: 1921 }] },
  { scene: "a1.intro", says: /when she was nine/, dates: [{ person: "dot", age: 9, year: 1921 }] },
  { scene: "a2.plates", says: /at the flood in 1889/, dates: [{ event: "first-flood", year: 1889 }] },
  { scene: "a3.every-death", says: /for eighty-two years/, dates: [{ since: "charter", years: 82 }] },
];

const table = new Map((JSON.parse(readFileSync(join(yard, "../docs/yard/noir/words/words.json"), "utf8")) as { entries: { key: string; new: string | null }[] }).entries.map((e) => [e.key, e.new]));
const said = (key: string): string => {
  const text = table.get(key);
  if (text === undefined || text === null) throw new Error(`the words table holds no line at ${key}`);
  return text;
};

/** A line in the bible's cast ids; a close whose picture carries it and shows no one is the screen's, not Augie's. */
const as = (l: Line): Line => ({ by: l.text === "" && l.by === "augie" ? "narrator" : (CAST[l.by] ?? l.by), text: l.text });
const face = (key: string): string => (key === "augie" ? "augie" : key.startsWith("bust/") ? key.slice("bust/".length) : "narrator");
const core = (l: CoreLine): Line => ({ by: l.who.by === "augie" ? "augie" : l.who.by === "person" ? l.who.person : (l.who.cast ?? l.who.enemy), text: l.says });

type Told = { readonly opening?: Line; readonly lines: readonly Line[]; readonly close?: Line };

const view = (await contentOf(noir, "four-dollars", null)).story;
const sceneOf = (key: string): Scene => {
  const s = view.scenes.find((x) => x.key === key);
  if (s === undefined) throw new Error(`the game has no scene ${key}`);
  return s;
};
const cases = noir.content.cases as Readonly<Record<string, (typeof noir.content.cases)[keyof typeof noir.content.cases]>>;

/** A case's step lines (rule 175, said as each step fills), which the story checks' reader does not read: in beat order. */
const stepLines = (id: string): Line[] => (cases[id]?.beats ?? []).flatMap((b) => b.steps.flatMap((st) => (st.line === undefined ? [] : [core(st.line)])));

function told(place: Place): Told {
  if ("none" in place) return { lines: [] };
  // The intro's way in is Augie's line on black, every run (the owner, 2026-12-20); its panels, once a profile.
  if ("intro" in place)
    return { opening: as({ by: face(noirStory.opening.by), text: noirStory.opening.line }), lines: noirStory.intro.flatMap((p) => [...(p.line === undefined || p.by === undefined ? [] : [{ by: face(p.by), text: p.line }]), ...(p.then === undefined ? [] : [{ by: face(p.then.by), text: p.then.line }])]).map(as) };
  if ("day" in place) {
    const d = noirStory.acts.find((a) => a.act === place.day[0])?.days?.[place.day[1]];
    return { lines: d?.words === undefined || d.speaker === undefined ? [] : [as({ by: face(d.speaker), text: d.words.join(" ") })] };
  }
  if ("ending" in place) {
    const act = noir.content.acts[noir.content.acts.length - 1]!;
    return { lines: (act.ending ?? []).flatMap((slot) => slot.flatMap((c) => (c.says === null ? [] : Array.isArray(c.says) ? (c.says as readonly CoreLine[]) : [c.says as CoreLine]).map(core))).map(as) };
  }
  if ("cutscene" in place) return { lines: (sceneOf(place.cutscene).lines ?? []).map(as) };
  if ("card" in place) {
    // The card's speech is the way in of the case it brings in the game; the plan's close is a picture.
    const l = noir.content.leads[place.card as keyof typeof noir.content.leads];
    if (l === undefined) throw new Error(`the game has no lead ${place.card}`);
    const brought = sceneOf(l.target.kind === "case" ? l.target.case : l.target.routes[0].case);
    if (brought.opening === undefined) throw new Error(`no card speech for ${place.card}`);
    return { opening: as(brought.opening), lines: [], close: { by: "narrator", text: "" } };
  }
  const s = sceneOf(place.case);
  const steps = stepLines(place.case);
  if (place.in !== "frame") return { ...(s.opening === undefined ? {} : { opening: as(s.opening) }), lines: [...(s.lines ?? []), ...steps].map(as), ...(s.close === undefined ? {} : { close: as(s.close) }) };
  const k = cases[place.case]!;
  const opens = k.opening === null ? null : core(k.opening);
  const rest = (s.lines ?? []).filter((l) => opens === null || l.by !== opens.by || l.text !== opens.text);
  return { opening: as(opens ?? { by: "narrator", text: k.name }), lines: [...rest, ...steps].map(as), ...(s.close === undefined ? {} : { close: as(s.close) }) };
}

/** A scene's lines with the plan's lines after the game's, and each line's dates. */
function placed(key: string, place: Place): Told {
  const t = told(place);
  const date = (l: Line): Line => {
    const d = DATED.find((x) => x.scene === key && x.says.test(l.text));
    const by = SPOKEN.find((x) => x.scene === key && x.says.test(l.text))?.by ?? l.by;
    const h = HINTED.find((x) => x.scene === key && x.says.test(l.text));
    return { ...l, by, ...(d === undefined ? {} : { dates: d.dates }), ...(h === undefined ? {} : { hint: h.hint }) };
  };
  const lines = [...t.lines, ...(PLANNED[key] ?? []).map((p) => ({ by: p.by, text: said(p.key) }))];
  return { ...(t.opening === undefined ? {} : { opening: date(t.opening) }), lines: lines.map(date), ...(t.close === undefined ? {} : { close: date(t.close) }) };
}
for (const d of [...DATED, ...SPOKEN, ...HINTED]) {
  const t = placed(d.scene, PLACES[d.scene]!);
  if (![t.opening, ...t.lines, t.close].some((l) => l !== undefined && d.says.test(l.text))) throw new Error(`no line of ${d.scene} says ${d.says}`);
}

const q = (s: string) => JSON.stringify(s);
const literal = (v: unknown) => JSON.stringify(v).replace(/"(\w+)":/g, "$1: ").replace(/,(?=\w+: )/g, ", ").replace(/\{/g, "{ ").replace(/\}/g, " }");
const line = (l: Line) => `{ by: ${q(l.by)}, text: ${q(l.text)}${l.dates === undefined ? "" : `, dates: ${literal(l.dates)}`}${l.hint === undefined ? "" : `, hint: ${literal(l.hint)}`} }`;
const out = [
  "// Written by write-told.ts beside it, from the game as the story checks read it: each scene's lines, the words table's,",
  "// beside the face that says each one. Do not edit by hand: run `node games/four-dollars/bible/write-told.ts` from yard/.",
  "",
  'import type { Line } from "../../../packages/lint/src/story/types.ts";',
  "",
  "export type Told = { readonly opening?: Line; readonly lines: readonly Line[]; readonly close?: Line };",
  "",
  "export const told: Readonly<Record<string, Told>> = {",
  ...Object.entries(PLACES).flatMap(([key, place]) => {
    const t = placed(key, place);
    return [
      `  ${q(key)}: {`,
      ...(t.opening === undefined ? [] : [`    opening: ${line(t.opening)},`]),
      t.lines.length === 0 ? "    lines: []," : `    lines: [\n${t.lines.map((l) => `      ${line(l)},`).join("\n")}\n    ],`,
      ...(t.close === undefined ? [] : [`    close: ${line(t.close)},`]),
      "  },",
    ];
  }),
  "};",
  "",
].join("\n");

if (process.argv.includes("--check")) {
  const had = readFileSync(OUT, "utf8");
  if (had !== out) {
    console.error(`bible --check: ${OUT} differs from the game's lines; run node games/four-dollars/bible/write-told.ts`);
    process.exit(1);
  }
  console.log("bible --check: told.ts holds the game's lines");
} else {
  writeFileSync(OUT, out);
  console.log(`bible: wrote ${Object.keys(PLACES).length} scenes to ${OUT}`);
}
