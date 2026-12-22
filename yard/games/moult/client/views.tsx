// Moult's pages by the screen the run is on (packages/shell/src/game.ts `Views`): the pages between fights are in pages/,
// the fight in fight.tsx over the theatre's stage. Every legal action has one control on its page.

import type { Observation } from "../../../packages/core/src/index.ts";
import type { Route, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { ScenePanel } from "../../../packages/shell/src/ui/Frame.tsx";
import type { Model, Shape } from "./engine.tsx";
import { eventOf } from "./event.tsx";
import { Fight, endTurnKey } from "./fight.tsx";
import { layerOf, stopsOpen } from "./grid.tsx";
import { Cards, Deck } from "./pages/deck.tsx";
import { Ending } from "./pages/ending.tsx";
import { Event } from "./pages/event.tsx";
import { MapSheet, RunMapPage } from "./pages/map.tsx";
import { Reward } from "./pages/offers.tsx";
import { pageObs } from "./pages/page.tsx";
import { Rest, Study, atRest } from "./pages/rest.tsx";
import { Shop } from "./pages/shop.tsx";
import { NewRun, Title } from "./pages/title.tsx";
import { sceneOf } from "./stage/scene.ts";
import { BAR_H, encounterOf } from "./table.tsx";

type Props = ViewProps<Shape>;

/** The act's map, each stop she may go to a press. A rest just taken is said on it. */
const Run = (props: Props) => <RunMapPage {...props} open={stopsOpen(props.model.legal)} />;

/** The cards of the draw pile, in no order, or of the discard pile. */
function Pile(props: Props & { readonly of: "draw" | "discard" }) {
  const o = props.model.obs;
  const enc = encounterOf(o);
  if (o === null || enc === null) return null;
  const out = new Set([...enc.hand, ...enc.discard, ...enc.exhausted, ...enc.habits].map((c) => c.uid as unknown as number));
  const cards = props.of === "discard" ? enc.discard : o.run.deck.filter((c) => !out.has(c.uid as unknown as number));
  return <Cards cards={cards as unknown as Parameters<typeof Cards>[0]["cards"]} box={props.box} zone={props.of} />;
}

/** The card whose tile stands for this one's: the first like it. */
export function tileOf(deck: readonly { readonly uid: unknown; readonly name: string; readonly text: string }[], uid: number): number {
  const c = deck.find((x) => x.uid === uid);
  return (deck.find((x) => x.name === c?.name && x.text === c?.text)?.uid as number | undefined) ?? uid;
}

/** The pictures of the scenes the run plays now, in order, each with its words. */
export function scenePictures(o: Observation | null): readonly ScenePicture[] {
  return (o?.run.map?.scenes ?? []).flatMap((x) => x.panels.map((p) => ({ picture: p.panel, lines: p.lines.map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says })) })));
}

/**
 * A scene the run plays as it comes to a row of its map, over the page the step left, one picture at a time. The core
 * keeps the scene until the player's next action, so a save taken on it opens on it again.
 */
function SceneOver(props: Props) {
  const m = props.model;
  const pictures = scenePictures(pageObs(m));
  const n = Math.min(m.scene, pictures.length - 1);
  const picture = pictures[n];
  if (picture === undefined) return null;
  const { w, h } = props.box.size;
  return <ScenePanel at={{ rect: { x: 16, y: BAR_H + 16, w: w - 32, h: h - BAR_H - 32 }, radius: 0 }} picture={picture} n={n} of={pictures.length} level={levelOf(m.shell.settings.motion)} onGo={() => props.send({ kind: "local", msg: { t: "scene" } })} />;
}

/** Where the model says the page is: the presented observation's screen. */
export function route(m: Model): Route {
  const v = pageObs(m)?.screen.view;
  if (eventOf(m) !== null) return { view: "service", service: "event" };
  switch (v) {
    case "encounter":
      return { view: "fight" };
    case "reward":
      return { view: "reward" };
    case "fence":
    case "study":
      return { view: "service", service: v };
    case "over":
      return { view: "ending" };
    default:
      return { view: atRest(m) ? "rest" : "run" };
  }
}

export const views: Views<Shape> = {
  title: Title,
  newRun: NewRun,
  run: Run,
  layer: layerOf,
  fight: Fight,
  reward: Reward,
  rest: Rest,
  services: { fence: Shop, study: Study, event: Event },
  ending: Ending,
  drawers: { deck: Deck, map: MapSheet, draw: (p) => <Pile {...p} of="draw" />, discard: (p) => <Pile {...p} of="discard" /> },
  route,
  over: (m) => (m.scene < scenePictures(pageObs(m)).length ? { name: `${SCENE_OVER}:${m.scene + 1}`, view: SceneOver } : null),
  stage: (m, box) => (pageObs(m) === null ? null : sceneOf(m, box, null)),
  // E ends the turn with nothing spent.
  keys: (e, m, send) => {
    const end = endTurnKey(m.legal);
    if (e.key.toLowerCase() !== "e" || end === null || route(m).view !== "fight") return false;
    send({ kind: "act", key: end });
    return true;
  },
};
