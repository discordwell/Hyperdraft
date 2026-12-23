// The run's introduction (game.ts `Intro`), drawn over the run's first page as a new run opens it (L109). One page of
// words, pressed anywhere to go on, or screens one at a time (asks T2-intro-pictures; BRIEF 5.24, the owner 2026-12-10:
// "Give me an actual intro... a couple of screens for cutscenes"): the picture carries the screen, its lines stand under
// it, CONTINUE goes on and SKIP leaves the rest. A press anywhere on a screen goes on, Escape skips (keys.ts), and the
// go-on control takes focus as each screen is drawn, so Enter and Space go on as on the shell's other pages. The page
// under it is inert (App.tsx): nothing of the game is reached through it. A game with a frame (game.ts `Frame`) has each
// screen drawn in its window, the picture over its lines as captions, the page's own bar round it (ask T6-video-bar). A
// game may draw the screen itself (`Intro.draw`): what goes on from it stays the shell's.

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { DesignBox, Intro, IntroScreen, MotionLevel } from "../game.ts";
import { introLine, introScreens } from "../game.ts";
import { Art } from "../ui/Art.tsx";
import { TipButton } from "../ui/Button.tsx";
import { PageRules, RulesControl } from "../ui/RunBar.tsx";
import type { WindowAt } from "../ui/Frame.tsx";
import { SceneWindow, inWindow } from "../ui/Frame.tsx";
import { PHONE } from "../theme/css.ts";
import { useStore } from "./context.tsx";

/** A screen's picture's shape where its screen gives none: the catalog's plate (tools/art/jobs.ts SIZE.plate, 1672 by 941), which `panel.<id>` finishes to. */
const PICTURE_ASPECT = 1672 / 941;
/** Design px around a screen's parts: its margins (less under a bar, which is a margin itself), the gap under the picture, and the row of controls. */
const MARGIN = 28;
const UNDER_BAR = 16;
const GAP = 14;
const CONTROLS = 64;
/** The widest the lines stand, in design px: a line is read across, never across the whole wide screen. */
const LINES_W = 820;
/** A row of a line (--fs-lg at 1.4), a speaker's name over its line, the gap between lines, and the letters a row holds at least. */
const ROW = 28;
const BY = 22;
const LINE_GAP = 8;
const ROW_CHARS = 64;

/** The height a screen's lines take, estimated from their length: what its picture leaves them until they are measured. */
export const linesRoom = (screen: Pick<IntroScreen, "lines">): number =>
  screen.lines.map(introLine).reduce((h, l, i) => h + (i > 0 ? LINE_GAP : 0) + (l.by === null ? 0 : BY) + ROW * Math.max(1, Math.ceil(l.text.length / ROW_CHARS)), 0);

/** Where a screen of the introduction stands on the desk: where its parts begin, its picture's size, and how wide the row of controls at its foot is. */
export type IntroLayout = { readonly top: number; readonly picture: { readonly w: number; readonly h: number }; readonly across: number };

/**
 * Screen `at` on the desk: its picture whole, as large as the room between the game's bar (`Intro.bar`) and its own
 * lines gives (`linesH` tall: this screen's alone). The controls' row is as wide as the widest screen's picture, so CONTINUE
 * stands still from one screen to the next.
 * Regression (2026-12-22, his window of 1728 by 934): every screen kept the room of the longest one's lines, so a third of
 * the first stood empty under one line; its picture's top stood under the run's bar; and a painting wider than the
 * frame lost its sides, the first cow her tail.
 */
export function introLayout(intro: Intro, at: number, size: DesignBox["size"], linesH?: number): IntroLayout {
  const screens = introScreens(intro);
  const bar = Math.max(0, intro.bar ?? 0);
  const top = bar > 0 ? bar + UNDER_BAR : MARGIN;
  const across = size.w - 2 * MARGIN;
  const picture = (s: Pick<IntroScreen, "aspect">, lines: number): IntroLayout["picture"] => {
    const aspect = s.aspect ?? PICTURE_ASPECT;
    const w = Math.floor(Math.min(across, (size.h - top - MARGIN - GAP - CONTROLS - lines) * aspect));
    return { w, h: Math.floor(w / aspect) };
  };
  const screen = screens[at]!;
  return { top, picture: picture(screen, linesH ?? linesRoom(screen)), across: Math.max(Math.min(across, LINES_W), ...screens.map((s) => picture(s, linesRoom(s)).w)) };
}

