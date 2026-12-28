// <Words>: any sentence of a game's rules the shell draws for a player (a card's rules, a popout's line, a reason), with
// the game's terms marked (the YARD kit's design 2.2; game.ts `GameWords.terms`). A line of the story (Caption.tsx, an
// introduction) is no such sentence and is drawn as text: its "door" is a door, not the game's term. Each term is found
// by the wiki's registry and drawn `[data-term="<id>"]`. A game that gives no terms gets its sentence back as plain text, not a node
// more (cards still mark their keywords as they always did: Card.tsx `RulesText`).
//
// How a term answers (the kit's GRAMMAR.md, its seven rules; ui/Tip.tsx keeps the chain):
// - On the page: resting the mouse on it opens its popout (rule 1), a right click holds it (rule 2), and a click opens
//   its page in the game's wiki panel (rule 6), but for a term inside a thing that acts: a hand card, an offered card,
//   a control's label. That click is the thing's (a hand card is picked up: LN503). The owner, 2026-12-19: "if I hover
//   over them it pulls up a popout and if I click on the keyword it opens up the wiki page for that mechanic."
// - A finger: a tap opens the popout, held. Inside a card or a control a term claims no press at all: the card or
//   control acts on its tap as it always has, and a hold opens its words, held, where each term goes on in. But a tap on an
//   underlined word of something on offer is the word's (asked.ts; Tip.tsx `Tips`).
// - Inside a held explanation (`InWord`): marked; the mouse resting on it opens its own beside it, a finger's tap opens
//   it in its place, and a click (a second tap) opens its page (rules 3 and 4).
// - The keys: a term is no tab stop on the game's pages (a hand of cards would bury the page's controls under them). The
//   hold key holds the explanation of the thing focused, whose words are tab stops; the Rules control (RunBar.tsx,
//   Settings.tsx, Title.tsx) opens the panel, where every term is a button to its page.

import type { MouseEvent, PointerEvent, ReactNode } from "react";
import { useContext, useEffect, useRef, useSyncExternalStore } from "react";
import type { CompiledTerm } from "../../../wiki/src/registry.ts";
import { findTerms } from "../../../wiki/src/registry.ts";
import { INPUT_ATTR } from "../app/input.ts";
import { openWiki } from "../wiki/store.ts";
import { useStore } from "../app/context.tsx";
import type { CardSlots } from "../game.ts";
import { termNamed, termPage, useTerms } from "../wiki/terms.ts";
import { installCardCss } from "./card/style.ts";
import { EXPLAIN_DEPTH, ExplainContext } from "./explain.ts";
import type { Held, TipProps, TipWords } from "./Tip.tsx";
import { TIP_PRESS_MS } from "./hold.ts";
import { struck } from "./struck-out.tsx";
import { ACTING, RIGHT_CLICK, tips, useTip } from "./Tip.tsx";

/** How a term in a sentence answers: a popout and a page (`tip`), a button to its page (`link`), or marked alone (`mark`). */
export type TermWay = "tip" | "link" | "mark";

/** What a finger's press on a term inside it is: the card's, or the control's (read when pressed: Tip.tsx imports this file). */
const pressedBy = (): string => `[data-card], ${ACTING}`;

/** Whether a word on the page stands in a card or a control. */
const inActing = (el: Element): boolean => el.parentElement?.closest(pressedBy()) != null;

/**
 * A word's own handlers on the page (a term's, a keyword's), from its anchor's (`useTip`): where it stands in a card or a
 * control it takes no press of its own, no click, no finger's tap or hold and no right click; they are the card's or
 * the control's, whose held explanation holds the word to go in to (the kit's GRAMMAR.md rules 3 and 6), but for a finger's
 * tap where the thing is on offer, which is heard over the whole page (asked.ts). The owner,
 * LN528: the right click and the hold on an offered card are for its upgrades, and no unit takes them for anything else.
 * Only the mouse resting on it shows its own explanation there (rule 1). As it is drawn it says so (`data-tip-acts`,
 * Tip.tsx `actsOf`): a tap on it while an explanation is held closes that and presses nothing (rule 5).
 */
