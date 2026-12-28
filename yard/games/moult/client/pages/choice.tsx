// A choice at an event: the next sentence of the tale. It is written across the leaf under the others, begun with a painted
// paragraph sign, and beside it stands what it takes and what it gives, each in a column of its own, so that one reads down
// to compare them: a number and its sign, what waits in the fights ahead with the sign it then has on the bar (waiting.tsx).
// A card among them is an entry, struck out where it goes, a relic or a jar the thing itself. All of it is said in words where
// the choice is pointed at (the owner, 2026-12-23: "an icon with numbers is all you need"). One that is shut is there in ink.
// What a choice did (after.tsx) is the same sentence again, in its own words.

import type { ReactNode, RefObject } from "react";
import { cardId, favorId, relicText } from "../../../../packages/core/src/index.ts";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { RulesText } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { game } from "../../content/index.ts";
import type { CameAt, ChoiceAt, Told } from "../../mechanics/road.ts";
import { MANNER } from "../book/manner.ts";
import { glyphs } from "../glyphs.tsx";
import { INK } from "../inks.ts";
import { cardFace, underRelics, upgradesOf, withArt } from "../pack.tsx";
import { Costs, Initial, Named, Slip, useFace } from "./entry.tsx";
import { Marked } from "./marked.tsx";
import { useTipOfCard, useTipOn } from "./meaning.tsx";
import { grown, grownOnPhone } from "./grown.ts";
import { isCut } from "./more.ts";
import { STRUCK } from "./strikes.ts";
import { Lasting, markOf, signed } from "./waiting.tsx";

/** The glyph a thing of a trade goes by: its own word's where the game draws one. */
const GLYPH: Readonly<Record<Told["glyph"], string>> = {
  health: "health", most: "health", gold: "gold", shell: "guard", holds: "guard", limb: "limb", might: "grit", cast: "cast",
  cracked: "exposed", leaking: "bleeding", upgrade: "upgrade", remove: "goes", card: "deck", relic: "relic", jar: "relic",
};

/** What waits in the fights ahead, by the mark it will have on the bar. A finger that taps it asks what it is, as it does there and in a fight, and takes nothing (a player on a phone, 2026-12-27: it hired the squire). */
function Waits({ of, waits: { what, n, lasts } }: { readonly of: Told; readonly waits: NonNullable<Told["waits"]> }): ReactNode {
  const mark = markOf(what, n, lasts), tip = useTipOn({ title: glyphs[mark.glyph]?.title ?? "", line: mark.line }, mark.line, { acts: false, focusable: false, hovers: false });
  return <span className="m-term"><span {...tip} className="m-sign" role="img" aria-label={of.text} data-foes={mark.foes ? "" : undefined} data-most={mark.most === true ? "" : undefined}><b>{mark.n}</b><Glyph name={mark.glyph} size={34} /><Lasting lasts={lasts} /></span></span>;
}

/** Her most health, told by a tap as well: a line over the number is all that tells it from her health (a player on a phone, 2026-12-27). */
function Most({ of }: { readonly of: Told }): ReactNode {
  const tip = useTipOn({ title: "Max health", line: `${of.text}.` }, "", { acts: false, focusable: false, hovers: false });
  return <span className="m-term"><span {...tip} className="m-sign" role="img" aria-label={of.text} data-most=""><b>{signed(of.by!)}</b><Glyph name="health" size={34} /></span></span>;
}

/** Her health, her most and her purse go by a number; what waits in the fights ahead by the mark it will have on the bar. */
function Sign({ of }: { readonly of: Told }): ReactNode {
  if (of.waits !== undefined) return <Waits of={of} waits={of.waits} />;
  if (of.glyph === "most") return <Most of={of} />;
  return <span className="m-term"><span className="m-sign" role="img" aria-label={of.text}><b>{signed(of.by!)}</b><Glyph name={GLYPH[of.glyph]} size={34} /></span></span>;
}

