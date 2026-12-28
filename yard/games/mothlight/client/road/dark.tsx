// What stands in the dark water, and the wrecks: a picture of the place, two lines, and the answers, each saying all it
// does. An answer that burns a card asks which, over the same picture, and can be taken back until it is chosen.

import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import type { CardView } from "../../../../packages/core/src/index.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { Card, RulesText } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Pile, pilesOf } from "../pages/deck.tsx";
import { Place as Large, byPlace, placeFit, usePointed } from "../pages/beside.tsx";
import type { Pointed } from "../pages/beside.tsx";
import { LIST_LEAST } from "../pages/face.ts";
import { fitCards } from "../pages/offers.tsx";
import { faceOf } from "../table.tsx";
import { HIGH, Place, Quiet, pictureOf, RelicPicture, useLightOut, wideOf } from "./place.tsx";
import { Plank, Posts } from "../plank.tsx";
import { night, roadStyle, shadowText } from "./skin/look.ts";
import type { Stands } from "./stands.ts";
import { useStands } from "./stands.ts";
import type { AnswerView, ChoiceView, LineView } from "./view.ts";
import { Token } from "../token.tsx";
import { grows } from "../skin/grows.ts";
import { asText } from "../../../../packages/shell/src/theme/text.ts";

export const answerKey = (answer: string, card?: number): string => `mech:wick:${answer}${card === undefined ? "" : `:${card}`}`;
/** What an answer is called: one thing to carry away is named by what it is. */
export const nameOfAnswer = (answer: AnswerView): string => { const found = answer.lines.length === 1 ? answer.lines[0]!.relic : undefined; return found === undefined ? answer.says : `Take ${found.name}`; };

/** What a page of the dark water stands on: dark from where its boards begin, `clear` as far as that and `half` dark there, in % of its width; `a` and `b`: how dark, there and at its edge. */
export function useDark(choice: string, act: number, [clear, half, a, b]: readonly [clear: number, half: number, a: number, b: number]): Stands {
  const shade = (a: number, b: number): string => `linear-gradient(90deg, transparent ${clear}%, ${night(a)} ${half}%, ${night(b)})`, stands = useStands(`dark:${choice}`, () => pictureOf(choice, act), { painted: shade(a, b), open: shade(a - 0.08, b - 0.06) });
  useLightOut(choice, act, stands.picture !== undefined);
  return stands;
}

export function Dark(props: { readonly box: DesignBox; readonly act: number; readonly choice: ChoiceView; readonly deck: readonly CardView[]; /** The answer just given: the rest of the page makes way for what it does. */ readonly given: string | null }) {
  const { choice, given } = props;
  const [asking, setAsking] = useState<string | null>(null);
  const asked = choice.answers.find(a => a.id === asking) ?? null;
  const left = wideOf(props.box) - 690, ground = useDark(choice.id, props.act, [42, 64, 0.5, 0.72]);
  return (
    <Place box={props.box} region="dark" {...ground}>
      <style>{grows(roadStyle)}</style>
      {asked !== null && given !== null && <div className="road-lifts" />}
      {asked !== null && given === null ? <Burn choice={asked} cards={props.deck.filter(c => asked.burns!.some(uid => uid === c.uid))} wide={wideOf(props.box)} back={() => setAsking(null)} /> : (
        <div className="road-answers" data-given={given ?? undefined} style={{ position: "absolute", left, top: 0, bottom: 0, width: 620, display: "flex", flexDirection: "column", justifyContent: "center", gap: GAP }}>
          <h2 className="display" data-thing={`v:${choice.id}`} style={{ margin: 0, width: "fit-content", fontSize: asText(50), lineHeight: 1.05, textShadow: shadowText }}>{choice.name}</h2>
          <p style={{ margin: "0 0 12px", fontSize: asText(23), lineHeight: 1.4, color: "var(--pale)", textShadow: shadowText }}>{choice.line}</p>
          <div className="road-rack" style={{ position: "relative", height: 0, marginBottom: -GAP }}><Posts w={620} h={HIGH} style={{ left: 0, top: -16 }} /></div>
          {choice.answers.map((a, n) => <AnswerRow key={a.id} n={n} answer={a} given={a.id === given} ask={() => setAsking(a.id)} />)}
          <ActionButton actionKey={answerKey("on")} className="road-quiet" control="answer-on" moveOn="on" style={{ alignSelf: "flex-end" }}>Sail on</ActionButton>
        </div>
      )}
    </Place>
  );
}

/** Between one board and the next. */
const GAP = 20;

function AnswerRow({ n, answer, given, ask }: { readonly n: number; readonly answer: AnswerView; readonly given: boolean; readonly ask: () => void }) {
  const card = answer.lines.find(l => l.card !== undefined)?.card;
  const relic = answer.lines.find(l => l.relic !== undefined)?.relic;
  const found = answer.lines.length === 1 ? relic : undefined;
  const says = nameOfAnswer(answer);
  /** What cannot be had is seen by its wood; what it would give is faint, and its words are not. */
  const faint = answer.not === null ? 1 : 0.5;
  const body = <span style={{ display: "grid", gridTemplateColumns: card !== undefined ? "1fr 168px" : relic !== undefined ? "1fr 92px" : "1fr", gap: 16, alignItems: "center" }}>
    <span style={{ display: "grid", gap: 6 }}>
      <strong className="display" style={{ fontSize: asText(25), lineHeight: 1.1, fontWeight: 600 }}>{says}</strong>
      {found !== undefined ? <span style={{ fontSize: asText(19), lineHeight: 1.32 }}><RulesText text={found.text} size={16} tips /></span> : <span className="tokens" style={{ marginTop: 4 }}>{answer.lines.map(l => <Line key={l.text} line={l} size={24} />)}</span>}
    </span>
    {relic !== undefined && <span style={{ opacity: faint }}><RelicPicture relic={relic.relic} size={92} /></span>}
    {card !== undefined && <span style={{ margin: "-4px 0", opacity: faint }}><Card face={faceOf(card, 0)} w={168} h={235} zone="shown" textLeast={LIST_LEAST} tips /></span>}
  </span>;
  const board = <Plank n={n} off={answer.not !== null} />;
  if (answer.burns !== null && answer.not === null) return <button type="button" className="road-answer planked" data-control={`ask-${answer.id}`} data-given={given ? "" : undefined} onClick={ask}>{board}{body}</button>;
  return <ActionButton actionKey={answer.not === null ? answerKey(answer.id) : null} className="road-answer planked" control={`answer-${answer.id}`} short={answer.not} tip={null} label={`${says}: ${answer.lines.map((l) => l.text).join(". ")}.`} moveOn="answer" attrs={given ? { "data-given": "" } : undefined}>{board}{body}</ActionButton>;
}

