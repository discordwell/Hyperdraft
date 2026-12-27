// The title: the name, the ways to begin and to go on, on each a sign and one line of what it is, and nothing told (own.md; the lead,
// 2026-12-23). The ways are the shell's, as on every game's title: what each does, what it asks first and which is lit (docs/yard/shell/starts.md);
// here is how they look. Behind it both ships as the game has them (play.tsx). It is drawn in Node too, before
// the script has come, so nothing here reads the window while it renders, and its buttons stand there then as they do after:
// a press is kept, and one sees that it was (packages/shell/src/app/early.ts). No orange on black, here or anywhere in the game: what is pressed first is as pale as what is hers (the
// owner, by the lead, 2026-12-23). The colours are the look's: play/grid/pieces/palette.js, by theme.ts.
// The look of it is all in CSS below: the plates say nothing of themselves but their classes, and the signs are drawn in classes too.

import type { ReactNode } from "react";
import { useLayoutEffect, useMemo, useRef } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { RecordNotice } from "../../../packages/shell/src/app/NewRun.tsx";
import type { Way } from "../../../packages/shell/src/app/Starts.tsx";
import { StartLine, useStarts } from "../../../packages/shell/src/app/Starts.tsx";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { LastRuns } from "../../../packages/shell/src/ui/Past.tsx";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import { Drawn, SoundButton } from "../../../packages/shell/src/ui/Sound.tsx";
import type { Shape } from "./engine.ts";
import { DRAWN } from "../play/grid/board/drawn.js";
import { lettered } from "../play/grid/board/letters.js";
import { INK } from "../play/grid/pieces/palette.js";
import { plate } from "../play/grid/pieces/plate.js";
import { placeOf, savedRun } from "./saved.ts";
import { MENU } from "./window.ts";

