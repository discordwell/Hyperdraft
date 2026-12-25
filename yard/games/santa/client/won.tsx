// The night is won (under.md, "How it ends"): his basket tips over and the light runs back over all the roofs, then the last house (wonhouse.tsx),
// and then the page with everybody's windows (dawn.tsx). There is no word in it, on the page or on a button.

import { useEffect, useMemo, useSyncExternalStore } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import type { Past } from "../../../packages/shell/src/session/past.ts";
import { say, wakes } from "./audio.ts";
import type { Size } from "./ink.tsx";
import { Page } from "./ink.tsx";
import { row } from "./lastroof.tsx";
import { PICTURES } from "./painted.ts";
import { Scene, over } from "./places.tsx";
import { INK } from "./skin.tsx";
import { LastHouse } from "./wonhouse.tsx";

/** The light goes home; the present is in his hand; it stands on the desk; the lights come on; the fingers move; and the page after it. */
export type Step = "roofs" | "held" | "set" | "on" | "types" | "page";

// How far who won has come, for this end alone: a page drawn anew (a phone turned) goes on where it was.
let now: { readonly end: string; readonly step: Step } = { end: "", step: "roofs" };
const heard = new Set<() => void>(), hear = (f: () => void): (() => void) => (heard.add(f), () => void heard.delete(f)), read = () => now;
const endOf = (o: Observation): string => JSON.stringify([o.run.day, o.run.hp, o.run.deck.map((c) => c.uid)]);
function go(o: Observation, step: Step): void {
  now = { end: endOf(o), step };
  wakes(step === "on" || step === "types" || step === "page");
  for (const f of heard) f();
}
/** How many nights this browser has won, on either difficulty: so many lines more has his list (content/levels.ts). */
export const nightsWon = ({ streaks }: Past): number => streaks.regular.wins + streaks.hard.wins;
/** Where the end of a night stands; `page` for everything but a night just won. */
export function useWon(o: Observation | null): Step {
  const { end, step } = useSyncExternalStore(hear, read, read);
  return o?.screen.view !== "over" || o.screen.result !== "won" ? "page" : end === endOf(o) ? step : "roofs";
}

/** How long the light runs from the basket to the last house in the west, and how long the yellow world then stands, in ms. */
const RUNS = 2600, STANDS = 2200;
// The shell's own sign says UNDO, and there is no word here.
const CSS = `
[data-control="undo"] { visibility: hidden !important; }
.won-roofs .burns { opacity: 0; }
.won-roofs[data-still] .burns, .won-roofs[data-still] .stream { opacity: 1; animation: none; }
.won-roofs .burns { animation: won-on 1ms both; }
.won-roofs .stream { animation: won-stream ${RUNS}ms cubic-bezier(.3,.1,.6,1) both; }
@keyframes won-on { to { opacity: 1; } }
@keyframes won-stream { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
`;
const ROWS = [[250, 34, 11, INK.sky, INK.room, INK.night, 2], [345, 48, 12, INK.sky, INK.room, INK.night, 2.6], [465, 66, 13, INK.mid, INK.sky, INK.room, 3.2], [610, 88, 14, INK.mid, INK.sky, INK.room, 4]] as const;
/** From the rim of the basket on his back, over the gables, out of the picture to the left. */
const STREAMS = [[1160, 300], [1190, 420], [1130, 545]].map(([x, y], s) => `M1212 352L1186 330L${x} ${y}${Array.from({ length: 26 }, (_, i) => `L${x! - (i + 1) * 47} ${y! + (i % 2 === 0 ? -26 - s * 5 : 6) + Math.sin(i * 1.7 + s) * 10}`).join("")}`);

/** The whole world from the last roof: what was dark goes yellow, from where he sits to the edge of the picture. */
function Roofs({ size, moves }: { readonly size: Size; readonly moves: boolean }) {
  const { k, at } = over(size), painted = PICTURES["won"], him = PICTURES["list.rest"], he = PICTURES["santa.rest"];
  const world = useMemo(() => ROWS.map(([y, s, seed, roof, shade, wall, line]) => `<path d="M-10 ${y}C300 ${y - 26} 900 ${y + 12} 1450 ${y - 10}V810H-10Z" fill="${roof}" stroke-width="${line}"/>${row(-30, 1470, y + 6, s, seed, roof, shade, wall, line, (x) => Math.max(120, ((1230 - x) / 1230) * RUNS * 0.94))}`).join(""), []);
  const stands = (p: typeof him, x: number, feet: number, h: number, flip: boolean) => p !== undefined && <img src={p.url} alt="" style={{ position: "absolute", ...at(x - ((p.foot ?? 0.5) * h * p.w) / p.h, feet - h), width: (h * k * p.w) / p.h, height: h * k, maxWidth: "none", ...(flip ? { transform: "scaleX(-1)" } : {}) }} />;
  if (painted !== undefined) return <img src={painted.url} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />;
  return (
    <div className="won-roofs" data-still={moves ? undefined : ""}>
      <Scene size={size}>
        <rect width="1440" height="810" fill={INK.night} />{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 397) % 1440} cy={(i * 83) % 190} r={1.4 + (i % 3) * 0.6} fill={INK.ice} />)}
        <g stroke={INK.ink} strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: world }} />
        <g fill="none" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="1 1">{STREAMS.map((d) => <path key={`k${d}`} d={d} pathLength={1} className="stream" stroke={INK.ink} strokeWidth="20" />)}{STREAMS.map((d) => <path key={d} d={d} pathLength={1} className="stream" stroke={INK.light} strokeWidth="11" />)}</g>
        <path d="M-10 716H1450V810H-10Z" fill="#33425f" stroke={INK.ink} strokeWidth="5" />{Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${i * 62 - 4} 728V712Q${i * 62 + 28} 702 ${i * 62 + 62} 711V728Z`} fill={INK.grey} stroke={INK.ink} strokeWidth="4" />)}
      </Scene>
      {stands(he, 830, 716, 300, true)}{stands(him, 1190, 722, 430, false)}
    </div>
  );
}

export function WonPage(props: { readonly size: Size; readonly phone: boolean; readonly act: number; readonly o: Observation; readonly step: Exclude<Step, "page">; readonly moves: boolean }) {
  const { o, step, moves, size } = props, to = (s: Step) => go(o, s);
  useEffect(() => {
    if (step !== "roofs") return;
    wakes(false);
    // House after house, each a little further off.
    const t = Array.from({ length: 9 }, (_, i) => setTimeout(() => say({ sound: "window.lit", rate: 1 + (i % 4) * 0.06, gain: -3 - i }), (i * RUNS) / 9));
    t.push(setTimeout(() => to("held"), (moves ? RUNS : 0) + STANDS));
    return () => t.forEach(clearTimeout);
  }, [step]);
  return (
    <Page act={props.act} region="ending">
      <style>{CSS}</style>
      {step === "roofs" ? <><Roofs size={size} moves={moves} /><button type="button" className="i-bare" aria-label="On to the last house" data-move-on="won" onClick={() => to("held")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} /></> : <LastHouse size={size} step={step} moves={moves} onStep={to} />}
    </Page>
  );
}
