// The gate's own page (gate.ts; 2026-12-23, asked for so): on the cover's paper, in the place of the title's card, three
// decks a run really came to the Front Gate with, each by its kind, three of its cards and what the Doorman left it. A press
// on one stands him there with it. A pointed deck's cards spread, as a hand's do.

import type { CSSProperties } from "react";
import { useState } from "react";
import type { CardFace, Send } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { GateDeck } from "../content/gate-decks.ts";
import { GATE_DECKS } from "../content/gate-decks.ts";
import type { GateWay } from "../mechanics/types.ts";
import { game } from "../content/index.ts";
import { BOSSES_LATER } from "./acts.ts";
import { GATE_HEALTH, gateStart } from "./gate.ts";
import { TAP } from "./phone/rect.tsx";
import { Card, useCardPicture } from "./pictured.tsx";
import type { Shape } from "./shape.tsx";
import { liesIn } from "./skin/pictures.ts";
import { cardFace, upgradesOf } from "./wiki.tsx";

export const GATE_WORDS = {
  title: (way: GateWay): string => game.content.cases[BOSSES_LATER.cases.gates[way]]!.name,
  line: `The last fight, on Hard, with ${GATE_HEALTH} health. Pick a deck.`,
  /** What it leaves alone, said where he presses. */
  counts: "It counts for nothing, and a saved run stays as it is.",
  /** Under each deck: how its run ended at the queue, the one way it was played in; at another way, what it holds. */
  under: (d: GateDeck, way: GateWay): string => (way === "queue" ? `Won here with ${d.left} health left` : `${d.cards.length} cards, ${d.trophies.length} trophies`),
} as const;

/** The card's box on the desk: three decks beside each other, him in the rest of the hall. */
export const GATE_CARD_W = 900;
const FACE = { w: 116, h: 178 } as const;

/** A card of a deck by its key, one tier up where the deck holds it so, with no words: they are the pages' after this one. */
function faceBy(key: string): CardFace | null {
  const id = `beast_${key.replace(/\+$/, "")}`;
  const face = (key.endsWith("+") ? upgradesOf(id, false)[0] : undefined) ?? cardFace(id);
  return face === null ? null : { ...face, text: "", cost: null };
}

/** How a card of the three lies, by its place: fanned, and further apart while the deck is pointed at. */
const lies = (i: number, held: boolean): CSSProperties => ({
  position: "absolute",
  left: "50%",
  bottom: 0,
  marginLeft: -FACE.w / 2,
  transformOrigin: "50% 130%",
  transform: `rotate(${(i - 1) * (held ? 15 : 10)}deg) translateY(${held ? -10 : 0}px)`,
  transition: "transform 160ms ease-out",
  zIndex: i === 1 ? 1 : 0,
});

function SmallPicture(props: { readonly card: string | null }) {
  const art = useCardPicture(props.card);
  return <span style={{ flex: "none", width: 64, height: 64 }}>{art !== null && <Art artKey={art} w={64} h={64} fit="cover" style={{ borderRadius: 4, objectPosition: liesIn(art, 64, 64) }} />}</span>;
}

function DeckTile(props: { readonly deck: GateDeck; readonly way: GateWay; readonly phone: boolean; readonly send: Send<Shape> }) {
  const { deck, phone } = props;
  const [held, setHeld] = useState(false);
  const faces = deck.shows.map(faceBy).filter((f) => f !== null);
  return (
    <TipButton
      words={{ title: deck.name, line: `Stand before the Front Gate with it: ${deck.cards.length} cards and ${deck.trophies.length} trophies.` }}
      data-control={gateStart(deck, props.way)}
      data-move-on="new-run"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onClick={() => props.send({ kind: "start", name: gateStart(deck, props.way) })}
      style={{ flex: "1 1 0", minWidth: 0, minHeight: TAP, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", gap: phone ? 4 : 12, padding: phone ? "8px 6px" : "16px 10px 12px", textTransform: "none", overflow: "hidden" }}
    >
      <span className="display" style={{ fontSize: phone ? 15 : "var(--fs-lg)", lineHeight: 1.1, whiteSpace: "nowrap" }}>
        {deck.name}
      </span>
      {phone ? (
        <span aria-hidden="true" style={{ display: "flex", gap: 3 }}>
          {faces.map((f) => (
            <SmallPicture key={f.title} card={f.id ?? null} />
          ))}
        </span>
      ) : (
        <span aria-hidden="true" style={{ position: "relative", display: "block", width: "100%", height: FACE.h + 22 }}>
          {faces.map((f, i) => (
            <span key={f.title} style={lies(i, held)}>
              <Card face={f} w={FACE.w} h={FACE.h} zone="gate" />
            </span>
          ))}
        </span>
      )}
      <span style={{ fontSize: phone ? 12 : "var(--fs-md)", lineHeight: 1.2, whiteSpace: "nowrap" }}>{GATE_WORDS.under(deck, props.way)}</span>
    </TipButton>
  );
}

export function GateCard(props: { readonly way: GateWay; readonly paper: CSSProperties; /** The title page's letters, which its heading is in too. */ readonly name: CSSProperties; readonly phone: boolean; readonly send: Send<Shape>; readonly onTitle: () => void }) {
  const { phone } = props;
  const small = phone ? 13 : "var(--fs-md)";
  return (
    <div data-region="gate-decks" className="col" style={{ ...props.paper, ...(phone ? { left: 12, right: 12, width: "auto" } : { width: GATE_CARD_W, gap: 14 }) }}>
      <h1 className="display" style={{ ...props.name, whiteSpace: "nowrap" }}>
        {GATE_WORDS.title(props.way)}
      </h1>
      <p style={{ margin: 0, fontSize: phone ? 14 : "var(--fs-lg)", lineHeight: 1.25 }}>{GATE_WORDS.line}</p>
      <div style={{ display: "flex", gap: phone ? 8 : 14, alignItems: "stretch" }}>
        {GATE_DECKS.map((d) => (
          <DeckTile key={d.id} deck={d} way={props.way} phone={phone} send={props.send} />
        ))}
      </div>
      <div className="row" style={{ gap: 14, alignItems: "center", justifyContent: "space-between", flexWrap: "nowrap" }}>
        <span style={{ fontSize: small, lineHeight: 1.3 }}>{GATE_WORDS.counts}</span>
        <TipButton words={{ title: "Title", line: "" }} data-control="back" onClick={props.onTitle} style={{ flex: "none", minHeight: phone ? TAP : 0 }}>
          TITLE
        </TipButton>
      </div>
    </div>
  );
}