const CSS = lettered(`
.sa-title{position:absolute;inset:0;color:var(--game-white)}
.sa-title .sa-in{position:absolute;inset:0;padding:clamp(10px,5vh,52px) clamp(16px,5vw,90px);display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;gap:clamp(6px,2vh,20px);box-sizing:border-box}
.sa-title h1{font:700 clamp(44px,14vh,132px)/.9 var(--font-display);margin:0;letter-spacing:normal;text-transform:none}
.sa-title p{margin:0;line-height:1.35}
.sa-title .sa-flat{max-width:min(100%,clamp(480px,49vw,900px));font-size:clamp(18px,1.5vw,26px);text-wrap:pretty}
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
/* The owner's clause is longer than the line beside it by a letter and a half: set so much closer it is one line wherever that is one, and the plate no higher for it. */
@media (min-height:481px){.sa-title .sa-regular .sa-face:not(.sa-sure) small{letter-spacing:-.021em}}
.sa-title .sa-sign{display:block;width:100%;height:auto;aspect-ratio:220/44;margin-bottom:clamp(2px,.4vw,8px)}
.sa-title :is(.sa-on,[data-lit]){--plate:var(--game-first);--lit:#fff;--seam:var(--game-pale);color:var(--game-dark)}
/* With a run to go on with that is what is there to press: as wide as the three together. */
.sa-title .sa-go .sa-wide{grid-column:1/-1;--cut:clamp(12px,1.2vw,20px);padding:clamp(7px,1vw,18px) clamp(14px,1.4vw,26px)}
.sa-title .sa-wide .sa-face{grid-template-columns:auto 1fr;align-items:baseline;column-gap:clamp(12px,1.4vw,26px)}
.sa-title .sa-wide b{font-size:clamp(28px,3vw,54px)}
.sa-title .sa-wide small{font-size:clamp(16px,1.35vw,24px)}
/* Asked a second time, for it takes the saved run: red, which here as in a fight is only what costs something. */
.sa-title .sa-sure,.sa-title [data-asking] .sa-face:not(.sa-sure){visibility:hidden}
.sa-title [data-asking] .sa-sure{visibility:visible}
.sa-title .sa-go [data-asking],.sa-title .sa-go [data-asking]:hover:not(:disabled){--plate:color-mix(in srgb,${INK.harm} 52%,${INK.space});--lit:${INK.harm};--seam:${INK.harm};color:#fff}
/* The signs: his ship from above and where he looks, and a hand on a card. */
.sa-sign .his{fill:${INK.foe}}.sa-sign .his2{fill:${INK.himToo}}.sa-sign .pit{fill:${INK.himDark}}
.sa-sign .then{fill:${INK.foe};fill-opacity:.4;stroke:${INK.foeMark};stroke-width:1.5}
.sa-sign .card{fill:${INK.craft}}.sa-sign .card2{fill:${INK.escort}}.sa-sign .hers{fill:${INK.hers}}.sa-sign .hers2{fill:${INK.hersSide}}
.sa-sign .way{fill:none;stroke:${INK.hersMark};stroke-width:2;stroke-dasharray:5 4}.sa-sign .open{fill:${INK.hersMark}}.sa-sign .hand{fill:${INK.herEdge};stroke:${INK.herDark};stroke-width:1.5;stroke-linejoin:round}
[data-lit] .then{stroke:${INK.him}}[data-lit] .way{stroke:${INK.craft}}[data-lit] .hull{fill:${INK.herToo}}[data-lit] .hull2{fill:${INK.herSide}}
/* What is not a way to begin is smaller, and stands under them. */
.sa-title .sa-foot{display:flex;align-items:center;gap:clamp(10px,1.2vw,20px);min-height:44px;max-width:clamp(520px,49vw,900px)}
.sa-title .sa-foot button{font:600 clamp(16px,1.05vw,18px)/1.1 var(--font-display);padding:8px 14px;min-height:40px;--plate:var(--game-deep);--cut:8px;flex:none}
.sa-title .sa-foot .sa-horn{padding:0 11px}.sa-horn .a{fill:currentColor}.sa-horn .b{fill:currentColor;fill-opacity:.62}
.sa-title [data-region=record-notice]{font-size:clamp(14px,1vw,16px)}
@media (max-height:480px){
/* All of it stands clear of the two ships and of the freighters: her bow lies beside Continue, so that is shorter than the row under it. */
.sa-title .sa-in{padding:6px 16px;gap:5px}.sa-title h1{font-size:40px}.sa-title :is(.sa-go,.sa-foot){width:480px}
.sa-title .sa-go button{padding-block:6px}.sa-title .sa-go small{line-height:1.2}.sa-title .sa-sure small{min-height:4.8em/* four lines, which the longest question has */}.sa-title .sa-sign{width:115px}
.sa-title .sa-go .sa-wide{margin-right:40px}.sa-title:has(.sa-wide) h1{font-size:34px}
:root[data-text] .sa-title:has(.sa-wide) .sa-sign{display:none}/* larger letters need the room, and the words say it all */
.sa-title button{--thick:3px}.sa-title .sa-foot button{min-height:44px}
}
.sa-last{position:absolute;right:clamp(16px,5vw,90px);bottom:clamp(10px,5vh,52px);min-height:44px;display:flex;align-items:center}
@media (max-height:480px){.sa-last{right:16px;bottom:6px}}
.sa-title.sa-leaves{pointer-events:none;animation:sa-leaves .3s ease-out forwards}
/* The shell dims every button of a page that takes no press ([inert], theme/css.ts): here they would all go pale before the words go. */
.sa-title.sa-leaves button{opacity:1!important}
@keyframes sa-leaves{to{opacity:0}}
[data-early] button{opacity:1!important;cursor:pointer}
[data-early] [data-kept-press]{outline:3px solid var(--game-blue);outline-offset:2px}
`);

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

