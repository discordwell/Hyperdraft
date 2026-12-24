// The title and the new-run page (game.ts `Views.title`, `Views.newRun`), on the desk and on a phone: one night seen from
// beside the line. On the title the whole of the engine she stole stands there, the menu lettered on the side of the car
// behind it, and the Devil, who has noticed, gallops as a shadow on the moon. NEW RUN pulls the train on, and its caboose
// stands there with what is after it: on REGULAR he is far behind, on HARD he is at her steps. The land, the train and he
// are the stage's (scene.tsx), under the same night as the page paints it until the stage stands (night.tsx).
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
// The controls are the shell's own title's (app/Title.tsx): CONTINUE when the slot holds a run this build loads, with
// where it stands under it (ran.ts `goesOn`), or after NEW RUN the way to the ending of one that is won (app/going-on.ts);
// NEW RUN; and along the car's sill SETTINGS, CREDITS, PLAN A RUN in a build that has the page, and RULES; and at the
// foot TUTORIAL (app/Starts.tsx). Each has its tooltip; a save this build cannot load says why in one line. No other words.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import type { Difficulty, Rect, ViewProps } from "../../../packages/shell/src/game.ts";
import { GoesOn } from "../../../packages/shell/src/app/GoesOn.tsx";
import { RECORD_NOTICE } from "../../../packages/protocol/src/runlog/words.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { goingOn } from "../../../packages/shell/src/app/going-on.ts";
import { REGULAR_UNDO, difficultyLine } from "../../../packages/shell/src/app/NewRun.tsx";
import { useStarts } from "../../../packages/shell/src/app/Starts.tsx";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { CREDITS_DRAWER, CREDITS_TIP } from "../../../packages/shell/src/ui/Credits.tsx";
import { GivesUp, LastRuns, StreakLine } from "../../../packages/shell/src/ui/Past.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { PLAN_TIP, RULES_TIP, SETTINGS_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { PLAN_PAGE, openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { story } from "../bible/story.ts";
import { LOGO } from "./art.tsx";
import { useEscape } from "./back.ts";
import type { MarkAt } from "./front.ts";
import { newRunLayout, titleLayout } from "./front.ts";
import { OVER, lettered } from "./kit.tsx";
import { Painted, PaintedPlace } from "./night.tsx";
import type { Shape } from "./shape.tsx";
import { StartLink } from "./start.tsx";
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

