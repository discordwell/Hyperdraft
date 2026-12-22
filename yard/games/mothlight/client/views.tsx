import type { ReactNode } from "react";
import { game } from "../content/index.ts";
import type { Observation } from "../../../packages/core/src/index.ts";
import type { Rect, Route, StageScene, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { AgainButton, ChooseButton } from "../../../packages/shell/src/ui/Again.tsx";
import { BeatBy, EndLine, LastRuns } from "../../../packages/shell/src/ui/Past.tsx";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { moodOf } from "./skin/light.ts";
import { ScenePanel } from "../../../packages/shell/src/ui/Frame.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { BarItem, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import type { Model, Shape } from "./engine.tsx";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { Fight, Held, endTurnKey, framedOf } from "./fight.tsx";
import { BehindItem, Crossings, MARKS, layerOf, mapGlyphs, stopsOpen } from "./grid.tsx";
import { LanternItem } from "./lantern.tsx";
import { Deck } from "./pages/deck.tsx";
import { windowIn } from "./phone/edges.ts";
import { PhoneFightPage } from "./phone/fight.tsx";
import { phoneFight } from "./phone/layout.ts";
import { Strip } from "./phone/strip.tsx";
import { scaled } from "./phone/style.ts";
import { Deal, OnButton, Reward, Study, fitCards, keyOf, roomOf } from "./pages/offers.tsx";
import { NewRun, Title } from "./pages/title.tsx";
import { Shore, unitOf } from "./shore.tsx";
import { RunMap } from "../../../packages/shell/src/ui/RunMap.tsx";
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

function PhoneBar({ o, hp, box, send }: Dressed & { readonly o: NonNullable<ReturnType<typeof pageObs>>; readonly hp: number }) {
  const health = <BarItem glyph="health" n={`${hp}/${o.run.maxHp}`} valueOf={valueField.hp(HERO)} label={`Health ${hp} of ${o.run.maxHp}`} tip={{ title: `Health ${hp} of ${o.run.maxHp}`, line: "At 0 the run is over." }} />;
  return (
    <div className="ph" style={{ position: "absolute", left: 0, right: 0, top: 0, ...scaled(box) }}>
      <Strip o={o} send={send} left={health} />
    </div>
  );
}

export function MapButton(props: { readonly send: Props["send"] }) {
  return <BarItem glyph="map" valueOf={undefined} label="Map" control="map" onClick={() => props.send({ kind: "drawer", open: "map" })} tip={{ title: "The map", line: "Every stop of the act and the paths between them." }} />;
}

const windowOf = (props: Dressed): Rect | null => (props.dress === null ? null : props.dress.frame.window(props.box));

function Run(props: Dressed) {
  const o = pageObs(props.model);
  const run = o?.run;
  const map = layerOf(props.model).map !== undefined;
  return (
    <Shore {...props} region="run" bar={<Bar {...props} />} {...(map ? { wide: true } : { stand: "quay" as const, head: <Where act={run?.act ?? 1} day={run?.day ?? 1} /> })}>
      {o !== null && <Layer {...props} />}
    </Shore>
  );
}

/** Where the run is: the coast, and how far along it. */
function Where({ act, day }: { readonly act: number; readonly day: number }) {
  return (
    <>
      <h2>{game.content.acts[act - 1]?.name}</h2>
      <p>
        Beacon {act} of 3 · Day {day}
      </p>
    </>
  );
}

function Layer(props: Dressed) {
  const layer = layerOf(props.model);
  if (layer.map === undefined) return <Crossings layer={layer} />;
  const act = pageObs(props.model)?.run.act ?? 1;
  const w = windowOf(props);
  return <RunMap map={layer.map} open={stopsOpen(props.model.legal)} w={(w?.w ?? props.box.size.w) - 48} h={(w?.h ?? props.box.size.h - 36) - 48} glyphs={mapGlyphs()} marks={MARKS} backdrop={`map/act${act}`} />;
}

function MapDrawer(props: Props) {
  const map = layerOf(props.model).map;
  if (map === undefined) return null;
  return <RunMap map={map} open={{}} w={320} h={Math.max(480, props.box.size.h - 140)} glyphs={mapGlyphs()} marks={MARKS} backdrop={`map/act${props.model.obs?.run.act ?? 1}`} />;
}

function Rest(props: Dressed) {
  const o = pageObs(props.model);
  const heal = props.model.rest?.heal ?? 0;
  return (
    <Shore
      {...props}
      region="rest"
      bar={<Bar {...props} />}
      stand="quay"
      head={
        <span role="img" aria-label={`Healed ${heal}`} className="healed">
          <Glyph name="health" size={Math.round(40 * unitOf(props.box))} />+{heal}
        </span>
      }
    >
      {o !== null && <Layer {...props} />}
    </Shore>
  );
}

function Fence(props: Dressed) {
  const o = pageObs(props.model);
  const { legal } = props.model;
  if (o === null || o.screen.view !== "fence") return <Shore {...props} region="fence" bar={<Bar {...props} />} />;
  const { cards, removalUsed, removalPrice } = o.screen;
  const u = unitOf(props.box);
  const phone = props.box.form === "phone";
  const room = roomOf(props.box, false);
  const gap = Math.max(10, 26 * u);
  // One whole row of the deck under the cards for sale, the rest a scroll away; on a phone the two scroll as one page.
  const upper = removalUsed ? room.h : Math.max(room.h * 0.5, room.h - gap - 292);
  const fit = (n: number, h: number, under = 0) => (phone ? { ...fitCards(n, { w: room.w, h: 0 }, u, true, under), scrolls: false } : fitCards(n, { w: room.w, h }, u, false, under));
  return (
    <Shore {...props} region="fence" quiet wide bar={<Bar {...props} />} head="Market" foot={legal.filter((l) => l.action.t === "leaveFence").map((l) => <OnButton key={l.key} k={l.key} moveOn="leave">Leave</OnButton>)}>
      <div className="market" data-scrolls={phone ? "" : undefined}>
        <Deal
          zone="shop"
          fit={fit(Math.max(1, cards.length), upper, Math.max(22, 40 * u))}
          cards={cards.map((c, i) => ({
            face: faceOf(c.card, 2000 + i),
            k: c.sold ? null : keyOf(legal, (a) => a.t === "buyCard" && a.card === c.card.card),
            deed: <>Buy <Glyph name="gold" size={18} />{c.price}</>,
            under: <span className="tag">{c.sold ? "Sold" : <><Glyph name="gold" size={Math.max(14, Math.round(24 * u))} />{c.price}</>}</span>,
          }))}
        />
        {!removalUsed && (
          <>
            <Price n={removalPrice} />
            <Deal zone="remove" fit={fit(o.run.deck.length, room.h - upper - 2 * gap - 24)} cards={o.run.deck.map((c) => ({ face: faceOf(c), deed: <>Remove <Glyph name="gold" size={18} />{removalPrice}</>, k: keyOf(legal, (a) => a.t === "removeCard" && a.card === c.uid) }))} />
          </>
        )}
      </div>
    </Shore>
  );
}

function Price(props: { readonly n: number }) {
  const tip = useTip({ title: `Remove a card: ${props.n} gold`, line: "Pick a card of your deck to take it out." });
  return (
    <span {...tip} role="img" aria-label={`Remove a card for ${props.n} gold`} className="tag" style={{ margin: 0, flex: "none" }}>
      Remove a card
      <Glyph name="gold" size={20} />
      <span>{props.n}</span>
    </span>
  );
}

function Ending(props: Dressed) {
  const store = useStore();
  const o = pageObs(props.model);
  const won = o?.screen.view === "over" && o.screen.result === "won";
  return (
    <Shore
      {...props}
      region="ending"
      wide
      head={<h1>{won ? "The ferry sounds its horn. Three lights answer." : "The tide takes your light."}</h1>}
      foot={
        <>
          <TipButton words={{ title: "Title", line: "Back to the harbour." }} data-control="to-title" data-move-on="title" className="quiet" onClick={() => props.send({ kind: "title" })}>
            Back to the harbour
          </TipButton>
          <ChooseButton send={props.send} className="quiet" />
          <AgainButton label="Fly again" difficulty={store.currentSession()?.runKept()?.difficulty ?? store.lastDifficulty} send={props.send} className="go" />
        </>
      }
    >
      <div className="run-said">
        <BeatBy size={150} />
        <EndLine />
        <LastRuns />
      </div>
    </Shore>
  );
}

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
      return m.rest !== null ? { view: "rest" } : { view: "run" };
  }
}

