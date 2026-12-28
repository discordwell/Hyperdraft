import type { ReactNode } from "react";
import { SPENT, buttons } from "../content/economy.ts";
import { game } from "../content/index.ts";
import { lanterns } from "../content/relics.ts";
import type { Observation } from "../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import type { DesignBox, Rect, Route, StageScene, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { unavailable } from "../../../packages/shell/src/cinema/available.ts";
import type { PageKind } from "../../../packages/shell/src/page.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import type { Does } from "./skin/light.ts";
import { AHEAD, AT, COMPANY, DEED, DOES, HOLDS, PACE, PAID, PLACES, WARES, WARMED, doneSaid, moodBehind, moodOf } from "./skin/light.ts";
import { healthOf, tellsOf } from "./skin/tells.ts";
import { ScenePanel } from "../../../packages/shell/src/ui/Frame.tsx";
import { undoStands } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { foesAhead, placesAhead } from "./ahead.ts";
import { BETWEEN } from "./art.tsx";
import type { Model, MothObs, Shape } from "./engine.tsx";
import { SettingsPage } from "./lamp-room.tsx";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { Boat } from "./boat.tsx";
import { Fight, endTurnKey, framedOf } from "./fight.tsx";
import { layerOf } from "./grid.tsx";
import { paceOf } from "./pace.ts";
import { withLesson } from "./lesson/page.tsx";
import { withTrial } from "./trial-pages.tsx";
import { Deck, PilesOf } from "./pages/deck.tsx";
import { windowIn } from "./phone/edges.ts";
import { PhoneFightPage } from "./phone/fight.tsx";
import { phoneFight } from "./phone/layout.ts";
import { phoneCoast } from "./phone/chart.tsx";
import { PhoneChartOver, PhoneEnding, PhoneRoad, PhoneShop } from "./phone/road.tsx";
import { Reward, Study } from "./pages/offers.tsx";
import { DEALS_DRESS } from "./skin/deals.tsx";
import { DealsPage, Title } from "./pages/title.tsx";
import { beaconLit } from "./shore.tsx";
import { lostFigures, lostStood, pipHome, pipOn } from "./water.ts";
import type { PartKind } from "./road/deed.ts";
import { EndAhead } from "./road/ending.tsx";
import { coastOf } from "./road/chart.tsx";
import { ChartOver, LastPage, RoadPage, Shop } from "./road/index.tsx";
import { wideOf } from "./road/place.tsx";
import { useReliefAhead } from "./road/relief.tsx";
import { LightString, Quay } from "./string.tsx";
import { HERO, encounterOf, enemyId, foesOn, layoutOf, tellerOf, topOf, weightOf } from "./table.tsx";

type Props = ViewProps<Shape>;

const pageObs = (m: Model) => m.shown ?? m.obs;

type Dressed = Props & { readonly dress: Dress | null };

/** The sea under the act's chart is made while another page is looked at. */
function ChartAhead({ box, run: { act, map }, road }: { readonly box: DesignBox; readonly run: Observation["run"]; readonly road: MothObs["road"] }) {
  const { w, h } = box.size;
  useReliefAhead(`${act}-${road.drawn.seed}-${w}-${h}`, () => (box.form === "phone" ? phoneCoast(map!, road.drawn, act, box) : coastOf(map!, road.drawn, act, wideOf(box))).coast);
  return null;
}

/** What is over every page of a run and beside it: the string of lights, and Pip's boat with what is owned in it. */
function Bar({ box, model, send }: Dressed) {
  const o = pageObs(model);
  if (o === null) return null;
  // Between fights gold is told as it comes, too; the most health, the lantern and the relics as the drawing of an answer has got them there.
  const { gold = o.run.gold } = model.view ?? {};
  // What a lit beacon heals is there with the next chart, which says so.
  const hp = model.lit?.run.hp ?? model.view?.hp ?? o.run.hp;
  const { deed, landed, obs } = model, now = (what: PartKind) => (deed !== null && obs !== null && landed.includes(what) ? obs : o), most = now("most").run.maxHp, kept: MothObs = { ...o, lantern: now("light").lantern, run: { ...o.run, relics: now("relic").run.relics } };
  return (
    <>
      {o.run.map !== undefined && <ChartAhead box={box} run={o.run} road={o.road} />}
      <LightString box={box} o={kept} />
      <Boat box={box} send={send} gold={gold} health={{ hp, most }} />
    </>
  );
}