const Face = ({ sign, name, line, more = "" }: { readonly sign?: ReactNode; readonly name: string; readonly line: ReactNode; readonly more?: string }) => (
  <span className={`sa-face${more}`}>
    {sign}
    <b>{name}</b>
    {line}
  </span>
);
/** What the shell gives a way's button, but its explanation: that would open over the name of the game, and the plate says it all. */
const pressed = ({ button }: Way): Way["button"] => Object.fromEntries(Object.entries(button).filter(([is]) => /^(type|onClick|data-(?!tip).*)$/.test(is)));
/** One of the three: its sign, and in the same place what it asks before it takes a saved run. */
const Plate = ({ way, sign }: { readonly way: Way; readonly sign: ReactNode }) => (
  <button {...pressed(way)} className={`sa-${way.id}`} onKeyDown={(e) => void (e.repeat && e.preventDefault())/* a key held down is one press, and no answer */}>
    <Face sign={sign} name={way.word} line={<small>{way.rests}</small>} />
    {way.asks !== null && <Face more=" sa-sure" name={way.word} line={<small role="status">{way.asks}</small>} />}
  </button>
);

/** `flat`: this browser gives no 3D, and all of the game is drawn in it. */
export function Title({ model, send, flat }: ViewProps<Shape> & { readonly flat: boolean }) {
  const store = useStore();
  const { save } = model.shell;
  const { onward, regular, hard, tutorial, ending } = useStarts();
  /** Where a run that is won stood at its end. */
  const won = useMemo(() => (ending === null ? null : savedRun(store.game as never)), [store, ending === null]);
  // When a run begins the words go out over the ship that stays (play.tsx): what React takes away at once is left there as a picture of itself, in which
  // nobody finds the title or a button by its name, and no button is down. So nothing in CSS may go by `data-control`.
  const page = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const at = page.current!;
    const over = at.parentElement;
    return () => {
      const last = at.cloneNode(true) as HTMLElement;
      last.removeAttribute("data-region");
      for (const is of ["data-control", "data-down"]) for (const e of last.querySelectorAll(`[${is}]`)) e.removeAttribute(is);
      last.classList.add("sa-leaves");
      last.inert = true;
      last.addEventListener("animationend", () => last.remove());
      if (over?.isConnected) over.append(last);
    };
  }, []);
  return (
    <>
    <div className="sa-title" data-region="title" ref={page}>
      <style>{CSS}</style>
      <div className="sa-in">
        <h1>{store.game.words.title}</h1>
        {flat && <p className="sa-flat" role="status">This game needs 3D graphics, and this browser can’t draw them. Turn on graphics acceleration in its settings, or try another browser.</p>}
        {!flat && <div className="sa-go">
          {onward !== null && <button {...pressed(onward)} className="sa-wide sa-on"><Face name={onward.word} line={<StartLine way={onward} />} /></button>}
          {ending !== null && <button {...pressed(ending)} className="sa-wide"><Face name="See the end again" line={<small>{won && placeOf(won)}</small>} /></button>}
          <Plate way={regular} sign={<Looks far={1} />} />
          <Plate way={hard} sign={<Looks far={3} />} />
          {tutorial !== null && <Plate way={tutorial} sign={<Hand />} />}
        </div>}
        {save.kind === "stale" && <SaveRefused save={save} />}
        <div className="sa-foot">
          <button type="button" data-control="settings" onClick={() => send({ kind: "drawer", open: MENU })}>Settings</button>
          <SoundButton row own className="sa-horn"><Drawn size={22} box="0 0 32 32" on={DRAWN["sound"]!} off={DRAWN["mute"]!} /></SoundButton>
          <RecordNotice holds style={{ maxWidth: "none", textAlign: "left", textWrap: "wrap" }} />
        </div>
      </div>
    </div>
    {/* The runs that are over, and the way back to one that was kept (road.js, KEEPS). It is not of the page above, whose buttons are all plates, and it is nothing in a browser that never finished a run. */}
    <div className="sa-last"><LastRuns /></div>
    </>
  );
}
