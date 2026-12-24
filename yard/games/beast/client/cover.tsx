// The title page as his video's cover (packet section 2, "The cover"; story 9, the title's mark; LN17, LN18, LN26): his
// block's hall with his wall of tallies whole and the camera on its bracket, the Beast waving, the title, "Like & shut
// the door" in his chalk, the play disc and his arrow at New Run. The shell's own title page (a dark page, the title,
// NEW RUN, SETTINGS) read as no video at all (the verifier, 2026-12-11). Over the picture, the code-built 3D Site and
// the Beast (skin/theatre.tsx `Broadcast`, LN367), where the browser draws it; the painted hall and the Beast stand
// under it for a browser that cannot, and until it comes (skin/site.tsx).
//
// Round 1's cover (the tag beast-v0.5, d6710594b), kept on the cage (T7 r10): it read nothing of the pen. It keeps the
// shell's controls as the shell's title page has them (packages/shell/src/app/Title.tsx): CONTINUE when the slot holds a
// run this build loads, SETTINGS, CREDITS for a game with credits, and the line that says a save was not loaded.
//
// Three videos begin a run or teach the game, one press each, with no page behind them (title-ways.tsx; as asked,
// 2026-12-24). They lie along the page's foot over his feet, his face and both hands free above them; the words stand
// over them at the left, and what is no way to play in one quiet row at the page's head.
//
// G2 (the history unit, 2026-12-17; screens.json "Run history and compendium"): PAST VIDEOS and THE BOOK open this
// device's past videos and the Site's book (history.tsx), each drawn only once the device holds something for it, so
// neither opens a page with nothing on it.
//
// 2026-12-23: the name stands on the wall itself in the letters of its ON AIR sign, as large as the wall takes, over the
// dark the lamps leave at the hall's near end. It stood on a sheet of white paper laid over the 3D Site.

