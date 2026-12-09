// The intro question (L109, the owner 2026-12-06: "it needs an introduction. The player needs to understand"; the row's
// reading: "a first-look reader says who they are and what they are doing"). Asked of the page of the run's
// introduction (a frame tagged `intro`, page.ts INTRO_TAG), at one size: after reading it, who is the player and what
// are they doing? The right answers are what the game declares its intro says (packages/shell/src/game.ts `Intro`,
// recorded in the page's facts as `game.intro`). The wrong ones are built from the game's own content: its enemies' and
// people's names for who, its leads' words for what, so a reader that guesses from the genre picks among the game's
// own words. The question is the game's: its options change with its content, and with them the readers' version.

import type { FrameFacts } from "../checks/screen/facts.ts";
import type { Game } from "../checks/types.ts";
import { INTRO_TAG } from "../../packages/shell/src/page.ts";
import type { Answer, Grade, Question } from "./types.ts";

/** The size an intro page is asked at: its words, not its layout, are what is asked. */
export const INTRO_SIZE = "1440x900";

/** What a game declares its intro says, from the page's facts; null on a page that is not the intro. */
export function declaredIntro(f: FrameFacts): { readonly who: string; readonly doing: string } | null {
  const g = (f as { readonly game?: { readonly intro?: { readonly who: string; readonly doing: string } } | null }).game;
  return g?.intro ?? null;
}

const isIntro = (f: FrameFacts): boolean => f.frame.tags.includes(INTRO_TAG) && `${f.size.w}x${f.size.h}` === INTRO_SIZE;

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

/** The intro question of a game whose intro declares `who` and `doing`. */
export function introQuestion(game: Game, declared: { readonly who: string; readonly doing: string }): Question {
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
  return {
    id: "intro",
    rows: ["L109"],
    ask: "This is the page a new run of a game opens with, its introduction, as the player sees it. After reading it, who is the player, and what are they doing? Answer only from what the page says. Pick one option for each field.",
    fields,
    applies: (f) => isIntro(f) && declaredIntro(f) !== null,
    grade(a: Answer): Grade {
      const wrong: string[] = [];
      if (a["who"] !== "hero") wrong.push(`it reads as "${fields.who[a["who"] as keyof typeof fields.who] ?? "no answer"}" for who the player is`);
      if (a["doing"] !== "aim") wrong.push(`it reads as "${fields.doing[a["doing"] as keyof typeof fields.doing] ?? "no answer"}" for what they are doing`);
      return { reads: wrong.length === 0, why: wrong.length === 0 ? "reads" : wrong.join("; ") };
    },
    calibrate: {
      knownGood: [INTRO_SIZE],
      plants: { "no-who": { name: "the intro with every line that says who the player is taken out", field: "who", value: "unclear" } },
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
