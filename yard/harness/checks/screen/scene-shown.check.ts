// A scene the run plays is seen (BRIEF 5.14, the owner: "We should have cutscenes in between acts, both to cap off the
// previous act and to provide motivation for the new act"; the third game's call, its home scene and "Shut Out" play as
// its run comes to a row of its map, core content `MapRules.scenes`). The core plays a scene on the step that comes to
// its row and keeps it until the player's next action; the text game says it; a screen could draw nothing of it and
// pass every other check (HP, 2026-12-10: no client drew one). Read from the frame facts of every page at every size:
//
// - **Drawn**: a page whose state plays a scene (page.ts `GamePageFacts.scenes`, from the game's `FactsTable.scenes`)
//   draws it in a panel over the page (`data-page-over` `scene:<n>`, page.ts SCENE_OVER), and every word of the lines of
//   at least one of its pictures stands in the scene's window (`data-region="scene"`), shown and inside the window.
// - **Recorded**: a game whose content declares scenes by row has at least one recorded page that plays one. A client
//   that states no scenes, or scripts no frame on a step that comes to a scene's row, is a screen that never shows one.
//
// A page under the run's introduction is not read: a new run opens on the introduction, and a scene of the first row
// plays when the player has gone on from it.
//
// **The seams between acts** (ask delve T7-map-gate-zero: the gate passed on "examined 0" for a game whose acts end with
// nothing shown): the core plays an act's closing and the next act's opening as it goes (rule 186; content
// `ActDef.closing`, `ActDef.opening`), and a page that plays one states it as a scene playing now, as it states a scene by
// row, and draws it the same way. A game whose content declares a scene of either kind and whose recorded pages never
// play one fails as before. An act that ends with no scene at all is the content's, held by `content.act-seams` at the
// stages that write the acts (T5, A4, F1, F6): this check names it in its evidence and does not fail a screen stage on
// it, since no graphics lane can write a seam (the HU check: the second game passed T5 before the content check was
// made, and its G2 would have failed here on content only A4 writes). Only a game of one act with no scene by row has
// nothing to read.

import type { Game } from "../../../packages/core/src/index.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import type { Check, Fault, Verdict } from "../types.ts";
import type { FrameFactsV2, Page } from "./facts.ts";
import { gateVerdict, noFacts, openFacts, pageFault } from "./facts.ts";
import { isV2 } from "./screen.ts";
import { seamsOf } from "../content/act-seams.check.ts";

const ROW = "B5.14-scene-shown";

const wordsOf = (s: string): string[] => s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((x) => x !== "");

/** How many scenes the game's content declares: by row of its map (core content `MapRules.scenes`) and at its acts' seams. */
export const declaredScenes = (game: Game | null): number => {
  const content = (game as Partial<Game> | null)?.content;
  if (content === undefined) return 0;
  const acts = content.acts ?? [];
  return (content.map?.scenes?.length ?? 0) + acts.filter((a) => (a.closing ?? []).length > 0).length + acts.filter((a) => (a.opening ?? []).length > 0).length;
};

/** The words drawn in the scene's window on a page, shown and inside the window. */
function drawnWords(f: FrameFactsV2): Set<string> {
  return new Set(f.text.filter((t) => t.regions.includes("scene") && t.clip === "none").flatMap((t) => wordsOf(t.text)));
}

