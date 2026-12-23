// Pelagic's pages (packages/shell/src/game.ts `Views`): where the run is (`route`), the run page between fights, the
// map's drawer, and the picture an act begins on, over its first page. The fight is fight.tsx's;
// the ending is ended.tsx's; the reward, the Rest, an Unknown, the Treasure and the cleaners are the stops' (stops.tsx, rest.tsx, shop.tsx); the Gang page,
// its drawer is gang.tsx's; the bar is bar.tsx's.
//
// The run page is the slope drawn as a thing of the sea (B5.27): the act's map going down toward the whale, over the
// picture of the slope (`map/act<n>`), with the way taken, the ways open now and the ways shut, every stop ahead as what
// lives there (map.tsx), its kind's word and each harder fight's pay in its tooltip (LN22, B5.24-harder-shown). It has no
// key: the pictures say what they are.
// On a phone the map scrolls down in its own box, so every stop stays a finger's size.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Rect, Route, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import type { MapFacts } from "../../../packages/shell/src/page.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { game } from "../content/index.ts";
import { KEEPSAKE_DRAWER, KeepsakesDrawer, MAP_DRAWER, RunBar, barHeight, held, lostNow } from "./bar.tsx";
import { HerPlate } from "./plate.tsx";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { Ended } from "./ended.tsx";
import { GANG_DRAWER, GangDrawer } from "./gang.tsx";
import { layerOf, stopsOpen } from "./grid.tsx";
import { Fight, SettingsPage, fightKeys, sceneOf } from "./later.tsx";
import { ScenePage } from "./scenes.tsx";
import type { ActBegun, Model, Shape } from "./shape.tsx";
import { ART, pageObs } from "./shape.tsx";
import { useHuntReady } from "./ready.ts";
import { Rest, Slept } from "./rest.tsx";
import { Shop } from "./shop.tsx";
import { Reward } from "./reward.tsx";
import { type Ahead, NarrowSlope, SCROLL_BAR, Slope, useSlopeReady } from "./slope.tsx";
import { footTaken } from "./stays.tsx";
import { Treasure, Unknown, isWide, unknownNow } from "./stops.tsx";
import { YARD } from "./turns.ts";
import { Title } from "./title.tsx";

type Props = ViewProps<Shape>;
/** A page drawn as the game's dress says (dress.tsx), or plain with none. */
type Dressed = Props & { readonly dress: Dress | null };

/** The services by name (`Route.service`): the cleaners (core's fence), an Unknown's ways, and the Treasure's keepsakes. */
export const SERVICE = { fence: "fence", unknown: "unknown", treasure: "treasure" } as const;

// ---- where the run is ---------------------------------------------------------------------------------------------------

/**
 * What the stop the player stands on does while it is being chosen at (core run/map.ts `choosingAt`, `eventAt`): `either`
 * at a Rest (rest or practise, `offDuty`), `prize` at an Unknown (its ways, the fall's forced offers). Null once a way on
 * is open (`next`), and off the board.
 */
function choosing(o: Observation): "either" | "prize" | null {
  const map = o.run.map;
  if (o.screen.view !== "board" || map === undefined || map.at === null || map.next.length > 0) return null;
  const here = map.stops.find((s) => s.id === map.at);
  const does = here === undefined ? undefined : game.content.map?.kinds[here.kind]?.does.does;
  return does === "either" || does === "prize" ? does : null;
}

/**
 * Where the model says the page is: the presented observation's screen. The board is the run page, but at a Rest being
 * chosen at (the Rest page, and its practice after it) and at an Unknown (its ways). A reward of the Treasure's
 * keepsakes is the Treasure's page.
 */
export function route(m: Pick<Model, "obs" | "shown"> & Partial<Pick<Model, "local">>): Route {
  const o = pageObs(m);
  if (o === null) return { view: "run" };
  const s = o.screen;
  switch (s.view) {
    case "encounter":
      return { view: "fight" };
    case "reward":
      return s.choice.choice === "prizeRelic" ? { view: "service", service: SERVICE.treasure } : { view: "reward", ...(s.choice.choice === "card" ? {} : { part: "keepsake" }) };
    case "fence":
      return { view: "service", service: SERVICE.fence, ...(m.local?.removal === true ? { part: YARD } : {}) };
    case "study":
      return { view: "rest", part: YARD };
    case "over":
      return { view: "ending" };
    case "board": {
      const at = choosing(o);
      return at === "either" ? { view: "rest" } : at === "prize" ? { view: "service", service: SERVICE.unknown, ...(unknownNow(o)?.step == null ? {} : { part: YARD }) } : { view: "run" };
    }
  }
}

