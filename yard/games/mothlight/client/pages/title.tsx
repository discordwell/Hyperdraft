// The title, which a run is begun from in one press, and the deals a run on Hard may begin with. Both stand on the sea
// itself (views.tsx `behind`), Pip on the bright side of it and what they say on the dark side, so one goes over into the
// other with nothing cut. Until the sea is here the title lies on a picture of it.
//
// The owner, 2026-12-24: "general rule instead of the hard/easy start where you have to click new game and then difficulty
// every game should have a "Regular" and a "Hard" difficulty options, as well as a tutorial that you can click on".

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { RECORD_NOTICE } from "../../../../packages/protocol/src/runlog/words.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { GoesOn } from "../../../../packages/shell/src/app/GoesOn.tsx";
import { goingOn } from "../../../../packages/shell/src/app/going-on.ts";
import { HARD_LINE, difficultyLine } from "../../../../packages/shell/src/app/NewRun.tsx";
import { SETTINGS_DRAWER } from "../../../../packages/shell/src/app/store.ts";
import type { Difficulty, ViewProps } from "../../../../packages/shell/src/game.ts";
import { askLesson } from "../../../../packages/shell/src/lesson/play.ts";
import { DIFFICULTY_NAME } from "../../../../packages/shell/src/session/past.ts";
import { svgUrl } from "../../../../packages/shell/src/art/seed.ts";
import { useComing } from "../../../../packages/shell/src/art/use-coming.ts";
import { TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { DealOffer } from "../../../../packages/shell/src/ui/Deals.tsx";
import { RULES_TIP, SETTINGS_TIP } from "../../../../packages/shell/src/ui/RunBar.tsx";
import { SaveRefused } from "../../../../packages/shell/src/ui/SaveRefused.tsx";
import { LastRuns, StreakLine } from "../../../../packages/shell/src/ui/Past.tsx";
import { openWiki } from "../../../../packages/shell/src/wiki/store.ts";
import { art } from "../art.tsx";
import { useSea } from "../sea.tsx";
import type { Shape } from "../engine.tsx";
import { overWindow, windowIn } from "../phone/edges.ts";
import { Shore, unitOf } from "../shore.tsx";
import { passLesson } from "../lesson/page.tsx";
import { harbourStyle, stillStyle } from "../skin/harbour.ts";
import type { Start } from "../skin/starts.ts";
import { startPicture } from "../skin/starts.ts";
import { paceOf } from "../pace.ts";
import { useTurning } from "../turning.ts";
import { scaled } from "../skin/phone.ts";
import { pipOn } from "../water.ts";

type Props = ViewProps<Shape>;

/** The game's name, its second half lit. */
function Name() {
  const { title } = useStore().game.words;
  const [, dark, lit] = /^(Moth)(light)$/i.exec(title) ?? [null, title, ""];
  return (
    <h1 className="name" data-tip-clear="" aria-label={title}>
      {dark}
      <span>{lit}</span>
    </h1>
  );
}

const WATER = art.picture("panel/sea")!, PIP = art.picture("panel/pip")!;
const NOTHING = () => svgUrl('<svg xmlns="http://www.w3.org/2000/svg"/>');
/** How tall Pip's picture is beside Pip in it (skin/stills.ts `drawPip`), its shape, and how high over Pip's feet its middle is (skin/theatre.tsx). */
const PIP_STILL = { tall: 1.141, wide: 1.2, middle: 0.53 } as const;
/** When Pip began to hover in the page's first frame, before this script: Pip goes on from there. */
const HOVERS = globalThis.document?.querySelector(".title-pip")?.getAnimations?.()[0]?.startTime ?? null;

/**
 * The title's sea with Pip on it in pictures, until the sea itself is drawn and lies where they lay. Each is there from the
 * page's first frame in a small copy of itself, before any script (art/use-coming.ts): the title was a name on dark blue
 * for five seconds, and Pip came four after the water (filmed 2026-12-23). Pip hovers in it as over the sea itself, which on
 * a slow line is twelve seconds on its way (skin/harbour.ts; filmed 2026-12-23).
 */
function Still({ box, gone, held }: { readonly box: Props["box"]; readonly gone: boolean; readonly held: boolean }) {
  const { x, y, w } = windowIn(box), { feet, height } = pipOn("title", box), h = height * PIP_STILL.tall;
  const sea = useComing(WATER, NOTHING, { across: w, fit: "cover" }), pip = useComing(PIP, NOTHING, { across: h * PIP_STILL.wide, fit: "contain" });
  useLayoutEffect(() => {
    const hover = pip.ref.current?.getAnimations?.()[0];
    if (hover !== undefined && HOVERS !== null) hover.startTime = HOVERS;
  }, []);
  return (
    <div className="title-still" data-gone={gone ? "" : undefined} data-held={held ? "" : undefined}>
      <style>{stillStyle}</style>
      <img ref={sea.ref} src={sea.src} alt="" draggable={false} onLoad={sea.onLoad} onError={sea.onError} className="title-sky" style={sea.style} />
      <img ref={pip.ref} src={pip.src} alt="" draggable={false} onLoad={pip.onLoad} onError={pip.onError} className="title-pip" style={{ left: feet.x - x - (h * PIP_STILL.wide) / 2, top: feet.y - y - height * PIP_STILL.middle - h / 2, width: h * PIP_STILL.wide, height: h, transform: "scaleX(-1)", ...pip.style }} />
    </div>
  );
}

/** For somebody with no run behind them: "The title does not say what the game is, but offers 'Plan a run'" (a stranger, 2026-12-23). */
function First() {
  return (
    <>
      <style>{'[data-control="plan"] { display: none !important; }'}</style>
      <p className="first-words">A card game. Light the three beacons.</p>
    </>
  );
}

/** The story asked for on the title: it is told over the page behind it, which gives the title back when it is over. */
const story = { asked: false };

/** One of the three boards. `asks`: what a run begun now gives up, said on the board itself until it is pressed once more. */
function Board(props: { readonly start: Start; readonly name: string; readonly line: string; readonly control: string; readonly lit: boolean; readonly asks?: string | null; readonly on: () => void }) {
  const asks = props.asks ?? null;
  return (
    <TipButton words={{ title: props.name, line: asks ?? props.line }} data-control={props.control} data-move-on={props.start === "tutorial" ? undefined : "new-run"} data-asks={asks === null ? undefined : ""} aria-label={asks === null ? undefined : `Start on ${props.name}? ${asks}`} onClick={props.on} className={props.lit ? "first" : undefined}>
      <img src={startPicture[props.start]} alt="" draggable={false} />
      {asks === null ? props.name : <>Start on {props.name}?<small>{asks}</small></>}
    </TipButton>
  );
}

/** What a run begun now gives up, or null for nothing. */
export function givesOf(store: ReturnType<typeof useStore>): string | null {
  const left = store.givesUp();
  return left === null ? null : `Your run${left.where === null ? "" : ` ${left.where}`} ends${left.ends > 1 ? `, and your ${left.ends} wins in a row on ${DIFFICULTY_NAME[left.difficulty]}` : ""}.`;
}

/** So long after a board has asked, a press on it is still the press that made it ask: a double click never gives a run up. */
const NO_ANSWER_MS = 500;

/** Regular, Hard and Tutorial. With a run saved, Regular and Hard say first what a new one gives up, and begin at a second press; a press anywhere else, or Escape, leaves it. */
function Starts({ send, lit }: { readonly send: Props["send"]; readonly lit: readonly Start[] }) {
  const store = useStore(), [asks, setAsks] = useState<Difficulty | null>(null), boards = useRef<HTMLDivElement>(null), asked = useRef(0);
  useEffect(() => {
    if (asks === null) return;
    const away = (e: PointerEvent): void => { if (!(e.target instanceof Element && boards.current?.contains(e.target) === true && e.target.closest("[data-asks]") !== null)) setAsks(null); };
    const escape = (e: KeyboardEvent): void => { if (e.key === "Escape") (e.stopPropagation(), e.preventDefault(), setAsks(null)); };
    window.addEventListener("pointerdown", away, true);
    window.addEventListener("keydown", escape, true);
    return () => (window.removeEventListener("pointerdown", away, true), window.removeEventListener("keydown", escape, true));
  }, [asks]);
  const gives = givesOf(store);
  const start = (difficulty: Difficulty) => () => {
    if (gives !== null && asks !== difficulty) return (asked.current = performance.now(), setAsks(difficulty));
    if (gives !== null && performance.now() - asked.current < NO_ANSWER_MS) return;
    // Somebody offered deals takes one, or none, on the first page of the run.
    if (difficulty === "hard" && offered(store)) return send({ kind: "newRunPage" });
    passLesson(store);
    send({ kind: "newRun", difficulty, variant: null });
  };
  const board = (difficulty: Difficulty, line: string) => <Board start={difficulty} name={DIFFICULTY_NAME[difficulty]} line={line} control={`new-${difficulty}`} lit={asks === null ? lit.includes(difficulty) : asks === difficulty} asks={asks === difficulty ? gives : null} on={start(difficulty)} />;
  return (
    <div ref={boards} className="starts" data-asking={asks ?? undefined}>
      {board("regular", difficultyLine(store.game.words, "regular"))}
      {board("hard", store.game.words.hard ?? HARD_LINE)}
      <Board start="tutorial" name="Tutorial" line="Three short fights that show how to play." control="lesson" lit={asks === null && lit.includes("tutorial")} on={() => askLesson(store)} />
    </div>
  );
}

const offered = (store: ReturnType<typeof useStore>): boolean => (store.dealsNow()?.offered.length ?? 0) > 0;

export function Title({ box, model, send }: Props) {
  const store = useStore(), save = model.shell.save, isNew = store.past.last.length === 0 && save.kind === "none";
  const going = goingOn(save), sea = useSea(), page = useTurning(sea ? "open" : "covered", paceOf(model));
  const onward = going !== null && (
    <TipButton words={going.words} data-control="continue" data-move-on="continue" onClick={() => send({ kind: "continue" })} className={going.first ? "first" : undefined}>
      {going.words.title}
      <GoesOn going={going} />
    </TipButton>
  );
  return (
    <div ref={page} className="harbour" data-region="title" data-still={paceOf(model) === 0 ? "" : undefined} style={{ position: "absolute", inset: 0, ["--u" as string]: `${unitOf(box)}px`, ...scaled(box) }}>
      <div aria-hidden="true" style={{ ...overWindow(box), pointerEvents: "none" }}>
        <Still box={box} gone={sea} held={paceOf(model) === 0} />
        <div className="title-shade" />
      </div>
      <style>{harbourStyle}</style>
      <div className="title-side">
        {isNew && <First />}
        <Name />
        <nav data-tip-clear="">
          {going?.first === true && onward}
          {/* Lit is what somebody would press first: the saved run, or the tutorial for one who has never played, or either of the two. */}
          <Starts send={send} lit={going?.first === true ? [] : isNew ? ["tutorial"] : ["regular", "hard"]} />
          {going?.first === false && onward}
          <div className="asides">
            <TipButton words={SETTINGS_TIP} data-control="settings" onClick={() => send({ kind: "drawer", open: SETTINGS_DRAWER })}>
              Settings
            </TipButton>
            <TipButton words={RULES_TIP} data-control="rules" onClick={() => openWiki()}>
              Rules
            </TipButton>
            {store.story && (
              <TipButton words={{ title: "Story", line: "See again how the night began." }} data-control="story" onClick={() => { story.asked = true; send({ kind: "newRunPage" }); store.openIntro(); }}>
                Story
              </TipButton>
            )}
          </div>
        </nav>
        <div className="before">
          <StreakLine />
          <LastRuns />
          {store.recordNotice && <p data-region="record-notice">{RECORD_NOTICE}</p>}
        </div>
        {save.kind === "stale" && <SaveRefused save={save} />}
      </div>
    </div>
  );
}

/** Behind the title: the deals a run on Hard may begin with, for somebody who is offered some, and the title itself for everybody else. A press on a deal begins the run with it. */
export function NewRun(props: Props) {
  const store = useStore(), sea = useSea(), { intro } = props.model.shell, { send } = props;
  useEffect(() => {
    if (!story.asked || intro) return;
    story.asked = false;
    send({ kind: "title" });
  }, [intro, send]);
  if (!offered(store) || story.asked) return <Title {...props} />;
  return (
    <Shore
      {...props}
      region="new-run"
      open
      // It stood on another coast, laid out another way, until the sea was drawn, and its buttons moved as that came (2026-12-23).
      still={<Still box={props.box} gone={sea} held={paceOf(props.model) === 0} />}
      act={1}
      head="A deal for this run"
      wide
      foot={
        <>
          <TipButton words={{ title: "Back", line: "Return to the title." }} data-control="back" className="quiet" onClick={() => send({ kind: "title" })}>
            Back
          </TipButton>
          <TipButton words={{ title: "No deal", line: "Begin the run on Hard, with no deal." }} data-control="start" data-move-on="start" className="go" onClick={() => send({ kind: "newRun", difficulty: "hard", variant: null, again: true })}>
            No deal
          </TipButton>
        </>
      }
    >
      <div className="setting-out" data-deals="lit">
        <div className="setting-deals">
          <DealOffer<Shape> send={send} none={false} style={{ height: props.box.form === "phone" ? 188 : 330 * unitOf(props.box) }} />
        </div>
      </div>
    </Shore>
  );
}
