import type { ReactNode } from "react";
import { game } from "../content/index.ts";
import type { Observation } from "../../../packages/core/src/index.ts";
import type { Rect, Route, StageScene, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { moodOf } from "./skin/light.ts";
import { tellsOf } from "./skin/tells.ts";
import { ScenePanel } from "../../../packages/shell/src/ui/Frame.tsx";
import { BarItem, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import type { Model, Shape } from "./engine.tsx";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { Fight, Held, endTurnKey, framedOf } from "./fight.tsx";
import { BehindItem, layerOf } from "./grid.tsx";
import { LanternItem } from "./lantern.tsx";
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
import { ChartOver, LastPage, RoadPage, Shop } from "./road/index.tsx";
import { BAR_H, HERO, encounterOf, enemyId, faceOf, layoutOf, weightOf } from "./table.tsx";

type Props = ViewProps<Shape>;

const pageObs = (m: Model) => m.shown ?? m.obs;

type Dressed = Props & { readonly dress: Dress | null };

function Bar(props: Dressed) {
  const o = pageObs(props.model);
  if (o === null) return null;
  const hp = props.model.view?.hp ?? o.run.hp;
  const dress = props.dress;
  if (props.box.form === "phone") return <PhoneBar {...props} o={o} hp={hp} />;
  return (
    <RunBar
      style={{ position: "absolute", left: 0, top: 0, right: 0, height: framedOf(dress, props.box, o)?.bar ?? BAR_H }}
      {...(dress === null ? {} : { dress: dress.bar(o), middle: dress.middle?.(o) })}
      left={<BarItem glyph="health" n={`${hp}/${o.run.maxHp}`} valueOf={valueField.hp(HERO)} label={`Health ${hp} of ${o.run.maxHp}`} tip={{ title: `Health ${hp} of ${o.run.maxHp}`, line: "At 0 the run is over." }} />}
      right={
        <>
          <BarItem glyph="gold" n={o.run.gold} valueOf="gold" label={`Gold ${o.run.gold}`} tip={{ title: `${o.run.gold} gold`, line: "Spent between fights." }} />
          <BarItem glyph="deck" n={o.run.deck.length} valueOf="deck" label={`Deck ${o.run.deck.length}`} control="deck" onClick={() => props.send({ kind: "drawer", open: "deck" })} tip={{ title: `Your deck, ${o.run.deck.length} cards`, line: "Every card you own." }} />
          <LanternItem lantern={o.lantern} />
          <Held o={o} />
          <BehindItem o={o} />
          {o.run.map !== undefined && <MapButton send={props.send} />}
        </>
      }
      variant={o.run.tuning?.name ?? null}
    />
  );
}

function PhoneBar({ o, hp, box, send, model }: Dressed & { readonly o: NonNullable<ReturnType<typeof pageObs>>; readonly hp: number }) {
  const health = <BarItem glyph="health" n={`${hp}/${o.run.maxHp}`} valueOf={valueField.hp(HERO)} label={`Health ${hp} of ${o.run.maxHp}`} tip={{ title: `Health ${hp} of ${o.run.maxHp}`, line: "At 0 the run is over." }} />;
  return (
    <div className="ph" style={{ position: "absolute", left: 0, right: 0, top: 0, ...scaled(box) }}>
      <Strip o={o} send={send} left={health} middle={o.screen.view === "board" ? game.content.acts[o.run.act - 1]?.name : undefined} chart={model.chart} />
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
  const enemies = enc.enemies.filter((e) => v !== null && v.enemies.some((x) => x.uid === e.uid));
  const l = box.form === "phone" ? phoneFight(box, enemies.map((e) => e.uid)) : layoutOf(box, enemies, framedOf(dress, box, o));
  // The sea runs under the hand and the bar to every edge of the window: the page's own parts lie over it.
  const sea = windowIn(box);
  return {
    rect: sea,
    mood: moodOf(o, v)!,
    backdrop: game.content.cases[enc.case.id]!.place.plate,
    figures: l.figures.map((f) => {
      const e = enemies.find((x) => enemyId(x.uid) === f.id);
      return { id: f.id, art: e === undefined ? "hero" : `enemy/${e.enemy}`, faces: e === undefined ? "right" : "left", feet: { x: f.feet.x - sea.x, y: f.feet.y - sea.y }, height: f.height, weight: e === undefined ? "medium" : weightOf(e.enemy), kind: "fighter", dark: false, ...(e === undefined ? {} : { mood: tellsOf(o, v, e) }) };
    }),
    acting: null,
    bandTop: l.bandTop - sea.y,
  };
}

export function viewsOf(dress: Dress | null): Views<Shape> {
  const at = (V: (p: Dressed) => ReactNode) => (p: Props) => <V {...p} dress={dress} />;
  const sceneView = at(SceneOver);
  return {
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
    route,
    over: (m) => (m.chart ? { name: "chart", view: at(ChartOpen) } : m.scene < scenePictures(pageObs(m)).length ? { name: `${SCENE_OVER}:${m.scene + 1}`, view: sceneView } : null),
    stage: (m, box) => scene(m, box, dress),
    keys,
  };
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