/** The deck, the map, the rules, the sound and the settings, at the end of that string. Between fights the cards are told as they come. */
function Corner({ box, model }: Props) {
  const o = pageObs(model);
  if (o === null) return null;
  const cards = o.screen.view === "encounter" ? o.owned.length : model.view?.deck?.length ?? o.owned.length;
  return <Quay box={box} cards={cards} map={o.run.map === undefined ? null : onChart(model) ? "here" : "away"} back={o.screen.view !== "encounter" && undoStands(model)} />;
}

const windowOf = (props: Dressed): Rect | null => (props.dress === null ? null : props.dress.frame.window(props.box));

const onPhone = ({ box }: Dressed): boolean => box.form === "phone";
const barred = (props: Dressed) => ({ ...props, bar: <Bar {...props} /> });

const Run = (props: Dressed) => (onPhone(props) ? <PhoneRoad {...barred(props)} /> : <><RoadPage {...props} /><Bar {...props} /></>);

const Fence = (props: Dressed) => (onPhone(props) ? <PhoneShop {...barred(props)} /> : <><Shop {...props} /><Bar {...props} /></>);

/** The chart over any other page, as it is on its own. */
const MapOpen = (props: Dressed) => (onPhone(props) ? <PhoneChartOver {...barred(props)} /> : <><ChartOver {...props} /><Bar {...props} /></>);

const Ending = (props: Dressed) => (onPhone(props) ? <PhoneEnding {...props} /> : <LastPage {...props} />);

export function scenePictures(o: Observation | null): readonly ScenePicture[] {
  return (o?.run.map?.scenes ?? []).flatMap((x) => x.panels.map((p) => ({ picture: p.panel, lines: p.lines.map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says })) })));
}

function SceneOver(props: Dressed) {
  const m = props.model;
  const pictures = scenePictures(pageObs(m));
  const n = Math.min(m.scene, pictures.length - 1);
  const picture = pictures[n];
  if (picture === undefined) return null;
  const { w, h } = props.box.size;
  const rect = windowOf(props) ?? { x: 16, y: topOf(props.box) + 8, w: w - 32, h: h - topOf(props.box) - 24 };
  return <ScenePanel at={{ rect, radius: props.dress?.frame.radius ?? 12 }} picture={picture} n={n} of={pictures.length} level={levelOf(m.shell.settings.motion)} onGo={() => props.send({ kind: "local", msg: { t: "scene" } })} />;
}

export function route(m: Model): Route {
  const v = pageObs(m)?.screen.view;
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
      // A cove is the rest page from the moment Pip comes in, so its tune plays while he is asked.
      return m.rest !== null || m.legal.some((l) => l.action.t === "offDuty") ? { view: "rest" } : { view: "run" };
  }
}

/** The page is the chart itself, and no dark water that asks something. */
const onChart = (m: Model): boolean => route(m).view === "run" && pageObs(m)?.road.choice === null;

const BEGINS: ReadonlySet<string> = new Set(lanterns.map((r) => r.id));
/** What Pip holds on the sea: the lantern this run began with, or its own (null). */
const inHand = (o: Observation | null): Readonly<Record<string, string>> => {
  const taken = o?.run.relics.find((r) => BEGINS.has(r.relic));
  return taken === undefined ? {} : { [HOLDS]: taken.relic };
};

