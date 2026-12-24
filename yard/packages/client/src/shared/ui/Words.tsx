// A sentence of the rules drawn for a player, with the game's terms marked (shared/wiki/terms.ts): a card's words, a
// tooltip's line, a reason. A line of the story is no such sentence and is drawn as it is: its "door" is a door.
//
// The owner, 2026-12-18: "mechanics should be keyworded and if I hover over them it pulls up a popout and if I click on
// the keyword it opens up the wiki page for that mechanic." Tip.tsx says how each press answers: on a card or in a
// control a word takes none, and its card's or control's explanation, held, has the word to go in to.

import type { ReactNode } from "react";
import type { CompiledTerm } from "../../../../wiki/src/registry.ts";
import { openWiki } from "../wiki/store.ts";
import { termPage, termsIn, useTerms } from "../wiki/terms.ts";
import { useTip } from "./Tip.tsx";

/** How a term in a sentence answers: a popout and a page (`tip`), a button to its page (`link`, the wiki's own pages), or marked alone (`mark`). */
export type TermWay = "tip" | "link" | "mark";

/** A term's own explanation: its name, what it means in a sentence, and its page. */
export const termWords = (t: CompiledTerm) => ({ title: t.name, line: t.short, page: termPage(t.id) });

/** A term that opens its explanation; inside a held one it goes on in, underlined as a way (`kw-in`). */
export function TipTerm(props: { readonly text: string; readonly term: CompiledTerm; readonly className?: string }) {
  const tip = useTip(termWords(props.term), { focusable: false, word: true });
  const held = tip["data-in-word"] !== undefined;
  return (
    <span className={`kw${held ? " kw-in" : ""}${props.className === undefined ? "" : ` ${props.className}`}`} data-keyword={props.term.name} data-term={props.term.id} {...tip}>
      {props.text}
    </span>
  );
}

function TermWord(props: { readonly text: string; readonly term: CompiledTerm; readonly way: TermWay }) {
  const page = termPage(props.term.id);
  if (props.way === "tip") return <TipTerm text={props.text} term={props.term} />;
  if (props.way === "link")
    return (
      <button type="button" className="kw kw-link" data-term={props.term.id} data-wiki-link={page} onClick={() => openWiki(page)}>
        {props.text}
      </button>
    );
  return (
    <span className="kw" data-keyword={props.term.name} data-term={props.term.id}>
      {props.text}
    </span>
  );
}

/** A sentence with its terms marked; `not` is a term left plain, the one whose own page or popout this is. */
export function Words(props: { readonly text: string; readonly not?: string | undefined; readonly way?: TermWay | undefined }): ReactNode {
  useTerms();
  const hits = termsIn(props.text).filter((h) => h.term.id !== props.not);
  if (hits.length === 0) return props.text;
  const out: ReactNode[] = [];
  let at = 0;
  for (const h of hits) {
    if (h.start > at) out.push(props.text.slice(at, h.start));
    out.push(<TermWord key={h.start} text={props.text.slice(h.start, h.end)} term={h.term} way={props.way ?? "tip"} />);
    at = h.end;
  }
  if (at < props.text.length) out.push(props.text.slice(at));
  return <>{out}</>;
}
