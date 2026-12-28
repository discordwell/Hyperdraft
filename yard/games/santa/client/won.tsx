// The night is won (under.md, "How it ends"): Santa Claude pulls him back up by the hand; his basket lies there empty and the windows go on over the whole valley, then the last house (wonhouse.tsx),
// and then the page with everybody's windows (dawn.tsx). It goes on by itself but for the present at the last house, which has its button.

import type { CSSProperties } from "react";
import { useEffect, useSyncExternalStore } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { ends, passes } from "./audio.ts";
import type { Tried } from "./engine.tsx";
import type { Size } from "./ink.tsx";
import { Page } from "./ink.tsx";
import { PICTURES } from "./painted.ts";
import { LastHouse } from "./wonhouse.tsx";

/** The light goes home; the present is in his hand; it stands on the desk; the lights come on; the fingers move; and the page after it. */
export type Step = "saved" | "roofs" | "held" | "set" | "on" | "types" | "page";

// How far who won has come, for this end alone: a page drawn anew (a phone turned) goes on where it was.
let now: { readonly end: string; readonly step: Step } = { end: "", step: "saved" };
const heard = new Set<() => void>(), hear = (f: () => void): (() => void) => (heard.add(f), () => void heard.delete(f)), read = () => now;
const endOf = (o: Observation): string => JSON.stringify([o.run.day, o.run.hp, o.run.deck.map((c) => c.uid)]);
function go(o: Observation, step: Step): void {
  now = { end: endOf(o), step };
  ends(step);
  for (const f of heard) f();
}
/** Where the end of a night stands; `page` for everything but a night just won. */
export function useWon(o: Observation | null): Step {
  const { end, step } = useSyncExternalStore(hear, read, read);
  return o?.screen.view !== "over" || o.screen.result !== "won" ? "page" : end === endOf(o) ? step : "saved";
}

/** Santa has him by the hand: how long that stands before the windows go on, in ms. */
const HOLDS = 3400;
/** How long the windows take from the last roof to the west, and how long the valley then stands with all of them lit, in ms. */
const RUNS = 2600, STANDS = 2200;
// The shell's own sign says UNDO, and there is no word here.
const CSS = `
[data-control="undo"] { visibility: hidden !important; }
/* On a phone the sound button lay on the back of his cap (a player, 2026-12-27): on these pictures it is at the left. */
[data-form="phone"] [data-region="sound"] { right: auto !important; left: 0; }
.won-light { clip-path: circle(var(--far) at var(--x) var(--y)); }
@media (prefers-reduced-motion: no-preference) { .won-rolls { animation: won-rolls 620ms var(--late) cubic-bezier(.3,.5,.4,1) both; } .won-light { animation: won-runs ${RUNS}ms cubic-bezier(.35,.1,.75,.8) both; } }
@keyframes won-rolls { from { translate: var(--from); opacity: 0; } 12% { opacity: 1; } }
@keyframes won-runs { from { clip-path: circle(0px at var(--x) var(--y)); } }
`;
/** On 1440 by 810: where the first window goes on, below his feet, and how far it is from there to the last one of the picture. */
const FIRST = { x: 1300, y: 720, far: 1420 };

/** What rolls out of his basket, in the picture's pixels: where each token comes to lie on the tiles, or falls past the gutter, and how flat it lies. */
const SPILL = [[520, 566, 0.5], [566, 524, 0.6], [604, 588, 0.5], [500, 632, 0.55], [566, 640, 0.5], [408, 662, 0.55], [456, 778, 0.95], [350, 842, 0.8], [560, 868, 0.9]] as const, MOUTH = { x: 446, y: 470 } as const;

/** He fell over the gutter, and Santa Claude has him by the hand (a reader of the breaks, 2026-12-27: how the two came to sit side by side was missing); and what he had taken rolls home. */
function Saved({ size: { w, h }, basket }: { readonly size: Size; /** He had the basket before him in the fight, and it lies on the roof; else it is on his back, and what was in it lies where he sat (a reader, 2026-12-27: it was on his back, and then beside Santa). */ readonly basket: boolean }) {
  const p = PICTURES[basket ? "saved" : "saved.back"]!, k = Math.max(w / p.w, h / p.h);
  return (
    <div aria-hidden="true" style={{ position: "absolute", left: (w - p.w * k) / 2, top: (h - p.h * k) * (w / h > 1.9 ? 0.38 : 0.5), width: p.w * k, height: p.h * k }}>
      <img src={p.url} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      <svg viewBox={`0 0 ${p.w} ${p.h}`} width={p.w * k} height={p.h * k} style={{ position: "absolute", inset: 0 }}>{SPILL.map(([x, y, flat], i) => (
        <g key={i} className="won-rolls" style={{ "--from": basket ? `${MOUTH.x - x}px ${MOUTH.y - y}px` : `${60 + (i % 3) * 24}px ${452 - y}px`, "--late": `${300 + i * 130}ms` } as CSSProperties}><ellipse cx={x} cy={y} rx="25" ry={25 * flat} fill="var(--glow)" stroke="var(--k)" strokeWidth="5" /><ellipse cx={x} cy={y} rx="14" ry={14 * flat} fill="none" stroke="var(--glow-2)" strokeWidth="4" /></g>
      ))}</svg>
    </div>
  );
}

/** The whole valley from the last roof: its windows go on, the near ones first. */
function Roofs({ size }: { readonly size: Size }) {
  // On a low page the foot of the picture goes, never his head.
  const k = Math.max(size.w / 1440, size.h / 810), left = (size.w - 1440 * k) / 2, cover: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0" };
  return <><img src={PICTURES["won.dark"]!.url} alt="" style={cover} /><img src={PICTURES["won"]!.url} alt="" className="won-light" style={{ ...cover, "--x": `${left + FIRST.x * k}px`, "--y": `${FIRST.y * k}px`, "--far": `${FIRST.far * k}px` } as CSSProperties} /></>;
}

export function WonPage(props: { readonly size: Size; readonly phone: boolean; readonly act: number; readonly o: Observation; readonly step: Exclude<Step, "page">; readonly moves: boolean }) {
  const { o, step, moves, size } = props, to = (s: Step) => go(o, s);
  useEffect(() => {
    if (step !== "saved") return;
    ends("saved");
    const t = setTimeout(() => to("roofs"), HOLDS);
    return () => clearTimeout(t);
  }, [step]);
  useEffect(() => {
    if (step !== "roofs") return;
    ends("roofs");
    // The desk stands there at once when its turn comes.
    for (const name of ["hands.1", "hands.2", "hands.3", "hands.held"]) new Image().src = PICTURES[name]!.url;
    // House after house, each a little further off.
    const t = Array.from({ length: 9 }, (_, i) => setTimeout(() => passes(i), (i * RUNS) / 9));
    t.push(setTimeout(() => to("held"), (moves ? RUNS : 0) + STANDS));
    return () => t.forEach(clearTimeout);
  }, [step]);
  return (
    <Page act={props.act} region="ending">
      <style>{CSS}</style>
      {step === "saved" ? <><Saved size={size} basket={(o as Tried).brings?.at(-1) === "basket"} /><button type="button" className="i-bare" aria-label="On" data-move-on="won" onClick={() => to("roofs")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} /></> : step === "roofs" ? <><Roofs size={size} /><button type="button" className="i-bare" aria-label="On to the last house" data-move-on="won" onClick={() => to("held")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} /></> : <LastHouse size={size} phone={props.phone} step={step} moves={moves} onStep={to} />}
    </Page>
  );
}
