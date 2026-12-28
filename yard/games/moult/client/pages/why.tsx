// "Why did I lose?" on the page of a lost run (the owner, 2026-12-24): the game plays the last fight again by itself and
// says which turn lost it, what she did in it and what would have won. The shell asks and answers (lookback/asking.ts,
// docs/yard/shell/looking-back.md); this is the button and the lines in the book's hand.

import type { ReactNode } from "react";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import type { LostFight } from "../../../../packages/shell/src/lookback/asking.ts";
import { showMe } from "../../../../packages/shell/src/lookback/show.ts";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";

/** Whether she has asked: the lines then stand where the button was. */
export const hasAsked = ({ answer: a }: LostFight): boolean => a.thinking !== null || a.told !== null || a.failed;

export function AskWhy(props: { readonly lost: LostFight }) {
  const tip = useTip({ title: "Why did I lose?", line: "The game plays your last fight again many times and tells you which turn lost it. That takes a minute or two." });
  return <button type="button" {...tip} data-control="why-lost" className="m-way" onClick={props.lost.ask}>Why did I lose?</button>;
}

/** The turn as she played it and then the other way, on the stage; nothing until there is another way. */
export function ShowMe(props: { readonly lost: LostFight }) {
  const store = useStore(), { told } = props.lost.answer, show = told?.end === "found" ? told.show : undefined;
  return show === undefined ? null : <button type="button" data-control="why-lost-show" className="m-way" onClick={() => showMe(store as never, show)}>Show me</button>;
}

const atEnd = (lines: Element): boolean => lines.scrollTop + lines.clientHeight >= lines.scrollHeight - 2;
const rolled = (lines: HTMLElement): void => { lines.nextElementSibling!.firstElementChild!.toggleAttribute("data-up", atEnd(lines)); };
const goesOn = (foot: HTMLElement): void => { const lines = foot.parentElement!.previousElementSibling!; lines.scrollTo({ top: atEnd(lines) ? 0 : lines.scrollTop + lines.clientHeight }); };

export function Why(props: { readonly lost: LostFight; readonly children?: ReactNode }) {
  const { thinking, told, failed } = props.lost.answer;
  return (
    <section className="m-why" data-region="why" data-end={told?.end ?? undefined}>
      <div aria-live="polite" data-lines-of="why" onScroll={(e) => rolled(e.currentTarget)}>
        {(failed ? ["That did not work this time."] : (told?.lines ?? [])).map((line) => <p key={line}>{line}</p>)}
      </div>
      {/* Where they are more than there is room for (fits.ts): the foot of the lists of cards (foot.ts), which goes on to the end of them and back up. */}
      <div data-scroll-more="why"><button type="button" data-control="scroll-more" tabIndex={-1} aria-label="More below" onClick={(e) => goesOn(e.currentTarget)} /></div>
      {thinking !== null && (
        <p className="m-why-now">
          {thinking.of === 0 ? thinking.doing : `${thinking.doing}, ${Math.min(thinking.n + 1, thinking.of)} of ${thinking.of}`}
          <progress max={Math.max(1, thinking.of)} value={thinking.n} aria-hidden="true" />
        </p>
      )}
      {failed && <AskWhy lost={props.lost} />}
      {props.children}
    </section>
  );
}
