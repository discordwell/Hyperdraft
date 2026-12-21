// The title page as his video's cover (packet section 2, "The cover"; story 9, the title's mark; LN17, LN18, LN26): his
// block's hall with his wall of tallies whole and the camera on its bracket, the Beast waving, the title, "Like & shut
// the door" in his chalk, the play disc and his arrow at New Run. The shell's own title page (a dark page, the title,
// NEW RUN, SETTINGS) read as no video at all (the verifier, 2026-12-11). Over the picture, the code-built 3D Site and
// the Beast (skin/theatre.tsx `Broadcast`, LN367), where the browser draws it; the painted hall and the Beast stand
// under it for a browser that cannot.
//
// Round 1's cover (the tag beast-v0.5, d6710594b), kept on the cage (T7 r10): it read nothing of the pen. It keeps the
// shell's controls as the shell's title page has them (packages/shell/src/app/Title.tsx): CONTINUE when the slot holds a
// run this build loads, NEW RUN to the new-run page, SETTINGS, CREDITS for a game with credits, and the line that says
// a save was not loaded.
//
// G2 (the history unit, 2026-12-17; screens.json "Run history and compendium"): PAST VIDEOS and THE BOOK open this
// device's past videos and the Site's book (history.tsx), each drawn only once the device holds something for it, so
// neither opens a page with nothing on it.

