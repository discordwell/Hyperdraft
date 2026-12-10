// The census for a person (census.md: the totals, then the first run's text through Act 1 in the order met) and the
// first run as a player sees it (first-run.md: each screen in a line, then its words, and nothing a player would not
// know).

import type { Class, FirstRun, Screen, Shown } from "./route.ts";
import type { Kind, Row, Status } from "./rows.ts";
import { wordCount } from "./rows.ts";

const CLASSES: readonly Class[] = ["story", "screen", "name", "rules", "note"];
const CLASS_WORDS: Readonly<Record<Class, string>> = {
  story: "story (narration and speech)",
  screen: "the screen's own words (buttons, headings, labels, notices)",
  name: "names (cases, leads, steps, enemies, cards, places)",
  rules: "card and relic text",
  note: "pencil notes (once a profile)",
};

/** Distinct strings shown in some screens, each counted once however often it shows, by class. */
function tally(screens: readonly Screen[]): { readonly by: Readonly<Record<Class, number>>; readonly strings: number; readonly total: number } {
  const seen = new Set<string>();
  const by: Record<Class, number> = { story: 0, screen: 0, name: 0, rules: 0, note: 0 };
  for (const s of screens)
    for (const w of s.words) {
      const k = `${w.cls}\u0000${w.text}`;
      if (seen.has(k)) continue;
      seen.add(k);
      by[w.cls] += wordCount(w.text);
    }
  return { by, strings: seen.size, total: CLASSES.reduce((n, c) => n + by[c], 0) };
}

/** As shown, each time a screen shows it: the words a player passes over, repeats included. */
const shownWords = (screens: readonly Screen[]): number => screens.reduce((n, s) => n + s.words.reduce((m, w) => m + wordCount(w.text), 0), 0);

function kindTable(rows: readonly Row[]): string {
  const kinds = [...new Set(rows.map((r) => r.kind))];
  const cell = (k: Kind, st: Status) => {
    const rs = rows.filter((r) => r.kind === k && r.status === st);
    return rs.length === 0 ? "" : `${rs.length} / ${rs.reduce((n, r) => n + r.words, 0)}`;
  };
  const sum = (st: Status) => {
    const rs = rows.filter((r) => r.status === st);
    return `**${rs.length} / ${rs.reduce((n, r) => n + r.words, 0)}**`;
  };
  const lines = kinds.map((k) => `| ${k} | ${cell(k, "built")} | ${cell(k, "planned")} | ${cell(k, "rules")} |`);
  return ["| Kind of screen | Built: strings / words | Planned | Rules |", "|---|---|---|---|", ...lines, `| **All** | ${sum("built")} | ${sum("planned")} | ${sum("rules")} |`].join("\n");
}

function tallyTable(parts: readonly { readonly name: string; readonly screens: readonly Screen[] }[]): string {
  const ts = parts.map((p) => ({ ...p, t: tally(p.screens), shown: shownWords(p.screens) }));
  return [
    `| | ${ts.map((t) => t.name).join(" | ")} |`,
    `|---|${ts.map(() => "---:").join("|")}|`,
    ...CLASSES.map((c) => `| ${CLASS_WORDS[c]} | ${ts.map((t) => t.t.by[c]).join(" | ")} |`),
    `| **Words, each string once** | ${ts.map((t) => `**${t.t.total}**`).join(" | ")} |`,
    `| Distinct strings | ${ts.map((t) => t.t.strings).join(" | ")} |`,
    `| Words as shown, repeats included | ${ts.map((t) => t.shown).join(" | ")} |`,
    `| Screens | ${ts.map((t) => t.screens.length).join(" | ")} |`,
  ].join("\n");
}

const readThrough = (screens: readonly Screen[]): string =>
  screens
    .map((s, i) => {
      const lines = s.words.map((w: Shown) => `- \`${w.kind} · ${wordCount(w.text)}\` ${w.text}`);
      return [`**${i + 1}. ${s.title}** (Act ${s.act}, day ${s.day})`, "", ...(lines.length === 0 ? ["- (no words)"] : lines)].join("\n");
    })
    .join("\n\n");

