// The game as the shell takes it. The shell gives the saved run, the settings and the record of a run; the game's own page
// (play.tsx) draws everything else, the ships behind the title and all of a run, in one page that stays.

import type { GlyphSet, Route } from "../../../packages/shell/src/game.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import type { Shape } from "./engine.ts";
import { engine } from "./engine.ts";
import { device } from "./last.ts";
import { Menu } from "./menu.tsx";
import { Game } from "./play.tsx";
import { skins } from "./theme.ts";
import { terms } from "../wiki/terms.ts";
import { MENU, handAt } from "./window.ts";

const { VITE_YARD_TITLE: title, VITE_YARD_HOOK: hook } = import.meta.env as { readonly VITE_YARD_TITLE?: string; readonly VITE_YARD_HOOK?: string | null };
const glyphs: GlyphSet = {};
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
  words: { title: title ?? "Ponderous", hook: hook ?? null, drawers: { [MENU]: "Settings" }, keywords: {}, terms },
  art: { picture: () => null, figure: () => null, standIn: nothing },
  // Nothing stands on the shell's stage, and none is fetched.
  stage: { renderer: () => null, drawsFlat: true, poses: () => ["idle"], looks: () => ({ hit: "none", defeat: "fade" }), backdrop: () => ({ drawn: () => "<svg xmlns='http://www.w3.org/2000/svg'/>" }), pool: null },
  slice: {
    init: () => null,
    model: (i) => ({ run: i.obs, shell: i.shell, last: i.local }),
    update: (_, last) => last,
    onSettle: ({ hard }) => hard,
    device,
  },
  cues: { panels: () => [], beats: () => [] },
  gestures: () => ({ kind: "click", at: "[data-region=play]" }),
  frames: { scripted: () => [], vocabulary: [], place: () => undefined },
  facts: { budgets: {}, truth: () => ({}), reach: [], pending: () => null },
  views: {
    // One view for all of them: the title lies over the window the run is played in, and asks how hard.
    title: Game,
    newRun: Game,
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