/** What a thing of a trade does, in the rules' words: a relic's or a jar's own, else the line of the trade. */
function saysOf(of: Told): string {
  const relic = of.relic === undefined ? undefined : game.content.relics[of.relic];
  if (relic !== undefined) return relicText({ game, combat: null }, relic);
  if (of.jar !== undefined) return cardFace(cardId(`jar_${of.jar}`))?.text ?? "";
  return of.card !== undefined ? (cardFace(of.card.id)?.text ?? "") : of.text;
}

type Relics = readonly string[];
/** A card as it is with her relics, or made better so many times, its new words marked against what it was. */
function faceAt(relics: Relics, id: string, tier: number, from = tier): CardFace | null {
  const plain = cardFace(id), at = (t: number): CardFace | null => (plain === null ? null : underRelics((t > 0 ? upgradesOf(plain)?.[0] : undefined) ?? plain, relics).face);
  const face = at(tier), was = from === tier ? null : at(from);
  return face === null ? null : withArt(was === null ? face : { ...face, was: { text: was.text, cost: was.cost } });
}

/** A card in a trade, as an entry; one that leaves her deck has its name struck out, as at the dealer's (out.tsx). Held, it answers for itself, within the choice it stands in; a press on it is the choice's. */
function Entered(props: { readonly face: CardFace; readonly leaves?: boolean; readonly mini: boolean }): ReactNode {
  const { face } = props, el = useFace(face), tip = useTipOfCard(face, { acts: true, focusable: false });
  return (
    <span ref={el} {...tip} className="m-entered" data-leaves={props.leaves === true ? "" : undefined} data-kind={face.kind} data-rarity={face.rarity}>
      <Initial cost={face.cost} />
      <span>
        {props.mini && <span className="m-entered-mini"><Art artKey={face.art ?? ""} w={300} h={200} fit="cover" style={{ objectPosition: "50% 6%" }} /></span>}
        <b><span><Named face={face} /></span></b>
        <span data-words="rules"><Costs face={face} /><RulesText text={face.text} size={20} tips={false} was={face.was?.text} /></span>
      </span>
    </span>
  );
}

/** One thing of a trade: its sign and its number, or what it is. `leaves`: a card that goes out of her deck; `did`: it is done, and `gone` if she has it no more. */
export function Thing(props: { readonly of: Told; readonly relics: Relics; readonly phone: boolean; readonly leaves: boolean; readonly did?: boolean; readonly gone?: boolean }): ReactNode {
  const { of, phone, relics } = props, line = props.did === true ? of.done : of.text, gone = props.gone === true ? "" : undefined;
  if (of.cards !== undefined && of.cards.length > 1) {
    const faces = of.cards.flatMap((c) => faceAt(relics, c.id, c.to, c.from) ?? []);
    // Beside each other on a small leaf the one with more to read is the wider.
    return <span className="m-term" data-of="cards" style={{ ["--by" as string]: faces.map((f) => `minmax(104px, ${f.text.length}fr)`).join(" ") }}><span>{faces.map((face, i) => <Entered key={i} face={face} mini={false} />)}</span></span>;
  }
  const up = of.cards?.[0], face = up !== undefined ? faceAt(relics, up.id, up.to, up.from) : of.card === undefined ? null : faceAt(relics, of.card.id, of.card.tier);
  if (face !== null) return <span className="m-term" data-of="card" data-gone={gone}><Entered face={face} leaves={props.leaves} mini={!phone} /></span>;
  const relic = of.relic === undefined ? undefined : game.content.relics[of.relic], jar = of.jar === undefined ? undefined : game.content.favors?.[favorId(of.jar)];
  if (relic !== undefined || jar !== undefined) {
    return (
      <span className="m-term" data-of="thing">
        <span className="m-term-thing"><Art artKey={relic !== undefined ? `relic/${relic.id}` : `jar/${of.jar}`} w={96} h={96} fit="contain" /></span>
        <span><b>{relic?.name ?? jar?.name}</b><span data-words="rules"><Marked text={saysOf(of)} /></span></span>
      </span>
    );
  }
  if (of.by !== undefined || of.waits !== undefined) return <Sign of={of} />;
  return <span className="m-term" data-of="words"><Glyph name={GLYPH[of.glyph]} size={34} /><span data-words="rules"><Marked text={line} /></span></span>;
}

