// Last Train's title page (game.ts `Views.title`; the early slice's art unit, 2026-12-14), drawn as a timetable poster
// of the railway's: the Low Country at dusk, the stolen engine on the line, the title as its logo, and the world's two
// bodies' marks along the poster's foot.
//
// 2026-12-14, LN311, LN312 and LN313 (the owner: "The official title and the title that you show can be "Last
// Train."", "it should look like Caltrain and Caltrans logos"): the title is drawn as the `logo/last_train` picture
// (alt "Last Train"), a transit agency's wordmark in its own lettering and mark, copying no real agency's artwork.
// 2026-12-14, LN304, LN305 and LN308: CowTrain, the railway Daisy stole her engine from, and CowTrans, the authority
// over Cow Hell's roads and rails, each by its own cow-themed logo (`logo/cowtrain`, `logo/cowtrans`), small, where a
// poster of the railway prints its operator's mark and the authority's.
// 2026-12-13, the pitch (BRIEF 5.37), the owner's words, kept: the one line under the logo is the bible's `title/line`,
// "You stole a locomotive from the Devil. He's noticed."
//
// The controls are the shell's own title's (app/Title.tsx): CONTINUE when the slot holds a run this build loads, or after
// NEW RUN the way to the ending of one that is won (app/going-on.ts), NEW RUN, SETTINGS, CREDITS for a game with credits,
// each with its tooltip; a save this build cannot load says why in one line. No other words.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import type { Difficulty, ViewProps } from "../../../packages/shell/src/game.ts";
import { useParts, useStore } from "../../../packages/shell/src/app/context.tsx";
import { GoesOn } from "../../../packages/shell/src/app/GoesOn.tsx";
import { goingOn } from "../../../packages/shell/src/app/going-on.ts";
import { awaited, quiet } from "../../../packages/shell/src/art/coming.ts";
import { HARD_LINE, REGULAR_LINE } from "../../../packages/shell/src/app/NewRun.tsx";
import { RECORD_NOTICE } from "../../../packages/protocol/src/runlog/words.ts";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { CREDITS_DRAWER, CREDITS_TIP } from "../../../packages/shell/src/ui/Credits.tsx";
import { GivesUp, LastRuns, StreakLine } from "../../../packages/shell/src/ui/Past.tsx";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import { SETTINGS_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { story } from "../bible/story.ts";
import { LOGO } from "./art.tsx";
import type { Shape } from "./shape.tsx";
import { SIZES } from "./sizes.tsx";
import { StartLink } from "./start.tsx";

/** The pitch's line, the bible's `title/line`. */
export const TITLE_LINE: string = story.strings?.find((s) => s.path === "title/line")?.text ?? "";

/** The poster's place: the Low Country, Act 1's line. */
export const TITLE_PLACE = "bg/low_country/line";
/** The engine on the line: its idle final, drawn as a picture. */
export const TITLE_ENGINE = "char/engine/idle";

/** The logos' own sizes (their finals' width over height), so each is drawn whole at its height. */
const LOGO_ASPECT = { title: 2193 / 426, railway: 2055 / 426, authority: 2166 / 426 } as const;

/** What the two marks along the poster's foot say behind a hover: whose marks they are. */
export const MARK_TIPS = {
  railway: { title: "CowTrain", line: "The Devil's railway. Every herd rides it in, and nobody rides it out. Until you." },
  authority: { title: "CowTrans", line: "The Devil's authority over every road and rail in Cow Hell. Its rules are a load of bull." },
} as const;

/** The place's picture in its own pixels (bg.low_country.line), and its rail's row in it (packet section 3: row 0.39). */
export const PLACE_PX = { w: 1672, h: 941, rail: 0.39 } as const;

/** Where each part of the poster stands in the design box (W by H): a pure function of the box's size. */
export function titleLayout(W: number, H: number) {
  // The place covers the box from its top, so its rail stands on the picture's row 0.39 at the scale that covers.
  const rail = Math.round(PLACE_PX.rail * PLACE_PX.h * Math.max(W / PLACE_PX.w, H / PLACE_PX.h));
  const logoH = Math.min((W * 0.62) / LOGO_ASPECT.title, H * 0.15);
  const logo = { x: (W - logoH * LOGO_ASPECT.title) / 2, y: Math.round(H * 0.045), w: logoH * LOGO_ASPECT.title, h: logoH };
  const engineSize = SIZES["char.engine.idle"];
  const engineH = H * 0.17;
  const engineW = engineSize === undefined ? engineH * 3 : (engineH * engineSize.w) / engineSize.h;
  // Its wheels on the rail: the picture's foot is its alpha box's, a few px over the file's.
  const foot = engineSize === undefined ? 0 : ((engineSize.h - engineSize.box[3]) / engineSize.h) * engineH;
  const engine = { x: (W - engineW) / 2, y: rail - engineH + foot, w: engineW, h: engineH };
  const markH = Math.max(26, Math.round(H * 0.042));
  const marks = {
    railway: { x: 16, y: H - 16 - markH, w: markH * LOGO_ASPECT.railway, h: markH },
    authority: { x: W - 16 - markH * LOGO_ASPECT.authority, y: H - 16 - markH, w: markH * LOGO_ASPECT.authority, h: markH },
  };
  const board = { x: (W - 400) / 2, y: rail + Math.round(H * 0.05), w: 400 };
  return { rail, logo, engine, marks, board };
}

/** A small mark along the poster's foot, its owner behind a hover. */
function Mark(props: { readonly artKey: string; readonly alt: string; readonly tip: { readonly title: string; readonly line: string }; readonly at: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly name: string }) {
  const tip = useTip(props.tip);
  return (
    <span {...tip} data-logo={props.name} role="img" aria-label={props.alt} style={{ position: "absolute", left: props.at.x, top: props.at.y, width: props.at.w, height: props.at.h, display: "block" }}>
      <Art artKey={props.artKey} w={props.at.w} h={props.at.h} alt={props.alt} fit="contain" />
    </span>
  );
}

const Abs = (props: { readonly at: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly children: ReactNode }) => <div style={{ position: "absolute", left: props.at.x, top: props.at.y, width: props.at.w, height: props.at.h }}>{props.children}</div>;

export function Title(props: ViewProps<Shape>) {
  const { w: W, h: H } = props.box.size;
  const store = useStore();
  const words = store.game.words;
  const save = props.model.shell.save;
  const L = titleLayout(W, H);
  const going = goingOn(save);
  const onward = going !== null && (
    <TipButton words={going.words} data-control="continue" data-move-on="continue" onClick={() => props.send({ kind: "continue" })}>
      {going.label}
      <GoesOn going={going} />
    </TipButton>
  );
  return (
    <div data-region="title" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <Poster W={W} H={H} alt={words.title} />
      {/* The timetable board: a flat plum panel on the open ground, the line and the controls on it (packet section 5). */}
      <div data-region="title-board" className="col plate" style={{ position: "absolute", left: L.board.x, top: L.board.y, width: L.board.w, alignItems: "stretch", gap: 10, padding: "14px 24px 18px", borderRadius: "var(--radius)", textAlign: "center" }}>
        {TITLE_LINE !== "" && (
          <p data-words="story" style={{ margin: "0 0 6px", fontSize: "var(--fs-lg)" }}>
            {TITLE_LINE}
          </p>
        )}
        {going?.first === true && onward}
        <TipButton words={{ title: "New run", line: "Choose how hard, then start a run from the beginning." }} data-control="new-run" data-move-on="new-run" onClick={() => props.send({ kind: "newRunPage" })}>
          NEW RUN
        </TipButton>
        {going?.first === false && onward}
        {/* His wins in a row and his last runs (2026-12-22): nothing for a browser that finished none. */}
        {store.past.last.length > 0 && (
          <div data-region="past" className="col" style={{ gap: 2, alignItems: "center" }}>
            <StreakLine />
            <LastRuns named />
          </div>
        )}
        <TipButton words={SETTINGS_TIP} data-control="settings" onClick={() => props.send({ kind: "drawer", open: SETTINGS_DRAWER })}>
          SETTINGS
        </TipButton>
        {(words.credits ?? []).length > 0 && (
          <TipButton words={CREDITS_TIP} data-control="credits" onClick={() => props.send({ kind: "drawer", open: CREDITS_DRAWER })}>
            CREDITS
          </TipButton>
        )}
        {save.kind === "stale" && <SaveRefused save={save} />}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 16, height: L.marks.railway.h, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
        <StartLink send={props.send} style={{ fontSize: "var(--fs-md)", color: "var(--paper)", pointerEvents: "auto" }} />
      </div>
    </div>
  );
}

/** Whether the stage draws the poster's place and its train, going by (scene.tsx `titleScene`): where the page has one. */
export function useStaged(): boolean {
  return useParts().Stage !== null;
}

/** Whether the stage has once stood with all its paintings since the page was opened: from then on the title is the stage's from its first frame. */
let stood = false;
/** How long the page's own painting takes to go off the stage's, ms. */
const GOES_MS = 260;
/** What the stage waits for: its canvas, until which the page draws the scene under it (stage/fallback.tsx `StageUnder`; a stage with no canvas has none), and every picture asked for. */
const stageWaits = (): readonly string[] => (document.querySelector('[data-region="stage"]') === null || document.querySelector('[data-stage="under"]') !== null ? ["the stage"] : awaited());

/**
 * The poster's place and engine as the page paints them: all there is where no stage draws them, and else over the stage
 * until it stands with its own paintings, then faded off it.
 * Regression (2026-12-23, filmed on a slow line): the painted title that stands before the script gave way to flat bands
 * and boxes, for as long as the stage's pictures took to come.
 */
export function PaintedPlace(props: { readonly children: ReactNode }) {
  const staged = useStaged();
  const [over, setOver] = useState<"stands" | "goes" | "gone">(stood ? "gone" : "stands");
  useEffect(() => {
    if (!staged || over !== "stands") return;
    let here = true;
    void quiet(stageWaits).then(() => {
      stood = true;
      if (here) setOver("goes");
    });
    return () => {
      here = false;
    };
  }, [staged, over]);
  if (!staged) return <>{props.children}</>;
  if (over === "gone") return null;
  return (
    <div data-poster={over} aria-hidden="true" onTransitionEnd={() => setOver("gone")} style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: over === "goes" ? 0 : 1, transition: `opacity ${GOES_MS}ms` }}>
      {props.children}
    </div>
  );
}

