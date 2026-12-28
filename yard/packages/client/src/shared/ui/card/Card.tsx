// A card drawn in code (SPEC §5.6): two halves, one per use, the play on top
// and the spend band at the bottom. In skin A the frame says the type by its
// shape, not a colour: an Attack cuts its top-right corner, a Skill has one
// rule under its type line, a Habit two. In skin B (the skin's `cardFrame`
// "bar") the card is B3's: cream paper in a slate frame with round corners, a
// name bar coloured by type under the cost disc, a picture window that shows
// the middle of the painted strip, and the type on a tag at the window's foot.
// In both, Junk tears its bottom edge, crosses out its cost and has no spend
// band. The text is the observation's, untouched; each word the wiki defines
// prints bold and opens its explanation (../Words.tsx).
//
// owner 2026-12-02, BRIEF §5: a card is played for its effect or spent for its
// symbols; a few premium cards do both.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { CardFaceView, CardSymbol } from "@yard/core";
import { useStore } from "../../app/context.tsx";
import { skin } from "../../theme/skin.ts";
import { sizesDown, useTextPx } from "../../theme/text.ts";
import { PHONE } from "../../layout/phone.ts";
import { Art } from "../Art.tsx";
import { useFontsIn } from "../fonts.ts";
import { Glyph, Symbols } from "../Glyph.tsx";
import type { SymbolName } from "../../theme/symbols.ts";
import { SYMBOL_PAGE, words } from "../../theme/symbols.ts";
import { Sym, chipColours } from "../Sym.tsx";
import type { TipWords } from "../Tip.tsx";
import { useTip } from "../Tip.tsx";
import { useTapPad } from "../TapPad.tsx";
import { wordDiff } from "./diff.ts";
import { installCardCss } from "./style.ts";
import type { TermWay } from "../Words.tsx";
import { Words } from "../Words.tsx";
import { NameLines, Plus, bareName } from "./Name.tsx";
import { cardName, cardWords, costOn, doesMiss } from "./words.ts";
import { RarityCorner, rarityCornerRoom, rarityFrame } from "./rarity.tsx";

installCardCss();

export type CardProps = {
  readonly face: CardFaceView;
  readonly act: number;
  readonly w: number;
  readonly h: number;
  readonly uid?: number | undefined;
  /** False knocks the cost disc out (SPEC §4.2 `playable`). */
  readonly playable?: boolean | undefined;
  readonly paired?: boolean | undefined;
  readonly temporary?: boolean | undefined;
  /** Keyword tooltips on pointing; off where the card is too small to point at words. */
  readonly tips?: boolean | undefined;
  /**
   * The type's word on the face (default on). Off in the hand, where the name bar's colour (skin B) or the outline (skin
   * A) says the type and the word is the tooltip's: a hand of seven to ten of the retune's cards passed the fight
   * screen's 30 words at rest on its types alone (the late notes, 2026-12-07, item 3; the owner, BRIEF 5.4: "I want the
   * combat to be visual. I don't want to read a bunch of language if I don't have to.").
   */
  readonly typeWord?: boolean | undefined;
  readonly faceDown?: boolean | undefined;
  /** The card is drawn as large as `w` and `h` say and no larger, so the small copy of its picture may do. */
  readonly trueSize?: boolean | undefined;
  /**
   * The least rules text size, in pixels: the phone form's 12 (DESIGN 1.1 sizes). Past it the art strip gives the text
   * its height instead. Absent, the text steps down to 11 as SPEC 5.6 says. The type tag's least size follows it, as
   * PHONE.text to PHONE.rules: a face drawn at k on a phone passes PHONE.rules / k, and its tag draws at PHONE.text.
   */
  readonly textFloor?: number | undefined;
  /** Its rules are left to the card that stands up: it is too narrow for them to stand on it whole (`wordsStand`). Its name and its picture have their room. */
  readonly wordless?: boolean | undefined;
  /** How many times larger than `w` by `h` it is seen, where its holder scales it. */
  readonly scale?: number | undefined;
  readonly style?: CSSProperties | undefined;
  /** Rules 166-170 and 81 on a hand card, exactly as the engine rolled this turn's draw (ui-v2 D18). */
  readonly marks?: CardMarks | undefined;
  /** The symbols the open step takes, yellow on the foot of a card in the hand. */
  readonly lit?: ReadonlySet<CardSymbol> | undefined;
  /**
   * The card as it is now, when this face is its upgrade (Study, screen R4): what the upgrade changes is marked on the
   * face itself, the old words and cost struck beside the new.
   */
  readonly was?: CardFaceView | undefined;
  /** False leaves the card's explanation to its holder (the hand's card, whose press also drags) or to nothing (a face inside one). */
  readonly tip?: boolean | undefined;
  /** What its holder says of it on its foot, right of its symbols (run/InDeck.tsx). */
  readonly foot?: ReactNode;
};

