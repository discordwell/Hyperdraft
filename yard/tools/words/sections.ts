// The census split for five writers (docs/yard/noir/words/sections/): every row a player reads but the rules and
// glossary text in exactly one section, decided by the row's act, kind and key; and each section's rows in the order a
// player meets them on the census's own walk of a run (route.ts). census.ts runs it:
//
//   node tools/words/census.ts sections            writes sections/<id>.keys.json and sections/README.md
//   node tools/words/census.ts sections --check    writes nothing; fails when a written file differs
//
// Each section is a test of a row, written the way its writer's brief reads. Every row is put to all five, and the
// command fails when a row that is not rules or glossary text passes none of them or more than one.

import type { FirstRun, Screen } from "./route.ts";
import type { Kind, Row, Status } from "./rows.ts";
import { PHASE } from "./rows.ts";
import { asMade } from "./table.ts";

export type SectionId = "act1" | "act2" | "act3" | "seams" | "chrome";

/** Rules and glossary text: the exact text on cards, relics, statuses and intents. It is in no section. */
const UNWRITTEN: ReadonlySet<Kind> = new Set(["rules", "glossary"]);
/** A case's own words, in its act: its lead card, its case card, the fight, its close. */
const CASE: ReadonlySet<Kind> = new Set(["lead card", "case card", "case opening", "freeze line", "case line", "step name", "room name", "case close"]);
/** Names and labels that belong to the one act they stand in, or to the whole game when they stand in several. */
const NAMED: ReadonlySet<Kind> = new Set(["enemy name", "intent name", "person name", "tooltip", "label", "log line"]);
/** The office between cases: a lead's passage as it arrives, a channel's first line, a day off's close. */
const OFFICE: ReadonlySet<Kind> = new Set(["office passage", "channel passage", "day off"]);
/** The screens between cases and acts: the title, the opening, the act cards, the cutscenes, the office's captions, the walk, the summary. */
const BETWEEN: ReadonlySet<Kind> = new Set(["title screen", "new-run screen", "black line", "intro panel", "act card", "seam panel", "office caption", "walk line", "won screen", "loss screen"]);
/** The game's own words in any act (VOICE.md rule 7). */
const OWN: ReadonlySet<Kind> = new Set(["page", "notice", "button", "heading", "screen reader", "settings", "map", "card name", "relic name", "wiki"]);
/** After the last boss: the ending of a won run, and Room 9 after a death. */
const LAST: ReadonlySet<Kind> = new Set(["ending", "room 9"]);

/** The kinds of name that BREAKS moves to chrome. */
const BREAKABLE: ReadonlySet<Kind> = new Set(["step name", "enemy name", "intent name", "person name"]);
/**
 * Names one writer settles for the whole game: each is chrome's wherever it stands. Two kinds. A name that breaks the
 * standard (VOICE.md rules 4 and 5): two names for one thing, a trade word or a story term a newcomer cannot read. And a
 * name that keeps its period word, whose tooltip or picture says what it is (VOICE.md rule 4; the owner, 2026-12-09:
 * "Period talk is fine, BTW."). Matched by text, so a name used in two cases is one entry. Every entry must name a row.
 */
