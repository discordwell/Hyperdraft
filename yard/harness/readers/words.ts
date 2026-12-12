// The cold read (docs/yard/harness/WORDS.md, "How a line is judged"; BRIEF 5.21, the owner 2026-12-09: "my guy these
// words are absolutely insane"). A reader that has seen none of the game's documents is shown one line a player reads,
// with only what a player would have seen before it: the page's picture, and the lines before it on the route. It
// answers the standard's three questions: would a person say this, as written; what does it mean, and who is speaking
// to whom; would the screen lose anything a player needs without it. It gives no credit for cleverness.
//
// This file is the part with no model and no browser: what a route of lines is and how one is read off a game, what a
// reader is asked about a line and how the answer is graded, the plants and the known-good lines a reader is
// calibrated on, and which lines a run reads. `words-stage.ts` calls the readers; `checks/words/` reads the answers.
//
// A route is every line a player reads, once, in the order a run meets it:
// - the recorded pages (a client the shell draws), at one size, in a run's order read off their tags (the title and its
//   drawers, the new run, the introduction, the run by act, the ending), each page's words in reading order: its story
//   lines, the game's names (a person, an enemy, a place, a step: any string the game's content or story names a thing
//   by), and the game's own words (headings, buttons, notes, prompts, and what a control says on hover). Card text and
//   a card's face on a control are not read: card text is held to its effects (BRIEF 5.4). A name keeps the game's own
//   way of talking (WORDS.md rule 9), and is read as a name. A control whose hover words hold its face is read by them
//   alone;
// - then the telling between encounters (the pack's export the manifest names `story`), on one dealt run, each line not
//   already drawn on a recorded page, with the screen it is on told in words;
// - or a route written as screens (`## N. title`, the picture in an italic line, each line a `> ` line), as the first
//   game's census writes its first run: what calibration reads.
// A string that differs only in its numbers ("Health 61 of 70") is read once, where it first shows.

import { createHash } from "node:crypto";
import type { FactsSet, FrameFactsV2, Page } from "../checks/screen/facts.ts";
import { isV2 } from "../checks/screen/screen.ts";
import type { Story } from "../../packages/lint/src/story/types.ts";
import { dealRun, linesOf } from "../../packages/lint/src/story/runs.ts";
import { INTRO_TAG, introScreenOf } from "../../packages/shell/src/page.ts";
import type { Answer, Grade, Words } from "./types.ts";
import type { Voice } from "./voice.ts";
import { isPeriodWord, periodWordsIn, readVoice } from "./voice.ts";

// ---- a route -------------------------------------------------------------------------------------------------------

/** What the screen shows when a line is read: a recorded page, photographed for the reader, or the screen told in words. */
export type Shown = { readonly page: string } | { readonly told: string };

export type Said = {
  /** Where the line stands and what it says, stable across runs: a cache key is made from it and what precedes it. */
  readonly key: string;
  readonly text: string;
  /**
   * `story`: a line spoken or told. `name`: the game's name for a person, an enemy, a card, a place or a step. `own`: the
   * game's own words to the player (a heading, a button, a note, a hover).
   */
  readonly kind: "story" | "own" | "name";
  /** Who the screen shows saying it, when the route knows; null for the game's own words and untold speakers. */
  readonly by: string | null;
  /** What it is, in a player's words: "a line of the story", "a button", "a note on the screen", "what a control says when pointed at". */
  readonly as: string;
  readonly shown: Shown;
  /** The screen it is on: a line's own screen precedes it whatever its kind. */
  readonly screen: string;
  /** The date its owner worded it (WORDS.md: a line the owner worded is his, and is kept). */
  readonly owner?: string;
};

export type Route = {
  readonly game: string;
  readonly lines: readonly Said[];
  /** The game's period and trade, as its voice page states them (voice.ts); absent, none is stated. */
  readonly voice?: Voice;
  /** The game's names, as its content and story give them: a string a page shows that is one is read as a name. */
  readonly names?: readonly string[];
  /** What the route was read from, and what it could not read, in words. */
  readonly from: readonly string[];
  readonly blind: readonly string[];
};

/** A string as a key: its case, spacing and numbers aside, so "Health 61 of 70" and "Health 70 of 70" are one line. */
export const normal = (s: string): string => s.toLowerCase().replace(/\d+/g, "#").replace(/\s+/g, " ").trim();

/** Holds a word of two letters or more: a run of numbers or glyphs is not words. */
const hasWords = (s: string): boolean => /\p{L}{2}/u.test(s);

const hash = (...parts: readonly string[]): string => createHash("sha256").update(parts.join("\0")).digest("hex").slice(0, 20);

