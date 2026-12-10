// The run's introduction reads (L109, the owner 2026-12-06: "it needs an introduction. The player needs to
// understand"; its reading: "a first-look reader says who they are and what they are doing"). The game's frames hold a
// page of its introduction (a frame tagged `intro`, page.ts INTRO_TAG, whose facts carry what the game declares the
// intro says), and after reading that page two trusted model readers say who the player is and what they are doing,
// each picked from the game's own words (harness/readers/intro.ts). No reader is called here: the reader stage
// (`node harness/readers/stage.ts --game <id> --question intro`) writes the answers, as for the first look.

import type { Check, Game } from "../types.ts";
import { INTRO_SIZE, declaredIntro, introQuestion } from "../../readers/intro.ts";
import { noFacts, openFacts } from "./facts.ts";
import { readerVerdict } from "./readers-verdict.ts";

const check: Check = {
  id: "screen.intro-read",
  rows: ["L109"],
  level: "reader",
  cls: "gate",
  stages: ["G4", "J1", "F1", "F6"],
  plants: ["screen.intro-missing", "screen.intro-unread"],
  reads: ["facts"],
  least: () => 1,
  async run(game, ctx) {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const page = [...got.set.pages()].find((p) => p.size === INTRO_SIZE && declaredIntro(p.facts) !== null && p.frame.tags.includes("intro"));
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
    if (declared.who === TEMPLATE.who && declared.doing === TEMPLATE.doing && !(c?.kind === "shell" && c.module === "yard/harness/scaffold/client/index.tsx"))
      return {
        check: check.id,
        state: "fail",
        examined: 1,
        stamp: ctx.stamp,
        faults: [{ code: "screen.intro-scaffold", path: page.at, message: "the intro is the client template's stand-in, not the game's own", row: "L109", fix: "write the game's intro in its client's intro.ts, from its story's opening" }],
        evidence: `the intro page ${page.at} declares the template's intro`,
      };
    const q = introQuestion(g as Game, declared);
    return readerVerdict(check.id, q, ctx, got.set, { row: "L109", what: "the introduction", pages: "intro pages", fix: "say in the intro's words who the player is and what they are doing, plainly" });
  },
};

export default check;
