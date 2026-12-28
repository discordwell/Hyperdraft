// A card drawn in code (SPEC §5.6; game.ts `CardFace`): a frame with round corners in the card's ink, a title bar with
// the cost mark, a picture window (the game's picture, or its glyph on the card's ground), the rules text, and the
// rarity on every face (BRIEF 5.14). The frame is the shell's; a game draws its own marks in the frame's slots
// (`CardSlots`: the cost, the rarity, a band across the foot), and a null cost draws no mark. The text is the game's,
// untouched; each keyword it defines prints bold and, pointed at, says what it means; `{glyph:<name>}` is
// drawn as the glyph.
//
// The page contract (page.ts): `data-card` (its words count as a card's), `data-card-uid`, `data-card-zone`.

import type { CSSProperties, MouseEvent, PointerEvent, ReactNode } from "react";
import { Fragment, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { CardFace, CardMark, CardSlots, FaceReads, SlotAt } from "../../game.ts";
import type { Says } from "../../page.ts";
import { saysAttrs } from "../../page.ts";
import { useForm } from "../../app/box.ts";
import { useSnap, useStore } from "../../app/context.tsx";
import { PHONE } from "../../theme/css.ts";
import { asText } from "../../theme/text.ts";
import { Art } from "../Art.tsx";
import { useFontsIn } from "../fonts.ts";
import { Kept } from "./kept.ts";
import { Glyph, useGlyphTitle } from "../Glyph.tsx";
import { useNameLeast } from "../plate/PlateParts.tsx";
import { useTextFactor } from "../text-px.ts";
import { largerNames, largerShare, largerWords } from "./larger.ts";
import type { Hover, Press, TipWords } from "../Tip.tsx";
import { ACTING, holdOnRightClick, tips as tipStore, useTip } from "../Tip.tsx";
import { InWord, TermWord, useCardPart, wordOnPage } from "../Words.tsx";
import { EXPLANATION, ExplainContext } from "../explain.ts";
import { cardPage } from "../../wiki/pages.ts";
import { useTerms } from "../../wiki/terms.ts";
import type { Change, NowRun } from "./diff.ts";
import { changeIn, movedIn, newIn } from "./diff.ts";
import { setCardFace, wordsOf } from "./faces.ts";
import { flat } from "./flat.ts";
import type { Keyword, TextPart, WordSource } from "./keywords.ts";
import { STOPS_ON, glyphGroups, textParts, wordsMarked } from "./keywords.ts";
import { NAME_IN_SIGHT } from "../hand.ts";
import { BriefFace, LOW } from "./Brief.tsx";
import type { Marked } from "./rarity.tsx";
import { RARITY_WORDS, RarityCorner, marked, rarityCornerRoom, rarityFrame } from "./rarity.tsx";
import type { NameStep } from "./name.ts";
import { LINE_NAME_LEAST, NAME_INK, NAME_LINE, keptNameSteps, lineNameSteps, nameBox, nameSteps, nextNameStep, phoneNameSteps, plusesOf, syllables, titleOf, withOwnLines } from "./name.ts";
import { installCardCss } from "./style.ts";
import { CardWorksWith } from "../WorksWith.tsx";
import { TALL_STEPS } from "./tall.ts";

installCardCss();

export type CardProps = {
  readonly face: CardFace;
  readonly w: number;
  readonly h: number;
  /** The zone it is drawn in (page.ts `data-card-zone`: `hand`, `bench:2`, `reward`), or none for a face shown apart. */
  readonly zone?: string | undefined;
  /** False knocks the cost mark out: it cannot be played now. */
  readonly playable?: boolean | undefined;
  /** Keyword tooltips on pointing; off where the card is too small to point at words. "learned": of the words a worded face sets bold alone (card/style.ts). */
  readonly tips?: Tipped | undefined;
  /** What its hand has all its cards' letters at, in place of what the game reads a face of its size at (skin `CardSlots.reads`). */
  readonly reads?: Partial<FaceReads> | undefined;
  /** Drawn to be read, its words whole on it (the card pointed at beside a list; a card of a hand that comes up whole under the pointer), and marked `data-read`: resting the mouse on it opens nothing that says them again. Its words' own explanations open, and a right click holds it. */
  readonly read?: boolean | undefined;
  /** The kind's word on the face (default on); a hand may leave it to the tooltip to keep the words at rest few. */
  readonly kindWord?: boolean | undefined;
  readonly faceDown?: boolean | undefined;
  readonly selected?: boolean | undefined;
  readonly style?: CSSProperties | undefined;
  /**
   * The face drawn as its spine (a hand fanned past what stands side by side, ui/hand.ts): its cost and its glyph down its
   * left edge, the only part of it a fan leaves in sight, and no word of its name or text, which a fan would cut. The
   * whole face is shown when it is pointed at, focused or picked (the hand's peek).
   */
  readonly spine?: boolean | undefined;
  /**
   * How much of a spine's width, from its left edge, is in sight (ui/hand.ts `HandSlot.inSight`): where it is
   * `NAME_IN_SIGHT` or more, the spine keeps its name across the top of what is in sight (ask T7-fan-names).
   */
  readonly inSight?: number | undefined;
  /**
   * How much of a spine's width is in sight for what the card gives (`CardFace.marks`), where that is more than its name
   * was given: a fan's spine too narrow for its name still has room for an icon and its number. Absent, `inSight`.
   */
  readonly marksIn?: number | undefined;
  /**
   * The face with no room for its words (Brief.tsx): its picture, its cost, its name whole, and its foot. `cut`: only where
   * its words or its name fit it at no size, so neither is ever drawn cut (a hand laid narrower than its cards are drawn).
   */
  readonly brief?: boolean | "cut" | undefined;
  /**
   * A small face that keeps its picture, and leaves to its explanation what it has no room to say (`CardFace.first`). `first`:
   * where its words do not all stand under a picture it says the first thing alone, and with none has its picture.
   * `sentences`: the first thing and the sentences that stand there whole.
   */
  readonly short?: "first" | "sentences" | undefined;
  /**
   * What its cost mark says playing it takes (page.ts `Says`: `costs`, of the field the cost is paid from, on its play
   * keys), so the generated sweep holds the mark to what a play takes; none for a face that is not played from here.
   */
  readonly says?: Says | null | undefined;
  /** The press that picks it up or drags it (ui/drag.ts). */
  readonly onPointerDown?: ((e: PointerEvent<HTMLDivElement>) => void) | undefined;
  readonly onClick?: (() => void) | undefined;
  /**
   * Whether it is a card offered or chosen (a reward, a ware, a card to change or take out): marked `data-pick`, where
   * the kit's GRAMMAR.md rule 7 is checked. Absent: a card in a control or with a click of its own, out of the hand and
   * not dragged.
   */
  readonly pick?: boolean | undefined;
  /**
   * The size its words are kept at or over, in px of the page's design, where the picture window's height can buy it, but
   * for a size or two that save the picture (`fitText`): for a card read at arm's length, in a hand drawn large. Absent:
   * the words step down to the smallest size first, and the window gives its height after.
   */
  readonly textLeast?: number | undefined;
  /** Whether that size is kept whatever it costs the picture: its window gives all its height before the words go under it. */
  readonly wordsFirst?: boolean | undefined;
  /** False: its words and its name stand as at the normal size, whatever size the player has the text at, for a game that makes them larger itself. */
  readonly larger?: false | undefined;
  /** The size its name is kept at or over, on a row of its own under the cost where it is too long beside it (name.ts `phoneNameSteps`). */
  readonly nameLeast?: number | undefined;
  /** The most its picture's window is tall, in px of the page's design, for a game that draws marks of its own under it; too low for the face's glyph, none. */
  readonly windowMost?: number | undefined;
  /** What its words keep clear of at its left, its right and its foot, in px of the page's design, beside its margin, and at its left where it has no picture (`bare`): what a game draws there of the card next to it. Absent: what the game says of what it pins on the face itself (`CardSlots.clear`). */
  readonly wordsClear?: readonly [left: number, right: number, foot?: number, bare?: number] | undefined;
  /**
   * Told once the face is fitted and its words stand whole in it at no size (`fitText`), or at none of `readAt` px or more:
   * whoever draws it to be read draws it larger.
   */
  readonly onCut?: (() => void) | undefined;
  readonly readAt?: number | undefined;
};

/**
 * Whether the card is in flight on the effects overlay (stage/fx/fx.ts): the card stands hidden in its place while its
 * copy flies, so a card drawn arrives in its place, never appearing there before it lands.
 */
export function useFlying(uid: number): boolean {
  const fx = useStore().fx;
  const flying = () => fx.flying(uid);
  return useSyncExternalStore(fx.subscribe, flying, flying);
}

/**
 * A card a press drags (ui/drag.ts): a finger on it moves the card, never the page (DESIGN 1.1 rule 5). Without it
 * the browser takes the finger's move for a pan of the page and cancels the drag a few px in.
 */
const DRAGGED: CSSProperties = { touchAction: "none" };

/**
 * A mark's size on a spine: its number's px, the most its icon is drawn at and the least (smaller where a row holds many,
 * then the row wraps), and the narrowest box marks are drawn in: an icon over its number.
 */
const MARK = { text: 19, icon: 22, iconLeast: 14, gap: 3, apart: 8, least: 30 } as const;

/**
 * A spine's small picture on a phone. Beside its marks where its width in sight is `from` or more (the least a hand of five
 * leaves each card on the narrowest phone of the grid, 750 by 340): never narrower than `least` nor wider than `most` of
 * its height, `gap` from the marks, whose icons stay `icon` or more. Else above them, as wide as what is in sight: `wide`
 * or more, `low` high or more, the marks' letters `text` px or more. A game's lead asked for one (2026-12-22): a phone's
 * hand showed no card's picture until the card was picked up; and for the second, for a card with four marks or more.
 */
const SPINE_PICTURE = { from: 76, least: 32, most: 0.9, gap: 4, icon: 16, wide: 48, low: 28, text: 14 } as const;

/**
 * How a spine lays its picture and its marks. `beside`: the picture's width, and the marks one over another (`stacked`) or
 * in their rows. `above`: the picture's height, the marks under it in one row (`one`) or in theirs, their letters `text`
 * px. Icons are `icon` px.
 */
export type SpineLay =
  | { readonly at: "beside"; readonly picture: number; readonly stacked: boolean; readonly icon: number }
  | { readonly at: "above"; readonly picture: number; readonly one: boolean; readonly text: number; readonly icon: number };

/** A row of marks as its parts: how many icons, its widest words' px and all its words' px. */
const rowParts = (row: readonly CardMark[]) => {
  const words = row.flatMap((m) => (m.text === undefined ? [] : [m.text.length * MARK.text * 0.6]));
  return { icons: row.filter((m) => m.glyph !== undefined).length, texts: words.length, widest: Math.max(0, ...words), words: words.reduce((a, b) => a + b, 0), parts: row.reduce((n, m) => n + (m.glyph === undefined ? 0 : 1) + (m.text === undefined ? 0 : 1), 0) };
};

/**
 * How a spine `room` px wide and `tall` px high under its name lays a small picture with its marks, or null where it has
 * no room for one and draws its marks alone. Beside it, one over another, an icon and its number take the least of its
 * width; where the height does not hold them so, they keep their rows; where the width does not either, they stand under
 * it in one row, or in theirs where the height is there, a little smaller where that saves the picture.
 */
function spineLay(rows: readonly (readonly CardMark[])[], room: number, tall: number): SpineLay | null {
  const all = rows.map(rowParts);
  return (room < SPINE_PICTURE.from ? null : layBeside(all, room, tall)) ?? layAbove(all, room, tall);
}

type Parts = ReturnType<typeof rowParts>;
const sumOf = (all: readonly Parts[], of: (r: Parts) => number): number => all.reduce((n, r) => n + of(r), 0);

function layBeside(all: readonly Parts[], room: number, tall: number): SpineLay | null {
  const most = Math.floor(tall * SPINE_PICTURE.most);
  const fits = (icon: number, marks: number, stacked: boolean): SpineLay | null => {
    const picture = Math.min(most, Math.floor(room - SPINE_PICTURE.gap - marks));
    return icon >= SPINE_PICTURE.icon && picture >= SPINE_PICTURE.least ? { at: "beside", picture, stacked, icon } : null;
  };
  const icons = sumOf(all, (r) => r.icons);
  const over = icons === 0 ? MARK.icon : Math.min(MARK.icon, Math.floor((tall - sumOf(all, (r) => r.texts) * MARK.text - MARK.gap * (sumOf(all, (r) => r.parts) - 1)) / icons));
  const stacked = fits(over, Math.max(icons === 0 ? 0 : over, ...all.map((r) => r.widest)), true);
  if (stacked !== null) return stacked;
  const beside = Math.min(MARK.icon, ...all.map((r) => (r.icons === 0 ? MARK.icon : Math.floor((room - SPINE_PICTURE.gap - SPINE_PICTURE.least - r.words - MARK.gap * (r.parts - 1)) / r.icons))));
  return fits(beside, Math.max(...all.map((r) => r.words + r.icons * beside + MARK.gap * (r.parts - 1))), false);
}

function layAbove(all: readonly Parts[], room: number, tall: number): SpineLay | null {
  if (room < SPINE_PICTURE.wide) return null;
  const wide = (r: Parts, text: number, icon: number): number => r.icons * icon + (r.words * text) / MARK.text + MARK.gap * (r.parts - 1);
  for (const one of all.length > 1 ? [true, false] : [true])
    for (let text: number = MARK.text; text >= SPINE_PICTURE.text; text--) {
      const icon = Math.round((text * MARK.icon) / MARK.text);
      const rows = all.map((r) => wide(r, text, icon));
      const across = one ? rows.reduce((a, b) => a + b, 0) + MARK.apart * (rows.length - 1) : Math.max(...rows);
      const picture = tall - SPINE_PICTURE.gap - (one ? icon : rows.length * (icon + MARK.gap) - MARK.gap);
      if (across <= room && picture >= SPINE_PICTURE.low) return { at: "above", picture, one, text, icon };
    }
  return null;
}

/** `CardFace.marks` in their box: a row each, centred, a row's icons drawn as large as they all fit; with a picture, as `lay` says. */
function Marks(props: { readonly rows: readonly (readonly CardMark[])[]; readonly left: number; readonly top: number; readonly w: number; readonly bottom: number; readonly lay: SpineLay | null }) {
  const { lay } = props;
  if (lay !== null) {
    const stacked = lay.at === "beside" && lay.stacked;
    const inOne = lay.at === "above" && lay.one;
    const one = (m: CardMark, k: string): ReactNode => (
      <Fragment key={k}>
        {m.glyph !== undefined && <Glyph name={m.glyph} size={lay.icon} />}
        {m.text !== undefined && (
          <span className="display" style={{ fontSize: lay.at === "above" ? lay.text : MARK.text, lineHeight: 1 }}>
            {m.text}
          </span>
        )}
      </Fragment>
    );
    return (
      <div data-card-marks="" aria-hidden="true" style={{ position: "absolute", left: props.left, width: props.w, top: props.top, bottom: props.bottom, display: "flex", flexDirection: inOne ? "row" : "column", alignItems: "center", justifyContent: stacked || inOne ? "center" : "space-evenly", gap: inOne ? MARK.apart : MARK.gap, pointerEvents: "none" }}>
        {props.rows.map((row, i) =>
          stacked ? (
            row.map((m, k) => one(m, `${i}.${k}`))
          ) : (
            <span key={i} style={{ display: "flex", alignItems: "center", gap: MARK.gap }}>
              {row.map((m, k) => one(m, `${k}`))}
            </span>
          ),
        )}
      </div>
    );
  }
  return (
    <div data-card-marks="" aria-hidden="true" style={{ position: "absolute", left: props.left, width: props.w, top: props.top, bottom: props.bottom, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-evenly", pointerEvents: "none" }}>
      {props.rows.map((row, i) => {
        const icons = row.filter((m) => m.glyph !== undefined).length;
        const letters = row.reduce((n, m) => n + (m.text?.length ?? 0), 0);
        const pairs = row.filter((m) => m.glyph !== undefined && m.text !== undefined).length;
        const apart = pairs > 0 ? MARK.apart : MARK.gap;
        const gaps = apart * (row.length - 1) + MARK.gap * pairs;
        const icon = icons === 0 ? 0 : Math.max(MARK.iconLeast, Math.min(MARK.icon, Math.floor((props.w - gaps - letters * MARK.text * 0.6) / icons)));
        return (
          <span key={i} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", columnGap: apart, maxWidth: "100%" }}>
            {row.map((m, k) => (
              <span key={k} style={{ display: "inline-flex", alignItems: "center", gap: MARK.gap }}>
                {m.glyph !== undefined && <Glyph name={m.glyph} size={icon} />}
                {m.text !== undefined && (
                  <span className="display" style={{ fontSize: MARK.text, lineHeight: 1 }}>
                    {m.text}
                  </span>
                )}
              </span>
            ))}
          </span>
        );
      })}
    </div>
  );
}

/** What playing a card takes besides its cost (`CardFace.also`), under the cost and off the name. */
export const CardAlso = (props: { readonly mark: CardMark; readonly left: number; readonly top: number }) => (
  <span className="card-also display" data-card-also="" style={{ left: props.left, top: props.top }}>
    {props.mark.glyph !== undefined && <Glyph name={props.mark.glyph} size={13} />}
    {props.mark.text}
  </span>
);

/** The frame: a rounded box (radius r) inside a w by h box, inset by half the stroke. */
export function framePath(w: number, h: number, s: number, r: number): string {
  const i = s / 2;
  return `M${i + r} ${i}H${w - i - r}A${r} ${r} 0 0 1 ${w - i} ${i + r}V${h - i - r}A${r} ${r} 0 0 1 ${w - i - r} ${h - i}H${i + r}A${r} ${r} 0 0 1 ${i} ${h - i - r}V${i + r}A${r} ${r} 0 0 1 ${i + r} ${i}Z`;
}

/** Which of a face's words explain themselves when pointed at (`CardProps.tips`). */
type Tipped = boolean | "learned";

function KeywordPart(props: { readonly text: string; readonly keyword: Keyword; readonly tips: Tipped }) {
  // A game's term: drawn as every sentence's are (ui/Words.tsx), marked alone where the face is too small to point at.
  const term = useTerms()?.byId.get(props.keyword.term ?? "");
  if (term !== undefined) return <TermWord text={props.text} term={term} way={props.tips === true || (props.tips === "learned" && term.learned === true) ? "tip" : "mark"} />;
  return <LegacyKeyword {...props} />;
}

/**
 * A keyword of a game that gives no terms (`GameWords.keywords`): as it has always been drawn, but that inside a card or
 * a control it takes no press, as a term does (ui/Words.tsx `wordOnPage`): a finger's tap and hold and a right click are
 * the card's or the control's (the kit's GRAMMAR.md rule 6; LN528). Regression (the kit's shell-things census,
 * 2026-12-20): on the stub a tap on "Block" in a hand card opened Block's words and took the tap from the card. Inside a
 * held explanation it goes on in, as a term does (`InWord`); it has no wiki page.
 */
function LegacyKeyword(props: { readonly text: string; readonly keyword: Keyword; readonly tips: Tipped }) {
  const at = useContext(ExplainContext);
  const tip = useTip({ title: props.keyword.name, line: props.keyword.meaning }, { focusable: false });
  if (at !== null)
    return at.held ? (
      <InWord text={props.text} words={{ title: props.keyword.name, line: props.keyword.meaning }} page={null} depth={at.depth} keyword={props.keyword.name} />
    ) : (
      <span className="kw" data-keyword={props.keyword.name}>
        {props.text}
      </span>
    );
  return (
    <span className="kw" data-keyword={props.keyword.name} {...(props.tips ? wordOnPage(tip) : {})}>
      {props.text}
    </span>
  );
}

/**
 * A title's words: as they are, or at a step of whole words (name.ts `NameStep.syllables`), each word on its line whole,
 * one wider than the line broken at a syllable with a hyphen and nowhere else. `plus`: a raised title's pluses, on its
 * last word, never on a line of its own. Regression (a player's runs, 2026-12-22): beside the name's box it stood off
 * by itself, level with neither of two lines, and after a word of syllables it stood alone on the next.
 */
export function TitleWords(props: { readonly title: string; readonly step: NameStep; readonly plus: string }) {
  const plus = props.plus === "" ? null : <span data-plus="true">{`\u2060${props.plus}`}</span>;
  if (props.step.syllables !== true)
    return (
      <>
        {props.title}
        {plus}
      </>
    );
  const words = props.title.split(/(\s+)/);
  return (
    <>
      {words.map((w, i) =>
        /^\s+$/.test(w) ? (
          w
        ) : (
          <span key={i} style={{ display: "inline-block", maxWidth: "100%" }}>
            {syllables(w)}
            {i === words.length - 1 && plus}
          </span>
        ),
      )}
    </>
  );
}

/**
 * The least size a glyph's name is written at on a face (px of the page's design): a chip's name's, the smallest words
 * the shell draws (`--fs-2xs`), over every grid size's floor once the page is scaled (`screen.text-floor`).
 */
export const NAME_PX = 11;

/**
 * How a face writes its glyphs' names with Names on: under each glyph, as a chip's is, or, on a face where those do not
 * fit at `NAME_PX`, after each glyph as a word of the text, at the text's own size (ask T7-names-card-size).
 */
export type NamesOnFace = "under" | "after";

/**
 * A glyph in rules text, sized in the text's own em so the face's fit measures it at every size it tries; with Names on,
 * its name is written under it, as a chip's is (ask T7-shell-words: the glyphs on a card's face took no name where the
 * intents' and statuses' did), never under `NAME_PX`, nor a desk's under the look's own least (`plate.named`); where that does not fit, after it, as a word of the text.
 * Regression (ask T7-names-card-size, the second game's slice, 2026-12-10): a name was 0.62 em of the fitted text, 6.82
 * px on an 11 px face, under the screen checks' floor of 8 px at 1024 by 768 and 1440 by 900.
 */
function TextGlyph(props: { readonly name: string; readonly size: number; readonly labels: NamesOnFace | null }) {
  const title = useGlyphTitle(props.name), least = useNameLeast();
  const glyph = <Glyph name={props.name} size={Math.round(props.size * 1.15)} style={{ verticalAlign: "-0.2em", width: "1.15em", height: "1.15em" }} />;
  if (props.labels === null) return glyph;
  if (props.labels === "after")
    return (
      <>
        {glyph}
        <span data-label-of={props.name} style={{ marginLeft: "0.2em", marginRight: "0.25em" }}>
          {title}
        </span>
      </>
    );
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", verticalAlign: "top", lineHeight: 1, padding: "0 0.15em" }}>
      {glyph}
      <span className="small" data-label-of={props.name} style={{ fontSize: `max(0.62em, ${asText(Math.max(NAME_PX, least))})`, whiteSpace: "nowrap" }}>
        {title}
      </span>
    </span>
  );
}

/** What the shell's rarity corner is sized by: a face's width, and on one wider than tall its height, or the mark of a card three places wide stood as large as a third of it. */
const cornerBy = (w: number, h: number): number => Math.min(w, h);

/** How much of the title bar's right end the face's rarity mark takes: the game's mark's room, else the shell's corner's. */
export function titleRoom(f: CardFace, w: number, slots: CardSlots | undefined, h = w): number {
  return slots?.rarityRoom?.(f, w) ?? rarityCornerRoom(f.rarity, cornerBy(w, h));
}

/** Rules text with each keyword in small caps and each glyph drawn; with Names on, each glyph's name as `names` says; in its parts where the game's cards have them (`CardSlots.sides`). */
export function RulesText(props: RulesProps) {
  const sides = useStore().skin.card?.sides;
  const now = sides?.(props.text) ?? null;
  if (now === null) return <SaidRules {...props} />;
  const before = props.was === undefined ? null : (sides?.(props.was) ?? null);
  // The parts with a name are counted from 0, whatever stands above them.
  const unnamed = now.filter((s) => s.name === "").length;
  return (
    <>
      {now.map((s, i) => (
        <div key={i} data-side={s.name === "" ? "above" : i - unnamed}>
          {s.glyph !== undefined && <Glyph name={s.glyph} size={props.size * 1.1} style={{ verticalAlign: "-0.18em", marginRight: "0.34em" }} />}
          <span data-side-name="">
            {/* A part whose own cost is another says what it was, as the words under it do; a cost it only now has to say is none. */}
            <SaidRules {...props} text={s.name} was={props.inPlace === true && sameWords(before?.[i]?.name, s.name) ? before?.[i]?.name : undefined} />
          </span>
          <span style={{ fontSize: 0 }}>{s.mark}</span>
          <SaidRules {...props} text={s.text.trimEnd()} was={before === null ? props.was : before[i]?.text.trimEnd()} />
          {/* What parts it from the next in the card's words, for whoever hears or copies them. */}
          {/\s$/.test(s.text) && " "}
        </div>
      ))}
    </>
  );
}

/** Whether two names of a part are the same words, their numbers aside. */
const sameWords = (was: string | undefined, now: string): boolean => was?.replace(/\d+/g, "#") === now.replace(/\d+/g, "#");

/** How strongly what would come to nothing now is drawn: a sentence of a card's words, and its mark on a narrow face. */
export const IDLE = 0.42;
type RulesProps = { readonly text: string; readonly size: number; readonly tips: Tipped; /** The sentences of it that come to nothing now (`CardFace.idle`). */ readonly idle?: readonly string[] | undefined; readonly names?: NamesOnFace | undefined; readonly was?: string | undefined; /** Each change is written where it is (`CardFace.was.inPlace`). */ readonly inPlace?: boolean; /** `was` is the same card as it prints itself (`CardFace.was`'s `now`). */ readonly now?: boolean | undefined };

function SaidRules(props: RulesProps) {
  const { was, inPlace, now, ...rest } = props;
  if (inPlace === true && was !== undefined && was !== rest.text) return <ChangedRules {...rest} was={was} />;
  if (now === true && was !== undefined && was !== rest.text)
    return movedIn(was, rest.text).map((p, i) => (p.by === null ? <PlainRules key={i} {...rest} text={p.text} /> : <span key={i} className="card-now" data-by={p.by}>{p.text}</span>));
  // Read against the words it had (`CardFace.was`): the new ones marked, the lost ones not drawn.
  if (was !== undefined && was !== rest.text) return <NewRules {...rest} was={was} />;
  return <>{idleCut(rest.text, rest.idle ?? []).map((p, i) => (p.idle ? <span key={i} data-idle="" style={{ opacity: IDLE }}><PlainRules {...rest} text={p.text} /></span> : <PlainRules key={i} {...rest} text={p.text} />))}</>;
}

/** Rules text cut where one of its sentences that come to nothing now begins and ends (`CardFace.idle`); what stands in brackets in the text alone, a number of this moment, does not part them. */
export function idleCut(text: string, idle: readonly string[]): readonly { readonly text: string; readonly idle: boolean }[] {
  const escape = (w: string): string => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const at = idle.flatMap((says): readonly (readonly [number, number])[] => {
    const m = new RegExp(says.split(" ").map((w) => w.split(/(?=[.,:]$)/).map(escape).join("(?: \\([^)]*\\))?")).join("(?: \\([^)]*\\))? ")).exec(text);
    return m === null ? [] : [[m.index, m.index + m[0].length]];
  }).sort((a, b) => a[0] - b[0]);
  const out: { text: string; idle: boolean }[] = [];
  let from = 0;
  for (const [a, b] of at) {
    if (a < from) continue;
    if (a > from) out.push({ text: text.slice(from, a), idle: false });
    out.push({ text: text.slice(a, b), idle: true });
    from = b;
  }
  if (from < text.length || out.length === 0) out.push({ text: text.slice(from), idle: false });
  return out;
}

/** The words with each change in its place: what it was, and what it is now after an arrow; words added stand alone in the new ink, words gone are struck through. */
function ChangedRules(props: { readonly text: string; readonly was: string; readonly size: number; readonly tips: Tipped; readonly names?: NamesOnFace | undefined }) {
  const { was, ...rest } = props;
  const piece = (c: Change, i: number) => {
    if ("text" in c) return <PlainRules key={i} {...rest} text={c.text} />;
    const number = /^\d+$/.test(c.now) && c.was.length <= 4;
    const old = c.was === "" ? null : <span className="card-was" data-gone={c.now === "" ? "" : undefined}><PlainRules {...rest} tips={false} text={c.was} /></span>;
    const now = c.now === "" ? null : <mark className="card-new"><PlainRules {...rest} text={c.now} /></mark>;
    return (
      <span key={i} data-change={number ? "number" : "words"} style={c.was.length + c.now.length <= 16 ? { whiteSpace: "nowrap" } : undefined}>
        {old}
        {old !== null && now !== null && <span className="card-to" aria-label="now">{ARROW}</span>}
        {now}
      </span>
    );
  };
  return (
    <>
      {changeIn(was, rest.text).map((run, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          {run.length === 1 ? run.map(piece) : <span style={{ whiteSpace: run.some((c) => !("text" in c) && c.now.length > 16) ? undefined : "nowrap" }}>{run.map(piece)}</span>}
        </Fragment>
      ))}
    </>
  );
}
/** Between what a thing was and what it is now. */
const ARROW = "\u25b8";

function PlainRules(props: { readonly text: string; readonly size: number; readonly tips: Tipped; readonly names?: NamesOnFace | undefined }) {
  const labels = useSnap().shell.settings.labels ? (props.names ?? "under") : null;
  const part = (p: TextPart, i: number | string): ReactNode =>
    p.t === "text" ? p.text : p.t === "keyword" ? <KeywordPart key={i} text={p.text} keyword={p.keyword} tips={props.tips} /> : <TextGlyph key={i} name={p.name} size={props.size} labels={labels} />;
  // A glyph and the text touching it are one run a line does not break inside (ask T7-glyph-break).
  const out: ReactNode[] = glyphGroups(textParts(props.text, useWordSource())).map((p, i) =>
    p.t === "group" ? (
      <span key={i} data-glyph-group="" style={{ whiteSpace: "nowrap" }}>
        {p.parts.map((q, j) => part(q, `${i}.${j}`))}
      </span>
    ) : (
      part(p, i)
    ),
  );
  return <>{out}</>;
}

/** What marks the words of a card: the game's terms where it gives them (ui/Words.tsx), else its keywords. */
function useWordSource(): WordSource {
  const { words } = useStore().game;
  return useTerms() ?? words.keywords;
}

/**
 * The words with those `was` did not have marked, a term by its whole name. A number and the word after it stay on one
 * line, as they do unmarked (keywords.ts `wordParts`), and so does a run of glyphs marked in part.
 */
function NewRules(props: { readonly text: string; readonly was: string; readonly size: number; readonly tips: Tipped; readonly names?: NamesOnFace | undefined }) {
  const { was, ...rest } = props;
  const source = useWordSource();
  const runs = newIn(was, rest.text, (text) => wordsMarked(text, source));
  const piece = (p: NowRun[number], i: number) => {
    const words = <PlainRules key={i} {...rest} text={p.text} />;
    return p.fresh ? <mark key={i} className="card-new">{words}</mark> : words;
  };
  return (
    <>
      {runs.map((run, i) => (
        <Fragment key={i}>
          {i > 0 && ((/\d$/.test(runs[i - 1]!.at(-1)!.text) && !run[0]!.text.startsWith("{")) || STOPS_ON.test(run.map((p) => p.text).join("")) ? "\u00a0" : " ")}
          {run.length === 1 ? run.map(piece) : <span style={{ whiteSpace: "nowrap" }}>{run.map(piece)}</span>}
        </Fragment>
      ))}
    </>
  );
}

/** A card face down. `data-back`: where a game's sheet lays its own picture of one. */
export function CardBack(props: { readonly w: number; readonly h: number }) {
  const d = Math.round(props.w / 5);
  return (
    <div data-back style={{ position: "relative", width: props.w, height: props.h, background: "var(--back)", color: "var(--on-back)", border: "var(--stroke) solid var(--card-frame)", borderRadius: "var(--radius-card)", display: "flex", alignItems: "center", justifyContent: "center" }} aria-hidden="true">
      <svg width={d} height={d * 1.4} viewBox="0 0 10 14">
        <path d="M5 0L10 7L5 14L0 7Z" style={{ fill: "currentColor" }} />
      </svg>
    </div>
  );
}

/**
 * The text's sizes, largest first: the largest that fits is drawn, so a short text fills its face (ask T7-card-text-fill,
 * the second game's slice, 2026-12-09: every face started at 13 px, 12 narrow, and only stepped down, so a face of a few
 * glyphs and numbers left a quarter to a third of a hand card blank while those numbers, which decide the turn, were
 * the smallest text on the fight screen). A long text steps down to 11 px (SPEC §5.6).
 */
export const TEXT_SIZES = [16, 15, 14, 13, 12, 11] as const;
/**
 * The text's sizes on a phone, where a design px is a CSS px: never under `PHONE.rules` (12), the picture window giving
 * its height sooner (the YARD kit, DESIGN 1.1: rules text 12 or more).
 */
export const PHONE_TEXT_SIZES: readonly number[] = TEXT_SIZES.filter((n) => n >= PHONE.rules);
/**
 * The sizes under the least, for words that fit at no size with the whole window gone: small words can be read, cut ones
 * cannot. Not on a phone, whose words keep to `PHONE.rules`. Regression (the Beast's fresh player, 2026-12-22): at 1280 by
 * 800 Thumbnail Face+, Mosh Pit+ and Cage Match+ lost their last line in the hand, its Loud number with it.
 */
export const TEXT_LAST = [10, 9] as const;
/**
 * Past 11 px, the picture window gives the text its height, down to this share of its own, and last all of it: the words
 * are never cut while the window holds room (ask T7-names-fit-room, the second game's slice, 2026-12-11: with Names on,
 * False Dawn's five marks did not fit an eight-card hand at 1024 by 768 and 1280 by 720 with the window cut to a strip).
 * Regression (the Beast's cards builder, 2026-12-22): at 1280 by 800 a hand card whose words left it 24 px, 4 under half
 * its window, stood with no picture, 20 of the game's 252 faces; hence the step just under a half.
 */
export const ART_STEPS = [1, 0.75, 0.5, 0.43, 0.25, 0] as const;
/** The text's line box, with the picture window whole and once it gives the text its height. */
const LINE = { whole: 1.22, cut: 1.15 } as const;

/** How a face is drawn: the step of its title, of its text (past the last of its sizes, of `TEXT_LAST`) and of its window; `tall`, how many steps of `TALL_STEPS` a whole window is drawn taller. */
type Fit = { /** Its words' size where the player has the text larger than normal and they have the room (larger.ts). */ readonly larger?: number | undefined; readonly name: number; readonly text: number; readonly art: number; readonly tall: number; readonly names: NamesOnFace; readonly cut?: boolean; /** All its words are on it: its picture has no room for the mark that says the rest of them (`CardSlots.over`). */ readonly whole?: true; /** How a face of words is drawn, once fitted. */ readonly words?: WordedFit; /** How many lines a spine's name stands on, once drawn. */ readonly lines?: number; /** How tall its picture stands beside its cost, where its words leave its window no room and its name has a row of its own (`besideCost`). */ readonly beside?: number | undefined };

/**
 * The widest face for its height whose picture window is half the window's width: a hand card is 5 by 7, a one-block
 * laid card about that. A face wider than 3 by 4 is a card laid over two or three blocks.
 */
export const FACE_ASPECT = 3 / 4;

/**
 * The picture window's height at `ART_STEPS[step]`: half its width `artW`, and never taller than a 3 by 4 face of this
 * height `h` gives it. So a face two or three blocks wide keeps about a one-block face's window (a few px taller at
 * most), and its words get the room its width gives: a box about as tall as a one-block face's and two or three times
 * as wide, where they are drawn at least as large. Regression (ask T7-wide-card-words, the second game's slice,
 * 2026-12-10): the window was half the face's width, so a two-block face's was twice as tall and its words got a thin
 * strip, the laid Mattock's numbers at 10.84 px beside 13.9 to 15.9 px on the one-block cards of its course; on the
 * bench, a laid Heavy's words were 11 px beside a laid Guard's 16.
 * `least`: a window lower than this is none at all, its height the words'. Regression (the Beast's fresh player,
 * 2026-12-22): under a long text a face with a glyph for a picture kept a dark strip too low to draw it in.
 */
export function windowHeight(artW: number, h: number, pad: number, step: number, least = 0): number {
  const tall = Math.round((windowAcross(artW, h, pad) / 2) * ART_STEPS[step]!);
  return tall < least ? 0 : tall;
}

/**
 * The step of `ART_STEPS` a face says it is drawn at (`data-fit-art`): the last, no picture, where its window is `high` 0
 * because it would have been too low to show one (`least`). Regression (a game's hand of ten in the dark, 2026-12-25): it said
 * 0.43 of a picture that was not there, and the game moved the words up over the name by that much.
 */
export const stepSaid = (step: number, high: number): number => (high === 0 ? ART_STEPS.length - 1 : step);

/** The width a picture window's height is read from: its own, and no more than a 3 by 4 face's of this height. */
const windowAcross = (artW: number, h: number, pad: number): number => Math.min(artW, h * FACE_ASPECT - 2 * pad);

/** The blank a taller window leaves the words, over and under them together, in px. */
export const WORDS_AIR = 8;
/**
 * How far a face's words stand clear of the foot its game draws under them (`CardSlots.band`), in px. The gap under the
 * picture gives it: their box moves up and keeps its height, so no face's words are drawn smaller for it. Regression (a
 * game's players, 2026-12-23): in a hand of ten the dotted line under a keyword of the last line stood on the foot.
 */
export const OVER_FOOT = 3;

/** The height of a whole picture window drawn `tall` steps taller (`TALL_STEPS`). */
export const tallWindow = (artW: number, h: number, pad: number, tall: number): number => Math.round(windowAcross(artW, h, pad) * TALL_STEPS[tall]!);

/**
 * How many steps taller a face's whole picture window is drawn, where its words leave `free` px of their box blank: the
 * most that leaves them `WORDS_AIR`. The words are fitted first, with the window whole, and never give anything for it.
 */
export function tallStep(artW: number, h: number, pad: number, free: number): number {
  const more = free - WORDS_AIR + tallWindow(artW, h, pad, 0);
  return TALL_STEPS.reduce((most, _, i) => (tallWindow(artW, h, pad, i) <= more ? i : most), 0);
}

/**
 * Whether the words stand inside their box: no taller and no wider. Regression (ask T7-names-width, the second game's
 * slice, 2026-12-11): read by height alone, a glyph and the words touching it, which no line breaks inside, ran 4 to 12 px
 * past the face's edge and passed; with a pixel's slack a laid card's last line stood 2 px past its face at 1920 by 1080.
 * And by its line boxes, as the checks read them (`wordsPast`).
 */
export const wordsFit = (text: HTMLElement): boolean => text.scrollHeight <= text.clientHeight && text.scrollWidth <= text.clientWidth && wordsPast(text) <= WORDS_PAST_FIT;

/**
 * The most the words' line boxes may stand past their box for the face to fit, in CSS px, its title's as its text's
 * (`nameFits`). The checks read the same rects in window px: the input loop's names spec fails a face over 0.5,
 * `screen.clipping` its text at 1 or over and its title past 1 (gfx/facts.ts `sidesPast`), and the grid's largest window
 * draws a CSS px as 1.6 (2560 by 1440), so 0.3 here is under each at every size of the grid.
 */
export const WORDS_PAST_FIT = 0.3;

/**
 * Whether a card's title fits its box as the facts walker reads it (gfx/facts.ts, a card's `title.cut`): no wider and no
 * taller than the whole numbers allow with a pixel's slack, and its words' line boxes no further past its left or right
 * than `WORDS_PAST_FIT`. Regression (ask beast T7-name-slack, its T7 round 10): the fit read the whole numbers alone, so
 * the shop's upgraded Surprise! on a 96 px face stopped at 15 px with `scrollWidth` 74 against `clientWidth` 73 while its
 * words ran 1.44 px past its box, and `screen.clipping` called the name cut at 1440, 1920 and 2560 wide.
 */
export const nameFits = (name: HTMLElement): boolean => name.scrollWidth <= name.clientWidth + 1 && name.scrollHeight <= name.clientHeight + 1 && wordsPast(name, "across") <= WORDS_PAST_FIT;

/**
 * How far the words' line boxes stand past their box, in CSS px: the measure the checks make (gfx/facts.ts
 * `wordsPast`), divided by the scale the face is drawn at; `across`, past its left or right alone, as the
 * walker reads a title (gfx/facts.ts `sidesPast`). Regression (asks G2-fit-subpixel and G2-fit-input, the second game's
 * G2, 2026-12-12): the fit read the whole numbers `scrollHeight` and `clientHeight` alone, so words 0.83 CSS px past
 * their box passed it, and the check, which reads window px, passed the same face at 1920 by 1080 (0.99) and failed it
 * at 2560 by 1440 (1.33). 0 where the page lays nothing out.
 */
export function wordsPast(text: HTMLElement, sides: "all" | "across" = "all"): number {
  const range = text.ownerDocument.createRange();
  if (typeof range.getClientRects !== "function") return 0;
  range.selectNodeContents(text);
  const b = text.getBoundingClientRect();
  const scale = text.offsetHeight > 0 && b.height > 0 ? b.height / text.offsetHeight : 1;
  let past = 0;
  for (const x of range.getClientRects()) if (x.width > 0.5 && x.height > 0.5) past = Math.max(past, x.right - b.right, b.left - x.left, ...(sides === "all" ? [x.bottom - b.bottom, b.top - x.top] : []));
  return past / scale;
}

/**
 * What a face that puts its words first keeps blank over and under them together, in px; and how much of it is enough where its
 * picture would go for the rest. Regression (players on a phone, 2026-12-28): four cards of a first hand of five were white, their
 * pictures given up for some 5 px of blank under two lines of words, and beside the fifth they looked as if they had not loaded.
 */
const FOOT_AIR = 12, PICTURE_AIR = 4;
/** The lowest strip of a picture that such a face still shows, in px: in a lower one nothing can be told. */
export const PICTURE_LEAST = 26;
/** The least the words of a face whose game keeps them larger (`textLeast`) go down to for the picture's sake, in px. */
const PICTURE_WORDS = 12;

/**
 * How a face's words and its picture share its room: the first of these that holds the words.
 *   1. the window whole, the words at the largest of `sizes` they fit at, down to the smallest, or to `least`
 *      (CardProps.textLeast) where a game keeps them that large;
 *   2. the words at that size, and the window lower by a step at a time, down to half, while it still shows a picture
 *      (`GLYPH_WINDOW`), and where the game asks for its words first (CardProps.wordsFirst), on down to none;
 *   3. under a `least`, the words smaller by a size at a time down to `PICTURE_WORDS`, each with such a window;
 *   4. the same sizes again, with a window under half that still shows a picture;
 *   5. the picture goes: the words at that size, with a strip of the window or none, and where the game asks for its words
 *      first, a size at a time down to `PICTURE_WORDS` so;
 *   6. under a `least`, the words at the smallest of `sizes`, as if it had not been asked;
 *   7. the words at each of `under`, with as much of the window as they leave.
 * Where nothing holds them (`fits` false) they are drawn at the smallest, with the most window that leaves them their
 * height. Regressions, all 2026-12-22: words too wide for the face at any size (delve's Landslide+, then its Lamp Niche)
 * lost their picture, whose height bought them no width; the Beast's Surprise!+, the first card its players raise, stood
 * in the hand with no picture for the sake of 14 px words, where at 13 it keeps three quarters of it.
 *
 * Measured on the drawn elements by trying each on them and put back, so a face takes one more render however many it
 * tries. The answer is the same from whichever step the face is drawn at now. `free`: how much of their box the words
 * leave blank at that fit, in px, for the window to grow into (`tallStep`).
 *
 * `air`: what is to be left blank over and under them together. The picture gives way to it, the words' size does not; it goes
 * altogether only where they would have less than `PICTURE_AIR` beside it.
 * Regression (a newcomer with ten cards in hand, 2026-12-24): the last line of six stood on the card's edge, and was read as cut off.
 * A card with no words asks for none. Regression (a game's wiki, photographed 2026-12-25): one whose game gives its words'
 * box to the picture stood there with no picture at all.
 *
 * `grow`: how many times the normal size the player has the text; `larger`: the size they then stand at, where it is another
 * (larger.ts). `reads`: the size they are read at on a card raised for that, which grows with it whatever the picture gives.
 */
export function fitText(text: HTMLElement, pic: HTMLElement, windowAt: (step: number) => number, sizes: readonly number[] = TEXT_SIZES, least = 0, under: readonly number[] = [], wordsFirst = false, air = 0, grow = 1, reads = 0): Pick<Fit, "text" | "art" | "larger"> & { readonly fits: boolean; readonly free: number } {
  const was = { size: text.style.fontSize, line: text.style.lineHeight, h: pic.style.height, gap: pic.style.marginBottom };
  const all = [...sizes, ...under];
  const last = sizes.length - 1;
  const kept = least === 0 ? last : Math.max(0, sizes.filter((n) => n >= least).length - 1);
  const steps = ART_STEPS.map((_, art) => art);
  const pictured = steps.filter((art) => art === 0 || windowAt(art) >= GLYPH_WINDOW);
  const half = pictured.filter((art) => ART_STEPS[art]! >= 0.5);
  const smaller = sizes.flatMap((n, i) => (i > kept && n >= PICTURE_WORDS ? [i] : []));
  const tries: readonly (readonly [size: number, art: number])[] = [
    ...sizes.slice(0, kept + 1).map((_, i) => [i, 0] as const),
    ...half.slice(1).map((art) => [kept, art] as const),
    ...(wordsFirst ? steps.slice(half.length).map((art) => [kept, art] as const) : []),
    ...smaller.flatMap((i) => half.map((art) => [i, art] as const)),
    ...[kept, ...smaller].flatMap((i) => pictured.slice(half.length).map((art) => [i, art] as const)),
    ...(wordsFirst ? [kept, ...smaller] : [kept]).flatMap((i) => steps.slice(pictured.length).map((art) => [i, art] as const)),
    ...(kept < last ? steps.map((art) => [last, art] as const) : []),
    ...under.flatMap((_, i) => steps.map((art) => [sizes.length + i, art] as const)),
  ];
  const draw = (size: number, art: number): void => drawAt(all[size]!, art);
  const drawAt = (px: number, art: number): void => {
    // Each step is measured as the face draws it: the window's height and the gap under it (`windowGap`). Regression
    // (ask G2-fit-rest, the second game's G2 round 2, 2026-12-12): the gap was left as drawn now, so a face drawn at
    // one step measured its neighbour 6 px wrong, went between the last two steps for ever, and the page went blank
    // (React error 185) at 11 window sizes with Names on.
    const height = windowAt(art);
    pic.style.height = `${height}px`;
    pic.style.marginBottom = `${windowGap(height)}px`;
    text.style.lineHeight = String(art > 0 ? LINE.cut : LINE.whole);
    text.style.fontSize = `${px}px`;
  };
  const free = (): number => text.clientHeight - wordsTall(text);
  type Whole = { readonly text: number; readonly art: number; readonly fits: true; readonly free: number };
  const larger = (at: Whole): Whole & { readonly larger?: number } => {
    if (grow <= 1) return at;
    const px = all[at.text]!, now = largerWords({ px, art: at.art, free: at.free }, (n, art) => (drawAt(n, art), wordsFit(text) ? free() : null), windowAt, steps, GLYPH_WINDOW, grow, air, Math.floor(reads * grow));
    return now.px === px ? at : { ...at, art: now.art, free: now.free, larger: now.px };
  };
  try {
    let close: Whole | null = null;
    for (const [size, art] of tries) {
      if (close !== null && (close.text !== size || (close.free >= PICTURE_AIR && windowAt(art) === 0 && windowAt(close.art) > 0))) return larger(close);
      draw(size, art);
      if (!wordsFit(text)) continue;
      const here: Whole = { text: size, art, fits: true, free: free() };
      if (here.free >= air || wordsTall(text) === 0) return larger(here);
      if (size >= kept) close = here;
    }
    if (close !== null) return larger(close);
    const size = all.length - 1;
    for (const art of steps) {
      draw(size, art);
      if (text.scrollHeight <= text.clientHeight) return { text: size, art, fits: false, free: free() };
    }
    return { text: size, art: ART_STEPS.length - 1, fits: false, free: 0 };
  } finally {
    text.style.fontSize = was.size;
    text.style.lineHeight = was.line;
    pic.style.height = was.h;
    pic.style.marginBottom = was.gap;
  }
}

/**
 * How tall a picture stands beside a cost `disc` px high that has its row for itself, the name under it on its own: `across` px are
 * free there, and the words leave `free` px of their box blank. 0, none, where not the whole of it stands as high as the cost.
 */
export function besideCost(across: number, disc: number, free: number): number {
  const tall = Math.min(Math.round(across / 2), disc + Math.max(0, Math.floor(free) - WORDS_AIR));
  return tall < disc ? 0 : tall;
}

/** How tall a title stands at a step in a box `across` px wide, measured on a copy of it that nobody sees; null where it does not stand whole. */
function nameTallAt(name: HTMLElement, step: NameStep, across: number): number | null {
  const copy = name.cloneNode(true) as HTMLElement;
  for (const [what, is] of Object.entries({ letterSpacing: "", ...nameBox(step), fontSize: step.px, width: across, position: "absolute", visibility: "hidden" })) copy.style[what as "width"] = typeof is === "number" && what !== "lineHeight" ? `${is}px` : String(is);
  name.parentElement!.append(copy);
  try {
    return nameFits(copy) ? copy.offsetHeight : null;
  } finally {
    copy.remove();
  }
}

/**
 * The step a title on more than one line beside its cost goes on to for the sake of its face's picture, on a phone: the largest
 * it stands whole at, on one line there and a window under it, else on a row of its own, on one line or on more, and the picture
 * beside the cost (`besideCost`); null where none leaves it room. `free`: what the words leave blank with no window; `bar`: how tall the title's
 * bar is now; `least`: the lowest window that holds a picture. Regression (players on a phone, 2026-12-28): "a hand of five is
 * often five white cards", for names on two lines of 14 px that stand on one at 12.
 */
function nameForPicture(name: HTMLElement, steps: readonly NameStep[], at: number, room: { readonly free: number; readonly bar: number; readonly disc: number; readonly least: number; readonly beside: number }): number | null {
  const own = name.parentElement!.parentElement!.clientWidth - 4, rank = (s: NameStep): number => (s.own !== true ? 0 : s.wrap ? 2 : 1);
  const tries = [...steps.entries()].filter(([i, s]) => s.syllables !== true && (s.own === true || (i > at && !s.wrap))).sort(([, a], [, b]) => rank(a) - rank(b) || b.px - a.px);
  for (const [i, step] of tries) {
    const tall = nameTallAt(name, step, step.own === true ? own : name.clientWidth);
    if (tall === null) continue;
    const free = room.free + room.bar - (step.own === true ? room.disc + 2 + tall : Math.max(room.disc, tall));
    if (step.own === true ? free >= 0 && besideCost(room.beside, room.disc, free) > 0 : free >= room.least + windowGap(room.least) + PICTURE_AIR) return i;
  }
  return null;
}

/** How tall a face's words stand in their box: the one block that holds them (`scrollHeight` is never less than the box's own height). */
const wordsTall = (text: HTMLElement): number => (text.firstElementChild as HTMLElement | null | undefined)?.offsetHeight ?? text.scrollHeight;

/** The gap under the picture window, in px: none under a window cut to nothing. The face draws it and the fit measures with it. */
export const windowGap = (height: number): number => (height === 0 ? 0 : 6);

/** The smallest a face's own glyph is drawn in its picture window. */
const GLYPH_LEAST = 16;
/** The lowest window that holds one, with its air: a face with a glyph for a picture has this much window or none. */
export const GLYPH_WINDOW = GLYPH_LEAST + 6;

/** A face narrower than this (px of the page's design) is narrow: its title's steps start smaller (name.ts `nameSteps`), its padding and marks too. */
export const NARROW_UNDER = 136;

/**
 * What keeps an upgraded card's words clear of the line drawn inside its frame. Regression (a player's run,
 * 2026-12-22): the words touched the line at both sides, and on the longest crossed it.
 */
const PLUS_CLEAR = "0 3px 2px";

/**
 * How far under its last line a face of words is still drawn, down to its frame: a letter's foot stands a little out of its
 * line, and the last line's was cut there (2026-12-23).
 */
const WORDS_FOOT = 2;

/**
 * A face that says what it does in words (`CardFace.first`). `sizes`: what its words are tried at, the largest a face has the
 * height for first (`perPx`), `least` of its card the last; `first`: the size of the first thing it does, whose number is larger
 * still (style.ts `.card-first`), against its words' (`over`) and at the most, and the steps it gives way by where a long one is
 * wider than the face. `share`: how much of its height the picture has at the most, `tall`: and of its width. `picture`: a
 * window lower than this, or than `low` of a small face's height, is none at all, and its height the words' (as asked, 2026-12-23).
 * `phone`: what they are read at there, on a face as tall as it is.
 */
export const WORDED = { sizes: [24, 23, 22, 21, 20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9], perPx: 8.3, first: { over: 1.2, most: 24, steps: [1, 0.88, 0.76, 0.64] }, share: 0.47, tall: TALL_STEPS.at(-1)!, picture: 36, low: 0.2, gap: 4, line: 1.1, phone: { most: 16, perPx: 13 } } as const;

/** Words as set at a size: how large the first thing is, whether the line breaks after it, and how tall they stand. */
type Worded = { readonly px: number; readonly first: number; readonly broken: boolean; readonly tall: number };
/** How a face of words is drawn: its words as set, and its window's height. */
type WordedFit = Omit<Worded, "tall"> & { readonly high: number; /** How many of its sentences are drawn: all, but on a small face (`CardProps.short`). */ readonly lines: number };

/**
 * Whether the words that go on from the first thing stand on its line whole. Regression (measured, 2026-12-24): an explained word
 * among them gives them a box for each part, and "Hit 12 or dig 4." broke in two where it took 120 px of 328.
 */
export function goesOn(text: HTMLElement): boolean {
  const on = text.querySelector("[data-card-on]"), first = text.querySelector(".card-first");
  if (on === null || first === null) return true;
  const boxes = [...on.getClientRects()], from = first.getClientRects()[0];
  return boxes[0] === undefined || from === undefined || (linesOf(boxes) === 1 && boxes[0].left > from.left + 1);
}

/**
 * How tall its words stand, in whole px of the page's design, more of one than may stand past a face (`WORDS_PAST_FIT`) counted
 * as one. Regression (a hand of eleven at 1728 by 934, 2026-12-23): `offsetHeight` rounds, so words 95.5 px tall were given
 * 95, and the last line lost its foot.
 */
export function standsTall(text: HTMLElement): number {
  const words = text.firstElementChild as HTMLElement, across = text.offsetWidth;
  const scale = across === 0 ? 0 : text.getBoundingClientRect().width / across;
  return scale === 0 ? words.offsetHeight : Math.ceil(words.getBoundingClientRect().height / scale - WORDS_PAST_FIT);
}

/**
 * How many lines the boxes of some words stand on: one is on a line of its own where its middle is under the foot of those
 * before it, so a larger number or a raised sign is none. Regression (2026-12-24): a browser gives words with an explained
 * one in front a box for each part of them, and "Guard hits" and "Level up", counted as two lines, went down to 15 px for 24.
 */
export function linesOf(boxes: Iterable<Pick<DOMRect, "top" | "bottom">>): number {
  let lines = 0, foot = -Infinity;
  for (const b of boxes) {
    if ((b.top + b.bottom) / 2 >= foot) lines++;
    foot = Math.max(foot, b.bottom);
  }
  return lines;
}

/** The words of `text` set at `px`, the first thing `given` times as large where its game says so (`FaceReads.first`): on from the first thing where the sentence stands on its line whole, else under it; null where they are wider than the face. */
export function wordsAt(text: HTMLElement, px: number, given: number | null): Worded | null {
  const words = text.firstElementChild as HTMLElement, { steps } = WORDED.first, over = given ?? WORDED.first.over, most = given === null ? WORDED.first.most : Infinity;
  text.style.fontSize = `${px}px`;
  for (const step of steps) {
    const first = Math.round(Math.min(most, px * over) * step * 10) / 10;
    text.style.setProperty("--first", `${first}px`);
    for (const broken of [false, true]) {
      text.toggleAttribute("data-broken", broken);
      if (!broken && !goesOn(text)) continue;
      // The first thing is read in one look, so it stands on one line, or on those a game has set it on.
      const said = words.querySelector(".card-first"), lines = (said === null ? 1 : linesOf(said.getClientRects())) - (said?.textContent?.match(/\n/g)?.length ?? 0);
      if ((lines > 1 && step !== steps.at(-1)) || text.scrollWidth > text.clientWidth || wordsPast(text, "across") > WORDS_PAST_FIT) break;
      return { px, first, broken, tall: standsTall(text) };
    }
  }
  return null;
}

/** The tallest picture a face of words has. */
export const pictureMost = (w: number, h: number): number => Math.round(Math.min(h * WORDED.share, (w - 2 * padOf(w)) * WORDED.tall));

type SetAt = (px: number, lines: number) => Worded | null;
/** A face's words as they can be set: how many sentences there are, whether they open on a first thing, and the first `lines` of them at a size, null where they are wider than the face; `bare`: the same on a face with no picture, where they have another width there. The page measures them; a test may reckon them. */
export type Settable = { readonly lines: number; readonly opens: boolean; readonly at: SetAt; readonly bare?: SetAt };

/** How far a face's words stand clear at its left, with a picture over them or `bare` of one. */
const leftOf = (clear: CardProps["wordsClear"], bare: boolean): number => (bare ? clear?.[3] : undefined) ?? clear?.[0] ?? 0;

/** How a face `h` tall shares its `room` under its name: its words' size and its picture's height. `one`: they are read at `least` and at no size over it. */
export function shareFace(words: Settable, h: number, room: number, most: number, least: number, short: CardProps["short"], one = false): WordedFit {
  // Which of its sentences are tried, all first: on a small face fewer, but the first thing always, and in a list the first sentence of a card with none.
  const tries = short === undefined ? [words.lines] : short === "first" ? [words.lines, 0] : Array.from({ length: words.lines + 1 }, (_, i) => words.lines - i).filter((n) => n > 0 || words.opens);
  const top = one ? least : Math.max(least, Math.round(h / WORDED.perPx)), sizes = [...new Set([...WORDED.sizes, least])].filter((n) => n <= top).sort((x, y) => y - x), lowest = Math.min(WORDED.picture, Math.round(h * WORDED.low));
  const bare = words.bare ?? words.at, read = sizes.filter((n) => n >= least), within = (tall: number, of: readonly number[], lines: number, set: SetAt): Worded | null => {
    for (const px of of) {
      const at = set(px, lines);
      if (at !== null && at.tall <= tall) return at;
    }
    return null;
  };
  const free = room - WORDED.gap;
  for (const lines of tries) {
    const none = lines === 0 && !words.opens;
    const need = none ? 0 : (words.at(read.at(-1) ?? least, lines)?.tall ?? Infinity);
    if (free - need < lowest) continue;
    const tall = none ? 0 : Math.min(Math.max(need, free - most), free - lowest), at = within(tall, read, lines, words.at);
    if (at !== null) return { px: at.px, first: at.first, broken: at.broken, high: free - tall, lines };
  }
  for (const lines of tries) {
    const at = within(room, read, lines, bare);
    if (at !== null) return { px: at.px, first: at.first, broken: at.broken, high: 0, lines };
  }
  const fewest = tries.at(-1)!, at = within(room, sizes, fewest, bare) ?? bare(sizes.at(-1)!, fewest);
  return { px: at?.px ?? sizes.at(-1)!, first: at?.first ?? sizes.at(-1)!, broken: at?.broken ?? true, high: 0, lines: fewest };
}

/** A share worked out by the page's own measure of the words in `text`, each made `once`; they are left as they stood. `clear`: `CardProps.wordsClear`. */
function measured(text: HTMLElement, once: Once, first: number | null, clear: CardProps["wordsClear"], share: (words: Settable) => WordedFit): WordedFit {
  const parts = [...text.querySelectorAll<HTMLElement>("[data-card-line]")], hid = parts.map((p) => p.hidden), left = leftOf(clear, false), bare = leftOf(clear, true);
  const was = { px: text.style.fontSize, first: text.style.getPropertyValue("--first"), broken: text.hasAttribute("data-broken"), left: text.style.marginLeft };
  const from = (by: number): SetAt => (px, lines) =>
    once(`${px}|${lines}${by === left ? "" : "|bare"}`, () => {
      parts.forEach((p, i) => (p.hidden = i >= lines));
      text.style.marginLeft = `${by}px`;
      return wordsAt(text, px, first);
    });
  try {
    return share({ lines: parts.length, opens: text.querySelector(".card-first") !== null, at: from(left), bare: from(bare) });
  } finally {
    text.style.marginLeft = was.left;
    parts.forEach((p, i) => (p.hidden = hid[i]!));
    text.style.fontSize = was.px;
    text.style.setProperty("--first", was.first);
    text.toggleAttribute("data-broken", was.broken);
  }
}

/** The first thing a card does, its number the largest thing said on it; new since `was`, the number is marked as a new word is. */
export function FirstSaid(props: { readonly words: string; readonly was: string | undefined; /** As `RulesProps.now`. */ readonly now?: boolean | undefined; readonly stopped: boolean; readonly tips: Tipped; readonly size: number }) {
  const had = props.was?.match(/\d+/)?.[0];
  return (
    <span className="card-first" data-card-first="" data-stopped={props.stopped ? "" : undefined}>
      {props.words.split(/([+×]?\d+)/).map((part, i) =>
        i % 2 === 0 ? (
          part === "" ? null : <PlainRules key={i} text={part} size={props.size} tips={props.tips} />
        ) : (
          <span key={i} data-n="">{props.was === undefined || part.endsWith(had ?? "?") ? part : props.now ? <span className="card-now" data-by={Number(part.match(/\d+/)![0]) < Number(had ?? 0) ? "less" : "more"}>{part}</span> : <mark className="card-new">{part}</mark>}</span>
        ),
      )}
    </span>
  );
}

/** A face's sentences under or after the first thing, the first `lines` of them drawn: one that goes on from it is told apart (`goesOn`), since it breaks there where it is too long. */
export function RestSaid(props: { readonly first: string; readonly rest: string; readonly lines: number; readonly was: string | undefined; readonly now?: boolean | undefined; readonly size: number; readonly tips: Tipped; readonly names: NamesOnFace }) {
  const { first, rest, lines, ...how } = props;
  if (rest === "") return null;
  return rest.split("\n").map((line, i) => (
    <span key={i} data-card-line="" hidden={i >= lines}>
      {i === 0 && first !== "" && /^[a-z]/.test(line) ? (
        <>
          <span data-card-break=""> </span>
          <span data-card-on=""><RulesText {...how} text={line} /></span>
        </>
      ) : (
        <>
          {(i > 0 || first !== "") && "\n"}
          <RulesText {...how} text={line} />
        </>
      )}
    </span>
  ));
}

/** The line round the picture's window, inside its height (style.ts `.card-window`, `--stroke-hair`). */
const WINDOW_LINE = 1.5;

/** What a face keeps round its parts. */
export const padOf = (w: number): number => (w < NARROW_UNDER ? 5 : 7);

/** How tall the picture's window of a face `w` by `h` is, uncut: what a game that lays marks of its own under it reckons with (`CardProps.windowMost`). */
export const windowWhole = (w: number, h: number): number => windowHeight(w - 2 * padOf(w), h, padOf(w), 0);

/** A card's sentence as a popout says it: each glyph by its name. */
export const saidText = (text: string, glyphs: Readonly<Record<string, { readonly title: string }>>): string => text.replace(/\{glyph:([^}]+)\}/g, (_, g: string) => glyphs[g]?.title ?? g);

/** The rarity a face's hold says, under its sentence: the corner's own words (rarity.tsx). */
function RaritySaid(props: { readonly m: Marked }) {
  const w = RARITY_WORDS[props.m];
  return (
    <div data-rarity-said={props.m} style={{ fontSize: "var(--fs-sm)", lineHeight: "var(--lh-body)" }}>
      {w.title}. {w.line}
    </div>
  );
}

/**
 * The card as a thing (the kit's GRAMMAR.md): its explanation is its name and its words and, held, its upgrades (rule 7;
 * ui/Tip.tsx `CardSection`), and its page is its card page (wiki/pages.ts `cardPage`). Resting the mouse on it shows
 * that, a right click holds it, and a finger's hold (a tap, for a card that does nothing else) opens it held. A card
 * inside an anchor with words of its own (a game's hand card in its play control, an offered card in its take control)
 * leaves all of that to the anchor, whose held explanation draws the card's part: one explanation a card. A card drawn
 * inside an explanation (an upgrade's face) is no thing there: its words go on in, and nothing else answers.
 * `rarity`: on a phone, the shell's rarity corner takes no press (rarity.tsx), so the card's own explanation says it.
 * Regression (shell-mend verify, round 1): on a phone a card's rarity could be read nowhere: its corner had lost its
 * words, and no hold said it.
 */
function useCardThing(f: CardFace, props: CardProps, rarity: Marked | null) {
  const store = useStore();
  const inside = useContext(ExplainContext) !== null;
  const id = useRef(0);
  if (id.current === 0) id.current = tipStore.id();
  // A press that opened the words is no tap: its click goes nowhere (as Tip.tsx `useTip`'s).
  const took = useRef(false);
  const by = useRef("");
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => () => tipStore.gone(id.current), []);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el === null) return;
    // Its face, for the explanation of the anchor round it and for its page (ui/card/faces.ts).
    setCardFace(el, inside ? null : f);
    const pick = props.pick ?? (!inside && props.zone !== "hand" && props.onPointerDown === undefined && (props.onClick !== undefined || el.parentElement?.closest(ACTING) != null));
    if (pick === el.hasAttribute("data-pick")) return;
    if (pick) el.setAttribute("data-pick", "");
    else el.removeAttribute("data-pick");
  });
  const words = (): TipWords => ({ title: titleOf(f), line: saidText(wordsOf(f), store.game.glyphs), ...(rarity === null ? {} : { extra: { key: `rarity:${rarity}`, node: <RaritySaid m={rarity} /> } }) });
  if (inside || props.faceDown === true) return { ref, on: null };
  const outer = (el: Element): boolean => el.parentElement?.closest("[data-tip]") != null;
  const acts = (el: Element): boolean => props.zone !== undefined || props.onPointerDown !== undefined || props.onClick !== undefined || el.parentElement?.closest(ACTING) != null;
  const hover = (el: HTMLDivElement): Hover => ({ id: id.current, el, words, anchor: () => el, reduced: false });
  const pressOf = (el: HTMLDivElement): Press => ({ id: id.current, el, from: el, words, acts: acts(el), took: () => void (took.current = true), untook: () => void (took.current = false) });
  const at = (e: PointerEvent<HTMLDivElement>) => ({ pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY });
  return {
    ref,
    on: {
      onPointerEnter: (e: PointerEvent<HTMLDivElement>) => {
        const el = e.currentTarget;
        if (e.pointerType !== "mouse") return !outer(el) && el.closest(EXPLANATION) === null ? tipStore.fingerOver(pressOf(el), e.pointerId) : undefined;
        if (props.read !== true && !outer(el)) tipStore.hover(hover(el));
      },
      onPointerLeave: (e: PointerEvent<HTMLDivElement>) => {
        if (e.pointerType === "mouse") tipStore.unhover(id.current);
      },
      onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
        if (e.pointerType !== "mouse") return tipStore.touchMove(at(e));
        // The innermost thing under the mouse only: a word or a corner inside the card hears the move first.
        const el = e.currentTarget;
        if (props.read !== true && !outer(el) && (e.target as Element).closest("[data-tip], [data-card]") === el) tipStore.movedOn(hover(el));
      },
      onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
        const el = e.currentTarget;
        by.current = e.pointerType;
        if (e.pointerType !== "mouse" && !outer(el) && el.closest(EXPLANATION) === null) {
          took.current = false;
          tipStore.touchDown(pressOf(el), at(e), e.nativeEvent);
        }
        props.onPointerDown?.(e);
      },
      onPointerUp: (e: PointerEvent<HTMLDivElement>) => {
        if (e.pointerType !== "mouse") tipStore.touchUp(at(e));
      },
      onPointerCancel: (e: PointerEvent<HTMLDivElement>) => tipStore.touchCancel(at(e)),
      onClickCapture: (e: MouseEvent<HTMLDivElement>) => {
        const el = e.currentTarget;
        if (took.current) {
          took.current = false;
          e.stopPropagation();
          e.preventDefault();
          return;
        }
        // A mouse's click on a card that does nothing else (a face shown apart) opens its page (rule 6), where the build
        // holds one; on a part of it with words of its own, that part's.
        if (by.current !== "mouse" || acts(el) || outer(el) || (e.target as Element).closest("[data-tip], [data-card]") !== el) return;
        if (tipStore.wiki(cardPage(f))) {
          e.stopPropagation();
          e.preventDefault();
        }
      },
      onContextMenu: (e: MouseEvent<HTMLDivElement>) => {
        // Inside an anchor with words of its own, the anchor holds its explanation, the card's part in it.
        if (outer(e.currentTarget)) return;
        const el = e.currentTarget;
        holdOnRightClick(e, () => ({ id: id.current, words: words(), el, from: el, page: cardPage(f) }));
      },
    },
  };
}

