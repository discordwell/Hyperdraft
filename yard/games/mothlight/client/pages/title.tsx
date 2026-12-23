// The title and the page a run is set out from. Both stand on the sea itself (views.tsx `behind`), Pip on the bright side
// of it and what they say on the dark side, so one goes over into the other with nothing cut. Until the sea is here
// the title lies on a picture of it.

import type { ReactNode } from "react";
import { useLayoutEffect, useState } from "react";
import { RECORD_NOTICE } from "../../../../packages/protocol/src/runlog/words.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { GoesOn } from "../../../../packages/shell/src/app/GoesOn.tsx";
import { goingOn } from "../../../../packages/shell/src/app/going-on.ts";
import { HARD_LINE } from "../../../../packages/shell/src/app/NewRun.tsx";
import { SETTINGS_DRAWER } from "../../../../packages/shell/src/app/store.ts";
import type { Difficulty, ViewProps } from "../../../../packages/shell/src/game.ts";
import { svgUrl } from "../../../../packages/shell/src/art/seed.ts";
import { useComing } from "../../../../packages/shell/src/art/use-coming.ts";
import { TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { DealOffer, DealWall } from "../../../../packages/shell/src/ui/Deals.tsx";
import { RULES_TIP, SETTINGS_TIP } from "../../../../packages/shell/src/ui/RunBar.tsx";
import { SaveRefused } from "../../../../packages/shell/src/ui/SaveRefused.tsx";
import { GivesUp, LastRuns, StreakLine } from "../../../../packages/shell/src/ui/Past.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { openWiki } from "../../../../packages/shell/src/wiki/store.ts";
import { art } from "../art.tsx";
import { useSea } from "../sea.tsx";
import type { Shape } from "../engine.tsx";
import { overWindow, windowIn } from "../phone/edges.ts";
import { Shore, unitOf } from "../shore.tsx";
import { harbourStyle, stillStyle } from "../skin/harbour.ts";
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

export function Title({ box, model, send }: Props) {
  const save = model.shell.save, isNew = useStore().past.last.length === 0 && save.kind === "none";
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
          <TipButton words={{ title: "New run", line: "Choose how hard, then start a run from the beginning." }} data-control="new-run" data-move-on="new-run" onClick={() => send({ kind: "newRunPage" })} className={going?.first === true ? undefined : "first"}>
            New run
          </TipButton>
          {going?.first === false && onward}
          <TipButton words={SETTINGS_TIP} data-control="settings" onClick={() => send({ kind: "drawer", open: SETTINGS_DRAWER })}>
            Settings
          </TipButton>
          <TipButton words={RULES_TIP} data-control="rules" onClick={() => openWiki()}>
            Rules
          </TipButton>
        </nav>
        <div className="before">
          <StreakLine />
          <LastRuns />
        </div>
        {save.kind === "stale" && <SaveRefused save={save} />}
      </div>
    </div>
  );
}

function Way(props: { readonly v: string; readonly name: string; readonly line: string; readonly on: boolean; readonly onPick: () => void; readonly setting: string }) {
  const tip = useTip({ title: props.name, line: props.line }, { focusable: false });
  return (
    <button type="button" {...tip} role="radio" aria-checked={props.on} aria-label={`${props.name}: ${props.line}`} data-setting={props.setting} data-on={props.on ? "" : undefined} className="way" onClick={props.onPick}>
      <b>{props.name}</b>
      <span>{props.line}</span>
    </button>
  );
}

export function NewRun(props: Props) {
  const store = useStore();
  const { save } = props.model.shell;
  const { variants } = store.game.engine, sea = useSea();
  const [difficulty, setDifficulty] = useState<Difficulty>(store.lastDifficulty);
  const [variant, setVariant] = useState<string | null>(props.model.shell.variant);
  const ways: readonly { readonly v: Difficulty; readonly name: string; readonly line: string }[] = [
    { v: "regular", name: "Regular", line: "Easier fights. Good for a first run." },
    { v: "hard", name: "Hard", line: store.game.words.hard ?? HARD_LINE },
  ];
  // Won on Hard, three deals lie under the ways: in the dark until Hard is chosen, so that nothing on the page moves for
  // them. A press on one sets out with it, and the button with none.
  const hard = difficulty === "hard", deals = (store.dealsNow()?.offered.length ?? 0) > 0, laid = hard && deals;
  // The story is told at the first run, and after that to whoever asks for it (2026-12-23).
  const told = save.kind === "ok" || deals || store.past.last.length > 0, sets = (again: boolean) => () => props.send({ kind: "newRun", difficulty, variant, ...(again ? { again: true as const } : {}) });
  const notes: ReactNode[] = [];
  if (save.kind === "ok") notes.push(<GivesUp key="save" />);
  if (store.recordNotice) notes.push(<p key="record" data-region="record-notice">{RECORD_NOTICE}</p>);
  return (
    <Shore
      {...props}
      region="new-run"
      open
      // It stood on another coast, laid out another way, until the sea was drawn, and its buttons moved as that came (2026-12-23).
      still={<Still box={props.box} gone={sea} held={paceOf(props.model) === 0} />}
      act={1}
      head="A new crossing"
      wide
      foot={
        <>
          <TipButton words={{ title: "Back", line: "Return to the title." }} data-control="back" className="quiet" onClick={() => props.send({ kind: "title" })}>
            Back
          </TipButton>
          {told && (
            <TipButton words={{ title: "Story", line: `Set out on ${hard ? "Hard" : "Regular"}, with the story first.` }} data-control="story" data-move-on="start" className="quiet" onClick={sets(false)}>
              Story
            </TipButton>
          )}
          <TipButton words={{ title: "Set out", line: `Begin the run on ${hard ? "Hard" : "Regular"}${laid ? ", with no deal" : ""}.` }} data-control="start" data-move-on="start" className="go" onClick={sets(told)}>
            {laid ? "Set out, no deal" : "Set out"}
          </TipButton>
        </>
      }
    >
      <div className="setting-out" data-deals={deals ? (laid ? "lit" : "dark") : undefined}>
        <div className="setting-how">
          <div data-tip-clear="" className="ways" role="radiogroup" aria-label="Difficulty">
            {ways.map((d) => (
              <Way key={d.v} {...d} on={difficulty === d.v} onPick={() => setDifficulty(d.v)} setting={`difficulty-${d.v}`} />
            ))}
          </div>
          {store.inTuning && variants.length > 1 && (
            <div className="ways" data-small="" role="radiogroup" aria-label="Tuning">
              {variants.map((v) => (
                <Way key={v.name} v={v.name} name={v.title} line="Play the game as it is tuned this way." on={variant === v.name} onPick={() => setVariant(v.name)} setting={`variant-${v.name}`} />
              ))}
            </div>
          )}
          <StreakLine difficulty={difficulty} style={{ marginTop: "0.9em", textAlign: "center", fontSize: "1.15em" }} />
          {!deals && <div className="ways-wall"><DealWall shown={hard} /></div>}
          {notes.length > 0 && <div className="ways-notes">{notes}</div>}
        </div>
        {deals && (
          <div className="setting-deals" inert={!laid}>
            <DealOffer<Shape> send={props.send} none={false} style={{ height: props.box.form === "phone" ? 188 : 330 * unitOf(props.box) }} />
          </div>
        )}
      </div>
    </Shore>
  );
}
