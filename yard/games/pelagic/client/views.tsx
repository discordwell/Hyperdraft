// Pelagic's pages (packages/shell/src/game.ts `Views`): where the run is (`route`), the run page between fights, the
// ending either way, the map's drawer, and a scene or the ending's pictures drawn over a page. The fight is fight.tsx's;
// the reward, the Rest, an Unknown, the Treasure and the cleaners are the stops' (stops.tsx, shop.tsx); the Gang page,
// its strip and its drawer are gang.tsx's; the bar is bar.tsx's.
//
// The run page is the slope drawn as a thing of the sea (B5.27): the act's map going down toward the whale, over the
// picture of the slope (`map/act<n>`), with the way taken, the ways open now and the ways shut, every stop's kind ahead
// by its mark and word, and each harder fight's pay in its tooltip (the shell's RunMap; LN22, B5.24-harder-shown). A key
// to the marks stands beside it, and the Gang strip (the basic sources and the button, ask T4-settings-client) under it.
// On a phone the map scrolls down in its own box, the key at its foot, so every stop stays a finger's size.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import type { EndingPanel, Observation } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Rect, Route, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import type { MapFacts } from "../../../packages/shell/src/page.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { ScenePanel } from "../../../packages/shell/src/ui/Frame.tsx";
import { RunMap } from "../../../packages/shell/src/ui/RunMap.tsx";
import { game } from "../content/index.ts";
import { Catch, DepthItem, Health, KEEPSAKE_DRAWER, Keepsakes, KeepsakesDrawer, MAP_DRAWER, RunBar, barHeight, healthOf } from "./bar.tsx";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { Fight, fightKeys } from "./fight.tsx";
import { GANG_DRAWER, GangDrawer, GangStrip, stripHeight, stripOn } from "./gang.tsx";
import { MapKey, layerOf, mapGlyphs, mapRows, stopsOpen } from "./grid.tsx";
import type { Model, Shape } from "./shape.tsx";
import { ART, pageObs } from "./shape.tsx";
import { Shop } from "./shop.tsx";
import { Rest, Reward, Treasure, Unknown } from "./stops.tsx";
import { sceneOf } from "./table.tsx";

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
export function route(m: Pick<Model, "obs" | "shown">): Route {
  const o = pageObs(m);
  if (o === null) return { view: "run" };
  const s = o.screen;
  switch (s.view) {
    case "encounter":
      return { view: "fight" };
    case "reward":
      return s.choice.choice === "prizeRelic" ? { view: "service", service: SERVICE.treasure } : { view: "reward" };
    case "fence":
      return { view: "service", service: SERVICE.fence };
    case "study":
      return { view: "rest" };
    case "over":
      return { view: "ending" };
    case "board": {
      const at = choosing(o);
      return at === "either" ? { view: "rest" } : at === "prize" ? { view: "service", service: SERVICE.unknown } : { view: "run" };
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

/** The room between a stop and the next row's, at the least: a finger's stop and a gap. */
const ROW_MIN = PHONE.tap + 4;
/** The room round the map's stops, as the shell's map keeps it (RunMap `mapGeometry`: three quarters of a stop). */
const MAP_PAD = Math.ceil(PHONE.tap * 0.75);
/** The height the map's stops are drawn whole in, every row a finger apart. */
export const mapHeight = (map: MapFacts): number => (mapRows(map) - 1) * ROW_MIN + 2 * MAP_PAD;
/** The key under a map drawn with its own (the shell's RunMap `keyHeight`): one line on a wide map, two on a narrow one. */
const keyUnder = (w: number): number => (w >= 640 ? 40 : 72);
/** Room for a scroll bar beside a map that scrolls, so nothing in it is cut at its side. */
const SCROLL_BAR = 16;

/**
 * The run page's parts, in the body: the map; the key to its marks beside it on a desk (on a phone it stands at the
 * map's foot, inside the box that scrolls); and the Gang strip's band under both, `strip` high (none when null).
 */
export function runLayout(box: DesignBox, body: Rect, strip: number | null): { readonly map: Rect; readonly key: Rect | null; readonly gang: Rect | null } {
  const phone = box.form === "phone";
  const pad = phone ? PHONE.edge : 16;
  const gap = phone ? PHONE.gap : 12;
  const keyW = 168;
  const top = { x: body.x + pad, y: body.y + pad, w: body.w - 2 * pad, h: body.h - 2 * pad - (strip === null ? 0 : strip + gap) };
  return {
    map: { ...top, w: phone ? top.w : top.w - keyW - gap },
    key: phone ? null : { x: top.x + top.w - keyW, y: top.y, w: keyW, h: top.h },
    gang: strip === null ? null : { x: top.x, y: top.y + top.h + gap, w: top.w, h: strip },
  };
}

/**
 * The act's map in its rect: whole where every row is a finger apart, else in a box that scrolls down with the key to
 * its marks at its foot, opened on the stops open now (or where the player stands), so the choice is the first thing
 * seen.
 */
function Slope(props: { readonly map: MapFacts; readonly open: Readonly<Record<string, ActionKey>>; readonly act: number; readonly rect: Rect }) {
  const box = useRef<HTMLDivElement>(null);
  const scrolls = props.rect.h < mapHeight(props.map);
  const w = scrolls ? props.rect.w - SCROLL_BAR : props.rect.w;
  const h = scrolls ? mapHeight(props.map) + keyUnder(w) : props.rect.h;
  const focus = Object.keys(props.open).join(" ") || (props.map.at ?? "");
  useLayoutEffect(() => {
    const el = box.current;
    if (!scrolls || el === null) return;
    const stops = focus.split(" ").flatMap((id) => (id === "" ? [] : [...el.querySelectorAll<HTMLElement>(`[data-stop="${id}"]`)]));
    if (stops.length === 0) return;
    const mid = stops.reduce((n, s) => n + s.offsetTop + s.offsetHeight / 2, 0) / stops.length;
    el.scrollTop = Math.max(0, mid - el.clientHeight / 2);
  }, [scrolls, focus]);
  const map = <RunMap map={props.map} open={props.open} w={w} h={h} glyphs={mapGlyphs()} backdrop={ART.slope(props.act)} direction="down" legend={scrolls} />;
  if (!scrolls)
    return (
      <div data-region="slope" style={at(props.rect)}>
        {map}
      </div>
    );
  return (
    <div ref={box} data-region="slope" data-scrolls="down" style={{ ...at(props.rect), overflowX: "hidden", overflowY: "auto", overscrollBehavior: "contain" }}>
      {map}
    </div>
  );
}

/**
 * The run page: the bar; the slope's map with the stops open now; the key to its marks; and, between fights, the Gang
 * strip, where basic sources are added and taken out and the button is pressed (LN2005, LN2006, LN2030), unless the
 * Gang page is open over it and draws the strip itself (gang.tsx `stripOn`).
 */
function Run(props: Dressed) {
  const o = pageObs(props.model);
  if (o === null) return null;
  const layer = layerOf(props.model);
  const body = bodyOf(props.dress, props.box, o);
  const gang = stripOn(props.model);
  const l = runLayout(props.box, { x: 0, y: 0, w: body.w, h: body.h }, gang === null ? null : stripHeight(props.box));
  return (
    <>
      <RunBar m={props.model} box={props.box} send={props.send} dress={props.dress} />
      <div data-region="run" style={at(body)}>
        {layer.map !== undefined && <Slope map={layer.map} open={stopsOpen(props.model.legal)} act={o.run.act} rect={l.map} />}
        {layer.map !== undefined && l.key !== null && (
          <div style={{ ...at(l.key), display: "flex", alignItems: "center", justifyContent: "center" }}>
            <MapKey map={layer.map} />
          </div>
        )}
        {gang !== null && l.gang !== null && (
          <div data-region="gang-strip" style={{ ...at(l.gang), display: "flex", alignItems: "center", justifyContent: "center" }}>
            <GangStrip gang={gang} send={props.send} box={props.box} />
          </div>
        )}
      </div>
    </>
  );
}

/** The act's map, opened over any page (the Gang page's kin): looked at, nothing taken from it, scrolled in the drawer. */
function MapDrawer(props: Props) {
  const map = layerOf(props.model).map;
  if (map === undefined) return null;
  const phone = props.box.form === "phone";
  // The drawer is a column at the page's side (the shell's Drawer: at most 384 wide on a desk, a sheet on a phone) whose
  // body scrolls: the map is drawn to its width, every row a finger apart, its key under it.
  const w = phone ? Math.round(Math.max(360, props.box.size.w * 0.64)) - 2 * PHONE.edge - SCROLL_BAR : 320;
  const h = Math.max(mapHeight(map) + keyUnder(w), phone ? 0 : props.box.size.h - 140);
  return <RunMap map={map} open={{}} w={w} h={h} glyphs={mapGlyphs()} backdrop={ART.slope(pageObs(props.model)?.run.act ?? 1)} direction="down" />;
}

// ---- scenes, and the ending's pictures, over a page ----------------------------------------------------------------------

const pictureOf = (p: EndingPanel): ScenePicture => ({ picture: p.panel, lines: p.lines.map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says })) });