/** What the intro's controls say when pointed at: CONTINUE to the next picture or into the game, SKIP the rest. */
const INTRO_GO = { title: "Continue", line: "On to the next picture." } as const;
const INTRO_GO_LAST = { title: "Continue", line: "Start playing." } as const;
const INTRO_SKIP = { title: "Skip", line: "Leave the rest of the story and start playing." } as const;

/** How long a screen takes to come in, by motion level; none at off. */
const IN_MS: Readonly<Record<MotionLevel, number>> = { off: 0, light: 220, lively: 380 };

const KEYFRAMES = "@keyframes yard-intro-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }";

export function IntroPanel(props: { readonly intro: Intro; readonly at: number; readonly box: DesignBox; readonly level: MotionLevel; readonly onGo: () => void; readonly onSkip: () => void; readonly frame?: WindowAt | null }) {
  const go = useRef<HTMLButtonElement>(null);
  const lines = useRef<HTMLDivElement>(null);
  // The introduction covers the run bar: its Rules control stands among its own (RunBar.tsx `RulesControl`).
  const terms = useStore().game.words.terms !== undefined;
  // The lines are laid out first and measured; the picture takes the height they leave (a screen of four lines keeps
  // its controls in the window at 1024 by 768).
  const [measured, setMeasured] = useState<{ readonly at: number; readonly h: number } | null>(null);
  const linesH = measured?.at === props.at ? measured.h : undefined;
  useLayoutEffect(() => {
    const now = lines.current?.offsetHeight;
    if (now !== undefined && now > 0 && Math.abs(now - (linesH ?? 0)) > 0.5) setMeasured({ at: props.at, h: now });
  });
  // Each screen drawn hands the go-on control the focus: Enter and Space press it, as any focused button.
  useEffect(() => go.current?.focus({ preventScroll: true }), [props.at]);
  const screens = props.intro.screens;
  if (screens === undefined)
    return (
      <div
        data-region="intro"
        className="col"
        onClick={props.onGo}
        style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", gap: 18, padding: "0 18%", background: "var(--ground)", color: "var(--paper)" }}
      >
        {props.intro.lines.map((l, i) => (
          <p key={i} data-words="story" style={{ margin: 0, fontSize: "var(--fs-lg)", lineHeight: 1.45, textAlign: "center" }}>
            {l}
          </p>
        ))}
        <TipButton buttonRef={go} focusOpens={false} words={INTRO_GO_LAST} data-control="intro-continue" data-move-on="intro" onClick={(e) => (e.stopPropagation(), props.onGo())}>
          CONTINUE
        </TipButton>
        {/* Its Rules control at its top right, out of the centred column (RunBar.tsx `PageRules`). Regression (shell-mend
            verify, round 1): in the column, drawn at the bar's full height, it stood as a bar from under CONTINUE to
            the window's foot and pushed the lines to the top. */}
        <PageRules stop />
      </div>
    );
  const at = Math.max(0, Math.min(screens.length - 1, props.at));
  const screen = screens[at]!;
  const skipButton = (
    <TipButton words={INTRO_SKIP} data-control="intro-skip" data-move-on="intro-skip" onClick={(e) => (e.stopPropagation(), props.onSkip())}>
      SKIP
    </TipButton>
  );
  const skip = terms ? (
    <div className="row" style={{ gap: 8, flexWrap: "nowrap", alignItems: "stretch" }}>
      {skipButton}
      <RulesControl stop />
    </div>
  ) : (
    skipButton
  );
  const dots = (
    <div aria-hidden="true" data-intro-dots="" className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
      {screens.map((_, i) => (
        <span key={i} style={{ width: 10, height: 10, borderRadius: 5, background: i === at ? "var(--paper)" : "transparent", border: "var(--stroke-hair) solid var(--paper)" }} />
      ))}
    </div>
  );
  const goOn = (
    <TipButton buttonRef={go} focusOpens={false} words={at === screens.length - 1 ? INTRO_GO_LAST : INTRO_GO} data-control="intro-continue" data-move-on="intro" style={{ flex: "none" }} onClick={(e) => (e.stopPropagation(), props.onGo())}>
      CONTINUE
    </TipButton>
  );
  if (props.intro.draw !== undefined)
    return (
      <div data-region="intro" data-intro-screen={at + 1} data-intro-screens={screens.length} onClick={props.onGo} style={{ position: "absolute", inset: 0 }}>
        {props.intro.draw({ screen, box: props.box, level: props.level, skip, dots, go: goOn })}
      </div>
    );
  const controls = (
    <>
      {skip}
      {dots}
      {goOn}
    </>
  );
  if (props.frame !== undefined && props.frame !== null)
    return (
      <div data-region="intro" data-intro-screen={at + 1} data-intro-screens={screens.length} onClick={(e) => inWindow(e.target) && props.onGo()} style={{ position: "absolute", inset: 0 }}>
        {props.level !== "off" && <style>{KEYFRAMES}</style>}
        <SceneWindow key={at} at={props.frame} picture={screen.picture} lines={screen.lines.map(introLine)} rows={Math.max(...screens.map((s) => s.lines.length))} words="story" by={{ words: "screen", attrs: { "data-intro-by": "" } }} pictureRegion="intro-picture" style={IN_MS[props.level] > 0 ? { animation: `yard-intro-in ${IN_MS[props.level]}ms ease-out both` } : undefined}>
          <div className="row" style={{ alignSelf: "stretch", justifyContent: "space-between", alignItems: "center", flexWrap: "nowrap", gap: 12 }}>
            {controls}
          </div>
        </SceneWindow>
      </div>
    );
  if (props.box.form === "phone") return <PhoneScreen {...props} at={at} controls={controls} />;
  const { top, picture, across } = introLayout(props.intro, at, props.box.size, linesH);
  const lw = Math.min(props.box.size.w - 2 * MARGIN, LINES_W);
  const ms = IN_MS[props.level];
  return (
    <div
      data-region="intro"
      data-intro-screen={at + 1}
      data-intro-screens={screens.length}
      onClick={props.onGo}
      style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", background: "var(--ground)", color: "var(--paper)", padding: MARGIN, paddingTop: top }}
    >
      {ms > 0 && <style>{KEYFRAMES}</style>}
      <div key={at} className="col" style={{ alignItems: "center", gap: GAP, flex: "none", margin: "auto 0", ...(ms > 0 ? { animation: `yard-intro-in ${ms}ms ease-out both` } : {}) }}>
        <div data-region="intro-picture" style={{ width: picture.w, height: picture.h, flex: "none", border: "var(--stroke) solid var(--paper)", borderRadius: "var(--radius)", overflow: "hidden" }}>
          <Art artKey={screen.picture} w={picture.w} h={picture.h} fit="cover" />
        </div>
        <div ref={lines} className="col" style={{ alignItems: "center", gap: LINE_GAP, width: lw }}>
          {screen.lines.map(introLine).map((l, i) => (
            <div key={i} className="col" style={{ alignItems: "center", gap: 2 }}>
              {l.by !== null && (
                <span className="display" data-words="screen" data-intro-by="" style={{ fontSize: "var(--fs-sm)", opacity: 0.85 }}>
                  {l.by}
                </span>
              )}
              <p data-words="story" style={{ margin: 0, fontSize: "var(--fs-lg)", lineHeight: 1.4, textAlign: "center" }}>
                {l.text}
              </p>
            </div>
          ))}
        </div>
      </div>
      <div className="row" style={{ width: across, flex: "none", justifyContent: "space-between", alignItems: "center", flexWrap: "nowrap", gap: 12 }}>
        {controls}
      </div>
    </div>
  );
}

