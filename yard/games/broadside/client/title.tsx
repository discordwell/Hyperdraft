// The title: the name, the ways to begin and to go on, on each a sign and one line of what it is, and nothing told (own.md; the lead,
// 2026-12-23). Behind it both ships as the game has them (play.tsx). It is drawn in Node too, before
// the script has come, so nothing here reads the window while it renders, and its buttons stand there then as they do after:
// a press is kept, and one sees that it was (packages/shell/src/app/early.ts). No orange on black, here or anywhere in the game: what is pressed first is as pale as what is hers (the
// owner, by the lead, 2026-12-23). The colours are the look's: play/grid/pieces/palette.js, by theme.ts.
// The look of it is all in CSS below: the plates say nothing of themselves but their classes, and the signs are drawn in classes too.

import type { KeyboardEvent, MouseEvent, PointerEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { RECORD_NOTICE } from "../../../packages/protocol/src/runlog/words.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Difficulty, ViewProps } from "../../../packages/shell/src/game.ts";
import type { PressAt } from "../../../packages/shell/src/ui/again.ts";
import { isAgain } from "../../../packages/shell/src/ui/again.ts";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import type { Shape } from "./engine.ts";
import { TUTORIAL } from "./engine.ts";
import { lastHere } from "./last.ts";
import { INK } from "../play/grid/pieces/palette.js";
import { plate } from "../play/grid/pieces/plate.js";
import { placeOf, savedRun } from "./saved.ts";
import { MENU } from "./window.ts";

const CSS = `
.sa-title{position:absolute;inset:0;color:var(--game-white)}
.sa-title .sa-in{position:absolute;inset:0;padding:clamp(10px,5vh,52px) clamp(16px,5vw,90px);display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;gap:clamp(6px,2vh,20px);box-sizing:border-box}
.sa-title h1{font:700 clamp(44px,14vh,132px)/.9 var(--font-display);margin:0;letter-spacing:normal;text-transform:none}
.sa-title p{margin:0;line-height:1.35}
.sa-title .sa-go{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(6px,.7vw,12px);width:clamp(520px,49vw,900px);max-width:100%}
/* The plates. Their size never follows what they say: the two faces of a way lie in one place, and the one that is not said is only not seen. */
.sa-title button{text-transform:none;letter-spacing:normal;text-align:left;border:1px solid;color:var(--game-white);--plate:var(--game-sea);--lit:var(--game-line);--seam:var(--game-line);--cut:clamp(9px,.85vw,15px)}
${plate(".sa-title button")}
/* A slab, so thick: under the face one sees its lower edge, in the light of the seam, and under a press it goes in by as much (gpt-6.3-astra's, 2026-12-24). It takes no room, and what was pressed at its upper edge stays pressed. */
.sa-title button{--thick:4px;position:relative;box-shadow:0 var(--thick) var(--seam);transition:translate .06s,box-shadow .06s}
.sa-title button:active:not(:disabled){translate:0 var(--thick);box-shadow:none;filter:brightness(1.25)}
.sa-title button:active::after{content:"";position:absolute;inset:calc(var(--thick)*-1 - 1px) 0 0}
.sa-title .sa-go button{display:grid;padding:clamp(7px,.8vw,14px) clamp(10px,1vw,18px)}
.sa-title .sa-face{grid-area:1/1;display:grid;gap:clamp(1px,.3vw,5px);align-content:start}
.sa-title .sa-sure{align-content:center}
.sa-title .sa-go b{font:700 clamp(20px,1.75vw,32px)/1.05 var(--font-display)}
.sa-title .sa-go small{font:500 clamp(14px,1vw,18px)/1.25 var(--font-body)}
.sa-title .sa-sign{display:block;width:100%;height:auto;aspect-ratio:220/44;margin-bottom:clamp(2px,.4vw,8px)}
.sa-title .sa-first{--plate:var(--game-first);--lit:#fff;--seam:var(--game-pale);color:var(--game-dark)}
/* With a run to go on with that is what is there to press: as wide as the three together. */
.sa-title .sa-go [data-control=continue]{grid-column:1/-1;--cut:clamp(12px,1.2vw,20px);padding:clamp(7px,1vw,18px) clamp(14px,1.4vw,26px)}
.sa-title [data-control=continue] .sa-face{grid-template-columns:auto 1fr;align-items:baseline;column-gap:clamp(12px,1.4vw,26px)}
.sa-title [data-control=continue] b{font-size:clamp(28px,3vw,54px)}
.sa-title [data-control=continue] small{font-size:clamp(16px,1.35vw,24px)}
/* Asked a second time, for it takes the saved run: his red, which is on this page only what costs her something. */
.sa-title .sa-sure,.sa-title [data-asks] .sa-face:not(.sa-sure){visibility:hidden}
.sa-title [data-asks] .sa-sure{visibility:visible}
.sa-title .sa-go [data-asks],.sa-title .sa-go [data-asks]:hover:not(:disabled){--plate:${INK.himToo};--lit:${INK.himEdge};--seam:${INK.himEdge};color:#fff}
/* The signs: his ship from above and where he looks, and a hand on a card. */
.sa-sign .his{fill:${INK.foe}}.sa-sign .his2{fill:${INK.himToo}}.sa-sign .pit{fill:${INK.himDark}}
.sa-sign .then{fill:${INK.himPane};fill-opacity:.34;stroke:${INK.himEdge};stroke-width:1.5;stroke-dasharray:5 3}
.sa-sign .card{fill:${INK.craft}}.sa-sign .card2{fill:${INK.escort}}.sa-sign .hers{fill:${INK.hers}}.sa-sign .hers2{fill:${INK.hersSide}}
.sa-sign .way{fill:none;stroke:${INK.hersMark};stroke-width:2;stroke-dasharray:5 4}.sa-sign .open{fill:${INK.hersMark}}.sa-sign .hand{fill:${INK.herEdge};stroke:${INK.herDark};stroke-width:1.5;stroke-linejoin:round}
.sa-first .then{stroke:${INK.him}}.sa-first .way{stroke:${INK.craft}}.sa-first .hull{fill:${INK.herToo}}.sa-first .hull2{fill:${INK.herSide}}
/* What is not a way to begin is smaller, and stands under them. */
.sa-title .sa-foot{display:flex;align-items:center;gap:clamp(10px,1.2vw,20px);min-height:44px;max-width:clamp(520px,49vw,900px)}
.sa-title .sa-foot button{font:600 clamp(16px,1.05vw,18px)/1.1 var(--font-display);padding:8px 14px;min-height:40px;--plate:var(--game-deep);--cut:8px;flex:none}
.sa-title .sa-say{font-size:clamp(14px,1vw,16px)}
@media (max-height:480px){
/* All of it stands clear of the two ships and of the freighters: her bow lies beside Continue, so that is shorter than the row under it. */
.sa-title .sa-in{padding:6px 16px;gap:5px}.sa-title h1{font-size:40px}.sa-title :is(.sa-go,.sa-foot){width:480px}
.sa-title .sa-go button{padding-block:6px}.sa-title .sa-go small{line-height:1.2}.sa-title .sa-sign{width:115px}
.sa-title .sa-go [data-control=continue]{margin-right:40px}.sa-title:has([data-control=continue]) h1{font-size:34px}
.sa-title button{--thick:3px}.sa-title .sa-foot button{min-height:44px}
}
.sa-title.sa-leaves{pointer-events:none;animation:sa-leaves .3s ease-out forwards}
@keyframes sa-leaves{to{opacity:0}}
[data-early] button{opacity:1!important;cursor:pointer}
[data-early] [data-kept-press]{outline:3px solid var(--game-blue);outline-offset:2px}
`;

/** His ship from above, going to the right, and where it will lie in so many turns: that far he looks. */
const HULL = "M0 13L5 9H36L50 17V27L36 35H5L0 31Z";
const Looks = ({ far }: { readonly far: number }) => (
  <svg className="sa-sign" viewBox="0 0 220 44" aria-hidden="true">
    <path className="his" d="M0 13L5 9H36L50 17V22H0Z" />
    <path className="his2" d="M0 22H50V27L36 35H5L0 31Z" />
    <path className="pit" d="M8 12H15V18H8ZM18 12H25V18H18ZM28 12H35V18H28ZM8 26H15V32H8ZM18 26H25V32H18ZM28 26H35V32H28Z" />
    {Array.from({ length: far }, (_, i) => <path key={i} className="then" d={HULL} transform={`translate(${(i + 1) * 56} 0)`} />)}
  </svg>
);
/** A card under a hand, and the way it goes onto a bay of hers. */
const Hand = () => (
  <svg className="sa-sign" viewBox="0 0 220 44" aria-hidden="true">
    <path className="card" d="M2 2H34L38 6V42H6L2 38Z" />
    <path className="card2" d="M2 26H38V42H6L2 38Z" />
    <path className="hers" d="M9 9L31 15L9 21L13 15Z" />
    <path className="way" d="M58 15H176" />
    <g transform="translate(168 0)">
      <path className="hers hull" d="M0 13L5 9H36L50 17V22H0Z" />
      <path className="hers2 hull2" d="M0 22H50V27L36 35H5L0 31Z" />
      <path className="pit" d="M18 12H25V18H18ZM28 12H35V18H28ZM8 26H15V32H8ZM18 26H25V32H18ZM28 26H35V32H28Z" />
      <path className="open" d="M8 12H15V18H8Z" />
    </g>
    <path className="hand" d="M25 17H31V28L45 31V37L41 43H29L19 33L22 29L25 31Z" />
  </svg>
);

/**
 * The ways to begin, one press each. The owner, 2026-12-24, for every game: "general rule instead of the hard/easy start where you have to
 * click new game and then difficulty every game should have a "Regular" and a "Hard" difficulty options, as well as a tutorial that you can
 * click on". The two lines are the lead's words, 2026-12-23; they are true of play/grid/shadow/page.js `thinks`.
 */
const WAYS = [
  { v: "regular", label: "Regular", line: "He looks one turn ahead.", far: 1 },
  { v: "hard", label: "Hard", line: "He looks as far ahead as you do.", far: 3 },
] as const satisfies readonly { readonly v: Difficulty; readonly label: string; readonly line: string; readonly far: number }[];

const Face = ({ sign, name, line, more = "" }: { readonly sign?: ReactNode; readonly name: string; readonly line: ReactNode; readonly more?: string }) => (
  <span className={`sa-face${more}`}>
    {sign}
    <b>{name}</b>
    <small>{line}</small>
  </span>
);

/** How long the pointer may be away before a way that asks a second time is as it was, in ms: it must not go while somebody reads it (the lead, 2026-12-24: "five seconds at least"). */
const AWAY_MS = 5000;

/**
 * A new run that takes the place of the saved one is asked for twice, in one place: the first press has the button say what is given up, and
 * a second one begins. It is as it was after Escape, a press anywhere else, or once the pointer has been away for a while; and the second
 * press of a double click, or of a key held down, is none.
 */
function useSure(begin: (v: Difficulty) => void) {
  const [sure, setSure] = useState<Difficulty | null>(null);
  const first = useRef<PressAt>({ x: 0, y: 0, at: 0 });
  const away = useRef(0);
  const back = (): void => setSure(null);
  useEffect(() => {
    if (sure === null) return;
    const key = (e: globalThis.KeyboardEvent): void => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      back();
    };
    const press = (e: Event): void => {
      if ((e.target as Element).closest?.("[data-asks]") == null) back();
    };
    window.addEventListener("keydown", key, true);
    window.addEventListener("pointerdown", press, true);
    return () => {
      clearTimeout(away.current);
      window.removeEventListener("keydown", key, true);
      window.removeEventListener("pointerdown", press, true);
    };
  }, [sure]);
  return (v: Difficulty) => ({
    "data-asks": sure === v ? "" : undefined,
    onClick(e: MouseEvent) {
      const at = { x: e.clientX, y: e.clientY, at: e.timeStamp };
      if (sure !== v) {
        first.current = at;
        setSure(v);
      } else if (!isAgain(first.current, at)) begin(v);
    },
    onKeyDown: (e: KeyboardEvent) => void (e.repeat && e.preventDefault()),
    onBlur: back,
    onPointerEnter: () => clearTimeout(away.current),
    onPointerLeave(e: PointerEvent) {
      clearTimeout(away.current);
      if (sure === v && e.pointerType === "mouse") away.current = window.setTimeout(back, AWAY_MS);
    },
  });
}

