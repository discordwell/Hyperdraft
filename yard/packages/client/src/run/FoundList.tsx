// What a case told him (story/found.ts), in the hand of his notebook, on its receipt in the order he found it. A step that
// was never filled leaves its question there, struck: whoever wins with his fists learns less.

import type { Finding } from "../shared/session/found.ts";

export function FoundList(props: { readonly findings: readonly Finding[] }) {
  return (
    <ul className="found-list" data-found="true">
      {props.findings.map((f, i) => ("text" in f ? <li key={i}>{f.text}</li> : <li key={i} data-unanswered="true"><s>{f.asked}</s></li>))}
    </ul>
  );
}
