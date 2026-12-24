// "Why did I lose?" (the owner, 2026-12-24: "after a lost run one asks the game what went wrong, and it says so exactly ...
// a button on the page of a lost run, and in the wiki under the fight that was lost"): the button, and once it is pressed
// its lines as they are found, how far the workers are, and "Show me". The same part stands in both places and reads the
// one answer (asking.ts). It draws nothing where there is nothing to ask about.

import type { CSSProperties } from "react";
import { useForm } from "../app/box.ts";
import { useStore } from "../app/context.tsx";
import type { Store } from "../app/store.ts";
import type { GameShape } from "../game.ts";
import { PHONE } from "../theme/css.ts";
import { QUIET } from "../ui/Again.tsx";
import { TipButton } from "../ui/Button.tsx";
import { useLostFight } from "./asking.ts";
import { showMe } from "./show.ts";

const ASK = { title: "Why did I lose?", line: "The game plays your last fight again many times and tells you which turn lost it. That takes a minute or two." } as const;
/** What the button says. A page whose row of keys keeps its place once it is pressed says it there again. */
export const ASKS = "WHY DID I LOSE?";
const SHOW = { title: "Show me", line: "See that turn as you played it, then the other way." } as const;
const FAILED = "That did not work this time. You can ask again.";

/** `style`: where the page has the button stand; `box`: where its lines do, once it is pressed, where that is another place. `onShow`: what a place that lies over the page does first, as the wiki shuts. */
export function WhyLost(props: { readonly style?: CSSProperties | undefined; readonly box?: CSSProperties | undefined; readonly onShow?: (() => void) | undefined }) {
  const store = useStore() as unknown as Store<GameShape>;
  const phone = useForm() === "phone";
  const lost = useLostFight();
  if (lost === null) return null;
  const { thinking, told, failed } = lost.answer, tap: CSSProperties = { fontSize: "var(--fs-md)", ...(phone ? { minHeight: PHONE.tap } : {}) };
  if (thinking === null && told === null && !failed)
    return (
      <TipButton words={ASK} data-control="why-lost" style={{ ...QUIET, ...(phone ? tap : {}), ...props.style }} onClick={lost.ask}>
        {ASKS}
      </TipButton>
    );
  const show = told?.end === "found" ? told.show : undefined;
  return (
    <section data-region="why-lost" data-end={told?.end ?? undefined} data-form={phone ? "phone" : "desk"} aria-label={ASK.title} style={props.box ?? props.style}>
      <div aria-live="polite">
        {(failed ? [FAILED] : (told?.lines ?? [])).map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      {thinking !== null && (
        <p data-why-lost="thinking">
          <span>{thinking.of === 0 ? `${thinking.doing} ...` : `${thinking.doing}, ${Math.min(thinking.n + 1, thinking.of)} of ${thinking.of}`}</span>
          <progress max={Math.max(1, thinking.of)} value={thinking.n} aria-hidden="true" />
        </p>
      )}
      {failed && (
        <TipButton words={ASK} data-control="why-lost" style={tap} onClick={lost.ask}>
          {ASKS}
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
          SHOW ME
        </TipButton>
      )}
    </section>
  );
}
