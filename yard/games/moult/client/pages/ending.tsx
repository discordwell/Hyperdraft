// The end of a run: what killed her and where, the hardest blow she struck and the one there is to beat, the deck it was
// done with, and the next run in one press. A run that is won is told to its end first.

import { useState } from "react";
import type { EndingPanel } from "../../../../packages/core/src/index.ts";
import { useStore, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { AgainButton, ChooseButton } from "../../../../packages/shell/src/ui/Again.tsx";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { EndLine, LastRuns } from "../../../../packages/shell/src/ui/Past.tsx";
import { PICTURES } from "../stage/pictures.ts";
import { Cards } from "./deck.tsx";
import { featsOf } from "./feats.ts";
import { useTipOn } from "./meaning.tsx";
import type { Props } from "./page.tsx";
import { figureOf, onPhone, pageObs, sized, unitOf } from "./page.tsx";
import { PLATES } from "./pictures.ts";
import type { Shown } from "./scene.tsx";
import { Scene } from "./scene.tsx";

/** The engine's panels as the scene page draws them. */
export const panelsOf = (panels: readonly EndingPanel[]): readonly Shown[] => panels.map((p) => ({ picture: p.panel, lines: p.lines.map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says })) }));

export function Ending(props: Props) {
  const store = useStore();
  useSnap();
  const [at, setAt] = useState(0);
  const o = pageObs(props.model);
  const end = store.ended();
  const over = o?.screen.view === "over" ? o.screen : null;
  const u = unitOf(props.box);
  const phone = onPhone(props.box);
  const won = end?.won ?? over?.result === "won";
  const told = over === null ? [] : panelsOf(over.ending);
  const scene = told[at];
  if (scene !== undefined) return <Scene box={props.box} shown={scene} at={at} of={told.length} onGo={() => setAt(at + 1)} />;
  const by = won ? null : (end?.by ?? null);
  const foe = by?.foe == null ? undefined : figureOf(by.foe.replace(/^enemy\//, ""));
  const difficulty = store.currentSession()?.runKept()?.difficulty ?? store.lastDifficulty;
  const deck = (o?.run.deck ?? []) as unknown as Parameters<typeof Cards>[0]["cards"];
  return (
    <div className="m-page m-end" data-region="ending" data-form={props.box.form} style={sized(props.box)}>
      <img className="m-ground" src={PLATES["page/lost"] ?? PICTURES["ground/hanger-wood"]?.url} alt="" draggable={false} />
      <section className="m-end-how">
        <h1>{won ? "She is still up" : by === null ? "Dead" : `Killed by ${the(by.name)}`}</h1>
        {end?.where != null && !won && <p className="m-where">{end.where[0]!.toUpperCase() + end.where.slice(1)}.</p>}
        <Beat model={props.model} />
        <div className="m-before"><EndLine /><LastRuns /></div>
      </section>
      {foe !== undefined && <span className="m-killer" aria-hidden="true"><img className="m-shade" src={foe} alt="" draggable={false} /><img src={foe} alt="" draggable={false} /></span>}
      <nav className="m-foot">
        <AgainButton label="New run" difficulty={difficulty} send={props.send} className="m-way m-main" />
        <ChooseButton send={props.send} className="m-way" />
        <TipButton words={{ title: "Title", line: "Back to the title." }} data-control="to-title" data-move-on="title" className="m-way" onClick={() => props.send({ kind: "title" })}>Title</TipButton>
      </nav>
      <section className="m-end-deck">
        <h2>{deck.length} cards</h2>
        <div className="m-kept">{(o?.run.relics ?? []).map((r) => <Kept key={r.relic} id={r.relic} name={r.name} says={r.text} />)}</div>
        <Cards cards={deck} box={props.box} zone="ending" room={phone ? { w: 402, h: props.box.size.h - 96 } : { w: 868 * u, h: props.box.size.h - 200 * u }} />
      </section>
    </div>
  );
}

/** The hardest blow of the run, and whether it is the hardest there has been. */
function Beat(props: { readonly model: Props["model"] }) {
  const { blow, was } = featsOf(props.model);
  if (blow.n === 0) return null;
  return (
    <div className="m-beat" data-region="beat">
      <span>Hardest blow</span>
      <b>{blow.n}</b>
      <span>{blow.card !== null && <>with {blow.card}. </>}{was.n === 0 ? "" : blow.n > was.n ? `Your hardest yet. It was ${was.n}.` : `Your hardest is ${was.n}${was.card === null ? "" : `, with ${was.card}`}.`}</span>
    </div>
  );
}

function Kept(props: { readonly id: string; readonly name: string; readonly says: string }) {
  const tip = useTipOn({ title: props.name, line: props.says }, props.says, { page: `r:${props.id}` });
  return <span {...tip} role="img" aria-label={`${props.name}: ${props.says}`} className="m-thing"><Art artKey={`relic/${props.id}`} w={44} h={44} fit="contain" /></span>;
}

const the = (name: string): string => (/^(the|a|an|sir|dame) /i.test(name) ? name.replace(/^The /, "the ") : `${/^[aeiou]/i.test(name) ? "an" : "a"} ${name}`);