/**
 * What the page has measured of its faces: how each was drawn in the end, and each measure on the way there, by all a face
 * is drawn from. Regression (measured 2026-12-23): a card that left the hand gave the others another width, and each was
 * tried at one size after another, the page laid out anew for each, twice over: 70 to 190 ms of the page standing still
 * at every card played, for cards and widths it had measured a turn before.
 */
const fits = new Kept<Fit>(1500), measures = new Kept<unknown>(3000);
/** Makes a measure of the face as it is drawn now, or finds the one made already. */
type Once = <T>(what: string, measure: () => T) => T;

/** A card: the shell's face, or the game's own (`CardSlots.whole`) in the same element. */
export function Card(props: CardProps) {
  const whole = useStore().skin.card?.whole;
  if (whole === undefined || props.faceDown === true) return <ShellCard {...props} />;
  const { face, w, h } = props;
  const narrow = props.spine === true || props.brief === true;
  return <OwnCard {...props} drawn={whole({ face, w, h, zone: props.zone ?? null, narrow, inSight: props.inSight ?? w, playable: props.playable !== false, selected: props.selected === true, tips: props.tips === true, says: props.says ?? null, readAt: props.readAt ?? 0, onCut: props.onCut })} />;
}

function OwnCard(props: CardProps & { readonly drawn: ReactNode }) {
  const phone = useForm() === "phone";
  const flying = useFlying(props.face.uid);
  const thing = useCardThing(props.face, props, phone ? marked(props.face.rarity) : null);
  return (
    <CardBox card={props} thing={thing} flying={flying}>
      {props.drawn}
    </CardBox>
  );
}

