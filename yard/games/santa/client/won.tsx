// The night is won (under.md, "How it ends"): Santa Claude pulls him back up by the hand; his basket lies there empty and the windows go on over the whole valley, then the last house (wonhouse.tsx),
// and then the page with everybody's windows (dawn.tsx). There is no word in it, on the page or on a button.

import type { CSSProperties } from "react";
import { useEffect, useSyncExternalStore } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { ends, passes } from "./audio.ts";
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
.won-light { clip-path: circle(var(--far) at var(--x) var(--y)); }
@media (prefers-reduced-motion: no-preference) { .won-light { animation: won-runs ${RUNS}ms cubic-bezier(.35,.1,.75,.8) both; } }
@keyframes won-runs { from { clip-path: circle(0px at var(--x) var(--y)); } }
`;
/** On 1440 by 810: where the first window goes on, below his feet, and how far it is from there to the last one of the picture. */
const FIRST = { x: 1300, y: 720, far: 1420 };

/** He fell over the gutter, and Santa Claude has him by the hand (a reader of the breaks, 2026-12-27: how the two came to sit side by side was missing). */
const Saved = ({ size }: { readonly size: Size }) => <img src={PICTURES["saved"]!.url} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: size.w / size.h > 1.9 ? "50% 38%" : "50% 50%" }} />;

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
      {step === "saved" ? <><Saved size={size} /><button type="button" className="i-bare" aria-label="On" data-move-on="won" onClick={() => to("roofs")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} /></> : step === "roofs" ? <><Roofs size={size} /><button type="button" className="i-bare" aria-label="On to the last house" data-move-on="won" onClick={() => to("held")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} /></> : <LastHouse size={size} step={step} moves={moves} onStep={to} />}
    </Page>
  );
}
