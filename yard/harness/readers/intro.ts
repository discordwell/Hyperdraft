// The intro question (L109, the owner 2026-12-06: "it needs an introduction. The player needs to understand"; the row's
// reading: "a first-look reader says who they are and what they are doing"). Asked of the page of the run's
// introduction (a frame tagged `intro`, page.ts INTRO_TAG), at one size: after reading it, who is the player and what
// are they doing? The right answers are what the game declares its intro says (packages/shell/src/game.ts `Intro`,
// recorded in the page's facts as `game.intro`). The wrong ones are built from the game's own content: its enemies' and
// people's names for who, its leads' words for what, so a reader that guesses from the genre picks among the game's
// own words. The question is the game's: its options change with its content, and with them the readers' version.
//
// An introduction of screens (game.ts `IntroScreen`; asks T2-intro-pictures) is drawn one screen at a time, and a reader
// is shown one picture: the question is asked of its last screen, and the reader is told the lines of the screens
// before it, in order, as the player read them. Every screen's lines are the ones the page's facts declare; the gate
// (`screen.intro-read`) holds each screen's page to drawing them. Its plant takes the lines that say who the player is
// out of the told lines as well as off the picture.

import type { FrameFacts } from "../checks/screen/facts.ts";
import type { Game } from "../checks/types.ts";
import type { IntroFacts } from "../../packages/shell/src/page.ts";
import { INTRO_TAG } from "../../packages/shell/src/page.ts";
import type { Answer, Grade, Question } from "./types.ts";

/** The size an intro page is asked at: its words, not its layout, are what is asked. */
export const INTRO_SIZE = "1440x900";

/** What a game declares its intro says, and its screens when it has them. */
export type DeclaredIntro = { readonly who: string; readonly doing: string; readonly screens?: NonNullable<IntroFacts["screens"]> };

/** The intro's facts on a page of it (page.ts `IntroFacts`), or null on a page that is not the intro. */
export const introFactsOf = (f: FrameFacts): IntroFacts | null => (f as { readonly game?: { readonly intro?: IntroFacts } | null }).game?.intro ?? null;

/** What a game declares its intro says, from the page's facts; null on a page that is not the intro. */
export function declaredIntro(f: FrameFacts): DeclaredIntro | null {
  const g = introFactsOf(f);
  if (g === null) return null;
  return g.screens === undefined ? { who: g.who, doing: g.doing } : { who: g.who, doing: g.doing, screens: g.screens };
}

const isIntro = (f: FrameFacts): boolean => f.frame.tags.includes(INTRO_TAG) && `${f.size.w}x${f.size.h}` === INTRO_SIZE;

/** Whether a page of the intro is the one the question is asked of: its only page, or the last of its screens. */
const isAsked = (f: FrameFacts): boolean => {
  const g = introFactsOf(f);
  return g !== null && (g.screens === undefined || (g.at ?? 0) === g.screens.length - 1);
};

/** A screen's lines as a player reads them, each said by its speaker: `Marl: "Plenty of light."`. */
export const toldLines = (lines: NonNullable<IntroFacts["screens"]>[number]["lines"]): string => lines.map((l) => (l.by === null ? l.text : `${l.by}: "${l.text}"`)).join(" ");

/** The words of `who` a line that says who the player is holds (three letters or more): what the plant takes out. */
export const whoWords = (who: string): readonly string[] => who.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 3 && w !== "the" && w !== "and");

/** The screens with every line that holds a word of `who` taken out. */
function withoutWho(screens: NonNullable<IntroFacts["screens"]>, who: string): NonNullable<IntroFacts["screens"]> {
  const words = whoWords(who);
  return screens.map((s) => ({ ...s, lines: s.lines.filter((l) => !words.some((w) => `${l.by ?? ""} ${l.text}`.toLowerCase().includes(w))) }));
}

