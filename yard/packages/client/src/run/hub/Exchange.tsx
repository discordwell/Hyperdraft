// The telephone on Augie's desk (core BoardView `informant`; content `Informant`): lifted, it is Opal Finch at her
// switchboard. A jack for each kind of card she can find, by the word the cards print. A press puts the line to a jack,
// and one more makes the call: its price is paid and three cards that say the word are laid out (run/Reward.tsx). Nothing
// is paid before that, and she can be hung up on.

import { useLayoutEffect, useRef, useState } from "react";
import type { InformantView } from "@yard/core";
import type { Frame, Rect } from "../../shared/layout/screens.ts";
import { useStore } from "../../shared/app/context.tsx";
import type { SymbolName } from "../../shared/theme/symbols.ts";
import { ActionButton } from "../../shared/ui/Button.tsx";
import { Art } from "../../shared/ui/Art.tsx";
import { HisThings } from "../../shared/ui/His.tsx";
import { Sym } from "../../shared/ui/Sym.tsx";
import { useTip } from "../../shared/ui/Tip.tsx";
import { undoPlace } from "../../shared/ui/Undo.tsx";
import { hasPage, pageOfCall } from "../../shared/wiki/pages.ts";
import { GAME_TERMS, useTerms } from "../../shared/wiki/terms.ts";

/** Each word's sign, the one it has on the cards and in a fight. */
const SIGNS: Readonly<Record<string, SymbolName>> = { bleeding: "bleeding", drink: "pour", paired: "link", grit: "grit", scry: "eye", exposed: "exposed", shaken: "shaken", exhaust: "exhaust", block: "shield" };
export const signOf = (word: string): SymbolName => SIGNS[word] ?? "deck";

/** What is picked up (`Snapshot.pickedUp`) while the telephone is off its hook: this, or the key that asks for the word the line is put to, or the word where it cannot be paid for. */
export const OFF_HOOK = "ask";
type Word = InformantView["words"][number];
const onLine = (w: Word): string => w.key ?? `${OFF_HOOK}:${w.id}`;
export const isOffHook = (on: InformantView, pickedUp: string | null): boolean => pickedUp === OFF_HOOK || on.words.some((w) => onLine(w) === pickedUp);

/** Three cards with the word's sign, one of them drawn: what a call brings. */
export function ThreeCards(props: { readonly sign: SymbolName | null }) {
  return (
    <span className="three-cards" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span key={i}>{props.sign !== null && <Sym name={props.sign} size={16} />}</span>
      ))}
    </span>
  );
}

/** The telephone while nobody rings: the way to her. */
export function Telephone(props: { readonly on: InformantView; readonly at: Rect; readonly onOpen: () => void }) {
  const { x, y, w, h } = props.at;
  const tip = useTip({ page: pageOfCall(props.on.name), title: `Ask ${props.on.name}`, line: `She finds you ${props.on.lays} cards of a kind you name, and you pick one.`, only: null });
  return (
    <button type="button" {...tip} className="hot" data-thing="telephone" data-page={pageOfCall(props.on.name) ?? undefined} data-control="telephone" aria-label={`Ask ${props.on.name}, on the telephone`} style={{ left: x, top: y, width: w, height: h }} onClick={props.onOpen}>
      <span className="hot-label">ASK OPAL</span>
    </button>
  );
}

/** The paper tag on its foot: three cards, and what a call costs. */
export function CallTag(props: { readonly on: InformantView; readonly gold: number; readonly at: Rect; readonly onOpen: () => void }) {
  const short = props.on.price - props.gold;
  const tip = useTip({ page: pageOfCall(props.on.name), title: `Ask ${props.on.name}`, line: `$${props.on.price}: she finds you ${props.on.lays} cards of a kind you name, and you pick one.${short > 0 ? ` You need $${short} more.` : ""}` });
  return (
    <button type="button" {...tip} className="door-tag call-tag on-paper" data-control="call-tag" data-page={pageOfCall(props.on.name) ?? undefined} data-short={short > 0 ? "true" : undefined} aria-label={`Ask ${props.on.name} for a kind of card, for $${props.on.price}`} style={{ left: props.at.x + props.at.w / 2, top: props.at.y + props.at.h }} onClick={props.onOpen}>
      <ThreeCards sign={null} />
      <span className="door-tag-price">
        <Sym name="coin" size={24} />
        {props.on.price}
      </span>
    </button>
  );
}