/** The poster behind the title and the new-run page: the place, the engine on the line and the logo, its marks at the foot. */
function Poster(props: { readonly W: number; readonly H: number; readonly alt: string }) {
  const L = titleLayout(props.W, props.H);
  return (
    <>
      <PaintedPlace>
        <Abs at={{ x: 0, y: 0, w: props.W, h: props.H }}>
          <Art artKey={TITLE_PLACE} w={props.W} h={props.H} fit="cover" style={{ objectPosition: "50% 0%" }} />
        </Abs>
        <Abs at={L.engine}>
          <Art artKey={TITLE_ENGINE} w={L.engine.w} h={L.engine.h} fit="contain" />
        </Abs>
      </PaintedPlace>
      <h1 data-logo="title" style={{ position: "absolute", left: L.logo.x, top: L.logo.y, width: L.logo.w, height: L.logo.h, margin: 0 }}>
        <Art artKey={LOGO.title} w={L.logo.w} h={L.logo.h} alt={props.alt} fit="contain" />
      </h1>
      <Mark artKey={LOGO.railway} alt="CowTrain" tip={MARK_TIPS.railway} at={L.marks.railway} name="cowtrain" />
      <Mark artKey={LOGO.authority} alt="CowTrans" tip={MARK_TIPS.authority} at={L.marks.authority} name="cowtrans" />
    </>
  );
}

