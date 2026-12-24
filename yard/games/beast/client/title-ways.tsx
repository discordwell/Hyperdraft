// The title's ways to begin: three of his videos to choose from, REGULAR, HARD and TUTORIAL, and CONTINUE before them where
// a run waits. One press each; no page with a second START behind them (as asked, 2026-12-24). Each is a still of what it
// is (skin/title, taken by art/title-stills.ts): one thing behind good bars and his thumb up, bars that bend, his lesson
// on a school's board. One of them is lit, and his arrow with "Like & subscribe" points at it (title-ways-css.ts).

import type { MouseEvent, ReactNode } from "react";
import { useEffect, useState } from "react";
import { GoesOn } from "../../../packages/shell/src/app/GoesOn.tsx";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { GoingOn } from "../../../packages/shell/src/app/going-on.ts";
import type { Store } from "../../../packages/shell/src/app/store.ts";
import type { Difficulty, Send } from "../../../packages/shell/src/game.ts";
import { DIFFICULTY_NAME } from "../../../packages/shell/src/session/past.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { swallowAgain } from "../../../packages/shell/src/ui/click.ts";
import { DiscFace, SubscribeJoke } from "./dress.tsx";
import { ON_HARD } from "./hard.ts";
import type { Shape } from "./shape.tsx";
import { ART } from "./shape.tsx";
import type { Way } from "./title-ways-css.ts";

const THREE = [
  { way: "regular", control: "new-regular", word: "Regular", picture: ART.titleRegular },
  { way: "hard", control: "new-hard", word: "Hard", picture: ART.titleHard },
  { way: "tutorial", control: "tutorial", word: "Tutorial", picture: ART.titleTutorial },
] as const;
const CONTROL_OF: Readonly<Record<Way, string>> = { continue: "continue", regular: "new-regular", hard: "new-hard", tutorial: "tutorial" };

/** What pointing at the tutorial says; Regular says the game's own line, and Hard's stands under it. */
export const TUTORIAL_TIP: TipWords = { title: "Tutorial", line: "Six short steps show you how it is played." };

/** The one a press is most likely meant for: the run that waits; the tutorial where nothing was ever played; then what he played last. */
export const litWay = (store: Pick<Store<Shape>, "neverPlayed" | "lastDifficulty">, going: GoingOn | null): Way => (going?.first === true ? "continue" : store.neverPlayed ? "tutorial" : store.lastDifficulty);

/** What a new run gives up, in as few words as say it: where the one that waits stands (its save's own words, as CONTINUE has them), and his wins in a row. */
export function givesUpWords(at: string | null, run: { readonly difficulty: Difficulty; readonly ends: number }): string {
  const on = DIFFICULTY_NAME[run.difficulty];
  const lost = run.ends >= 2 ? ` It ends your ${run.ends} in a row on ${on}.` : run.ends === 1 ? ` It counts as a loss on ${on}.` : "";
  return `Gives up your run${at === null ? "" : `: ${at}`}.${lost}`;
}

/** The mark of a video, before each one's word. */
const Play = () => (
  <svg viewBox="0 0 10 12" aria-hidden="true">
    <path d="M0 0 10 6 0 12Z" fill="currentColor" />
  </svg>
);

/** One of them: its still, its word under it, and the play disc on the one that is lit. `gives`: pressed once over a run that waits, what the second press gives up. */
function Video(props: { readonly way: Way; readonly word: string; readonly picture: string; readonly tip: TipWords; readonly gives: string | null; readonly onPress: (e: MouseEvent) => void }) {
  const { way, word, gives } = props;
  const control = CONTROL_OF[way];
  return (
    <TipButton words={props.tip} className="beast-way" data-way={way} data-control={control} data-move-on={control} data-armed={gives === null ? undefined : ""} aria-label={gives === null ? word : `${word}. ${gives} Press again to start.`} onClick={props.onPress}>
      <span className="beast-way-still">
        <Art artKey={props.picture} w={400} h={200} />
        <span className="beast-way-disc" aria-hidden="true">
          <DiscFace size={100} mark="play" />
        </span>
        {gives !== null && <span className="beast-way-gives">{gives}</span>}
      </span>
      <span className="beast-way-word display">
        <Play />
        {gives === null ? word : `${word}: press again`}
      </span>
    </TipButton>
  );
}