/** Each picture of the scenes the run plays now (core `MapView.scenes`), in order, with its lines by who says them. */
export function scenePictures(o: Observation | null): readonly ScenePicture[] {
  return (o?.run.map?.scenes ?? []).flatMap((x) => x.panels.map(pictureOf));
}

/** The pictures of a won run's ending (core `OverView.ending`: the last act's ending, content `ActDef.ending`), in order. */
export function endingPictures(o: Observation | null): readonly ScenePicture[] {
  return o?.screen.view === "over" ? o.screen.ending.map(pictureOf) : [];
}

/** What is drawn over the page now: a scene's picture, else one of the ending's, by how many the player has gone on from. */
export function overNow(m: Pick<Model, "obs" | "shown" | "local">): { readonly kind: "scene" | "ending"; readonly pictures: readonly ScenePicture[]; readonly n: number } | null {
  const o = pageObs(m);
  const scenes = scenePictures(o);
  if (m.local.scene < scenes.length) return { kind: "scene", pictures: scenes, n: m.local.scene };
  const ending = endingPictures(o);
  const n = m.local.scene - scenes.length;
  return n < ending.length ? { kind: "ending", pictures: ending, n } : null;
}

/**
 * A scene the run plays as it comes to a row of its map, or the ending's pictures of a won run, over the page, one
 * picture at a time in the frame's window (or under the bar); CONTINUE goes on, and after the last the page is the
 * player's.
 */