export const BREAKS: readonly { readonly text: string; readonly why: string }[] = [
  { text: "Not a bull", why: "a period word, kept (a bull is a railroad policeman); one word with the Yard Bull's plate in the same fight" },
  { text: "Out past the bulls", why: "a period word, kept; one word with the Yard Bull's plate" },
  { text: "Spot the dips", why: "a period word, kept (a dip is a pickpocket); the Pickpocket plates beside it say what one is" },
  { text: "Off his bindle", why: "a period word, kept (a hobo's bedroll), the same step in Acts 1 and 3" },
  { text: "Shore the set", why: "a miner's words a newcomer cannot read" },
  { text: "Spot the slips", why: "a newcomer cannot tell the numbers game's slips" },
  { text: "the dry squad dick", why: "period words, kept (a Prohibition detective); one plate in both its cases" },
  { text: "the harbor dick", why: "a period word, kept (a dick is a detective)" },
  { text: "Precinct Dick", why: "a period word, kept" },
  { text: "Flatfoot on the Take", why: "a period word, kept (a flatfoot is a patrolman)" },
  { text: "Torpedo", why: "a period word, kept (a hired gunman); his gun and armband say what he is" },
  { text: "the stoolie", why: "a period word, kept (an informer)" },
  { text: "Mack", why: "a period word, kept (a pimp); his razor says what he does" },
  { text: "Nightbird", why: "a period word, kept (a woman of the night streets); her moves say what she does" },
  { text: "Jungle Buzzard", why: "a period word, kept (a hobo who preys on the camps)" },
  { text: "Yard Bull", why: "a period word, kept (a railroad policeman); his badge and lantern say what he is" },
  { text: "the yard bull", why: "a period word, kept; one name with Yard Bull" },
  { text: "the gate bull", why: "a period word, kept; one name with Yard Bull" },
  { text: "Sandhog", why: "a tunnel digger's word, wrong in the plan's coal pit; the plan makes him a Miner" },
  { text: "The old sandhog", why: "the same word" },
  { text: "The trapped sandhog", why: "the same word" },
  { text: "the walking delegate", why: "a period word, kept (a union's paid organizer)" },
  { text: "the dry agent", why: "a period word, kept (a federal liquor agent)" },
  { text: "The envelope's sergeant", why: "two names for one man: his plate in the fight says Benny Lusk" },
  { text: "Hod", why: "a bricklayer's word a newcomer cannot read" },
  // "Sinker" (Dunne's move, "Both Fists") went with Dunne's boss definition (story v2 C5, Her Mark 4b).
];
const BREAK_WHY: ReadonlyMap<string, string> = new Map(BREAKS.map((b) => [b.text, b.why]));
/** By the name as the table was made from it, so a name apply.ts rewrote stays where it was split (table.ts). */
const breaks = (r: Row): string | null => (BREAKABLE.has(r.kind) ? (BREAK_WHY.get(asMade(r.key, r.text)) ?? null) : null);

type Section = { readonly id: SectionId; readonly brief: string; readonly has: (r: Row) => boolean };

/** An act's own rows: its cases and names, its call (Acts 2 and 3), its office and days off (Act 1), and for Act 3 what follows the last boss. */
const ofAct =
  (n: 1 | 2 | 3) =>
  (r: Row): boolean =>
    (r.act === n && breaks(r) === null && (CASE.has(r.kind) || NAMED.has(r.kind) || (r.kind === "act call" && n !== 1) || (OFFICE.has(r.kind) && n === 1))) || (n === 3 && LAST.has(r.kind));

export const SECTIONS: readonly Section[] = [
  {
    id: "act1",
    brief: "Act 1: every case in its pool on every outcome and flag (lead cards, openings, lines, closes, step and room names), its people, its boss, its days off and its office passages.",
    has: ofAct(1),
  },
  {
    id: "act2",
    brief: "Act 2 as the plan rebuilds it, built rows and planned: its call, its cases, its people, the water, its boss.",
    has: ofAct(2),
  },
  {
    id: "act3",
    brief: "Act 3 as the plan rebuilds it, built rows and planned: its call, its cases, its people, the ritual, the last boss, the ending of a won run, and Room 9 after a death.",
    has: ofAct(3),
  },
  {
    id: "seams",
    brief: "Everything between: the title and new-run screens, the black beat, the intro panels, Act 1's call, the act cards, the cutscenes that close and open each act, the office's captions, Acts 2 and 3's office passages, arrivals and days off, the walk lines, and the summary after a won or lost run.",
    has: (r) => BETWEEN.has(r.kind) || (r.kind === "act call" && r.act === 1) || (OFFICE.has(r.kind) && r.act !== 1),
  },
  {
    id: "chrome",
    brief: "The game's own words (VOICE.md rule 7): buttons, labels, headings, notices, pencil notes and the tutorial, tooltips, settings, the map, log lines, screen-reader labels, the record notice, the page's title and the wiki; the names of cards and relics; the enemies, intents and people of no one act; and every name one writer settles for the whole game (sections/README.md).",
    has: (r) => breaks(r) !== null || OWN.has(r.kind) || (NAMED.has(r.kind) && r.act === null),
  },
];

