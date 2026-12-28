// A wreck that she has stowed in the fight stands in its cubicle after it as well, and is pressed there; when it is its turn a hand takes it out (asked for so, 2026-12-23).

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Spot } from "../client/fight/arms-types.ts";
import { Wreck } from "../client/fight/wreck.tsx";
import { her } from "../client/her-layer.tsx";
import { Face } from "../client/marks.tsx";
import { sound } from "../client/sound/mouth.ts";
import { inked } from "./dress.ts";
import { shipOf } from "./ships.ts";
import type { Berths } from "./stows.ts";

/** Its picture beside the cubicle, as in the fight: so much broader, and so much farther to the left, that its broken end is seen, and the rest is behind her wall. */
const BROAD = 2.7, ASIDE = 0.2;
/** What is left of the Adjutant or of Rank is one whole block, with no broken end: all of it stands there, as high as the cubicle, in its middle (asked for so, 2026-12-24). */
const standsAs = (foe: string | null): { readonly broad: number; readonly aside: number } => (foe !== null && shipOf(foe, 0)?.level === true ? { broad: 1.1, aside: 0 } : /* in ink all of it is seen, as in the fight */ inked ? { broad: 1.75, aside: 0 } : { broad: BROAD, aside: ASIDE });
/** Where all of it is as it stands there, on the screen, and how broad. `foe`: of which ship it is left, null for a container. Null: she is not there yet. */
export function inCubicle(at: number, foe: string | null): (Spot & { readonly w: number }) | null {
  const p = her()?.place(`cubicle:${at}`); const { broad, aside } = standsAs(foe); return p?.wide === undefined ? null : { x: p.x - aside * p.wide, y: p.y, w: broad * p.wide };
}
/** She is told where her containers stand, as soon as she is there, and that each has its own cubicle again when the page goes. */
export function useStands(berths: Berths | null): void {
  const said = berths === null ? null : berths.join();
  useEffect(() => {
    if (said === null) return; let wait: ReturnType<typeof setTimeout> | undefined; const stands = Object.fromEntries(said === "" ? [] : said.split(",").map((n, i) => [`box:${i}`, Number(n)]));
    const tells = (): void => { const ship = her(); if (ship === null) wait = setTimeout(tells, 60); else void ship.tell({ stands }); };
    tells(); return () => clearTimeout(wait);
  }, [said]);
  useEffect(() => (said === null ? undefined : () => { void her()?.tell({ stands: {} }); }), [said === null]);
}
/** So long until one that is put back is seen to stand there (`hf-back` in hold-css.ts). ms */
const STANDS = 380;
/** `back`: it has only now been put back, and is on its way. */
export function Stowed({ at, foe, n, by, says, box, off, back, onPress }: { readonly at: number; readonly foe: string; /** the how manieth wreck of the page, from 0 */ readonly n: number; /** Somebody aboard keeps it: it has their face, and no hand takes it out. */ readonly by?: string | undefined; readonly says: { readonly title: string; readonly line: string }; readonly box: Pick<DesignBox, "scale" | "offset" | "size">; readonly off: boolean; readonly back: boolean; readonly onPress: () => void }): ReactNode {
  const { broad, aside } = standsAs(foe), el = useRef<HTMLButtonElement & HTMLSpanElement>(null), tip = useTip(says, { focusable: false, /* a tap takes it out, and a finger that is held explains */ acts: by === undefined }), [comes] = useState(back);
  // Taken out and put back it is heard as in the fight, a little further off.
  useEffect(() => { if (comes) sound.stows("wreck", { after: STANDS, gain: -3 }); }, [comes]);
  useEffect(() => {
    let frame = 0;
    const draw = (): void => {
      frame = requestAnimationFrame(draw); const p = her()?.place(`cubicle:${at}`), style = el.current?.style; if (style === undefined) return;
      if (p?.wide === undefined || p.high === undefined) { style.visibility = "hidden"; return; }
      style.visibility = ""; style.left = `${(p.x - box.offset.x) / box.scale}px`; style.top = `${(p.y - box.offset.y) / box.scale}px`; style.setProperty("--wide", `${p.wide / box.scale}px`); style.setProperty("--high", `${p.high / box.scale}px`); style.setProperty("--dot", String(p.wide / box.scale / 100));
    };
    draw(); return () => cancelAnimationFrame(frame);
  }, [at, box]);
  const stands = <span className="hf-stowed-room" {...tip}><span style={{ "--broad": broad, "--aside": aside } as CSSProperties}><Wreck id={foe} n={n + 1} w={100 * broad} /></span></span>;
  if (by !== undefined) return <span ref={el} className="hf-stowed" data-kept="" {...(off ? { "data-off": "" } : {})} style={{ visibility: "hidden" }}>{stands}<Face id={by} size={box.size.w < 1000 ? 20 : 30} /></span>;
  return (
    <button ref={el} type="button" className="hf-stowed" aria-label={`${says.title}. ${says.line}`} data-control={`wreck-${n}`} {...(off ? { "data-off": "" } : {})} {...(comes ? { "data-back": "" } : {})} style={{ visibility: "hidden" }} onClick={(e) => { e.stopPropagation(); sound.leaves({ gain: -3, rate: 0.84 }); onPress(); }}>
      {stands}
    </button>
  );
}
