// A sentence of the rules drawn for a player, with the game's terms marked (shared/wiki/terms.ts): a card's words, a
// tooltip's line, a reason. A line of the story is no such sentence and is drawn as it is: its "door" is a door.

import type { ReactNode } from "react";
import type { CompiledTerm } from "../../../../wiki/src/registry.ts";
import { openWiki } from "../wiki/store.ts";
import { termPage, termsIn } from "../wiki/terms.ts";

/** How a term in a sentence answers: a way to its page (`link`, the wiki's own pages), or marked alone (`mark`). */
export type TermWay = "link" | "mark";

function TermWord(props: { readonly text: string; readonly term: CompiledTerm; readonly way: TermWay }) {
  const page = termPage(props.term.id);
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
export function Words(props: { readonly text: string; readonly not?: string | undefined; readonly way: TermWay }): ReactNode {
  const hits = termsIn(props.text).filter((h) => h.term.id !== props.not);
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