/** Up to `n` distinct words, sorted, none equal to `not` (case and spaces aside). */
function decoys(words: Iterable<string>, not: string, n: number): string[] {
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
  const seen = new Set([norm(not)]);
  const out: string[] = [];
  for (const w of [...words].sort()) {
    const k = norm(w);
    if (k === "" || seen.has(k)) continue;
    seen.add(k);
    out.push(w.trim());
    if (out.length === n) break;
  }
  return out;
}

/**
 * The intro question of a game whose intro declares `who` and `doing`, and its screens when it has them. `planted`: the
 * question its "no-who" plant is asked, whose screens have the lines that say who taken out (it is not calibrated).
 */
export function introQuestion(game: Game, declared: DeclaredIntro, planted = false): Question {
  const c = game.content as unknown as {
    readonly enemies: Readonly<Record<string, { readonly name: string }>>;
    readonly people?: Readonly<Record<string, { readonly name: string }>>;
    readonly leads?: Readonly<Record<string, { readonly title: string; readonly text: string }>>;
  };
  const who = decoys([...Object.values(c.people ?? {}).map((p) => p.name), ...Object.values(c.enemies).map((e) => e.name)], declared.who, 4);
  const doing = decoys(Object.values(c.leads ?? {}).map((l) => l.text || l.title), declared.doing, 3);
  const fields = {
    who: { hero: declared.who, ...Object.fromEntries(who.map((w, i) => [`other${i + 1}`, w])), unclear: "the page does not say who the player is" },
    doing: { aim: declared.doing, ...Object.fromEntries(doing.map((w, i) => [`other${i + 1}`, w])), unclear: "the page does not say what the player is doing" },
  };
  // The screens before the last, told in order; none for one page of words or a single screen.
  const before = (declared.screens ?? []).slice(0, -1);
  const ask =
    before.length === 0
      ? "This is the page a new run of a game opens with, its introduction, as the player sees it. After reading it, who is the player, and what are they doing? Answer only from what the page says. Pick one option for each field."
      : `A new run of a game opens with its introduction, ${before.length + 1} screens shown one after another, each a picture with a line or two under it. The screens before this one said, in order: ${before.map((s, i) => `screen ${i + 1}: ${toldLines(s.lines) || "(no words)"}`).join("; ")}. This picture is the last screen, as the player sees it. After reading them all, who is the player, and what are they doing? Answer only from what the screens say. Pick one option for each field.`;
  return {
    id: "intro",
    rows: ["L109"],
    ask,
    fields,
    applies: (f) => isIntro(f) && declaredIntro(f) !== null && isAsked(f),
    grade(a: Answer): Grade {
      const wrong: string[] = [];
      if (a["who"] !== "hero") wrong.push(`it reads as "${fields.who[a["who"] as keyof typeof fields.who] ?? "no answer"}" for who the player is`);
      if (a["doing"] !== "aim") wrong.push(`it reads as "${fields.doing[a["doing"] as keyof typeof fields.doing] ?? "no answer"}" for what they are doing`);
      return { reads: wrong.length === 0, why: wrong.length === 0 ? "reads" : wrong.join("; ") };
    },
    calibrate: {
      knownGood: [INTRO_SIZE],
      // On screens, the lines that say who are taken out of the told screens too: the planted question tells the rest.
      plants: { "no-who": { name: "the intro with every line that says who the player is taken out", field: "who", value: "unclear", ...(before.length === 0 || planted ? {} : { question: introQuestion(game, { ...declared, screens: withoutWho(declared.screens!, declared.who) }, true) }) } },
      // A known-good page of another game is asked that game's own intro question.
      onReference: async (gameId, f) => {
        const d = declaredIntro(f);
        if (d === null) throw new Error(`the reference ${gameId}'s intro page declares no intro`);
        const { loadGame } = await import("../cmd/check.ts");
        return introQuestion((await loadGame(gameId)) as Game, d);
      },
    },
  };
}