/**
 * On a phone the screen's lines stand beside its picture, not under it: the page is wide and short. The picture takes
 * the first of these shares of the width that leaves every line whole beside it.
 */
export const PHONE_PICTURE_SHARES = [0.58, 0.5, 0.42, 0.34] as const;
/** The row of controls under a phone's screen: a tap's height and the gap over it. */
const PHONE_CONTROLS = PHONE.tap + PHONE.gap;

/**
 * A screen of the introduction on a phone held landscape: under a bar the game draws over it (`Intro.phoneBar`), the
 * picture at the left, as large as the height leaves and at most its share of the width (`PHONE_PICTURE_SHARES`, the
 * first that leaves every line whole beside it), its lines at its right, centred while they fit and scrolled from
 * their first where they do not, SKIP, the dots and CONTINUE along the foot.
 * Regression (shell-mend, 2026-12-20; a game's phone unit): a game whose run bar stands over the introduction got
 * its first lines and the picture's top under the bar, and lines too long for the column ran out of reach above it.
 */
function PhoneScreen(props: { readonly intro: Intro; readonly at: number; readonly box: DesignBox; readonly level: MotionLevel; readonly onGo: () => void; readonly controls: ReactNode }) {
  const screens = props.intro.screens!;
  const screen = screens[props.at]!;
  const { w, h } = props.box.size;
  const m = PHONE.edge;
  const top = m + Math.max(0, props.intro.phoneBar ?? 0);
  const [step, setStep] = useState<{ readonly at: number; readonly n: number }>({ at: props.at, n: 0 });
  const n = step.at === props.at ? step.n : 0;
  const share = PHONE_PICTURE_SHARES[n]!;
  const aspect = screen.aspect ?? PICTURE_ASPECT;
  const pw = Math.round(Math.min((w - 2 * m) * share, (h - top - m - PHONE_CONTROLS) * aspect));
  const ph = Math.round(pw / aspect);
  const ms = IN_MS[props.level];
  const lines = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = lines.current;
    if (el === null || el.clientHeight === 0) return;
    if (el.scrollHeight > el.clientHeight + 1 && n < PHONE_PICTURE_SHARES.length - 1) setStep({ at: props.at, n: n + 1 });
  });
  return (
    <div data-region="intro" data-intro-screen={props.at + 1} data-intro-screens={screens.length} onClick={props.onGo} style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", background: "var(--ground)", color: "var(--paper)", padding: m, paddingTop: top, gap: PHONE.gap }}>
      {ms > 0 && <style>{KEYFRAMES}</style>}
      <div key={props.at} className="row" style={{ flex: 1, minHeight: 0, flexWrap: "nowrap", alignItems: "center", gap: 16, ...(ms > 0 ? { animation: `yard-intro-in ${ms}ms ease-out both` } : {}) }}>
        <div data-region="intro-picture" data-intro-share={share} style={{ width: pw, height: ph, aspectRatio: aspect, flex: "none", border: "var(--stroke) solid var(--paper)", borderRadius: "var(--radius)", overflow: "hidden" }}>
          <Art artKey={screen.picture} w={pw} h={ph} fit="cover" />
        </div>
        {/* The lines' column scrolls; its lines stand in the middle by their auto margins, from their first once they do not fit. */}
        <div ref={lines} data-intro-lines="" className="col" style={{ flex: 1, minWidth: 0, alignSelf: "stretch", overflowY: "auto", overscrollBehavior: "contain", touchAction: "pan-y" }}>
          <div className="col" style={{ gap: LINE_GAP, margin: "auto 0" }}>
            {screen.lines.map(introLine).map((l, i, said) => (
              <div key={i} className="col" style={{ gap: 2 }}>
                {l.by !== null && l.by !== said[i - 1]?.by && (
                  <span className="display" data-words="screen" data-intro-by="" style={{ fontSize: "var(--fs-sm)", opacity: 0.85 }}>
                    {l.by}
                  </span>
                )}
                <p data-words="story" style={{ margin: 0, fontSize: "var(--fs-md)", lineHeight: 1.4 }}>
                  {l.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="row" style={{ flex: "none", justifyContent: "space-between", alignItems: "center", flexWrap: "nowrap", gap: 12 }}>
        {props.controls}
      </div>
    </div>
  );
}
