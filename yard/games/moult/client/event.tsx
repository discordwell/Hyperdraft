// A stop where something happens and nobody fights: what is there, then each choice as a plate with what it takes over the
// rule and what it gives under it, and the way out, which is free. What the page draws is `EventAt` (mechanics/road.ts),
// worked out by the engine for the run as it stands (engine.tsx `observe`), so a plate says what the choice will do.

import type { ReactNode } from "react";
import { cardId, favorId, relicText } from "../../../packages/core/src/index.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { game } from "../content/index.ts";
import { PEOPLE } from "../content/people.ts";
import type { ChoiceAt, EventAt, Told } from "../mechanics/road.ts";
import type { Model, Tried } from "./engine.tsx";
import { cardFace, upgradesOf } from "./pack.tsx";
import { Face } from "./pages/face.tsx";
import { useTipOn } from "./pages/meaning.tsx";
import type { Props } from "./pages/page.tsx";
import { PLATES } from "./pages/pictures.ts";
import { Heading, Page, Way, onPhone, unitOf } from "./pages/page.tsx";

/** The event the page stands at, or null on any other page. */
export const eventOf = (m: Pick<Model, "obs" | "shown">): EventAt | null => ((m.shown ?? m.obs) as Tried | null)?.event ?? null;

/** The glyph a thing of a trade goes by: its own word's where the game draws one. */
const GLYPH: Readonly<Record<Told["glyph"], string>> = {
  health: "health", most: "health", gold: "gold", shell: "guard", holds: "guard", limb: "limb", might: "grit", cast: "cast",
  cracked: "exposed", leaking: "bleeding", upgrade: "upgrade", remove: "goes", card: "deck", relic: "relic", jar: "relic",
};

/** What a thing of a trade does, in the rules' words: a relic's or a jar's own, else the line of the trade. */
function saysOf(of: Told): string {
  const relic = of.relic === undefined ? undefined : game.content.relics[of.relic];
  if (relic !== undefined) return relicText({ game, combat: null }, relic);
  if (of.jar !== undefined) return cardFace(cardId(`jar_${of.jar}`))?.text ?? "";
  return of.card !== undefined ? (cardFace(of.card.id)?.text ?? "") : of.text;
}

/** One thing of a trade: a card by its face, a relic or a jar with what it does, anything else by its glyph; and in words. */
function Thing(props: { readonly of: Told; readonly scale: number }): ReactNode {
  const { of } = props;
  if (of.card !== undefined) {
    const plain = cardFace(of.card.id);
    const face = plain !== null && of.card.tier > 0 ? (upgradesOf(plain)?.[0] ?? plain) : plain;
    return <span className="m-term" data-of="card">{face !== null && <Face face={face} scale={props.scale} zone="event" />}<span>{of.text}</span></span>;
  }
  const relic = of.relic === undefined ? undefined : game.content.relics[of.relic];
  const jar = of.jar === undefined ? undefined : game.content.favors?.[favorId(of.jar)];
  if (relic !== undefined || jar !== undefined) {
    return (
      <span className="m-term" data-of="thing">
        <Art artKey={relic !== undefined ? `relic/${relic.id}` : `jar/${of.jar}`} w={96} h={96} fit="contain" />
        <span><b>{relic?.name ?? jar?.name}</b><span data-words="rules"><Words text={saysOf(of)} way="mark" /></span></span>
      </span>
    );
  }
  return <span className="m-term"><Glyph name={GLYPH[of.glyph]} size={30} /><span data-words="rules"><Words text={of.text} way="mark" /></span></span>;
}

function Choice(props: { readonly choice: ChoiceAt; readonly scale: number }) {
  const { choice, scale } = props;
  const side = (what: "pays" | "gets"): ReactNode => choice[what].length > 0 && <span className="m-terms" data-side={what}>{choice[what].map((x) => <Thing key={x.text} of={x} scale={scale} />)}</span>;
  const tip = useTipOn({ title: choice.label, line: "" }, [...choice.pays, ...choice.gets].map(saysOf).join(" "));
  return (
    <ActionButton actionKey={choice.key} tip={tip} reason={choice.not ?? undefined} className="m-choice" attrs={choice.key === null ? { "data-shut": "" } : {}}>
      <b>{choice.label}</b>
      {side("pays")}
      {side("gets")}
      {choice.key === null && choice.not !== null && <span className="m-not">{choice.not}</span>}
    </ActionButton>
  );
}

export function Event(props: Props) {
  const at = eventOf(props.model);
  if (at === null) return null;
  const person = at.who === null ? null : PEOPLE[at.who];
  // The painter puts what the place is about in its picture; where there is only a person, they stand there.
  const there = PLATES[`event/${at.id}`] === undefined && at.who !== null ? PLATES[`person/${at.who}`] : undefined;
  const scale = onPhone(props.box) ? 0.5 : 0.6 * unitOf(props.box);
  return (
    <Page {...props} region="event" picture={`event/${at.id}`} className="m-event">
      {there !== undefined && <span className="m-person" aria-hidden="true"><img className="m-shade" src={there} alt="" draggable={false} /><img src={there} alt="" draggable={false} /></span>}
      <Heading line={<>{person !== null && <b>{person.name}.{at.name.toLowerCase() === person.trade.toLowerCase() ? "" : ` ${person.trade}.`}</b>}<span data-words="story">{at.says}</span></>}>{at.name}</Heading>
      <div data-region="choices">
        {at.choices.map((c) => <Choice key={c.label} choice={c} scale={scale} />)}
      </div>
      <div className="m-foot"><Way k={at.leave.key as unknown as ActionKey} on="leave">{at.leave.label}</Way></div>
    </Page>
  );
}
