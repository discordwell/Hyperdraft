// The title's ways to begin: three of his videos to choose from, REGULAR, HARD and TUTORIAL, and CONTINUE before them where
// a run waits. One press each; no page with a second START behind them (as asked, 2026-12-24). Each is a still of what it
// is (skin/title, taken by art/title-stills.ts): one thing behind good bars and his thumb up, bars that bend, his lesson
// on a school's board. What each is called, which is lit and what a press does and asks first is the shell's (`useStarts`);
// how it looks is here and in title-ways-css.ts, and his arrow with "Like & subscribe" points at the lit one.

import { useEffect } from "react";
import type { Starts, Way } from "../../../packages/shell/src/app/Starts.tsx";
import { StartLine } from "../../../packages/shell/src/app/Starts.tsx";
import type { StartId } from "../../../packages/shell/src/app/starts.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { DiscFace, SubscribeJoke } from "./dress.tsx";
import { ART } from "./shape.tsx";

const STILL: Readonly<Record<StartId, string>> = { continue: ART.titleGoing, regular: ART.titleRegular, hard: ART.titleHard, tutorial: ART.titleTutorial };

/** One of them: its still, its word under it, the play disc on the lit one. Pressed once over a run that waits, the question stands where the still was. */
function Video({ way }: { readonly way: Way }) {
  return (
    <button {...way.button} className="beast-way">
      <span className="beast-way-still">
        <Art artKey={STILL[way.id]} w={400} h={200} />
        <span className="beast-way-disc" aria-hidden="true">
          <DiscFace size={100} mark="play" />
        </span>
      </span>
      {/* It grows upward from its word as far as it needs, and nothing on the page moves. */}
      <span className="beast-way-asks" role="status">
        {way.asking ? way.asks : null}
      </span>
      <span className="beast-way-word display">
        <svg viewBox="0 0 10 12" aria-hidden="true">
          <path d="M0 0 10 6 0 12Z" fill="currentColor" />
        </svg>
        {way.word}
      </span>
    </button>
  );
}

/** Enter with the keys on nothing presses the lit one. */
function pressLit(e: KeyboardEvent): void {
  if (e.key !== "Enter" || e.repeat || e.defaultPrevented || document.activeElement !== document.body) return;
  const lit = document.querySelector<HTMLElement>('[data-region="title"] button[data-lit]');
  if (lit === null || lit.closest("[inert]") !== null) return;
  e.preventDefault();
  lit.focus({ preventScroll: true });
  lit.click();
}

/** `joke`: whether the words by his arrow find room over the ways, or the arrow alone does (a low phone). */
export function Ways({ starts, joke = "whole" }: { readonly starts: Starts; readonly joke?: "whole" | "arrow" }) {
  const { onward, regular, hard, tutorial } = starts;
  useEffect(() => {
    addEventListener("keydown", pressLit);
    return () => removeEventListener("keydown", pressLit);
  }, []);
  return (
    <div className="beast-ways" data-region="ways" data-joke={joke}>
      {[onward, regular, hard, tutorial].map((way) =>
        way === null ? null : (
          <div key={way.id} data-of={way.id}>
            <Video way={way} />
            <SubscribeJoke beside={way.id === "continue"} />
            {way.id === "continue" && <StartLine way={way} className="beast-way-stands" />}
            {/* What Hard does (as asked, 2026-12-24). Under Regular nothing stands: how far UNDO goes is told in the wiki (BRIEF 5.196). */}
            {(way.id === "regular" || way.id === "hard") && <p className="beast-way-says">{way.rests}</p>}
          </div>
        ),
      )}
    </div>
  );
}
