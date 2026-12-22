// The end of a run: what killed her and where, how that stands beside the runs before, the deck it was done with, and the
// next run in one press.

import { useStore, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { AgainButton, ChooseButton } from "../../../../packages/shell/src/ui/Again.tsx";
import { TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { EndLine, LastRuns } from "../../../../packages/shell/src/ui/Past.tsx";
import { PICTURES } from "../stage/pictures.ts";
import { Cards } from "./deck.tsx";
import type { Props } from "./page.tsx";
import { pageObs, sized } from "./page.tsx";

export function Ending(props: Props) {
  const store = useStore();
  useSnap();
  const o = pageObs(props.model);
  const end = store.ended();
  const won = end?.won ?? (o?.screen.view === "over" && o.screen.result === "won");
  const by = end?.by ?? null;
  const foe = by?.foe == null ? undefined : PICTURES[`foe/${by.foe.replace(/^enemy\//, "").replaceAll("_", "-")}/rest`];
  const difficulty = store.currentSession()?.runKept()?.difficulty ?? store.lastDifficulty;
  const deck = (o?.run.deck ?? []) as unknown as Parameters<typeof Cards>[0]["cards"];
  return (
    <div className="m-page m-end" data-region="ending" data-form={props.box.form} style={sized(props.box)}>
      <section>
        <h1>{won === true ? "She is still up" : by === null ? "Dead" : `Killed by ${the(by.name)}`}</h1>
        {end?.where != null && won !== true && <p className="m-where">{end.where[0]!.toUpperCase() + end.where.slice(1)}.</p>}
        {foe !== undefined && won !== true && <img src={foe.url} alt="" draggable={false} />}
        <div className="m-before"><EndLine /><LastRuns /></div>
        <nav>
          <AgainButton label="New run" difficulty={difficulty} send={props.send} className="m-way m-main" />
          <ChooseButton send={props.send} className="m-way" />
          <TipButton words={{ title: "Title", line: "Back to the title." }} data-control="to-title" data-move-on="title" className="m-way" onClick={() => props.send({ kind: "title" })}>Title</TipButton>
        </nav>
      </section>
      <section className="m-end-deck">
        <h2>The deck, {deck.length} cards</h2>
        <Cards cards={deck} box={props.box} zone="ending" />
      </section>
    </div>
  );
}

const the = (name: string): string => (/^(the|a|an|sir|dame) /i.test(name) ? name.replace(/^The /, "the ") : `a ${name}`);