export function wordOnPage<T extends Pick<TipProps, "onPointerDown" | "onPointerUp" | "onContextMenu">>(tip: T): T & { readonly ref: (el: HTMLElement | null) => void } {
  return {
    ...tip,
    ref: (el: HTMLElement | null) => {
      if (el === null) return;
      el.setAttribute("data-tip-acts", String(inActing(el)));
      el.setAttribute(RIGHT_CLICK, inActing(el) ? "outer" : "own");
    },
    onPointerDown: (e: PointerEvent<HTMLElement>) => void (e.pointerType !== "mouse" && inActing(e.currentTarget) ? undefined : tip.onPointerDown(e)),
    onPointerUp: (e: PointerEvent<HTMLElement>) => void (e.pointerType !== "mouse" && inActing(e.currentTarget) ? undefined : tip.onPointerUp(e)),
    onContextMenu: (e: MouseEvent<HTMLElement>) => void (inActing(e.currentTarget) ? undefined : tip.onContextMenu(e)),
  };
}

/**
 * The handlers of a part of a card that has words of its own (its kind, its rarity's mark): as a word's on the page, so
 * a right click anywhere on an offered card is for its upgrades. Regression (a game of the yard's reward page, 2026-12-22): one
 * on the kind, in the middle of the card, held what the kind means.
 */
export function useCardPart(words: TipWords): ReturnType<typeof wordOnPage<TipProps>> {
  return wordOnPage(useTip(words, { focusable: false, acts: true }));
}

/** So far over and under its line a word in an explanation takes a finger's tap, in px. */
const REACH = 14;

// A word inside an explanation (`.kw-in`) is underlined by its own text decoration, never by the card's `.kw` border:
// under a finger its padding is 14 px deep, and the border stood at the padding's foot. The border stays, unseen, so the
// word's reach keeps its height (44 px under a finger). Regression (the kit's
// shell-things verify r1, 2026-12-20): a dotted line struck through "UPGRADED" and ran under an upgrade's sentences.
const LINK_CSS = `
.kw-link { display: inline; padding: 0; margin: 0; border: none; border-bottom: 1px dotted currentColor; border-radius: 0; background: none; color: inherit; font: inherit; text-transform: inherit; cursor: pointer; min-height: 0; min-width: 0; }
.kw-link:hover { border-bottom-style: solid; }
.kw-in { cursor: pointer; text-decoration: underline dotted; text-underline-offset: 3px; text-decoration-thickness: 1px; }
.kw.kw-in:not(.kw-chip) { border-bottom-color: transparent; }
.kw-in:hover, .kw-in[data-in-open] { text-decoration-style: solid; }
.kw-in[data-in-open] { text-decoration-thickness: 2px; }
:root[${INPUT_ATTR}="touch"] .kw-in:not(.kw-chip), [data-form="phone"] .kw-in:not(.kw-chip) { padding: ${REACH}px 3px; margin: 0 -3px; }
`;
let installed = false;
function installWordsCss(): void {
  installCardCss();
  if (installed || typeof document === "undefined") return;
  installed = true;
  const el = document.createElement("style");
  el.id = "yard-words";
  el.textContent = LINK_CSS;
  document.head.appendChild(el);
}

/** A word a card's face sets bold, since what it means has to be learned (`GameTerm.learned`; card/style.ts). */
const learned = (term: CompiledTerm): { readonly "data-learned"?: "" } => (term.learned === true ? { "data-learned": "" } : {});

/** What a term's tip says: its short words, and under them the mark a card wears for it (game.ts `CardSlots.term`). */
export function termWords(term: CompiledTerm, slots: CardSlots | undefined): TipWords {
  const node = slots?.term?.(term.id) ?? null;
  return { title: term.name, line: term.short, ...(node === null ? {} : { extra: { key: term.id, node } }) };
}

