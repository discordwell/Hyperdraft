// What she carries, open over the page: every relic and every jar with its picture, its name and what it does, and what
// waits for her in the fights ahead.

import type { ReactNode } from "react";
import type { Observation } from "../../../../packages/core/src/index.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { useTipOn } from "./meaning.tsx";
import type { Props } from "./page.tsx";
import { moreOf } from "./more.ts";
import { sized } from "./page.tsx";
import { marksOf } from "./waiting.tsx";

/** What a relic has grown to from fight to fight, by its id, as the engine tells it in a line of its own. */
const GROWN: Readonly<Record<string, RegExp>> = { cord: /(\d+) more Might/, cover: /walks in wearing (\d+)(?=;|$)/ };
export const grownOf = (run: Observation["run"], relic: string): string | undefined => GROWN[relic]?.exec((run.carried ?? []).join("; "))?.[1];

export function Keeps(props: Props) {
  const o = props.model.obs;
  if (o === null) return null;
  const { run } = o;
  return (
    <div className="m-keeps" style={sized(props.box)}>
      {run.relics.map((r) => <Keep key={r.relic} art={`relic/${r.relic}`} name={r.name} says={r.text} n={grownOf(run, r.relic)} />)}
      {(run.favors ?? []).map((j, i) => <Keep key={`${j.favor}:${i}`} art={`jar/${j.favor}`} name={j.name} says={j.text} />)}
      {marksOf(moreOf(o).owed).map((m) => (
        <div key={m.key} className="m-keep">
          <Glyph name={m.glyph} size={40} />
          <b>{m.title}</b>
          <span data-words="rules"><Words text={m.line} way="mark" /></span>
        </div>
      ))}
    </div>
  );
}

function Keep(props: { readonly art: string; readonly name: string; readonly says: string; readonly n?: string | undefined }): ReactNode {
  const tip = useTipOn({ title: props.name, line: "" }, props.says);
  return (
    <div {...tip} className="m-keep">
      <Art artKey={props.art} w={96} h={96} fit="contain" />
      <b>{props.name}{props.n !== undefined && <i>{props.n}</i>}</b>
      <span data-words="rules"><Words text={props.says} way="mark" /></span>
    </div>
  );
}