/** What each difficulty says behind a hover (the shell's new-run page's words; Hard's, the game's own). */
export const difficulties = (hard: string): readonly { readonly v: Difficulty; readonly label: string; readonly title: string; readonly line: string }[] => [
  { v: "regular", label: "REGULAR", title: "Regular", line: REGULAR_LINE },
  { v: "hard", label: "HARD", title: "Hard", line: hard },
];

export function DifficultyButton(props: { readonly d: ReturnType<typeof difficulties>[number]; readonly on: boolean; readonly onPick: () => void; readonly style?: CSSProperties }) {
  const tip = useTip({ title: props.d.title, line: props.d.line });
  return (
    <button type="button" {...tip} style={props.style} role="radio" aria-checked={props.on} aria-label={`${props.d.label}: ${props.d.line}`} data-selected={props.on ? "true" : undefined} data-setting={`difficulty-${props.d.v}`} onClick={props.onPick}>
      {props.d.label}
    </button>
  );
}

/**
 * The new-run page (game.ts `Views.newRun`), on the title's poster: the logo over the line, and on the timetable board
 * the difficulty, the tunings while the game is in tuning, the notices and BACK and START, as the shell's own page
 * (app/NewRun.tsx) offers them. Regression (early slice, verifier r1 finding 6): the shell's page drew "LAST TRAIN" in
 * plain letters on a flat ground, the one page between the poster and the run with no logo and no picture.
 */
