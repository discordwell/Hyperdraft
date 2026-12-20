// <Words>: any sentence the shell draws for a player (a card's rules, a popout's line, an introduction, a caption),
// with the game's terms marked (the YARD kit's design 2.2; game.ts `GameWords.terms`). Each term is found by the wiki's
// registry and drawn `[data-term="<id>"]`. A game that gives no terms gets its sentence back as plain text, not a node
// more (cards still mark their keywords as they always did: Card.tsx `RulesText`).
//
// How a term answers:
// - The mouse (desk): resting on it opens its popout, its name and short; a click opens its page in the game's wiki
//   panel (wiki/Panel.tsx). Inside a real control's label (a button, a link, a field) the click is the control's.
//   The owner, 2026-12-19: "if I hover over them it pulls up a popout and if I click on the keyword it opens up the
//   wiki page for that mechanic."
// - A finger: a tap opens the popout pinned, and its `more` opens the page. Inside a card or a control a term claims no
//   press at all: the card or control acts on its tap as it always has, and a hold opens its words, whose popout lists
//   the terms they hold, each a way to its page (ui/Tip.tsx `TipLayer`; Card.tsx).
// - The keys: a term is no tab stop on the game's pages (a hand of cards would bury the page's controls under them). The
//   Rules control (RunBar.tsx, Settings.tsx, Title.tsx) opens the panel, where every term is a button to its page.

import type { MouseEvent, PointerEvent, ReactNode } from "react";
import { useRef } from "react";
import type { CompiledTerm } from "../../../wiki/src/registry.ts";
import { findTerms } from "../../../wiki/src/registry.ts";
import { openWiki } from "../wiki/store.ts";
import { termNamed, termPage, useTerms } from "../wiki/terms.ts";
import { installCardCss } from "./card/style.ts";
import { ACTING, useTip } from "./Tip.tsx";

/** How a term in a sentence answers: a popout and a page (`tip`), a button to its page (`link`), or marked alone (`mark`). */
export type TermWay = "tip" | "link" | "mark";

/** A control whose label a term may stand in: its click is its own. */
const LABEL_OF = "button, a[href], input, select, textarea, summary, label";

/** What a finger's press on a term inside it is: the card's, or the control's (read when pressed: Tip.tsx imports this file). */
const pressedBy = (): string => `[data-card], ${ACTING}`;

const LINK_CSS = `
.kw-link { display: inline; padding: 0; margin: 0; border: none; border-bottom: 1px dotted currentColor; border-radius: 0; background: none; color: inherit; font: inherit; text-transform: inherit; cursor: pointer; min-height: 0; min-width: 0; }
.kw-link:hover { border-bottom-style: solid; }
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

/** A term in a sentence, as `way` says it answers (`TermWay`). */
export function TermWord(props: { readonly text: string; readonly term: CompiledTerm; readonly way?: TermWay | undefined }) {
  installWordsCss();
  const page = termPage(props.term.id);
  const way = props.way ?? "tip";
  if (way === "link")
    return (
      <button type="button" className="kw kw-link" data-term={props.term.id} data-wiki-link={page} onClick={() => openWiki(page)}>
        {props.text}
      </button>
    );
  if (way === "mark")
    return (
      <span className="kw" data-keyword={props.term.name} data-term={props.term.id}>
        {props.text}
      </span>
    );
  return <TipTerm text={props.text} term={props.term} />;
}

function TipTerm(props: { readonly text: string; readonly term: CompiledTerm }) {
  const page = termPage(props.term.id);
  const tip = useTip({ title: props.term.name, line: props.term.short, more: { label: "More", go: () => openWiki(page) } }, { focusable: false, acts: false });
  const by = useRef("");
  const pressedByOuter = (el: Element): boolean => el.parentElement?.closest(pressedBy()) != null;
  return (
    <span
      className="kw"
      data-keyword={props.term.name}
      data-term={props.term.id}
      {...tip}
      onPointerDown={(e: PointerEvent<HTMLElement>) => {
        by.current = e.pointerType;
        if (e.pointerType !== "mouse" && pressedByOuter(e.currentTarget)) return;
        tip.onPointerDown(e);
      }}
      onPointerUp={(e: PointerEvent<HTMLElement>) => {
        if (e.pointerType !== "mouse" && pressedByOuter(e.currentTarget)) return;
        tip.onPointerUp(e);
      }}
      onClick={(e: MouseEvent<HTMLElement>) => {
        // The mouse's click opens the page (the owner, 2026-12-19), but for a term in a control's own label.
        if (by.current !== "mouse" || e.currentTarget.parentElement?.closest(LABEL_OF) != null) return;
        e.stopPropagation();
        e.preventDefault();
        openWiki(page);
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
  if (terms === null) return props.text;
  const hits = findTerms(terms, props.text).filter((h) => h.term.id !== props.not);
  if (hits.length === 0) return props.text;
  const out: ReactNode[] = [];
  let at = 0;
  for (const h of hits) {
    if (h.start > at) out.push(props.text.slice(at, h.start));
    out.push(<TermWord key={h.start} text={props.text.slice(h.start, h.end)} term={h.term} way={props.way} />);
    at = h.end;
  }
  if (at < props.text.length) out.push(props.text.slice(at));
  return <>{out}</>;
}

/**
 * The terms a finger's popout lists (Tip.tsx `TipLayer`): those marked in what it opened for (a card's words, a hand
 * card's), those its own words hold, and the term its title names (a status chip's "Cracks 2"), but not the term the
 * popout is for. Each is its name and short, and opens its page: a 44 px row.
 */
export function PopoutTerms(props: { readonly from: HTMLElement | undefined; readonly title: string; readonly line: string; readonly onGo: () => void }): ReactNode {
  const terms = useTerms();
  if (terms === null) return null;
  const from = typeof props.from?.querySelectorAll === "function" ? props.from : null;
  const own = from?.getAttribute("data-term") ?? null;
  const ids = [
    ...[...(from?.querySelectorAll("[data-term]") ?? [])].map((el) => el.getAttribute("data-term") ?? ""),
    ...(termNamed(terms, props.title) === null ? [] : [termNamed(terms, props.title)!.id]),
    ...findTerms(terms, props.line).map((h) => h.term.id),
  ].filter((id, i, all) => id !== "" && id !== own && all.indexOf(id) === i && terms.byId.has(id));
  if (ids.length === 0) return null;
  return (
    <div data-tip-terms="" style={{ marginTop: 6, display: "flex", flexDirection: "column", gap: 4 }}>
      {ids.map((id) => {
        const t = terms.byId.get(id)!;
        return (
          <button
            key={id}
            type="button"
            data-tip-term={id}
            onClick={() => {
              props.onGo();
              openWiki(termPage(id));
            }}
            style={{ display: "block", width: "100%", minHeight: 44, padding: "4px 8px", textAlign: "left", textTransform: "none", fontSize: "var(--fs-sm)", lineHeight: 1.25 }}
          >
            <span className="kw">{t.name}</span> {t.short}
          </button>
        );
      })}
    </div>
  );
}
