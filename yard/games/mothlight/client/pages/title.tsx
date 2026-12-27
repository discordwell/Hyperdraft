// The title, which a run is begun from in one press, and the deals a run on Hard may begin with. Both stand on the sea
// itself (views.tsx `behind`), Pip on the bright side of it and what they say on the dark side, so one goes over into the
// other with nothing cut. Until the sea is here the title lies on a picture of it.
//
// The owner, 2026-12-24: "general rule instead of the hard/easy start where you have to click new game and then difficulty
// every game should have a "Regular" and a "Hard" difficulty options, as well as a tutorial that you can click on".

import { useEffect, useLayoutEffect, useRef } from "react";
import { RECORD_NOTICE } from "../../../../packages/protocol/src/runlog/words.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import type { Way } from "../../../../packages/shell/src/app/Starts.tsx";
import { StartLine, useStarts } from "../../../../packages/shell/src/app/Starts.tsx";
import { goingOn } from "../../../../packages/shell/src/app/going-on.ts";
import { SETTINGS_DRAWER } from "../../../../packages/shell/src/app/store.ts";
import type { ViewProps } from "../../../../packages/shell/src/game.ts";
import { svgUrl } from "../../../../packages/shell/src/art/seed.ts";
import { useComing } from "../../../../packages/shell/src/art/use-coming.ts";
import { TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { DealOffer } from "../../../../packages/shell/src/ui/Deals.tsx";
import { SETTINGS_TIP, WIKI_TIP } from "../../../../packages/shell/src/ui/RunBar.tsx";
import { SoundButton } from "../../../../packages/shell/src/ui/Sound.tsx";
import { SaveRefused } from "../../../../packages/shell/src/ui/SaveRefused.tsx";
import { LastRuns, StreakLine } from "../../../../packages/shell/src/ui/Past.tsx";
import { openWiki } from "../../../../packages/shell/src/wiki/store.ts";
import { art } from "../art.tsx";
import { takesUp } from "../drawn.ts";
import { useSea } from "../sea.tsx";
import type { Shape } from "../engine.tsx";
import { overWindow, windowIn } from "../phone/edges.ts";
import { tellingAhead } from "../telling.tsx";
import { Shore, unitOf } from "../shore.tsx";
import { harbourStyle, stillStyle } from "../skin/harbour.ts";
import type { Start } from "../skin/starts.ts";
import { startPicture } from "../skin/starts.ts";
import { paceOf } from "../pace.ts";
import { useTurning } from "../turning.ts";
import { scaled } from "../skin/phone.ts";
import { pipOn } from "../water.ts";
import { grows } from "../skin/grows.ts";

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
  const was = useRef(gone);
  useLayoutEffect(() => {
    const at = pip.ref.current?.getAnimations?.().find((a) => a instanceof CSSAnimation)?.currentTime;
    if (gone && !was.current && typeof at === "number") takesUp(at);
    was.current = gone;
  }, [gone]);
  return (
    <div className="title-still" data-gone={gone ? "" : undefined} data-held={held ? "" : undefined}>
      <style>{grows(stillStyle)}</style>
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

/**
 * One of the three boards to begin on, a ship's window at its head; what a press does and asks is the shell's (app/Starts.tsx).
 * Over a saved run the question takes the place of what stood under the word, and nothing moves for it (skin/harbour.ts).
 */
function Board({ way, start }: { readonly way: Way; readonly start: Start }) {
  return (
    <button {...way.button} data-sets-out={start !== "tutorial" && (way.asks === null || way.asking) ? "" : undefined}>
      <img src={startPicture[start]} alt="" draggable={false} />
      <span className="start-word">{way.word}</span>
      {way.line !== null && <small role={way.asking ? "status" : undefined}>{way.line}</small>}
    </button>
  );
}

export function Title({ box, model, send }: Props) {
  const store = useStore(), save = model.shell.save, isNew = store.past.last.length === 0 && save.kind === "none";
  const { onward, regular, hard, tutorial, ending } = useStarts(), sea = useSea(), page = useTurning(sea ? "open" : "covered", paceOf(model));
  // The story his first run opens with is played, and made while he looks at the title.
  const tells = sea && store.storyNext.length > 0;
  useEffect(() => { const t = tells ? setTimeout(() => void tellingAhead(), 500) : 0; return () => clearTimeout(t); }, [tells]);
  return (
    <div ref={page} className="harbour" data-region="title" data-still={paceOf(model) === 0 ? "" : undefined} style={{ position: "absolute", inset: 0, ["--u" as string]: `${unitOf(box)}px`, ...scaled(box) }}>
      <div aria-hidden="true" style={{ ...overWindow(box), pointerEvents: "none" }}>
        <Still box={box} gone={sea} held={paceOf(model) === 0} />
        <div className="title-shade" />
      </div>
      <style>{grows(harbourStyle)}</style>
      <div className="title-side">
        {isNew && <First />}
        <Name />
        <nav data-tip-clear="">
          {onward !== null && <button {...onward.button} className="onward">{onward.word}<StartLine way={onward} /></button>}
          <div className="starts">
            <Board way={regular} start="regular" />
            <Board way={hard} start="hard" />
            {tutorial !== null && <Board way={tutorial} start="tutorial" />}
          </div>
          {ending !== null && <button {...ending.button}>{goingOn(save)?.words.title}<StartLine way={ending} /></button>}
          <div className="asides">
            <SoundButton row />
            <TipButton words={SETTINGS_TIP} data-control="settings" onClick={() => send({ kind: "drawer", open: SETTINGS_DRAWER })}>
              Settings
            </TipButton>
            <TipButton words={WIKI_TIP} data-control="rules" onClick={() => openWiki()}>
              Wiki
            </TipButton>
            {store.story && (
              <TipButton words={{ title: "Story", line: "See again how the night began." }} data-control="story" onPointerEnter={() => void tellingAhead()} onFocus={() => void tellingAhead()} onClick={() => store.openIntro()}>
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

/** The first page of a run on Hard for somebody who is offered deals: a press on one begins the run with it. */
export function DealsPage(props: Props) {
  const store = useStore(), sea = useSea(), { send } = props;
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
          <TipButton words={{ title: "No deal", line: "Begin the run on Hard, with no deal." }} data-control="start" data-move-on="start" className="go" onClick={() => send({ kind: "newRun", difficulty: "hard", variant: store.withoutDeal(), again: true })}>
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