/** The upgraded text with the old words struck and the new marked (Study, screen R4). */
function DiffText(props: { readonly was: string; readonly text: string; readonly way: TermWay }) {
  return (
    <>
      {wordDiff(props.was, props.text).map((p, i) => (
        <span key={i}>
          {i > 0 ? " " : ""}
          {p.kind === "same" ? (
            <Words text={p.text} way={props.way} />
          ) : p.kind === "old" ? (
            <s className="up-old" data-up="old">
              <Words text={p.text} way="mark" />
            </s>
          ) : (
            <mark className="up-new" data-up="new">
              <Words text={p.text} way={props.way} />
            </mark>
          )}
        </span>
      ))}
    </>
  );
}

/**
 * What drinking put on a hand card (rules 166-170, 81; BRIEF 5.3, 2026-12-04): `miss` "misses" when this turn's draw
 * marked this Attack to deal no damage, "sweeps" when it hits everybody instead (Drunk and Disorderly), "paid" when Iron Liver's `missPaid` extra energy (in its cost) makes it hit;
 * `dead` the symbols this turn's draw struck (it cannot be spent, or is spent as 1 wild under Rosa's Tab); `refused` a
 * Drink card at the cap of 10.
 */
export type CardMarks = {
  readonly miss: "misses" | "sweeps" | "paid" | null;
  readonly missPaid: number | null;
  readonly dead: readonly CardSymbol[];
  readonly deadSpendsWild: boolean;
  readonly refused: boolean;
};

/** A stamp on a card's picture (ui-v2 D18): a round mark with its glyph, its words in a tooltip. */
function Stamp(props: { readonly sym: SymbolName; readonly kind: "harm" | "hurt" | "help"; readonly tip: TipWords; readonly size: number; readonly attrs: Readonly<Record<`data-${string}`, string>>; /** On a phone's small card: square in its corner, and a press on it is the card's. */ readonly flat?: boolean | undefined; readonly children?: ReactNode }) {
  const tip = useTip({ page: SYMBOL_PAGE[props.sym], ...props.tip }, props.flat === true ? { acts: true, focusable: false } : {});
  const s = props.size;
  return (
    <span
      {...tip}
      {...props.attrs}
      role="img"
      aria-label={`${props.tip.title}. ${props.tip.line}`}
      className={props.flat === true ? "enc-wanted" : "enc-card-stamp"}
      style={{ ...chipColours(props.kind), ...(props.flat === true ? { boxShadow: "none" } : { width: s, height: s }) }}
    >
      <Sym name={props.sym} size={Math.max(12, s * 0.62)} style={{ color: "var(--glyph)" }} />
      {props.children}
    </span>
  );
}

/** What the drink does to an attack this turn: it misses, it hits everyone, or it would have missed and is paid to hit. */
export function MissStamp(props: { readonly marks: CardMarks; readonly size: number; readonly flat?: boolean }) {
  const { marks, size, flat } = props;
  if (marks.miss === "misses") return <Stamp sym="miss" kind="harm" tip={words("miss")} size={size} flat={flat} attrs={{ "data-misses-stamp": "true" }} />;
  if (marks.miss === "sweeps") return <Stamp sym="sweep" kind="help" tip={words("sweep")} size={size} flat={flat} attrs={{ "data-sweeps-stamp": "true" }} />;
  if (marks.miss === "paid") return <Stamp sym="miss" kind="help" tip={{ title: "Paid to hit", line: `It would have missed this turn. Iron Liver makes it cost ${marks.missPaid ?? 1} more, and it hits.` }} size={size} flat={flat} attrs={{ "data-miss-paid": "true" }} />;
  return null;
}

/** The PAIRED tab as the chain link (ui-v2's element table: "Paired is a chain link"), its words in a tooltip. */
function PairedTab(props: { readonly bottom: number; readonly size: number }) {
  const w = words("link");
  const tip = useTip(w, { focusable: false });
  // On a phone, where the face takes no tap of its own (a raised card), the mark is tapped as a tap's size; inside a hand
  // card the pad is not drawn (theme/css.ts). Regression (unit hermark-phone, verify r2): pressed in 23 by 17. The mark
  // is placed already (.enc-paired), so only the pad is added.
  const pad = useTapPad(true);
  return (
    <span {...tip} className="enc-paired" data-paired-tab="true" role="img" aria-label={`${w.title}. ${w.line}`} style={{ bottom: props.bottom, ...({ "--cut": "var(--band)" } as object) }}>
      <Sym name="link" size={props.size} />
      {pad.node}
    </span>
  );
}

/** Skin B's name bar and type tag colours, by card type. */
export const BAR: { readonly [T in CardFaceView["type"]]: { readonly background: string; readonly color: string } } = {
  attack: { background: "var(--bar-attack)", color: "var(--on-bar-attack)" },
  skill: { background: "var(--bar-skill)", color: "var(--on-bar-skill)" },
  habit: { background: "var(--bar-habit)", color: "var(--on-bar-habit)" },
  junk: { background: "var(--bar-junk)", color: "var(--on-bar-junk)" },
};

