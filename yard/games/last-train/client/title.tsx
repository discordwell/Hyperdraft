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
// 2026-12-24, the owner: "general rule instead of the hard/easy start where you have to click new game and then
// difficulty every game should have a "Regular" and a "Hard" difficulty options, as well as a tutorial that you can click
// on". What each is called, what a press on it does and asks first, and which is lit are the shell's (app/Starts.tsx);
// the cars, the letters' room and he are this page's.
//
// The tutorial ends on this page too (fight.tsx), which then says how that went in the logo's place. On the ground stand
// the Slag Run's quiet line and, small, SETTINGS, CREDITS, PLAN A RUN in a build that has the page, and WIKI. Each has
// its tooltip; a save this build cannot load says why in one line. No other words.

import { useEffect } from "react";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { RecordNotice } from "../../../packages/shell/src/app/NewRun.tsx";
import type { Way } from "../../../packages/shell/src/app/Starts.tsx";
import { useStarts } from "../../../packages/shell/src/app/Starts.tsx";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { CREDITS_DRAWER, CREDITS_TIP } from "../../../packages/shell/src/ui/Credits.tsx";
import { LastRuns, StreakLine } from "../../../packages/shell/src/ui/Past.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { PLAN_TIP, WIKI_TIP, SETTINGS_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import { SoundButton } from "../../../packages/shell/src/ui/Sound.tsx";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { PLAN_PAGE, openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { story } from "../bible/story.ts";
import { LOGO } from "./art.tsx";
import type { Board, MarkAt } from "./front.ts";
import { titleLayout } from "./front.ts";
import { CutTitle, OVER, lettered } from "./kit.tsx";
import { Painted, PaintedPlace } from "./night.tsx";
import type { Ready, Shape } from "./shape.tsx";
import { StartLink } from "./start.tsx";
import { expects } from "./telling.ts";
import { asTextTo } from "./text.ts";
import { TRIAL, isTrial } from "./trying.ts";

type Props = ViewProps<Shape>;

/** The pitch's line, the bible's `title/line`. */
const TITLE_LINE: string = story.strings?.find((s) => s.path === "title/line")?.text ?? "";

/** What the two marks say behind a hover: whose marks they are. */
const MARK_TIPS = {
  railway: { title: "CowTrain", line: "The Devil's railway. Every herd rides it in, and nobody rides it out. Until you." },
  authority: { title: "CowTrans", line: "The Devil's authority over every road and rail out here. Its rules are a load of bull." },
} as const;

/** How wide a letter of a car's line stands, in ems: at larger words the line grows as far as its panel is wide. */
const LETTER = 0.43;
/** The size of the line that asks whether his run is to go, `w` wide. Its panel holds two lines and no third: it grows as far as they do, and where it takes three as drawn it stays. */
const askedPx = (chars: number, px: number, w: number): string => asTextTo(px, LETTER * chars * px > 2 * w ? px : (2 * w * 0.96) / (LETTER * chars));
/** How many of his last runs the title marks. */
const MARKS = { desk: 12, phone: 5 } as const;

/** One of the two bodies' marks, its owner behind a hover. */
function Mark(props: { readonly artKey: string; readonly alt: string; readonly tip: { readonly title: string; readonly line: string }; readonly r: MarkAt; readonly name: string }) {
  const { r } = props;
  const tip = useTip(props.tip);
  return (
    <span {...tip} data-logo={props.name} role="img" aria-label={props.alt} style={at(r, { boxSizing: "border-box", display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: r.foot, pointerEvents: "auto" })}>
      <Art artKey={props.artKey} w={r.picture.w} h={r.picture.h} alt={props.alt} fit="contain" />
    </span>
  );
}

/** What the page says to somebody who comes from the tutorial. */
const READY: Readonly<Record<Ready, string>> = { won: "You're ready", lost: "Once more?" };

/** The bosses to open directly, where the address asks for them (trying.ts). */
function Trial(props: { readonly left: number; readonly top: number }) {
  const { it } = useLater(TRIAL);
  useEffect(() => void TRIAL.want(), []);
  return it === null ? null : <it.Bosses style={props} />;
}

