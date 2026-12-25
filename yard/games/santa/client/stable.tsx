// The stable, before the first house: the four that can pull, each at the half door of its stall, with what it does under it. The one pointed at
// steps up to its door; the one pressed pulls.

import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { Puller, Size } from "./ink.tsx";
import { Page, PULLERS, Reindeer, pullerSize, rnd } from "./ink.tsx";
import { painted } from "./painted.ts";
import { Painting, Scene } from "./places.tsx";

export type Pulls = { readonly id: string; readonly name: string; readonly text: string; readonly key: ActionKey | null };
/** What is offered is the four of the stable, or some of them. */
export const isStable = (things: readonly { readonly relic: string }[]): boolean => things.length > 0 && things.every((t) => PULLERS.includes(t.relic as Puller));

const CSS = `
.i-page button.s-stall { position: absolute; display: flex; flex-direction: column; justify-content: flex-start; align-items: stretch; text-align: left; }
.s-stall .s-beast { transition: transform 260ms cubic-bezier(.3,.8,.4,1); transform-box: fill-box; }
.s-stall .i-note { transition: transform 110ms, box-shadow 110ms; }
.i-page button.s-stall:hover .s-beast, .i-page button.s-stall:focus-visible .s-beast { transform: translate(9px, 7px) scale(1.09); }
.i-page button.s-stall:hover .i-note { transform: translate(-1px, -4px); box-shadow: 8px 11px 0 var(--k); }
@keyframes s-breath { 0%, 60% { opacity: 0; transform: none; } 72% { opacity: .9; } 100% { opacity: 0; transform: translate(16px, -12px) scale(1.5); } }
`;

/** How much of a stall's height is left out at its top on a phone, where a painted beast would stand small under it. */
const LOW = 100;
/** One stall, 320 by 430: dark behind, straw on the floor, and the half door before the legs. */
function Stall(props: { readonly who: Puller; readonly moves: boolean; readonly i: number; readonly cut: number }) {
  const { who, i, cut } = props, whole = painted(`reindeer.${who}`) !== null, big = (whole ? { haiku: 1.75, sonnet: 1.85, opus: 1.62, fable: 1.78 } : { haiku: 2.5, sonnet: 2.45, opus: 2.05, fable: 2.2 })[who], x = whole ? 156 : 160 - 16 * big * pullerSize(who);
  return (
    <>
      <path d={`M6 ${36 + cut}Q160 ${cut - 26} 314 ${36 + cut}V430H6Z`} fill="var(--k)" /><path d={`M24 ${48 + cut}Q160 ${cut - 4} 296 ${48 + cut}V430H24Z`} fill="var(--spent)" /><path d="M24 336H296V430H24Z" fill="var(--board-2)" />{Array.from({ length: 16 }, (_, k) => <path key={k} d={`M${34 + rnd(who, k) * 240} ${344 + rnd(who, k + 20) * 40}l${8 + rnd(who, k + 40) * 16} ${-7 + rnd(who, k + 60) * 10}`} stroke="var(--wicker)" strokeWidth="4" strokeLinecap="round" />)}
      <g transform={`translate(${x} ${whole ? 412 : 392}) scale(${big})`}><g className="s-beast"><Reindeer who={who} /></g></g>
      {props.moves && !whole && <path d="M262 176c14 -8 24 -2 26 8c12 2 10 16 -2 16h-22c-12 -2 -14 -18 -2 -24Z" fill="var(--sheet)" opacity="0" style={{ animation: `s-breath 4.2s ${i * 1.05}s linear infinite`, transformBox: "fill-box" }} />}
      {/* Painted it is seen whole, and the half door stands open. */}
      {whole ? <path d="M6 326L-10 338V446L6 430Z" fill="var(--fir)" stroke="var(--k)" strokeWidth="5" /> : <><path d="M10 326H310V430H10Z" fill="var(--fir)" stroke="var(--k)" strokeWidth="6" /><path d="M226 329H307V427H226Z" fill="var(--fir-2)" /><path d="M10 350H310M10 404H310M24 404L292 350" stroke="var(--k)" strokeWidth="5" /><path d="M292 372h22v14h-22Z" fill="var(--sack)" stroke="var(--k)" strokeWidth="4" /></>}
    </>
  );
}