export function NewRunPage(props: ViewProps<Shape>) {
  const { w: W, h: H } = props.box.size;
  const store = useStore();
  const variants = store.game.engine.variants;
  const [difficulty, setDifficulty] = useState<Difficulty>(store.lastDifficulty);
  const [variant, setVariant] = useState<string | null>(props.model.shell.variant);
  const L = titleLayout(W, H);
  return (
    <div data-region="new-run" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <Poster W={W} H={H} alt={store.game.words.title} />
      <div data-region="title-board" className="col plate" style={{ position: "absolute", left: L.board.x, top: L.board.y, width: L.board.w, alignItems: "center", gap: 12, padding: "16px 24px 18px", borderRadius: "var(--radius)", textAlign: "center" }}>
        <div className="row" role="radiogroup" aria-label="Difficulty" style={{ gap: 10 }}>
          {difficulties(store.game.words.hard ?? HARD_LINE).map((d) => (
            <DifficultyButton key={d.v} d={d} on={difficulty === d.v} onPick={() => setDifficulty(d.v)} />
          ))}
        </div>
        <StreakLine difficulty={difficulty} />
        {store.inTuning && variants.length > 1 && (
          <div className="row" role="radiogroup" aria-label="Tuning" style={{ gap: 10 }}>
            {variants.map((v) => (
              <TipButton key={v.name} words={{ title: v.title, line: "Play the game as it is tuned this way." }} role="radio" aria-checked={variant === v.name} data-selected={variant === v.name ? "true" : undefined} data-setting={`variant-${v.name}`} onClick={() => setVariant(v.name)}>
                {v.title.toUpperCase()}
              </TipButton>
            ))}
          </div>
        )}
        {store.recordNotice && (
          <p className="small" data-region="record-notice" style={{ margin: 0 }}>
            {RECORD_NOTICE}
          </p>
        )}
        <GivesUp />
        <div className="row" style={{ gap: 10 }}>
          <TipButton words={{ title: "Back", line: "Return to the title." }} data-control="back" onClick={() => props.send({ kind: "title" })}>
            BACK
          </TipButton>
          <TipButton words={{ title: "Start", line: `Begin the run on ${difficulty === "hard" ? "Hard" : "Regular"}.` }} data-control="start" data-move-on="start" onClick={() => props.send({ kind: "newRun", difficulty, variant })}>
            START
          </TipButton>
        </div>
      </div>
    </div>
  );
}
