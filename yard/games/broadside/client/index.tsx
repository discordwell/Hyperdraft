// The game as the shell takes it. The shell gives the title, the saved run, the settings and the record of a run; the
// game's own page (play.tsx) draws everything from the first press on, all of a run in one page that stays.

import type { GlyphSet, Route } from "../../../packages/shell/src/game.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import type { Shape } from "./engine.ts";
import { engine } from "./engine.ts";
import { Menu } from "./menu.tsx";
import { MENU, Play } from "./play.tsx";
import { skins } from "./theme.ts";
import { terms } from "../wiki/terms.ts";
import { Title } from "./title.tsx";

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
  hooks: null,
  forms: ["desk", "phone"],
  fillsWindow: true,
  bleeds: true,
  words: { title: title ?? "Ponderous", hook: hook ?? null, drawers: { [MENU]: "Settings" }, keywords: {}, terms },
  art: { picture: () => null, figure: () => null, standIn: nothing },
  // Nothing stands on the shell's stage, and none is fetched.
  stage: { renderer: () => null, drawsFlat: true, poses: () => ["idle"], looks: () => ({ hit: "none", defeat: "fade" }), backdrop: () => ({ drawn: () => "<svg xmlns='http://www.w3.org/2000/svg'/>" }), pool: null },
  slice: {
    init: () => null,
    model: (i) => ({ run: i.obs, shell: i.shell }),
    update: (local) => local,
  },
  cues: { panels: () => [], beats: () => [] },
  gestures: () => ({ kind: "click", at: "[data-region=play]" }),
  frames: { scripted: () => [], vocabulary: [], place: () => undefined },
  facts: { budgets: {}, truth: () => ({}), reach: [], pending: () => null },
  views: {
    title: Title,
    // The title asks how hard.
    newRun: Title,
    run: Play,
    fight: Play,
    reward: Play,
    rest: null,
    services: {},
    ending: Play,
    drawers: { [MENU]: Menu },
    route: ({ run }): Route => ({ view: run?.place === "fight" ? "fight" : run?.place === "end" ? "ending" : "run" }),
    layer: () => ({ passed: [], open: [] }),
    over: () => null,
    stage: () => null,
    keys: () => false,
  },
});