export function Title(props: Props) {
  const { size } = props.box;
  const form = props.box.form ?? "desk";
  const store = useStore();
  const { words } = store.game;
  const { save } = props.model.shell;
  useEffect(() => expects(!store.story), [store.story]);
  const l = titleLayout(size, form);
  const going = goingOn(save);
  const { tutorial } = useStarts();
  const [first, second] = [{ ...at(l.first), fontSize: l.px.first }, { ...at(l.second), fontSize: l.px.second }];
  // Alone on the car it has both their rooms.
  const alone = { ...at({ ...l.first, h: l.second.y + l.second.h - l.first.y }), fontSize: l.px.alone };
  const newRun = (lit: boolean, style: CSSProperties) => (
    <TipButton words={{ title: "New run", line: "Choose how hard, then start a run from the beginning." }} data-control="new-run" data-move-on="new-run" {...lettered(style, lit)} onClick={() => props.send({ kind: "newRunPage" })}>
      <span>NEW RUN</span>
    </TipButton>
  );
  const onward = going !== null && (
    <TipButton words={going.words} data-control="continue" data-move-on="continue" {...lettered(going.first ? first : second, going.first)} onClick={() => props.send({ kind: "continue" })}>
      <span>{going.label}</span>
      <GoesOn going={going} style={{ fontSize: l.px.where }} />
    </TipButton>
  );
  const small = { fontSize: l.px.small, height: l.small.h, minWidth: 44, minHeight: 0 };
  return (
    <div data-region="title" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <PaintedPlace>
        <Painted W={size.w} H={size.h} l={l} />
      </PaintedPlace>
      <div data-region="title-head" style={{ position: "absolute", inset: 0 }}>
        <h1 data-logo="title" style={at(l.logo, { margin: 0 })}>
          <Art artKey={LOGO.title} w={l.logo.w} h={l.logo.h} alt={words.title} fit="contain" />
        </h1>
        {TITLE_LINE !== "" && (
          <p data-words="story" style={{ position: "absolute", left: l.line.x, top: l.line.y, margin: 0, fontSize: l.line.px, fontWeight: 600, whiteSpace: "nowrap", ...OVER }}>
            {TITLE_LINE}
          </p>
        )}
        {/* His wins in a row and his last runs (2026-12-22): nothing for a browser that finished none. */}
        <div style={{ position: "absolute", left: l.past.x, top: l.past.y, fontSize: l.past.px, display: "flex", flexDirection: "column", gap: 4, ...OVER }}>
          {save.kind === "stale" && <SaveRefused save={save} />}
          {store.past.last.length > 0 && (
            <div data-region="past" style={{ display: "flex", alignItems: "center", gap: form === "phone" ? 4 : 16 }}>
              <StreakLine />
              <LastRuns named={form === "desk"} most={MARKS[form]} />
            </div>
          )}
        </div>
        <Mark artKey={LOGO.authority} alt="CowTrans" tip={MARK_TIPS.authority} r={l.authority} name="cowtrans" />
        <div style={{ position: "absolute", left: l.start.x, top: l.start.y, display: "flex", alignItems: "center", gap: l.start.px * 1.4, fontSize: l.start.px, fontWeight: 600, whiteSpace: "nowrap", ...OVER }}>
          {tutorial !== null && (
            <button {...tutorial.button} {...lettered({ fontSize: l.px.small, height: 44, minWidth: 44, minHeight: 0 }, tutorial.lit)}>
              TUTORIAL
            </button>
          )}
          <StartLink send={props.send} style={{ height: 44, lineHeight: "44px" }} />
        </div>
      </div>
      {/* What is lettered on the train goes with it (turn.tsx). */}
      <div data-region="title-board" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <Mark artKey={LOGO.railway} alt="CowTrain" tip={MARK_TIPS.railway} r={l.railway} name="cowtrain" />
        {going === null || !going.first ? newRun(true, going === null ? alone : first) : onward}
        {going !== null && (going.first ? newRun(false, second) : onward)}
        <div style={at(l.small, { display: "flex", gap: `0 ${l.px.small * 0.95}px` })}>
          <TipButton words={SETTINGS_TIP} data-control="settings" {...lettered(small)} onClick={() => props.send({ kind: "drawer", open: SETTINGS_DRAWER })}>
            SETTINGS
          </TipButton>
          {(words.credits ?? []).length > 0 && (
            <TipButton words={CREDITS_TIP} data-control="credits" {...lettered(small)} onClick={() => props.send({ kind: "drawer", open: CREDITS_DRAWER })}>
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
    </div>
  );
}

/** What each difficulty says (the shell's new-run page's words; Hard's, the game's own), and what of it stands on its button. */
export const difficulties = (words: Parameters<typeof difficultyLine>[0]): readonly { readonly v: Difficulty; readonly label: string; readonly title: string; readonly line: string; readonly small: string }[] => [
  { v: "regular", label: "REGULAR", title: "Regular", line: difficultyLine(words, "regular"), small: REGULAR_UNDO },
  { v: "hard", label: "HARD", title: "Hard", line: difficultyLine(words, "hard"), small: difficultyLine(words, "hard") },
];

export function DifficultyButton(props: { readonly d: ReturnType<typeof difficulties>[number]; readonly on: boolean; readonly onPick: () => void; readonly style?: CSSProperties; readonly children?: ReactNode }) {
  const tip = useTip({ title: props.d.title, line: props.d.line });
  return (
    <button type="button" {...tip} style={props.style} role="radio" aria-checked={props.on} aria-label={`${props.d.label}: ${props.d.line}`} data-selected={props.on ? "true" : undefined} data-setting={`difficulty-${props.d.v}`} onClick={props.onPick}>
      {props.children ?? props.d.label}
    </button>
  );
}

/**
 * The new-run page: how hard, the tunings while the game is in tuning, the notices, BACK and START, as the shell's own
 * page (app/NewRun.tsx) offers them. What each does stands on its button, so nobody has to point at it (the owner's
 * local agent, 2026-12-23).
 */
export function NewRunPage(props: Props) {
  const { size } = props.box;
  const form = props.box.form ?? "desk";
  const store = useStore();
  const { variants } = store.game.engine;
  const [difficulty, setDifficulty] = useState<Difficulty>(store.lastDifficulty);
  const [variant, setVariant] = useState<string | null>(props.model.shell.variant);
  const l = newRunLayout(size, form, difficulty === "hard");
  const { send } = props;
  // The stage shows how hard it stands picked: he is far behind, or at her steps (scene.tsx `newRunScene`).
  useEffect(() => send({ kind: "local", msg: { t: "asks", how: difficulty } }), [send, difficulty]);
  useEffect(() => () => send({ kind: "local", msg: { t: "asks", how: null } }), [send]);
  const place = (r: Rect, px: number): CSSProperties => ({ ...at(r), fontSize: px, minWidth: 0, minHeight: 0, pointerEvents: "auto" });
  const page = useEscape(() => send({ kind: "title" }));
  return (
    <div ref={page} data-region="new-run" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <h1 className="sr-only">{store.game.words.title}</h1>
      <PaintedPlace>
        <Painted W={size.w} H={size.h} l={l} />
      </PaintedPlace>
      <div style={{ position: "absolute", left: l.says.x, top: l.says.y, width: l.says.w, fontSize: l.px.says, fontWeight: 600, lineHeight: 1.3, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 6, ...OVER }}>
        <GivesUp style={{ textAlign: "left", maxWidth: "none", fontSize: "inherit" }} />
        <StreakLine difficulty={difficulty} />
        {store.recordNotice && (
          <p data-region="record-notice" style={{ margin: 0 }}>
            {RECORD_NOTICE}
          </p>
        )}
        {store.inTuning && variants.length > 1 && (
          <div className="row" role="radiogroup" aria-label="Tuning" style={{ gap: 14 }}>
            {variants.map((v) => (
              <TipButton key={v.name} words={{ title: v.title, line: "Play the game as it is tuned this way." }} role="radio" aria-checked={variant === v.name} data-selected={variant === v.name ? "true" : undefined} data-setting={`variant-${v.name}`} onClick={() => setVariant(v.name)}>
                {v.title.toUpperCase()}
              </TipButton>
            ))}
          </div>
        )}
      </div>
      <div data-region="picks" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <div role="radiogroup" aria-label="Difficulty" style={{ display: "contents" }}>
          {difficulties(store.game.words).map((d) => (
            <DifficultyButton key={d.v} d={d} on={difficulty === d.v} onPick={() => setDifficulty(d.v)} style={{ ...place(l[d.v], l.px.pick), display: "flex", flexDirection: "column", alignItems: "flex-start", justifyContent: "center", gap: ".1em", padding: `0 ${l.px.pick * 0.6}px`, textAlign: "left", whiteSpace: "nowrap" }}>
              {d.label}
              <small style={{ ...(form === "phone" && d.v === "regular" ? { whiteSpace: "normal" } : {}), fontFamily: "var(--font-body)", fontSize: l.px.line, fontWeight: 600, letterSpacing: "normal", wordSpacing: "normal", textTransform: "none", lineHeight: 1.1 }}>{d.small}</small>
            </DifficultyButton>
          ))}
        </div>
        <TipButton words={{ title: "Back", line: "Return to the title." }} data-control="back" onClick={() => send({ kind: "title" })} style={{ ...place(l.back, l.px.back), padding: 0 }}>
          BACK
        </TipButton>
        <TipButton words={{ title: "Start", line: `Begin the run on ${difficulty === "hard" ? "Hard" : "Regular"}.` }} data-control="start" data-move-on="start" onClick={() => send({ kind: "newRun", difficulty, variant })} style={{ ...place(l.start, l.px.start), padding: 0 }}>
          START
        </TipButton>
      </div>
    </div>
  );
}
