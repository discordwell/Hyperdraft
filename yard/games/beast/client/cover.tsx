// The title page as his video's cover (packet section 2, "The cover"; story 9, the title's mark; LN17, LN18, LN26): his
// block's hall with his wall of tallies whole and the camera on its bracket, the Beast waving, the title, "Like & shut
// the door" in his chalk, the play disc and his arrow at New Run. The shell's own title page (a dark page, the title,
// NEW RUN, SETTINGS) read as no video at all (the verifier, 2026-12-11). Over the picture, the code-built 3D Site and
// the Beast (skin/theatre.tsx `Broadcast`, LN367), where the browser draws it; the painted hall and the Beast stand
// under it for a browser that cannot, and until it comes (skin/site.tsx).
//
// Round 1's cover (the tag beast-v0.5, d6710594b), kept on the cage (T7 r10): it read nothing of the pen. It keeps the
// shell's controls as the shell's title page has them (packages/shell/src/app/Title.tsx): CONTINUE when the slot holds a
// run this build loads, NEW RUN to the new-run page, SETTINGS, CREDITS for a game with credits, and the line that says
// a save was not loaded.
//
// G2 (the history unit, 2026-12-17; screens.json "Run history and compendium"): PAST VIDEOS and THE BOOK open this
// device's past videos and the Site's book (history.tsx), each drawn only once the device holds something for it, so
// neither opens a page with nothing on it.
//
// NEW RUN leaves the picture as it stands (2026-12-22: the shell's own page was a bare green one between the cover and
// the run): how hard, where the hook stood, and the play disc in its place, which starts the run.
//
// 2026-12-23: the name stands on the wall itself in the letters of its ON AIR sign, as large as the wall takes, over the
// dark the lamps leave at the hall's near end. It stood on a sheet of white paper laid over the 3D Site.