/** Skin B's frame: a rounded box (radius r) for every type, its bottom torn for Junk. */
export function barFramePath(type: CardFaceView["type"], w: number, h: number, s: number, r: number): string {
  const i = s / 2;
  const top = `M${i + r} ${i}H${w - i - r}A${r} ${r} 0 0 1 ${w - i} ${i + r}`;
  if (type === "junk") {
    const teeth = 9;
    let d = `${top}V${h - 8}`;
    for (let k = teeth; k >= 0; k--) d += `L${(w - 2 * i) * (k / teeth) + i} ${h - (k % 2 === 0 ? 8 : 2)}`;
    return `${d}V${i + r}A${r} ${r} 0 0 1 ${i + r} ${i}Z`;
  }
  return `${top}V${h - i - r}A${r} ${r} 0 0 1 ${w - i - r} ${h - i}H${i + r}A${r} ${r} 0 0 1 ${i} ${h - i - r}V${i + r}A${r} ${r} 0 0 1 ${i + r} ${i}Z`;
}

/** The frame's outline for a type, inside a w by h box, inset by half the stroke. */
function framePath(type: CardFaceView["type"], w: number, h: number, s: number): string {
  const i = s / 2;
  const cut = Math.round(w * 0.11);
  if (type === "attack") return `M${i} ${i}H${w - cut}L${w - i} ${cut}V${h - i}H${i}Z`;
  if (type === "junk") {
    // A torn bottom edge: a fixed zigzag, so the same card always tears the same way.
    const teeth = 9;
    let d = `M${i} ${i}H${w - i}V${h - 8}`;
    for (let k = teeth; k >= 0; k--) d += `L${(w - 2 * i) * (k / teeth) + i} ${h - (k % 2 === 0 ? 8 : 2)}`;
    return `${d}Z`;
  }
  return `M${i} ${i}H${w - i}V${h - i}H${i}Z`;
}

export function CardBack(props: { readonly w: number; readonly h: number }) {
  const bar = skin.parts.cardFrame === "bar";
  const d = Math.round(props.w / 5);
  return (
    <div style={{ position: "relative", width: props.w, height: props.h, background: "var(--back)", color: "var(--on-back)", border: "var(--stroke) solid var(--paper)", borderRadius: "var(--radius-card)", display: "flex", alignItems: "center", justifyContent: "center" }} aria-hidden="true">
      {bar ? (
        // B3's card back (compose.py card_back): a diamond on the deep red.
        <svg width={d} height={d * 1.4} viewBox="0 0 10 14">
          <path d="M5 0L10 7L5 14L0 7Z" style={{ fill: "currentColor" }} />
        </svg>
      ) : (
        <>
          <div style={{ position: "absolute", inset: 5, border: "var(--stroke-hair) solid var(--paper)" }} />
          <Glyph glyph={{ set: "ui", name: "lamp" }} size={Math.round(props.w / 3)} />
        </>
      )}
    </div>
  );
}

/** A size the name is tried at, and whether it may wrap onto a second line. */
type NameStep = { readonly px: number; readonly wrap: boolean };

/**
 * The name's sizes in the order tried: on one line down to 14 px (13 narrow), then a name of two words or more on two
 * lines at 15 and 14 px (14 and 13) before it goes smaller, then smaller on one line and last on two. Regression (the
 * tidy look, 2026-12-06): in Study an upgrade whose cost changes draws two cost discs, and with the rarity's corner its
 * name stepped down on one line to 11 px (The Long Con+), 12 (Crime Scene+) and 14 (Rumor Mill+) against 18.
 */
function nameSteps(narrow: boolean, words: boolean, tall: boolean, scale: number, wordless: boolean, turned: boolean, his: (px: number) => number): readonly NameStep[] {
  const one = (px: readonly number[]) => px.map((n) => ({ px: n, wrap: false }));
  const two = (px: readonly number[]) => px.map((n) => ({ px: n, wrap: true }));
  const down = (px: number) => sizesDown(px, his(px));
  if (turned) return [...one([18, 17, 16, 15, 14, 13]), ...(words ? [] : one([12, 11])), ...two([12, 11])];
  if (wordless) return two([...down(16), 15, 14, 13, 12, 11]);
  // Where there is height for it, two lines at the least size read come before anything smaller, on a face not seen larger than it is drawn.
  const read = tall && words && 15 * scale < READ ? two([READ]) : [];
  if (narrow) return [...one(down(16)), ...read, ...one([15, 14, 13]), ...(words ? two([14, 13]) : []), ...one([12, 11]), ...two([12, 11])];
  return [...one([...down(18), 16]), ...read, ...one([15, 14]), ...(words ? two([15, 14]) : []), ...one([13, 12, 11]), ...two([13, 12, 11])];
}
/** How many lines a name may take: one more where it has the room of the words. */
const nameLines = (wordless: boolean): number => (wordless ? 3 : 2);
/**
 * Whether a card of the hand, `w` by `h`, is drawn with its rules on it: where every one of the pool's texts, as printed
 * and upgraded, stands on it whole (gfx/drawn/faces.spec.ts measures them). On a smaller one they are left out, on every
 * card of the hand alike, and its cost, its name and its picture have the room; the card that stands up says them.
 */