/** A card's element, whatever is drawn in it: what the page reads of the card, its explanation, its presses and its flight. */
function CardBox(props: { readonly card: CardProps; readonly thing: ReturnType<typeof useCardThing>; readonly flying: boolean; readonly names?: "after" | undefined; /** Its words or its name stand under the size its game reads them at (`FaceReads.one`). */ readonly smaller?: boolean; readonly children: ReactNode }) {
  const { face: f, w, h, ...card } = props.card;
  const { ref, on } = props.thing;
  return (
    <div
      className="card"
      data-card={f.title}
      data-card-uid={f.uid}
      data-card-zone={card.zone}
      data-read={card.read === true ? "" : undefined}
      data-card-kind={f.kind}
      data-names={props.names}
      data-rarity={f.rarity}
      data-upgraded={f.upgraded ? "true" : undefined}
      data-tier={f.tier}
      data-smaller={props.smaller === true ? "" : undefined}
      data-selected={card.selected === true ? "true" : undefined}
      data-flying={props.flying ? "" : undefined}
      ref={ref}
      data-thing={on === null || f.id === undefined ? undefined : `c:${f.id}`}
      onPointerDown={on === null ? card.onPointerDown : on.onPointerDown}
      onPointerEnter={on?.onPointerEnter}
      onPointerLeave={on?.onPointerLeave}
      onPointerMove={on?.onPointerMove}
      onPointerUp={on?.onPointerUp}
      onPointerCancel={on?.onPointerCancel}
      onClickCapture={on?.onClickCapture}
      onContextMenu={on?.onContextMenu}
      onClick={card.onClick}
      style={{ position: "relative", width: w, height: h, color: "var(--on-card)", ...(card.onPointerDown === undefined ? {} : DRAGGED), ...card.style, ...(props.flying ? { visibility: "hidden" } : {}) }}
    >
      {props.children}
      {card.zone !== undefined && card.faceDown !== true && <CardWorksWith face={f} zone={card.zone} />}
    </div>
  );
}