export function censusMd(rows: readonly Row[], run: FirstRun): string {
  const ten = run.screens.slice(0, run.tenMinutes + 1);
  const act1 = run.screens.slice(0, run.act1 + 1);
  const all = run.screens;
  const planned = rows.filter((r) => r.status === "planned");
  const built = rows.filter((r) => r.status === "built");
  const story = new Set<Kind>(["black line", "intro panel", "act card", "act call", "case opening", "case line", "case close", "channel passage", "office passage", "office caption", "day off", "walk line", "seam panel", "ending", "room 9"]);
  const storyRows = built.filter((r) => story.has(r.kind));
  return `# Her Mark: every word a player reads

Made by \`yard/tools/words/census.ts\` (run \`node tools/words/census.ts\` from \`yard/\`; \`--check\` says whether these files are current). The list itself is \`census.json\` beside this file: ${rows.length} rows, one for every string a player can read, in the order a run meets them. Each row has its key (the content's own path to the string, a client file and line, or the plan's section and slot), the text, its word count, the kind of screen, who speaks, when it shows, the picture under it, and whether it is built, planned or rules text.

Where the rows come from: the game's own tables, walked (the content's cases, leads, enemies, cards, relics, people, flags and acts; the story between cases; the board's hooks; the city; the words and statuses; the wiki's data); the client's source, read with a parser (titles, buttons, notices, tooltips, the new-run screen, the recording notice, Settings, the summary and Room 9), with the log's sentences and the rules' labels; and the story's plan (\`docs/yard/noir/story-v3/STORY.md\`) for the lines it holds that the game does not show yet, marked planned. A plan line the game already shows is listed once, as built. A word is a run of characters between spaces holding a letter or a digit; a client template's code in braces counts as one word.

## Totals

### By kind of screen

${kindTable(rows)}

The story's own words, built (the black line, the intro, act cards, calls, case openings and lines, closes, passages, captions, days off, the walk, the ending, Room 9): **${storyRows.length} strings, ${storyRows.reduce((n, r) => n + r.words, 0)} words.** Planned and not built: **${planned.length} strings, ${planned.reduce((n, r) => n + r.words, 0)} words.**

### What one run reads

The run counted is the owner's first run on this build: run \`r-a7cea61f\` in \`yard/playtests/runlogs\` (2026-12-09, a new profile, Hard, seed ${run.seed}), whose content is this content. Its first ten minutes (9.8 by its clock) were: the cold open, Somebody's Been in Her Room; day 2, Sorkin Writes Everything Down; day 3, the fire on Tar Street by The Fire Bell; day 4, a Study. From day 5 the route is this tool's: the midpoint, the elites before their last days, the cook's lead to the wine cellar, a Rest, the water tower, then the boss. Acts 2 and 3 go on by one rule (what must be followed, else a day off every third day, else the lead that closes soonest). The choices, day by day: ${run.choices.map((c) => `\`${c}\``).join(", ")}.

No fight was played to get these screens: the rules closed each case by its steps as it began and turned the day as they do after any win, so the leads that arrived are the ones this seed gives this route, and every passage is the story's own telling, as the client calls it. A fight's words are read from its first turn (the run bar, its line, the open steps, the enemies, the hand, END TURN), with what its later beats and waves bring.

How the words are counted: every string shown at rest on each screen the route passes, each distinct string counted once however often it shows (a card's name and type on every face, its text the first time it is read); tooltips, which show only on a point or a press, and labels only a screen reader reads are left out. The words "as shown" count every showing.

${tallyTable([
  { name: "First ten minutes", screens: ten },
  { name: "Act 1", screens: act1 },
  { name: "A whole won run", screens: all },
])}

The whole won run is the built game: its Acts 2 and 3 are the story before the plan (Dry Work, the Last Call cold open, Under Crown Hill), not \`STORY.md\`'s.

## The first run, through Act 1, in the order met

Each line is a string as the screen shows it, with its kind and its word count. The screens are described in \`first-run.md\` beside this file.

${readThrough(act1)}
`;
}

export function firstRunMd(run: FirstRun): string {
  const screens = run.screens.slice(0, run.act1 + 1);
  const body = screens
    .map((s, i) => {
      const words = s.words.length === 0 ? ["(no words)"] : s.words.map((w) => w.text);
      return [`## ${i + 1}. ${s.title}`, "", `*${s.what}*`, "", ...words.map((w) => `> ${w}`).flatMap((w, k) => (k === 0 ? [w] : [">", w]))].join("\n");
    })
    .join("\n\n");
  return `# A first run, from the title to the end of the first act

${body}
`;
}