function Pictures(props: Dressed) {
  const m = props.model;
  const now = overNow(m);
  const picture = now?.pictures[now.n];
  if (now === null || picture === undefined) return null;
  const { w, h } = props.box.size;
  const bar = barHeight(props.box, pageObs(m), props.dress);
  const rect = windowOf(props.dress, props.box) ?? { x: 16, y: bar + 16, w: w - 32, h: h - bar - 32 };
  return <ScenePanel at={{ rect, radius: props.dress?.frame.radius ?? 12 }} picture={picture} n={now.n} of={now.pictures.length} level={levelOf(m.shell.settings.motion)} onGo={() => props.send({ kind: "local", msg: { t: "scene" } })} />;
}

// ---- the ending ----------------------------------------------------------------------------------------------------------

/**
 * The ending's picture (story synthesis 8.4 and 8.5, bible/screens.json "Death and victory"): a won run, Maren's eggs in
 * the whale's jaw; a lost one, the whale years on with a reef over its bones, and no words. Each is a place the look
 * draws in code (shape.tsx `ART.backdrop`), the same for every run.
 */
export const ENDING_PICTURE = { won: ART.backdrop("bottom", "nursery"), lost: ART.backdrop("bottom", "ribs") } as const;

/** The ending's summary row (at its least: it wraps where the keepsakes are many) and its button, under its picture. */
const ENDING_ROWS = { said: 34, summary: 52, button: 52, gap: 14 } as const;

/**
 * What the ending says in words, over its summary: how the run ended (the slice's fixer, 2026-12-20: the lost page said
 * nothing of the loss, only TITLE's tooltip did).
 */
