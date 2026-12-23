// The pages between fights, the title and the new-run page on a phone held sideways (the YARD kit, last-train-phone,
// 2026-12-19), drawn in the rects phone/pages.tsx computes: the run bar 48 tall at the top, what the page is about at
// the left in a column that scrolls down by finger, rows of cards that scroll sideways, and a column at the right whose
// foot holds the page's way on where the right thumb rests. Every control a tap's size; every tooltip opens by a tap (a
// thing that only explains) or a hold (a thing that acts), the shell's rule. views.tsx sends a phone's box here.

import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import type { Difficulty, ViewProps } from "../../../../packages/shell/src/game.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { GoesOn } from "../../../../packages/shell/src/app/GoesOn.tsx";
import { goingOn } from "../../../../packages/shell/src/app/going-on.ts";
import { HARD_LINE } from "../../../../packages/shell/src/app/NewRun.tsx";
import { SETTINGS_DRAWER } from "../../../../packages/shell/src/app/store.ts";
import { RECORD_NOTICE } from "../../../../packages/protocol/src/runlog/words.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { AgainButton, ChooseButton, QUIET } from "../../../../packages/shell/src/ui/Again.tsx";
import { TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { CREDITS_DRAWER, CREDITS_TIP } from "../../../../packages/shell/src/ui/Credits.tsx";
import { SaveRefused } from "../../../../packages/shell/src/ui/SaveRefused.tsx";
import { BeatBy, EndLine, GivesUp, LastRuns, StreakLine } from "../../../../packages/shell/src/ui/Past.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { DIFFICULTIES, givesUpLine, streakLine } from "../../../../packages/shell/src/session/past.ts";
import { SETTINGS_TIP } from "../../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import { LOGO } from "../art.tsx";
import { TrainBar, bible } from "../chart.tsx";
import { backdropOf } from "../scene.tsx";
import { Lines, panelKey, wonSaid, TrainAtRest, trainBuilt } from "../pages.tsx";
import { AGAIN } from "../ran.ts";
import { castName } from "../said.ts";
import type { Shape } from "../shape.tsx";
import { START_LINK, StartLink } from "../start.tsx";
import { CONTROL, pageObs } from "../shape.tsx";
import { MARK_TIPS, TITLE_LINE, TITLE_ENGINE, TITLE_PLACE, DifficultyButton, difficulties, PaintedPlace } from "../title.tsx";
import { GAP, TAP } from "./rect.tsx";
import { PhoneRunBody } from "./chart.tsx";
import { BUTTON_PAD, ENDING_LINE_PX, ENDING_NAME_PX, PAST_LINE_PX, STANDS_PX, TITLE_LINE_PX, WAY_PX, phoneEndingLayout, phoneTitleLayout } from "./pages.tsx";
import { lostDim } from "../land.tsx";

type Props = ViewProps<Shape>;

/** A part of the page in its rect. */
const Abs = (props: { readonly r: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly children?: ReactNode; readonly style?: CSSProperties; readonly region?: string }) => (
  <div data-region={props.region} style={{ ...at(props.r), ...props.style }}>
    {props.children}
  </div>
);

// ---- the title and the new-run page --------------------------------------------------------------------------------

/** A mark in a top corner, a tap tall: a tap says whose it is. */
function Mark(props: { readonly artKey: string; readonly alt: string; readonly tip: { readonly title: string; readonly line: string }; readonly r: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly name: string }) {
  const tip = useTip(props.tip);
  return (
    <span {...tip} data-logo={props.name} role="img" aria-label={props.alt} style={{ ...at(props.r), display: "block" }}>
      <Art artKey={props.artKey} w={props.r.w} h={props.r.h} alt={props.alt} fit="contain" />
    </span>
  );
}

/** The poster on a phone: the place, the engine on the rail, the logo at the top left, the two marks along the foot. */
function PhonePoster(props: { readonly L: ReturnType<typeof phoneTitleLayout>; readonly alt: string }) {
  const { L } = props;
  const { w, h } = L.size;
  const part = (name: string) => L.parts.find((p) => p.name === name)!.r;
  const engine = part("engine");
  return (
    <>
      <PaintedPlace>
        <Abs r={{ x: 0, y: 0, w, h }}>
          <Art artKey={TITLE_PLACE} w={w} h={h} fit="cover" style={{ objectPosition: "50% 0%" }} />
        </Abs>
        <Abs r={engine}>
          <Art artKey={TITLE_ENGINE} w={engine.w} h={engine.h} fit="contain" />
        </Abs>
      </PaintedPlace>
      <h1 data-logo="title" style={{ ...at(L.logo), margin: 0 }}>
        <Art artKey={LOGO.title} w={L.logo.w} h={L.logo.h} alt={props.alt} fit="contain" />
      </h1>
      <Mark artKey={LOGO.railway} alt="CowTrain" tip={MARK_TIPS.railway} r={part("cowtrain")} name="cowtrain" />
      <Mark artKey={LOGO.authority} alt="CowTrans" tip={MARK_TIPS.authority} r={part("cowtrans")} name="cowtrans" />
    </>
  );
}

/** The board's look under the rail. */
const BOARD: CSSProperties = { borderRadius: "var(--radius)", textAlign: "center", padding: 8, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", gap: GAP };
const BUTTONS: CSSProperties = { display: "flex", gap: 8, justifyContent: "center", flexWrap: "nowrap" };
const BUTTON: CSSProperties = { fontSize: WAY_PX, minHeight: TAP, padding: `0 ${BUTTON_PAD}px` };
/** The most of his last runs the title's board marks on a phone, a finger wide each. */
const MARKS = 5;

/** The title on a phone: the poster, and on the board its line, its buttons in one row, and what he did before under them. */
export function PhoneTitle(props: Props) {
  const store = useStore();
  const words = store.game.words;
  const save = props.model.shell.save;
  const credits = (words.credits ?? []).length > 0;
  const going = goingOn(save);
  const row = [...(going === null ? ["NEW RUN"] : going.first ? [going.label, "NEW RUN"] : ["NEW RUN", going.label]), "SETTINGS", ...(credits ? ["CREDITS"] : [])];
  const L = phoneTitleLayout(props.box.size, { line: TITLE_LINE, rows: [row], notes: save.kind === "stale" ? [save.said] : [], marks: Math.min(MARKS, store.past.last.length), link: START_LINK, stands: going?.at != null });
  const button: CSSProperties = { ...BUTTON, padding: `0 ${L.pad}px` };
  const onward = going !== null && (
    <TipButton words={going.words} data-control="continue" data-move-on="continue" onClick={() => props.send({ kind: "continue" })} style={button}>
      {going.label}
      <GoesOn going={going} style={{ fontSize: STANDS_PX }} />
    </TipButton>
  );
  return (
    <div data-region="title" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <PhonePoster L={L} alt={words.title} />
      <div data-region="title-board" className="plate" style={{ ...at(L.board), ...BOARD }}>
        {TITLE_LINE !== "" && (
          <p data-words="story" style={{ margin: 0, fontSize: 14, lineHeight: 1.32 }}>
            {TITLE_LINE}
          </p>
        )}
        {save.kind === "stale" && <SaveRefused save={save} />}
        <div style={BUTTONS}>
          {going?.first === true && onward}
          <TipButton words={{ title: "New run", line: "Choose how hard, then start a run from the beginning." }} data-control="new-run" data-move-on="new-run" onClick={() => props.send({ kind: "newRunPage" })} style={button}>
            NEW RUN
          </TipButton>
          {going?.first === false && onward}
          <TipButton words={SETTINGS_TIP} data-control="settings" onClick={() => props.send({ kind: "drawer", open: SETTINGS_DRAWER })} style={button}>
            SETTINGS
          </TipButton>
          {credits && (
            <TipButton words={CREDITS_TIP} data-control="credits" onClick={() => props.send({ kind: "drawer", open: CREDITS_DRAWER })} style={button}>
              CREDITS
            </TipButton>
          )}
        </div>
        {L.past !== null && (
          <div data-region="past" style={{ ...BUTTONS, alignItems: "center", height: L.past.h }}>
            <StreakLine style={{ fontSize: PAST_LINE_PX }} />
            <LastRuns most={MARKS} />
          </div>
        )}
      </div>
      {L.link !== null && <StartLink send={props.send} style={{ ...at(L.link), display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap", fontSize: TITLE_LINE_PX, color: "var(--paper)" }} />}
    </div>
  );
}

/** The new-run page on a phone: the poster, and on the board the difficulty, its notices, and BACK and START. */
export function PhoneNewRun(props: Props) {
  const store = useStore();
  const variants = store.game.engine.variants;
  const [difficulty, setDifficulty] = useState<Difficulty>(store.lastDifficulty);
  const [variant, setVariant] = useState<string | null>(props.model.shell.variant);
  const tuning = store.inTuning && variants.length > 1;
  const givesUp = store.givesUp();
  const notes = [...(store.recordNotice ? [RECORD_NOTICE] : []), ...(givesUp === null ? [] : [givesUpLine(givesUp)])];
  // Its room is kept where either difficulty has something to say, so START stands still as he picks one.
  const line = DIFFICULTIES.map((d) => streakLine(store.past.streaks[d], d)).find((l) => l !== null) ?? "";
  const L = phoneTitleLayout(props.box.size, { line, rows: [["REGULAR", "HARD", "BACK", "START"], ...(tuning ? [variants.map((v) => v.title.toUpperCase())] : [])], notes });
  return (
    <div data-region="new-run" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <PhonePoster L={L} alt={store.game.words.title} />
      <div data-region="title-board" className="plate" style={{ ...at(L.board), ...BOARD }}>
        <StreakLine difficulty={difficulty} style={{ fontSize: TITLE_LINE_PX, lineHeight: 1.32 }} />
        {store.recordNotice && (
          <p className="small" data-region="record-notice" style={{ margin: 0, fontSize: 12 }}>
            {RECORD_NOTICE}
          </p>
        )}
        <GivesUp style={{ fontSize: 12, maxWidth: "none" }} />
        <div style={BUTTONS}>
          <span role="radiogroup" aria-label="Difficulty" style={{ display: "contents" }}>
            {difficulties(store.game.words.hard ?? HARD_LINE).map((d) => (
              <DifficultyButton key={d.v} d={d} on={difficulty === d.v} onPick={() => setDifficulty(d.v)} style={BUTTON} />
            ))}
          </span>
          <TipButton words={{ title: "Back", line: "Return to the title." }} data-control="back" onClick={() => props.send({ kind: "title" })} style={BUTTON}>
            BACK
          </TipButton>
          <TipButton words={{ title: "Start", line: `Begin the run on ${difficulty === "hard" ? "Hard" : "Regular"}.` }} data-control="start" data-move-on="start" onClick={() => props.send({ kind: "newRun", difficulty, variant })} style={BUTTON}>
            START
          </TipButton>
        </div>
        {tuning && (
          <div role="radiogroup" aria-label="Tuning" style={BUTTONS}>
            {variants.map((v) => (
              <TipButton key={v.name} words={{ title: v.title, line: "Play the game as it is tuned this way." }} role="radio" aria-checked={variant === v.name} data-selected={variant === v.name ? "true" : undefined} data-setting={`variant-${v.name}`} onClick={() => setVariant(v.name)} style={BUTTON}>
                {v.title.toUpperCase()}
              </TipButton>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---- the ending --------------------------------------------------------------------------------------------------------

/** A way on in its own rect. */
const WAY: CSSProperties = { minWidth: 0, minHeight: 0, padding: 0, fontSize: WAY_PX };

/** The run's end on a phone: its picture at the left over the story's lines; what the run was and the ways on in the column at the right. */
export function PhoneEnding(props: Props) {
  const lt = pageObs(props.model);
  const o = lt?.inner;
  const won = o?.screen.view === "over" && o.screen.result === "won";
  const panel = o?.screen.view === "over" ? o.screen.ending[0] : undefined;
  const lines = won
    ? [...(panel?.lines ?? []).map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says })), wonSaid(o)]
    : [
        { by: castName("villain"), text: bible("loss/line") },
        { by: castName("player"), text: bible("loss/answer") },
      ];
  const title = won ? (story.scenes.find((s) => s.key === "a3-end")?.title ?? "") : "";
  const L = phoneEndingLayout(props.box.size, { won, lines });
  const { w: Wd, h: Hd } = props.box.size;
  return (
    <>
      {!won && o !== undefined && (
        <div data-region="ending-place" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          {props.model.land === undefined && <Art artKey={backdropOf(o.run.act)} w={Wd} h={Hd} fit="cover" />}
          <span style={{ position: "absolute", inset: 0, background: "var(--game-band)", opacity: lostDim(props.model) }} />
        </div>
      )}
      <div data-region="ending" style={{ position: "absolute", inset: 0 }}>
        <span data-region="ending-picture" style={{ ...at(L.picture), display: "block", borderRadius: won ? 8 : 0, overflow: "hidden" }}>
          {won ? panel === undefined ? <TrainAtRest cars={trainBuilt(props.model)} w={L.picture.w} h={L.picture.h} /> : <Art artKey={panelKey(panel.panel)} w={L.picture.w} h={L.picture.h} fit="cover" /> : <Art artKey="char/villain/idle" w={L.picture.w} h={L.picture.h} fit="contain" alt={castName("villain")} />}
        </span>
        <Abs r={L.lines} style={{ ["--fs-lg" as string]: `${ENDING_LINE_PX}px`, ["--fs-sm" as string]: `${ENDING_NAME_PX}px` } as CSSProperties}>
          <Lines lines={lines} />
        </Abs>
        <Abs r={L.run} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: GAP, textAlign: "center" }}>
          {title !== "" && <h1 style={{ fontSize: 22, margin: 0 }}>{title}</h1>}
          <BeatBy />
          <EndLine style={{ fontSize: 14, lineHeight: 1.32 }} />
          <LastRuns named />
        </Abs>
        {o !== undefined && <AgainButton label={AGAIN} difficulty={o.run.difficulty} send={props.send} style={{ ...at(L.again), ...WAY }} />}
        <ChooseButton send={props.send} style={{ ...at(L.choose), ...WAY }} />
        <TipButton words={{ title: "Title", line: won ? "Back to the title. The run is won." : "Back to the title." }} data-control={CONTROL.toTitle} data-move-on="title" onClick={() => props.send({ kind: "title" })} style={{ ...QUIET, ...at(L.title), ...WAY }}>
          TITLE
        </TipButton>
      </div>
      <TrainBar model={props.model} send={props.send} />
    </>
  );
}

// ---- a drink taken ---------------------------------------------------------------------------------------------------

/** A drink just taken at a station, on a phone: the chart whose ways go on, and the board beside her (pages.tsx `Rest`). */
export function PhoneRest(props: Props) {
  return (
    <div data-region="rest" style={{ position: "absolute", inset: 0 }}>
      <PhoneRunBody model={props.model} size={props.box.size} drink={props.model.rest?.heal ?? 0} />
      <TrainBar model={props.model} send={props.send} train />
    </div>
  );
}