/** The sign a new paragraph begins with: a painted bowl hung from two strokes of the pen. */
export const Paraph = (): ReactNode => (
  <svg className="m-paraph" aria-hidden="true" viewBox="0 0 32 34" strokeLinejoin="round" strokeLinecap="round" stroke={INK.iron}>
    <path d="M17.6 3.2C8 1.6 2.2 6 2 11.8C1.8 18 8 22 17.6 20.8Z" strokeWidth={1.5} />
    <path d="M17.6 3.2V29C17.6 30.6 16.8 31.8 15 32.2M23.4 3.2V28.6C23.4 30.4 22.6 31.6 20.8 32M17.6 3.2C22 3.8 26 3.6 30.4 1.8" strokeWidth={1.9} fill="none" />
  </svg>
);

/** Both sides of a trade; a side with nothing on it is not there. */
const Sides = (props: { readonly children: (x: Told, side: "pays" | "gets") => ReactNode; readonly of: Pick<ChoiceAt, "pays" | "gets"> }): ReactNode =>
  (["pays", "gets"] as const).map((side) => props.of[side].length > 0 && <span key={side} className="m-terms" data-side={side}>{props.of[side].map((x) => props.children(x, side))}</span>);

export function Choice(props: { readonly choice: ChoiceAt; readonly relics: Relics; readonly phone: boolean; /** It is the one she took, while the page is held for it. */ readonly picked: boolean }): ReactNode {
  const { choice } = props, shut = choice.key === null;
  const all = [...choice.pays, ...choice.gets], tip = useTipOn({ title: choice.label, line: all.map((x) => `${x.text}.`).join(" ") }, all.map((x) => `${x.text}. ${saysOf(x)}`).join(" "));
  return (
    <ActionButton actionKey={choice.key} tip={tip} label={[choice.label, ...all.map((x) => x.text)].join(". ")} reason={choice.not ?? undefined} className="m-choice" attrs={{ "data-tip-clear": "others", ...(shut ? { "data-shut": "" } : {}), ...(props.picked ? { "data-picked": "" } : {}) }}>
      <Slip />
      <Paraph />
      <span className="m-choice-says"><b>{choice.label}</b>{shut && choice.not !== null && <span className="m-not">{choice.not}</span>}</span>
      <Sides of={choice}>{(x, side) => <Thing key={x.text} of={x} leaves={isCut(x, side === "pays")} relics={props.relics} phone={props.phone} />}</Sides>
    </ActionButton>
  );
}

/** The choice she made, once it is done. */
export const Chosen = (props: { readonly on: RefObject<HTMLDivElement | null>; readonly came: CameAt; readonly relics: Relics; readonly phone: boolean }): ReactNode => (
  <div ref={props.on} className="m-choice" data-chosen="">
    <Paraph />
    <span className="m-choice-says"><b>{props.came.label}</b></span>
    <Sides of={props.came}>{(x, side) => <Thing key={x.done} of={x} relics={props.relics} phone={props.phone} did leaves={isCut(x, side === "pays")} gone={isCut(x, side === "pays")} />}</Sides>
  </div>
);