/**
 * All of them. Over a run that waits, the first press on Regular or Hard takes that one up, its own words say what is given
 * up, and the second begins; any other press, Escape or the right button puts it back (as asked, 2026-12-24).
 */
export function Ways(props: { readonly lit: Way; readonly going: GoingOn | null; readonly send: Send<Shape> }) {
  const store = useStore(), { save, variant } = useSnap().shell;
  const { going, send } = props;
  const saved = going?.first === true;
  const [armed, setArmed] = useState<Difficulty | null>(null);
  const waits = store.givesUp();
  useEffect(() => {
    if (armed === null) return;
    const own = (e: Event) => e.target instanceof Element && e.target.closest(`[data-control="${CONTROL_OF[armed]}"]`) !== null;
    const putBack = () => setArmed(null);
    const other = (e: Event) => void (own(e) || putBack());
    const menu = (e: Event) => (e.preventDefault(), putBack());
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopImmediatePropagation();
      putBack();
    };
    const all = [["pointerdown", other], ["click", other], ["contextmenu", menu], ["keydown", key as (e: Event) => void]] as const;
    for (const [what, does] of all) window.addEventListener(what, does, { capture: true });
    return () => {
      for (const [what, does] of all) window.removeEventListener(what, does, { capture: true });
    };
  }, [armed]);
  // Enter with the keys on nothing presses the one that is lit.
  useEffect(() => {
    const enter = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.repeat || e.defaultPrevented || document.activeElement !== document.body) return;
      const el = document.querySelector<HTMLElement>(`[data-region="title"] [data-control="${CONTROL_OF[props.lit]}"]`);
      if (el === null || el.closest("[inert]") !== null) return;
      e.preventDefault();
      el.focus({ preventScroll: true });
      el.click();
    };
    window.addEventListener("keydown", enter);
    return () => window.removeEventListener("keydown", enter);
  }, [props.lit]);
  const begin = (difficulty: Difficulty, e: MouseEvent) => {
    // His sponsors' contracts are the first page of a run on Hard, each a way to begin (cover.tsx `Contracts`).
    if (difficulty === "hard" && (store.dealsNow()?.offered.length ?? 0) > 0) return send({ kind: "newRunPage" });
    if (waits === null || armed === difficulty) return send({ kind: "newRun", difficulty, variant });
    if (e.detail !== 0) swallowAgain({ x: e.clientX, y: e.clientY, at: e.timeStamp });
    setArmed(difficulty);
  };
  const { words } = store.game;
  const tips: Readonly<Record<(typeof THREE)[number]["way"], TipWords>> = { regular: { title: "Regular", line: words.regular ?? "" }, hard: { title: "Hard", line: "" }, tutorial: TUTORIAL_TIP };
  const at = (save.kind === "ok" ? save.at : undefined) ?? waits?.where ?? null;
  const joke: ReactNode = <SubscribeJoke beside={saved} />;
  return (
    <div className="beast-ways" data-region="ways" data-saved={saved ? "" : undefined}>
      {!saved && joke}
      {saved && (
        <div data-of="continue">
          <Video way="continue" word="Continue" picture={ART.titleGoing} tip={going.words} gives={null} onPress={() => send({ kind: "continue" })} />
          <GoesOn going={going} />
        </div>
      )}
      {THREE.map(({ way, word, picture }) => (
        <div key={way} data-of={way}>
          {saved && way === "regular" && joke}
          <Video way={way} word={word} picture={picture} tip={tips[way]} gives={way === armed && waits !== null ? givesUpWords(at, waits) : null} onPress={(e) => (way === "tutorial" ? store.openCoached() : begin(way, e))} />
          {way === "hard" && (
            <p className="beast-way-says" data-on-hard="">
              {ON_HARD}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
