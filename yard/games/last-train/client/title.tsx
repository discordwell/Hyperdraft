// The title (game.ts `Views.title`), on the desk and on a phone: a night seen from beside the line. The engine she stole
// stands there with a goods car behind it for each thing there is to start, lettered on its side: REGULAR, HARD and a
// small one for the TUTORIAL; with a run saved the train has pulled on, and CONTINUE's stands first and largest. The
// Devil, who has noticed, gallops as a shadow on the moon, and beside HARD's car himself while that is pointed at. The
// land, the train and he are the stage's (scene.tsx), under the same night as the page paints it until the stage stands
// (night.tsx).
//
// 2026-12-14, LN311, LN312 and LN313 (the owner: "The official title and the title that you show can be "Last
// Train."", "it should look like Caltrain and Caltrans logos"): the title is drawn as the `logo/last_train` picture
// (alt "Last Train"), a transit agency's wordmark in its own lettering and mark, copying no real agency's artwork.
// 2026-12-14, LN304, LN305 and LN308: CowTrain, the railway Daisy stole her engine from, and CowTrans, the authority
// over the roads and rails, each by its own cow-themed logo (`logo/cowtrain`, `logo/cowtrans`), small: the
// railway's on its engine's tender, where a railway puts it, the authority's in the corner.
// 2026-12-13, the pitch (BRIEF 5.37), the owner's words, kept: the one line under the logo is the bible's `title/line`,
// "You stole a locomotive from the Devil. He's noticed."
//
// One press starts what is lettered there (starting.tsx has the rule in its owner's words). Only over a run that goes on
// do REGULAR and HARD ask first, on their own car: it says what goes, a second press on it starts, and a press anywhere
// else, Escape or a few seconds take it back. What is lit is what he most likely came for: his run, else the tutorial for
// somebody who has never played, else REGULAR. The tutorial ends on this page too, which then says so in the logo's place.
// On the ground stand the Slag Run's quiet line and, small, SETTINGS, CREDITS, PLAN A RUN in a build that has the page,
// and RULES. Each has its tooltip; a save this build cannot load says why in one line. No other words.

import type { ReactNode } from "react";
import { Fragment, useEffect, useState } from "react";
import type { Difficulty, ViewProps } from "../../../packages/shell/src/game.ts";
import { GoesOn } from "../../../packages/shell/src/app/GoesOn.tsx";
import { RECORD_NOTICE } from "../../../packages/protocol/src/runlog/words.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { goingOn } from "../../../packages/shell/src/app/going-on.ts";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import type { GivenUp } from "../../../packages/shell/src/session/past.ts";
import { DIFFICULTY_NAME, givesUpLine } from "../../../packages/shell/src/session/past.ts";
import type { PressAt } from "../../../packages/shell/src/ui/again.ts";
import { isAgain } from "../../../packages/shell/src/ui/again.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { CREDITS_DRAWER, CREDITS_TIP } from "../../../packages/shell/src/ui/Credits.tsx";
import { LastRuns, StreakLine } from "../../../packages/shell/src/ui/Past.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { PLAN_TIP, RULES_TIP, SETTINGS_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { PLAN_PAGE, openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { story } from "../bible/story.ts";
import { LOGO } from "./art.tsx";
import { useEscape } from "./back.ts";
import type { Board, BoardId, MarkAt } from "./front.ts";
import { goesOnWith, titleLayout } from "./front.ts";
import { CutTitle, OVER, lettered } from "./kit.tsx";
import { Painted, PaintedPlace } from "./night.tsx";
import type { Ready, Shape, Started } from "./shape.tsx";
import { CONTROL, openKey } from "./shape.tsx";
import { StartLink } from "./start.tsx";
import { TUTORIAL, openTutorial, useRunWords } from "./starting.tsx";
import { expects } from "./telling.ts";

type Props = ViewProps<Shape>;

/** The pitch's line, the bible's `title/line`. */
export const TITLE_LINE: string = story.strings?.find((s) => s.path === "title/line")?.text ?? "";

/** What the two marks say behind a hover: whose marks they are. */
export const MARK_TIPS = {
  railway: { title: "CowTrain", line: "The Devil's railway. Every herd rides it in, and nobody rides it out. Until you." },
  authority: { title: "CowTrans", line: "The Devil's authority over every road and rail out here. Its rules are a load of bull." },
} as const;

/** How many of his last runs the title marks. */
const MARKS = { desk: 12, phone: 5 } as const;

/** One of the two bodies' marks, its owner behind a hover. */
function Mark(props: { readonly artKey: string; readonly alt: string; readonly tip: { readonly title: string; readonly line: string }; readonly r: MarkAt; readonly name: string }) {
  const { r } = props;
  const tip = useTip(props.tip);
  return (
    <span {...tip} data-logo={props.name} role="img" aria-label={props.alt} style={at(r, { boxSizing: "border-box", display: "flex", alignItems: "flex-end", paddingBottom: r.foot, pointerEvents: "auto" })}>
      <Art artKey={props.artKey} w={r.w} h={r.picture} alt={props.alt} fit="contain" />
    </span>
  );
}