export const wordsStand = (w: number, h: number): boolean => w >= (h < 200 ? 118 : 108);
/**
 * Narrower than this a card of the hand has its name turned, down its side, with its symbols one under another: cards
 * drawn beside one the pointer rests on have the room that is left there. Regression (measured, 2026-12-24): their names
 * were broken into three pieces of a word.
 */
export const TURNED = 58;
/** Whether a card `w` wide takes the smaller type and marks. */
const narrowAt = (w: number): boolean => w < 136;
/** How tall the band of symbols at a card's foot is, and how far over its edge it stands (style.ts `.enc-band`). */
const bandH = (w: number): number => (narrowAt(w) ? 26 : 30);
/** The text's sizes on a small face: 13 or 12 px, then 11 px (SPEC §5.6), which it takes only once the picture has given up half its height. */
const TEXT_SIZES = { wide: [13, 12, 11], narrow: [12, 11] } as const;
/** The owner's list, 2026-12-23: "Nothing under 16; the picture on a card gives way first." The least size a card's words are read at on the desk, in pixels of the page, as long as they fit at all. */
const READ = 16;
/** A face this tall holds words of that size. */
const TALL = 200;
/** Whether a face `h` tall has its words at a size to be read. */
export const wordsRead = (h: number): boolean => h >= TALL;
/** The PAIRED tab (style.ts `.enc-paired`, 15 px at the text's foot, 6 px over the band) keeps this much of the text's foot. */
const PAIRED_TAB = 14;
/**
 * Where the text at 12 px does not fit, the art strip gives it its height, down to this share of its own, and last all of it, with the lines
 * set closer (ART_LAST_LINE). Regression (the doubled pool's review, 2026-12-20): at 120 by 180 Hothead+ and Ricochet+
 * were cut at a quarter's strip, and under the PAIRED tab eleven of the pool's upgraded faces and two older ones.
 */
const ART_STEPS = [1, 0.75, 0.5, 0.25, 0] as const;
/** A face drawn narrower than its height was made for (a full hand) gives the room under a short text to its picture: this share of its height. */
const TALL_ART = 0.32;
/** The line height of a text that has taken the whole art strip; over a PAIRED tab closer still. */
const ART_LAST_LINE = 1.08;
const PAIRED_LAST_LINE = 1.04;

/** A size the rules are tried at with a height of the picture (an index of the face's art heights). */
type TextStep = { readonly px: number; readonly art: number };

/**
 * The rules' sizes and the picture's heights in the order tried; `grown`, how many heights stand before the strip's own.
 * A face with room to be read gives its whole picture for words of `READ` as it is seen (`scale` times as large as it is
 * drawn), and only then sets them smaller; a small face sets them at 12 before the picture gives anything. Where he has
 * the words larger (`his`), each size over that is tried first, down to the largest that fits, and the picture gives what it has.
 */
function textSteps(narrow: boolean, tall: boolean, scale: number, floor: number, grown: number, his: (px: number) => number): readonly TextStep[] {
  const small: readonly number[] = TEXT_SIZES[narrow ? "narrow" : "wide"];
  const read = tall ? [16, 15, 14, 13].map((px) => px / scale).filter((px) => px > small[0]!) : [];
  const sizes = [...read, ...small].filter((px, i) => i === 0 || px >= floor);
  const last = grown + ART_STEPS.length - 1;
  const most = sizes[0]! * scale;
  const larger = sizesDown(most, his(most)).slice(0, -1).flatMap((px) => Array.from({ length: last + 1 }, (_, art) => ({ px: px / scale, art })));
  const steps: TextStep[] = [...larger, ...Array.from({ length: grown + 1 }, (_, art) => ({ px: sizes[0]!, art }))];
  sizes.forEach((px, i) => {
    const next = sizes[i + 1];
    const at = steps.at(-1)!;
    if (i > 0) steps.push({ px, art: at.art === last ? last - 1 : at.art });
    const to = next === undefined || (tall && next * scale < READ) ? last : next === 11 ? grown + ART_STEPS.indexOf(0.5) : 0;
    for (let art = steps.at(-1)!.art + 1; art <= to; art++) steps.push({ px, art });
  });
  return steps;
}

type Fit = { readonly name: number; readonly text: number };
/** How each face fitted, by everything its fit hangs on: drawn again, it is right at once. */
const FITTED = new Map<string, Fit>();

