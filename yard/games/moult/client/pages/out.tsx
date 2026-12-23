// Taking a card out of the deck: her entry as the red tab opens it (whole.tsx), and what the taking costs at its head. A
// press picks a card, and red ink goes through its name; the button then says what goes and for how much, and only it
// takes it. Back or Escape and nothing is paid.

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ActionKey, CardFace } from "../../../../packages/shell/src/game.ts";
import { WAY_BACK } from "../../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { INK } from "../inks.ts";
import { Bare } from "./entry.tsx";
import { usePace } from "./goes.tsx";
import type { Props } from "./page.tsx";
import { STRUCK, strikesOut } from "./strikes.ts";
import type { One } from "./whole.tsx";
import { Whole, useSays } from "./whole.tsx";

export type Going = One & { readonly key: ActionKey | null };

export function Out(props: { readonly box: Props["box"]; readonly cards: readonly Going[]; readonly relics: readonly string[]; readonly price: ReactNode; /** What there is to know before one is picked. */ readonly line: string; /** The one she has just had taken out, while the page is held for it to be seen. */ readonly cut: number | null; readonly onBack: () => void }) {
  const { box, cards, cut, relics } = props, all = useRef<HTMLDivElement>(null), pace = usePace();
  const [picked, setPicked] = useState<number | null>(null);
  const back = useRef(props.onBack);
  back.current = props.onBack;
  useEffect(() => {
    const shut = (e: KeyboardEvent): void => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      back.current();
    };
    addEventListener("keydown", shut);
    return () => removeEventListener("keydown", shut);
  }, []);
  const going = cards.find((c) => c.uid === (cut ?? picked) && (c.key !== null || cut !== null)) ?? null;
  useLayoutEffect(() => {
    const leaf = all.current?.querySelector<HTMLElement>(".m-whole"), entry = cut === null ? null : leaf?.querySelector<HTMLElement>(`[data-control="${TAKE_OUT.pick(cut)}"] .m-entry`);
    if (leaf == null || entry == null || pace === 0) return;
    return strikesOut(leaf, entry, pace, going !== null && going.n > 1);
  }, [cut]);
  // A long name is written smaller, on two lines where it must: the two ways on are never pushed off the leaf.
  useLayoutEffect(() => {
    const head = all.current!.querySelector("header")!;
    head.toggleAttribute("data-tight", false);
    head.toggleAttribute("data-tight", head.scrollWidth > head.clientWidth);
  });
  const first = useTip({ title: "Take it out", line: "Pick a card first." });
  return (
    <div ref={all} className="m-out" data-cutting={cut === null ? undefined : ""} data-region="take-out" role="dialog" aria-label="Which one goes?" data-form={box.form}>
      <Bare />
      <Whole
        box={box} cards={cards.map((c) => (c.uid === cut ? { ...c, n: c.n - 1 } : c))} zone="remove" relics={relics}
        head={<>
          <h1 className="m-rubric">{going === null ? "Which one goes?" : `${going.face.title} goes`}</h1>
          <p data-line={going === null ? "" : undefined}>{going === null ? props.line : going.n > 1 ? `${going.n - 1} ${going.n === 2 ? "stays" : "stay"}` : ""}</p>
          <ActionButton actionKey={going?.key ?? null} {...(going === null ? { tip: first } : {})} control={TAKE_OUT.take} className="m-way m-main m-take">
            <span>Take it out</span>
            {props.price}
          </ActionButton>
          <button type="button" className="m-way" data-control={WAY_BACK} onClick={props.onBack}>Back</button>
        </>}
        draw={(c, entry) => <Pickable card={c} relics={relics} on={picked === c.uid && cut === null} goes={cut === c.uid} onPick={() => setPicked(c.uid)}>{entry}</Pickable>}
      />
    </div>
  );
}

/** A card of the deck to pick; one that has to stay is not painted, and says why. */
function Pickable(props: { readonly card: Going; readonly relics: readonly string[]; readonly on: boolean; readonly goes: boolean; readonly onPick: () => void; readonly children: ReactNode }) {
  const { face, uid, key, n } = props.card, tip = useSays(face, props.relics);
  if (key === null && !props.goes) return <span {...tip} className="m-stays">{props.children}</span>;
  return <button type="button" {...tip} className="m-card" data-control={TAKE_OUT.pick(uid)} data-picked={props.on ? (n > 1 ? "one" : "all") : undefined} aria-label={`Pick ${face.title}`} aria-pressed={props.on} onClick={props.onPick}>{props.children}</button>;
}