import type { CSSProperties } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { CREDITS_DRAWER, CREDITS_TIP } from "../../../packages/shell/src/ui/Credits.tsx";
import { SETTINGS_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import { DiscFace, SubscribeJoke } from "./dress.tsx";
import { NO_HISTORY } from "./history.tsx";
import type { Shape } from "./shape.tsx";
import { ART, CONTROL, DRAWER, HERO_ART } from "./shape.tsx";
import { CHALK } from "./skin.tsx";
import { Broadcast } from "./skin/theatre.tsx";

/**
 * Each control's tooltip, as the shell's title page says them (B5.4-tip-every-control, LN160). Regression
 * (screen.tip-every-control, T7 r5, 2026-12-12): the cover's NEW RUN and SETTINGS anchored none.
 */
export const COVER_TIPS = {
  continue: { title: "Continue", line: "Go back to your saved run, where you left it." },
  newRun: { title: "New run", line: "Choose how hard, then start a run from the beginning." },
  settings: SETTINGS_TIP,
  credits: CREDITS_TIP,
  videos: { title: "Past videos", line: "Your finished runs on this device: how each ended, and the plans he chalked." },
  book: { title: "The Site's book", line: "A page for every kind of thing you have shut in." },
} as const;

/** The cover's tagline, in his chalk (packet section 2: "*Like & shut the door* in his chalk"; LN17, 2026-12-10). */
export const COVER_LINE = "Like & shut the door";

/** The play disc's size on the cover, in design px. */
export const COVER_DISC = 76;

/** The Beast's picture's box over its height (char.player.idle, 986 by 925), and the share of it his figure spans. */
const HERO_ASPECT = 986 / 925;
const HERO_SPAN = 0.43;
/** Where the hall's floor meets his feet, as a share of the page's height (bg.block.home: the cream floor's middle). */
const FEET = 0.68;

const DISC_BUTTON: CSSProperties = { display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: 0, minHeight: 0, background: "transparent", border: "none", textTransform: "none" };

const CHIP: CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", height: 30, padding: "0 14px", whiteSpace: "nowrap", background: "var(--chip)", color: "var(--on-chip)", border: "var(--stroke) solid var(--chip-frame)", borderRadius: 15, fontSize: "var(--fs-lg)" };

export function Cover(props: ViewProps<Shape>) {
  const store = useStore();
  const snap = useSnap();
  const words = store.game.words;
  const save = snap.shell.save;
  const credited = (words.credits ?? []).length > 0;
  const history = props.model.history ?? NO_HISTORY;
  const { w: W, h: H } = props.box.size;
  const edge = Math.round(Math.max(16, W * 0.03));
  const cardW = Math.min(560, Math.round(W * 0.5));
  const him = Math.round(H * 0.56);
  const boxW = Math.round(him * HERO_ASPECT);
  // He stands clear of the cover's card, on the hall's floor.
  const centre = Math.min(W - edge - boxW * HERO_SPAN, Math.max(W * 0.6, edge + cardW + 20 + boxW * HERO_SPAN));
  const saved = save.kind === "ok";
  // The joke follows New Run between the play disc and the button column. Below the disc, extend the paper
  // into the bottom margin by the same amount as the space under the row, keeping every control in place.
  const chalkRoom = saved ? 0 : 36;
  const newRun = (
    <div style={{ position: "relative", display: "grid" }}>
      <TipButton words={COVER_TIPS.newRun} data-control="new-run" data-move-on="new-run" onClick={() => props.send({ kind: "newRunPage" })} style={saved ? undefined : DISC_BUTTON}>
        {!saved && <DiscFace size={COVER_DISC} mark="play" />}
        <span className="display" style={saved ? undefined : CHIP}>
          NEW RUN
        </span>
      </TipButton>
      <SubscribeJoke beside={saved} />
    </div>
  );
  return (
    <div data-region="title" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div aria-hidden="true" data-region="cover-picture" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <Art artKey={ART.home} w={W} h={H} fit="cover" />
        <div style={{ position: "absolute", left: Math.round(centre - boxW / 2), top: Math.round(H * FEET) - him, width: boxW, height: him }}>
          <Art artKey={`char/${HERO_ART}/idle`} w={boxW} h={him} fit="contain" style={{ objectPosition: "bottom" }} />
        </div>
        {/* Regression (the facts pass, T7 r10, 2026-12-14): on a page whose clock is held (the frames and facts passes
            open it frozen) the 3D title kept moving on the browser's own frames, so two photographs of one cover
            differed and the contrast read off it was another page's. It stands still there, as at motion off. */}
        <Broadcast still={store.clock.frozen() || levelOf(snap.shell.settings.motion) === "off"} />
      </div>
      <div data-region="cover" className="col" style={{ position: "absolute", left: edge, bottom: Math.round(H * 0.06) - chalkRoom, width: cardW, gap: 10, padding: "18px 22px", boxSizing: "border-box", background: "var(--plate)", color: "var(--on-plate)", border: "var(--stroke) solid var(--plate-frame)", borderRadius: "var(--radius)" }}>
        {/* Allow for the wider Arial fallback and the display face's letter spacing on this one line. */}
        <h1 className="display" style={{ margin: 0, fontSize: `min(var(--fs-title), ${Math.floor((cardW - 48) / (Math.max(8, words.title.length) * 0.66))}px)`, lineHeight: 1, whiteSpace: "nowrap" }}>
          {words.title}
        </h1>
        <p className="display" data-cover-line="" style={{ margin: 0, color: CHALK, fontSize: "var(--fs-lg)" }}>
          {COVER_LINE}
        </p>
        {words.hook !== null && (
          <p data-words="story" style={{ margin: 0, fontSize: "var(--fs-md)" }}>
            {words.hook}
          </p>
        )}
        {/* The play disc takes up the run a save holds, and starts one where there is none; the other is a plain button.
            Regression (the looker-screen, T7 r1 p1, 2026-12-11): with a run saved, the big disc said NEW RUN and
            CONTINUE was the small button, so the plain press threw the run away for a new-run page. */}
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 4, marginBottom: chalkRoom }}>
          {saved ? (
            <TipButton words={COVER_TIPS.continue} data-control="continue" data-move-on="continue" onClick={() => props.send({ kind: "continue" })} style={DISC_BUTTON}>
              <DiscFace size={COVER_DISC} mark="play" />
              <span className="display" style={CHIP}>
                CONTINUE
              </span>
            </TipButton>
          ) : newRun}
          <div className="col" style={{ gap: 10, alignItems: "stretch", minWidth: 180 }}>
            {saved && newRun}
            <TipButton words={COVER_TIPS.settings} data-control="settings" onClick={() => props.send({ kind: "drawer", open: SETTINGS_DRAWER })}>
              SETTINGS
            </TipButton>
            {/* Regression (T7 r10, dress): the shell's title has reached the credits since round 1 (B5.26-licence;
                page.credits-shown reads the shell's title), and round 1's cover, drawn in its place, did not, so a
                player on the cover reached them only through the settings. */}
            {credited && (
              <TipButton words={COVER_TIPS.credits} data-control="credits" onClick={() => props.send({ kind: "drawer", open: CREDITS_DRAWER })}>
                CREDITS
              </TipButton>
            )}
            {history.videos.length > 0 && (
              <TipButton words={COVER_TIPS.videos} data-control={CONTROL.videos} onClick={() => props.send({ kind: "drawer", open: DRAWER.videos })}>
                PAST VIDEOS
              </TipButton>
            )}
            {history.book.length > 0 && (
              <TipButton words={COVER_TIPS.book} data-control={CONTROL.book} onClick={() => props.send({ kind: "drawer", open: DRAWER.book })}>
                THE BOOK
              </TipButton>
            )}
          </div>
        </div>
        {save.kind === "stale" && <SaveRefused save={save} />}
      </div>
    </div>
  );
}
