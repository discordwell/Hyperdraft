// The run's introduction reads (L109, the owner 2026-12-06: "it needs an introduction. The player needs to
// understand"; its reading: "a first-look reader says who they are and what they are doing"). The game's frames hold a
// page of its introduction (a frame tagged `intro`, page.ts INTRO_TAG, whose facts carry what the game declares the
// intro says), and after reading it two trusted model readers say who the player is and what they are doing, each
// picked from the game's own words (harness/readers/intro.ts). No reader is called here: the reader stage
// (`node harness/readers/stage.ts --game <id> --question intro`) writes the answers, as for the first look.
//
// An introduction of screens (game.ts `IntroScreen`; asks T2-intro-pictures, 2026-12-10) is read whole: the frames
// hold a page of every screen, each screen's page draws its lines and the names who say them, its picture is the
// game's own and not a stand-in, and the readers, asked of the last screen, are told the lines of the screens before
// it in order.

import type { Check, Fault, Game } from "../types.ts";
import { INTRO_SIZE, declaredIntro, introFactsOf, introQuestion } from "../../readers/intro.ts";
import type { Page } from "./facts.ts";
import { noFacts, openFacts, pageFault } from "./facts.ts";
import { readerVerdict } from "./readers-verdict.ts";
import { screenOf } from "./screen.ts";

/** Words as a page draws them, compared: spaces closed up, case kept (the display face's capitals are a style). */
const norm = (s: string): string => s.replace(/\s+/g, " ").trim();

/** What a page of a screen of the intro fails to draw of the lines its game declares for it. */
export function undrawn(page: Page): readonly string[] {
  const g = introFactsOf(page.facts);
  const screen = g?.screens?.[g.at ?? 0];
  if (screen === undefined) return [];
  const runs = screenOf(page.facts).text.map((t) => norm(t.text));
  const story = runs.join(" ");
  const out: string[] = [];
  for (const l of screen.lines) {
    if (!story.includes(norm(l.text))) out.push(`its line "${norm(l.text).slice(0, 60)}" is not drawn whole`);
    if (l.by !== null && !runs.some((r) => r.toLowerCase() === norm(l.by!).toLowerCase())) out.push(`"${l.by}", who says "${norm(l.text).slice(0, 40)}", is not drawn over it`);
  }
  return out;
}

const check: Check = {
  id: "screen.intro-read",
  rows: ["L109"],
  level: "reader",
  cls: "gate",
  holds: { stage: false, why: "a reader's reading of the intro" },
  stages: ["G4", "J1", "F1", "F6"],
  plants: ["screen.intro-missing", "screen.intro-unread", "screen.intro-screen-missing", "screen.intro-stand-in"],
  reads: ["facts"],
  least: () => 1,
  async run(game, ctx) {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const intro = [...got.set.pages()].filter((p) => p.size === INTRO_SIZE && declaredIntro(p.facts) !== null && p.frame.tags.includes("intro"));
    const page = intro[0];
    if (page === undefined)
      return {
        check: check.id,
        state: "fail",
        examined: got.set.count,
        stamp: ctx.stamp,
        faults: [{ code: "screen.no-intro", path: got.set.dir, message: "no recorded frame is the run's introduction: a run opens with one, which says who the player is and what they are doing", row: "L109", fix: "write the intro in the client's words (`intro`: its lines, who, doing) and script a frame of it tagged `intro` in the client's facts.tsx, then pnpm gfx --game <game>" }],
        evidence: `${got.set.count} pages, none tagged intro with a declared intro at ${INTRO_SIZE}`,
      };
    // A check run with no game in hand (a plant's) reads the game by its id, as the reader stage does.
    const g = typeof game === "object" && game !== null && "content" in game ? game : await (await import("../../cmd/check.ts")).loadGame(ctx.gameId);
    const declared = declaredIntro(page.facts)!;
    // The client template's stand-in intro, kept by a game's own client, is not the game's (it passes its readers).
    const { INTRO: TEMPLATE } = await import("../../scaffold/client/intro.ts");
    const { clientOf, readManifest } = await import("../../../packages/core/node/manifest.ts");
    const c = clientOf(readManifest(ctx.gameId));
    const template = c?.kind === "shell" && c.module === "yard/harness/scaffold/client/index.tsx";
    if (declared.who === TEMPLATE.who && declared.doing === TEMPLATE.doing && !template)
      return {
        check: check.id,
        state: "fail",
        examined: 1,
        stamp: ctx.stamp,
        faults: [{ code: "screen.intro-scaffold", path: page.at, message: "the intro is the client template's stand-in, not the game's own", row: "L109", fix: "write the game's intro in its pack's content (`intro`, which the client's intro.ts reads), from its story's opening" }],
        evidence: `the intro page ${page.at} declares the template's intro`,
      };
    // An intro of screens, read whole: a page of every screen, each drawing its lines over its own picture.
    const faults: Fault[] = [];
    const said: string[] = [];
    if (declared.screens !== undefined) {
      const n = declared.screens.length;
      for (let i = 0; i < n; i++) {
        const at = intro.find((p) => (introFactsOf(p.facts)?.at ?? 0) === i);
        const key = declared.screens[i]!.picture;
        if (at === undefined) {
          faults.push({ code: "screen.intro-screen-missing", path: got.set.dir, message: `screen ${i + 1} of the introduction's ${n} (its picture ${key}) has no recorded frame, so nothing reads it`, row: "L109", fix: `script a frame of each screen in the client's facts.tsx, tagged intro and intro-screen:<n>, then pnpm gfx --game ${ctx.gameId}` });
          continue;
        }
        for (const u of undrawn(at)) faults.push(pageFault("screen.intro-line-undrawn", at, `screen ${i + 1}: ${u}`, "L109", "draw every line of the screen, and the name of who says it, in the introduction's own panel"));
        // The template's own intro draws stand-ins on purpose: it has no art run.
        if (introFactsOf(at.facts)?.standIn === true && !(template && declared.who === TEMPLATE.who && declared.doing === TEMPLATE.doing)) faults.push(pageFault("screen.intro-stand-in", at, `screen ${i + 1}'s picture ${key} is drawn as its stand-in: the game's art table has no picture under that key`, "L109", `paint ${key.replaceAll("/", ".")} in the art run (or build it), and draw it from the client's art table`));
      }
      said.push(`${n} intro screens, ${intro.length} recorded at ${INTRO_SIZE}`);
    }
    const q = introQuestion(g as Game, declared);
    const v = readerVerdict(check.id, q, ctx, got.set, { row: "L109", what: "the introduction", pages: "intro pages", fix: "say in the intro's words who the player is and what they are doing, plainly" });
    if (faults.length === 0) return said.length === 0 ? v : { ...v, evidence: `${said.join("; ")}; ${v.evidence}` };
    // The screens' faults decide whatever the readers said: a screen nobody can read is not read.
    return { ...v, state: "fail", faults: [...faults, ...(v.faults ?? [])], evidence: `${said.join("; ")}; ${v.evidence}` };
  },
};

export default check;
