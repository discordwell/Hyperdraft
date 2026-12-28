// The title page as his video's cover (packet section 2, "The cover"; LN17, LN18, LN26): the before-and-after picture of a
// video about a hundred days in a cell, alive (title-line.tsx; as the owner took it, 2026-12-24), the title, "Like & shut
// the door" in his chalk, the play disc and his arrow at the ways to begin. The shell's own title page (a dark page, the
// title, NEW RUN, SETTINGS) read as no video at all (the verifier, 2026-12-11).
//
// Round 1's cover (the tag beast-v0.5, d6710594b), kept on the cage (T7 r10): it read nothing of the pen. It keeps the
// shell's controls as the shell's title page has them (packages/shell/src/app/Title.tsx): CONTINUE when the slot holds a
// run this build loads, SETTINGS, CREDITS for a game with credits, and the line that says a save was not loaded.
//
// Three videos begin a run or teach the game, one press each, with no page behind them (title-ways.tsx; as asked,
// 2026-12-24). They lie along the page's foot left of him, his face and both hands free; the words stand over them at the
// left, and what is no way to play in one quiet row at the page's head.
//
// G2 (the history unit, 2026-12-17; screens.json "Run history and compendium"): PAST VIDEOS and THE BOOK open this
// device's past videos and the Site's book (history.tsx), each drawn only once the device holds something for it, so
// neither opens a page with nothing on it.
//
// 2026-12-23: the name stands on the hall itself, as large as the room left of his hand takes, over the dark the lamps
// leave at the hall's near end. It stood on a sheet of white paper.

import type { CSSProperties, ReactNode } from "react";
import { useRef, useState } from "react";
import { RecordNotice } from "../../../packages/shell/src/app/NewRun.tsx";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { RECORD_NOTICE } from "../../../packages/protocol/src/runlog/words.ts";
import { StartButton, useStarts } from "../../../packages/shell/src/app/Starts.tsx";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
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
import { CONTROL, DRAWER } from "./shape.tsx";
import { CHALK, useLarger } from "./skin.tsx";
import { DEEP_CELLS_SEEN } from "./skin/brush.ts";
import { reachOn } from "./title-lies.ts";
import { LineHold, TitlePicture } from "./title-line.tsx";
import { SoundKey } from "./sound-key.tsx";
import { Ways } from "./title-ways.tsx";
import { TITLE_LINES, TITLE_TOP, phoneTitleLayout, titleKeyW } from "./phone/pages.tsx";
import { FOOT, SIDE, TAP, wrap } from "./phone/rect.tsx";
import { ON_HARD } from "./hard.ts";
import { DESK } from "./title-ways-css.ts";

/**
 * Each quiet control's tooltip, as the shell's title page says them (B5.4-tip-every-control, LN160). Regression
 * (screen.tip-every-control, T7 r5, 2026-12-12): the cover's SETTINGS anchored none.
 */
const COVER_TIPS = {
  settings: SETTINGS_TIP,
  credits: CREDITS_TIP,
  videos: { title: "Past videos", line: "Your finished runs on this device: how each ended, and the plans he chalked." },
  book: { title: "The Site's book", line: "A page for every kind of thing you have shut in." },
} as const;

/** The cover's tagline, in his chalk (packet section 2: "*Like & shut the door* in his chalk"; LN17, 2026-12-10). */
const COVER_LINE = "Like & shut the door";

/** The words' column on the desk: its share of the page's width, and the most it takes. */
const COLUMN = { share: 0.38, most: 760 } as const;

/** The sponsors' contracts across the page's foot on the desk: how high they lie, higher where larger words ask for it, and how far under the card. */
const CONTRACTS = { h: 280, gap: 20 } as const;
/** The hall, darkened under words that stand on no paper. */
const VEIL = "color-mix(in srgb, var(--ground) 86%, transparent)";
/** The lines the shell centres, set as the page's own are. */
const LEFT: CSSProperties = { textAlign: "left", maxWidth: "none" };

