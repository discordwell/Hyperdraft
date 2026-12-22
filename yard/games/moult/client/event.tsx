// A stop where something happens and nobody fights: what is there, then each choice as a tile with what it takes and what
// it gives, and the way out, which is free. What the page draws is `EventAt` (mechanics/road.ts), worked out by the
// engine for the run as it stands (engine.tsx `observe`), so a tile says what the choice will do.

import type { ReactNode } from "react";
import { cardId, favorId, relicText } from "../../../packages/core/src/index.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { game } from "../content/index.ts";
import { PEOPLE } from "../content/people.ts";
import type { ChoiceAt, EventAt, Told } from "../mechanics/road.ts";
import type { Model, Tried } from "./engine.tsx";
import { cardFace, upgradesOf } from "./pack.tsx";

/** The event the page stands at, or null on any other page. */
export const eventOf = (m: Pick<Model, "obs" | "shown">): EventAt | null => ((m.shown ?? m.obs) as Tried | null)?.event ?? null;

type Size = { readonly tile: number; readonly card: { readonly w: number; readonly h: number }; readonly picture: number };
const DESK: Size = { tile: 400, card: { w: 130, h: 181 }, picture: 84 };
const PHONE: Size = { tile: 330, card: { w: 76, h: 106 }, picture: 48 };

/** The glyph a thing of a trade goes by: its own word's where the game draws one. */
const GLYPH: Readonly<Record<Told["glyph"], string>> = {
  health: "health", most: "health", gold: "gold", shell: "guard", holds: "guard", limb: "limb", might: "grit", cast: "cast",
  cracked: "exposed", leaking: "bleeding", upgrade: "upgrade", remove: "goes", card: "deck", relic: "relic", jar: "relic",
};

/** One thing of a trade: a card by its face, a relic or a jar with what it does, anything else by its glyph; and in words. */
function Thing(props: { readonly of: Told; readonly size: Size }) {
  const { of, size } = props;
  const words = <span data-words="rules" style={{ fontSize: "var(--fs-md)", lineHeight: 1.3, textAlign: "left" }}>{of.text}</span>;
  if (of.card !== undefined) {
    const plain = cardFace(of.card.id);
    const face = plain !== null && of.card.tier > 0 ? (upgradesOf(plain)?.[0] ?? plain) : plain;
    return (
      <span className="row" style={{ gap: 12, alignItems: "center", flexWrap: "nowrap" }}>
        {face !== null && <Card face={face} w={size.card.w} h={size.card.h} zone="event" tips kindWord={false} />}
        {words}
      </span>
    );
  }
  const relic = of.relic === undefined ? undefined : game.content.relics[of.relic];
  const jar = of.jar === undefined ? undefined : game.content.favors?.[favorId(of.jar)];
  if (relic !== undefined || jar !== undefined) {
    const does = relic !== undefined ? relicText({ game, combat: null }, relic) : cardFace(cardId(`jar_${of.jar}`))?.text;
    return (
      <span className="row" style={{ gap: 12, alignItems: "center", flexWrap: "nowrap", textAlign: "left" }}>
        {relic !== undefined && <span aria-hidden="true" style={{ width: size.picture, height: size.picture, flex: "none" }}><Art artKey={`relic/${relic.id}`} w={size.picture} h={size.picture} fit="contain" /></span>}
        <span className="col" style={{ gap: 4, alignItems: "flex-start" }}>
          <span className="display">{relic?.name ?? jar?.name}</span>
          <span data-words="rules" style={{ fontSize: "var(--fs-md)", lineHeight: 1.3 }}>{does}</span>
        </span>
      </span>
    );
  }
  return <span className="row" style={{ gap: 10, alignItems: "center", flexWrap: "nowrap" }}><Glyph name={GLYPH[of.glyph]} size={26} />{words}</span>;
}

/** One side of a trade, under its word; nothing at all where there is nothing on it. */
function Side(props: { readonly word: string; readonly of: readonly Told[]; readonly size: Size }) {
  if (props.of.length === 0) return null;
  return (
    <span className="col" style={{ alignItems: "stretch", gap: 8, minWidth: 0 }}>
      <span style={{ opacity: 0.7, textAlign: "left", fontSize: "var(--fs-md)" }}>{props.word}</span>
      {props.of.map((x) => <Thing key={x.text} of={x} size={props.size} />)}
    </span>
  );
}

function Choice(props: { readonly choice: ChoiceAt; readonly size: Size }) {
  const { choice, size } = props;
  return (
    <ActionButton actionKey={choice.key} reason={choice.not ?? undefined} style={{ width: size.tile, display: "flex", flexDirection: "column", alignItems: "stretch", gap: 14, padding: 16, minHeight: 0, textTransform: "none", whiteSpace: "normal", ...(choice.key === null ? { opacity: 0.45 } : {}) }}>
      <span className="display" style={{ fontSize: "var(--fs-lg)" }}>{choice.label}</span>
      <Side word="Costs" of={choice.pays} size={size} />
      <Side word="Gets you" of={choice.gets} size={size} />
    </ActionButton>
  );
}

/** The event's page under the bar. `heading` is the pages' own, so its name stands as theirs do. */
export function EventPage(props: { readonly at: EventAt; readonly phone: boolean; readonly heading: (name: string, says: ReactNode) => ReactNode }) {
  const { name, says, who, choices, leave } = props.at;
  const size = props.phone ? PHONE : DESK;
  const person = who === null ? null : PEOPLE[who];
  return (
    <>
      {props.heading(name, (
        <span className="col" style={{ gap: 6, alignItems: "center" }}>
          {person !== null && <span>{person.name}. {person.trade}.</span>}
          <span data-words="story" style={{ display: "block", maxWidth: 760, lineHeight: 1.45 }}>{says}</span>
        </span>
      ))}
      <div data-region="choices" className="row" style={{ gap: 18, justifyContent: "center", alignItems: "stretch" }}>
        {choices.map((c) => <Choice key={c.label} choice={c} size={size} />)}
      </div>
      <ActionButton actionKey={leave.key} moveOn="leave">{leave.label}</ActionButton>
    </>
  );
}
