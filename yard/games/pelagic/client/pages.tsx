// The pages between two hunts: a part of the script behind the title (later.tsx). The run page, the act's
// map in its drawer, and the stops' pages as they come and go. The fight is fight.tsx's; the ending is ended.tsx's; the
// Rest, an Unknown, the Treasure and the cleaners are the stops' (stops.tsx, rest.tsx, shop.tsx), and what a hunt pays is
// reward.tsx's, which comes with the fight; the Gang page's drawer is gang.tsx's; the bar is bar.tsx's.
//
// The run page is the slope drawn as a thing of the sea (B5.27): the act's map going down toward the whale, over the
// picture of the slope (`map/act<n>`), with the way taken, the ways open now and the ways shut, every stop ahead as what
// lives there (map.tsx), its kind's word and each harder fight's pay in its tooltip (LN22, B5.24-harder-shown). It has no
// key: the pictures say what they are.
// On a phone the map scrolls down in its own box, so every stop stays a finger's size.

import type { CSSProperties, ReactNode } from "react";
import { useRef } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import type { DesignBox, Rect, ViewProps } from "../../../packages/shell/src/game.ts";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { KeepsakesDrawer, RunBar, barHeight, held, lostNow } from "./bar.tsx";
import { GANG_DRAWER, KEEPSAKE_DRAWER, MAP_DRAWER } from "./drawers.ts";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { Ended } from "./ended.tsx";
import { GangDrawer } from "./gang.tsx";
import { layerOf, stopsOpen } from "./grid.tsx";
import { DEEP } from "./later.tsx";
import { HerPlate } from "./plate.tsx";
import { useMurmurs } from "./murmur.ts";
import { useHuntReady } from "./ready.ts";
import { Rest, Slept } from "./rest.tsx";
import { leaves } from "./route.ts";
import type { Shape } from "./shape.tsx";
import { pageObs } from "./shape.tsx";
import { Shop } from "./shop.tsx";
import { type Ahead, NarrowSlope, SCROLL_BAR, Slope, useSlopeReady } from "./slope.tsx";
import { footTaken } from "./stays.tsx";
import { Reward, Treasure, Unknown } from "./stops.tsx";

export { cues } from "./beats.tsx";
export { SeaBed } from "./bed.tsx";

type Props = ViewProps<Shape>;
/** A page drawn as the game's dress says (dress.tsx), or plain with none. */
export type Dressed = Props & { readonly dress: Dress | null };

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
  const laid = useHuntReady(o, layer.map?.stops.some((s) => s.kind === "last" && open[s.id] !== undefined) === true);
  const Rehearsed = useLater(DEEP).it?.Rehearsed;
  useMurmurs(props.model.shell.replayKind === null ? "slope" : null);
  if (o === null) return null;
  const body = bodyOf(props.dress, props.box, o);
  const { now, hp } = held(props.model, o);
  // On a phone the map ends above the sand that lies at the page's foot, so that no stop is under it.
  const page = { x: 0, y: 0, w: body.w, h: body.h - (props.box.form === "phone" ? footTaken(props.model, props.box) : 0) };
  return (
    <>
      {Rehearsed !== undefined && laid.length > 0 && <Rehearsed cards={laid} box={props.box} />}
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

// ---- the stops --------------------------------------------------------------------------------------------------------------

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

/** The pages by name, and the drawers over them (views.tsx). */
export const pages = { run: Run, reward: stop(Reward), rest: stop(Rest), shop: stop(Shop), unknown: stop(Unknown), treasure: stop(Treasure), ending: Ended } satisfies Readonly<Record<string, (p: Dressed) => ReactNode>>;
export const drawers = { [GANG_DRAWER]: GangDrawer, [MAP_DRAWER]: MapDrawer, [KEEPSAKE_DRAWER]: KeepsakesDrawer };