/** What one page fails: a scene its state plays that it does not draw. Empty for a page that plays none. */
export function sceneFaults(page: Page): Fault[] {
  const f = page.facts;
  if (!isV2(f)) return [];
  const scenes = f.game?.scenes ?? [];
  if (scenes.length === 0 || f.page.over === "intro") return [];
  const fix = "draw each scene the run plays over the page it lands on, in the window, its picture over its lines (the shell's ScenePanel, from Views.over while the observation holds a scene, as the client template's views.tsx does), until the player goes on";
  const over = f.page.over ?? "";
  if (!over.startsWith(`${SCENE_OVER}:`)) return [pageFault("screen.scene-undrawn", page, `the run plays ${scenes.map((s) => s.id).join(" and ")} and no scene is drawn over the page (${over === "" ? "nothing is over it" : `${over} is over it`})`, ROW, fix)];
  const drawn = drawnWords(f);
  const said = (line: string) => wordsOf(line).every((w) => drawn.has(w));
  const lines = scenes.flatMap((s) => s.lines);
  if (lines.length > 0 && !lines.some(said)) return [pageFault("screen.scene-undrawn", page, `the scene's panel is over the page and none of its lines is drawn whole in its window ("${lines[0]}")`, ROW, fix)];
  return [];
}

const check: Check = {
  id: "screen.scene-shown",
  rows: [ROW],
  gameRows: true,
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "a scene not drawn; the run goes on" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.scene-undrawn", "screen.scene-unrecorded"],
  needs:
    "a game whose run plays scenes as it comes to a row of its map (content `MapRules.scenes`, core `yard/packages/core/src/content.ts`) states the scenes playing now in its facts (`FactsTable.scenes`, `yard/packages/shell/src/game.ts`: the observation's `run.map.scenes`, as the client template's `facts.tsx` does), draws each over the page with the shell's `ScenePanel` from `Views.over` (`yard/packages/shell/src/ui/Frame.tsx`), and scripts a frame of each scene on the step that comes to its row. An act's closing and the next act's opening (the step's `actEnded` and `actStarted` panels, content `ActDef.closing` and `ActDef.opening`) are stated and drawn the same way, with a frame scripted on the step that ends an act.",
  reads: ["facts"],
  async run(game, ctx): Promise<Verdict> {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const faults: Fault[] = [];
    let playing = 0;
    let drawn = 0;
    let shell = 0;
    for (const page of got.set.pages()) {
      const f = page.facts;
      if (isV2(f)) shell++;
      if (!isV2(f) || (f.game?.scenes ?? []).length === 0 || f.page.over === "intro") continue;
      playing++;
      const mine = sceneFaults(page);
      if (mine.length === 0) drawn++;
      faults.push(...mine);
    }
    // The first game's own client (facts of version 1) states no scene and draws its acts' seams as pages of its own,
    // which this check cannot read: only a map's scenes by row are asked of it.
    const declared = shell === 0 ? ((game as Partial<Game> | null)?.content?.map?.scenes?.length ?? 0) : declaredScenes(game);
    // An act that ends with no scene: the content's, which content.act-seams holds where the acts are written. Named
    // here, never failed: a screen stage cannot write a seam.
    const content = (game as Partial<Game> | null)?.content;
    const bare = content === undefined ? [] : seamsOf(game).filter((x) => !x.shown);
    if (declared > 0 && playing === 0)
      faults.push({
        code: "screen.scene-unrecorded",
        path: "frames",
        message: `the game's content declares ${declared} scene${declared === 1 ? "" : "s"} by row of its map and no recorded page plays one: its screen never shows a scene`,
        row: ROW,
        fix: "state the scenes playing now in the client's facts (FactsTable.scenes = the observation's run.map.scenes) and script a frame on a step that comes to a scene's row, as the client template's facts.tsx does",
      });
    const said = [
      declared === 0 && playing === 0 && bare.length === 0 ? "the game declares no scene and has no act's end to show one: nothing to read" : `${declared} scenes declared by row and at the acts' seams; ${playing} pages play one, ${drawn} of them draw it`,
      ...(bare.length === 0 ? [] : [`${bare.length} seam${bare.length === 1 ? "" : "s"} between acts with no scene (${bare.map((x) => `act ${x.from} to ${x.to}`).join(", ")}): the content's, held by content.act-seams where the acts are written, not this screen's`]),
    ];
    return { ...gateVerdict(check.id, ctx, got.set, faults, said), examined: playing };
  },
};

export default check;