/** What it is that an answer gives or takes, over its words. */
const NAMES: Readonly<Record<LineView["icon"], string>> = { gold: "Buttons", health: "Health", most: "Max health", lantern: "Your lantern", dark: "Your lantern", card: "A card", relic: "A relic", soot: "Soot", burn: "Remove a card", better: "Upgrade", sail: "Sail on", later: "Later", bleeding: "Bleeding", flame: "Flame", wings: "Next fight" };
/** One thing an answer does, on its plate. */
export function Line({ line, size }: { readonly line: LineView; readonly size: number }) {
  const more = line.icon === "soot" ? " A card you can neither play nor remove." : line.relic === undefined ? "" : ` ${line.relic.text}`;
  return <Token said={{ title: NAMES[line.icon], line: `${line.text}.${more}`, sums: line.sums }} size={size} cost={line.cost} />;
}

/** Every card an answer may burn, large enough to read. */
function Burn(props: { readonly choice: AnswerView; readonly cards: readonly CardView[]; readonly wide: number; readonly back: () => void }) {
  return <PickCard title={`${props.choice.says}: which card?`} cards={props.cards} wide={props.wide} keyFor={uid => answerKey(props.choice.id, uid)} back={props.back} />;
}

/** Copies of a card stand in one pile, their words whole, and the one pointed at stands large at the left. */
export function PickCard(props: { readonly title: ReactNode; /** The fire on the page under this one, in its px: it burns on beside the cards. */ readonly fire?: { readonly x: number; readonly y: number }; readonly cards: readonly CardView[]; readonly wide: number; readonly keyFor: (uid: number) => string; readonly back: () => void }) {
  const { fire } = props, beside = fire === undefined ? 0 : props.wide - fire.x + 140;
  const piles = pilesOf(props.cards), pointed = usePointed(piles[0]?.card.uid ?? null), place = placeFit({ w: props.wide * 0.17, h: ROOM_H }, false);
  const shown = piles.find(({ card }) => card.uid === pointed.uid)?.card ?? piles[0]?.card;
  const { face, size, gap, cols } = fitCards(piles.length, { w: props.wide - 180 - beside - place.w - ASIDE, h: ROOM_H }, 1, false);
  const w = Math.round(face.w * Math.min(1.12, size)), h = Math.round((w * face.h) / face.w);
  return (
    <div style={{ position: "absolute", inset: 0, background: fire === undefined ? night(0.9) : `radial-gradient(circle at ${fire.x}px ${fire.y}px, transparent 90px, ${night(0.9)} 330px)`, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, padding: `${TITLE}px ${60 + beside}px 34px 60px`, animation: "road-in .2s both" }}>
      <h2 className="display" style={{ margin: 0, fontSize: asText(38), lineHeight: "46px" }}>{props.title}</h2>
      <div style={{ flex: 1, minHeight: 0, display: "flex", alignItems: "center", gap: ASIDE }}>
      {shown !== undefined && <Large of={{ now: faceOf(shown) }} fit={place} box={pointed.box} />}
      <div data-zone="burn" className="pick-list" style={{ maxHeight: "100%", boxSizing: "border-box", overflowY: "auto", display: "flex", flexWrap: "wrap", gap, justifyContent: "center", alignContent: "safe center", width: cols * (w + gap) - gap + 42, padding: "16px 20px 30px" }}>
        {piles.map(({ card, uids }) => (
          <Pile key={card.uid} of={uids.length}>
            <Picked card={card} w={w} h={h} k={props.keyFor(card.uid)} at={pointed} />
          </Pile>
        ))}
      </div>
      </div>
      <Quiet name="Back" control="back" onClick={props.back} />
    </div>
  );
}
function Picked({ card, w, h, k, at }: { readonly card: CardView; readonly w: number; readonly h: number; readonly k: string; readonly at: Pointed }) {
  const store = useStore(), face = faceOf(card), tip = useTip({ title: store.nameOf(k) ?? face.title, line: face.text, held: "" }, byPlace(at));
  return (
    <div {...at.on(card.uid)}>
      <ActionButton actionKey={k} className="road-pick" tip={tip} style={{ position: "relative", display: "block" }} moveOn="answer">
        <span className="road-thing" style={{ display: "block" }}><Card face={face} w={w} h={h} zone="burn" textLeast={LIST_LEAST} /></span>
      </ActionButton>
    </div>
  );
}
/** Between the card that stands large and the list. */
const ASIDE = 44;
/** Where the page's line stands: under the relics on their line, which hang to 66. */
const TITLE = 74;
/** What is left for the cards between the page's line and its way back. */
const ROOM_H = 898 - TITLE - 46 - 18 - 18 - 52 - 34 - 32;
