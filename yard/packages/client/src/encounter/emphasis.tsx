// The observation's texts mark a flag's name in Markdown italics ("sets
// *cufflink*"). Drawn as what the flag means, in italics (shared/ui/flags.ts), which is the story's: only the rest marks
// its terms.

import type { ReactNode } from "react";
import { useSnap } from "../shared/app/context.tsx";
import { flagParts } from "../shared/ui/flags.ts";
import { Words } from "../shared/ui/Words.tsx";

export function Emphasis(props: { readonly text: string }) {
  const meanings = useSnap().obs?.run.flagMeanings ?? {};
  const out: ReactNode[] = flagParts(props.text, meanings).map((p, i) => ("text" in p ? <Words key={i} text={p.text} /> : <em key={i}>{p.meaning}</em>));
  return <>{out}</>;
}