// ---------------------------------------------------------------------------------------------- The walk's stretches

/** A stretch of the walk: before the run, the opening, a day of an act, an act's rows the walk does not meet, a seam, the ending, after the run, anywhere. */
type Stretch = { readonly rank: number; readonly label: string };

const DAY = (act: number, day: number): Stretch => ({ rank: 100 * act + day, label: `Act ${act}, day ${day}` });
const NOT_MET = (act: number): Stretch => ({ rank: 100 * act + 50, label: `Act ${act}, not on the walk` });
const SEAM = (act: number): Stretch => ({ rank: 100 * act + 90, label: `Between Acts ${act} and ${act + 1}` });
const BEFORE: Stretch = { rank: 0, label: "Before the run" };
const OPENING: Stretch = { rank: 1, label: "The run's opening" };
const ENDING: Stretch = { rank: 395, label: "The ending" };
const AFTER: Stretch = { rank: 400, label: "After the run" };
const ANYWHERE: Stretch = { rank: 500, label: "Anywhere, not on the walk" };

function screenStretch(s: Screen): Stretch {
  if (s.title === "The title screen" || s.title === "The new-run screen") return BEFORE;
  if (s.title === "The first frame of the first case, frozen" || s.title === "Black" || s.title.startsWith("A painted panel")) return OPENING;
  if (s.title === "The act card") return s.act === 1 ? OPENING : SEAM(s.act - 1);
  if (s.title.startsWith("The ending")) return ENDING;
  if (s.title === "The summary") return AFTER;
  return DAY(s.act, s.day);
}

/** Where a row the walk does not meet stands: at the end of its stretch of the run (the census's phase). */
function phaseStretch(phase: number, act: 1 | 2 | 3 | 4 | null): Stretch {
  switch (phase) {
    case PHASE.before:
      return BEFORE;
    case PHASE.opening:
      return OPENING;
    case PHASE.firstCase:
      return DAY(1, 1);
    case PHASE.act1:
      return NOT_MET(1);
    case PHASE.seam12:
      return SEAM(1);
    case PHASE.act2:
      return NOT_MET(2);
    case PHASE.seam23:
      return SEAM(2);
    case PHASE.act3:
      return NOT_MET(3);
    case PHASE.ending:
      return ENDING;
    case PHASE.over:
      return AFTER;
    default:
      // The screens' own words, the names and the wiki: an act's where they have one.
      return act === null ? ANYWHERE : NOT_MET(act);
  }
}

