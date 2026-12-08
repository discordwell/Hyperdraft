// The template's pages (packages/shell/src/game.ts `Views`) on the chassis's screens: the run layer between fights (the
// board's leads, walking the beat, a day off), the fight (fight.tsx, over the stage), the reward, the two services
// (the Fence and Study), the ending, and the deck drawer. Plain pages from the shell's parts: a T7 replaces each with the
// game's own, one at a time. Every legal action has one control on its page.

import type { ReactNode } from "react";
import type { CardFaceView } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, Route, StageScene, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { BarItem, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import type { Model, Shape } from "./engine.tsx";
import { Fight, endTurnKey } from "./fight.tsx";
import { HERO, encounterOf, enemyId, faceOf, layoutOf, weightOf } from "./table.tsx";

type Props = ViewProps<Shape>;

const CARD = { w: 152, h: 212 } as const;

/** The page's observation: the one presented (a step's first, until a cut). */
const pageObs = (m: Model) => m.shown ?? m.obs;

/** The run bar on a page between fights: health, gold, the deck. */
function Bar(props: Props) {
  const o = pageObs(props.model);
  if (o === null) return null;
  const hp = props.model.view?.hp ?? o.run.hp;
  return (
    <RunBar
      style={{ position: "absolute", left: 0, top: 0, right: 0, height: 36 }}
      left={<BarItem glyph="health" n={`${hp}/${o.run.maxHp}`} valueOf={valueField.hp(HERO)} label={`Health ${hp} of ${o.run.maxHp}`} tip={{ title: `Health ${hp} of ${o.run.maxHp}`, line: "At 0 the run is over." }} />}
      right={
        <>
          <BarItem glyph="gold" n={o.run.gold} valueOf="gold" label={`Gold ${o.run.gold}`} tip={{ title: `${o.run.gold} gold`, line: "Spent between fights." }} />
          <BarItem glyph="deck" n={o.run.deck.length} valueOf="deck" label={`Deck ${o.run.deck.length}`} control="deck" onClick={() => props.send({ kind: "drawer", open: "deck" })} tip={{ title: `Your deck, ${o.run.deck.length} cards`, line: "Every card you own." }} />
        </>
      }
      variant={o.run.tuning?.name ?? null}
    />
  );
}

/** A page's body under the bar. */
function Body(props: { readonly region: string; readonly children: ReactNode }) {
  return (
    <div data-region={props.region} className="col" style={{ position: "absolute", left: 0, right: 0, top: 36, bottom: 0, alignItems: "center", justifyContent: "center", gap: 20, padding: 24 }}>
      {props.children}
    </div>
  );
}

/** Every legal action the page draws no card for, as a button with its name. */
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

/** An action's name as the engine says it (the button's own label). */
function ActionName(props: { readonly k: ActionKey }) {
  return <span data-action-label={props.k}>{nameOf(props.k)}</span>;
}

/** A short label for a chassis action key: what it does, in a word or two. */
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
      return "LEAVE";
    case "finishStudy":
      return "DONE";
    case "removeCard":
      return "REMOVE";
    default:
      return (t ?? k).toUpperCase();
  }
}

/** Offered cards, each a button that takes it, drawn as the hand draws them. */
function Offered(props: { readonly cards: readonly { readonly face: CardFaceView; readonly key: ActionKey | null; readonly uid: number }[]; readonly zone: string }) {
  return (
    <div className="row" data-zone={props.zone} data-glide="" style={{ justifyContent: "center", gap: 18 }}>
      {props.cards.map((c) => (
        <ActionButton key={c.uid} actionKey={c.key} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, textTransform: "none" }}>
          <Card face={faceOf(c.face, c.uid)} w={CARD.w} h={CARD.h} zone={props.zone} tips />
        </ActionButton>
      ))}
    </div>
  );
}

function Run(props: Props) {
  const o = pageObs(props.model);
  const legal = props.model.legal;
  return (
    <>
      <Bar {...props} />
      <Body region="run">
        {o?.screen.view === "board" && (
          <div className="col" style={{ gap: 8, alignItems: "center" }}>
            {o.screen.leads.map((l) => (
              <span key={l.lead} className="display" data-lead={l.lead} style={{ fontSize: "var(--fs-lg)" }}>
                {l.title}
              </span>
            ))}
          </div>
        )}
        <Actions legal={legal} moveOn={(l) => (l.action.t === "follow" || l.action.t === "walkBeat" ? "go" : undefined)} />
      </Body>
    </>
  );
}