export function Title({ model, send }: ViewProps<Shape>) {
  const store = useStore();
  const { words } = store.game;
  const { save } = model.shell;
  const saved = save.kind === "ok";
  /** What is pressed first, and nothing else is lit: the saved run, else as hard as the last one was, else the tutorial. */
  const lit = saved ? "continue" : (model.last ?? "tutorial");
  useLayoutEffect(() => {
    const last = model.last ?? lastHere();
    if (last !== model.last) send({ kind: "local", msg: last });
  }, [model.last, send]);
  /** Where the saved run stands. It has its line from the first, for the page before the script does not know it yet. */
  const [place, setPlace] = useState("");
  useEffect(() => {
    const run = saved ? savedRun(store.game as never) : null;
    setPlace(run === null ? "" : placeOf(run));
  }, [store, saved]);
  const start = (difficulty: Difficulty): void => send({ kind: "newRun", difficulty, variant: null });
  const asks = useSure(start);
  /** A run that is won is over: a new one gives up nothing. */
  const gives = saved && save.won !== true;
  // When a run begins the words go out over the ship that stays (play.tsx): what React takes away at once is left there as a picture of itself.
  const page = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const at = page.current!;
    const over = at.parentElement;
    return () => {
      const last = at.cloneNode(true) as HTMLElement;
      for (const e of [last, ...last.querySelectorAll<HTMLElement>("*")]) for (const k of Object.keys(e.dataset)) delete e.dataset[k];
      last.classList.add("sa-leaves");
      last.inert = true;
      last.addEventListener("animationend", () => last.remove());
      if (over?.isConnected) over.append(last);
    };
  }, []);
  return (
    <div className="sa-title" data-region="title" ref={page}>
      <style>{CSS}</style>
      <div className="sa-in">
        <h1>{words.title}</h1>
        <div className="sa-go">
          {saved && (
            <button type="button" className="sa-first" data-control="continue" onClick={() => send({ kind: "continue" })}>
              <Face name={save.won === true ? "See the end again" : "Continue"} line={place || "\u00a0"} />
            </button>
          )}
          {WAYS.map(({ v, label, line, far }) => (
            <button key={v} type="button" className={lit === v ? "sa-first" : ""} data-control={`new-${v}`} {...(gives ? asks(v) : { onClick: () => start(v) })}>
              <Face sign={<Looks far={far} />} name={label} line={line} />
              {gives && <Face more=" sa-sure" name={`Begin on ${label}?`} line={<>This ends the saved run:<br />{place}.<br />Press again to begin.</>} />}
            </button>
          ))}
          <button type="button" className={lit === "tutorial" ? "sa-first" : ""} data-control="tutorial" onClick={() => send({ kind: "start", name: TUTORIAL })}>
            <Face sign={<Hand />} name="Tutorial" line="Seven lessons, five minutes." />
          </button>
        </div>
        {save.kind === "stale" && <SaveRefused save={save} />}
        <div className="sa-foot">
          <button type="button" data-control="settings" onClick={() => send({ kind: "drawer", open: MENU })}>Settings</button>
          <p className="sa-say">{store.recordNotice && RECORD_NOTICE}</p>
        </div>
      </div>
    </div>
  );
}