import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import { HowHard, NewRun, RecordNotice, Tunings } from "../../../packages/shell/src/app/NewRun.tsx";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { GoesOn } from "../../../packages/shell/src/app/GoesOn.tsx";
import { goingOn } from "../../../packages/shell/src/app/going-on.ts";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import { useViewport } from "../../../packages/shell/src/app/viewport.ts";
import type { Difficulty, ViewProps } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { CREDITS_DRAWER, CREDITS_TIP } from "../../../packages/shell/src/ui/Credits.tsx";
import { DealOffer, DealWall } from "../../../packages/shell/src/ui/Deals.tsx";
import { SETTINGS_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { GivesUp, LastRuns, StreakLine } from "../../../packages/shell/src/ui/Past.tsx";
import { DiscFace, SubscribeJoke } from "./dress.tsx";
import { GATE_WORDS, GateCard } from "./gate-page.tsx";
import { gateAsked, leaveGate } from "./gate.ts";
import { ON_HARD } from "./hard.ts";
import { NO_HISTORY } from "./history.tsx";
import { SPARE, widthOf } from "./letters.ts";
import type { Shape } from "./shape.tsx";
import { ART, CONTROL, DRAWER } from "./shape.tsx";
import { CHALK, HOLDS } from "./skin.tsx";
import { DEEP_CELLS } from "./skin/brush.ts";
import { Broadcast } from "./skin/site.tsx";
import { Breathes } from "./title-breath.tsx";
import { STANDS_PX, phoneTitleLayout } from "./phone/pages.tsx";
import { FOOT, TAP } from "./phone/rect.tsx";

/**
 * Each control's tooltip, as the shell's title page says them (B5.4-tip-every-control, LN160). Regression
 * (screen.tip-every-control, T7 r5, 2026-12-12): the cover's NEW RUN and SETTINGS anchored none.
 */
export const COVER_TIPS = {
  newRun: { title: "New run", line: "" },
  settings: SETTINGS_TIP,
  credits: CREDITS_TIP,
  videos: { title: "Past videos", line: "Your finished runs on this device: how each ended, and the plans he chalked." },
  book: { title: "The Site's book", line: "A page for every kind of thing you have shut in." },
} as const;

/** The cover's tagline, in his chalk (packet section 2: "*Like & shut the door* in his chalk"; LN17, 2026-12-10). */
export const COVER_LINE = "Like & shut the door";

/** The play disc's size on the cover, in design px. */
export const COVER_DISC = 88;
/** The disc on a phone's cover (phone/pages.tsx `COVER_DISC`). */
const PHONE_DISC = 64;

/** The words' column on the desk: its share of the page's width, and the most it takes. */
const COLUMN = { share: 0.44, most: 760 } as const;

const DISC_BUTTON: CSSProperties = { display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: 0, minHeight: 0, background: "transparent", border: "none", ...HOLDS };

const CHIP: CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", height: 30, padding: "0 14px", whiteSpace: "nowrap", background: "var(--chip)", color: "var(--on-chip)", border: "var(--stroke) solid var(--chip-frame)", borderRadius: 15, fontSize: "var(--fs-lg)" };

/** The play disc, the word for what it plays on a chip under it: CONTINUE, or NEW RUN where no run is saved, then START. `under`: a line under the chip. */
function PlayDisc(props: { readonly words: TipWords; readonly control: string; readonly phone: boolean; readonly onClick: () => void; readonly children: string; readonly under?: ReactNode }) {
  return (
    <TipButton words={props.words} data-control={props.control} data-move-on={props.control} data-wheel="" onClick={props.onClick} style={DISC_BUTTON}>
      <DiscFace size={props.phone ? PHONE_DISC : COVER_DISC} mark="play" />
      <span className="display" style={props.phone ? { ...CHIP, height: 26, padding: "0 10px", fontSize: 17 } : CHIP}>
        {props.children}
      </span>
      {props.under}
    </TipButton>
  );
}

/** The sponsors' contracts across the page's foot on the desk: how high they lie, and how far under the card. */
const CONTRACTS = { h: 280, gap: 20 } as const;
/** The hall, darkened under words that stand on no paper. */
const VEIL = "color-mix(in srgb, var(--ground) 86%, transparent)";
/** The lines the shell centres under its own title, set as the card is. */
const LEFT: CSSProperties = { textAlign: "left", maxWidth: "none" };

/** The letters of the wall's ON AIR sign (skin/world.ts `paintedWall`). */
export const LETTERS = "#fff5d8";
const { deep: DARK, light: LAMP } = DEEP_CELLS;
/** The name on the wall: the sign's letters, their own shade under them, the lamps' light about them. The ending's line stands so too (wall-line.tsx). */
export const NAME: CSSProperties = { margin: 0, fontWeight: 900, lineHeight: 0.94, letterSpacing: "0.01em", textShadow: `0 0.035em 0 ${DARK}, 0 0.07em 0.09em #01040acc, 0 0 0.5em ${LAMP}40` };
/** The most words of the name take across, of its size. */
const across = (words: string): number => widthOf(words, 1, "loud") * SPARE;
/**
 * How far the hall and him in it lie left of the middle, in heights of the window: it keeps its size by that height, so in
 * a window little wider than tall his open hand was cut off by the right edge. Regression (seen at 1024 by 768, 2026-12-23).
 * `needs`: how far that hand reaches from the hall's middle; `most`: further than this his raised one would lie on the words.
 */
const ASIDE = { needs: 0.8, most: 0.15 } as const;
export const asideAt = (w: number, h: number): number => Math.max(0, Math.min(ASIDE.most * h, ASIDE.needs * h - w / 2));
/** The same as the left edge of the picture, which goes as far past the window as its middle lies left, twice; in CSS, for its bends (`columnW`). */
const aside = (h: number): string => `calc(-2 * clamp(0px, ${Math.round(ASIDE.needs * h)}px - 50%, ${Math.round(ASIDE.most * h)}px))`;
/** The hall's near end, where no lamp reaches: his words stand in it. On a phone they fill the page's left half. */
const dusk = (phone: boolean): CSSProperties => ({ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(ellipse ${phone ? "84% 150%" : "66% 96%"} at 0% 100%, #030a14f7 0%, #030a14e8 48%, #030a148c 74%, #030a1400 100%)` });
/** His line across the wall under it, as his hand slopes. */
const CHALKED = { fontSize: 44, fontWeight: 700, lineHeight: 1, transform: "rotate(-3deg)", transformOrigin: "0 100%", marginTop: 18 } as const;
/** The two difficulties side by side, as wide as one another. */
const ACROSS = (): CSSProperties => ({ flex: "1 1 0", maxWidth: 240 });
/** The controls stand at the foot of the words' column, and the name at its head. */
const AT_FOOT: CSSProperties = { marginTop: "auto" };

/**
 * The new-run page's words, where the title's stood. What Hard does is written under the two difficulties whichever is
 * picked, and the wall of sponsors, Hard's, keeps its room beside the disc, so nothing moves under the pointer that picks. A player who has won on Hard has their contracts across the page's foot, each a way to start beside the disc's;
 * a phone, which has no room for both, has the shell's own page of them over the hall.
 */
function HowHardCard(props: ViewProps<Shape> & { readonly card: CSSProperties; readonly width: number; readonly high: number; readonly titleSize: number }) {
  const store = useStore();
  const [difficulty, setDifficulty] = useState<Difficulty>(store.lastDifficulty);
  const [variant, setVariant] = useState<string | null>(props.model.shell.variant);
  const { words } = store.game;
  const phone = props.box.form === "phone";
  const offered = (store.dealsNow()?.offered.length ?? 0) > 0;
  if (phone && offered)
    return (
      <div style={{ position: "absolute", inset: 0, background: VEIL }}>
        <NewRun onHard={ON_HARD} />
      </div>
    );
  const hard = difficulty === "hard";
  const signs = hard && offered;
  const small = phone ? 13 : "var(--fs-md)";
  const { w: W, h: H } = props.box.size;
  const foot = Math.round(H * 0.06);
  // Over the contracts the name has one line.
  const nameSize = offered ? `min(var(--fs-title), ${Math.floor(props.width / across(words.title))}px)` : props.titleSize;
  // A phone's card is as wide as the row at its foot, clear of the ways to the rules at the page's top right, and the
  // lowest phone's is set closer, so that all of it stands there.
  const at: CSSProperties = phone ? { width: Math.max(410, Math.round(W * 0.56)), ...(H < 320 ? { gap: 4, padding: "6px 16px" } : {}) } : offered ? { bottom: foot + CONTRACTS.h + CONTRACTS.gap } : { bottom: foot, minHeight: props.high };
  return (
    <>
      <div data-region="new-run" className="col" style={{ ...props.card, ...at }}>
        <h2 className="display" style={{ ...NAME, fontSize: nameSize }}>
          {words.title}
        </h2>
        <HowHard difficulty={difficulty} onPick={setDifficulty} look={ACROSS} />
        <p data-on-hard="" style={{ margin: 0, fontSize: small, lineHeight: 1.35, textWrap: "balance" }}>{ON_HARD}</p>
        {offered && <p style={{ margin: 0, fontSize: small, lineHeight: 1.35, visibility: signs ? "visible" : "hidden" }}>Sign with a sponsor below, or start without one.</p>}
        <StreakLine difficulty={difficulty} style={{ fontSize: small }} />
        <Tunings variant={variant} onPick={setVariant} />
        <RecordNotice style={LEFT} />
        <GivesUp style={LEFT} />
        <div style={{ ...AT_FOOT, display: "flex", alignItems: "center", gap: phone ? 12 : 18 }}>
          <div data-tip-clear="" style={{ display: "flex", alignItems: "center", gap: phone ? 12 : 18 }}>
            <PlayDisc words={{ title: "Start", line: `Begin the run on ${hard ? "Hard" : "Regular"}${signs ? ", with no sponsor" : ""}.` }} control="start" phone={phone} onClick={() => props.send(signs ? { kind: "newRun", difficulty, variant: store.withoutDeal(), again: true } : { kind: "newRun", difficulty, variant })}>
              START
            </PlayDisc>
            <TipButton words={{ title: "Back", line: "" }} data-control="back" onClick={() => props.send({ kind: "title" })}>
              BACK
            </TipButton>
          </div>
          <div style={{ marginLeft: "auto" }}>
            <DealWall shown={hard} />
          </div>
        </div>
      </div>
      {signs && <DealOffer none={false} send={props.send} style={{ position: "absolute", left: props.card.left, right: props.card.left, bottom: foot, height: CONTRACTS.h, justifyContent: "flex-start" }} />}
    </>
  );
}

/**
 * The picture of a phone held upright (the shell's app/Upright.tsx, over which it writes the name and the ask to turn):
 * the title's hall and him in it, waving, one still frame.
 */
export function UprightCover() {
  const { w, h } = useViewport();
  return (
    <>
      <Art artKey={ART.title} w={w} h={h} fit="cover" />
      <Broadcast still />
    </>
  );
}

/** The title, and the new-run page: one component for both, so the hall and him in it go on from the one to the other. */
export function Cover(props: ViewProps<Shape>) {
  const store = useStore();
  const snap = useSnap();
  const asks = snap.shell.screen === "newRun";
  const moves = levelOf(snap.shell.settings.motion) !== "off";
  // The page opened at the last fight's own address lays out three decks for it in the title's place (gate.ts).
  const [atGate, setAtGate] = useState(gateAsked);
  const words = store.game.words;
  const save = snap.shell.save;
  const credited = (words.credits ?? []).length > 0;
  const history = props.model.history ?? NO_HISTORY;
  const { w: W, h: H } = props.box.size;
  const edge = Math.round(Math.max(16, W * 0.03));
  const cardW = Math.min(COLUMN.most, Math.round(W * COLUMN.share));
  // On a phone the card is laid out for a finger (phone/pages.tsx `phoneTitleLayout`): the title on one line at most 30
  // px, the buttons a finger tall two or three to a row beside the disc, the card standing whole above the page's foot,
  // and scrolling where a short box still cuts it (the YARD kit, beast stage 2).
  const buttons = (save.kind === "ok" ? 1 : 0) + 1 + (credited ? 1 : 0) + (history.videos.length > 0 ? 1 : 0) + (history.book.length > 0 ? 1 : 0);
  const finished = store.past.last.length > 0;
  const phone = props.box.form === "phone" ? phoneTitleLayout(props.box.size, { buttons, ran: finished, title: words.title, hookChars: words.hook?.length ?? 0, refusedChars: save.kind === "stale" ? save.said.length : 0, stands: goingOn(save)?.at != null }) : null;
  const ran = phone?.ran ?? finished;
  const phoneCard = phone?.parts.find((x) => x.name === "card")?.r ?? null;
  // The disc takes up a run that goes on. Over one that is won it starts the next, and a plain button opens the ending.
  const going = goingOn(save);
  const saved = going?.first === true;
  const onward = () => props.send({ kind: "continue" });
  // The joke stands beside New Run, or under the disc in room of its own at the page's foot, so that every control keeps
  // its place. A phone's card has no room beside New Run or below it, so the joke is left out there.
  const chalkRoom = saved || phone !== null ? 0 : 36;
  // What stops growing at some width is said in CSS: the page before the script (the shell's app/early.ts) stands between
  // the widths it was drawn at, and a bend between two of them stood elsewhere there. Regression (2026-12-23): at 1920 by
  // 970 the column and his picture stood 4 and 5.5 px off, and moved as the script came.
  const columnW = `min(${COLUMN.most}px, ${COLUMN.share * 100}%)`;
  const card: CSSProperties =
    phone === null || phoneCard === null
      ? { position: "absolute", left: edge, bottom: Math.round(H * 0.06) - chalkRoom, width: columnW, gap: 14, color: LETTERS }
      : { position: "absolute", left: phoneCard.x, bottom: FOOT, width: phoneCard.w, maxHeight: H - 2 * FOOT, overflowY: "auto", gap: 6, padding: "12px 16px", boxSizing: "border-box", color: LETTERS };
  // A desk's name goes over as many lines as it has long words, each whole on the wall left of his raised hand.
  const longest = Math.max(...words.title.split(" ").map(across));
  const aroundHim = W / 2 - H * 0.13 - asideAt(W, H) / 2 - edge;
  const titleSize = phone?.titlePx ?? Math.floor(Math.min(H * 0.115, aroundHim / longest));
  // As high on the one page as on the other, so the name stands still as NEW RUN is pressed.
  const high = Math.round(titleSize * 1.88) + (finished ? 325 : 290);
  const others: CSSProperties = phone === null ? { display: "grid", gridTemplateColumns: "repeat(2, minmax(150px, auto))", gap: 10 } : { display: "grid", gridTemplateColumns: `repeat(${phone.cols}, minmax(0, 1fr))`, gap: 8, flex: 1, minWidth: 0 };
  const other: CSSProperties | undefined = phone === null ? undefined : { minHeight: TAP, padding: "0 6px", fontSize: 17, whiteSpace: "nowrap" };
  const ask = () => props.send({ kind: "newRunPage" });
  const newRunButton = saved ? (
    <TipButton words={COVER_TIPS.newRun} data-control="new-run" data-move-on="new-run" onClick={ask} style={other}>
      <span className="display">NEW RUN</span>
    </TipButton>
  ) : (
    <PlayDisc words={COVER_TIPS.newRun} control="new-run" phone={phone !== null} onClick={ask}>
      NEW RUN
    </PlayDisc>
  );
  const newRun =
    phone !== null ? (
      newRunButton
    ) : (
      <div style={{ position: "relative", display: "grid" }}>
        {newRunButton}
        <SubscribeJoke beside={saved} />
      </div>
    );
  // The gate's heading on its one line keeps left of his raised hand as the name does.
  const gateSize = phone !== null ? 22 : `min(var(--fs-title), ${Math.floor(aroundHim / across(GATE_WORDS.title(atGate ?? "queue")))}px)`;
  return (
    <div data-region={asks ? undefined : "title"} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div aria-hidden="true" data-region="cover-picture" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {/* What the 3D title draws, as a picture, until it does, where it can't, and in the page before the script. As one
            saw it (2026-12-23): a drawing of him, another of him in another hall, and then the one that moves. */}
        <div style={{ position: "absolute", inset: 0, left: aside(H) }}>
        <Art artKey={ART.title} w={W} h={H} fit="cover" />
        <Breathes w={W} h={H} moves={moves} />
        {/* Regression (the facts pass, T7 r10, 2026-12-14): on a page whose clock is held (the frames and facts passes
            open it frozen) the 3D title kept moving on the browser's own frames, so two photographs of one cover
            differed and the contrast read off it was another page's. It stands still there, as at motion off. */}
        <Broadcast still={store.clock.frozen() || !moves} onHeard={(what) => store.send({ kind: "local", msg: { t: "heard", what: what === "blow" ? "horn" : "knocks" } })} />
        </div>
        <div style={dusk(phone !== null)} />
      </div>
      {asks ? (
        <HowHardCard {...props} card={card} width={cardW} high={high} titleSize={titleSize} />
      ) : atGate !== null ? (
        <GateCard at={atGate} paper={card} name={{ ...NAME, fontSize: gateSize }} phone={phone !== null} send={props.send} onTitle={() => (leaveGate(), setAtGate(null))} />
      ) : (
        <div data-region="cover" className="col" style={phone === null ? { ...card, minHeight: high + chalkRoom } : card}>
          <h1 className="display" style={{ ...NAME, fontSize: titleSize }}>
            {words.title}
          </h1>
          <p className="display" data-cover-line="" style={{ margin: 0, color: CHALK, ...(phone === null ? { ...CHALKED, fontSize: Math.min(CHALKED.fontSize, Math.round(titleSize * 0.6)) } : { fontSize: 18 }) }}>
            {COVER_LINE}
          </p>
          {words.hook !== null && (
            <p data-words="story" style={{ margin: 0, fontSize: phone === null ? "var(--fs-lg)" : 13, maxWidth: "32em", textWrap: "balance" }}>
              {words.hook}
            </p>
          )}
          {/* His wins in a row and his last runs, by New Run (the owner, 2026-12-22: "I want to try streaking on these
              runs."): one line, on a phone a finger tall for the marks. Nothing for a browser that never finished a run. */}
          {ran && (
            <div data-region="past" className="row" style={{ gap: phone === null ? 14 : 8, alignItems: "center", flexWrap: "nowrap", ...(phone === null ? {} : { minHeight: TAP }) }}>
              <StreakLine style={{ fontSize: phone === null ? "var(--fs-md)" : 13 }} />
              <LastRuns {...(phone === null ? {} : { most: 4 })} />
            </div>
          )}
          {/* The play disc takes up the run a save holds, and starts one where there is none; the other is a plain button.
              Regression (the looker-screen, T7 r1 p1, 2026-12-11): with a run saved, the big disc said NEW RUN and
              CONTINUE was the small button, so the plain press threw the run away for a new-run page. */}
          <div style={{ display: "flex", alignItems: "center", gap: phone === null ? 18 : 12, ...AT_FOOT, marginBottom: chalkRoom }}>
            {saved ? (
              <PlayDisc words={going.words} control="continue" phone={phone !== null} onClick={onward} under={phone === null && <GoesOn going={going} style={{ color: LETTERS, maxWidth: COVER_DISC * 2, textWrap: "balance" }} />}>
                {going.label}
              </PlayDisc>
            ) : newRun}
            <div style={others}>
              {saved && newRun}
              {going?.first === false && (
                <TipButton words={going.words} data-control="continue" data-move-on="continue" onClick={onward} style={other}>
                  {going.label}
                </TipButton>
              )}
              {/* Beside New Run the joke has the row's other half. */}
              <TipButton words={COVER_TIPS.settings} data-control="settings" onClick={() => props.send({ kind: "drawer", open: SETTINGS_DRAWER })} style={saved && phone === null ? { gridColumnStart: 1 } : other}>
                SETTINGS
              </TipButton>
              {/* Regression (T7 r10, dress): the shell's title has reached the credits since round 1 (B5.26-licence;
                  page.credits-shown reads the shell's title), and round 1's cover, drawn in its place, did not, so a
                  player on the cover reached them only through the settings. */}
              {credited && (
                <TipButton words={COVER_TIPS.credits} data-control="credits" onClick={() => props.send({ kind: "drawer", open: CREDITS_DRAWER })} style={other}>
                  CREDITS
                </TipButton>
              )}
              {history.videos.length > 0 && (
                <TipButton words={COVER_TIPS.videos} data-control={CONTROL.videos} onClick={() => props.send({ kind: "drawer", open: DRAWER.videos })} style={other}>
                  PAST VIDEOS
                </TipButton>
              )}
              {history.book.length > 0 && (
                <TipButton words={COVER_TIPS.book} data-control={CONTROL.book} onClick={() => props.send({ kind: "drawer", open: DRAWER.book })} style={other}>
                  THE BOOK
                </TipButton>
              )}
            </div>
          </div>
          {phone !== null && <GoesOn going={going} style={{ fontSize: STANDS_PX, lineHeight: 1.3 }} />}
          {save.kind === "stale" && <SaveRefused save={save} />}
        </div>
      )}
    </div>
  );
}
