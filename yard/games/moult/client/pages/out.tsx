// Taking a card out of the deck: her entry as the red tab opens it (whole.tsx). A press picks a card: red ink goes through
// its name, and it stands large beside the others over the button that takes it, with its price. Back or Escape and nothing
// is paid.

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef } from "react";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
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
import { Whole } from "./whole.tsx";

export type Going = One & { readonly key: ActionKey | null };

export function Out(props: { readonly box: Props["box"]; readonly cards: readonly Going[]; readonly relics: readonly string[]; readonly price: ReactNode; /** What there is to know before one is picked. */ readonly line: string; /** The one she has just had taken out, while the page is held for it to be seen. */ readonly cut: number | null; readonly onBack: () => void }) {
  const { box, cards, cut, relics } = props, all = useRef<HTMLDivElement>(null), pace = usePace(), back = useRef(props.onBack), first = useTip({ title: "Take it out", line: "Pick a card first." });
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
  useLayoutEffect(() => {
    const leaf = all.current?.querySelector<HTMLElement>(".m-whole"), entry = cut === null ? null : leaf?.querySelector<HTMLElement>(".m-was > .m-entry");
    if (leaf == null || entry == null || pace === 0) return;
    return strikesOut(leaf, entry, pace, (cards.find((c) => c.uid === cut)?.n ?? 1) > 1);
  }, [cut]);
  const take = (uid: number | null): ReactNode => (
    <ActionButton actionKey={cards.find((c) => c.uid === uid)?.key ?? null} tip={uid === null ? first : null} control={TAKE_OUT.take} className="m-way m-main m-take">
      <span>Take it out</span>
      {props.price}
    </ActionButton>
  );
  return (
    <div ref={all} className="m-out" data-cutting={cut === null ? undefined : ""} data-region="take-out" role="dialog" aria-label="Which one goes?" data-form={box.form}>
      <Bare />
      <Whole
        box={box} cards={cards.map((c) => ({ ...c, stays: c.key === null && c.uid !== cut }))} zone="remove" relics={relics} next="none" title="Which one goes?" line={<p>{props.line}</p>}
        way={<button type="button" className="m-way" data-control={WAY_BACK} onClick={props.onBack}>Back</button>}
        deed={{ ask: take, control: TAKE_OUT.pick, label: (name) => `Pick ${name}`, how: "strikes", done: cut }}
      />
    </div>
  );
}

const O = ".m-out", GOES = `${O} .m-card[data-picked]`, ALL = `${O} :is(.m-card, .m-place)[data-picked="all"]`, ONE = `${O} :is(.m-card, .m-place)[data-picked="one"]`;
export const OUT_CSS = `
${O} { position: absolute; left: var(--f-left); right: var(--f-right); top: var(--f-top); bottom: 0; z-index: 3; color: ${INK.iron}; }
/* The tabs are sewn onto the leaf, and reach a little way over it. */
${O}[data-form="desk"] { right: calc(var(--f-right) + 21 * var(--k)); } ${O}[data-form="phone"] { right: calc(var(--f-right) + 4px); }
${O} .m-all > header > p { margin: 0; font-size: max(var(--small), calc(25 * var(--u))); line-height: 1.1; }
.m-take.m-take, .m-take.m-take:hover { display: inline-flex; align-items: center; gap: calc(16 * var(--u)); white-space: nowrap; } .m-take.m-take:not(:disabled) .m-price { color: inherit; } .m-take.m-take:disabled .m-price { color: ${INK.iron}; }
${O}[data-cutting] { overflow: hidden; } ${O}[data-cutting] .m-ask { visibility: hidden; }
/* The one picked is to be cut out along the red, and the pen has gone through its name; or through the number of them, and one less stands beside it. */
${GOES} .m-slip { opacity: 1; } ${GOES} .m-slip path { stroke: ${INK.hornDark}; stroke-width: 2.6; stroke-dasharray: 9 6; }
${O} .m-entry-name > span, ${O} .m-entry-name s { position: relative; } ${O} .m-entry-name > span::after, ${O} .m-entry-name s::after { content: ""; position: absolute; left: -4%; right: -4%; top: 30%; height: .5em; background: ${STRUCK} 0 0 / 100% 100% no-repeat; clip-path: inset(0 100% 0 0); }
${ALL} .m-entry-name > span::after, ${ONE} .m-entry-name s::after { clip-path: inset(0); transition: clip-path .13s ease-out; }
/* The one less is left out where the name is so long that it would not go in. */
${ONE} .m-entry-name > i { flex: 0 1 auto; display: flex; flex-flow: row-reverse wrap; gap: 1em .4em; height: 1.02em; overflow: clip; overflow-clip-margin: 3px; } ${ONE} .m-entry-name > i::after { content: "×" attr(data-less); color: ${INK.hornDark}; }
.m-place[data-picked="one"] .m-entry-name > i { flex: none; flex-flow: row-reverse; height: auto; }
/* One of them on its way out. */
.m-struck .m-slip { opacity: 1; } .m-struck .m-entry-name > i { display: none; }
/* What has to stay is in ink alone. */
.m-card[data-stays] .m-entry { --kind: ${INK.flake} !important; } .m-card[data-stays] .m-initial { color: ${INK.iron}; } .m-card[data-stays] .m-bar :is(path, circle):not([fill="none"]) { fill: ${INK.flake}; } .m-card[data-stays] .m-entry-mini > * { filter: url(#m-bare); } .m-card[data-stays] .m-entry-says { color: ${INK.umber}; }
${O}[data-form="phone"] .m-take.m-take { padding: 6px 14px 9px; gap: 10px; }
`;