export function Title(props: Props) {
  const { size } = props.box;
  const form = props.box.form ?? "desk";
  const { send, model } = props;
  const store = useStore();
  const { words } = store.game;
  const { save } = model.shell;
  useEffect(() => expects(!store.story), [store.story]);
  const { onward, regular, hard, tutorial, ending } = useStarts();
  const l = titleLayout(size, form, onward !== null);
  const { ready } = model;
  const ways: Readonly<Record<Board["id"], Way | null>> = { continue: onward, regular, hard, tutorial };
  const board = (b: Board) => {
    const way = ways[b.id];
    if (way === null) return null;
    // Whoever lost the tutorial's fight is shown to it once more before a run.
    const lit = way.asking || (ready === "lost" ? b.id === "tutorial" : way.lit);
    // At rest a line stands close under its word, and the two in the middle of the panel by what is seen of them.
    const lined = way.line !== null && !way.asking;
    const button = (
      <button key={b.id} {...way.button} {...lettered({ ...at(b.room), padding: `0 ${b.side}px ${lined ? 0.09 * b.px : 0}px`, alignItems: "center", textAlign: "center", fontSize: way.asking ? b.asks.word : b.px }, lit)}>
        <span>{way.word.toUpperCase()}</span>
        {way.line !== null && (
          <small {...(way.asking ? { role: "status" } : {})} style={{ display: "block", marginTop: lined ? -0.14 * b.px : 0, fontSize: way.asking ? askedPx(way.line.length, b.asks.line, b.room.w - 2 * b.side) : asTextTo(b.line, (b.room.w - 2 * b.side) / (LETTER * way.line.length)), whiteSpace: "normal", textWrap: "balance" }}>
            {/* By this name the title before the script finds where to say where her run stands (app/early.ts). */}
            {b.id === "continue" ? <span data-region="goes-on" style={{ font: "inherit", letterSpacing: "inherit", textTransform: "inherit" }}>{way.line}</span> : way.line}
          </small>
        )}
      </button>
    );
    if (b.id !== "hard") return button;
    const points = (on: boolean) => () => send({ kind: "local", msg: { t: "asks", how: on ? "hard" : null } });
    return (
      <span key={b.id} style={{ display: "contents" }} onPointerEnter={points(true)} onPointerLeave={points(false)} onFocus={points(true)} onBlur={points(false)}>
        {button}
      </span>
    );
  };
  const small = { fontSize: asText(l.small.px), height: l.small.h, minWidth: 44, minHeight: 0 };
  return (
    <div data-region="title" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <PaintedPlace>
        <Painted W={size.w} H={size.h} l={l} rides={model.asks === "hard"} />
      </PaintedPlace>
      {isTrial() && <Trial left={l.line.x} top={l.line.y + 5.5 * l.line.px} />}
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
              <p data-words="story" style={{ position: "absolute", left: l.line.x, top: l.line.y, margin: 0, fontSize: asText(l.line.px), fontWeight: 600, whiteSpace: "nowrap", ...OVER }}>
                {TITLE_LINE}
              </p>
            )}
          </>
        )}
        {/* His wins in a row and his last runs (2026-12-22), and the way to the ending of one he won; for somebody new, that runs are recorded. */}
        <div style={{ position: "absolute", left: l.past.x, top: l.past.y, maxWidth: l.past.w, fontSize: asText(l.past.px), display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4, ...OVER }}>
          {save.kind === "stale" && <SaveRefused save={save} />}
          {store.past.last.length > 0 && (
            <div data-region="past" style={{ display: "flex", alignItems: "center", gap: form === "phone" ? 4 : 16 }}>
              <StreakLine />
              <LastRuns named={form === "desk"} most={MARKS[form]} />
            </div>
          )}
          {ending !== null && (
            <button {...ending.button} {...lettered(small)}>
              {ending.word}
            </button>
          )}
          <RecordNotice holds style={{ fontSize: "inherit", fontWeight: 600, lineHeight: 1.3, textAlign: "left" }} />
        </div>
        <Mark artKey={LOGO.authority} alt="CowTrans" tip={MARK_TIPS.authority} r={l.authority} name="cowtrans" />
        <StartLink send={send} style={{ position: "absolute", left: l.start.x, top: l.start.y, height: 44, lineHeight: "44px", fontSize: asText(l.start.px), fontWeight: 600, whiteSpace: "nowrap", ...OVER }} />
        <div style={{ position: "absolute", left: l.small.x, top: l.small.y, display: "flex", gap: "0 .95em", fontSize: asText(l.small.px) }}>
          <SoundButton row {...lettered(small)} />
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
            <TipButton words={WIKI_TIP} data-control="rules" {...lettered(small)} onClick={() => openWiki()}>
              WIKI
            </TipButton>
          )}
        </div>
      </div>
      {/* What is lettered on the train. */}
      <div data-region="title-board" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <Mark artKey={LOGO.railway} alt="CowTrain" tip={MARK_TIPS.railway} r={l.railway} name="cowtrain" />
        {l.boards.map(board)}
      </div>
    </div>
  );
}
