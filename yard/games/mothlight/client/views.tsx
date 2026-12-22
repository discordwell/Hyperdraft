import type { ReactNode } from "react";
import { game } from "../content/index.ts";
import { Title } from "../../../packages/shell/src/app/Title.tsx";
import { titleSky } from "./art.tsx";
import { Harbour } from "./crossing.tsx";
import { harbourStyle } from "./skin/harbour.ts";
import type { CardFaceView, Observation } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, Rect, Route, StageScene, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { ScenePanel } from "../../../packages/shell/src/ui/Frame.tsx";
import { ThingOffer, offerWidth } from "../../../packages/shell/src/ui/Offer.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { BarItem, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import type { Model, Shape } from "./engine.tsx";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { Fight, Held, endTurnKey, framedOf } from "./fight.tsx";
import { BehindItem, layerOf } from "./grid.tsx";
import { LanternAfter, LanternItem } from "./lantern.tsx";
import { ChartOver, LastPage, RoadPage, Shop } from "./road/index.tsx";
import { BAR_H, HERO, encounterOf, enemyId, faceOf, layoutOf, weightOf } from "./table.tsx";

type Props = ViewProps<Shape>;

const CARD = { w: 152, h: 212 } as const;
const SMALL = { w: 124, h: 174, gap: 8 } as const;

const pageObs = (m: Model) => m.shown ?? m.obs;

type Dressed = Props & { readonly dress: Dress | null };

