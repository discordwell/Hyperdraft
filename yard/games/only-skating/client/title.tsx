// The title's words and controls over its picture (cover.tsx; laid out by sheet.ts): the ways to begin in one row, what is
// read or set in a small one under it, and what this browser remembers of her runs. What the ways are, which is lit, what a
// press does and what it asks first is the shell's (app/Starts.tsx); their boards and their places are this page's. A run on
// Hard of somebody whom Wheels lays boards out for has their page first (`Boards`), with the way on without one and the way back.

import type { ReactNode } from "react";
import type { DealMark } from "../../../packages/shell/src/game.ts";
import { RecordNotice } from "../../../packages/shell/src/app/NewRun.tsx";
import type { Way } from "../../../packages/shell/src/app/Starts.tsx";
import { StartButton, StartLine, useStarts } from "../../../packages/shell/src/app/Starts.tsx";
import { useRef } from "react";
import { useAsLeft } from "../../../packages/shell/src/app/as-left.ts";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { CREDITS_DRAWER, CREDITS_TIP } from "../../../packages/shell/src/ui/Credits.tsx";
import { DealOffer, DealWall, dealsLaid } from "../../../packages/shell/src/ui/Deals.tsx";
import type { TipExtra } from "../../../packages/shell/src/ui/Tip.tsx";
import { useLargest } from "../../../packages/shell/src/ui/largest.ts";
import { StreakLine } from "../../../packages/shell/src/ui/Past.tsx";
import { PLAN_TIP, SETTINGS_TIP, WIKI_TIP, storyTip } from "../../../packages/shell/src/ui/RunBar.tsx";
import { SoundButton } from "../../../packages/shell/src/ui/Sound.tsx";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import { PLAN_PAGE, openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { PaperOf } from "./cost.tsx";
import { LastRuns } from "./last-runs.tsx";
import { BoardMark } from "./skin/boards.tsx";
import { laidFirst } from "./wheels.ts";

/** Has her ride out of the picture and then begins the run (cover.tsx). */
export type RidesOut = (begin: () => void) => void;

/**
 * The ways to begin, always in this order, one of them lit. The owner, 2026-12-24, for every game's title:
 * "general rule instead of the hard/easy start where you have to click new game and then difficulty every game should have a "Regular" and a "Hard" difficulty options, as well as a tutorial that you can click on"
 */
function Ways(props: { readonly starts: ReturnType<typeof useStarts>; /** The boards laid out for a run on Hard. */ readonly boards: readonly DealMark[] }) {
  const { onward, regular, hard, tutorial } = props.starts;
  const board = (way: Way, over: ReactNode = null) => <StartButton way={way}>{over}{way.word.toUpperCase()}<StartLine way={way} /></StartButton>;
  return (
    <div data-row="ways">
      {onward !== null && (
        <StartButton way={onward}>
          {onward.word.toUpperCase()}
          {onward.rests !== null && <small data-region="goes-on">{onward.rests}</small>}
        </StartButton>
      )}
      {board(regular)}
      {board(hard, props.boards.length > 0 && <Leaning boards={props.boards} />)}
      {tutorial !== null && <StartButton way={tutorial}>{tutorial.word.toUpperCase()}</StartButton>}
    </div>
  );
}

/** How each of three boards leans, in degrees off upright. */
const LEANS = [-9, 5, -4] as const;
/** The boards Wheels lays out for a run on Hard, stood behind its button with their tops showing. Regression (a player's evening on Hard, 2026-12-24): after his win nothing on the title said that any waited there. */
function Leaning(props: { readonly boards: readonly DealMark[] }) {
  return (
    <span data-region="boards-wait" aria-hidden="true">
      {props.boards.map((mark, i) => (
        <span key={mark.deal.id} style={{ rotate: `${LEANS[i % LEANS.length]! - 52}deg` }}><BoardMark mark={{ ...mark, tried: true }} size={100} /></span>
      ))}
    </span>
  );
}
/** The same by their names, under what Hard is. */
export function boardsNamed(boards: readonly DealMark[]): TipExtra | undefined {
  return boards.length === 0 ? undefined : {
    key: boards.map((m) => m.deal.id).join(),
    node: (
      <span data-region="boards-named" style={{ display: "flex", flexWrap: "wrap", gap: "2px 14px", marginTop: 6 }}>
        {boards.map((mark) => (
          <span key={mark.deal.id} style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}><BoardMark mark={{ ...mark, tried: true }} size={26} />{mark.deal.name}</span>
        ))}
      </span>
    ),
  };
}

/** What is read or set before a run: quiet, and the same on every visit but for the ending of a run that is over and the story once it was told. */
function Quiet(props: { readonly ending: Way | null }) {
  const store = useStore(), { words } = store.game;
  return (
    <div data-row="quiet">
      {props.ending !== null && <StartButton way={props.ending}>{props.ending.word}</StartButton>}
      <SoundButton row />
      <TipButton words={WIKI_TIP} data-control="rules" onClick={() => openWiki()}>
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
        <TipButton words={storyTip(store)} data-control="story" onClick={() => store.readStory()}>
          THE STORY
        </TipButton>
      )}
    </div>
  );
}

export function TitleWords(props: { readonly ride: RidesOut }) {
  const store = useStore(), { save } = useSnap().shell, { words } = store.game;
  // Under REGULAR and HARD there is no room at rest: how far UNDO goes is said with the rest as one points at REGULAR.
  const boards = useAsLeft(() => dealsLaid(store.dealsNow(), laidFirst()));
  const starts = useStarts({ goes: props.ride, under: false, hard: boardsNamed(boards) }), past = useAsLeft(() => store.past.last.length + store.shelf.runs().length > 0);
  return (
    <div data-region="title">
      <h1>{words.title}</h1>
      {words.hook !== null && <p data-words="story">{words.hook}</p>}
      <Ways starts={starts} boards={boards} />
      {/* One line under them, whose room is kept, so that nothing moves as the script comes: why a save cannot be gone on with, or once that runs are recorded. */}
      <div data-row="said">{save.kind === "stale" ? <SaveRefused save={save} /> : <RecordNotice />}</div>
      <Quiet ending={starts.ending} />
      {past && (
        <div data-region="past">
          <StreakLine />
          <LastRuns />
        </div>
      )}
      <PaperOf />
    </div>
  );
}

/** The first page of a run on Hard where Wheels lays boards out: hers, the way on without one, the wall of them all, and the way back. */
export function Boards(props: { readonly ride: RidesOut }) {
  const store = useStore(), phone = useForm() === "phone", high = useDesignBox()?.size.h ?? 0, first = laidFirst(), page = useRef<HTMLDivElement>(null);
  useLargest(page);
  return (
    <div ref={page} data-region="new-run">
      <h2>{store.game.words.title}</h2>
      <DealOffer first={first} send={(input) => props.ride(() => store.send(input))} />
      <div data-row="foot">
        <TipButton words={{ title: "Back", line: "Return to the title." }} data-control="back" onClick={() => store.send({ kind: "title" })}>
          BACK
        </TipButton>
        {/* On the lowest phones the boards lie over the wall's room. */}
        {!(phone && high < 330) && <DealWall met={first} />}
      </div>
    </div>
  );
}