/** What a stretch of the walk shows, in a few words: the leads followed and the days off taken. */
function walkWhat(stretch: Stretch, screens: readonly Screen[]): string {
  if (stretch === BEFORE) return "the title and new-run screens";
  if (stretch === OPENING) return "the frozen first frame, black, the intro panels, the act card";
  if (stretch.label.startsWith("Between")) return "the act card";
  if (stretch === ENDING) return "the ending's panels";
  if (stretch === AFTER) return "the summary of a won run";
  const what = screens.flatMap((s) => {
    const m = /^(?:A lead's card|The case card): (.*)$/.exec(s.title);
    if (m !== null) return [m[1]!];
    if (s.title === "Study" || s.title === "Rest" || s.title === "The Fence") return [s.title];
    if (s.title === "The office: a passage") return ["a passage"];
    return [];
  });
  return [...new Set(what)].join("; ") || "the office";
}

// ---------------------------------------------------------------------------------------------- Units, for the README

const ACT_FIELD: Readonly<Record<string, string>> = { call: "the call", caption: "the office's caption", beat: "the walk line", hazed: "the hazed districts" };

/** What a row is part of, for grouping a section's rows the walk does not meet: a case, a lead, a table, a file. */
function unitOf(key: string, names: ReadonlyMap<string, string>): string {
  let m: RegExpExecArray | null;
  if ((m = /^(?:content|noirStory)\.cases\[([^\]]+)\]/.exec(key)) !== null) return `Case: ${names.get(`case:${m[1]}`) ?? m[1]}`;
  if ((m = /^(?:content\.leads|noirStory\.leads|leadHooks)\[([^\]]+)\]/.exec(key)) !== null) return `Lead: ${names.get(`lead:${m[1]}`) ?? m[1]}`;
  if ((m = /^noirStory\.daysOff\[(\d)\//.exec(key)) !== null) return `Act ${m[1]}'s days off`;
  if ((m = /^noirStory\.channels\[[^\]]+\]\.joint\[(\d)\]/.exec(key)) !== null) return `Act ${m[1]}'s channels, the first line of a passage`;
  if ((m = /^noirStory\.acts\[(\d)\]\.(\w+)/.exec(key)) !== null) return `Act ${m[1]}: ${ACT_FIELD[m[2]!] ?? m[2]}`;
  if (key === "noirStory.black") return "The black beat";
  if (key.startsWith("noirStory.intro")) return "The intro panels";
  if (/^content\.acts\[\d\]\.ending/.test(key)) return "The ending";
  if ((m = /^content\.acts\[(\d)\]\.(?:boss\.topUp|carried)/.exec(key)) !== null) return `Act ${Number(m[1]) + 1}'s kit: the pieces it starts with and the boss's top-up`;
  if (key.startsWith("content.acts[")) return "The act cards";
  if (key.startsWith("content.enemies[")) return "Enemy kinds and their intents";
  if (key.startsWith("content.cards[")) return "Card names";
  if (key.startsWith("content.relics[")) return "Relic names";
  if (key.startsWith("content.people[")) return "People's names";
  if (key.startsWith("content.flags[")) return "Flags, as the Casebook says them";
  if (key.startsWith("noirWords.")) return "The log's words";
  if (key.startsWith("noirCity.")) return "The map's names and tags";
  if (key.startsWith("wiki.")) return "The wiki";
  if ((m = /^plan:STORY\.md §([\d.]+)/.exec(key)) !== null) return `STORY.md §${m[1]}, planned`;
  if ((m = /^yard\/(?:packages\/)?(.+?):\d+/.exec(key)) !== null) return m[1]!;
  return key;
}

// ---------------------------------------------------------------------------------------------- The split

type Placed = {
  readonly row: Row;
  readonly stretch: Stretch;
  /** The walk's screen (1-based) where the row is first shown, or null. */
  readonly met: number | null;
  /** The order within the walk: the screen, then the place on it. */
  readonly at: number;
  readonly census: number;
};

type Entry = {
  readonly key: string;
  readonly kind: Kind;
  readonly act: 1 | 2 | 3 | 4 | null;
  readonly status: Status;
  readonly words: number;
  readonly stretch: string;
  readonly met: number | null;
  readonly firstRunNew: number | null;
  readonly breaks?: string;
  readonly text: string;
};

export type Split = { readonly files: Readonly<Record<string, string>>; readonly problems: readonly string[] };

const sum = (rs: readonly Row[]): number => rs.reduce((n, r) => n + r.words, 0);

export function split(rows: readonly Row[], run: FirstRun, phases: ReadonlyMap<string, number>): Split {
  const problems: string[] = [];

  // Every row to every section: a row that is not rules or glossary text is in exactly one; rules text in none.
  const home = new Map<string, SectionId>();
  for (const r of rows) {
    const ins = SECTIONS.filter((s) => s.has(r)).map((s) => s.id);
    if (UNWRITTEN.has(r.kind)) {
      if (ins.length > 0) problems.push(`${r.key} (${r.kind}) is rules or glossary text but is in ${ins.join(", ")}`);
    } else if (ins.length !== 1) problems.push(`${r.key} (${r.kind}, act ${r.act}) is in ${ins.length === 0 ? "no section" : `two: ${ins.join(", ")}`}`);
    else home.set(r.key, ins[0]!);
  }
  for (const b of BREAKS) if (!rows.some((r) => BREAKABLE.has(r.kind) && asMade(r.key, r.text) === b.text)) problems.push(`BREAKS names "${b.text}", which no step, enemy, intent or person is called`);

  // Where the walk first shows each row: its screen, and its place on that screen.
  const metAt = new Map<string, { screen: number; at: number }>();
  run.screens.forEach((s, i) =>
    s.words.forEach((w, j) => {
      if (w.key !== undefined && !metAt.has(w.key)) metAt.set(w.key, { screen: i, at: i * 1000 + j });
    }),
  );
  const lastFirstRun = run.act1 + 1;
  const names = new Map<string, string>();
  for (const r of rows) {
    const c = /^content\.cases\[([^\]]+)\]\.name$/.exec(r.key);
    if (c !== null) names.set(`case:${c[1]}`, r.text);
    const l = /^content\.leads\[([^\]]+)\]\.title$/.exec(r.key);
    if (l !== null) names.set(`lead:${l[1]}`, r.text);
  }

  const placed: Placed[] = rows.flatMap((row, census) => {
    if (!home.has(row.key)) return [];
    const m = metAt.get(row.key);
    const stretch = m !== undefined ? screenStretch(run.screens[m.screen]!) : phaseStretch(phases.get(row.key) ?? PHASE.anytime, row.act);
    return [{ row, stretch, met: m === undefined ? null : m.screen + 1, at: m?.at ?? Number.MAX_SAFE_INTEGER, census }];
  });
  // The read-through: stretch by stretch; in each, what the walk shows in the order shown, then the rest in the census's order.
  placed.sort((a, b) => a.stretch.rank - b.stretch.rank || a.at - b.at || a.census - b.census);

  const bySection = (id: SectionId) => placed.filter((p) => home.get(p.row.key) === id);
  const files: Record<string, string> = {};
  for (const s of SECTIONS) {
    const ps = bySection(s.id);
    const entries: Entry[] = ps.map((p) => {
      const why = breaks(p.row);
      return {
        key: p.row.key,
        kind: p.row.kind,
        act: p.row.act,
        status: p.row.status,
        words: p.row.words,
        stretch: p.stretch.label,
        met: p.met,
        firstRunNew: p.met !== null && p.met <= lastFirstRun ? p.met : null,
        ...(why === null ? {} : { breaks: why }),
        text: p.row.text,
      };
    });
    const built = ps.filter((p) => p.row.status === "built").map((p) => p.row);
    const planned = ps.filter((p) => p.row.status === "planned").map((p) => p.row);
    const head = {
      about: `Section ${s.id} of the census (../census.json): the rows one writer holds, in the order a player meets them. Made by yard/tools/words/census.ts sections; do not edit. "met" is the walk's screen that first shows the row (route.ts; screens 1 to ${lastFirstRun} are first-run.new.md's), "firstRunNew" the first-run.new.md screen that already decides it, "breaks" why a name is here.`,
      section: s.id,
      brief: s.brief,
      rows: ps.length,
      words: sum(ps.map((p) => p.row)),
      built: { rows: built.length, words: sum(built) },
      planned: { rows: planned.length, words: sum(planned) },
    };
    const json = JSON.stringify(head, null, 1).replace(/\n\}$/, "");
    files[`${s.id}.keys.json`] = `${json},\n "keys": [\n${entries.map((e) => `  ${JSON.stringify(e)}`).join(",\n")}\n ]\n}\n`;
  }
  files["README.md"] = readme(rows, placed, home, run, names);
  return { files, problems };
}