// ---- the run page ---------------------------------------------------------------------------------------------------------

/** The frame's window for a page of the run, or null with no dress. */
const windowOf = (dress: Dress | null, box: DesignBox): Rect | null => (dress === null ? null : dress.frame.window(box));

/** A page's body: the frame's window, else the whole page under the bar. */
function bodyOf(dress: Dress | null, box: DesignBox, o: Observation | null): Rect {
  const bar = barHeight(box, o, dress);
  return windowOf(dress, box) ?? { x: 0, y: bar, w: box.size.w, h: box.size.h - bar };
}

const at = (r: Rect): CSSProperties => ({ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h });

/** The run page: the bar, and the slope's map with the stops open now. */
function Run(props: Dressed) {
  const o = pageObs(props.model);
  const layer = layerOf(props.model);
  const open = stopsOpen(props.model.legal);
  useHuntReady(o, layer.map?.stops.some((s) => s.kind === "last" && open[s.id] !== undefined) === true);
  if (o === null) return null;
  const body = bodyOf(props.dress, props.box, o);
  const { now, hp } = held(props.model, o);
  // On a phone the map ends above the sand that lies at the page's foot, so that no stop is under it.
  const page = { x: 0, y: 0, w: body.w, h: body.h - (props.box.form === "phone" ? footTaken(props.model, props.box) : 0) };
  return (
    <>
      <RunBar m={props.model} box={props.box} send={props.send} dress={props.dress} {...(layer.map === undefined ? {} : { her: null })} />
      <div data-region="run" style={{ ...at(body), isolation: "isolate" }}>
        {layer.map !== undefined && <Slope key={o.run.act} map={layer.map} open={open} act={o.run.act} foot={o.foot} rect={page} inside={page} level={levelOf(props.model.shell.settings.motion)} lost={lostNow(props.model)} {...(props.box.form === "phone" ? {} : { plate: (at) => <HerPlate hp={hp} max={now.run.maxHp} at={{ x: at.x, y: at.y + 34 }} small /> })} />}
      </div>
      <Slept m={props.model} o={o} box={props.box} />
    </>
  );
}

/** The act's map, opened over any page (the Gang page's kin): looked at, nothing taken from it, scrolled in the drawer. */
function MapDrawer(props: Props) {
  const map = layerOf(props.model).map;
  if (map === undefined) return null;
  const phone = props.box.form === "phone";
  // The drawer is a column at the page's side (the shell's Drawer: at most 384 wide on a desk, a sheet on a phone) whose
  // body scrolls: the map is laid down it, narrow.
  const w = phone ? Math.round(Math.max(360, props.box.size.w * 0.64)) - 2 * PHONE.edge - SCROLL_BAR : 320;
  const o = pageObs(props.model);
  return <NarrowSlope map={map} act={o?.run.act ?? 1} foot={o?.foot} w={w} lost={lostNow(props.model)} alive={levelOf(props.model.shell.settings.motion) !== "off"} />;
}

// ---- the picture an act begins on, over its first page --------------------------------------------------------------------

/** The act whose picture stands over the page now: the one just begun, once its slope is the page. */
export function begunNow(m: Pick<Model, "obs" | "shown" | "local">): ActBegun | null {
  const o = pageObs(m);
  return m.local.scene !== null && o?.run.act === m.local.scene && o.screen.view === "board" ? m.local.scene : null;
}