/**
 * Whether the text's ink (its glyph boxes and its keywords' dotted underlines) runs under the card's PAIRED tab. The
 * text's overflow cannot see it: the tab stands in the text's foot padding and a pixel above it, and the overflow is
 * rounded to whole pixels. Regression (2026-12-04, screen E2E): in skin A at 1280 by 720 Mutual Friend's last line box
 * stood 0.3 px into the foot, so its text kept 12 px and "BLEEDING."'s underline ran under the tab (VERIFY-client-b
 * defect 4's class, which skin B's smaller text had kept clear of).
 */
function underPairedTab(text: HTMLElement): boolean {
  const tab = text.closest(".enc-card")?.querySelector("[data-paired-tab]")?.getBoundingClientRect();
  if (tab === undefined) return false;
  const range = document.createRange();
  range.selectNodeContents(text);
  const ink = [...range.getClientRects(), ...[...text.querySelectorAll(".kw")].flatMap((e) => [...e.getClientRects()])];
  return ink.some((r) => r.width > 0 && r.right > tab.left && r.left < tab.right && r.bottom > tab.top && r.top < tab.bottom);
}

export function Card(props: CardProps) {
  const f = props.face;
  const store = useStore();
  // The owner, 2026-12-06: "when I right-click on a card, I should be able to see the upgraded version".
  // A face drawn as its upgrade (Study's) explains the card it is now. Its holder, where it has one, is Tab's stop.
  const { tabIndex: _, ...tip } = useTip(cardWords(props.was ?? f, { miss: doesMiss(props.marks?.miss ?? null), dead: (props.marks?.dead.length ?? 0) > 0, refused: props.marks?.refused === true, paired: props.paired === true }));
  const way = props.tips === true ? "tip" : "mark";
  const { w, h } = props;
  const narrow = narrowAt(w);
  // A card of a hand of nine or ten: its name has every pixel of its bar.
  const slim = w < 110;
  // SPEC §5.6: text never clipped. Each face starts at the spec's sizes and steps down until it fits: the name to
  // two lines and then 11 px, the text as `textSteps` has it. The "+" of an upgraded
  // name stands outside the part that can shrink, so an upgraded card never reads as plain.
  // Regression (2026-12-03, VERIFY-client defect 3): at 120 by 180 nine texts were cut mid-sentence and about 70
  // names were cut with no ellipsis; at 152 by 212 seventeen upgraded names lost their "+".
  const nameWords = bareName(f).trim().split(" ");
  const tall = wordsRead(h) && props.textFloor === undefined;
  const scale = props.scale ?? 1;
  const wordless = props.wordless === true;
  const turned = wordless && w < TURNED;
  const his = useTextPx();
  const names = nameSteps(narrow, nameWords.length > 1, tall, scale, wordless, turned, his);
  const [fit, setFit] = useState<{ readonly key: string; readonly fit: Fit }>({ key: "", fit: { name: 0, text: 0 } });
  const fonts = useFontsIn();
  const paired = props.paired === true;
  // Skin B's frame (B3's card): the type is a coloured name bar, not a shape.
  const bar = skin.parts.cardFrame === "bar";
  const pad = turned ? Math.max(1, Math.min(4, Math.floor(w / 8))) : narrow ? 5 : 7;
  // A's window holds the whole 3:1 strip; B's is 2:1 and shows the strip's middle, as B3's cards crop the painting.
  const strip = (w - 2 * pad) / (bar ? 2 : 3);
  const arts: readonly number[] = bar && narrow && strip < TALL_ART * h ? [(TALL_ART * h) / strip, ...ART_STEPS] : ART_STEPS;
  /** The steps before the strip's own height: a picture grown into spare room, the first thing a text takes back. */
  const grown = arts.length - ART_STEPS.length;
  const texts = textSteps(narrow, tall, scale, props.textFloor ?? 0, grown, his);
  const fitKey = `${cardName(f)}|${f.cost}|${f.rarity}|${f.text}|${props.was?.text ?? ""}|${props.was?.cost ?? ""}|${w}|${h}|${paired}|${fonts}|${scale}|${props.textFloor ?? 0}|${wordless}|${his(16)}`;
  const now = fit.key === fitKey ? fit.fit : (FITTED.get(fitKey) ?? { name: 0, text: 0 });
  const nameRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const name = nameRef.current;
    const text = textRef.current;
    if (name === null) return;
    let next: Fit = now;
    const nameCut = name.scrollWidth > name.clientWidth + 1 || name.scrollHeight > name.clientHeight + 1;
    if (nameCut && now.name < names.length - 1) next = { ...next, name: now.name + 1 };
    const cut = text !== null && (text.scrollHeight > text.clientHeight + 1 || text.scrollWidth > text.clientWidth + 1 || (paired && underPairedTab(text)));
    if (cut && now.text < texts.length - 1) next = { ...next, text: now.text + 1 };
    if (next === now) FITTED.set(fitKey, now);
    if (next !== now || fit.key !== fitKey) setFit({ key: fitKey, fit: next });
  }, [fitKey, now]);
  if (props.faceDown === true) return <CardBack w={props.w} h={props.h} />;
  // The face says its rarity (CardFaceView.rarity): a variant may move it (extra loose: Bad Temper is uncommon).
  const rarity = f.rarity;
  const junk = f.type === "junk";
  const stroke = 3;
  // The spend band sits inside the paper card, 5 px in, so on the ink table both halves read as one card.
  /** How many of its symbols, those struck and the mark of dead ones too, stand side by side: on a turned card what fits, the rest under them. */
  const marksOnBand = props.marks !== undefined && props.marks.dead.length > 0 ? props.marks.dead.length + 1 : f.symbols.length + (f.struck?.length ?? 0);
  // A row of them is as small as it takes to stand whole: a favor's three on a phone's scry, 70 wide.
  const rowSize = Math.min(narrow ? 18 : 20, Math.max(10, Math.floor((w - 20) / Math.max(1, marksOnBand)) - 2));
  /** Those on yellow (style.ts `.sym-lit`) take 6 more each, and where the row has no room for that, 2. */
  const litOnBand = f.symbols.filter((s) => props.lit?.has(s) === true).length;
  const tight = !turned && litOnBand > 0 && marksOnBand * (rowSize + 2) + 6 * litOnBand > w - 20;
  // Two of a turned card stand side by side where that leaves them large enough to read: its name has the height. Regression
  // (a stranger's scry of twelve on a phone, 2026-12-28): one under another they left two names of three no room at all.
  const pairSize = Math.floor((w - 2 * pad - 2) / 2);
  const abreast = turned && marksOnBand > 1 && pairSize >= 12 ? 2 : 1;
  const symbolSize = turned ? Math.max(6, Math.min(18, abreast === 2 ? pairSize : w - 2 * pad - 2)) : tight ? Math.max(10, Math.min(rowSize, Math.floor((w - 20 - 2 * litOnBand) / marksOnBand) - 2)) : rowSize;
  const band = junk ? 0 : turned ? 8 + (symbolSize + 4) * Math.max(1, Math.ceil(marksOnBand / abreast)) : bandH(w);
  const disc = turned ? Math.max(8, Math.min(22, w - 2 * pad - 2)) : slim ? 20 : narrow ? 22 : 26;
  const cost = costOn(f, turned ? Math.round(disc * 0.77) : narrow ? 17 : 20);
  /** The width a turned name leaves its picture, and whether that is any to see. */
  const beside = w - 2 * pad - disc - 4;
  const pictured = !turned || beside >= 10;
  const nameStep = names[now.name]!;
  const nameSize = nameStep.px;
  // On two lines the "+" goes with the last word, so the first has the bar's whole width; at the last size, where a word may be cut, it stands outside.
  const inside = nameStep.wrap && now.name < names.length - 1;
  const { px: textSize, art } = texts[now.text]!;
  const artH = Math.round(strip * arts[art]!);
  const knocked = props.playable === false;
  const marks = props.marks;
  const dead = marks !== undefined && marks.dead.length > 0;
  const stamp = turned ? Math.min(30, beside + 6) : narrow ? 30 : 36;
  const radius = Math.min(skin.cardRadius, w / 12);
  // Its tag hangs on the picture's foot. A picture that gave the words all its height leaves the tag no place but the name's
  // foot, which it covered (a list of cards, 2026-12-23): the bar's colour says the type there.
  const typeWord = props.typeWord !== false && !(bar && artH === 0);
  // The change an upgrade makes is a block of colour behind the words, which needs the room at the card's sides that bare
  // words leave by themselves.
  const marked = props.was !== undefined && props.was.text !== f.text;
  const typeTag = (
    <>
      {typeWord && <span>{f.type}</span>}
      {props.temporary === true && <span data-temporary="true">{bar ? " · TEMPORARY" : "TEMPORARY"}</span>}
    </>
  );
  return (
    <div
      {...(props.tip === false ? {} : tip)}
      className="enc-card"
      data-card={f.card}
      data-card-type={f.type}
      data-rarity={rarity}
      data-upgraded={f.upgraded ? "true" : undefined}
      data-paired={props.paired === true ? "true" : undefined}
      style={{ position: "relative", width: w, height: h, color: "var(--on-card)", ...props.style }}
    >
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }} aria-hidden="true">
        <path d={bar ? barFramePath(f.type, w, h, stroke, radius) : framePath(f.type, w, h, stroke)} style={{ fill: "var(--card)", stroke: rarityFrame(rarity) ?? "var(--card-frame)", strokeWidth: stroke }} />
        {f.upgraded && <path d={bar ? barFramePath(f.type, w - 10, h - 10, 1.5, Math.max(1, radius - 4)) : framePath(f.type, w - 10, h - 10, 1.5)} transform="translate(5 5)" style={{ fill: "none", stroke: "var(--card-frame)", strokeWidth: 1.5 }} />}
      </svg>
      {/* The owner, 2026-12-06 (BRIEF 5.14): "Also card rarity should have a visual indication." */}
      {!turned && <RarityCorner rarity={rarity} w={w} radius={bar ? radius + stroke / 2 : 0} cut={!bar && f.type === "attack" ? Math.round(w * 0.11) : undefined} />}
      <div style={{ position: "absolute", left: pad, right: pad, top: pad, bottom: band + (junk ? pad : turned ? pad + 2 : 8), display: "flex", flexDirection: turned ? "row" : "column", gap: narrow ? 2 : 3, overflow: "hidden" }}>
        <div
          className={bar ? "enc-bar" : undefined}
          data-bar={bar ? f.type : undefined}
          style={{ display: "flex", alignItems: "center", gap: slim ? 3 : 5, minHeight: disc, flex: "none", paddingRight: (bar ? (slim ? 2 : 4) : 0) + rarityCornerRoom(rarity, w), ...(bar ? { ...BAR[f.type], borderRadius: Math.max(2, radius - 4) } : {}), ...(turned ? { flexDirection: "column", width: pictured ? disc + 2 : "100%", minHeight: 0, padding: "1px 0 2px" } : wordless ? { flexWrap: "wrap", rowGap: 1, padding: "0 3px 2px" } : {}) }}
        >
          {cost === null ? (
            <svg width={disc} height={disc} viewBox="0 0 24 24" aria-label="no cost" style={{ flex: "none" }}>
              <path d="M5 5L19 19M19 5L5 19" style={{ stroke: "currentColor", strokeWidth: 3, strokeLinecap: "square" }} />
            </svg>
          ) : (
            <>
            {props.was !== undefined && props.was.cost !== null && props.was.cost !== f.cost && (
              // The cost it had, a disc as large as the new one's and slashed, before it: a struck digit beside the disc
              // was about 8 px and went unseen (peek look, defect 9: Case File+ and Bluff+, 1 to 0).
              <s className="up-old up-cost display" data-up="cost" aria-label={`was ${props.was.cost}`} style={{ width: disc, height: disc, fontSize: narrow ? 17 : 20 }}>
                {props.was.cost}
              </s>
            )}
            <span
              className="enc-cost display"
              data-cost-changed={props.was !== undefined && props.was.cost !== f.cost ? "true" : undefined}
              data-playable={knocked ? "false" : "true"}
              aria-label={`costs ${f.cost}${knocked ? ", cannot be played now" : ""}`}
              style={{ width: disc, height: disc, fontSize: cost.px }}
            >
              {cost.text}
            </span>
            </>
          )}
          <span className="display" data-turned={turned ? "true" : undefined} style={{ flex: wordless && !turned ? "1 0 100%" : 1, minWidth: 0, minHeight: 0, display: "flex", alignItems: "center", fontSize: nameSize, lineHeight: 1, ...(turned ? { writingMode: "vertical-rl" } : {}) }}>
            <span ref={nameRef} data-card-name="true" data-fit-name={now.name} style={{ minWidth: 0, minHeight: 0, whiteSpace: nameStep.wrap ? "normal" : "nowrap", overflow: "hidden", ...(turned ? { maxWidth: nameLines(false) * nameSize } : { maxHeight: nameLines(wordless) * nameSize }), overflowWrap: nameStep.wrap && now.name < names.length - 1 ? "normal" : "anywhere" }}>
              {inside ? <NameLines face={f} /> : bareName(f)}
            </span>
            {!inside && <Plus face={f} />}
          </span>
        </div>
        {!bar && (
          <div
            className="display"
            style={{
              flex: "none",
              fontSize: "var(--fs-2xs)",
              lineHeight: 1.1,
              paddingBottom: 2,
              borderBottom: f.type === "habit" ? "var(--stroke) double var(--card-frame)" : f.type === "skill" ? "var(--stroke-hair) solid var(--card-frame)" : "none",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            {typeTag}
          </div>
        )}
        {pictured && (
          <div style={{ position: "relative", ...(wordless ? { flex: 1, minHeight: 0 } : { height: artH, flex: "none", marginBottom: bar ? (artH === 0 ? 1 : 6) : 0 }) }}>
            {/* Bare board until its picture has come: the card's own paper there was a white box. */}
            <div style={{ position: "absolute", inset: 0, overflow: "hidden", border: "var(--stroke-hair) solid var(--card-frame)", borderRadius: bar ? 2 : 0, background: "var(--form-under)" }}>
              <div style={{ position: "absolute", inset: 0 }}>
                <Art assetKey={`card/${f.card}`} act={props.act} within={props.trueSize === true ? { w, h: wordless ? h : artH } : undefined} />
              </div>
            </div>
            {marks !== undefined && <MissStamp marks={marks} size={stamp} />}
            {marks?.refused === true && <Stamp sym="refused" kind="hurt" tip={words("refused")} size={stamp} attrs={{ "data-refused-stamp": "true" }} />}
            {bar && (typeWord || props.temporary === true) && (
              // B3's type tag (compose.py card): level, centred on the window's foot, in the type's colour.
              // Regression (unit hermark-phone, mend r1): a reward's faces at 750 by 340 drew "attack" at 10.6 px.
              <span className="display enc-type-tag" style={props.textFloor === undefined ? BAR[f.type] : { ...BAR[f.type], fontSize: `max(var(--fs-2xs), ${(props.textFloor * PHONE.text) / PHONE.rules}px)` }}>
                {typeTag}
              </span>
            )}
          </div>
        )}
        {/* A Paired card keeps the PAIRED tab's strip at the text's foot, so the fit steps the text down rather than
            run it under the tab. Regression (2026-12-03, VERIFY-client-b defect 4): at 1280 Rough Up read "Apply 1
            EXPOS" with the tab over the rest. */}
        {!wordless && (
          <div ref={textRef} className="enc-text" data-words="rules" data-fit-text={textSize} data-fit-art={Math.max(0, art - grown)} style={{ fontSize: textSize, lineHeight: art === arts.length - 1 ? (paired ? PAIRED_LAST_LINE : ART_LAST_LINE) : art > grown ? 1.15 : 1.22, overflow: "hidden", flex: 1, minHeight: 0, textAlign: bar ? "center" : undefined, paddingBottom: paired ? PAIRED_TAB : 0, paddingInline: marked ? "4.5%" : undefined }}>
            {marked ? <DiffText was={props.was!.text} text={f.text} way={way} /> : <Words text={f.text} way={way} />}
          </div>
        )}
      </div>
      {paired && pictured && <PairedTab bottom={band + 6} size={narrow ? 13 : 15} />}
      {!junk && (
        <div className="enc-band" data-turned={turned ? "true" : undefined} data-tight={tight ? "" : undefined} style={{ height: band, ...(turned ? { left: pad, right: pad, bottom: pad } : {}) }}>
          {dead ? <DeadSymbols marks={marks!} size={symbolSize} /> : <Symbols symbols={f.symbols} struck={f.struck} was={props.was?.symbols} lit={props.lit} size={symbolSize} />}
          {props.foot !== undefined && !turned && <span className="enc-foot" style={{ fontSize: Math.max(14, ((props.textFloor ?? 0) * PHONE.text) / PHONE.rules) }}>{props.foot}</span>}
        </div>
      )}
    </div>
  );
}