function scene(m: Model, box: Parameters<Views<Shape>["stage"]>[1], dress: Dress | null = null): StageScene | null {
  const o = pageObs(m);
  const enc = encounterOf(o);
  if (o === null || enc === null) return null;
  const v = m.view?.encounter ?? null;
  const enemies = foesOn(m);
  const l = box.form === "phone" ? phoneFight(box, enemies.map((e) => e.uid)) : layoutOf(box, enemies, framedOf(dress, box));
  // The sea runs under the hand and the bar to every edge of the window: the page's own parts lie over it.
  const sea = windowIn(box);
  return {
    rect: sea,
    mood: moodOf(o, v)!,
    backdrop: game.content.cases[enc.case.id]!.place.plate,
    figures: l.figures.map((f) => {
      const e = enemies.find((x) => enemyId(x.uid) === f.id);
      return { id: f.id, art: e === undefined ? "hero" : `enemy/${e.enemy}`, faces: e === undefined ? "right" : "left", feet: { x: f.feet.x - sea.x, y: f.feet.y - sea.y }, height: f.height, weight: e === undefined ? "medium" : weightOf(e.enemy), kind: "fighter", dark: false, mood: e === undefined ? { ...healthOf(o, m.view?.hp), block: v?.block ?? enc.block } : tellsOf(tellerOf(m, e.uid) ?? o, v, e) };
    }),
    acting: null,
    bandTop: l.bandTop - sea.y,
    scenery: { ...inHand(o), ...(m.paid === null ? {} : { [PAID]: `${m.paid.gold} ${m.paid.health}` }) },
  };
}

/** The pages that stand on the sea; every other has a picture of its own over it. */
const OPEN: ReadonlySet<PageKind> = new Set(["title", "newRun", "reward"]);

/**
 * The last page of a run that was lost is the sea it was lost on: every light is out but the eyes of who put it out, and
 * nothing is cut (2026-12-23: a drawing of another sea came up over it). Null where nobody is known to have.
 */
function lostSea(m: Model, box: DesignBox): StageScene | null {
  const o = pageObs(m), left = lostStood(m);
  if (o === null || left === null) return null;
  const sea = windowIn(box), at = o.run.map?.stops.find((s) => s.id === o.run.map!.at)?.kind;
  return {
    rect: sea,
    mood: { ...moodBehind(o, false, false), tier: at === LAST_STOP ? 2 : 0, alive: 0, dark: 1, flame: 0 },
    backdrop: BETWEEN,
    figures: lostFigures(box, left).map((f, i) => ({ id: f.id, art: i === 0 ? "hero" : `enemy/${left[i - 1]!.enemy}`, faces: i === 0 ? "right" : "left", feet: { x: f.feet.x - sea.x, y: f.feet.y - sea.y }, height: f.height, weight: i === 0 ? "medium" : weightOf(left[i - 1]!.enemy), kind: "fighter", dark: false, ...(i === 0 ? { mood: healthOf(o, 0) } : {}) })),
    acting: null,
    bandTop: sea.h,
    scenery: inHand(o),
  };
}

/** The last page of a run that was won stands on the sea too, once that has the scene for it (skin/scenes/end.ts). */
function wonSea(m: Model, box: DesignBox): StageScene | null {
  const o = pageObs(m);
  if (o?.screen.view !== "over" || o.screen.result !== "won") return null;
  const sea = windowIn(box), pip = pipHome(box);
  return {
    rect: sea,
    mood: { ...moodBehind(o, false, true), flame: 5, alive: 1, lit: 0, near: 1, home: paceOf(m) },
    backdrop: BETWEEN,
    figures: [{ ...pip, art: "hero", feet: { x: pip.feet.x - sea.x, y: pip.feet.y - sea.y }, weight: "medium", kind: "fighter", dark: false }],
    acting: null,
    bandTop: sea.h,
    scenery: inHand(o),
  };
}

/**
 * The sea behind a page between fights, with Pip on it: the fight's own stage, which so lasts from the title to the end of
 * a run, and no page before a fight or after it is a cut to another picture. Null where it can't be drawn.
 */
