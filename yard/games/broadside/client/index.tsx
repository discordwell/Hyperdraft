// The game as the shell takes it. The shell gives the saved run, the settings and the record of a run; the game's own page
// (play.tsx) draws everything else, the ships behind the title and all of a run, in one page that stays.

import type { Route } from "../../../packages/shell/src/game.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import { run } from "../content/run.ts";
import type { Shape } from "./engine.ts";
import { engine } from "./engine.ts";
import { glyphs, kept } from "./kept.ts";
import { Menu } from "./menu.tsx";
import { Game } from "./play.tsx";
import { placeOf } from "./saved.ts";
import { skins } from "./theme.ts";
import { terms } from "../wiki/terms.ts";
import { MENU, handAt } from "./window.ts";

const { VITE_YARD_TITLE: title, VITE_YARD_HOOK: hook } = import.meta.env as { readonly VITE_YARD_TITLE?: string; readonly VITE_YARD_HOOK?: string | null };
const nothing = () => () => "<svg xmlns='http://www.w3.org/2000/svg'/>";

export default defineGame<Shape>({
  id: "broadside",
  ns: namespaceOf("broadside"),
  engine,
  skin: skins,
  glyphs,
  // The page makes its own sound.
  audio: null,
  hooks: () => ({ hand: handAt }),
  forms: ["desk", "phone"],
  fillsWindow: true,
  bleeds: true,
  words: {
    title: title ?? "Ponderous", hook: hook ?? null, drawers: { [MENU]: "Settings" }, keywords: {}, terms,
    // Under Regular stands the owner's clause of 24 December alone, which the shell writes ("Undo as far back as the last boss."): with a line of
    // ours before it that would be two. Hard's is the lead's words, 2026-12-23; it is true of play/grid/shadow/page.js `thinks`.
    starts: { hard: "He looks as far ahead as you do.", tutorial: "Seven lessons, five minutes." },
  },
  // What her first page cannot do without besides the shell's own files: the button pressed on the title counts it (packages/shell, firstFiles).
  firstFiles: () => import("./page.ts").then(({ pageUrl }) => [pageUrl]),
  goesOn: placeOf,
  // The page of a kept run reads the run in the shell's own shape (kept.ts). Undo is our page's own, so the shell names no place it leads to.
  sort: { observation: kept },
  stood: () => null,
  runSaid: (s) => ({ where: `in act ${s.act + 1}`, by: null }),
  // The seven lessons are the page's own (play/grid/shadow/page.js `led`); what lies under them is no run of the player's.
  guided: { begins: () => run.start(1, "regular"), own: true },
  art: { picture: () => null, figure: () => null, standIn: nothing },
  // Nothing stands on the shell's stage, and none is fetched.
  stage: { renderer: () => null, drawsFlat: true, poses: () => ["idle"], looks: () => ({ hit: "none", defeat: "fade" }), backdrop: () => ({ drawn: () => "<svg xmlns='http://www.w3.org/2000/svg'/>" }), pool: null },
  slice: {
    init: () => null,
    model: (i) => ({ run: i.obs, shell: i.shell }),
    update: () => null,
  },
  cues: { panels: () => [], beats: () => [] },
  gestures: () => ({ kind: "click", at: "[data-region=play]" }),
  frames: { scripted: () => [], vocabulary: [], place: () => undefined },
  facts: { budgets: {}, truth: () => ({}), reach: [], pending: () => null },
  views: {
    // One view for all of them: the title lies over the window the run is played in.
    title: Game,
    run: Game,
    fight: Game,
    reward: Game,
    rest: null,
    services: {},
    ending: Game,
    drawers: { [MENU]: Menu },
    route: ({ run }): Route => ({ view: run?.place === "fight" ? "fight" : run?.place === "end" ? "ending" : "run" }),
    layer: () => ({ passed: [], open: [] }),
    over: () => null,
    stage: () => null,
    keys: () => false,
  },
});