export const ENDING_SAID = { won: "The run is won.", lost: "Maren's health ran out. The run is over." } as const;

/**
 * The ending, either way: one picture, the run's summary under it (how deep she got, her health, the catch, the
 * keepsakes held), and the way back to the title. The won run's ending pictures, where the content gives them, play over
 * this page first (`over`).
 */
function Ending(props: Dressed) {
  const o = pageObs(props.model);
  if (o === null || o.screen.view !== "over") return null;
  const won = o.screen.result === "won";
  const phone = props.box.form === "phone";
  const pad = phone ? PHONE.edge : 24;
  const win = windowOf(props.dress, props.box) ?? { x: pad, y: pad, w: props.box.size.w - 2 * pad, h: props.box.size.h - 2 * pad };
  const pictureH = Math.max(0, win.h - ENDING_ROWS.said - ENDING_ROWS.summary - ENDING_ROWS.button - 3 * ENDING_ROWS.gap);
  return (
    <div data-region="ending" data-result={o.screen.result} className="col" style={{ ...at(win), gap: ENDING_ROWS.gap, alignItems: "center" }}>
      <div data-region="ending-picture" style={{ width: win.w, flex: "1 1 0", minHeight: 0, borderRadius: "var(--radius)", overflow: "hidden" }}>
        <Art artKey={won ? ENDING_PICTURE.won : ENDING_PICTURE.lost} w={win.w} h={pictureH} />
      </div>
      <p data-words="result" className="display" style={{ margin: 0, minHeight: ENDING_ROWS.said, flex: "none", display: "flex", alignItems: "center", fontSize: phone ? 18 : "var(--fs-lg)", textAlign: "center" }}>
        {won ? ENDING_SAID.won : ENDING_SAID.lost}
      </p>
      <div data-region="summary" className="row ink display" style={{ minHeight: ENDING_ROWS.summary, maxWidth: win.w, flex: "none", columnGap: 18, rowGap: 4, alignItems: "center", justifyContent: "center", flexWrap: "wrap", padding: "4px 16px", borderRadius: "var(--radius)" }}>
        <DepthItem act={o.run.act} />
        <Health hp={healthOf(props.model, o)} max={o.run.maxHp} />
        <Catch n={o.run.gold} />
        <Keepsakes o={o} />
      </div>
      <TipButton words={{ title: "Title", line: won ? "Back to the title. The run is won." : "Back to the title, to start again." }} data-control="to-title" data-move-on="title" onClick={() => props.send({ kind: "title" })} style={{ flex: "none", minHeight: phone ? PHONE.tap : undefined }}>
        TITLE
      </TipButton>
    </div>
  );
}

// ---- the pages -------------------------------------------------------------------------------------------------------------

/** The pages, dressed as `dress` says (dress.tsx), or plain with none. */
export function viewsOf(dress: Dress | null): Views<Shape> {
  const dressed = (V: (p: Dressed) => ReactNode) => (p: Props) => <V {...p} dress={dress} />;
  // One component for the pictures' panel, made once, so a picture is not drawn again at every change of the page.
  const pictures = dressed(Pictures);
  return {
    run: dressed(Run),
    layer: layerOf,
    fight: Fight,
    reward: Reward,
    rest: Rest,
    services: { [SERVICE.fence]: Shop, [SERVICE.unknown]: Unknown, [SERVICE.treasure]: Treasure },
    ending: dressed(Ending),
    drawers: { [GANG_DRAWER]: GangDrawer, [MAP_DRAWER]: MapDrawer, [KEEPSAKE_DRAWER]: KeepsakesDrawer },
    route,
    // A scene's picture is a page of its own (page.ts SCENE_OVER, `:<n>` from 1); so is each of the ending's.
    over: (m) => {
      const now = overNow(m);
      return now === null ? null : { name: `${now.kind === "scene" ? SCENE_OVER : "ending"}:${now.n + 1}`, view: pictures };
    },
    stage: (m, box) => sceneOf(m, box),
    keys: (e, m, send) => route(m).view === "fight" && fightKeys(e, m, send),
  };
}

export const views: Views<Shape> = viewsOf(DRESS);