/** The letters of the hall's signs (skin/world.ts `paintedWall`). */
export const LETTERS = "#fff5d8";
const { deep: DARK, light: LAMP } = DEEP_CELLS_SEEN;
/** The name on the wall: the sign's letters, their own shade under them, the lamps' light about them. The ending's line stands so too (wall-line.tsx). */
export const NAME = { margin: 0, fontWeight: 900, lineHeight: 0.94, letterSpacing: "0.01em", textShadow: `0 0.035em 0 ${DARK}, 0 0.07em 0.09em #01040acc, 0 0 0.5em ${LAMP}40` } as const satisfies CSSProperties;
/** The most words of the name take across, of its size. */
const across = (words: string): number => widthOf(words, 1, "loud") * SPARE;
/**
 * The ways to begin over the page's foot on the desk, with room under them for what Hard does and that runs are recorded, and the room over them for his arrow.
 * Beside CONTINUE (`saved`) HARD is narrower, and what it does takes a fourth row. Regression (2026-12-27): its last lay on the line about recording.
 */
const WAYS_FOOT = { alone: 118, saved: 134 } as const;
/** How much more of it larger words take, a third row of what Hard does among them, as a share of `--text-more`. */
const WAYS_MORE = 130;
const OVER_WAYS = 58;
/** The hall's near end, where no lamp reaches: his words stand in it. On a phone they fill the page's left half. */
const dusk = (phone: boolean): CSSProperties => ({ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(ellipse ${phone ? "66% 150%" : "54% 96%"} at 0% 100%, #0a0b08f7 0%, #0a0b08e8 48%, #0a0b088c 74%, #0a0b0800 100%)` });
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

/** Where the keys at the desk's head end, and the least the name shrinks to under them. */
const KEYS_END = 60, NAME_LEAST = 40;
/** The room between the lines at the left on a desk, and how large his line is there where the name is small, of the name's size. */
const APART = 12, CHALK_SHARE = 0.52;
/** Under this height a desk's page that says a save was refused, to somebody who has finished a run, leaves out who he is. */
const LOW = 864;

/**
 * A desk's name and his line under it, in the room that is left between the keys at the head and what the page says under
 * them: in a low window the name gives of its size (the least of `usual`, over `lines` lines), and stands in one line, at `inOne` at the most, where that is
 * larger. The browser measures that room (`cqh`), so the page before the script has the same name, whatever is said there and however large.
 * Regression (1024 by 768 with larger words, 2026-12-24; 1440 by 789 with a run to go on with, 2026-12-25): EVERYBODY stood under SETTINGS.
 */
function nameSizes(usual: readonly number[], lines: number, inOne: number): { readonly name: string; readonly chalk: string } {
  const besides = APART + CHALKED.marginTop, both = (n: number): string => `(100cqh - ${besides}px) / ${(n * NAME.lineHeight + CHALK_SHARE).toFixed(2)}`;
  const name = `min(${usual.map((n) => `${n}px`).join(", ")}, max(${NAME_LEAST}px, (100cqh - ${besides + CHALKED.fontSize}px) / ${(lines * NAME.lineHeight).toFixed(2)}, ${both(lines)}, min(${inOne.toFixed(2)}px, ${both(1)})))`;
  return { name, chalk: `min(${CHALKED.fontSize}px, ${usual.map((n) => `${Math.round(n * CHALK_SHARE)}px`).join(", ")}, ${name} * ${CHALK_SHARE} + 0.5px)` };
}

/** How high over a desk's foot the ways to begin stand with larger words: over the lines under them and the `notice`. */
function largerFoot(w: number, need: { readonly edge: number; readonly saved: boolean; readonly notice: string | null }, textPx: (px: number) => number): number {
  const says = textPx(DESK.says), small = textPx(14), inner = w - 2 * need.edge;
  const rows = (text: string, px: number, room: number, leading: number): number => wrap(text, px, room).lines * px * leading;
  const ways = Math.min(inner, Math.max(inner / 2, need.saved ? DESK.saved : DESK.least)), one = (ways - (need.saved ? 3 : 2) * DESK.gap) / (need.saved ? DESK.wider + 3 : 3);
  return Math.max(WAYS_FOOT[need.saved ? "saved" : "alone"] + WAYS_MORE * (textPx(1) - 1), Math.ceil(9 + rows(ON_HARD, says, one, 1.3) + (need.notice === null ? 0 : 4 + rows(need.notice, small, inner, 1.25)) + 14));
}

/** A key at the page's head, quieter than the ways to begin; `px`: its word's size on a phone. */
const keyStyle = (word: string, px: number | null): CSSProperties => ({ pointerEvents: "auto", ...(px === null ? { minHeight: 40, padding: "0 12px", fontSize: "var(--fs-md)" } : { width: titleKeyW(word, px), minHeight: TAP, padding: 0, fontSize: px, whiteSpace: "nowrap" }) });

/** The title: his ways to begin, or the first page of a run on Hard with his sponsors' contracts; one component for both, so the hall and him in it go on from the one to the other. */
export function Cover(props: ViewProps<Shape>) {
  const store = useStore(), textPx = useTextPx(), larger = useLarger();
  const snap = useSnap();
  const calm = levelOf(snap.shell.settings.motion) === "off";
  const line = useRef<HTMLDivElement>(null);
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
  // A desk's name goes over as many lines as it has long words, each whole left of the hand with the money.
  const longest = Math.max(...words.title.split(" ").map(across));
  const aroundHim = reachOn(props.box.size, !desk).money - H * 0.02 - edge;
  // A low window's gives some of its size to what stands under it. Regression (2026-12-25): of the two sizes the page had the
  // least alone, whose bend lies between two widths, and at 1920 by 970 the name moved 2 px as the script came.
  const sizes = desk ? nameSizes([Math.floor(H * 0.24 - 76), Math.floor(aroundHim / longest)], wrap(words.title, 1, longest, "display").lines, Math.min(aroundHim, W * COLUMN.share, COLUMN.most) / across(words.title)) : { name: phone!.titlePx, chalk: phone!.linePx };
  const hooked = phone?.hooked ?? !(save.kind === "stale" && finished && H < LOW);
  const waysFoot = desk && larger ? largerFoot(W, { edge, saved: starts.onward !== null, notice: fresh ? RECORD_NOTICE : null }, textPx) : `calc(${WAYS_FOOT[starts.onward === null ? "alone" : "saved"]}px + ${WAYS_MORE}px * var(--text-more, 0))`;
  // The gate's heading on its one line keeps left of that hand as the name does.
  const gateSize = desk ? `min(var(--fs-title), ${Math.floor(aroundHim / across(GATE_WORDS.title(atGate ?? "queue")))}px)` : 22;
  const gatePaper: CSSProperties = desk ? { position: "absolute", left: edge, bottom: foot, gap: 14, color: LETTERS } : { position: "absolute", left: SIDE, bottom: FOOT, maxHeight: H - 2 * FOOT, overflowY: "auto", gap: 6, padding: "12px 16px", boxSizing: "border-box", color: LETTERS };
  // What is no way to play, the speaker first; over a run that is won nothing goes on: what is left of it is its ending.
  const quiet: readonly ReactNode[] = [
    <SoundKey key="sound" style={phone === null ? { minHeight: 40, padding: "0 12px", pointerEvents: "auto" } : { width: TAP, minHeight: TAP, padding: 0, pointerEvents: "auto" }} />,
    ...(starts.ending === null ? [] : [<StartButton key="ending" way={starts.ending} style={keyStyle(starts.ending.word, phone?.keyPx ?? null)}>{starts.ending.word}</StartButton>]),
    ...keys.map((k) => (
      <TipButton key={k.control} words={k.words} data-control={k.control} onClick={k.go} style={keyStyle(k.word, phone?.keyPx ?? null)}>
        {k.word}
      </TipButton>
    )),
  ];
  return (
    <div data-region={signs ? undefined : "title"} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div aria-hidden="true" data-region="cover-picture" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <TitlePicture w={W} h={H} phone={!desk} calm={calm} line={line} />
        <div style={dusk(!desk)} />
      </div>
      {/* Under everything that takes a press of its own, on each of the title's pages. */}
      <LineHold h={H} phone={!desk} still={calm || store.clock.frozen()} line={line} onPress={(what) => store.send({ kind: "local", msg: { t: "heard", what: what === "cage" ? "lands" : "horn" } })} />
      {signs ? (
        <Contracts {...props} left={edge} width={Math.min(COLUMN.most, Math.round(W * COLUMN.share))} foot={foot} />
      ) : atGate !== null ? (
        <GateCard at={atGate} paper={gatePaper} name={{ ...NAME, fontSize: gateSize }} phone={!desk} send={props.send} onTitle={() => (leaveGate(), setAtGate(null))} />
      ) : (
        <div data-region="cover" style={{ position: "absolute", inset: 0, color: LETTERS, ...(phone !== null && phone.more < textPx(1) - 1 ? { "--text-more": phone.more } : {}) }}>
          {/* What lies over him takes a press only where there is something to press. */}
          <div className="col" style={{ position: "absolute", left: edge, right: edge, gap: 0, pointerEvents: "none", ...(desk ? { top: KEYS_END, bottom: waysFoot } : { top: 0, bottom: phone!.foot, justifyContent: "space-between" }) }}>
            <div className="col" data-region="cover-words" style={{ width: columnW, gap: desk ? APART : 4, ...(desk ? { flex: "1 1 0", minHeight: 0, marginBottom: OVER_WAYS } : { paddingTop: TITLE_TOP }) }}>
              <div className="col" style={desk ? { flex: "1 1 0", minHeight: 0, justifyContent: "flex-end", gap: APART, containerType: "size" } : { display: "contents" }}>
                <h1 className="display" style={{ ...NAME, fontSize: sizes.name, ...(desk ? { textWrap: "balance" } : { whiteSpace: "nowrap" }) }}>
                  {words.title}
                </h1>
                <p className="display" data-cover-line="" style={{ margin: 0, color: CHALK, ...(desk ? CHALKED : { lineHeight: 1.1 }), fontSize: sizes.chalk }}>
                  {COVER_LINE}
                </p>
              </div>
              {words.hook !== null && hooked && (
                <p data-words="story" style={{ margin: 0, fontSize: desk ? "var(--fs-lg)" : asText(TITLE_LINES.hook), lineHeight: 1.3, maxWidth: desk ? "32em" : undefined, textWrap: "balance" }}>
                  {words.hook}
                </p>
              )}
              {/* His wins in a row and his last runs, by the ways to begin (the owner, 2026-12-22: "I want to try streaking on
                  these runs."): one line, on a phone a finger tall for the marks. Nothing for a browser that never finished a run. */}
              {(phone?.ran ?? finished) && (
                <div data-region="past" className="row" style={{ pointerEvents: "auto", gap: desk ? 14 : 8, alignItems: "center", flexWrap: "nowrap", ...(desk ? {} : { minHeight: TAP, margin: "-4px 0" }) }}>
                  <StreakLine style={{ fontSize: desk ? "var(--fs-md)" : asText(TITLE_LINES.hook) }} />
                  <LastRuns {...(desk ? {} : { most: 4 })} />
                </div>
              )}
              {save.kind === "stale" && (
                <div style={{ pointerEvents: "auto" }}>
                  <SaveRefused save={save} />
                </div>
              )}
            </div>
            <div style={desk ? undefined : { width: `min(${phone!.most}px, ${phone!.rowW}px)` }}>
              <Ways starts={starts} {...(phone === null ? {} : { joke: phone.joke })} />
            </div>
          </div>
          <RecordNotice style={{ ...LEFT, position: "absolute", left: edge, right: edge, bottom: desk ? 14 : FOOT, pointerEvents: "none", fontSize: desk ? "var(--fs-sm)" : asText(TITLE_LINES.small), lineHeight: 1.25, textWrap: "wrap" }} />
          {[quiet.slice(0, phone?.up ?? 0), quiet.slice(phone?.up ?? 0)].map((some, k) =>
            some.length === 0 ? null : (
              <div key={k} data-region={k === 0 ? "cover-keys-up" : "cover-keys"} style={{ position: "absolute", display: "flex", flexWrap: k === 0 ? "nowrap" : "wrap", pointerEvents: "none", ...(phone === null ? { left: 12, top: 12, gap: 8, maxWidth: "calc(100% - 280px)" } : { right: k === 0 ? phone.upRight : SIDE, top: k === 0 ? 12 : 12 + TAP + 6, gap: 6, maxWidth: k === 0 ? undefined : phone.keysW, justifyContent: "flex-end" }) }}>
                {some}
              </div>
            ),
          )}
        </div>
      )}
    </div>
  );
}
