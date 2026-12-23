import type { ReactNode } from "react";
import { SPENT, buttons } from "../content/economy.ts";
import { game } from "../content/index.ts";
import type { Observation } from "../../../packages/core/src/index.ts";
import type { DesignBox, Rect, Route, StageScene, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { unavailable } from "../../../packages/shell/src/cinema/available.ts";
import type { PageKind } from "../../../packages/shell/src/page.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { AHEAD, moodBehind, moodOf } from "./skin/light.ts";
import { healthOf, tellsOf } from "./skin/tells.ts";
import { ScenePanel } from "../../../packages/shell/src/ui/Frame.tsx";
import { BarItem, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { foesAhead } from "./ahead.ts";
import { BETWEEN } from "./art.tsx";
import type { Model, MothObs, Shape } from "./engine.tsx";
import { SettingsPage } from "./lamp-room.tsx";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { Fight, Held, endTurnKey, framedOf } from "./fight.tsx";
import { BehindItem, layerOf } from "./grid.tsx";
import { LanternItem } from "./lantern.tsx";
import { withLesson } from "./lesson/page.tsx";
import { Deck } from "./pages/deck.tsx";
import { windowIn } from "./phone/edges.ts";
import { PhoneFightPage } from "./phone/fight.tsx";
import { phoneFight } from "./phone/layout.ts";
import { PhoneChartOver, PhoneEnding, PhoneRoad, PhoneShop } from "./phone/road.tsx";
import { Strip } from "./phone/strip.tsx";
import { scaled } from "./skin/phone.ts";
import { Reward, Study } from "./pages/offers.tsx";
import { DEALS_DRESS } from "./skin/deals.tsx";
import { NewRun, Title } from "./pages/title.tsx";
import { beaconLit } from "./shore.tsx";
import { pipOn } from "./water.ts";
import type { PartKind } from "./road/deed.ts";
import { ChartOver, LastPage, RoadPage, Shop } from "./road/index.tsx";
import { useLanded } from "./sums.ts";
import { BAR_H, HERO, encounterOf, enemyId, faceOf, foesOn, layoutOf, tellerOf, weightOf } from "./table.tsx";

type Props = ViewProps<Shape>;

const pageObs = (m: Model) => m.shown ?? m.obs;

type Dressed = Props & { readonly dress: Dress | null };

function Bar(props: Dressed) {
  const o = pageObs(props.model);
  return o === null ? null : <Sums {...props} o={o} />;
}

function Sums(props: Dressed & { readonly o: MothObs }) {
  const { o } = props;
  // Between fights gold and cards are told as they come, too; the most health, the lantern and the relics as the drawing of an answer has got them there.
  const { hp = o.run.hp, gold = o.run.gold, deck } = props.model.view ?? {}, cards = o.screen.view === "encounter" ? o.owned.length : deck?.length ?? o.owned.length;
  const { deed, landed, obs } = props.model, now = (what: PartKind) => (deed !== null && obs !== null && landed.includes(what) ? obs : o), most = now("most").run.maxHp, kept: MothObs = { ...o, lantern: now("light").lantern, run: { ...o.run, relics: now("relic").run.relics } };
  // What flies to a sum is counted as it lands.
  const come = { hp: useLanded("health", hp), gold: useLanded("gold", gold), cards: useLanded("deck", cards) };
  const dress = props.dress;
  if (props.box.form === "phone") return <PhoneBar {...props} hp={come.hp} most={most} kept={kept} gold={gold} cards={cards} />;
  return (
    <RunBar
      style={{ position: "absolute", left: 0, top: 0, right: 0, height: framedOf(dress, props.box, o)?.bar ?? BAR_H }}
      {...(dress === null ? {} : { dress: dress.bar(o), middle: dress.middle?.(o) })}
      left={<BarItem glyph="health" n={`${come.hp}/${most}`} valueOf={valueField.hp(HERO)} label={`Health ${hp} of ${most}`} tip={{ title: `Health ${hp} of ${most}`, line: "At 0 the run is over." }} />}
      right={
        <>
          <BarItem glyph="gold" n={come.gold} valueOf="gold" label={buttons(gold)} tip={{ title: buttons(gold), line: SPENT }} />
          <BarItem glyph="deck" n={come.cards} valueOf="deck" label={`Deck ${cards}`} control="deck" onClick={() => props.send({ kind: "drawer", open: "deck" })} tip={{ title: `Your deck, ${cards} cards`, line: "Every card you own." }} />
          <LanternItem o={kept} />
          <Held o={kept} />
          <BehindItem o={o} />
          {o.run.map !== undefined && <MapButton send={props.send} />}
        </>
      }
      variant={o.run.tuning?.name ?? null}
    />
  );
}

function PhoneBar({ o, hp, most, kept, gold, cards, box, send, model }: Dressed & { readonly o: NonNullable<ReturnType<typeof pageObs>>; readonly hp: number; readonly most: number; readonly kept: MothObs; readonly gold: number; readonly cards: number }) {
  const health = <BarItem glyph="health" n={`${hp}/${most}`} valueOf={valueField.hp(HERO)} label={`Health ${hp} of ${most}`} tip={{ title: `Health ${hp} of ${most}`, line: "At 0 the run is over." }} />;
  return (
    <div className="ph" style={{ position: "absolute", left: 0, right: 0, top: 0, ...scaled(box) }}>
      <Strip o={o} kept={kept} gold={gold} cards={cards} send={send} left={health} middle={o.screen.view === "board" ? game.content.acts[o.run.act - 1]?.name : undefined} chart={model.chart} />
    </div>
  );
}

export function MapButton(props: { readonly send: Props["send"] }) {
  return <BarItem glyph="map" valueOf={undefined} label="Map" control="map" onClick={() => props.send({ kind: "local", msg: { t: "chart", open: true } })} tip={{ title: "The chart", line: "Every stop of this coast and the ways between them." }} />;
}

const windowOf = (props: Dressed): Rect | null => (props.dress === null ? null : props.dress.frame.window(props.box));

const onPhone = ({ box }: Dressed): boolean => box.form === "phone";
const barred = (props: Dressed) => ({ ...props, bar: <Bar {...props} /> });

const Run = (props: Dressed) => (onPhone(props) ? <PhoneRoad {...barred(props)} /> : <><Bar {...props} /><RoadPage {...props} /></>);

const Fence = (props: Dressed) => (onPhone(props) ? <PhoneShop {...barred(props)} /> : <><Bar {...props} /><Shop {...props} /></>);

const ChartOpen = (props: Dressed) => (onPhone(props) ? <PhoneChartOver {...barred(props)} /> : <ChartOver {...props} />);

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
  const rect = windowOf(props) ?? { x: 16, y: BAR_H + 16, w: w - 32, h: h - BAR_H - 32 };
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

export function scene(m: Model, box: Parameters<Views<Shape>["stage"]>[1], dress: Dress | null = null): StageScene | null {
  const o = pageObs(m);
  const enc = encounterOf(o);
  if (o === null || enc === null) return null;
  const v = m.view?.encounter ?? null;
  const enemies = foesOn(m);
  const l = box.form === "phone" ? phoneFight(box, enemies.map((e) => e.uid)) : layoutOf(box, enemies, framedOf(dress, box, o));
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
  };
}

/** The pages that stand on the sea; every other has a picture of its own over it. */
const OPEN: ReadonlySet<PageKind> = new Set(["title", "newRun", "reward"]);

/**
 * The sea behind a page between fights, with Pip on it: the fight's own stage, which so lasts from the title to the end of
 * a run, and no page before a fight or after it is a cut to another picture. Null where it can't be drawn.
 */
export function behind(m: Model, box: DesignBox, page: PageKind): StageScene | null {
  if (unavailable()) return null;
  const o = page === "title" || page === "newRun" ? null : pageObs(m), sea = windowIn(box);
  // Pip stood off the pages of a cove or a shop, and stays off while the chart comes over the last of them.
  const map = o?.run.map, stop = map?.stops.find((s) => s.id === map.at)?.kind, pip = pipOn(page === "run" && (stop === "cove" || stop === "shop") ? "service" : page, box);
  const study = page === "service" && o?.screen.view === "study";
  return {
    rect: sea,
    mood: moodBehind(o, !OPEN.has(page) && !study, beaconLit(o)),
    backdrop: BETWEEN,
    scenery: { [AHEAD]: foesAhead(o).join(" ") },
    figures: [{ ...pip, art: "hero", feet: { x: pip.feet.x - sea.x, y: pip.feet.y - sea.y }, weight: "medium", kind: "fighter", dark: false, ...(o === null ? {} : { mood: healthOf(o) }) }],
    acting: null,
    bandTop: sea.h,
  };
}

export function viewsOf(dress: Dress | null): Views<Shape> {
  const at = (V: (p: Dressed) => ReactNode) => (p: Props) => <V {...p} dress={dress} />;
  const sceneView = at(SceneOver);
  return withLesson({
    deals: DEALS_DRESS,
    title: Title,
    newRun: NewRun,
    run: at(Run),
    layer: layerOf,
    fight: at((p) => (p.box.form === "phone" ? <PhoneFightPage {...p} /> : <Fight {...p} />)),
    reward: at((p) => <Reward {...p} bar={<Bar {...p} />} />),
    rest: at(Run),
    services: { fence: at(Fence), study: at((p) => <Study {...p} bar={<Bar {...p} />} />) },
    ending: at(Ending),
    drawers: { deck: Deck },
    settings: SettingsPage,
    route,
    over: (m) => (m.chart ? { name: "chart", view: at(ChartOpen) } : m.scene < scenePictures(pageObs(m)).length ? { name: `${SCENE_OVER}:${m.scene + 1}`, view: sceneView } : null),
    stage: (m, box, page = "fight") => (page === "fight" ? scene(m, box, dress) : behind(m, box, page)),
    keys,
  });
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