/** A term in a sentence, as `way` says it answers (`TermWay`). */
export function TermWord(props: { readonly text: string; readonly term: CompiledTerm; readonly way?: TermWay | undefined }) {
  installWordsCss();
  const at = useContext(ExplainContext);
  const page = termPage(props.term.id);
  const words = termWords(props.term, useStore().skin.card);
  const way = props.way ?? "tip";
  if (way === "link")
    return (
      <button type="button" className="kw kw-link" data-term={props.term.id} data-wiki-link={page} onClick={() => openWiki(page)}>
        {props.text}
      </button>
    );
  if (way === "mark")
    return (
      <span className="kw" data-keyword={props.term.name} data-term={props.term.id} {...learned(props.term)}>
        {props.text}
      </span>
    );
  // Inside an explanation: held, it goes on in (rule 3); only shown, it is marked and does nothing (no pointer reaches it).
  if (at !== null)
    return at.held ? (
      <InWord text={props.text} words={words} page={page} depth={at.depth} term={props.term.id} learned={props.term.learned} />
    ) : (
      <span className="kw" data-keyword={props.term.name} data-term={props.term.id} {...learned(props.term)}>
        {props.text}
      </span>
    );
  return <TipTerm text={props.text} term={props.term} words={words} />;
}

function TipTerm(props: { readonly text: string; readonly term: CompiledTerm; readonly words: TipWords }) {
  // Its page is read from its mark (`data-term`; Tip.tsx `pageOfOpen`): a mouse's click on it goes there where it stands
  // in nothing that acts (Tip.tsx `clickGoesToPage`, rule 6), and its held popout has a way there (rule 4).
  const el = useRef<HTMLElement | null>(null);
  // On a raised card of the hand it stands beside the card. Regression (two strangers, 2026-12-23): with ten cards held it
  // lay over the raised card's own cost and name.
  const { ref, ...tip } = wordOnPage(useTip(props.words, { focusable: false, anchor: () => el.current?.closest<HTMLElement>("[data-raised]") ?? null }));
  return (
    <span
      className="kw"
      data-keyword={props.term.name}
      data-term={props.term.id}
      {...learned(props.term)}
      {...tip}
      ref={(at) => {
        el.current = at;
        ref(at);
      }}
    >
      {props.text}
    </span>
  );
}

/** A box of a word on the page: one for each line it stands on (`getClientRects`). */
type Lined = { getClientRects(): Iterable<Pick<DOMRect, "left" | "right" | "top" | "bottom">> };

/**
 * Of the words whose boxes a finger came down in, the one on whose line it did. Under a finger a word reaches 14 px over
 * and under its line, so over the word on the line above it too, and the later of the two lies on top. Regression
 * (2026-12-23): a tap on "ore" in the forge's words opened "farthest foe", which stood a line below it.
 *
 * One that rested there (`ms`) is reading, and only the line itself is the word's. Regression (a player by hand,
 * 2026-12-28): a finger at rest between two lines opened the nearest word's note in the first's place, and the next tap
 * went to the wiki where the first one's cross had been.
 */
export function wordTapped<W extends Lined>(words: readonly W[], x: number, y: number, ms = 0): W | null {
  const less = ms >= TIP_PRESS_MS ? REACH : 0;
  let best: { readonly word: W; readonly off: number } | null = null;
  for (const word of words)
    for (const r of word.getClientRects()) {
      if (x < r.left || x > r.right || y < r.top + less || y > r.bottom - less) continue;
      const off = Math.abs(y - (r.top + r.bottom) / 2);
      if (best === null || off < best.off) best = { word, off };
    }
  return best?.word ?? null;
}

/** What a finger's tap does on each word of a held explanation, for the tap that landed on another over it (`wordTapped`). */
const taps = new WeakMap<Element, () => void>();

