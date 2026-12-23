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
import type { Stands } from "./pages/figures.tsx";
import { painted, person } from "./pages/figures.tsx";
import { useTipOn } from "./pages/meaning.tsx";
import type { Props } from "./pages/page.tsx";
import { PLATES } from "./pages/pictures.ts";
import { tradeOf } from "./pages/trade.ts";
import { Beside, actNow, Heading, Page, Way, onPhone, unitOf } from "./pages/page.tsx";

/** The event the page stands at, or null on any other page. */
export const eventOf = (m: Pick<Model, "obs" | "shown">): EventAt | null => ((m.shown ?? m.obs) as Tried | null)?.event ?? null;

/** The glyph a thing of a trade goes by: its own word's where the game draws one. */
export const GLYPH: Readonly<Record<Told["glyph"], string>> = {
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

/** The width a card in a choice is laid at: narrow, so that its words can be read there. */
const LAID = 160;
/** One thing of a trade: a card by its face, a relic or a jar with what it does, anything else by its glyph; and in words. */
export function Thing(props: { readonly of: Told; readonly scale: number; readonly phone: boolean }): ReactNode {
  const { of, phone } = props;
  if (of.cards !== undefined && of.cards.length > 1 && !phone) {
    return <span className="m-term" data-of="cards"><span>{of.cards.map((c, i) => { const plain = cardFace(c.id), face = plain === null ? null : (upgradesOf(plain)?.[0] ?? plain); return face !== null && <Face key={i} face={face} scale={props.scale * 0.88} laid={LAID} zone="event" />; })}</span><span>{of.text}</span></span>;
  }
  // On a phone a card is its name in the words, and its face is what the choice says when it is held.
  if (of.card !== undefined && !phone) {
    const plain = cardFace(of.card.id);
    const face = plain !== null && of.card.tier > 0 ? (upgradesOf(plain)?.[0] ?? plain) : plain;
    return <span className="m-term" data-of="card">{face !== null && <Face face={face} scale={props.scale} laid={LAID} zone="event" />}<span>{of.text}</span></span>;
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

function Choice(props: { readonly choice: ChoiceAt; readonly scale: number; readonly phone: boolean; /** It is the one she took, while the page is held for it. */ readonly picked: boolean }) {
  const { choice, scale } = props;
  const side = (what: "pays" | "gets"): ReactNode => choice[what].length > 0 && <span className="m-terms" data-side={what}>{choice[what].map((x) => <Thing key={x.text} of={x} scale={scale} phone={props.phone} />)}</span>;
  const all = [...choice.pays, ...choice.gets];
  // The faces are small here: what a card says is told in full.
  const cards = all.flatMap((x) => (x.card === undefined ? [] : [`${cardFace(x.card.id)?.title ?? ""}: ${saysOf(x)}`]));
  const tip = useTipOn({ title: choice.label, line: cards.join(" ") }, all.map(saysOf).join(" "));
  return (
    <ActionButton actionKey={choice.key} tip={tip} reason={choice.not ?? undefined} className="m-choice" attrs={{ ...(choice.key === null ? { "data-shut": "" } : {}), ...(props.picked ? { "data-picked": "" } : {}) }}>
      <b>{choice.label}</b>
      {side("pays")}
      {side("gets")}
      {choice.key === null && choice.not !== null && <span className="m-not">{choice.not}</span>}
    </ActionButton>
  );
}

/** Who stands there: whoever she meets, and herself where that is nobody. Loy speaks from the steps in what he took. Nobody where the painter put them in the picture of the place. */
export const figureIn = (at: Pick<EventAt, "id" | "who">): readonly Stands[] => PLATES[`event/${at.id}`] !== undefined ? [] : [...(at.id === "steps" ? person("loy-as-her") : []), ...(at.who === null ? [] : person(at.who)), ...painted("her", "hero/idle")].slice(0, 1);

/** Whoever she meets, by name and trade, the trade left out where the event is called by it. */
export function whoLine(at: Pick<EventAt, "name" | "who">): ReactNode {
  const who = at.who === null ? null : PEOPLE[at.who];
  return who === null ? null : <b>{who.name}.{at.name.toLowerCase() === who.trade.toLowerCase() ? "" : ` ${who.trade}.`}</b>;
}

export function Event(props: Props) {
  const at = eventOf(props.model);
  if (at === null) return null;
  const phone = onPhone(props.box), u = unitOf(props.box), scale = phone ? 0.5 : 0.8 * u, took = tradeOf(props.model)?.label;
  return (
    <Page {...props} region="event" className="m-event">
      <Beside box={props.box} act={actNow(props.model)} picture={`event/${at.id}`} figures={figureIn(at)} from={1196} fromPhone={592} under={50} />
      <Heading line={<>{whoLine(at)}<span data-words="story">{at.says}</span></>}>{at.name}</Heading>
      <div data-region="choices" data-took={took === undefined ? undefined : ""}>
        {at.choices.map((c) => <Choice key={c.label} choice={c} scale={scale} phone={phone} picked={c.label === took} />)}
      </div>
      <div className="m-foot"><Way k={at.leave.key as unknown as ActionKey} on="leave">{at.leave.label}</Way></div>
    </Page>
  );
}