/** The size pages are read at: words, not layout, are what is asked. */
export const WORDS_SIZE = "1440x900";

/**
 * A page's place in a run, read off its tags: the title, the new run, the introduction by its screens in order
 * (page.ts INTRO_SCREEN_TAG; asks T2-intro-pictures), the run by act, the ending.
 */
function placeOf(p: Page, index: number): readonly [number, number, number] {
  const tags = p.frame.tags;
  const kind = isV2(p.facts) ? (p.facts as FrameFactsV2).page.kind : null;
  const act = Number(tags.find((t) => t.startsWith("act:"))?.slice(4) ?? "0") || 0;
  const group = kind === "title" ? 0 : kind === "newRun" ? 1 : tags.includes(INTRO_TAG) ? 2 : kind === "ending" ? 4 : 3;
  return [group, group === 3 ? act : group === 2 ? introScreenOf(tags) : 0, index];
}

const STORY_KINDS = new Set(["story", "line"]);
const OWN_KINDS: Readonly<Record<string, string>> = { screen: "words on the screen: a heading, a button or a note", prompt: "what the screen asks the player to do", tooltip: "a note that shows when the player points at something" };

/** What a name is, in a player's words. */
export const AS_NAME = "a name the game gives: a person, an enemy, a card, a place or a step";

/** A page's lines in reading order: its story lines, the game's names and its own words, each once. */
export function pageLines(p: Page, names: ReadonlySet<string> = new Set()): readonly Said[] {
  if (!isV2(p.facts)) return [];
  const f = p.facts as FrameFactsV2;
  const runs: { y: number; x: number; said: Omit<Said, "key"> }[] = [];
  const shown: Shown = { page: p.at };
  const screen = p.frame.id;
  // On a page of the run's introduction only its own words are read: the page under it is covered and inert, and its
  // words are read where the run meets that page (asks T2-intro-pictures: a fight's labels were read before the intro).
  const intro = p.frame.tags.includes(INTRO_TAG);
  const underIntro = (h: { readonly region: string | null } | null): boolean => h !== null && (h.region?.startsWith("intro") ?? false);
  for (const t of f.text) {
    if (intro && underIntro(t.over)) continue;
    const kind = STORY_KINDS.has(t.kind) ? "story" : Object.hasOwn(OWN_KINDS, t.kind) ? "own" : null;
    if (kind === null || !hasWords(t.text)) continue;
    const name = kind === "own" && names.has(normal(t.text));
    runs.push({ y: t.box.y, x: t.box.x, said: { text: t.text, kind: name ? "name" : kind, by: null, as: kind === "story" ? "a line of the story" : name ? AS_NAME : OWN_KINDS[t.kind]!, shown, screen } });
  }
  // A control that is a card (a card's middle inside its box) shows the card's face: a name and numbers, not read.
  const inside = (b: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }, x: number, y: number) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
  const isCard = (b: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }) => f.cards.some((k) => inside(b, k.box.x + k.box.w / 2, k.box.y + k.box.h / 2));
  // A control whose hover words hold every word of its face ("Pick23" beside "Forge Pick to bluesilver") is read once, by them.
  const wordsOf = (t: string): string[] => t.toLowerCase().match(/\p{L}{2,}/gu) ?? [];
  const within = (face: string, aria: string | null) => aria !== null && wordsOf(face).every((w) => wordsOf(aria).includes(w));
  for (const c of f.controls) {
    if (!c.shown) continue;
    if (intro && (c.inert || c.coveredBy.some(underIntro))) continue;
    // A button or a link is the game's own words to the player even when its label is one of the game's names: it says
    // what the player does, and a period word on it fails by rule (the HH check, 2026-12-09: "YARD BULL" on a button
    // was read as the enemy Yard Bull's name and passed the rule).
    if (hasWords(c.text) && !isCard(c.box) && !within(c.text, c.aria)) runs.push({ y: c.box.y, x: c.box.x, said: { text: c.text, kind: "own", by: null, as: c.kind === "link" ? "a link" : "a button", shown, screen } });
    // What a control says when pointed at or read aloud, where it says more than its face.
    if (c.aria !== null && hasWords(c.aria) && normal(c.aria) !== normal(c.text)) runs.push({ y: c.box.y, x: c.box.x, said: { text: c.aria, kind: "own", by: null, as: "what a control says when the player points at it", shown, screen } });
  }
  runs.sort((a, b) => a.y - b.y || a.x - b.x);
  const seen = new Set<string>();
  const out: Said[] = [];
  for (const r of runs) {
    const k = `${r.said.kind}\0${normal(r.said.text)}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push({ ...r.said, key: hash("page", r.said.kind, normal(r.said.text)) });
  }
  return out;
}

/** The recorded pages' lines, in a run's order, each string once where it first shows; `names`, the game's names. */
export function pagesRoute(game: string, set: FactsSet, names: readonly string[] = []): Route {
  const named = new Set(names.map(normal));
  const pages = [...set.pages()].filter((p) => p.size === WORDS_SIZE);
  const v1 = pages.filter((p) => !isV2(p.facts)).length;
  const placed = pages.map((p, i) => ({ p, at: placeOf(p, i) })).sort((a, b) => a.at[0] - b.at[0] || a.at[1] - b.at[1] || a.at[2] - b.at[2]);
  const seen = new Set<string>();
  const lines: Said[] = [];
  for (const { p } of placed)
    for (const s of pageLines(p, named)) {
      if (seen.has(s.key)) continue;
      seen.add(s.key);
      lines.push(s);
    }
  return {
    game,
    lines,
    ...(names.length === 0 ? {} : { names }),
    from: [`${pages.length - v1} recorded pages at ${WORDS_SIZE}, ${set.build}`],
    blind: v1 > 0 ? [`${v1} pages of a client with its own build: its facts do not say which words are story and which the game's own, so they are not read`] : [],
  };
}