export function scene(m: Model, box: Parameters<Views<Shape>["stage"]>[1], dress: Dress | null = null): StageScene | null {
  const o = pageObs(m);
  const enc = encounterOf(o);
  if (o === null || enc === null) return null;
  const v = m.view?.encounter ?? null;
  const enemies = enc.enemies.filter((e) => v !== null && v.enemies.some((x) => x.uid === e.uid));
  const uids = enemies.map((e) => e.uid);
  const l = box.form === "phone" ? phoneFight(box, uids) : layoutOf(box, uids, framedOf(dress, box, o));
  // The sea runs under the hand and the bar to every edge of the window: the page's own parts lie over it.
  const sea = windowIn(box);
  return {
    rect: sea,
    mood: moodOf(o, v)!,
    backdrop: game.content.cases[enc.case.id]!.place.plate,
    figures: l.figures.map((f) => {
      const e = enemies.find((x) => enemyId(x.uid) === f.id);
      return { id: f.id, art: e === undefined ? "hero" : `enemy/${e.enemy}`, faces: e === undefined ? "right" : "left", feet: { x: f.feet.x - sea.x, y: f.feet.y - sea.y }, height: f.height, weight: e === undefined ? "medium" : weightOf(e.enemy), kind: "fighter", dark: false };
    }),
    acting: null,
    bandTop: l.bandTop - sea.y,
  };
}

export function viewsOf(dress: Dress | null): Views<Shape> {
  const at = (V: (p: Dressed) => ReactNode) => (p: Props) => <V {...p} dress={dress} />;
  const sceneView = at(SceneOver);
  return {
    title: Title,
    newRun: NewRun,
    run: at(Run),
    layer: layerOf,
    fight: at((p) => (p.box.form === "phone" ? <PhoneFightPage {...p} /> : <Fight {...p} />)),
    reward: at((p) => <Reward {...p} bar={<Bar {...p} />} />),
    rest: at(Rest),
    services: { fence: at(Fence), study: at((p) => <Study {...p} bar={<Bar {...p} />} />) },
    ending: at(Ending),
    drawers: { deck: Deck, map: MapDrawer },
    route,
    over: (m) => (m.scene < scenePictures(pageObs(m)).length ? { name: `${SCENE_OVER}:${m.scene + 1}`, view: sceneView } : null),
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