/** What the page says to somebody who comes from the tutorial. */
export const READY: Readonly<Record<Ready, string>> = { won: "You're ready", lost: "Once more?" };

/** The car that is lit: what he most likely came for. `played`: he has had the tutorial, or a run. */
export const litOf = (of: { readonly saved: boolean; readonly played: boolean; readonly ready?: Ready | undefined }): BoardId =>
  of.ready === "lost" ? "tutorial" : of.saved ? "continue" : of.played || of.ready === "won" ? "regular" : "tutorial";

/** How long a car goes on asking whether his run is to go, ms. */
const ASKS_MS = 5000;

/** What a car says under its question: the wins in a row a new run ends, else where the run stands that it gives up. */
const goes = (run: GivenUp, stands: string | null): string | null =>
  run.ends >= 2 ? `Ends ${run.ends} in a row on ${DIFFICULTY_NAME[run.difficulty]}` : run.ends === 1 ? `Counts as a loss on ${DIFFICULTY_NAME[run.difficulty]}` : stands;

/** The difficulty whose car asks whether his run is to go, that run, and the press that had it ask. */
type Asks = { readonly how: Difficulty; readonly run: GivenUp; readonly by: PressAt };

/** What a car of the title is asked by one press or two: `press` starts the run, or has the car ask first. */
function useAsks(start: (how: Difficulty) => void): { readonly asks: Asks | null; readonly press: (how: Difficulty, e: { readonly clientX: number; readonly clientY: number; readonly timeStamp: number; readonly detail: number }) => void; readonly stop: () => void } {
  const store = useStore();
  const [asks, setAsks] = useState<Asks | null>(null);
  const how = asks?.how ?? null;
  useEffect(() => {
    if (how === null) return;
    const stop = () => setAsks(null);
    const later = setTimeout(stop, ASKS_MS);
    const elsewhere = (e: Event) => void ((e.target instanceof Element && e.target.closest(`[data-control="${CONTROL[how]}"]`) !== null) || stop());
    for (const kind of ["pointerdown", "click"]) document.addEventListener(kind, elsewhere, true);
    return () => {
      clearTimeout(later);
      for (const kind of ["pointerdown", "click"]) document.removeEventListener(kind, elsewhere, true);
    };
  }, [how]);
  return {
    asks,
    stop: () => setAsks(null),
    press: (on, e) => {
      const run = store.givesUp();
      const by = { x: e.clientX, y: e.clientY, at: e.timeStamp };
      if (run === null) return start(on);
      if (asks?.how !== on) return setAsks({ how: on, run, by });
      // The second of a double click was meant for what stood there before. A key's has no place, and is none.
      if (e.detail === 0 || !isAgain(asks.by, by)) start(on);
    },
  };
}