export function behind(m: Model, box: DesignBox, page: PageKind): StageScene | null {
  if (unavailable()) return null;
  const o = page === "title" || page === "newRun" ? null : pageObs(m), sea = windowIn(box), ended = page === "ending" ? lostSea(m, box) ?? wonSea(m, box) : null;
  if (ended !== null) return ended;
  // Pip stood off the pages of a cove or a shop, and stays off while the chart comes over the last of them.
  const map = o?.run.map, stop = map?.stops.find((s) => s.id === map.at)?.kind, pip = pipOn(page === "run" && (stop === "cove" || stop === "shop") ? "service" : page, box);
  const study = page === "service" && o?.screen.view === "study", fence = page === "service" && o?.screen.view === "fence";
  // A cove is a place on the sea's own stage, once that has it ready: till then it is a picture over the sea. The chart lies over the sleeper.
  // So is the trading boat, and he sits on her rail. What stands in the dark water is one too; what its answer does is seen in it.
  const dark = page === "run" ? o?.road.choice ?? null : null, does: Does | null = dark !== null ? "stands" : o === null ? null : fence ? "sits" : stop !== "cove" ? null : page === "rest" ? (m.legal.some((l) => l.action.t === "offDuty") ? "sits" : "sleeps") : study ? "works" : null, bed = o?.road.given;
  return {
    rect: sea,
    mood: moodBehind(o, !OPEN.has(page) && !study, beaconLit(o)),
    backdrop: BETWEEN,
    scenery: {
      ...inHand(o), [AHEAD]: foesAhead(o).join(" "), [PLACES]: placesAhead(o).join(" "), [COMPANY]: o?.road.company.join(" ") ?? "", ...(o?.screen.view === "reward" ? { [WARES]: o.screen.choice?.options.flatMap((x) => ("relic" in x ? [x.relic] : [])).join(" ") ?? "" } : {}),
      ...(does === null ? {} : { [AT]: dark === null ? `${fence ? "shop" : "cove"}-${o!.run.act}` : `dark:${dark.id}`, [DOES]: does, ...(dark === null || m.deed?.choice !== dark.id ? {} : { [DEED]: doneSaid(m.deed) }), [WARMED]: bed?.answer === "bed" && bed.act === o!.run.act && bed.stop === map!.at ? 1 : 0, [PACE]: paceOf(m) }),
    },
    figures: [{ ...pip, art: "hero", feet: { x: pip.feet.x - sea.x, y: pip.feet.y - sea.y }, weight: "medium", kind: "fighter", dark: false, ...(o === null ? {} : { mood: healthOf(o) }) }],
    acting: null,
    bandTop: sea.h,
  };
}

export function viewsOf(dress: Dress | null): Views<Shape> {
  const at = (V: (p: Dressed) => ReactNode) => (p: Props) => <V {...p} dress={dress} />;
  const sceneView = at(SceneOver);
  return withTrial(withLesson({
    deals: { ...DEALS_DRESS, Page: DealsPage },
    title: Title,
    run: at(Run),
    layer: layerOf,
    fight: at((p) => <>{p.box.form === "phone" ? <PhoneFightPage {...p} /> : <Fight {...p} />}<EndAhead o={pageObs(p.model)} /></>),
    reward: at((p) => <Reward {...p} bar={<Bar {...p} />} />),
    rest: at(Run),
    services: { fence: at(Fence), study: at((p) => <Study {...p} bar={<Bar {...p} />} />) },
    ending: at(Ending),
    drawers: { deck: Deck, map: at(MapOpen), draw: PilesOf("draw"), discard: PilesOf("discard"), burned: PilesOf("burned"), piles: PilesOf("draw", "discard", "burned") },
    full: { map: (box: DesignBox) => ({ x: 0, y: 0, ...box.size }) },
    corner: Corner,
    settings: SettingsPage,
    route,
    over: (m) => (m.scene < scenePictures(pageObs(m)).length ? { name: `${SCENE_OVER}:${m.scene + 1}`, view: sceneView, bar: true } : null),
    stage: (m, box, page = "fight") => (page === "fight" ? scene(m, box, dress) : behind(m, box, page)),
    keys,
  }));
}

const keys: Views<Shape>["keys"] = (e, m, send) => {
  const end = endTurnKey(m.legal);
  if (e.key.toLowerCase() === "e" && end !== null && route(m).view === "fight") {
    send({ kind: "act", key: end });
    return true;
  }
  return false;
};

export const views: Views<Shape> = viewsOf(DRESS);