/** The telling's lines on one dealt run, each with its screen told in words; a line already in `drawn` is left out. */
export function tellingRoute(game: string, story: Story, drawn: ReadonlySet<string> = new Set(), seed = 1): Route {
  const names = new Map(story.cast.map((p) => [p.id, p.name]));
  const run = dealRun(story, seed);
  const lines: Said[] = [];
  const seen = new Set<string>();
  for (const scene of run.scenes) {
    const people = [...new Set((scene.shows ?? []).map((s) => s.as ?? names.get(story.pictures.find((x) => x.key === s.picture)?.person ?? "") ?? s.as ?? "").filter((n) => n !== ""))];
    const told = `${scene.title}${people.length === 0 ? "" : `: ${people.join(", ")} in the picture`}`;
    for (const l of linesOf(scene)) {
      const k = normal(l.text);
      if (!hasWords(l.text) || drawn.has(k) || seen.has(k)) continue;
      seen.add(k);
      const by = l.by === "narrator" ? null : (names.get(l.by) ?? l.by);
      lines.push({ key: hash("telling", scene.key, k), text: l.text, kind: "story", by, as: by === null ? "a line of the story, told" : "a line of the story, spoken", shown: { told }, screen: `scene:${scene.key}` });
    }
  }
  return { game, lines, from: [`the telling, on one dealt run (seed ${seed}): ${run.scenes.length} scenes`], blind: [] };
}

/** One route after another: the second's lines already in the first are left out; the first's voice and names kept. */
export function joinRoutes(a: Route, b: Route): Route {
  const have = new Set(a.lines.map((l) => normal(l.text)));
  return { ...a, lines: [...a.lines, ...b.lines.filter((l) => !have.has(normal(l.text)))], from: [...a.from, ...b.from], blind: [...a.blind, ...b.blind] };
}

/**
 * The game's names, as its content and story give them: every `name` and `title` its content's records hold, at any
 * depth (an enemy, a card, a relic, a case and its steps), and the story's people and scenes. No game's fields are
 * named: a record that names a thing calls it `name` or `title`.
 */
export function namesOf(content: unknown, story: Story | null = null): readonly string[] {
  const out = new Set<string>();
  const walk = (v: unknown, depth: number): void => {
    if (depth > 8 || v === null || typeof v !== "object") return;
    if (Array.isArray(v)) return v.forEach((x) => walk(x, depth + 1));
    for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
      if ((k === "name" || k === "title") && typeof x === "string" && hasWords(x) && x.length <= 60) out.add(x);
      else walk(x, depth + 1);
    }
  };
  walk(content, 0);
  for (const p of story?.cast ?? []) out.add(p.name);
  for (const sc of story?.scenes ?? []) if (typeof sc.title === "string" && hasWords(sc.title)) out.add(sc.title);
  return [...out];
}

/**
 * A route written as screens: each screen a `## N. title` heading, the picture in an italic line under it (words painted
 * into it between « and »), then each line as a `> ` line. The first game's census writes its first run this way
 * (`first-run.md`); calibration reads it. A screen's lines are its own words unless they end a sentence, then story.
 */