/**
 * Rule 168's dead symbols on the band (ui-v2 D18): the symbols this turn's draw struck, faded, a red stroke through
 * each and the struck socket after them; under Rosa's Tab the wild it is spent as. Its words in a tooltip.
 */
export function DeadSymbols(props: { readonly marks: CardMarks; readonly size: number }) {
  const m = props.marks;
  const w = words("dead");
  const tip = useTip(m.deadSpendsWild ? { ...w, line: "It has no symbols this turn, but with Open Tab, spending it gives 1 wild. You can still play it." } : w);
  const s = props.size;
  return (
    <span {...tip} data-dead-symbols={m.dead.join(" ")} role="img" aria-label={`${w.title}: ${m.dead.join(" ")}`} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
      {m.dead.map((x, i) => (
        <span key={i} data-dead-symbol={x} style={{ position: "relative", display: "inline-flex", opacity: 0.45 }}>
          <Glyph glyph={{ set: "symbol", name: x }} size={s} />
        </span>
      ))}
      <span style={{ display: "inline-flex", color: "var(--hot)" }}>
        <Sym name="dead" size={s} />
      </span>
      {m.deadSpendsWild && <Glyph glyph={{ set: "symbol", name: "wild" }} size={s} />}
    </span>
  );
}

/**
 * A card on a run screen (a reward, the Fence): the face the hand draws, at the
 * hand's size scaled by the container's `--face-k`, so the card offered is the
 * card the player will hold, keyword tips included.
 */
export function ScaledCard(props: { readonly face: CardFaceView; readonly act: number; readonly was?: CardFaceView | undefined; readonly tips?: boolean; readonly tip?: boolean; readonly textFloor?: number | undefined; readonly foot?: ReactNode }) {
  const { w, h } = skin.card.wide;
  const el = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  // Its words are set for the size they are seen at.
  useLayoutEffect(() => {
    if (el.current !== null) setScale(Number.parseFloat(getComputedStyle(el.current).getPropertyValue("--face-k")) || 1);
  });
  return (
    <div ref={el} style={{ position: "relative", width: `calc(${w}px * var(--face-k, 1))`, height: `calc(${h}px * var(--face-k, 1))` }}>
      <div style={{ position: "absolute", left: 0, top: 0, transform: "scale(var(--face-k, 1))", transformOrigin: "0 0" }}>
        <Card face={props.face} act={props.act} w={w} h={h} tips={props.tips ?? true} tip={props.tip} was={props.was} textFloor={props.textFloor} scale={scale} foot={props.foot} />
      </div>
    </div>
  );
}