function Reward(props: Props) {
  const o = pageObs(props.model);
  const legal = props.model.legal;
  const take = (card: string) => legal.find((l) => l.action.t === "takeCard" && l.action.card === card)?.key ?? null;
  const choice = o?.screen.view === "reward" ? o.screen.choice : null;
  return (
    <>
      <Bar {...props} />
      <Body region="reward">
        {choice?.choice === "card" && <Offered zone="reward" cards={choice.options.map((f, i) => ({ face: f, key: take(f.card), uid: 1000 + i }))} />}
        <Actions legal={legal} except={(l) => l.action.t === "takeCard"} moveOn={(l) => (l.action.t === "skipCard" ? "skip" : undefined)} />
      </Body>
    </>
  );
}

function Fence(props: Props) {
  const o = pageObs(props.model);
  const legal = props.model.legal;
  const buy = (card: string) => legal.find((l) => l.action.t === "buyCard" && l.action.card === card)?.key ?? null;
  return (
    <>
      <Bar {...props} />
      <Body region="fence">
        {o?.screen.view === "fence" && <Offered zone="shop" cards={o.screen.cards.map((c, i) => ({ face: c.card, key: c.sold ? null : buy(c.card.card), uid: 2000 + i }))} />}
        <Actions legal={legal} except={(l) => l.action.t === "buyCard"} moveOn={(l) => (l.action.t === "leaveFence" ? "leave" : undefined)} />
      </Body>
    </>
  );
}

function Study(props: Props) {
  const o = pageObs(props.model);
  const legal = props.model.legal;
  const up = (uid: number) => legal.find((l) => l.action.t === "upgrade" && l.action.card === uid)?.key ?? null;
  return (
    <>
      <Bar {...props} />
      <Body region="study">
        {o?.screen.view === "study" && <Offered zone="study" cards={o.screen.upgrades.map((c) => ({ face: c, key: up(c.uid), uid: c.uid }))} />}
        <Actions legal={legal} except={(l) => l.action.t === "upgrade"} moveOn={(l) => (l.action.t === "finishStudy" ? "done" : undefined)} />
      </Body>
    </>
  );
}

function Ending(props: Props) {
  const o = pageObs(props.model);
  const won = o?.screen.view === "over" && o.screen.result === "won";
  return (
    <Body region="ending">
      <h1 style={{ fontSize: "var(--fs-title)" }}>{won ? "WON" : "LOST"}</h1>
      <button type="button" data-control="to-title" data-move-on="title" onClick={() => props.send({ kind: "title" })}>
        TITLE
      </button>
    </Body>
  );
}

function Deck(props: Props) {
  const o = props.model.obs;
  return (
    <div className="row" data-zone="deck" style={{ gap: 6, marginTop: 8 }}>
      {(o?.run.deck ?? []).map((c) => (
        <Card key={c.uid} face={faceOf(c)} w={104} h={146} zone="deck" kindWord={false} />
      ))}
    </div>
  );
}

/** Where the model says the page is: the presented observation's screen. */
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
      return { view: "run" };
  }
}

/** What the stage stands in a fight: the hero and each enemy the replay still shows, where the table puts their plates. */
export function scene(m: Model, box: Parameters<Views<Shape>["stage"]>[1]): StageScene | null {
  const enc = encounterOf(pageObs(m));
  if (enc === null) return null;
  const v = m.view?.encounter ?? null;
  const enemies = enc.enemies.filter((e) => v === null || v.enemies.some((x) => x.uid === e.uid));
  const l = layoutOf(box, enemies.map((e) => e.uid));
  const local = (p: { readonly x: number; readonly y: number }) => ({ x: p.x - l.stage.x, y: p.y - l.stage.y });
  return {
    rect: l.stage,
    backdrop: `bg/${enc.case.id}`,
    figures: l.figures.map((f) => {
      const e = enemies.find((x) => enemyId(x.uid) === f.id);
      return { id: f.id, art: e === undefined ? "hero" : `enemy/${e.enemy}`, faces: e === undefined ? "right" : "left", feet: local(f.feet), height: f.height, weight: e === undefined ? "medium" : weightOf(e.enemy), kind: "fighter", dark: false };
    }),
    acting: null,
    bandTop: l.bandTop,
  };
}

export const views: Views<Shape> = {
  run: Run,
  fight: Fight,
  reward: Reward,
  rest: null,
  services: { fence: Fence, study: Study },
  ending: Ending,
  drawers: { deck: Deck },
  route,
  over: () => null,
  stage: scene,
  // E ends the turn with nothing spent.
  keys: (e, m, send) => {
    const end = endTurnKey(m.legal);
    if (e.key.toLowerCase() === "e" && end !== null && route(m).view === "fight") {
      send({ kind: "act", key: end });
      return true;
    }
    return false;
  },
};
