// The page before a run, once she has broken a boss: her own shell and those she has won (../shells.ts), on hooks, each with what it
// does, and she in the one that is pointed at. A press puts it on, and the run begins. Her own hangs first and has the keys' focus.
// The hooks of those she has not won are bare and say nothing, and so is the one on the title for whoever has broken none (the
// Mac, 2026-12-28: "Whoever has broken no boss sees nothing of it but an empty hook, without a word: one asks what hangs there.").
// What a shell does is said in its deal's own words (../../deals), here and wherever else a run's shell is told.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { useSnap, useStore } from "../../../../packages/shell/src/app/context.tsx";
import type { Deal, DealDress } from "../../../../packages/shell/src/game.ts";
import { levelName } from "../../../../packages/shell/src/session/past.ts";
import { TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { PLAIN_DEALS } from "../../../../packages/shell/src/ui/Deals.tsx";
import { TUNING } from "../../mechanics/shells.ts";
import { MANNER } from "../book/manner.ts";
import { INK } from "../inks.ts";
import { barOf, dyeFilter, dyeOf } from "../stage/dye.ts";
import { LEAVES } from "../stage/leaves.ts";
import { Slip } from "./entry.tsx";
import { painted } from "./figures.tsx";
import type { Props } from "./page.tsx";
import { Picture, onPhone, sized, unitOf } from "./page.tsx";
import { PLATES } from "./pictures.ts";
import { useTipOn } from "./meaning.tsx";

/** Hers, beside the others: what they each do otherwise. */
const OWN = { name: "Your own", face: `When you moult you gain 1 Might for every ${TUNING.per} Shell in it.` } as const;

/** The colours of a shell, for all that is hers on a page: her pictures, the cards', the bar of her Shell. */
export function dyeOn(shell: string | null): CSSProperties {
  const dye = dyeOf(shell);
  return dye === null ? ({ "--m-dye": "none" } as CSSProperties) : Object.fromEntries([["--m-dye", dyeFilter(shell)], ...barOf(dye).map((c, i) => [i === 0 ? "--m-hard" : "--m-pale", c])]);
}
/** Her figure in it: a painting of her in that shell where one has been made, else hers in blue, which the page dyes. */
export const herIn = (shell: string | null) => (PLATES[`page/her-${shell}`] === undefined ? painted("her", "hero/idle") : painted("her", "hero/idle").map((her) => ({ ...her, url: PLATES[`page/her-${shell}`]! })));

/** A shell of hers with nobody in it. */
export function Empty({ shell }: { readonly shell: string | null }): ReactNode {
  const own = shell === null ? undefined : LEAVES[`cast/front-${shell}`], pic = own ?? LEAVES["cast/front"]!;
  return <img className="m-empty" src={pic.url} alt="" draggable={false} style={{ aspectRatio: pic.w / pic.h, filter: own === undefined ? dyeFilter(shell) : undefined }} />;
}

const Hook = (): ReactNode => <svg className="m-hook-iron" viewBox="0 0 24 34" aria-hidden="true"><path d="M12 0V12.5C12 15 13 16 15 16.8C19 18.4 20 24 16.4 27C12.8 30 6.6 28.6 5.6 23.6" /></svg>;
/** The hook at the frame of the title's picture, with the last shell she has won on it, or bare. The one she has on in the run that waits does not hang there. */
export function OnTitle({ shell }: { readonly shell: string | null }): ReactNode {
  return <span className="m-on-title" aria-hidden="true"><Hook />{shell !== null && <Empty shell={shell} />}</span>;
}

/** So long after the page has come a press is still the end of the one that brought it, ms. */
const LANDS_MS = 350;

function Shells({ box, send }: Props) {
  const store = useStore(), phone = onPhone(box), u = phone ? 1 : unitOf(box), came = useRef(performance.now());
  useSnap();
  const difficulty = store.lastDifficulty, deals = store.dealsNow(), offered = deals?.offered ?? [], wall = deals?.wall ?? [];
  const [on, wears] = useState<string | null>(null), first = useRef<HTMLButtonElement>(null);
  useEffect(() => first.current?.focus({ preventScroll: true }), []);
  // On a phone a press puts a shell on without having pointed at it: their words have her place.
  const x = 1300 * u, edge = 26 * u;
  const puts = (deal: Deal | null) => (): void => {
    if (performance.now() - came.current > LANDS_MS) send({ kind: "newRun", difficulty, variant: deal?.tuning ?? store.withoutDeal(difficulty) });
  };
  return (
    <div className="m-page m-shells" data-region="new-run" data-form={box.form} style={{ ...sized(box), ...dyeOn(on) }}>
      {!phone && <Picture figures={herIn(on)} field="gold" ground="ground/hanger-wood" at={{ x, y: edge, w: box.size.w - x - edge, h: box.size.h - 2 * edge }} k={1} clear={30 * u} />}
      <header className="m-head">
        <h1>Pick a shell</h1>
        <p>You wear it for the whole run, on {levelName(difficulty, store.hard()?.at)}.</p>
        <TipButton words={{ title: "Title", line: "Your last run stays as it is until you put a shell on." }} data-control="back" className="m-way" onClick={() => send({ kind: "title" })}>Title</TipButton>
      </header>
      <div className="m-hooks" data-region="deals">
        {[null, ...wall.map((w) => w.deal)].map((deal) => {
          const id = deal?.id ?? null, { name, face } = deal ?? OWN;
          if (deal !== null && !offered.includes(deal)) return <span key={id} className="m-hangs" data-bare="" aria-hidden="true"><span className="m-hook-it"><Hook /></span></span>;
          return (
            <button
              key={id ?? ""} ref={deal === null ? first : undefined} type="button" className="m-hangs" data-control={deal === null ? "start" : `deal-${id}`} data-deal={id ?? ""} data-move-on="new-run" data-on={on === id ? "" : undefined}
              aria-label={`${name}: ${face}`} onPointerEnter={() => wears(id)} onFocus={() => wears(id)} onClick={puts(deal)}
              // Held down, a key presses again and again: the press that brought the page puts nothing on.
              onKeyDown={(e) => { if (e.repeat) e.preventDefault(); }}
            >
              <Slip />
              <span className="m-hook-it" aria-hidden="true"><Hook /><Empty shell={id} /></span>
              <span className="m-hook-says"><b>{name.replace(/ Shell$/, "")}</b><span data-words="rules">{face}</span></span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** The shell she is in on this run, sewn to her margin first of all she has; nothing for her own. */
export function InShell({ deal, holds }: { readonly deal: Deal; /** What it holds by now, where that grows from fight to fight. */ readonly holds: number | null }): ReactNode {
  const says = holds === null ? deal.face : `${deal.face} It holds ${holds} now.`, tip = useTipOn({ title: deal.name, line: says }, deal.face);
  return <span {...tip} role="img" aria-label={`${deal.name}: ${says}`} className="m-thing" data-shell={deal.id}><Empty shell={deal.id} />{holds !== null && <b>{holds}</b>}</span>;
}

export const SHELLS_DRESS: DealDress = {
  Card: PLAIN_DEALS.Card,
  Mark: ({ mark, size }) => <span aria-hidden="true" style={{ display: "inline-grid", width: size, height: size }}><Empty shell={mark.deal.id} /></span>,
  words: { wall: "Shells", one: "shell", none: { title: OWN.name, line: OWN.face }, again: { none: "", on: () => "" } },
  Page: Shells,
};

const { fillet } = MANNER.book, P = '.m-shells[data-form="phone"]', u = (n: number): string => `calc(${n} * var(--u))`;
export const SHELLS_CSS = `
:is(.m-figure[data-of="her"], .m-figure[data-of="cast"], .m-frieze, .m-hers-initial) > img, .m-run-fight > :is([data-of="her"], [data-of="cast"]), .m-walker > span, img[data-art^="card/"] { filter: var(--m-dye, none); }
/* The kit's bar names the run's deal; here it hangs in her margin. */
[data-region="run-bar"] > [data-run-deal] { display: none !important; }
.m-empty { display: block; width: 100%; height: 100%; object-fit: contain; object-position: 50% 0; }
.m-shells > .m-head { position: absolute; left: ${u(80)}; top: ${u(44)}; right: ${u(460)}; } .m-shells > .m-head > p { margin-top: ${u(8)}; }
.m-shells > .m-head > .m-way { position: absolute; right: 0; top: 0; }
.m-hooks { position: absolute; left: ${u(64)}; top: ${u(196)}; width: ${u(1200)}; bottom: ${u(56)}; display: grid; grid-template-columns: repeat(3, 1fr); grid-auto-rows: 1fr; gap: ${u(20)} ${u(14)}; }
/* The rail they hang on, each with its words beside it. */
.m-hangs.m-hangs.m-hangs { position: relative; isolation: isolate; display: flex; align-items: flex-start; gap: ${u(12)}; min-width: 0; min-height: 0; padding: 0 ${u(12)} 0 ${u(6)}; background: none; border: none; box-shadow: none; color: ${INK.iron}; text-align: left; }
.m-hangs::before { content: ""; position: absolute; left: ${u(-10)}; right: ${u(-10)}; top: 0; border-top: 3px solid ${INK.umber}; }
.m-hangs > .m-slip.m-slip { z-index: -1; left: 0; top: 3px; width: 100%; height: calc(100% - 3px); }
.m-hangs[data-on] > .m-slip.m-slip { opacity: 1; } .m-hangs.m-hangs:focus-visible { outline: none; } .m-hangs:is(:active, [data-down]) > .m-slip path { stroke-width: 2.8; }
.m-hangs.m-hangs:is(:active, [data-down]) { translate: none; filter: none; }
.m-hook-it { position: relative; flex: none; width: ${u(160)}; height: ${u(214)}; padding-top: ${u(34)}; box-sizing: border-box; }
.m-hook-iron { position: absolute; z-index: 1; left: 50%; top: 0; width: ${u(34)}; height: ${u(48)}; translate: -28% 0; fill: none; stroke: ${INK.umber}; stroke-width: 3; stroke-linecap: round; }
.m-hook-says { display: flex; flex-direction: column; flex: 1; gap: ${u(8)}; min-width: 0; padding-top: ${u(24)}; font-family: var(--font-body); font-weight: 500; font-size: max(15px, ${u(23)}); line-height: 1.24; text-wrap: pretty; }
.m-hook-says > b { font-family: var(--font-display); font-weight: 600; font-size: max(18px, ${u(31)}); line-height: 1.02; text-decoration: underline ${fillet.gold} 2.4px; text-underline-offset: .16em; }
.m-hangs[data-on] .m-hook-says > b { text-decoration-thickness: 4px; }
${P} > .m-head { left: 12px; top: 4px; right: 164px; gap: 2px; } ${P} > .m-head h1 { font-size: 24px; } ${P} > .m-head p { font-size: 15px; } ${P} > .m-head > .m-way { font-size: 17px; padding: 6px 12px; }
${P} .m-hooks { left: 8px; right: 8px; top: 66px; width: auto; bottom: 6px; gap: 6px; }
${P} .m-hangs.m-hangs.m-hangs { gap: 6px; padding: 0 6px 0 2px; } ${P} .m-hangs::before { left: -3px; right: -3px; border-top-width: 2px; }
${P} .m-hook-it { width: 88px; height: 118px; padding-top: 14px; } ${P} .m-hook-iron { width: 16px; height: 22px; }
${P} .m-hook-says { gap: 2px; padding-top: 8px; font-size: 15px; line-height: 1.16; } ${P} .m-hook-says > b { font-size: 18px; text-decoration-thickness: 1.6px; }
.b-miniature > .m-on-title { position: absolute; inset: var(--in) auto auto calc(var(--in) + 11%); width: ${u(132)}; height: ${u(176)}; padding-top: ${u(40)}; box-sizing: border-box; } .m-on-title > .m-hook-iron { width: ${u(41)}; height: ${u(58)}; stroke: ${INK.iron}; }
[data-form="phone"] .b-miniature > .m-on-title { left: calc(var(--in) + 1%); width: 58px; height: 78px; padding-top: 18px; } [data-form="phone"] .m-on-title > .m-hook-iron { width: 19px; height: 27px; }
`;