const O = ".m-out", P = '.m-out[data-form="phone"]', GOES = `${O} .m-card[data-picked]`;
export const OUT_CSS = `
${O} { position: absolute; left: var(--f-left); right: var(--f-right); top: var(--f-top); bottom: 0; z-index: 3; color: ${INK.iron}; }
/* The tabs are sewn onto the leaf, and reach a little way over it. */
${O}[data-form="desk"] { right: calc(var(--f-right) + 21 * var(--k)); }
/* What goes is at the left, and the ways on stay at the right, however long its name is. */
${O} .m-all > header { padding-right: 0; gap: calc(28 * var(--u)); } ${O} .m-all > header > p { flex: 1; min-width: min-content; margin: 0; white-space: nowrap; font-size: max(15.5px, calc(25 * var(--u))); line-height: 1.1; }
${O} .m-all > header > p[data-line] { min-width: 6.4em; white-space: normal; } ${O} .m-all > header > button { flex: none; white-space: nowrap; } ${O} .m-rubric { flex: none; }
${O} .m-all > header[data-tight] > .m-rubric { flex: 0 1 auto; font-size: calc(43 * var(--u)); white-space: normal; text-wrap: balance; }
.m-take.m-take, .m-take.m-take:hover { display: inline-flex; align-items: center; gap: calc(16 * var(--u)); } .m-take.m-take:not(:disabled) .m-price { color: inherit; }
/* Until a card is picked it has no colour yet; what it costs is read all the same. */
.m-take.m-take:disabled { opacity: 1; background: none; border: none; border-image: none; color: ${INK.umber}; } .m-take.m-take:disabled .m-price { color: ${INK.iron}; }
${O}[data-cutting] { overflow: hidden; } ${O}[data-cutting] header > :not(h1) { visibility: hidden; }
${O} .m-card.m-card, ${O} .m-card.m-card:is(:hover, :active) { width: 100%; translate: none; } ${O} .m-card:focus-visible { outline: none; } ${O} .m-card:focus-visible .m-slip { opacity: 1; } ${O} .m-card:focus-visible .m-slip path { stroke-width: 3; }
/* The one picked is to be cut out along the red, and the pen has gone through its name; or through the number of them, and one less stands beside it. */
${GOES} .m-slip { opacity: 1; } ${GOES} .m-slip path { stroke: ${INK.hornDark}; stroke-width: 2.6; stroke-dasharray: 9 6; }
${O} .m-entry-name > span, ${O} .m-entry-name s { position: relative; } ${O} .m-entry-name > span::after, ${O} .m-entry-name s::after { content: ""; position: absolute; left: -4%; right: -4%; top: 30%; height: .5em; background: ${STRUCK} 0 0 / 100% 100% no-repeat; clip-path: inset(0 100% 0 0); }
${GOES}[data-picked="all"] .m-entry-name > span::after, ${GOES}[data-picked="one"] .m-entry-name s::after { clip-path: inset(0); transition: clip-path .13s ease-out; }
/* The one less is left out where the name is so long that it would not go in. */
${GOES}[data-picked="one"] .m-entry-name > i { flex: 0 1 auto; display: flex; flex-flow: row-reverse wrap; gap: 1em .4em; height: 1.02em; overflow: clip; overflow-clip-margin: 3px; } ${GOES}[data-picked="one"] .m-entry-name > i::after { content: "×" attr(data-less); color: ${INK.hornDark}; }
/* One of them on its way out. */
.m-struck .m-slip { opacity: 1; } .m-struck .m-entry-name > i { display: none; }
/* What has to stay is in ink alone. */
.m-stays .m-entry { --kind: ${INK.flake} !important; } .m-stays .m-initial { color: ${INK.iron}; } .m-stays .m-bar :is(path, circle):not([fill="none"]) { fill: ${INK.flake}; } .m-stays .m-entry-mini > * { filter: url(#m-bare); } .m-stays .m-entry-says { color: ${INK.umber}; }
${P} .m-all > header { gap: 14px; padding: 0; } ${P} .m-all > header[data-tight] > .m-rubric { font-size: 18px; } ${P} .m-take.m-take { padding: 6px 14px 9px; gap: 10px; }
`;
