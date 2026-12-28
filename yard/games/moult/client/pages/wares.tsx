// The dealer's stall on a phone. A finger that goes to one of his goods shows it large, with what its words mean; it is bought
// from there and nowhere else (a player bought a relic of 140 gold they had not read, 2026-12-23).

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { WorksSaid } from "../../../../packages/shell/src/ui/WorksWith.tsx";
import { pearls } from "../../mechanics/kinds.ts";
import { Border } from "../book/Border.tsx";
import { Field } from "../book/Field.tsx";
import { withArt } from "../pack.tsx";
import { usePace } from "./goes.tsx";
import { Marked } from "./marked.tsx";
import { useMeanings } from "./meaning.tsx";
import type { Props } from "./page.tsx";
import { fieldIn, roomOf } from "./page.tsx";
import { Becomes } from "./said.tsx";
import type { Ware } from "./stall.tsx";
import { COUNTER, Hung, Lies, Stall } from "./stall.tsx";

export function Wares(props: { readonly box: Props["box"]; readonly act: number; readonly wares: readonly Ware[]; readonly sold: number; /** What stands on his counter, under it all. */ readonly children: ReactNode }) {
  const [at, setAt] = useState<string | null>(null), { wares } = props, seen = wares.find((w) => w.id === at && !w.gone);
  const all = useRef<HTMLDivElement>(null), pace = usePace(), [below, setBelow] = useState(true), lie = wares.filter((w) => w.face === undefined && !w.gone).length;
  return (
    <>
      <div ref={all} className="m-wares" inert={seen !== undefined} onScroll={(e) => { const el = e.currentTarget; setBelow(el.scrollTop < (el.scrollHeight - el.clientHeight) / 2); }}><Stall box={props.box} act={props.act} wares={wares} sold={props.sold} paid={0} onSee={setAt} /></div>
      <div className="m-counter" style={{ height: COUNTER }}>
        {props.children}
        <div data-scroll-more="wares">{below && lie > 0 && <button type="button" data-control="scroll-more" tabIndex={-1} aria-label={`${lie} more below`} onClick={() => all.current!.scrollTo({ top: all.current!.scrollHeight, behavior: pace === 0 ? "instant" : "smooth" })}><b>{lie} more</b></button>}</div>
      </div>
      {seen !== undefined && <Large key={seen.id} box={props.box} act={props.act} ware={seen} onShut={() => setAt(null)} />}
    </>
  );
}

/** A finger that comes down twice has not read it: so long after it opened it takes no press, in ms. */
const READS_MS = 350;

/** How wide the frame of a thing is for its height. */
const THING = 0.72;

/** One of the goods over the others, with all there is to read of it. */
function Large(props: { readonly box: Props["box"]; readonly act: number; readonly ware: Ware; readonly onShut: () => void }) {
  const { ware: w, onShut } = props, means = useMeanings(w.says), since = useRef(performance.now()), h = roomOf(props.box).h - 28;
  useEffect(() => {
    const shut = (e: KeyboardEvent): void => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      onShut();
    };
    addEventListener("keydown", shut);
    return () => removeEventListener("keydown", shut);
  }, []);
  return (
    <div className="m-large" role="dialog" aria-label={w.name} onClickCapture={(e) => { if (performance.now() - since.current < READS_MS) e.stopPropagation(); }}>
      {w.face !== undefined ? <Hung ware={w} face={withArt(w.face)} u={1} initial={46} /> : <span className="m-large-thing b-miniature" style={{ width: h * THING, height: h }}><Field of={fieldIn(props.act)} quiet small /><Border k={0.62} of={fieldIn(props.act)} /><Lies ware={w} /></span>}
      <div className="m-large-says">
        {w.face === undefined && <><h2>{w.name}</h2><p data-words="rules"><Marked text={w.says} /></p></>}
        {means?.node}
        {w.face !== undefined && <Becomes face={w.face} relics={w.relics ?? []} />}
        <WorksSaid {...(w.face === undefined ? { thing: { name: w.name, text: w.says } } : { face: w.face })} />
      </div>
      {/* Bought, it goes from its own place among the others. */}
      <div className="m-large-buys" onClick={onShut}>
        {w.price}
        {w.short > 0 && !w.gone && <p>{pearls(w.short)} short</p>}
        {w.k !== null && <ActionButton actionKey={w.k} tip={null} className="m-way m-main">Buy</ActionButton>}
        <button type="button" className="m-way" data-control="ware-back">Back</button>
      </div>
    </div>
  );
}