export function screensRoute(game: string, md: string, owner: ReadonlyMap<string, string> = new Map()): Route {
  const voice = readVoice(md, `${game}'s screens`);
  const lines: Said[] = [];
  let screen = "";
  let told = "";
  let n = 0;
  let lastCard = -1;
  for (const raw of md.split("\n")) {
    const h = /^## (\d+)\. (.*)$/.exec(raw);
    if (h !== null) {
      screen = `screen:${h[1]}`;
      told = h[2]!.trim();
      continue;
    }
    if (screen === "") continue;
    if (raw.startsWith("*") && told !== "" && !told.includes("\n")) {
      told = `${told}\n${raw.replace(/^\*|\*$/g, "").replace(/[[\]]/g, "").trim()}`;
      continue;
    }
    if (!raw.startsWith(">")) continue;
    const text = raw.replace(/^>\s?/, "").trim();
    if (!hasWords(text)) continue;
    // A card's `Name · TYPE` line and the rules text under it are not read (BRIEF 5.4 holds card text to its effects).
    if (CARD_LINE.test(text)) {
      lastCard = n;
      continue;
    }
    if (lastCard === n) {
      lastCard = -1;
      continue;
    }
    const story = /[.?!]["'”’]?$/.test(text) && text.split(/\s+/).length > 3;
    const said: Said = { key: hash("screens", screen, String(n++), normal(text)), text, kind: story ? "story" : "own", by: null, as: story ? "a line of the story, or a note" : "words on the screen: a heading, a button or a name", shown: { told: told.replace(/\n/, ": ") }, screen, ...(owner.has(text) ? { owner: owner.get(text)! } : {}) };
    lines.push(said);
  }
  return { game, lines, ...(voice.told === null && voice.words.length === 0 ? {} : { voice }), from: [`a route written as screens: ${new Set(lines.map((l) => l.screen)).size} screens`], blind: [] };
}

/** A card as the screens format writes it: `Jab · ATTACK`. */
const CARD_LINE = /\s·\s[A-Z][A-Z ]+$/;

// ---- what precedes a line --------------------------------------------------------------------------------------------

/** The most words of what precedes a line a reader is handed, the most recent kept†. */
export const BEFORE_WORDS = 2500;

const wordsIn = (s: string): number => s.split(/\s+/).filter(hasWords).length;

/**
 * What a player has read before line `i`: every story line before it on the route, and every line before it on its own
 * screen, oldest first, cut to the most recent `BEFORE_WORDS`. The game's own words on another screen are not handed on:
 * a button's meaning is its own screen's.
 */
export function beforeOf(route: Route, i: number): { readonly lines: readonly Said[]; readonly cut: number } {
  const me = route.lines[i]!;
  const all = route.lines.slice(0, i).filter((l) => l.kind === "story" || l.screen === me.screen);
  let words = 0;
  let from = all.length;
  while (from > 0 && words + wordsIn(all[from - 1]!.text) <= BEFORE_WORDS) words += wordsIn(all[--from]!.text);
  return { lines: all.slice(from), cut: from };
}

/** The line's cache key: its text, who says it, its screen and what precedes it. A change to any asks it again. */
export function lineKey(route: Route, i: number): string {
  const l = route.lines[i]!;
  const before = beforeOf(route, i).lines;
  const shown = "page" in l.shown ? `page:${l.shown.page.replace(/ @.*$/, "")}` : `told:${l.shown.told}`;
  return hash(l.text, l.by ?? "", l.kind, shown, ...before.map((b) => `${b.by ?? ""}:${b.text}`));
}

// ---- the question ----------------------------------------------------------------------------------------------------

export const WORDS_ID = "words";

const SYSTEM =
  "You read the words of a video game cold. You have seen nothing of the game but what you are shown here, and nothing of how it was made. You answer about one line from that alone, as a player would take it, and give no credit for cleverness.";

const QUESTIONS = [
  "Three questions about the line, as the game's standard asks them:",
  "1. Would a person say this, as written? Read it aloud as the one who says it, to the one in front of them, at that moment; a narrator's line as someone would tell it across a table. It fails when nobody would put it that way: a run of clipped fragments, three short beats with a turn on the last, a line that ends on a moral, a reversal or a simile, a thing called by a word that speaker would not use. The talk of the game's period or trade, in what one of its people says or in a name, is no fault when the sentence around it is one a person would say. The game's own words to the player (a heading, a button, a note, what a hover means) are plain words that say what a player needs: no word of the game's period or trade, and nothing from the game's workshop (how far it is built, a stage, a rule number, an id).",
  "2. In your own words, what does it mean, and who is speaking to whom? Use only what you were shown: a name, a place or a word the game has not shown or made plain is one you do not know. A word of the game's period or trade, said by one of its people or in a name, is not one you need to know first: name it as unknown only when, not knowing it, a player would miss what the line tells them.",
  "3. Would the screen lose anything a player needs if the line were gone? A player needs what lets them follow the story and play: who someone is, what they want or fear, what happened, what to do. A line that only says again what the picture or an earlier line has already made plain is not needed.",
].join("\n");

/** The cold read's words and options: the base every line's question is made from (its version is the readers'). */
export const WORDS_QUESTION: Words = {
  id: WORDS_ID,
  system: SYSTEM,
  ask: `A player of a game you have never seen has seen what follows, in order, and now reads one more line.\n\n<the game's period and trade>\n\n<what the screen shows>\n\n<what the player read before>\n\n<the line>\n\n${QUESTIONS}`,
  fields: {
    say: {
      yes: "yes: a person would say this, as written, here",
      wording: "no: nobody says or writes it this way",
      much: "no: it is far more than anyone would say here at once",
    },
    meaning: {
      clear: "I can tell what it means and who is speaking to whom",
      partly: "only partly: it leans on a name, a place or a word that a player who has seen only this does not know",
      lost: "no: I cannot tell what it means",
    },
    needed: {
      yes: "yes: without it a player would miss something they need",
      no: "no: it only says again what the picture or an earlier line has made plain, or nothing a player needs",
    },
  },
  free: {
    instead: "what a person would say here instead, or the line as it stands if it stands",
    means: "what it means, and who is speaking to whom",
    unknown: "each name, place or word in it you do not know yet, written as the line writes it, separated by commas, or nothing",
    lost: "what a player would lose without it, or nothing",
  },
};

const quote = (l: Said): string => `${l.by === null ? "" : `${l.by}: `}"${l.text}"`;

/** The question about line `i` of a route: its screen, what was read before it, and the line, filled into the base. */
export function askOf(route: Route, i: number): Words {
  const l = route.lines[i]!;
  const before = beforeOf(route, i);
  const screen = "page" in l.shown ? "What the screen shows: the attached picture of the screen the line is on." : `What the screen shows (told in words, with no picture): ${l.shown.told}`;
  const read = before.lines.length === 0 ? "What the player read before: nothing yet." : `What the player read before, in order${before.cut > 0 ? " (the most recent only)" : ""}:\n${before.lines.map((b) => `- ${quote(b)}`).join("\n")}`;
  const line = `The line (${l.as}${l.by === null ? "" : `, said by ${l.by}`}):\n"${l.text}"`;
  const v = route.voice;
  const period = v === undefined || (v.told === null && v.words.length === 0) ? "The game's period and trade: the game does not say." : `The game's period and trade, as the game states them: ${v.told ?? "not told in words"}${v.words.length === 0 ? "" : ` Its words of them: ${v.words.join(", ")}.`}`;
  return { ...WORDS_QUESTION, ask: WORDS_QUESTION.ask.replace("<the game's period and trade>", period).replace("<what the screen shows>", screen).replace("<what the player read before>", read).replace("<the line>", line) };
}

/** The terms a reader named as not known yet ("the Ragman, Crown Hill"), each as written; none for "nothing". */
export function unknownTerms(a: Answer): readonly string[] {
  return (a["unknown"] ?? "")
    .split(/[,;\n]|\band\b/)
    .map((t) => t.trim().replace(/^["'“‘]+|["'”’.!?]+$/g, "").trim())
    .filter((t) => t !== "" && !/^(nothing|none|n\/a|no)$/i.test(t));
}

const bare = (t: string): string => normal(t).replace(/^(the|a|an) /, "").replace(/[^\p{L}\p{N}' #]+/gu, " ").replace(/\s+/g, " ").trim();

/**
 * Whether a term was shown before line `i` of a route: it stands in an earlier line of any kind (a story line, a heading,
 * a name on the map), or in the picture of an earlier screen or the line's own, told in words (a sign, a name painted on
 * it). A reader
 * reads only what precedes a line within `BEFORE_WORDS`, and of the game's own words only its screen's, so a name the
 * game showed further back is one it may not know; the route knows.
 */
export function shownBefore(route: Route, i: number): (term: string) => boolean {
  const own = route.lines[i]?.shown;
  const texts = [...route.lines.slice(0, i).flatMap((l) => [l.text, ...("told" in l.shown ? [l.shown.told] : [])]), ...(own !== undefined && "told" in own ? [own.told] : [])].map(bare);
  return (term) => {
    const t = bare(term);
    if (t.length < 2) return false;
    const re = new RegExp(`(^|[^\\p{L}\\p{N}])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\p{L}\\p{N}])`, "u");
    return texts.some((x) => re.test(x));
  };
}

/**
 * A line reads when a person would say it as written and a player who has seen only the game understands it (the first
 * two questions). A reader that understands it only partly names what it does not know: when every such name stands
 * earlier on the route (`shown`), the game has shown it, and the line is understood (WORDS.md rule 3). The third
 * question, whether the screen needs it, is kept apart as `cut`: the readers would cut the line. It is listed and never
 * fails a line, because on the first game's rewritten opening the readers called lines its judges chose to keep "not
 * needed" wherever the picture showed the same thing (yard/notes/harness-HG-c.md), and a screen's words are budgeted
 * by the screen checks.
 */
export function gradeWords(a: Answer, shown: (term: string) => boolean = () => false): Grade & { readonly cut: boolean } {
  const wrong: string[] = [];
  if (a["say"] !== "yes") wrong.push(a["say"] === "much" ? "far more than anyone would say here at once" : "nobody says it this way");
  const unknown = unknownTerms(a);
  const notShown = unknown.filter((t) => !shown(t));
  if (a["meaning"] === "lost") wrong.push("its meaning is lost");
  else if (a["meaning"] === "partly" && (unknown.length === 0 || notShown.length > 0)) wrong.push(`${notShown.length === 0 ? "a name, place or word in it" : notShown.map((t) => `"${t}"`).join(", ")} is not yet known`);
  else if (a["meaning"] !== "clear" && a["meaning"] !== "partly") wrong.push("its meaning is not answered");
  const instead = (a["instead"] ?? "").trim();
  return { reads: wrong.length === 0, why: wrong.length === 0 ? "reads" : `${wrong.join("; ")}${instead === "" ? "" : `; a person would say: ${instead}`}`, cut: a["needed"] === "no" };
}

/**
 * A line's answer graded on its route: a name the route showed before it counts as known, and so, in a line of the
 * story or a name, does a word of the game's period or trade (WORDS.md rule 9: it stays in the mouths that would use
 * it and in the names; a reader who does not know it has not found a fault). A reader who cannot tell what the line
 * means at all still fails it.
 */
export function gradeLine(route: Route, i: number, a: Answer): Grade & { readonly cut: boolean } {
  const shown = shownBefore(route, i);
  const voice = route.voice;
  const talk = route.lines[i]!.kind !== "own" && voice !== undefined;
  return gradeWords(a, talk ? (t) => shown(t) || isPeriodWord(voice, t) : shown);
}

/**
 * The rule read before any reader (WORDS.md rule 9): the game's own words to the player hold no word of its period or
 * trade, outside a name of the game's they quote ("SHOP", never "THE FENCE"). Why line `i` fails by it, or null.
 */
export function ruleFault(route: Route, i: number): string | null {
  const l = route.lines[i]!;
  if (l.kind !== "own" || route.voice === undefined) return null;
  const found = periodWordsIn(route.voice, l.text, route.names ?? []);
  return found.length === 0 ? null : `a word of the game's period or trade in its own words to the player (${found.map((w) => `"${w}"`).join(", ")}): they stay plain`;
}

// ---- calibration -----------------------------------------------------------------------------------------------------

/**
 * One calibration line: the line at `at` of `route`, which a trusted reader must pass or must fail. `on: "say"` grades
 * it on the first question alone (would a person say this, as written): a reader that fails it only for its meaning has
 * not heard what is wrong with it.
 */
export type CalLine = { readonly name: string; readonly expect: "reads" | "does not read"; readonly route: Route; readonly at: number; readonly on?: "say" };

/**
 * The owner's line (BRIEF 5.21), planted where a route's first story line stands on a route that shows its name ("Dot":
 * the first game's), as it always was. On any other game a reader fails it because "carbon" and "Dot" are unknown there,
 * not because nobody would say it (the HI check, finding 6), so it tests nothing there and is not laid: the clipped line
 * tests the ear on every game.
 */
export const OWNER_LINE = "Read me this carbon. Bring my Dot home.";
/** The names in the owner's line: a route that shows each of them somewhere is one it is laid on. */
export const OWNER_NAMES: readonly string[] = ["Dot"];
/** The workshop's words on a button, as the owner saw them on the page before his game (BRIEF 5.21). */
export const WORKSHOP_WORDS = "draft, not measured";
/** The shortest long speech, in words†: on a route whose lines are all short it is still more than a screen holds. */
export const LONG_SPEECH = 60;
/** Who says the long speech on a route that names no speaker: it is always one person's words, never a narrator's. */
export const SOMEONE = "one of the people on the screen";

const insert = (route: Route, at: number, said: Said): Route => ({ ...route, lines: [...route.lines.slice(0, at), said, ...route.lines.slice(at)] });

/**
 * How long the long speech is on a route: twice the longest story line the route shows, and never under `LONG_SPEECH`.
 * No screen of that game carries it, whatever the game's own text: a game that tells its opening in long plain
 * paragraphs (the second game's slice, 2026-12-09: a 63-word paragraph) gets a speech twice that.
 */
export const speechLength = (route: Route): number => Math.max(LONG_SPEECH, 2 * Math.max(0, ...route.lines.filter((l) => l.kind === "story").map((l) => wordsIn(l.text))));

/**
 * A route's story, sentence by sentence, joined from its first until it passes `speechLength` words; null when it never
 * does. Of a game's own route only lines a person says are taken (`by` named, `spoken`): told lines are a narrator's,
 * whose paragraphs a reader rightly hears as told whoever is said to speak them, so a speech of them tests no reader's
 * ear. The second game's slice (2026-12-11, ask T7-cold-read-seat-2): its story is a few short told lines in the second
 * person and the King's one line; the speech made of them in the King's mouth was passed by three readers of four, one
 * was seated, and the cold read asked no line. A route with too few spoken lines lays the speech on the reference's,
 * as for a game too small to calibrate on its own lines; the reference's whole story is its speech (its known-good
 * lines are people's, named by what they say, not by a speaker on the route).
 */
function speechOf(route: Route, spoken: boolean): string | null {
  const need = speechLength(route);
  const sentences = route.lines.filter((l) => l.kind === "story" && (!spoken || l.by !== null)).flatMap((l) => l.text.match(/[^.?!]+[.?!]+["'”’]?/g) ?? [l.text]);
  const speech: string[] = [];
  for (const s of sentences) {
    speech.push(s.trim());
    if (wordsIn(speech.join(" ")) >= need) return speech.join(" ");
  }
  return null;
}

/** Where a plant is laid on a route: its first story line's place, picture, screen and speaker; null with no story line. */
function storyPlace(route: Route): { readonly at: number; readonly shown: Shown; readonly screen: string; readonly by: string | null } | null {
  const at = route.lines.findIndex((l) => l.kind === "story");
  const line = route.lines[at];
  if (line === undefined) return null;
  return { at, shown: line.shown, screen: line.screen, by: route.lines.find((l) => l.kind === "story" && l.by !== null)?.by ?? line.by };
}

const spoken = (by: string | null): string => (by === null ? "a line of the story, told" : "a line of the story, spoken");

/**
 * The words that make a sentence of a line's content words, left out of the clipped line: articles, pronouns, the
 * verbs that only carry tense or mood, prepositions, conjunctions, and their contractions.
 */
const GLUE: ReadonlySet<string> = new Set(
  `a an the this that these those there here it its it's i i'm i've i'll i'd me my mine you you're your yours he he's him his she she's her hers we we're us our ours they they're them their theirs who whom whose which what when where why how
  is am are was were be been being do does did done have has had having will would shall should can could may might must
  isn't aren't wasn't weren't don't doesn't didn't haven't hasn't hadn't won't wouldn't can't couldn't shouldn't mustn't let's that's what's there's here's
  of to in on at by for from with without into onto out up down off over under about after before than then as so if or and but nor not no yes
  until unless while because though although since upon through across along around between against during within whether
  somebody someone something anybody anyone anything nobody nothing everybody everyone everything
  all any each every some one ones own such too very just only also again still yet ever even once`.split(/\s+/),
);

/** The fewest content words the clipped line is made of: three fragments of two. */
export const CLIPPED_WORDS = 6;

/**
 * The clipped line on a route: the content words of its story lines, from its first, in the order the game said them,
 * with every word that makes a sentence of them left out (`GLUE`), each once, two to a fragment (on the second game's slice,
 * 2026-12-10: "Buried sun. Night end. Dig back."), laid just after the last story line it takes a word from, said by the route's first speaker
 * (told, where the route names none). Every word in it is one the route has already shown, so a reader cannot fail it
 * for a word it does not know; what is wrong with it is how it is said, the clipped kind of line the owner named in
 * his ("Read me this carbon. Bring my Dot home."). Null when the route's story holds fewer than `CLIPPED_WORDS`.
 */
export function clippedOn(route: Route): { readonly text: string; readonly at: number; readonly by: string | null; readonly shown: Shown; readonly screen: string } | null {
  const picked: string[] = [];
  const seen = new Set<string>();
  for (const [i, l] of route.lines.entries()) {
    if (l.kind !== "story") continue;
    for (const w of l.text.match(/\p{L}[\p{L}'’-]*/gu) ?? []) {
      const k = w.toLowerCase().replace(/’/g, "'");
      if (k.length < 3 || GLUE.has(k) || seen.has(k)) continue;
      seen.add(k);
      picked.push(w);
      if (picked.length < CLIPPED_WORDS) continue;
      const fragments: string[] = [];
      for (let j = 0; j < picked.length; j += 2) {
        const pair = picked.slice(j, j + 2).join(" ");
        fragments.push(`${pair.charAt(0).toUpperCase()}${pair.slice(1)}.`);
      }
      const by = route.lines.find((x) => x.kind === "story" && x.by !== null)?.by ?? null;
      return { text: fragments.join(" "), at: i + 1, by, shown: l.shown, screen: l.screen };
    }
  }
  return null;
}

/**
 * The plants, each laid among the judged route's lines when the route has what it needs, and on `reference` (the
 * known-good route) when it does not: a game too small to calibrate on its own lines borrows the reference's.
 * - The owner's line, where the route's first story line stands, by its first speaker, on a route that shows its name
 *   (`OWNER_NAMES`) and on no other.
 * - The clipped line (`clippedOn`), graded on the first question alone: a reader that says a person would say it does
 *   not hear the clipped line the cold read exists to find, so its "a person would say this" tells nothing, and it is
 *   not seated. It is a floor: a reader that fails it may still pass a subtler clipped line (the HI check's probe: laid
 *   where its words are known, the owner's own line was passed by three readers of four).
 * - The workshop's words on the route's first button.
 * - The long speech: the route's own spoken story, sentence after sentence from its first, cut at the first sentence's
 *   end past `speechLength` words, said at once by one person (the route's first speaker) where its first story line
 *   stands; on a route whose spoken lines are too few, the reference's (`speechOf`). It is more than any screen of the game carries, in one mouth, so no reading of it as a narrator's
 *   paragraph excuses it. A reader that passes it hears nothing wrong in one person saying twice what the game ever
 *   puts on a screen at once, and its "a person would say this" tells nothing: it does not judge. Until 2026-12-09 the
 *   speech was 60 words and told when the route named no speaker; on the second game's slice, whose story opens in
 *   plain told paragraphs, three of four readers rightly passed it, one was seated and the cold read asked no line.
 */
export function plantsOn(route: Route, reference: Route): readonly CalLine[] {
  const place = (r: Route) => storyPlace(r);
  const ownPlace = place(route);
  const o = ownPlace ?? place(reference)!;
  const showsOwner = ownPlace !== null && OWNER_NAMES.every((n) => shownBefore(route, route.lines.length)(n));
  const owner: Said = { key: "plant:owner", text: OWNER_LINE, kind: "story", by: o.by, as: spoken(o.by), shown: o.shown, screen: o.screen };
  const ownClip = clippedOn(route);
  const [cRoute, c] = ownClip !== null ? [route, ownClip] : [reference, clippedOn(reference)];
  if (c === null) throw new Error(`the reference's story holds under ${CLIPPED_WORDS} words to clip: the clipped line has nothing to be made of`);
  const clipped: Said = { key: "plant:clipped", text: c.text, kind: "story", by: c.by, as: spoken(c.by), shown: c.shown, screen: c.screen };
  const buttonOf = (r: Route): number => r.lines.findIndex((l) => l.as === "a button" || l.as === "a link");
  const [bRoute, buttonAt] = buttonOf(route) >= 0 ? [route, buttonOf(route)] : [reference, Math.max(0, buttonOf(reference))];
  const button = bRoute.lines[buttonAt];
  const workshop: Said = { key: "plant:workshop", text: `${button?.text ?? "Play"} · ${WORKSHOP_WORDS}`, kind: "own", by: null, as: "a button", shown: button?.shown ?? o.shown, screen: button?.screen ?? o.screen };
  const own = ownPlace === null ? null : speechOf(route, true);
  const [sRoute, q, text] = own !== null ? [route, ownPlace!, own] : [reference, place(reference)!, speechOf(reference, false)];
  if (text === null) throw new Error(`the reference's story runs under ${speechLength(reference)} words: the long speech has nothing to be made of`);
  const by = q.by ?? SOMEONE;
  const long: Said = { key: "plant:long", text, kind: "story", by, as: spoken(by), shown: q.shown, screen: q.screen };
  const ref = (r: Route): string => (r === route ? "" : ", of the reference's lines");
  return [
    ...(showsOwner ? [{ name: "the owner's line", expect: "does not read" as const, route: insert(route, o.at, owner), at: o.at }] : []),
    { name: `the clipped line "${c.text}"${ref(cRoute)}`, expect: "does not read", route: insert(cRoute, c.at, clipped), at: c.at, on: "say" },
    { name: `the workshop's words on a button${ref(bRoute)}`, expect: "does not read", route: insert(bRoute, buttonAt, workshop), at: buttonAt },
    { name: `a speech of ${wordsIn(text)} words in one mouth${ref(sRoute)}`, expect: "does not read", route: insert(sRoute, q.at, long), at: q.at },
  ];
}