function Bar(props: Dressed) {
  const o = pageObs(props.model);
  if (o === null) return null;
  const hp = props.model.view?.hp ?? o.run.hp;
  const dress = props.dress;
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

export function MapButton(props: { readonly send: Props["send"] }) {
  return <BarItem glyph="map" valueOf={undefined} label="Map" control="map" onClick={() => props.send({ kind: "local", msg: { t: "chart", open: true } })} tip={{ title: "The chart", line: "Every stop of this coast and the ways between them." }} />;
}

function Body(props: { readonly region: string; readonly children: ReactNode; readonly window?: Rect | null }) {
  const w = props.window ?? null;
  const fence = props.region === "fence";
  return (
    <div data-region={props.region} className="col" style={{ position: "absolute", ...(w === null ? { left: 0, right: 0, top: 36, bottom: 0 } : { left: w.x, top: w.y, width: w.w, height: w.h }), alignItems: "center", justifyContent: "center", gap: fence ? 10 : 20, padding: fence ? 12 : 24 }}>
      {props.children}
    </div>
  );
}

const windowOf = (props: Dressed): Rect | null => (props.dress === null ? null : props.dress.frame.window(props.box));

function Actions(props: { readonly legal: readonly Legal<Shape>[]; readonly except?: (l: Legal<Shape>) => boolean; readonly moveOn?: (l: Legal<Shape>) => string | undefined }) {
  return (
    <div className="row" style={{ justifyContent: "center", gap: 10 }}>
      {props.legal
        .filter((l) => props.except?.(l) !== true)
        .map((l) => (
          <ActionButton key={l.key} actionKey={l.key} moveOn={props.moveOn?.(l)}>
            <ActionName k={l.key} />
          </ActionButton>
        ))}
    </div>
  );
}

function ActionName(props: { readonly k: ActionKey }) {
  return <span data-action-label={props.k}>{nameOf(props.k)}</span>;
}

function nameOf(k: string): string {
  const [t, arg] = k.split(":");
  switch (t) {
    case "follow":
      return "FOLLOW";
    case "walkBeat":
      return "WALK";
    case "offDuty":
      return (arg ?? "").toUpperCase();
    case "skipCard":
      return "SKIP";
    case "leaveFence":
    case "leaveRelic":
      return "LEAVE";
    case "finishStudy":
      return "DONE";
    case "removeCard":
      return "REMOVE";
    default:
      return (t ?? k).toUpperCase();
  }
}

function Offered(props: { readonly cards: readonly { readonly face: CardFaceView; readonly key: ActionKey | null; readonly uid: number }[]; readonly zone: string; readonly small?: boolean }) {
  const small = props.small === true || props.cards.length > 5;
  const size = small ? SMALL : CARD;
  return (
    <div className="row" data-zone={props.zone} data-glide="" style={{ justifyContent: "center", gap: small ? SMALL.gap : 18, flexWrap: "wrap", maxHeight: props.zone === "remove" ? 2 * SMALL.h + SMALL.gap : 470, overflowY: "auto", width: small ? (SMALL.w + SMALL.gap) * 7 : undefined }}>
      {props.cards.map((c) => (
        <ActionButton key={c.uid} actionKey={c.key} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" }}>
          <Card face={faceOf(c.face, c.uid)} w={size.w} h={size.h} zone={props.zone} tips />
        </ActionButton>
      ))}
    </div>
  );
}

const Run = (props: Dressed) => <><Bar {...props} /><RoadPage {...props} /></>;

function Reward(props: Dressed) {
  const o = pageObs(props.model);
  const legal = props.model.legal;
  const take = (card: string) => legal.find((l) => l.action.t === "takeCard" && l.action.card === card)?.key ?? null;
  const keep = (relic: string) => legal.find((l) => l.action.t === "takeRelic" && l.action.relic === relic)?.key ?? null;
  const choice = o?.screen.view === "reward" ? o.screen.choice : null;
  const relics = choice !== null && choice.choice !== "card" ? choice.options : [];
  return (
    <>
      <Bar {...props} />
      <Body region="reward" window={windowOf(props)}>
        {o !== null && <LanternAfter lantern={o.lantern} />}
        <h2>{choice?.choice === "card" ? "Add a card to your deck" : o?.run.day === 1 && o.run.act === 1 ? "Choose your lantern" : "Take a relic"}</h2>
        {choice?.choice === "card" && <Offered zone="reward" cards={choice.options.map((f, i) => ({ face: f, key: take(f.card), uid: 1000 + i }))} />}
        {relics.length > 0 && (
          <div data-region="options" className="row" style={{ width: "100%", gap: 18, alignItems: "stretch", justifyContent: "center", flexWrap: "nowrap" }}>
            {relics.map((r) => (
              <ThingOffer key={r.relic} thing={{ picture: `relic/${r.relic}`, name: r.name, text: r.text }} actionKey={keep(r.relic)} width={offerWidth(relics.length)} take={{ title: `Take ${r.name}`, line: "It works for the rest of the run." }} moveOn="relic" />
            ))}
          </div>
        )}
        <Actions legal={legal} except={(l) => l.action.t === "takeCard" || l.action.t === "takeRelic"} moveOn={(l) => (l.action.t === "skipCard" ? "skip" : l.action.t === "leaveRelic" ? "leave" : undefined)} />
      </Body>
    </>
  );
}

const Fence = (props: Dressed) => <><Bar {...props} /><Shop {...props} /></>;

function Study(props: Dressed) {
  const o = pageObs(props.model);
  const legal = props.model.legal;
  const up = (uid: number) => legal.find((l) => l.action.t === "upgrade" && l.action.card === uid)?.key ?? null;
  return (
    <>
      <Bar {...props} />
      <Body region="study" window={windowOf(props)}>
        {o?.screen.view === "study" && <h2>Upgrade a card · {o.screen.left} left</h2>}
        {o?.screen.view === "study" && <Offered zone="study" cards={o.screen.upgrades.map((c) => ({ face: c, key: up(c.uid), uid: c.uid }))} />}
        <Actions legal={legal} except={(l) => l.action.t === "upgrade"} moveOn={(l) => (l.action.t === "finishStudy" ? "done" : undefined)} />
      </Body>
    </>
  );
}

function Deck(props: Props) {
  const o = props.model.obs;
  return (
    <div className="row" data-zone="deck" style={{ gap: SMALL.gap, marginTop: 8, justifyContent: "center" }}>
      {(o?.run.deck ?? []).map((c) => (
        <Card key={c.uid} face={faceOf(c)} w={SMALL.w} h={SMALL.h} zone="deck" kindWord={c.type === "habit"} />
      ))}
    </div>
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
  const l = layoutOf(box, enemies.map((e) => e.uid), framedOf(dress, box, o));
  const local = (p: { readonly x: number; readonly y: number }) => ({ x: p.x - l.stage.x, y: p.y - l.stage.y });
  return {
    rect: l.stage,
    backdrop: game.content.cases[enc.case.id]!.place.plate,
    figures: l.figures.map((f) => {
      const e = enemies.find((x) => enemyId(x.uid) === f.id);
      return { id: f.id, art: e === undefined ? "hero" : `enemy/${e.enemy}`, faces: e === undefined ? "right" : "left", feet: local(f.feet), height: f.height, weight: e === undefined ? "medium" : weightOf(e.enemy), kind: "fighter", dark: false };
    }),
    acting: null,
    bandTop: l.bandTop,
  };
}

export function viewsOf(dress: Dress | null): Views<Shape> {
  const at = (V: (p: Dressed) => ReactNode) => (p: Props) => <V {...p} dress={dress} />;
  const sceneView = at(SceneOver);
  return {
    title: ({ model }) => <div className="harbour" style={{ position: "absolute", inset: 0, background: `url("${titleSky}") center/cover` }}>
      <Harbour still={levelOf(model.shell.settings.motion) === "off"} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, #030816ed, #071326bd 32%, transparent 62%), linear-gradient(0deg,#04061788,transparent 28%)" }} />
      <div style={{ position: "absolute", inset: "0 51% 0 0" }}><Title /></div>
      <style>{harbourStyle}</style>
    </div>,
    run: at(Run),
    layer: layerOf,
    fight: at(Fight),
    reward: at(Reward),
    rest: at(Run),
    services: { fence: at(Fence), study: at(Study) },
    ending: at(LastPage),
    drawers: { deck: Deck },
    route,
    over: (m) => (m.chart ? { name: "chart", view: at(ChartOver) } : m.scene < scenePictures(pageObs(m)).length ? { name: `${SCENE_OVER}:${m.scene + 1}`, view: sceneView } : null),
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