export function Title(props: Props) {
  const { size } = props.box;
  const form = props.box.form ?? "desk";
  const { send, model } = props;
  const store = useStore();
  const { words } = store.game;
  const { save, screen, variant } = model.shell;
  useEffect(() => expects(!store.story), [store.story]);
  const saved = goesOnWith(save);
  const l = titleLayout(size, form, saved);
  const going = goingOn(save);
  const { ready } = model;
  const lit = litOf({ saved, played: model.tutored === true || save.kind !== "none" || store.past.last.length > 0, ready });
  const { asks, press, stop } = useAsks((difficulty) => send({ kind: "newRun", difficulty, variant }));
  const runWords = { regular: useRunWords("regular"), hard: useRunWords("hard") };
  // The tutorial's last page is a page of its fight still, and Escape leaves it.
  const page = useEscape(() => (asks !== null ? stop() : screen === "game" ? send({ kind: "title" }) : undefined));
  const board = (b: Board, px: number) => lettered({ ...at(b.room), fontSize: px, alignItems: "center", textAlign: "center" }, lit === b.id || asks?.how === b.id);
  const run = (b: Board, how: Difficulty): ReactNode => {
    const asked = asks?.how === how ? asks.run : null;
    const button = (
      <TipButton words={asked === null ? runWords[how] : { title: "Give up your run?", line: givesUpLine(asked) }} data-control={CONTROL[how]} data-move-on="start" data-asks={asked === null ? undefined : ""} {...board(b, asked === null ? b.px : b.asks)} onClick={(e) => press(how, e)}>
        <span>{asked === null ? how.toUpperCase() : "GIVE UP YOUR RUN?"}</span>
        {asked !== null && <small style={{ fontSize: l.px.gives }}>{goes(asked, going?.at ?? null)}</small>}
      </TipButton>
    );
    if (how !== "hard") return button;
    const points = (on: boolean) => () => send({ kind: "local", msg: { t: "asks", how: on ? "hard" : null } });
    return (
      <span style={{ display: "contents" }} onPointerEnter={points(true)} onPointerLeave={points(false)} onFocus={points(true)} onBlur={points(false)}>
        {button}
      </span>
    );
  };
  const on: Readonly<Record<BoardId, (b: Board) => ReactNode>> = {
    continue: (b) =>
      going !== null && (
        <TipButton words={going.words} data-control="continue" data-move-on="continue" {...board(b, b.px)} onClick={() => send({ kind: "continue" })}>
          <span>{going.label}</span>
          <GoesOn going={going} style={{ fontSize: l.px.where }} />
        </TipButton>
      ),
    regular: (b) => run(b, "regular"),
    hard: (b) => run(b, "hard"),
    tutorial: (b) => (
      <TipButton words={TUTORIAL} data-control={CONTROL.tutorial} data-move-on="start" {...board(b, b.px)} onClick={() => openTutorial(send)}>
        <span>TUTORIAL</span>
      </TipButton>
    ),
  };
  const small = { fontSize: l.small.px, height: l.small.h, minWidth: 44, minHeight: 0 };
  return (
    <div ref={page} data-region="title" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <PaintedPlace>
        <Painted W={size.w} H={size.h} l={l} rides={model.asks === "hard"} />
      </PaintedPlace>
      <div data-region="title-head" style={{ position: "absolute", inset: 0 }}>
        {ready !== undefined ? (
          <CutTitle as="h1" px={l.says.px} style={{ position: "absolute", left: l.says.x, top: l.says.y, margin: 0, whiteSpace: "nowrap" }}>
            {READY[ready]}
          </CutTitle>
        ) : (
          <>
            <h1 data-logo="title" style={at(l.logo, { margin: 0 })}>
              <Art artKey={LOGO.title} w={l.logo.w} h={l.logo.h} alt={words.title} fit="contain" />
            </h1>
            {TITLE_LINE !== "" && (
              <p data-words="story" style={{ position: "absolute", left: l.line.x, top: l.line.y, margin: 0, fontSize: l.line.px, fontWeight: 600, whiteSpace: "nowrap", ...OVER }}>
                {TITLE_LINE}
              </p>
            )}
          </>
        )}
        {/* His wins in a row and his last runs (2026-12-22), and the way to the ending of one he won; for somebody new, that runs are recorded. */}
        <div style={{ position: "absolute", left: l.past.x, top: l.past.y, maxWidth: l.past.w, fontSize: l.past.px, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4, ...OVER }}>
          {save.kind === "stale" && <SaveRefused save={save} />}
          {store.past.last.length > 0 && (
            <div data-region="past" style={{ display: "flex", alignItems: "center", gap: form === "phone" ? 4 : 16 }}>
              <StreakLine />
              <LastRuns named={form === "desk"} most={MARKS[form]} />
            </div>
          )}
          {going !== null && !going.first && (
            <TipButton words={going.words} data-control="continue" data-move-on="continue" {...lettered(small)} onClick={() => send({ kind: "continue" })}>
              {going.label}
            </TipButton>
          )}
          {store.recordNotice && (
            <p data-region="record-notice" style={{ margin: 0, lineHeight: 1.3, fontWeight: 600 }}>
              {RECORD_NOTICE}
            </p>
          )}
        </div>
        <Mark artKey={LOGO.authority} alt="CowTrans" tip={MARK_TIPS.authority} r={l.authority} name="cowtrans" />
        <StartLink send={send} style={{ position: "absolute", left: l.start.x, top: l.start.y, height: 44, lineHeight: "44px", fontSize: l.start.px, fontWeight: 600, whiteSpace: "nowrap", ...OVER }} />
        <div style={{ position: "absolute", left: l.small.x, top: l.small.y, display: "flex", gap: `0 ${l.small.px * 0.95}px` }}>
          <TipButton words={SETTINGS_TIP} data-control="settings" {...lettered(small)} onClick={() => send({ kind: "drawer", open: SETTINGS_DRAWER })}>
            SETTINGS
          </TipButton>
          {(words.credits ?? []).length > 0 && (
            <TipButton words={CREDITS_TIP} data-control="credits" {...lettered(small)} onClick={() => send({ kind: "drawer", open: CREDITS_DRAWER })}>
              CREDITS
            </TipButton>
          )}
          {store.planned && (
            <TipButton words={PLAN_TIP} data-control="plan" {...lettered(small)} onClick={() => openWiki(PLAN_PAGE)}>
              PLAN A RUN
            </TipButton>
          )}
          {words.terms !== undefined && (
            <TipButton words={RULES_TIP} data-control="rules" {...lettered(small)} onClick={() => openWiki()}>
              RULES
            </TipButton>
          )}
        </div>
      </div>
      {/* What is lettered on the train. */}
      <div data-region="title-board" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <Mark artKey={LOGO.railway} alt="CowTrain" tip={MARK_TIPS.railway} r={l.railway} name="cowtrain" />
        {l.boards.map((b) => (
          <Fragment key={b.id}>{on[b.id](b)}</Fragment>
        ))}
      </div>
    </div>
  );
}

/** The tutorial's own pages: come to by its address it opens on its fight at once, and past that stands the title, which says how it went. */
export function TutorialPage(props: Props & { readonly start: Started }) {
  const { start, ...page } = props;
  const { send, model } = page;
  const waits = start.at === "door";
  useEffect(() => {
    if (waits) send({ kind: "act", key: openKey("tutorial") });
  }, [send, waits]);
  return waits ? null : <Title {...page} model={{ ...model, ready: start.at === "lost" ? "lost" : "won" }} />;
}
