// A stop where something happens and nobody fights: what is there, then each choice as a tile with what it takes and what
// it gives, and the way out, which is free. The events are the game's own data (packages/mechanics/src/events); this page
// draws whichever one the run stands at.

import type { ReactNode } from "react";
import { cardId, relicId, relicText } from "../../../packages/core/src/index.ts";
import type { EventAt, EventChoice, EventCost, EventGain } from "../../../packages/mechanics/src/index.ts";
import { eventAt } from "../../../packages/mechanics/src/index.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { game } from "../content/index.ts";
import type { Model } from "./engine.tsx";
import { cardFace } from "./pack.tsx";

/** The event the page stands at, or null on any other page. */
export function eventOf(m: Pick<Model, "obs" | "shown">): EventAt | null {
  const screen = (m.shown ?? m.obs)?.screen;
  return screen?.view === "board" ? eventAt(game, screen.hub) : null;
}

type Size = { readonly tile: number; readonly card: { readonly w: number; readonly h: number }; readonly picture: number };
const DESK: Size = { tile: 400, card: { w: 130, h: 181 }, picture: 96 };
const PHONE: Size = { tile: 330, card: { w: 76, h: 106 }, picture: 48 };

/** One thing of a trade: a number by its glyph, a card by its face, a relic by its picture with what it does. */
function Thing(props: { readonly of: EventCost | EventGain; readonly size: Size }) {
  const { of, size } = props;
  if ("health" in of || "gold" in of) {
    const [glyph, n] = "health" in of ? (["health", of.health] as const) : (["gold", of.gold] as const);
    return <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: "var(--fs-title)" }}><Glyph name={glyph} size={34} />{n}</span>;
  }
  if ("relic" in of) {
    const r = game.content.relics[relicId(of.relic)];
    if (r === undefined) return null;
    return (
      <span className="col" style={{ alignItems: "center", gap: 6 }}>
        <span aria-hidden="true" style={{ width: size.picture, height: size.picture, flex: "none" }}><Art artKey={`relic/${r.id}`} w={size.picture} h={size.picture} fit="contain" /></span>
        <span className="display">{r.name}</span>
        <span data-words="rules" style={{ fontSize: "var(--fs-md)", lineHeight: 1.3 }}>{relicText({ game, combat: null }, r)}</span>
      </span>
    );
  }
  if ("says" in of) return <span data-words="rules" style={{ fontSize: "var(--fs-md)", lineHeight: 1.3 }}>{of.says}</span>;
  const face = cardFace(cardId("card" in of ? of.card : of.curse));
  return face === null ? null : <Card face={face} w={size.card.w} h={size.card.h} zone="event" tips kindWord={false} />;
}

/** One side of a trade, under its word. */
function Side(props: { readonly word: string; readonly of: readonly (EventCost | EventGain)[]; readonly size: Size }) {
  return (
    <span className="col" style={{ flex: 1, alignItems: "center", gap: 10, minWidth: 0 }}>
      <span style={{ opacity: 0.8 }}>{props.word}</span>
      <span className="row" style={{ flex: 1, gap: 10, alignItems: "center", justifyContent: "center" }}>
        {props.of.map((x) => <Thing key={JSON.stringify(x)} of={x} size={props.size} />)}
      </span>
    </span>
  );
}

function Choice(props: { readonly choice: EventChoice; readonly actionKey: string | null; readonly size: Size }) {
  const { choice, size } = props;
  return (
    <ActionButton actionKey={props.actionKey} reason="You can't pay for it, or you have it already." style={{ width: size.tile, display: "flex", flexDirection: "column", alignItems: "stretch", gap: 14, padding: 16, minHeight: 0, textTransform: "none", whiteSpace: "normal", ...(props.actionKey === null ? { opacity: 0.45 } : {}) }}>
      <span className="display" style={{ fontSize: "var(--fs-lg)" }}>{choice.label}</span>
      <span className="row" style={{ flex: 1, alignItems: "stretch", flexWrap: "nowrap", gap: 8 }}>
        <Side word={choice.pays.some((p) => "curse" in p) ? "You take on" : "You give"} of={choice.pays} size={size} />
        <span aria-hidden="true" style={{ alignSelf: "stretch", borderLeft: "var(--stroke-hair) solid var(--line)" }} />
        <Side word="You get" of={choice.gets} size={size} />
      </span>
    </ActionButton>
  );
}

/** The event's page under the bar. `heading` is the pages' own, so its name stands as theirs do. */
export function EventPage(props: { readonly at: EventAt; readonly phone: boolean; readonly heading: (name: string, says: ReactNode) => ReactNode }) {
  const { def, keys, leave } = props.at;
  const size = props.phone ? PHONE : DESK;
  return (
    <>
      {props.heading(def.name, def.says === undefined ? undefined : <span data-words="story">{def.says}</span>)}
      <div data-region="choices" className="row" style={{ gap: 18, justifyContent: "center", alignItems: "stretch" }}>
        {def.choices.map((c, i) => <Choice key={c.label} choice={c} actionKey={keys[i] ?? null} size={size} />)}
      </div>
      <ActionButton actionKey={leave} moveOn="leave">{def.leave}</ActionButton>
    </>
  );
}
