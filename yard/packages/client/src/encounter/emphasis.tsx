// The observation's texts mark a flag's name in Markdown italics ("sets
// *cufflink*"). Drawn as italics, so the words stay verbatim and the marks go.

import type { ReactNode } from "react";

export function Emphasis(props: { readonly text: string }) {
  const parts = props.text.split(/\*([^*]+)\*/g);
  const out: ReactNode[] = parts.map((p, i) => (i % 2 === 1 ? <em key={i}>{p}</em> : p));
  return <>{out}</>;
}
