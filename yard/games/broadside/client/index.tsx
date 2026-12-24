// The game as the shell takes it: its rules, its look, its pages, and which page the run is on.

import { TITLE } from "../content/names.ts";
import { BAR_WORDS, TITLE_WORDS } from "../content/words.ts";
import type { GlyphSet, Route, View } from "../../../packages/shell/src/game.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import { terms } from "../wiki/terms.ts";
import { board } from "./board.tsx";
import { CSS } from "./css.ts";
import type { Fought, Model, Picked, Shape } from "./engine.ts";
import { FIGHT, engine } from "./engine.ts";
import { FightPage } from "./fight.tsx";
import { Handbook } from "./handbook/over.tsx";
import { fresh, letGo, update } from "./local.ts";
import { Looking } from "./look.tsx";
import { ChartPage, DockPage, OfferPage, PickPage, ShopPage, Title } from "./screens.tsx";
import { END_CSS, EndPage } from "./ending.tsx";
import { SEAM_CSS, SeamPage } from "./seam.tsx";
import { SOUND } from "./sound/index.ts";
import { STOP_CSS, StopPage } from "./stop.tsx";
import { skins } from "./theme.ts";
import { VOICES_CSS } from "./voices.tsx";

/** A page with the game's own style sheet, which is put in once. */
const styled = (Of: View<Shape>): View<Shape> => (props) => {
  if (document.getElementById("bs-css") === null) {
    const at = document.createElement("style");
    at.id = "bs-css";
    at.textContent = CSS + VOICES_CSS + STOP_CSS + SEAM_CSS + END_CSS;
    document.head.append(at);
  }
  return <><Of {...props} /><Handbook /></>;
};

function route({ obs }: Model): Route {
  const page = obs?.page;
  if (page === undefined) return { view: "run" };
  if ("ask" in page) return page.ask === "offer" ? { view: "reward" } : { view: "service", service: "pick" };
  switch (page.at) {
    case "chart":
      return { view: "run" };
    case "fight":
      return { view: "fight" };
    case "end":
      return { view: "ending" };
    default:
      return { view: "service", service: page.at };
  }
}

const glyphs: GlyphSet = {};

export default defineGame<Shape>({
  id: "broadside",
  ns: namespaceOf("broadside"),
  engine,
  skin: skins,
  glyphs,
  audio: SOUND,
  hooks: null,
  forms: ["desk", "phone"],
  words: { title: TITLE, hook: TITLE_WORDS.hook, drawers: { deck: BAR_WORDS.deck.title }, keywords: {}, terms, hard: TITLE_WORDS.hard.line },
  art: { picture: () => null, figure: () => null, standIn: () => () => "<svg xmlns='http://www.w3.org/2000/svg'/>" },
  stage: { poses: () => ["idle"], looks: () => ({ hit: "none", defeat: "fade" }), backdrop: () => ({ drawn: () => "<svg xmlns='http://www.w3.org/2000/svg'/>" }), pool: null },
  slice: {
    init: () => fresh,
    model: (i): Model => ({ obs: i.shown ?? i.obs, newest: i.obs, purse: i.view ?? { hull: 0, hullMax: 1, gold: 0 }, legal: new Set(i.legal.map((l) => l.key)), local: i.local, shell: i.shell, profile: i.profile }),
    update: (local, msg) => update(local, msg),
    onStep(step, local) {
      const fought = step.shown.find((e): e is Fought => "e" in e && e.e === "fought");
      const picked = step.shown.find((e): e is Picked => "e" in e && e.e === "card");
      return { ...local, picked: null, look: null, last: picked ?? null, played: fought === undefined ? null : { n: (local.played?.n ?? 0) + 1, step: fought } };
    },
    cancel: letGo,
  },
  cues: {
    panels: () => [],
    beats(cue) {
      if (cue.t !== "event") return [];
      // What has no beat of its own is shown when the turn begins: with one, the new hull waits for the end of it.
      if (cue.event.e === "now" && cue.event.late) return [{ beat: "hold", ms: 1 }];
      if (cue.event.e !== "fought") return [];
      const ms = board.ms(cue.event);
      return ms > 0 ? [{ beat: "hold", ms }] : [];
    },
  },
  gestures: (legal) => ({ kind: "click", at: `[data-action-key="${legal.key}"]` }),
  frames: { scripted: () => [], vocabulary: [], place: () => undefined },
  facts: { budgets: {}, truth: () => ({}), reach: [], pending: () => null },
  views: {
    title: styled(Title),
    newRun: styled(Title),
    run: styled(ChartPage),
    fight: styled(FightPage),
    reward: styled(OfferPage),
    rest: null,
    services: { pick: styled(PickPage), shop: styled(ShopPage), dock: styled(DockPage), event: styled(StopPage), seam: styled(SeamPage) },
    ending: styled(EndPage),
    drawers: {},
    route,
    layer: () => ({ passed: [], open: [] }),
    over: (model) => (model.local.look === null ? null : { name: model.local.look, view: Looking }),
    stage: () => null,
    keys(e, model, send) {
      if (e.ctrlKey || e.metaKey || e.altKey) return false;
      const key = e.key.toLowerCase();
      if (key === "e" && model.legal.has(`${FIGHT}end`)) return send({ kind: "act", key: `${FIGHT}end` as never }), true;
      if (key === "d" || key === "m") return send({ kind: "local", msg: { m: "look", look: key === "d" ? "deck" : "chart" } }), true;
      return false;
    },
  },
});