import type { CSSProperties } from "react";
import { useState } from "react";
import { RecordNotice } from "../../../packages/shell/src/app/NewRun.tsx";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { RECORD_NOTICE } from "../../../packages/protocol/src/runlog/words.ts";
import { StartButton, useStarts } from "../../../packages/shell/src/app/Starts.tsx";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import { useViewport } from "../../../packages/shell/src/app/viewport.ts";
import type { Size, ViewProps } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { CREDITS_DRAWER, CREDITS_TIP } from "../../../packages/shell/src/ui/Credits.tsx";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { DealOffer, DealWall } from "../../../packages/shell/src/ui/Deals.tsx";
import { useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import { SETTINGS_TIP, storyTip } from "../../../packages/shell/src/ui/RunBar.tsx";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import { GivesUp, LastRuns, StreakLine } from "../../../packages/shell/src/ui/Past.tsx";
import { GATE_WORDS, GateCard } from "./gate-page.tsx";
import { useContractH } from "./deals.tsx";
import { gateAsked, leaveGate } from "./gate.ts";
import { NO_HISTORY } from "./history.tsx";
import { SPARE, widthOf } from "./letters.ts";
import type { Shape } from "./shape.tsx";
import { ART, CONTROL, DRAWER } from "./shape.tsx";
import { CHALK, useLarger } from "./skin.tsx";
import { DEEP_CELLS } from "./skin/brush.ts";
import { Broadcast } from "./skin/site.tsx";
import { Breathes } from "./title-breath.tsx";
import { Ways } from "./title-ways.tsx";
import { HIM, TITLE_LINES, TITLE_TOP, phoneTitleLayout, titleKeyW } from "./phone/pages.tsx";
import { FOOT, SIDE, TAP, wrap } from "./phone/rect.tsx";
import { ON_HARD } from "./hard.ts";
import { DESK } from "./title-ways-css.ts";

/**
 * Each quiet control's tooltip, as the shell's title page says them (B5.4-tip-every-control, LN160). Regression
 * (screen.tip-every-control, T7 r5, 2026-12-12): the cover's SETTINGS anchored none.
 */
export const COVER_TIPS = {
  settings: SETTINGS_TIP,
  credits: CREDITS_TIP,
  videos: { title: "Past videos", line: "Your finished runs on this device: how each ended, and the plans he chalked." },
  book: { title: "The Site's book", line: "A page for every kind of thing you have shut in." },
} as const;

/** The cover's tagline, in his chalk (packet section 2: "*Like & shut the door* in his chalk"; LN17, 2026-12-10). */
export const COVER_LINE = "Like & shut the door";

/** The words' column on the desk: its share of the page's width, and the most it takes. */
const COLUMN = { share: 0.44, most: 760 } as const;

/** The sponsors' contracts across the page's foot on the desk: how high they lie, higher where larger words ask for it, and how far under the card. */
const CONTRACTS = { h: 280, gap: 20 } as const;
/** The hall, darkened under words that stand on no paper. */
const VEIL = "color-mix(in srgb, var(--ground) 86%, transparent)";
/** The lines the shell centres, set as the page's own are. */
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
/** The same as the left edge of the picture, which goes as far past the window as its middle lies left, twice; in CSS, for its bends (`columnW`). On a phone he lies right of the middle, off the ways to begin (phone/pages.tsx `HIM`). */
const aside = (h: number, phone: boolean): CSSProperties =>
  phone
    ? { right: `calc(-2 * clamp(0px, 50% - ${Math.round(HIM.hand * h)}px, ${Math.round(HIM.aside * h)}px))` }
    : { left: `calc(-2 * clamp(0px, ${Math.round(ASIDE.needs * h)}px - 50%, ${Math.round(ASIDE.most * h)}px))` };
/** The ways to begin over the page's foot on the desk, with room under them for what Hard does and that runs are recorded, and the room over them for his arrow. */
const WAYS_FOOT = 108;
/** How much more of it larger words take, a third row of what Hard does among them, as a share of `--text-more`. */
const WAYS_MORE = 130;
const OVER_WAYS = 58;
/** The hall's near end, where no lamp reaches: his words stand in it. On a phone they fill the page's left half. */
const dusk = (phone: boolean): CSSProperties => ({ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(ellipse ${phone ? "84% 150%" : "66% 96%"} at 0% 100%, #030a14f7 0%, #030a14e8 48%, #030a148c 74%, #030a1400 100%)` });
/** His line across the wall under it, as his hand slopes. */
const CHALKED = { fontSize: 44, fontWeight: 700, lineHeight: 1, transform: "rotate(-3deg)", transformOrigin: "0 100%", marginTop: 18 } as const;

/**
 * His sponsors' contracts, the first page of a run on Hard for who is offered some (2026-12-24; it was a part of a page of
 * its own between the title and every run): each of them a way to begin, a run with none another, one press each, and the
 * way back to the title.
 */
function Contracts(props: ViewProps<Shape> & { readonly left: number; readonly width: number; readonly foot: number }) {
  const store = useStore();
  const { words } = store.game;
  const phone = props.box.form === "phone", larger = useLarger(), high = useContractH(CONTRACTS.h);
  const back = (
    <TipButton words={{ title: "Back", line: "Return to the title." }} data-control="back" style={larger ? { flex: "none" } : undefined} onClick={() => props.send({ kind: "title" })}>
      BACK
    </TipButton>
  );
  const small: CSSProperties = { margin: 0, fontSize: phone ? asText(13) : "var(--fs-md)", lineHeight: 1.35 };
  const says = <p style={small}>Sign with a sponsor below, or start without one.</p>;
  if (phone)
    return (
      <div data-region="new-run" className="col" style={{ position: "absolute", inset: 0, padding: SIDE, boxSizing: "border-box", gap: 8, justifyContent: "space-between", color: LETTERS }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, minHeight: TAP }}>{back}</div>
        {says}
        <DealOffer send={props.send} style={{ alignSelf: "stretch", flex: "0 1 196px", minHeight: 0 }} />
        <GivesUp style={{ ...LEFT, ...small }} />
      </div>
    );
  return (
    <div style={{ position: "absolute", left: props.left, right: props.left, bottom: props.foot, display: "flex", flexDirection: "column", gap: CONTRACTS.gap }}>
      <div data-region="new-run" className="col" style={{ width: props.width, gap: 14, color: LETTERS }}>
        <h2 className="display" style={{ ...NAME, fontSize: `min(var(--fs-title), ${Math.floor(props.width / across(words.title))}px)` }}>
          {words.title}
        </h2>
        {says}
        <StreakLine difficulty="hard" style={small} />
        <GivesUp style={{ ...LEFT, ...small }} />
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {back}
          <DealWall shown />
        </div>
      </div>
      <DealOffer send={props.send} style={{ ...high, justifyContent: "flex-start" }} />
    </div>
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

/** Where the keys at the desk's head end, and the least the name shrinks to under them. */
const KEYS_END = 60, NAME_LEAST = 40;

/**
 * A desk's title with larger words: his name gives of its size (`px`) what the lines under it take, and stands clear of the
 * keys over it, in rows no wider than `around`, the wall left of him; `foot`: how high the ways to begin stand, over all
 * that is said under them. Regression (1024 by 768, 2026-12-24): EVERYBODY stood under SETTINGS.
 */
export function largerTitle({ w, h }: Size, need: { readonly title: string; readonly hook: string; readonly px: number; readonly around: number; readonly edge: number; readonly ran: boolean; readonly saved: boolean; readonly said: string | null; readonly notice: string | null }, textPx: (px: number) => number): { readonly px: number; readonly foot: number } {
  const [says, hook, small] = [textPx(DESK.says), textPx(20), textPx(14)] as [number, number, number], inner = w - 2 * need.edge, col = Math.min(COLUMN.most, w * COLUMN.share);
  const rows = (text: string, px: number, room: number, leading: number): number => wrap(text, px, room).lines * px * leading;
  const wide = need.saved ? DESK.wider : 1, one = (Math.min(DESK.row, inner) - (need.saved ? 3 : 2) * DESK.gap) / (need.saved ? DESK.wider + 3 : 3);
  const foot = Math.max(WAYS_FOOT + WAYS_MORE * (textPx(1) - 1), Math.ceil(9 + rows(ON_HARD, says, one, 1.3) + (need.notice === null ? 0 : 4 + rows(need.notice, small, inner, 1.25)) + 14));
  const under = foot + (one * wide) / 2 + DESK.word + 4 + OVER_WAYS + rows(need.hook, hook, Math.min(col, 32 * hook), 1.3) + 12 + (need.ran ? 52 : 0) + (need.said === null ? 0 : rows(need.said, textPx(16), col, 1.35) + 12);
  const tall = (px: number): number => wrap(need.title, px, Math.min(col, need.around), "display").lines * px * 0.94 + 12 + CHALKED.marginTop + Math.min(CHALKED.fontSize, px * 0.52);
  let px = need.px;
  while (px > NAME_LEAST && KEYS_END + tall(px) + under > h) px--;
  return { px, foot };
}

/** A key at the page's head, quieter than the ways to begin. */
const keyStyle = (word: string, desk: boolean): CSSProperties => (desk ? { minHeight: 40, padding: "0 12px", fontSize: "var(--fs-md)" } : { width: titleKeyW(word), minHeight: TAP, padding: 0, fontSize: 16, whiteSpace: "nowrap" });

/** The title: his ways to begin, or the first page of a run on Hard with his sponsors' contracts; one component for both, so the hall and him in it go on from the one to the other. */
export function Cover(props: ViewProps<Shape>) {
  const store = useStore(), textPx = useTextPx(), larger = useLarger();
  const snap = useSnap();
  const moves = levelOf(snap.shell.settings.motion) !== "off";
  // The page opened at the last fight's own address lays out three decks for it in the title's place (gate.ts).
  const [atGate, setAtGate] = useState(gateAsked);
  const words = store.game.words;
  const save = snap.shell.save;
  const history = props.model.history ?? NO_HISTORY;
  const { w: W, h: H } = props.box.size;
  const desk = props.box.form !== "phone";
  const starts = useStarts();
  // A page of contracts for who is offered none is the title.
  const signs = snap.shell.screen === "newRun" && (store.dealsNow()?.offered.length ?? 0) > 0;
  const finished = store.past.last.length > 0;
  const keys = [
    { control: "settings", word: "SETTINGS", words: COVER_TIPS.settings, go: () => props.send({ kind: "drawer", open: SETTINGS_DRAWER }) },
    // Regression (T7 r10, dress): the shell's title has reached the credits since round 1 (B5.26-licence;
    // page.credits-shown reads the shell's title), and round 1's cover, drawn in its place, did not, so a player on the
    // cover reached them only through the settings.
    ...((words.credits ?? []).length > 0 ? [{ control: "credits", word: "CREDITS", words: COVER_TIPS.credits, go: () => props.send({ kind: "drawer", open: CREDITS_DRAWER }) }] : []),
    ...(history.videos.length > 0 ? [{ control: CONTROL.videos, word: "PAST VIDEOS", words: COVER_TIPS.videos, go: () => props.send({ kind: "drawer", open: DRAWER.videos }) }] : []),
    ...(history.book.length > 0 ? [{ control: CONTROL.book, word: "THE BOOK", words: COVER_TIPS.book, go: () => props.send({ kind: "drawer", open: DRAWER.book }) }] : []),
    // It stood on the page between the title and a run, which has gone (as asked for that page, 2026-12-23).
    ...(store.story ? [{ control: "story", word: "THE STORY", words: storyTip(store), go: () => store.readStory() }] : []),
  ] as const;
  // The line about recorded runs keeps its room for everybody who may be told it: the page before the script cannot say it,
  // and nothing moves as it comes.
  const fresh = !finished && save.kind === "none";
  const phone = desk ? null : phoneTitleLayout(props.box.size, { keys: [...(starts.ending === null ? [] : [starts.ending.word]), ...keys.map((k) => k.word)], ran: finished, title: words.title, hook: words.hook ?? "", saved: starts.onward !== null, refused: save.kind === "stale" ? save.said : null, notice: fresh ? RECORD_NOTICE : null }, textPx);
  const edge = desk ? Math.round(Math.max(16, W * 0.03)) : SIDE;
  const foot = Math.round(H * 0.06);
  // What stops growing at some width is said in CSS: the page before the script (the shell's app/early.ts) stands between
  // the widths it was drawn at, and a bend between two of them stood elsewhere there. Regression (2026-12-23): at 1920 by
  // 970 the column and his picture stood 4 and 5.5 px off, and moved as the script came.
  const columnW = desk ? `min(${COLUMN.most}px, ${COLUMN.share * 100}%)` : phone!.wordsW;
  // A desk's name goes over as many lines as it has long words, each whole on the wall left of his raised hand.
  const longest = Math.max(...words.title.split(" ").map(across));
  const aroundHim = W / 2 - H * 0.13 - asideAt(W, H) / 2 - edge;
  // A low window's gives some of its size to what stands under it, a narrow one's leaves the sign over his door free.
  const usual = Math.floor(Math.min(H * 0.24 - 76, (aroundHim - H * 0.035) / longest));
  const roomy = desk && larger ? largerTitle(props.box.size, { title: words.title, hook: words.hook ?? "", px: usual, around: aroundHim, edge, ran: finished, saved: starts.onward !== null, said: save.kind === "stale" ? save.said : null, notice: fresh ? RECORD_NOTICE : null }, textPx) : null;
  const titleSize = phone?.titlePx ?? roomy?.px ?? usual;
  // The gate's heading on its one line keeps left of his raised hand as the name does.
  const gateSize = desk ? `min(var(--fs-title), ${Math.floor(aroundHim / across(GATE_WORDS.title(atGate ?? "queue")))}px)` : 22;
  const gatePaper: CSSProperties = desk ? { position: "absolute", left: edge, bottom: foot, gap: 14, color: LETTERS } : { position: "absolute", left: SIDE, bottom: FOOT, maxHeight: H - 2 * FOOT, overflowY: "auto", gap: 6, padding: "12px 16px", boxSizing: "border-box", color: LETTERS };
  return (
    <div data-region={signs ? undefined : "title"} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div aria-hidden="true" data-region="cover-picture" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {/* What the 3D title draws, as a picture, until it does, where it can't, and in the page before the script. As one
            saw it (2026-12-23): a drawing of him, another of him in another hall, and then the one that moves. */}
        <div style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, ...aside(H, !desk) }}>
          <Art artKey={ART.title} w={W} h={H} fit="cover" />
          <Breathes w={W} h={H} moves={moves} />
          {/* Regression (the facts pass, T7 r10, 2026-12-14): on a page whose clock is held (the frames and facts passes
              open it frozen) the 3D title kept moving on the browser's own frames, so two photographs of one cover
              differed and the contrast read off it was another page's. It stands still there, as at motion off. */}
          <Broadcast still={store.clock.frozen() || !moves} onHeard={(what) => store.send({ kind: "local", msg: { t: "heard", what: what === "blow" ? "horn" : "knocks" } })} />
        </div>
        <div style={dusk(!desk)} />
      </div>
      {signs ? (
        <Contracts {...props} left={edge} width={Math.min(COLUMN.most, Math.round(W * COLUMN.share))} foot={foot} />
      ) : atGate !== null ? (
        <GateCard at={atGate} paper={gatePaper} name={{ ...NAME, fontSize: gateSize }} phone={!desk} send={props.send} onTitle={() => (leaveGate(), setAtGate(null))} />
      ) : (
        <div data-region="cover" style={{ position: "absolute", inset: 0, color: LETTERS, ...(phone !== null && phone.more < textPx(1) - 1 ? { "--text-more": phone.more } : {}) }}>
          <div className="col" style={{ position: "absolute", left: edge, right: edge, gap: 0, ...(desk ? { bottom: roomy?.foot ?? `calc(${WAYS_FOOT}px + ${WAYS_MORE}px * var(--text-more, 0))` } : { top: 0, bottom: phone!.foot, justifyContent: "space-between" }) }}>
            <div className="col" data-region="cover-words" style={{ width: columnW, gap: desk ? 12 : 4, ...(desk ? { marginBottom: OVER_WAYS } : { paddingTop: TITLE_TOP }) }}>
              <h1 className="display" style={{ ...NAME, fontSize: titleSize, ...(desk ? { textWrap: "balance", ...(roomy === null ? {} : { maxWidth: aroundHim }) } : { whiteSpace: "nowrap" }) }}>
                {words.title}
              </h1>
              <p className="display" data-cover-line="" style={{ margin: 0, color: CHALK, ...(desk ? { ...CHALKED, fontSize: Math.min(CHALKED.fontSize, Math.round(titleSize * 0.52)) } : { fontSize: phone!.linePx, lineHeight: 1.1 }) }}>
                {COVER_LINE}
              </p>
              {words.hook !== null && phone?.hooked !== false && (
                <p data-words="story" style={{ margin: 0, fontSize: desk ? "var(--fs-lg)" : asText(TITLE_LINES.hook), lineHeight: 1.3, maxWidth: desk ? "32em" : undefined, textWrap: "balance" }}>
                  {words.hook}
                </p>
              )}
              {/* His wins in a row and his last runs, by the ways to begin (the owner, 2026-12-22: "I want to try streaking on
                  these runs."): one line, on a phone a finger tall for the marks. Nothing for a browser that never finished a run. */}
              {(phone?.ran ?? finished) && (
                <div data-region="past" className="row" style={{ gap: desk ? 14 : 8, alignItems: "center", flexWrap: "nowrap", ...(desk ? {} : { minHeight: TAP, margin: "-4px 0" }) }}>
                  <StreakLine style={{ fontSize: desk ? "var(--fs-md)" : asText(TITLE_LINES.hook) }} />
                  <LastRuns {...(desk ? {} : { most: 4 })} />
                </div>
              )}
              {save.kind === "stale" && <SaveRefused save={save} />}
            </div>
            <div style={desk ? undefined : { width: `min(${phone!.most}px, ${phone!.rowW}px)` }}>
              <Ways starts={starts} {...(phone === null ? {} : { joke: phone.joke })} />
            </div>
          </div>
          <RecordNotice style={{ ...LEFT, position: "absolute", left: edge, right: edge, bottom: desk ? 14 : FOOT, fontSize: desk ? "var(--fs-sm)" : asText(TITLE_LINES.small), lineHeight: 1.25, textWrap: "wrap" }} />
          <div data-region="cover-keys" style={{ position: "absolute", display: "flex", flexWrap: "wrap", ...(desk ? { left: 12, top: 12, gap: 8, maxWidth: "calc(100% - 280px)" } : { right: SIDE, top: 12 + TAP + 6, gap: 6, maxWidth: phone!.keysW, justifyContent: "flex-end" }) }}>
            {/* Over a run that is won nothing goes on: what is left of it is its ending. */}
            {starts.ending !== null && (
              <StartButton way={starts.ending} style={keyStyle(starts.ending.word, desk)}>
                {starts.ending.word}
              </StartButton>
            )}
            {keys.map((k) => (
              <TipButton key={k.control} words={k.words} data-control={k.control} onClick={k.go} style={keyStyle(k.word, desk)}>
                {k.word}
              </TipButton>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
