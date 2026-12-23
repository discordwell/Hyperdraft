// Moult's pages by the screen the run is on (packages/shell/src/game.ts `Views`): the pages between fights are in pages/,
// the fight in fight.tsx over the theatre's stage. Every legal action has one control on its page.

import type { Observation } from "../../../packages/core/src/index.ts";
import type { Route, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import type { Model, Shape } from "./engine.tsx";
import { Event, eventOf } from "./event.tsx";
import { Fight, endTurnKey } from "./fight.tsx";
import { layerOf, stopsOpen } from "./grid.tsx";
import { withLesson } from "./lesson/Lesson.tsx";
import { After, cameOf } from "./pages/after.tsx";
import { Cards, Deck } from "./pages/deck.tsx";
import { Keeps } from "./pages/kept.tsx";
import { Ending, panelsOf } from "./pages/ending.tsx";
import { MapSheet, RunMapPage } from "./pages/map.tsx";
import { Reward } from "./pages/offers.tsx";
import { pageObs } from "./pages/page.tsx";
import { Rest, Study, atRest } from "./pages/rest.tsx";
import type { Shown } from "./pages/scene.tsx";
import { Scene } from "./pages/scene.tsx";
import { Shop } from "./pages/shop.tsx";
import { takesOut } from "./pages/more.ts";
import { NewRun, Title } from "./pages/title.tsx";
import { sceneOf } from "./stage/scene.ts";
import { encounterOf } from "./table.tsx";

type Props = ViewProps<Shape>;

/** The act's map, each stop she may go to a press. A rest just taken is said on it. */
const Run = (props: Props) => <RunMapPage {...props} open={stopsOpen(props.model.legal)} under={overOf(props.model) !== null} />;

const End = (props: Props) => <Ending {...props} under={overOf(props.model) !== null} />;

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

/** The pictures of the scenes the run plays now, or it ends on, in order, each with its words. */
export function scenePictures(o: Observation | null): readonly Shown[] {
  return o?.screen.view === "over" ? panelsOf(o.screen.ending) : (o?.run.map?.scenes ?? []).flatMap((x) => panelsOf(x.panels));
}

/**
 * A scene the run plays as it comes to a row of its map, over the page the step left, or before its last page; one picture
 * at a time. The core keeps the scene until the player's next action, so a save taken on it opens on it again.
 */
function SceneOver(props: Props) {
  const pictures = scenePictures(pageObs(props.model));
  const at = Math.min(props.model.scene, pictures.length - 1);
  const past = (n: number): void => { for (let k = 0; k < n; k++) props.send({ kind: "local", msg: { t: "scene" } }); };
  return pictures.length === 0 ? null : <Scene box={props.box} pictures={pictures} at={at} onGo={() => past(1)} onSkip={() => past(pictures.length - at)} />;
}

function overOf(m: Model): { readonly name: string; readonly view: typeof After } | null {
  return cameOf(m) !== null ? { name: "came", view: After } : m.scene < scenePictures(pageObs(m)).length ? { name: `${SCENE_OVER}:${m.scene + 1}`, view: SceneOver } : null;
}

/** Where the model says the page is: the presented observation's screen. */
export function route(m: Model): Route {
  const screen = pageObs(m)?.screen, v = screen?.view;
  if (eventOf(m) !== null) return { view: "service", service: "event" };
  switch (v) {
    case "encounter":
      return { view: "fight" };
    case "reward":
      // A boss leaves a thing and then a card: a leaf each.
      return { view: "reward", part: screen?.view === "reward" && screen.choice?.choice === "card" ? "card" : "thing" };
    case "fence":
      // The deck to take a card out of is a leaf of its own.
      return { view: "service", service: v, ...(takesOut(m) ? { part: "deck" } : {}) };
    case "study":
      return { view: "service", service: v };
    case "over":
      return { view: "ending" };
    default:
      return { view: atRest(m) ? "rest" : "run" };
  }
}

export const views: Views<Shape> = withLesson({
  title: Title,
  newRun: NewRun,
  run: Run,
  layer: layerOf,
  fight: Fight,
  reward: Reward,
  rest: Rest,
  services: { fence: Shop, study: Study, event: Event },
  ending: End,
  drawers: { deck: Deck, map: MapSheet, relics: Keeps, draw: (p) => <Pile {...p} of="draw" />, discard: (p) => <Pile {...p} of="discard" /> },
  route,
  // What a choice at an event did is seen before anything the road comes to next.
  over: overOf,
  stage: (m, box) => (pageObs(m) === null ? null : sceneOf(m, box, null)),
  // E ends the turn with nothing spent.
  keys: (e, m, send) => {
    const end = endTurnKey(m.legal);
    if (e.key.toLowerCase() !== "e" || end === null || route(m).view !== "fight") return false;
    send({ kind: "act", key: end });
    return true;
  },
});