/**
 * A word inside a held explanation of `depth` (the kit's GRAMMAR.md rules 3 and 4): marked, and a tab stop. The mouse
 * resting on it opens its own explanation beside this one (a sibling's gives way to it); a finger's tap, or the keys'
 * focus, opens it in its place; a click, a second tap on it once open, or Enter opens its page (`page`), where the build
 * holds one. On the deepest level it opens nothing more, and still goes to its page. `text`: the word as it is drawn, or a
 * sign with its number.
 */
export function InWord(props: { readonly text: ReactNode; readonly words: TipWords; readonly page: string | null; readonly depth: number; readonly term?: string | undefined; readonly keyword?: string | undefined; readonly learned?: true | undefined; readonly chip?: { readonly finger: boolean } | undefined }) {
  installWordsCss();
  const id = useRef(0);
  if (id.current === 0) id.current = tips.id();
  const by = useRef(""), at = useRef(0);
  const ref = useRef<HTMLSpanElement>(null);
  const chain = useSyncExternalStore(tips.subscribe, tips.chain, tips.chain);
  const open = chain[props.depth]?.el === ref.current && ref.current !== null;
  const held = (el: HTMLElement): Held => ({ id: id.current, words: props.words, el, from: el, page: props.page });
  const deepest = props.depth >= EXPLAIN_DEPTH;
  // A finger's first tap goes in; its second, on the word already open, goes to the page (rule 4 by finger).
  const tap = () => {
    const el = ref.current;
    if (el === null) return;
    if (!deepest && !tips.opener(props.depth + 1, el)) tips.goIn(props.depth + 1, held(el), "touch");
    else tips.wiki(props.page);
  };
  useEffect(() => {
    if (ref.current !== null && props.chip === undefined) taps.set(ref.current, tap);
  });
  return (
    <span
      ref={ref}
      className={props.chip !== undefined ? "kw kw-in kw-chip" : "kw kw-in"}
      data-in-word={props.depth}
      data-in-open={open ? "" : undefined}
      data-keyword={props.keyword ?? props.words.title}
      data-term={props.term}
      data-learned={props.learned === true ? "" : undefined}
      data-in-page={props.page ?? undefined}
      data-tip-term={props.chip !== undefined ? props.term : undefined}
      tabIndex={0}
      style={props.chip === undefined ? undefined : { display: "inline-flex", alignItems: "center", minHeight: props.chip.finger ? 44 : 28, minWidth: props.chip.finger ? 44 : 0, maxWidth: "100%", boxSizing: "border-box", padding: "0 10px", border: "var(--stroke) solid var(--line)", borderRadius: "var(--radius)", fontSize: "var(--fs-sm)", textDecorationLine: "none" }}
      aria-expanded={deepest ? undefined : open}
      onPointerEnter={(e) => e.pointerType === "mouse" && tips.overWord(props.depth, held(e.currentTarget))}
      onPointerLeave={(e) => e.pointerType === "mouse" && tips.outWord(props.depth, id.current)}
      onPointerDown={(e) => {
        by.current = e.pointerType;
        at.current = e.timeStamp;
      }}
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        if (by.current === "mouse" || e.detail === 0) return void tips.wiki(props.page);
        if (props.chip !== undefined) return tap();
        const ms = e.timeStamp - at.current, word = wordTapped(document.elementsFromPoint(e.clientX, e.clientY).filter((el) => taps.has(el)), e.clientX, e.clientY, ms);
        if (word !== null) taps.get(word)?.();
        else if (ms < TIP_PRESS_MS) tap();
      }}
      onFocus={(e) => {
        if (!deepest && e.currentTarget.matches(":focus-visible")) tips.goIn(props.depth + 1, held(e.currentTarget), "keys");
      }}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        e.stopPropagation();
        tips.wiki(props.page);
      }}
    >
      {props.text}
    </span>
  );
}

