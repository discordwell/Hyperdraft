// "Why did I lose?" (the owner, 2026-12-24: "after a lost run one asks the game what went wrong, and it says so exactly ...
// a button on the page of a lost run, and in the wiki under the fight that was lost"): the button, and once it is pressed
// its lines as they are found, a small sign for as long as it goes on looking (no counter, as asked, 2026-12-24), and "Show
// me". The same part stands in both places and reads the one answer (asking.ts). It draws nothing where there is nothing to ask about.

import type { CSSProperties } from "react";
import { useForm } from "../app/box.ts";
import { useStore } from "../app/context.tsx";
import type { Store } from "../app/store.ts";
import type { GameShape } from "../game.ts";
import { PHONE } from "../theme/css.ts";
import { QUIET } from "../ui/Again.tsx";
import { TipButton } from "../ui/Button.tsx";
import { struck } from "../ui/struck-out.tsx";
import { useLostFight } from "./asking.ts";
import { showMe } from "./show.ts";

export const ASK = { title: "Why did I lose?", line: "The game plays your last fight again many times and tells you which turn lost it. That takes up to a minute and a half." } as const;
/** What the button says. A page whose row of keys keeps its place once it is pressed says it there again. */
export const ASKS = "WHY DID I LOSE?";
/** What the two buttons say where a game gives no words of its own for them. */
const LABELS = { ask: ASKS, show: "SHOW ME" } as const;
const SHOW = { title: "Show me", line: "See that turn as you played it, then the other way." } as const;
export const FAILED = "That did not work this time. You can ask again.";

/** The sign that it is still looking, and at what. */
export const Looking = ({ children, style }: { readonly children: string; readonly style?: CSSProperties }) => (
  <p data-why-lost="thinking" style={style}>
    <i aria-hidden="true" />
    {children}
  </p>
);
/** What it says meanwhile: before its first line, and after. */
export const LOOKING = { first: "Looking at your last fight", more: "Still looking" } as const;

/** `style`: where the page has the button stand; `box`: where its lines do, once it is pressed, where that is another place. `onShow`: what a place that lies over the page does first, as the wiki shuts. `labels`: the two buttons' words as the page's other buttons are written, shown as they are given. */
export function WhyLost(props: { readonly labels?: { readonly ask: string; readonly show: string } | undefined; readonly style?: CSSProperties | undefined; readonly box?: CSSProperties | undefined; readonly onShow?: (() => void) | undefined }) {
  const store = useStore() as unknown as Store<GameShape>;
  const phone = useForm() === "phone";
  const lost = useLostFight();
  if (lost === null) return null;
  const labels = props.labels ?? LABELS;
  const { thinking, told, failed } = lost.answer, tap: CSSProperties = { fontSize: "var(--fs-md)", ...(phone ? { minHeight: PHONE.tap } : {}) };
  if (thinking === null && told === null && !failed)
    return (
      <TipButton words={ASK} data-control="why-lost" style={{ ...QUIET, ...(phone ? tap : {}), ...props.style }} onClick={lost.ask}>
        {labels.ask}
      </TipButton>
    );
  const show = told?.end === "found" ? told.show : undefined;
  return (
    <section data-region="why-lost" data-end={told?.end ?? undefined} data-form={phone ? "phone" : "desk"} aria-label={ASK.title} style={props.box ?? props.style}>
      <div aria-live="polite">
        {(failed ? [FAILED] : (told?.lines ?? [])).map((line) => (
          <p key={line}>{struck(line)}</p>
        ))}
      </div>
      {thinking !== null && <Looking>{told === null ? LOOKING.first : LOOKING.more}</Looking>}
      {failed && (
        <TipButton words={ASK} data-control="why-lost" style={tap} onClick={lost.ask}>
          {labels.ask}
        </TipButton>
      )}
      {show !== undefined && (
        <TipButton
          words={SHOW}
          data-control="why-lost-show"
          style={tap}
          onClick={() => {
            props.onShow?.();
            showMe(store, show);
          }}
        >
          {labels.show}
        </TipButton>
      )}
    </section>
  );
}