export function StablePage(props: { readonly size: Size; readonly phone: boolean; readonly act: number; readonly moves: boolean; readonly of: readonly Pulls[]; readonly none: ActionKey | null; readonly again: boolean }) {
  const { size, phone, of } = props, bar = phone ? 48 : 36, edge = phone ? 12 : size.w * 0.035, gap = phone ? 10 : size.w * 0.016, w = (size.w - 2 * edge - gap * (of.length - 1)) / of.length, top = bar + (phone ? 46 : 92), high = size.h - top - (phone ? 118 : 178), cut = phone && painted("reindeer.opus") !== null ? LOW : 0, k = Math.min(w / 320, high / (430 - cut));
  return (
    <Page act={props.act} region="reward">
      <style>{CSS}</style>
      <Scene size={size}>{painted("stable") !== null ? <Painting url={painted("stable")!} /> : <><rect width="1440" height="810" fill="var(--board)" />{Array.from({ length: 25 }, (_, i) => <path key={i} d={`M${20 + i * 60} 0V810`} stroke="var(--k)" strokeWidth="4" />)}{Array.from({ length: 25 }, (_, i) => <path key={i} d={`M${48 + i * 60} ${rnd("stall", i) * 500}v${60 + rnd("stall", i + 30) * 160}`} stroke="var(--k)" strokeWidth="2" />)}<path d="M0 118H1440V146H0Z" fill="var(--board-2)" stroke="var(--k)" strokeWidth="6" /><path d="M0 612H1440V810H0Z" fill="var(--board-2)" stroke="var(--k)" strokeWidth="6" />{Array.from({ length: 60 }, (_, i) => <path key={i} d={`M${rnd("straw", i) * 1440} ${626 + rnd("straw", i + 70) * 170}l${10 + rnd("straw", i + 140) * 26} ${-8 + rnd("straw", i + 210) * 14}`} stroke="var(--wicker)" strokeWidth="4" strokeLinecap="round" />)}</>}</Scene>
      <h1 className="display" style={{ position: "absolute", left: edge, top: bar + (phone ? 6 : 18), margin: 0, fontSize: phone ? 30 : 62, lineHeight: 1, textShadow: "3px 3px 0 var(--k), -1px -1px 0 var(--k)" }}>{props.again ? "Who pulls as well?" : "Who pulls tonight?"}</h1>
      {props.none !== null && <ActionButton actionKey={props.none} className="i-press" moveOn="leave" attrs={{ "data-quiet": "" }} style={{ position: "absolute", right: edge, top: bar + (phone ? 4 : 20), ...(phone ? { padding: "3px 14px", fontSize: "var(--fs-lg)", minHeight: 36 } : {}) }}>None of them</ActionButton>}
      <div data-region="options">
        {of.map((p, i) => (
          <ActionButton key={p.id} actionKey={p.key} moveOn="relic" className="i-bare s-stall" tip={null} style={{ left: edge + i * (w + gap), top, width: w, bottom: phone ? 8 : 26 }}>
            <svg aria-hidden="true" width={w} height={(430 - cut) * k} viewBox={`0 ${cut} 320 ${430 - cut}`} preserveAspectRatio="xMidYMin meet" style={{ display: "block", overflow: "visible" }} strokeLinejoin="round"><Stall who={p.id as Puller} moves={props.moves} i={i} cut={cut} /></svg>
            <span className="i-note" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: phone ? 112 : 168, boxSizing: "border-box", padding: phone ? "4px 11px" : "12px 20px", overflow: "hidden" }}>
              <span className="display" style={{ display: "block", fontSize: phone ? 21 : 38, lineHeight: 1.1 }}>{p.name}</span>
              <span data-words="rules" style={{ display: "block", fontFamily: "var(--font-body)", fontSize: phone ? "var(--fs-md)" : 20, lineHeight: phone ? 1.18 : 1.28, marginTop: phone ? 0 : 4, whiteSpace: "normal" }}>{p.text}</span>
            </span>
          </ActionButton>
        ))}
      </div>
    </Page>
  );
}