const { initial, fillet } = MANNER.book, P = '[data-form="phone"]', u = (n: number): string => `calc(${n} * var(--u))`, read = (n: number): string => `max(14px, ${u(n)})`;
export const CHOICE_CSS = `
${(["attack", "skill", "habit", "junk"] as const).map((k) => `.m-entered[data-kind="${k}"] { --kind: ${initial[k]}; }`).join(" ")}
/* How wide the words of an event are its leaf says (leaves.ts), and where they stand. */
.m-event { padding-left: var(--words-x); } .m-event .m-head { width: var(--words); } .m-event .m-head h1 { margin: var(--low) 0 var(--under); } .m-event .m-head p { max-width: var(--tale); }
.m-event[data-apart] { display: grid; grid-template: auto 1fr / var(--words) var(--apart); column-gap: calc(var(--apart-x) - var(--words-x) - var(--words)); }
.m-event[data-apart] > .m-head { grid-area: 1 / 1 / 3 / 2; } .m-event[data-apart] > :is([data-region="choices"], [data-chosen]) { grid-area: 1 / 2; margin-top: var(--apart-y); --words: var(--apart); } .m-event[data-apart] > .m-foot { grid-area: 2 / 2; justify-self: start; } .m-event[data-apart] h1 { line-height: 1.18; }
.m-event [data-region="choices"] { display: flex; flex-direction: column; align-items: stretch; gap: ${u(30)}; width: var(--words); }
/* Two cards made better are two entries, one over the other: the longest a choice gets. */
.m-event:not([data-form="phone"] *):has([data-of="cards"]) { gap: ${u(18)}; } .m-event:not([data-form="phone"] *):has([data-of="cards"]) [data-region="choices"] { gap: ${u(14)}; }
/* The sentence on its own line, and under it what it takes and, beside that, what it gives. */
.m-choice.m-choice.m-choice { position: relative; display: grid; grid-template-columns: ${u(32)} 1fr 1fr; column-gap: ${u(22)}; row-gap: ${u(8)}; align-items: start; box-sizing: border-box; width: var(--words); min-height: ${u(92)}; margin: 0; padding: ${u(10)} 0; background: none !important; border: none !important; border-image: none !important; color: ${INK.iron}; text-align: left; white-space: normal; opacity: 1; cursor: pointer; }
.m-choice.m-choice.m-choice:is(:disabled, [data-chosen]) { cursor: default; }
.m-choice > :not(.m-slip) { position: relative; }
.m-choice > .m-slip.m-slip { left: ${u(-18)}; right: auto; top: ${u(-6)}; width: calc(100% + ${u(32)}); height: calc(100% + ${u(12)}); opacity: 0; transition: opacity .1s; }
.m-choice:not(:disabled):hover > .m-slip.m-slip, .m-choice:focus-visible > .m-slip.m-slip, .m-choice[data-picked] > .m-slip.m-slip { opacity: 1; }
.m-choice.m-choice:focus-visible { outline: none; box-shadow: none; } .m-choice:focus-visible > .m-slip path { stroke-width: 3; }
/* Pressed, the slip is held by a heavier edge: the shell would sink and darken it. */
.m-choice:is(:active, [data-down]):not(:disabled) { translate: none; filter: none; } .m-choice:is(:active, [data-down], [data-picked]) > .m-slip path { stroke-width: 2.6; }
.m-paraph { width: ${u(32)}; height: ${u(34)}; overflow: visible; } .m-paraph > :first-child { fill: ${initial.skill}; } [data-shut] > .m-paraph > :first-child { fill: none; }
.m-choice-says { grid-column: 2 / -1; display: flex; flex-wrap: wrap; align-items: baseline; gap: ${u(2)} ${u(22)}; } .m-terms[data-side="pays"] { grid-column: 2; }
.m-choice-says > b { font-family: var(--font-display); font-weight: 600; font-size: ${grown(`max(17px, ${u(34)})`)}; line-height: 1.16; text-wrap: balance; text-decoration: underline ${fillet.gold} 2px; text-underline-offset: .2em; }
.m-choice:hover:not(:disabled) .m-choice-says > b { text-decoration-thickness: 3.5px; } :is([data-shut], [data-chosen]) > .m-choice-says > b { text-decoration: none; }
.m-not { font-family: var(--font-body); font-weight: 700; font-size: ${grown(read(21))}; color: ${INK.hornDark}; }
.m-terms { display: flex; flex-direction: column; gap: ${u(12)}; padding-top: ${u(3)}; }
.m-terms[data-side="pays"] { color: ${INK.umber}; } .m-terms[data-side="gets"] { color: ${INK.verdigris}; } .m-choice[data-shut] > .m-terms { color: ${INK.iron}; }
/* What costs nothing gives it where the others say their price: no column stands empty. */
.m-choice-says + .m-terms[data-side="gets"] { grid-column: 2 / -1; } .m-choice-says + .m-terms > .m-term:is([data-of="card"], [data-of="thing"]) { max-width: ${u(560)}; } .m-choice-says + .m-terms > .m-term[data-of="cards"] > span { grid-template-columns: 1fr 1fr; }
.m-term { display: grid; grid-template-columns: ${u(38)} 1fr; align-items: start; column-gap: ${u(12)}; font-family: var(--font-body); font-weight: 700; font-size: ${grown(`max(15px, ${u(24)})`)}; line-height: 1.16; }
.m-term > svg { width: ${u(36)}; height: ${u(36)}; margin-top: ${u(-3)}; }
/* A number and its sign, under them a square for each fight it lasts, as on the bar; what a foe has lies on ink there too. The most she can have, of health or of Shell, is the number under a line, there and here. */
.m-term:has(> .m-sign) { display: block; }
.m-sign { position: relative; display: inline-flex; align-items: center; gap: ${u(8)}; box-sizing: border-box; min-height: ${u(44)}; font-family: var(--font-display); font-weight: 700; font-size: max(20px, ${u(36)}); line-height: 1; } .m-sign > b { font-weight: 700; }
.m-sign > svg { width: ${u(38)}; height: ${u(38)}; } .m-sign[data-most] > b { border-top: 2.5px solid currentcolor; padding-top: ${u(3)}; }
.m-sign:has(> i) { padding-bottom: ${u(12)}; } .m-sign > i { position: absolute; left: ${u(2)}; bottom: 0; display: flex; gap: ${u(5)}; } .m-sign s { width: ${u(13)}; height: ${u(7)}; background: currentcolor; }
.m-sign[data-foes] { background: ${INK.iron}; color: ${INK.flake}; padding: ${u(5)} ${u(12)}; } .m-sign[data-foes]:has(> i) { padding-bottom: ${u(17)}; } .m-sign[data-foes] > i { left: ${u(12)}; bottom: ${u(6)}; }
.m-entered[data-leaves] b > span { margin: 0 -.2em; padding: 0 .2em; background: ${STRUCK} 0 55% / 100% .5em no-repeat; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
[data-shut] .m-term [data-sign="paint"] { display: none; } [data-shut] .m-term [data-sign="ink"] { display: inline; }
:is([data-shut], [data-gone]) :is(.m-term-thing, .m-entered-mini) [data-art] { filter: url(#m-bare); }
.m-term[data-of="card"], .m-term[data-of="cards"] { display: block; }
.m-term[data-of="cards"] > span { display: grid; gap: ${u(12)}; margin-top: ${u(8)}; }
.m-term b, .m-entered b { display: block; font-family: var(--font-display); font-weight: 700; } .m-term [data-words], .m-entered [data-words] { display: block; }
.m-term[data-of="thing"] [data-words], .m-entered [data-words] { font-weight: 500; font-size: ${grown(read(22))}; line-height: 1.16; color: ${INK.iron}; }
.m-term[data-of="thing"] { grid-template-columns: ${u(92)} 1fr; } .m-term-thing > [data-art] { display: block; width: ${u(92)} !important; height: ${u(92)} !important; }
.m-entered { display: grid; grid-template-columns: ${u(38)} minmax(0, 1fr); column-gap: ${u(12)}; align-items: start; box-sizing: border-box; padding: ${u(8)}; margin: ${u(-8)}; font-family: var(--font-body); font-size: ${grown(`max(15px, ${u(24)})`)}; line-height: 1.16; }
.m-entered > .m-initial { width: ${u(38)}; height: ${u(38)}; font-size: ${u(29)}; } .m-entered b { line-height: 1.04; margin-bottom: ${u(3)}; } .m-entered .card-new { background: none; box-shadow: none; color: ${INK.verdigris}; font-weight: 700; } [data-shut] .m-entered .card-new { color: inherit; }
.m-entered-mini { float: right; box-sizing: border-box; border: 1.6px solid ${INK.iron}; width: ${u(108)}; height: ${u(73)}; margin: ${u(1)} 0 0 ${u(12)}; overflow: hidden; }
:is([data-shut], [data-gone]) .m-entered > .m-initial { background: none; color: ${INK.iron}; }
/* Cut out of the leaf, or on its way into the deck, it is a slip of it. */
.m-lifted > .m-entered { background: ${INK.flake}; box-shadow: inset 0 0 0 1.5px ${INK.iron}; color: ${INK.iron}; }
.m-event:not([data-form="phone"] *) > .m-foot { margin-left: ${u(54 - 16)}; }
.m-came :is(.m-terms, .m-foot) { animation: m-comes .2s .1s both; }
[data-took] .m-choice.m-choice.m-choice:not([data-picked]) { opacity: 0; transition: opacity .12s; } [data-took] ~ .m-foot { visibility: hidden; }

${P} .m-event [data-region="choices"] { grid-column: 1 / 3; width: var(--words); gap: 7px; }
${P} .m-choice.m-choice.m-choice { width: var(--words); grid-template-columns: 17px var(--says, 156px) var(--pays, 174px) 1fr; column-gap: 9px; row-gap: 0; min-height: 46px; padding: 4px 0; }
${P} .m-choice > .m-slip.m-slip { left: -8px; top: -2px; width: calc(100% + 13px); height: calc(100% + 4px); }
${P} .m-paraph { width: 17px; height: 18px; margin-top: 1px; }
${P} .m-choice-says { grid-column: auto; flex-flow: column; align-items: stretch; gap: ${u(6)}; } ${P} .m-choice-says > b { font-size: ${grownOnPhone("17px")}; line-height: 1.13; } ${P} .m-terms[data-side="pays"] { grid-column: auto; } ${P} .m-choice-says + .m-terms[data-side="gets"] { grid-column: 3 / -1; }
${P} .m-terms { gap: 5px; padding-top: 1px; }
/* Two cards beside each other, begun where the price ends: one over the other they put the last choice under the foot of the leaf. Where a picture leaves the prices a narrow column, they stay as they are. */
.m-event[data-wide] .m-terms[data-side="pays"]:not(:has([data-of])) + .m-terms:has([data-of="cards"]) { margin-left: calc(62px - var(--pays, 174px)); } .m-event.m-event[data-wide] .m-term[data-of="cards"] > span { grid-template-columns: var(--by); }
${P} .m-term { grid-template-columns: 20px 1fr; column-gap: 7px; font-size: ${grownOnPhone("15.5px")}; line-height: 1.1; } ${P} .m-term > svg { width: 20px; height: 20px; margin-top: -1px; }
${P} .m-sign { min-height: 26px; gap: 5px; font-size: 21px; } ${P} .m-sign > svg { width: 23px; height: 23px; } ${P} .m-sign:has(> i) { padding-bottom: 7px; } ${P} .m-sign > i { left: 1px; gap: 3px; } ${P} .m-sign s { width: 8px; height: 4px; }
${P} .m-sign[data-foes] { padding: 3px 7px; } ${P} .m-sign[data-foes]:has(> i) { padding-bottom: 10px; } ${P} .m-sign[data-foes] > i { left: 7px; bottom: 3px; }
${P} .m-term[data-of="thing"] { grid-template-columns: 36px 1fr; } ${P} .m-term-thing > [data-art] { width: 36px !important; height: 36px !important; }
${P} .m-term[data-of="thing"] [data-words], ${P} .m-entered [data-words] { font-size: ${grownOnPhone("15px")}; line-height: 1.1; }
${P} .m-entered { grid-template-columns: 22px minmax(0, 1fr); column-gap: 6px; padding: 4px; margin: -4px; font-size: 15.5px; line-height: 1.1; } ${P} .m-entered > .m-initial { width: 22px; height: 22px; font-size: 17px; } ${P} .m-choice { padding-right: 4px !important; } ${P} .m-term[data-of="cards"] > span { gap: 5px; margin-top: 3px; }
`;