function ShellCard(props: CardProps) {
  const f = props.face;
  const store = useStore();
  const flying = useFlying(f.uid);
  const slots = store.skin.card;
  const { w, h } = props;
  const narrow = w < NARROW_UNDER;
  const pad = padOf(w), disc = narrow ? 22 : 26;
  const form = useForm();
  const phone = form === "phone";
  const at: SlotAt = { form, w };
  // No strip where the game has nothing to stand in it: the words and the picture have its height.
  const foot = slots?.band?.(f, false, at) ?? null;
  const band = foot === null ? 0 : narrow ? 26 : 30;
  // A picture alone grows into the room under the words (a glyph is drawn no larger), and on no face with no words of its
  // own: a game that blanks them draws its own marks there.
  const grows = f.art !== null && f.text.trim() !== "";
  // SPEC §5.6: text never clipped. The title starts at the spec's size and steps down until it fits, to 11 px and then
  // two lines; the text is drawn at the largest size that fits (`fitText`), to 11 px and then into the picture window's
  // height. The pluses of a raised title stand outside the part that can shrink, so an upgraded card never reads as
  // plain (regression, 2026-12-03, VERIFY-client defect 3: at 120 by 180 nine texts were cut mid-sentence). Before it
  // is measured (markup with no page), a face is drawn at 13 px, 12 narrow, 11 for a long text.
  // On a phone no step of the text is under 12 px nor of the title under 11 (`PHONE`).
  const under: readonly number[] = phone ? [] : TEXT_LAST;
  const sizeAt = (step: number): number => sizes[step] ?? under[step - sizes.length] ?? sizes[sizes.length - 1]!;
  const labels = useSnap().shell.settings.labels;
  // With Names on a face of signs writes their names too, and keeps the shell's sizes. On a phone it keeps those too, but
  // what the game's words leave to the mark over its picture they leave to it there as well.
  // How many times the normal size the player has the text; a game that says at what size its words are read is told it, and says that too.
  const factor = useTextFactor(), grown = props.larger === false ? 1 : factor;
  const sized = labels && f.first === undefined ? null : (slots?.reads?.(f, w, h, grown, at) ?? null);
  const asked = sized === null || props.reads === undefined ? sized : { ...sized, ...props.reads }, one = asked?.one === true;
  const read = phone && slots?.over === undefined && !one ? null : asked;
  const kept = phone && !one ? null : read;
  // The size its words are kept at is one of them, whatever it is.
  const all = phone ? PHONE_TEXT_SIZES : TEXT_SIZES;
  const sizes: readonly number[] = kept === null ? all : [...all.filter((n) => n > kept.words && !one), kept.words, ...all.filter((n) => n < kept.words)];
  const title = kept?.title ?? f.title;
  const textLeast = kept === null ? props.textLeast : Math.max(kept.words, props.textLeast ?? 0);
  const wordsFirst = props.wordsFirst === true || kept !== null;
  const windowLeast = f.art === null && f.glyph !== null ? GLYPH_WINDOW : wordsFirst && f.art !== null ? PICTURE_LEAST : 0;
  const startPx = Math.max(textLeast ?? 0, f.text.length > 90 ? 11 : narrow ? 12 : 13);
  const start: Fit = { name: 0, text: one ? 0 : Math.max(0, sizes.indexOf(phone ? Math.max(startPx, PHONE.rules) : startPx)), art: 0, tall: 0, names: "under" };
  const words = title.trim().includes(" "), pluses = plusesOf(f);
  const nameLeast = props.nameLeast ?? (phone ? PHONE.text : undefined);
  const grow = one ? 1 : grown;
  const asIs = one ? lineNameSteps(kept!.name) : nameLeast !== undefined ? withOwnLines(phoneNameSteps(narrow, words, nameLeast), nameLeast) : kept !== null ? keptNameSteps(narrow, words, kept.name, kept.whole) : nameSteps(narrow, words);
  const names = largerNames(asIs, props.spine === true ? 1 : grow, one ? kept!.row : undefined);
  const [fit, setFit] = useState<{ readonly key: string; readonly fit: Fit }>({ key: "", fit: start });
  /** The fits this face has been drawn with since it last changed, and how often one of them was asked for again (`settle`). */
  const tried = useRef<{ key: string; readonly fits: Set<string>; again: number }>({ key: "", fits: new Set(), again: 0 });
  /** Its words stand under `first`, with no signs among them, and its window has what they leave (`WORDED`). */
  const worded = f.first !== undefined, wordsLeast = textLeast ?? (phone ? Math.max(PHONE.rules, Math.min(WORDED.phone.most, Math.round(h / WORDED.phone.perPx))) : TEXT_SIZES.at(-1)!);
  const lastFoot = worded && band === 0 ? WORDS_FOOT : 0;
  const clear = props.wordsClear ?? slots?.clear?.(f, w, h, at, asked), clearFoot = clear?.[2] ?? 0;
  const fonts = useFontsIn();
  // A spine with its name in sight: the name across the top of what is in sight, the rest of the face left to the peek.
  const named = props.spine === true && props.inSight !== undefined && props.inSight >= NAME_IN_SIGHT ? props.inSight : null;
  const fitKey = `${f.first ?? ""}|${props.short ?? ""}|${title}|${pluses}|${f.upgraded}|${f.text}|${read?.text}|${w}|${h}|${fonts}|${labels}|${named}${phone ? "|phone" : ""}|${textLeast ?? 0}|${kept?.name ?? 0}|${kept?.first ?? 0}|${one}|${wordsFirst}|${band}|${grows}|${clear ?? ""}|${grown}`;
  // All a face is drawn from: every slot of the game's is asked with the face, its size and the form alone.
  const about = useMemo(() => JSON.stringify({ ...f, uid: 0 }), [f]), inside = useContext(ExplainContext);
  const faceKey = [about, form, w, h, fonts, labels, named, props.spine, props.inSight, props.tips, inside?.held, props.brief, props.kindWord, props.short, props.wordsFirst, props.textLeast, props.nameLeast, props.windowMost, props.wordsClear, props.reads === undefined ? "" : JSON.stringify(props.reads), grown, globalThis.devicePixelRatio].join("|");
  const known = fit.key === fitKey ? undefined : fits.get(faceKey);
  const now = fit.key === fitKey ? fit.fit : (known ?? start);
  const said: WordedFit = now.words ?? fit.fit.words ?? { px: wordsLeast, first: wordsLeast, broken: false, high: Math.round(h * 0.3), lines: Infinity };
  const rules = now.whole === true ? f.text : (read?.text ?? f.text);
  const artW = w - 2 * pad;
  const fitted = now.tall > 0 ? tallWindow(artW, h, pad, now.tall) : windowHeight(artW, h, pad, now.art, windowLeast);
  const most = props.windowMost ?? fitted;
  const artH = worded ? Math.min(said.high, most === fitted ? said.high : most) : fitted <= most ? fitted : most < windowLeast ? 0 : most;
  const over = props.spine === true ? null : (slots?.over?.(f, artH - 2 * WINDOW_LINE, at) ?? null);
  const nameRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  // The kind tag says what the kind means where the game says it, and carries no tooltip where it does not: never the
  // card's own name again (ask T7-kind-tip, the third game's first-timer: "SKILL / Megaphone").
  const kindLine = store.game.words.kinds?.[f.kind];
  const kindTip = useCardPart({ title: f.kind, line: kindLine ?? "" });
  const thing = useCardThing(f, props, phone && slots?.rarity === undefined ? marked(f.rarity) : null);
  useLayoutEffect(() => {
    const name = nameRef.current;
    const text = textRef.current;
    const pic = windowRef.current;
    if (name === null || text === null || pic === null) return;
    flat(text, () => fitFace(name, text, pic));
  }, [fitKey, now]);
  /** Tries the face as it is drawn now, and draws it anew where another step fits it better. */
  function fitFace(name: HTMLElement, text: HTMLElement, pic: HTMLElement): void {
    let next: Fit = now;
    // On a page that is not laid out every size fits, so nothing measured there is kept.
    const laid = text.clientWidth > 0;
    const once: Once = (what, measure) => (laid ? (measures.of(`${faceKey}|${now.name}|${now.names}|${now.whole}|${now.beside}|${what}`, measure) as ReturnType<typeof measure>) : measure());
    // Two fits that each ask for the other end here, at the one whose picture is in its window. Regression (Pelagic, 2026-12-28):
    // Trickster Octopus at 98 by 206 had room for its picture beside its cost only while it was not there, and the page was thrown out.
    const ends = (): void => {
      if (tried.current.key !== fitKey) tried.current = { key: fitKey, fits: new Set(), again: 0 };
      const { fits: had } = tried.current, asks = JSON.stringify(next);
      had.add(JSON.stringify(now));
      if (next !== now && had.has(asks) && (++tried.current.again > 2 || now.beside === undefined)) next = now;
    };
    const settle = (): void => {
      ends();
      if (next === now && laid) fits.set(faceKey, now);
      if (next !== now || (fit.key !== fitKey && now !== known)) setFit({ key: fitKey, fit: next });
    };
    if (!nameFits(name) && now.name < names.length - 1) next = { ...next, name: one ? nextNameStep(names, now.name, name.scrollWidth, name.clientWidth) : now.name + 1 };
    if (worded) {
      const column = text.parentElement!, bar = column.firstElementChild as HTMLElement;
      // A name still stepping down gives the words other room.
      if (next === now) {
        const room = column.clientHeight - lastFoot - clearFoot - bar.offsetHeight - 2 * (narrow ? 2 : 3);
        const words = measured(text, once, one && kept!.first !== undefined ? kept!.first / kept!.words : null, clear, (of) => {
          const at = shareFace(of, h, room, pictureMost(w, h), wordsLeast, props.short, one);
          return grow <= 1 ? at : largerShare(at, (px) => (at.high === 0 ? of.bare! : of.at)(px, at.lines), room, WORDED.gap, Math.min(WORDED.picture, Math.round(h * WORDED.low)), grow);
        });
        const had = now.words;
        if (had === undefined || had.px !== words.px || had.first !== words.first || had.broken !== words.broken || had.high !== words.high || had.lines !== words.lines) next = { ...next, words };
      }
      settle();
      const { words } = next;
      if (words === undefined) return;
      if (words.px < (props.readAt ?? 0) && next.name === now.name) props.onCut?.();
      return;
    }
    // A title still stepping down gives the words other room, so they are fitted once it stands; with Names on, whether
    // those go after their glyphs is told by every step of it.
    if (next !== now && !labels) return settle();
    // The text, fitted to the box as drawn now; a title that steps to two lines draws again and is fitted again.
    const t = once("text", () => fitText(text, pic, (step) => windowHeight(w - 2 * pad, h, pad, step, windowLeast), sizes, textLeast, under, wordsFirst, wordsFirst ? FOOT_AIR : 0, grow, kept === null && props.zone === "peek" ? textLeast : 0));
    const tall = grows && t.art === 0 ? tallStep(w - 2 * pad, h, pad, t.free) : 0;
    // With no window its picture has the place beside its cost, as tall as the words leave it, where the name has a row of its own.
    const windowAt = (step: number): number => windowHeight(artW, h, pad, step, windowLeast), bare = f.art !== null && t.fits && windowAt(t.art) === 0;
    const beside = (bare && ownRow ? besideCost(roomBeside, disc, t.free + (now.beside === undefined ? 0 : now.beside - disc)) : 0) || undefined;
    const on = !bare || beside !== undefined || !phone || labels || !nameStep.wrap || ownRow || props.spine === true ? null : once("a name for its picture", () => nameForPicture(name, names, now.name, { free: t.free, bar: name.parentElement!.parentElement!.offsetHeight, disc, least: Math.min(...ART_STEPS.map((_, i) => windowAt(i)).filter((x) => x > 0)), beside: roomBeside }));
    if (on !== null) next = { ...next, name: on };
    // Names under the glyphs that fit at none of the face's sizes: written after them instead, and fitted again.
    else if ((!t.fits || t.text >= sizes.length) && labels && now.names === "under" && text.querySelector("[data-label-of]") !== null) next = { ...next, names: "after", text: 0, art: 0, tall: 0, larger: undefined };
    else if (t.text !== now.text || t.art !== now.art || tall !== now.tall || t.larger !== now.larger || beside !== now.beside) next = { ...next, text: t.text, art: t.art, tall, larger: t.larger, beside };
    // The mark that says what these words leave out has no room: all of them, fitted again.
    if (next === now && over === null && props.spine !== true && slots?.over !== undefined && rules !== f.text) next = { ...now, whole: true, text: 0, art: 0, tall: 0, larger: undefined };
    if (props.brief === "cut" && next === now && (!t.fits || !nameFits(name))) next = { ...now, cut: true };
    if (named !== null && next === now) {
      const px = names[now.name]!.px;
      const lines = Math.round((name.offsetHeight / px - 2 * NAME_INK) / NAME_LINE);
      if (lines !== now.lines) next = { ...now, lines };
    }
    settle();
    // A title still stepping down gives the words more room yet, and so do names not yet written after their glyphs.
    if ((!t.fits || (t.larger ?? sizeAt(t.text)) < (props.readAt ?? 0)) && next.name === now.name && next.names === now.names) props.onCut?.();
  }
  if (props.faceDown === true) return <CardBack w={w} h={h} />;
  const stroke = 3;
  const marksIn = props.marksIn ?? props.inSight ?? 0;
  const given = props.spine === true && f.marks !== undefined && marksIn - 2 * pad >= MARK.least ? f.marks : null;
  /** How far in an upgraded face's second line stands: nearer the frame on a narrow one, whose words stand nearer it too. */
  const inset = narrow ? 4 : 5;
  const nameStep = names[now.name]!;
  const textSize = now.larger ?? sizeAt(now.text);
  // A card's picture is twice as wide as tall, a painting or its stand-in, and a taller window cuts its sides: a stand-in
  // drawn at the window's own shape was stretched to it where its game draws one on a grid of fixed cells.
  const pictureW = Math.max(artW, 2 * artH);
  const radius = Math.min(10, w / 12);
  const knocked = props.playable === false;
  // On a phone the corner is the face's to press: it says its rarity by its shape and ink alone (rarity.tsx).
  const rarityMark = slots?.rarity === undefined ? <RarityCorner rarity={f.rarity} w={cornerBy(w, h)} radius={radius + stroke / 2} words={!phone} /> : slots.rarity(f, at);
  // The claim rides on the mark that shows it, the skin's own mark or the shell's; a card with no cost carries it by itself.
  const says = props.says === null || props.says === undefined ? {} : saysAttrs(props.says);
  const costNow =
    slots?.cost !== undefined ? (
      props.says === null || props.says === undefined ? (
        slots.cost(f, at)
      ) : (
        <span {...says} style={{ display: "contents" }}>
          {slots.cost(f, at)}
        </span>
      )
    ) : props.spine === true && slots?.over !== undefined ? (
      slots.over(f, null, at)
    ) : f.cost === null ? null : (
      <span className="card-cost display" {...says} data-playable={knocked ? "false" : "true"} data-new={f.was !== undefined && f.was.cost !== f.cost ? "" : undefined} aria-label={`costs ${f.cost}${knocked ? ", cannot be played now" : ""}`} style={{ width: disc, height: disc, fontSize: narrow ? 17 : 20 }}>
        {f.cost}
      </span>
    );
  // A cost that is another, written in its place: the mark it had, small, and the one it has now.
  const cost =
    f.was?.inPlace !== true || f.was.cost === f.cost ? costNow : (
      <span data-change="cost" style={{ display: "inline-flex", alignItems: "center", flex: "none", gap: 1 }}>
        <span className="card-was card-cost display" style={{ width: Math.round(disc * 0.8), height: Math.round(disc * 0.8), fontSize: narrow ? 14 : 16 }}>
          {f.was.cost}
        </span>
        <span className="card-to" aria-label="now">{ARROW}</span>
        {costNow}
      </span>
    );
  // The title on a row of its own under the cost (name.ts `phoneNameSteps`): the whole width, clear of the rarity mark
  // above it. With no cost the title has the row to itself already.
  const ownRow = nameStep.own === true && cost !== null;
  /** What is free there beside the cost, clear of the rarity mark. */
  const cornerRoom = titleRoom(f, w, slots, h), roomBeside = artW - disc - 5 - 4 - cornerRoom;
  // A spine's marks stand under its name or its cost, and on a phone, where they leave the room, beside its picture or under
  // it. The name has two lines' room or its own three, so the pictures of a hand stand level; where that leaves no picture, or
  // a strip over two rows of marks, a name of one line gives its second up.
  const nameTall = (ownRow ? disc + 2 : 0) + Math.floor((now.lines ?? 0) * NAME_LINE * nameStep.px);
  const twoLines = pad + (named === null ? disc : Math.max(disc, 32, nameTall)) + 2;
  const oneLine = now.lines === 1 && !ownRow ? pad + Math.max(disc, Math.ceil((NAME_LINE + 2 * NAME_INK) * names[0]!.px)) : twoLines;
  const layUnder = (top: number): SpineLay | null => (phone && given !== null && f.art !== null ? spineLay(given, marksIn - 2 * pad, h - top - pad) : null);
  const level = layUnder(twoLines);
  const higher = oneLine < twoLines && (level === null || (level.at === "above" && !level.one)) ? layUnder(oneLine) : null;
  const lay = higher ?? level;
  const underName = higher === null ? twoLines : oneLine;
  const beside = lay?.at === "beside" ? lay.picture + SPINE_PICTURE.gap : 0;
  const above = lay?.at === "above" ? lay.picture + SPINE_PICTURE.gap : 0;
  return (
    <CardBox card={props} thing={thing} flying={flying} names={labels && now.names === "after" ? "after" : undefined} smaller={one && ((worded ? said.px : textSize) < kept!.words || nameStep.px < (kept!.nameLeast ?? LINE_NAME_LEAST))}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }} aria-hidden="true">
        <path d={framePath(w, h, stroke, radius)} style={{ fill: "var(--card)", stroke: (slots?.frame === "game" ? null : rarityFrame(f.rarity)) ?? "var(--card-frame)", strokeWidth: stroke }} />
        {f.upgraded && <path d={framePath(w - 2 * inset, h - 2 * inset, 1.5, Math.max(1, radius - inset + 1))} transform={`translate(${inset} ${inset})`} style={{ fill: "none", stroke: "var(--card-better, var(--card-frame))", strokeWidth: 1.5 }} />}
      </svg>
      {slots?.cost === undefined && f.cost === null && props.says != null && <span {...says} style={{ display: "contents" }} />}
      {props.brief === true || now.cut === true ? (
        <BriefFace face={f} w={w} h={h} grow={grown} cost={cost} foot={slots?.band?.(f, h < LOW, at) ?? null} />
      ) : (
        <>
          {rarityMark}
          <div style={{ position: "absolute", left: pad, right: pad, top: pad, bottom: band === 0 ? pad - lastFoot : band + pad + OVER_FOOT, ...(lastFoot === 0 ? {} : { paddingBottom: lastFoot }), display: "flex", flexDirection: "column", gap: narrow ? 2 : 3, overflow: "hidden" }}>
            <div className="card-bar" style={{ display: "flex", alignItems: props.spine === true && named === null ? "flex-start" : "center", gap: ownRow ? "2px 5px" : 5, ...(ownRow ? { flexWrap: "wrap" } : {}), minHeight: disc, flex: "none", paddingRight: named === null && !ownRow ? 4 + cornerRoom : 4, paddingLeft: cost === null && f.upgraded ? 3 : 0, borderRadius: Math.max(2, radius - 4), ...(named === null ? {} : { maxWidth: named - pad }) }}>
              {cost}
              {now.beside !== undefined && f.art !== null && (
                <div className="card-window" data-beside-cost="" style={{ position: "relative", flex: "1 1 0", minWidth: 0, height: now.beside, marginRight: cornerRoom, overflow: "hidden", borderRadius: 2 }}>
                  <Art artKey={f.art} w={2 * now.beside} h={now.beside} style={{ position: "absolute", inset: 0 }} />
                </div>
              )}
              <span className="display" style={{ flex: ownRow ? "1 1 100%" : 1, minWidth: 0, ...(ownRow && f.upgraded ? { paddingLeft: 3 } : {}), display: "flex", alignItems: "center", fontSize: nameStep.px, lineHeight: 1, ...(props.spine === true && named === null ? { visibility: "hidden" } : {}) }}>
                <span ref={nameRef} data-card-name="true" data-fit-name={nameStep.at} style={{ ...nameBox(nameStep), ...(nameStep.over > 0 ? { marginBlock: -nameStep.over } : {}) }}>
                  <TitleWords title={title} step={nameStep} plus={nameStep.wrap ? pluses : ""} />
                </span>
                {pluses !== "" && !nameStep.wrap && (
                  // As large as the name was asked for, however small a long one stands.
                  <span data-plus="true" style={{ flex: "none", ...(one ? { fontSize: names[0]!.px } : {}) }}>
                    {pluses}
                  </span>
                )}
              </span>
            </div>
            <div ref={windowRef} className="card-window" data-over={over === null ? undefined : f.art !== null ? "picture" : "sign"} style={{ position: "relative", height: artH, flex: "none", marginBottom: worded ? (artH === 0 ? 0 : WORDED.gap) : windowGap(artH), overflow: "hidden", borderRadius: 2, ...(props.spine === true || artH === 0 ? { visibility: "hidden" } : {}), ...(worded && artH === 0 ? { border: 0 } : {}) }}>
              {/* A window cut too short for its glyph draws none, never a glyph cut by its edge (ask T7-names-width). */}
              {f.art !== null ? <Art artKey={f.art} w={pictureW} h={Math.round(pictureW / 2)} /> : f.glyph !== null && artH >= GLYPH_WINDOW && <Glyph name={f.glyph} size={Math.min(artH - 6, 48)} />}
              {props.kindWord !== false && slots?.kind !== "none" && (
                <span {...(kindLine === undefined ? {} : kindTip)} className="display card-kind">
                  {f.kind}
                </span>
              )}
              {over !== null && <span className="card-over">{over}</span>}
            </div>
            {/* The words stand in the middle of their box, as a printed card's do: what a short text leaves free is split
                above and below it, never one blank band at the foot (ask T7-card-text-fill). */}
            <div ref={textRef} className="card-text" data-words="rules" data-worded={worded ? "" : undefined} data-broken={worded && said.broken ? "" : undefined} data-fit-text={now.text} data-fit-art={worded ? now.art : stepSaid(now.art, artH)} data-fit-tall={now.tall} style={{ fontSize: worded ? said.px : textSize, lineHeight: worded ? WORDED.line : now.art > 0 ? LINE.cut : LINE.whole, ...(worded ? ({ "--first": `${said.first}px` } as CSSProperties) : {}), overflow: "hidden", ...(lastFoot + clearFoot === 0 ? {} : { marginBottom: clearFoot - lastFoot, paddingBottom: lastFoot }), ...(clear === undefined ? {} : { marginLeft: leftOf(clear, worded && said.high === 0), marginRight: clear[1] }), ...(f.upgraded ? { padding: PLUS_CLEAR } : {}), ...(band === 0 ? {} : { marginTop: -OVER_FOOT }), flex: 1, minHeight: 0, ...(worded ? {} : { textAlign: "center" as const }), display: "flex", flexDirection: "column", justifyContent: worded ? "flex-start" : "safe center", ...(props.spine === true ? { visibility: "hidden" } : {}) }}>
              <div>
                {worded && f.first !== "" && <FirstSaid words={f.first!} was={f.was?.first} now={f.was?.now === true} stopped={f.stopped === true} size={said.px} tips={props.tips ?? false} />}
                {worded ? <RestSaid first={f.first!} rest={rules} lines={said.lines} was={f.was?.text} now={f.was?.now === true} size={said.px} tips={props.tips ?? false} names={now.names} /> : <RulesText text={rules} size={textSize} tips={props.tips ?? false} names={now.names} was={f.was?.text} now={f.was?.now === true} inPlace={f.was?.inPlace === true} idle={f.idle} />}
              </div>
            </div>
          </div>
          {foot !== null && (
            <div className="card-band" style={{ height: band, ...(props.spine === true ? { visibility: "hidden" } : {}) }}>
              {foot}
            </div>
          )}
        </>
      )}
      {/* A spine with room for it: what the card gives, under its name or its cost, where the game says it (CardFace.marks). */}
      {given !== null && f.art !== null && lay !== null && (
        <div data-spine-picture="" className="card-window" style={{ position: "absolute", left: pad, top: underName, ...(lay.at === "beside" ? { bottom: pad, width: lay.picture } : { height: lay.picture, width: marksIn - 2 * pad }), overflow: "hidden", borderRadius: 2, pointerEvents: "none" }}>
          <Art artKey={f.art} w={artW} h={Math.round(artW / 2)} />
        </div>
      )}
      {f.also !== undefined && <CardAlso mark={f.also} left={pad} top={pad + disc + 5} />}
      {f.pinned !== undefined && slots?.pinned?.(f.pinned, h, at)}
      {given !== null && <Marks rows={given} left={pad + beside} top={underName + above} w={marksIn - 2 * pad - beside} bottom={pad} lay={lay} />}
      {/* A spine: under the cost, the card's glyph, on the card's own ink, where the fan leaves it in sight. */}
      {props.spine === true && f.glyph !== null && given === null && (
        <span data-card-spine="" style={{ position: "absolute", left: pad, top: pad + disc + 10, width: disc, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
          <Glyph name={f.glyph} size={disc} />
        </span>
      )}
    </CardBox>
  );
}
