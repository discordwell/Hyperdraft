// The title's words and controls over its picture (cover.tsx; laid out by sheet.ts): the ways to begin in one row, what is
// read or set in a small one under it, and what this browser remembers of her runs. One press on REGULAR or HARD begins the
// run. While a run is saved that press asks first, in the button's own place (gives-up.ts). A run on Hard of somebody whom
// Wheels lays boards out for has their page first (`Boards`), with the way on without one and the way back.

import type { PointerEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { GoesOn } from "../../../packages/shell/src/app/GoesOn.tsx";
import { RecordNotice, difficultyLine } from "../../../packages/shell/src/app/NewRun.tsx";
import type { Way } from "../../../packages/shell/src/app/begins.ts";
import { LIT, WAY, WAY_CONTROL, litWay, playedHere } from "../../../packages/shell/src/app/begins.ts";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { goingOn } from "../../../packages/shell/src/app/going-on.ts";
import { inputKind } from "../../../packages/shell/src/app/input.ts";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import type { Difficulty } from "../../../packages/shell/src/game.ts";
import { LESSON_TIP, askLesson, hasPlayed, lessonLeft } from "../../../packages/shell/src/lesson/play.ts";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { CREDITS_DRAWER, CREDITS_TIP } from "../../../packages/shell/src/ui/Credits.tsx";
import { DealOffer, DealWall } from "../../../packages/shell/src/ui/Deals.tsx";
import { LastRuns, StreakLine } from "../../../packages/shell/src/ui/Past.tsx";
import { PLAN_TIP, RULES_TIP, SETTINGS_TIP, STORY_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { PLAN_PAGE, openWiki } from "../../../packages/shell/src/wiki/store.ts";
import type { Asked } from "./gives-up.ts";
import { READS_MS, comesTo, givesUpWords, lapsed } from "./gives-up.ts";

/** Has her ride out of the picture and then begins the run (cover.tsx). */
export type RidesOut = (begin: () => void) => void;

type Shop = ReturnType<typeof useStore>;

/** Whether somebody has played here: a run was begun or the tutorial opened, on this device or, where it keeps nothing, on this page. */
export const played = (store: Shop): boolean => playedHere(store.deviceStore(), store.game.ns) || hasPlayed(store) || lessonLeft(store);

/** What the page is drawn by, as it stood when she left it: the run just begun is none of the title's while that still stands for it (app/turn.ts). */
function useStood<T>(now: () => T): T {
  const store = useStore(), stood = useRef<{ readonly it: T } | null>(null);
  if (stood.current === null || store.turning !== "goes") stood.current = { it: now() };
  return stood.current.it;
}

/** The button that asks whether to give the saved run up, and what turns it back: a press anywhere else, Escape, the keys or the pointer gone elsewhere. */
function useAsked() {
  const store = useStore();
  const [asked, setAsked] = useState<Asked | null>(null);
  const button = useRef<HTMLButtonElement | null>(null);
  const { clock } = store, on = asked?.on ?? null;
  const pointer = (is: { readonly away: boolean }) => setAsked((a) => (a === null ? null : { ...a, away: is.away ? clock.now() : null }));
  useEffect(() => {
    if (on === null) return;
    // It is on the glass now: from here a press on it is an answer.
    setAsked((a) => (a === null ? null : { ...a, since: clock.now() }));
    const back = (): void => setAsked(null);
    const pressed = (e: Event): void => void (button.current?.contains(e.target as Node) !== true && back());
    const key = (e: KeyboardEvent): void => void (e.key === "Escape" && back());
    window.addEventListener("pointerdown", pressed, true);
    window.addEventListener("keydown", key, true);
    return () => {
      window.removeEventListener("pointerdown", pressed, true);
      window.removeEventListener("keydown", key, true);
    };
  }, [on, clock]);
  useEffect(() => {
    if (asked === null || asked.away === null) return;
    let stands = true;
    clock.loop(() => {
      if (stands && lapsed(asked, clock.now())) setAsked(null);
      return stands && !lapsed(asked, clock.now());
    });
    return () => void (stands = false);
  }, [asked, clock]);
  return { asked, setAsked, button, pointer };
}

/** REGULAR or HARD. `asks`: what it says while it asks. */
function Begins(props: { readonly way: Difficulty; readonly lit: boolean; readonly question: ReturnType<typeof useAsked>; readonly asks: string | null; readonly onBegin: () => void }) {
  const store = useStore();
  const { way, asks } = props, { asked, setAsked, button, pointer } = props.question;
  const name = way === "hard" ? "Hard" : "Regular", { clock } = store;
  const up = asks !== null && asked?.on === way, under = useRef(false);
  const tip = useTip({ title: name, line: difficultyLine(store.game.words, way) }, { hovers: !up });
  const over = (is: boolean, e: PointerEvent<HTMLElement>): void => {
    if (e.pointerType !== "mouse") return;
    under.current = is;
    if (up) pointer({ away: !is });
  };
  return (
    <button
      type="button"
      {...tip}
      ref={up ? button : undefined}
      data-control={WAY_CONTROL[way]}
      data-move-on="new-run"
      {...{ [WAY]: way, ...(props.lit ? { [LIT]: "" } : {}), ...(up ? { "data-asks": "" } : {}) }}
      // Held down, Enter presses again and again.
      onKeyDown={(e) => void (e.repeat && e.preventDefault())}
      onPointerEnter={(e) => (tip.onPointerEnter(e), over(true, e))}
      onPointerLeave={(e) => (tip.onPointerLeave(e), over(false, e))}
      onBlur={(e) => (tip.onBlur(e), up && setAsked(null))}
      onClick={() => {
        const now = clock.now(), comes = comesTo(asked, way, asks !== null, now), by = inputKind();
        if (comes === "begins") props.onBegin();
        // The keys are on it until they go elsewhere, whatever the pointer does.
        if (comes === "asks") setAsked({ on: way, since: now, away: by === "keys" || (by === "mouse" && under.current) ? null : now, reads: READS_MS[by === "touch" ? "touch" : "mouse"] });
      }}
    >
      {up ? (
        <>
          <span>{`START ON ${name.toUpperCase()}?`}</span>
          <small data-region="replaces-save">{asks}</small>
        </>
      ) : (
        name.toUpperCase()
      )}
    </button>
  );
}

/**
 * The ways to begin, always in this order, one of them lit. The owner, 2026-12-24, for every game's title:
 * "general rule instead of the hard/easy start where you have to click new game and then difficulty every game should have a "Regular" and a "Hard" difficulty options, as well as a tutorial that you can click on"
 */
function Ways(props: { readonly ride: RidesOut }) {
  const store = useStore(), { shell } = useSnap(), question = useAsked();
  const { going, lit, gives } = useStood(() => {
    const run = goingOn(shell.save), goes = run?.first === true ? run : null;
    return { going: goes, lit: litWay({ goesOn: goes !== null, played: played(store), last: store.lastDifficulty }), gives: store.givesUp() };
  });
  const begin = (difficulty: Difficulty) => (): void => {
    if (difficulty === "hard" && (store.dealsNow()?.offered.length ?? 0) > 0) return void store.send({ kind: "newRunPage" });
    props.ride(() => store.send({ kind: "newRun", difficulty, variant: shell.variant }));
  };
  const way = (w: Way) => ({ "data-control": WAY_CONTROL[w], [WAY]: w, ...(lit === w ? { [LIT]: "" } : {}) });
  const both = { question, asks: gives === null ? null : givesUpWords(gives) };
  return (
    <div data-row="ways">
      {going !== null && (
        <TipButton words={going.words} {...way("continue")} data-move-on="continue" onClick={() => store.send({ kind: "continue" })}>
          {going.label}
          <GoesOn going={going} />
        </TipButton>
      )}
      <Begins way="regular" lit={lit === "regular"} {...both} onBegin={begin("regular")} />
      <Begins way="hard" lit={lit === "hard"} {...both} onBegin={begin("hard")} />
      <TipButton words={LESSON_TIP} {...way("tutorial")} onClick={() => askLesson(store)}>
        TUTORIAL
      </TipButton>
    </div>
  );
}

/** What is read or set before a run: quiet, and the same on every visit but for the ending of a run that is won and the story once it was told. */
function Quiet() {
  const store = useStore(), { shell } = useSnap();
  const won = useStood(() => goingOn(shell.save)), { words } = store.game;
  return (
    <div data-row="quiet">
      {won?.first === false && (
        <TipButton words={won.words} data-control="continue" onClick={() => store.send({ kind: "continue" })}>
          {won.label}
        </TipButton>
      )}
      <TipButton words={{ ...RULES_TIP, title: "Wiki" }} data-control="rules" onClick={() => openWiki()}>
        WIKI
      </TipButton>
      <TipButton words={SETTINGS_TIP} data-control="settings" onClick={() => store.send({ kind: "drawer", open: SETTINGS_DRAWER })}>
        SETTINGS
      </TipButton>
      {(words.credits ?? []).length > 0 && (
        <TipButton words={CREDITS_TIP} data-control="credits" onClick={() => store.send({ kind: "drawer", open: CREDITS_DRAWER })}>
          CREDITS
        </TipButton>
      )}
      {store.planned && (
        <TipButton words={PLAN_TIP} data-control="plan" onClick={() => openWiki(PLAN_PAGE)}>
          PLAN A RUN
        </TipButton>
      )}
      {store.story && (
        <TipButton words={STORY_TIP} data-control="story" onClick={() => store.openIntro()}>
          THE STORY
        </TipButton>
      )}
    </div>
  );
}

export function TitleWords(props: { readonly ride: RidesOut }) {
  const store = useStore(), { save } = useSnap().shell, { words } = store.game;
  const past = useStood(() => store.past.last.length > 0);
  return (
    <div data-region="title">
      <h1>{words.title}</h1>
      {words.hook !== null && <p data-words="story">{words.hook}</p>}
      <Ways ride={props.ride} />
      {/* One line under them, whose room is kept, so that nothing moves as the script comes: why a save cannot be gone on with, or once that runs are recorded. */}
      <div data-row="said">{save.kind === "stale" ? <SaveRefused save={save} /> : <RecordNotice />}</div>
      <Quiet />
      {past && (
        <div data-region="past">
          <StreakLine />
          <LastRuns />
        </div>
      )}
    </div>
  );
}

/** The first page of a run on Hard where Wheels lays boards out: hers, the way on without one, the wall of them all, and the way back. */
export function Boards(props: { readonly ride: RidesOut }) {
  const store = useStore(), phone = useForm() === "phone", high = useDesignBox()?.size.h ?? 0;
  const deals: ReactNode = <DealOffer send={(input) => props.ride(() => store.send(input))} style={{ alignSelf: "stretch", ...(phone ? { flex: "0 1 196px", minHeight: 0 } : { minHeight: 280 }) }} />;
  return (
    <div data-region="new-run">
      <h2>{store.game.words.title}</h2>
      {deals}
      {/* On the lowest phones the boards lie over the wall's room. */}
      {!(phone && high < 330) && <DealWall />}
      <TipButton words={{ title: "Back", line: "Return to the title." }} data-control="back" onClick={() => store.send({ kind: "title" })}>
        BACK
      </TipButton>
    </div>
  );
}