/** The picture an act begins on, over the whole window; a press anywhere, CONTINUE or a key goes on to its slope. */
function Begun(props: Dressed) {
  const act = begunNow(props.model);
  const go = useRef<HTMLButtonElement>(null);
  // CONTINUE takes the focus, so Enter and Space go on; Escape does by the slice's `cancel`.
  useEffect(() => go.current?.focus({ preventScroll: true }), [act]);
  if (act === null) return null;
  const on = () => props.send({ kind: "local", msg: { t: "scene", act: null } });
  return (
    <div data-region="scene-over" onClick={on} style={{ position: "absolute", inset: 0 }}>
      <ScenePage
        picture={ART.act(act, pageObs(props.model)?.won ?? null)}
        region="scene-picture"
        box={props.box}
        level={levelOf(props.model.shell.settings.motion)}
        right={
          <TipButton buttonRef={go} focusOpens={false} words={{ title: "Continue", line: "On to the slope." }} data-control="scene-continue" data-move-on="scene" style={{ flex: "none" }} onClick={(e) => (e.stopPropagation(), on())}>
            CONTINUE
          </TipButton>
        }
      />
    </div>
  );
}

// ---- the pages -------------------------------------------------------------------------------------------------------------

/** Whether a page is on its way out: it still presents what it stood for, and the game is on another page already. */
function leaves(m: Model): boolean {
  if (m.shown === null || m.obs === null || m.shown === m.obs) return false;
  const [now, next] = [route(m), route({ obs: m.obs, shown: null })];
  return now.view !== next.view || (now.view === "service" && next.view === "service" && now.service !== next.service);
}

/** The slope she goes back to from the stop whose page this is. */
export function slopeAhead({ model: m, box }: Pick<Props, "model" | "box">): Ahead | null {
  const o = pageObs(m), map = layerOf(m).map;
  if (o === null || map === undefined) return null;
  const { w, h } = bodyOf(DRESS, box, o), heals = o.screen.view === "board" ? o.screen.restHeals : 0;
  return { map, act: o.run.act, foot: o.foot, rect: { x: 0, y: 0, w, h }, level: levelOf(m.shell.settings.motion), losts: heals > 0 ? [lostNow(m), lostNow(m, heals)] : [lostNow(m)] };
}

/**
 * A stop's page goes as it stood. What may be done by then is the next page's: with no place of its own here, each of the
 * ways on would get a button in the foot (stops.tsx `othersOf`) while the page turns.
 */
const stop = (V: (p: Props) => ReactNode) =>
  function Stop(p: Props) {
    const stood = useRef(p.model.legal);
    useSlopeReady(slopeAhead(p));
    if (leaves(p.model)) return <V {...p} model={{ ...p.model, legal: stood.current }} />;
    stood.current = p.model.legal;
    return <V {...p} />;
  };
const PAGES = { reward: stop(Reward), rest: stop(Rest), shop: stop(Shop), unknown: stop(Unknown), treasure: stop(Treasure) };

/** The pages, dressed as `dress` says (dress.tsx), or plain with none. */
export function viewsOf(dress: Dress | null): Views<Shape> {
  const dressed = (V: (p: Dressed) => ReactNode) => (p: Props) => <V {...p} dress={dress} />;
  // Made once, so the picture is not drawn again at every change of the page.
  const begun = dressed(Begun);
  return {
    // One page to React, so Maren goes on without a cut from the title to how hard and back.
    title: Title,
    newRun: Title,
    run: dressed(Run),
    layer: layerOf,
    fight: Fight,
    reward: PAGES.reward,
    rest: PAGES.rest,
    services: { [SERVICE.fence]: PAGES.shop, [SERVICE.unknown]: PAGES.unknown, [SERVICE.treasure]: PAGES.treasure },
    ending: Ended,
    drawers: { [GANG_DRAWER]: GangDrawer, [MAP_DRAWER]: MapDrawer, [KEEPSAKE_DRAWER]: KeepsakesDrawer },
    settings: SettingsPage,
    route,
    // The picture is a page of its own: `scene:<act>` (page.ts SCENE_OVER).
    over: (m) => {
      const act = begunNow(m);
      return act === null ? null : { name: `${SCENE_OVER}:${act}`, view: begun };
    },
    stage: sceneOf,
    keys: (e, m, send) => route(m).view === "fight" && fightKeys(e, m, send),
  };
}

export const views: Views<Shape> = viewsOf(DRESS);