// ---------------------------------------------------------------------------------------------- The README

function readme(rows: readonly Row[], placed: readonly Placed[], home: ReadonlyMap<string, SectionId>, run: FirstRun, names: ReadonlyMap<string, string>): string {
  const lastFirstRun = run.act1 + 1;
  const unwritten = rows.filter((r) => UNWRITTEN.has(r.kind));
  const of = (id: SectionId) => placed.filter((p) => home.get(p.row.key) === id);
  const count = (ps: readonly Placed[], st: Status) => {
    const rs = ps.filter((p) => p.row.status === st).map((p) => p.row);
    return `${rs.length} / ${sum(rs)}`;
  };
  const table = [
    "| Section | Built: rows / words | Planned: rows / words | All: rows / words | Met on the walk | Decided by first-run.new.md |",
    "|---|---:|---:|---:|---:|---:|",
    ...SECTIONS.map((s) => {
      const ps = of(s.id);
      return `| [${s.id}](${s.id}.keys.json) | ${count(ps, "built")} | ${count(ps, "planned")} | ${ps.length} / ${sum(ps.map((p) => p.row))} | ${ps.filter((p) => p.met !== null).length} | ${ps.filter((p) => p.met !== null && p.met <= lastFirstRun).length} |`;
    }),
    `| **All five** | **${count(placed, "built")}** | **${count(placed, "planned")}** | **${placed.length} / ${sum(placed.map((p) => p.row))}** | **${placed.filter((p) => p.met !== null).length}** | **${placed.filter((p) => p.met !== null && p.met <= lastFirstRun).length}** |`,
    `| Rules and glossary, in none | | | ${unwritten.length} / ${sum(unwritten)} | | |`,
  ].join("\n");

  const kinds = (set: ReadonlySet<Kind>) => [...set].join(", ");
  const breakList = BREAKS.map((b) => {
    const rs = rows.filter((r) => BREAKABLE.has(r.kind) && asMade(r.key, r.text) === b.text);
    const acts = [...new Set(rs.map((r) => r.act))].map((a) => (a === null ? "all acts" : `Act ${a}`)).join(", ");
    return `- "${b.text}" (${rs[0]?.kind ?? "?"}, ${acts}): ${b.why}.`;
  }).join("\n");

  const sectionOrder = SECTIONS.map((s) => {
    const ps = of(s.id);
    // The stretches this section's rows stand in, in the walk's order.
    const stretches = [...new Map(ps.map((p) => [p.stretch.rank, p.stretch])).values()];
    const lines = stretches.map((st) => {
      const inSt = ps.filter((p) => p.stretch.rank === st.rank);
      const screens = run.screens.map((sc, i) => ({ sc, n: i + 1 })).filter(({ sc }) => screenStretch(sc).rank === st.rank);
      const range = screens.length === 0 ? "" : screens.length === 1 ? `${screens[0]!.n}` : `${screens[0]!.n}–${screens[screens.length - 1]!.n}`;
      const what = screens.length === 0 ? "not on the walk" : walkWhat(st, screens.map((x) => x.sc));
      const met = inSt.filter((p) => p.met !== null).length;
      return `| ${st.label} | ${range} | ${what} | ${met} | ${inSt.length - met} | ${sum(inSt.map((p) => p.row))} |`;
    });
    // The rows the walk does not meet, by what they are part of, in the order of the read-through.
    const units = new Map<string, Placed[]>();
    for (const p of ps.filter((x) => x.met === null)) {
      const u = unitOf(p.row.key, names);
      units.set(u, [...(units.get(u) ?? []), p]);
    }
    const unitLines = [...units.entries()].map(([u, us]) => `| ${u} | ${[...new Set(us.map((p) => p.stretch.label))].join("; ")} | ${us.length} | ${sum(us.map((p) => p.row))} |`);
    return `### ${s.id}

${s.brief}

| Stretch | Walk screens | What the walk shows there | Rows met there | Rows placed there, not met | Words |
|---|---|---|---:|---:|---:|
${lines.join("\n")}

Not met on the walk, by what each row is part of (${ps.filter((p) => p.met === null).length} rows):

| Part | Stretch | Rows | Words |
|---|---|---:|---:|
${unitLines.join("\n")}`;
  }).join("\n\n");

  return `# Her Mark's words, in five sections

Five writers rewrite the rest of Her Mark's words under \`../VOICE.md\`, side by side. This page says who holds which rows of the census (\`../census.json\`) and the order a player meets them. It is made by the census tool: run \`node tools/words/census.ts sections\` from \`yard/\` (with \`--check\` it writes nothing and fails when these files are out of date); do not edit it by hand. The census files must be current first.

Each \`<section>.keys.json\` beside this page lists that section's rows in the order of a read-through: its census key, kind, act, status, words, the stretch of the run it stands in, the walk's screen that first shows it (\`met\`), the screen of \`../first-run.new.md\` that already decides it (\`firstRunNew\`; those lines stand as written unless a reader finds a fault), why chrome holds a name (\`breaks\`), and its text.

Every row of the census is in exactly one section, except the rules and glossary text (the exact text on cards, relics, statuses and intents), which is in none and is not rewritten for voice. Each section is a test of a row, written the way its brief reads; the command puts every row to all five and fails when a row is in no section or in two.

## The sections

Rows and words, built and planned. "Met on the walk" counts the rows the census's walk shows; "decided" counts those its first ${lastFirstRun} screens show, which \`first-run.new.md\` rewrote screen by screen.

${table}

## How a row is placed

By its kind, then its act, then its key:

| Kind | Section |
|---|---|
| ${kinds(CASE)} | its act's |
| ${kinds(NAMED)} | its act's when it has one act; chrome when it belongs to several or to none (a client string, an enemy kind or a person in two acts, a flag set in two acts) |
| act call | Act 1's: seams (it is the run's opening, and first-run.new.md moved it into the intro panels); Acts 2 and 3's: the act's |
| ${kinds(OFFICE)} | Act 1's: act1; Acts 2 and 3's: seams |
| ${kinds(BETWEEN)} | seams, in every act |
| ${kinds(LAST)} | act3 |
| ${kinds(OWN)} | chrome |
| rules, glossary | none |

Choices the briefs left open, made here:

- **The office.** Act 1's brief holds its days off and passages, so act1 has every Act 1 passage, arrival and day off; the seams' brief holds the office, so the seams have those of Acts 2 and 3, and every act's caption and walk line. Under \`VOICE.md\` a lead arriving is a picture in the office and its words are on its lead card, so for Acts 2 and 3 the seams writer pictures the arrival and the act's writer writes the card: one lead, told once.
- **The calls.** Act 2's brief names its call; Act 3's is held the same way. Act 1's is the seams', with the black beat and the intro.
- **After the last boss.** The ending of a won run (with the Ledger's front page set on its panel) and Room 9 are act3's; the summary screen after a won or lost run is the seams'.
- **The census's acts.** A person belongs to the one act whose cases they stand or speak in, a flag to the one act whose content sets it, and a plan line in the case tables to its case's act. Names, people and flags of several acts are chrome's, so one writer keeps each name the same everywhere.
- **Names one writer settles for the whole game** go to chrome wherever they stand, matched by text: a name that breaks the standard, and a name that keeps its period word (\`../VOICE.md\` rule 4):

${breakList}

Card and relic names are all chrome's, since no act holds them; their text is rules text and in no section.

## The order met

The walk is the census's own (\`route.ts\`): the owner's run r-a7cea61f on Hard, so its screens 1 to ${lastFirstRun} are \`first-run.new.md\`'s screens 1 to ${lastFirstRun}, then Acts 2 and 3 as built, by one fixed rule for the days. No fight is played. A row the walk shows stands where it is first shown. A row it does not show stands at the end of its stretch of the run, in the census's order (the order the game's tables give a run): another cold open on day 1, an act's other cases, outcomes and flags at the end of that act, a cutscene between its acts, the plan's lines where the plan puts them, the names and the client's other strings at the end. Acts 2 and 3 are walked as built; the plan moves some cases (Section Four to day 1, Union Hall to day 11, a new midpoint), so their writers lay those out by \`STORY.md\` section 5.

${sectionOrder}
`;
}