function Jack(props: { readonly word: Word; readonly on: boolean; readonly onPick: () => void }) {
  const { id, word, cards } = props.word;
  useTerms();
  const short = GAME_TERMS.terms.find((t) => t.id === id)?.short ?? "";
  const tip = useTip({ page: hasPage(`t:${id}`) ? `t:${id}` : null, title: word, line: `${short} ${cards} cards say it.`.trim() });
  return (
    <button type="button" {...tip} className="jack" data-word={id} data-page={hasPage(`t:${id}`) ? `t:${id}` : undefined} data-pick-up={props.word.key ?? undefined} data-on={props.on ? "true" : undefined} aria-pressed={props.on} aria-label={`Ask for ${word}`} onClick={props.onPick}>
      <span className="jack-hole" aria-hidden="true" />
      <Sym name={signOf(id)} size={34} />
      <b>{word}</b>
    </button>
  );
}

/** The cord from the cables over the board to the jack the line is put to, in the page's own px. */
function Cord(props: { readonly word: string }) {
  const [d, setD] = useState<string | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const hole = document.querySelector<HTMLElement>(`.jack[data-word="${props.word}"] .jack-hole`);
    const page = svg.current?.parentElement;
    if (hole === null || page == null) return setD(null);
    const [a, b] = [page.getBoundingClientRect(), hole.getBoundingClientRect()];
    const k = a.width / page.offsetWidth || 1;
    const [x, y] = [(b.left + b.width / 2 - a.left) / k, (b.top + b.height / 2 - a.top) / k];
    const from = page.offsetWidth * 0.46;
    setD(`M${from} -10 C${from} ${y * 0.55} ${x - 60} ${y * 0.35} ${x} ${y}`);
  }, [props.word]);
  return (
    <svg ref={svg} className="cord" aria-hidden="true">
      {d !== null && <path key={props.word} d={d} pathLength={1} />}
    </svg>
  );
}

export function Exchange(props: { readonly on: InformantView; readonly picked: string; readonly gold: number; readonly act: number; readonly frame: Frame }) {
  const store = useStore();
  const { on, gold } = props;
  const word = on.words.find((w) => onLine(w) === props.picked) ?? null;
  const short = on.price - gold;
  const undo = undoPlace(props.frame);
  return (
    <div data-region="exchange" role="dialog" aria-modal="true" aria-label={`${on.name}, on the telephone`} className="exchange" style={{ ["--undo-from" as string]: `${props.frame.size.w - undo.x + 12}px` }}>
      <div className="exchange-room" aria-hidden="true">
        <Art assetKey={on.at} act={props.act} fit="cover" />
      </div>
      {word !== null && <Cord word={word.id} />}
      <HisThings />
      <div className="exchange-who" aria-hidden="true">
        <Art assetKey={on.by} act={props.act} fit="contain" />
      </div>
      {on.says !== undefined && (
        <p className="exchange-says" data-words="story">
          {on.says}
        </p>
      )}
      <div className="exchange-board" role="group" aria-label="What to ask for">
        {on.words.map((w) => (
          <Jack key={w.id} word={w} on={w.id === word?.id} onPick={() => store.pickUp(onLine(w))} />
        ))}
      </div>
      <div className="exchange-foot">
        <button type="button" data-control="hang-up" onClick={() => store.pickUp(null)}>
          HANG UP
        </button>
        <ActionButton actionKey={word?.key ?? null} className={`btn-big exchange-ask${word !== null && short <= 0 ? " spot-fill" : ""}`}>
          <ThreeCards sign={word === null ? null : signOf(word.id)} />
          ASK
          <span className="exchange-price" data-short={short > 0 ? "true" : undefined}>
            <Sym name="coin" size={30} />
            {on.price}
          </span>
        </ActionButton>
      </div>
    </div>
  );
}