/**
 * A sentence with its terms marked; `not` is a term left plain (the one whose own popout this is); `way` is how its
 * terms answer (`TermWay`, default `tip`). Without the game's terms, the text alone.
 */
export function Words(props: { readonly text: string; readonly not?: string | undefined; readonly way?: TermWay | undefined }): ReactNode {
  const terms = useTerms();
  // What something counts to now is one word to a line's end, as on a card (card/keywords.ts `STOPS_ON`).
  const text = props.text.replaceAll(" now)", "\u00a0now)");
  if (terms === null) return struck(text);
  const hits = findTerms(terms, props.text).filter((h) => h.term.id !== props.not);
  if (hits.length === 0) return struck(text);
  const out: ReactNode[] = [];
  let at = 0;
  hits.forEach((h, i) => {
    if (h.start > at) out.push(struck(text.slice(at, h.start)));
    const word = <TermWord key={h.start} text={text.slice(h.start, h.end)} term={h.term} way={props.way} />;
    // A button is a box of its own, and a line may break behind it: what is written on to the word stays on its line.
    // Regression (a stranger's look, 2026-12-24): a page's first sentence ended in a full stop alone on a line.
    const on = props.way === "link" ? (/^\S+/.exec(text.slice(h.end, hits[i + 1]?.start))?.[0] ?? "") : "";
    out.push(on === "" ? word : <span key={h.start} style={{ whiteSpace: "nowrap" }}>{word}{on}</span>);
    at = h.end + on.length;
  });
  if (at < text.length) out.push(struck(text.slice(at)));
  return <>{out}</>;
}

/**
 * The terms a held explanation lists under its words (Tip.tsx `TipLayer`), each a word that goes on in (`InWord`): those
 * marked in what it opened for (a hand card held by its control), and the term its title names (a status chip's "Cracks
 * 2"), but not the term whose page it is (`own`), nor, for the mouse, those its words mark already (`said`). A finger
 * gets every one, each a chip a finger wide: its words' own marks are a line's height. `apart`: what is said of it beside
 * the explanation and not in it, a card's words drawn large there, whose terms are listed for a mouse too.
 */
export function PopoutTerms(props: { readonly from: HTMLElement | undefined; readonly title: string; readonly said: string; readonly apart?: string; readonly own: string | null; readonly depth: number; readonly finger: boolean }): ReactNode {
  const terms = useTerms();
  const slots = useStore().skin.card;
  if (terms === null) return null;
  const from = typeof props.from?.querySelectorAll === "function" ? props.from : null;
  const hits = findTerms(terms, props.said);
  const marked = new Set(hits.map((h) => h.term.id));
  const named = termNamed(terms, props.title);
  const ids = [
    ...[...(from?.querySelectorAll("[data-term]") ?? [])].map((el) => el.getAttribute("data-term") ?? ""),
    ...(named === null ? [] : [named.id]),
    ...(props.apart === undefined ? [] : findTerms(terms, props.apart).map((h) => h.term.id)),
    ...(props.finger ? [...marked] : []),
  ].filter((id, i, all) => id !== "" && termPage(id) !== props.own && all.indexOf(id) === i && terms.byId.has(id) && (props.finger || !marked.has(id)));
  if (ids.length === 0) return null;
  return (
    <div data-tip-terms="" style={{ marginTop: 6, display: "flex", flexWrap: "wrap", gap: 6 }}>
      {ids.map((id) => {
        const t = terms.byId.get(id)!, hit = hits.find((h) => h.term.id === id);
        // By the word that is underlined above it. Regression (played by finger, 2026-12-27): "small ones" was underlined and its chip said "Kin".
        const word = hit === undefined ? t.name.replace(/ N$/, "") : props.said.slice(hit.start, hit.end);
        return (
          <InWord key={id} text={word.charAt(0).toUpperCase() + word.slice(1)} words={termWords(t, slots)} page={termPage(id)} depth={props.depth} term={id} chip={{ finger: props.finger }} />
        );
      })}
    </div>
  );
}
