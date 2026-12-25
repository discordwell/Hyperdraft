// The kinds of trick as a card tells them: by the very signs the line's strip counts them with. Before each word of its
// rule that names a kind stands that kind's sign. What it lays on the line is seen by its cut (stickers.ts), and where that is
// more than one, by as many signs in its picture's corner while they leave the picture to be seen, so what a card is need never be looked up (table.tsx `faceOf`,
// skin.tsx `card.pinned`).
//
// What a card adds is a number at the end of its name's strip, as the sticker of it on the kerb wears it: a trick's in the
// gold of the multiplier that takes it, a plain card's in bone, for it goes on after. A stranger (2026-12-23) read "+6 to
// the line." on both sorts and reckoned 26 where the game made 20; of eight readers shown five ways with not a word of
// help, those who saw the number so put every card on its right side of the times. Nothing else written or drawn on a card
// is in either ink (the owner's, 2026-12-23), and the pointer on the number says which of the two it is: "+4 is white, +2
// yellow" (the owner, 2026-12-23) are two things.
//
// What a card takes besides its cost stands beside that cost wherever its words don't: on the lower edge of its picture, in
// the red of whatever gets worse for her, a minus before it (mechanics/line/glance.ts `takes`). A stranger (2026-12-22)
// missed a card's price where a phone's face ended in "…".

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef } from "react";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useCardPart } from "../../../packages/shell/src/ui/Words.tsx";
import { icons } from "./skin/flat.ts";
import { WORSE_INK } from "./num.tsx";
import type { GlyphName, Kind } from "./shape.tsx";
import { KINDS, TERM, kindGlyph } from "./shape.tsx";
import type { Said, Take, TakeOf } from "../mechanics/line/glance.ts";
import { STICKER } from "./skin/inks.ts";
import { cutName } from "./stickers.ts";

/** Past this many a card's signs are each drawn once, with how often after it ("Four spins"). */
const MOST = 3;

/** What stands on a card's plate of signs: each sign as often as it is laid, or past `MOST` of them each kind once and how often after it, said once where that is the same of all ("two of each kind"). */
export function plateOf(all: readonly Kind[]): readonly { readonly kinds: readonly Kind[]; readonly n: number }[] {
  if (all.length <= MOST) return [{ kinds: all, n: 1 }];
  const each = [...new Set(all)].map((k) => ({ kinds: [k], n: all.filter((x) => x === k).length }));
  return each.every((e) => e.n === each[0]!.n) ? [{ kinds: each.flatMap((e) => e.kinds), n: each[0]!.n }] : each;
}

/**
 * How large a plate `wide` px wide is drawn in its picture, from its right corner, so that it ends before the left one.
 * Regression (played by thumb in the shop, 2026-12-24): Say Your Prayers+ lays two of each of the four kinds, and its
 * plate hung out over the card beside it, "hand ×2" on a card that lays no hand trick.
 */
export const plateScale = (wide: number, picture: number): number => (wide <= 0 ? 1 : Math.min(1, Math.max(0, picture - 4 * INSIDE) / wide));

/** A card's own points: how many, and whether they go on after the multiplier. `now`: a fix makes them so. `up`: the fight has raised them past what the card is worth by itself, and by what. `down`: it counts for less than the whole of itself, and why. */
type Points = Pick<Said, "n" | "plain"> & { readonly now?: boolean; readonly up?: string; readonly down?: string };

/** What `CardFace.pinned` says for a card that lays these on the line, adds these points and takes these from her; nothing for one that names no kind at all, adds none and takes nothing. */
export const signsPinned = (symbols: readonly Kind[], text: string, points: Points | null, takes: readonly Take[] = []): string | undefined =>
  symbols.length > 0 || points !== null || takes.length > 0
    ? [...symbols, ...(points === null ? [] : [`${points.plain ? PLAIN : LINE}${points.n}${points.now === true ? NOW : ""}${points.up === undefined ? "" : `${RAISED}${encodeURIComponent(points.up)}`}${points.down === undefined ? "" : `${LOWERED}${encodeURIComponent(points.down)}`}`]), ...takes.map((t) => `${TAKES}${t.of}:${t.n ?? ""}`)].join(" ")
    : KIND_SAID.test(text) ? "" : undefined;
const PLAIN = "plain:", LINE = "line:", NOW = ":now", RAISED = ":up=", LOWERED = ":down=", TAKES = "takes:";
/** `signsPinned` read back. */
export function pinnedOf(pinned: string): { readonly symbols: readonly Kind[]; readonly points: Points | null; readonly takes: readonly Take[] } {
  const all = pinned.split(" ").filter((x) => x !== ""), own = all.find((x) => x.startsWith(PLAIN) || x.startsWith(LINE));
  const [rest, down] = own?.split(LOWERED) ?? [], [said, up] = rest?.split(RAISED) ?? [];
  const takes = all.filter((x) => x.startsWith(TAKES)).map((x): Take => { const [, of, n] = x.split(":"); return { of: of as TakeOf, n: n === "" ? null : Number(n) }; });
  return { symbols: all.filter((x) => x !== own && !x.startsWith(TAKES)) as Kind[], points: own === undefined ? null : { n: Number(own.split(":")[1]), plain: own.startsWith(PLAIN), ...(said!.endsWith(NOW) ? { now: true } : {}), ...(up === undefined ? {} : { up: decodeURIComponent(up) }), ...(down === undefined ? {} : { down: decodeURIComponent(down) }) }, takes };
}
/** A face as a fix of the card it was: its new words are marked by the frame, and its number here where that is new. */
export function fixedFrom(was: CardFace, face: CardFace): CardFace {
  const [a, b] = [was, face].map((f) => pinnedOf(f.pinned ?? "")) as [ReturnType<typeof pinnedOf>, ReturnType<typeof pinnedOf>];
  const now = b.points !== null && (a.points?.n !== b.points.n || a.points.plain !== b.points.plain);
  return { ...face, was: { text: was.text, cost: was.cost }, ...(now ? { pinned: signsPinned(b.symbols, "", { ...b.points!, now }, b.takes) ?? "" } : {}) };
}
/**
 * The face of a card whose trick would score nothing now: 0 where its points stand, on its foot and on its name's strip.
 * Regression (played by thumb in the Reading Room, 2026-12-24): its foot went on saying +11, and a small "0" over the 1 of its
 * cost was read as "costs nothing".
 */
export function scoringNothing(face: CardFace): CardFace {
  const { symbols, points, takes } = pinnedOf(face.pinned ?? "");
  const marks = face.marks?.map((row) => row.map((m) => (m.text?.startsWith("+") === true ? { ...m, text: "+0" } : m)));
  return { ...face, ...(marks === undefined ? {} : { marks }), ...(points === null ? {} : { pinned: signsPinned(symbols, "", { n: 0, plain: points.plain }, takes) ?? "" }) };
}
/** The face of a card that counts for less than the whole of itself (`why`: line/stale.ts `againLine`): its points paler where they stand. */
export function countingLess(face: CardFace, why: string): CardFace {
  const { symbols, points, takes } = pinnedOf(face.pinned ?? "");
  return points === null ? face : { ...face, pinned: signsPinned(symbols, "", { ...points, down: why }, takes) ?? "" };
}
/** A number the fight has raised, and one it has lowered, each in the frame's own ink for one that is more or less than what is printed (the shell's `.card-now`). */
const MORE_INK = "var(--now-more, var(--focus))";
const LESS_INK = (own: string): string => `var(--now-less, color-mix(in srgb, ${own} 55%, transparent))`;
const KIND_SAID = /\b(spin|grind|hand trick|flip)s?\b/i;

/** The sign before a kind's word, drawn by the word itself, so the two are never on two lines and the rule's text stays the text. */
const beforeWords = (): string =>
  KINDS.map((k) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -14 28 28"><path fill-rule="evenodd" d="${icons[k]}" fill="${STICKER.ink[k]}"/></svg>`;
    return `.card-text [data-term="${TERM.kind[k]}"]::before { background-image: url("data:image/svg+xml,${encodeURIComponent(svg)}"); }`;
  }).join("\n") +
  // A raised number is as green on the card's paper as on its strip, and as dark as paper needs.
  "\n.card-text, [data-card-marks] { --now-more: color-mix(in srgb, var(--focus) 38%, #0c2119); }" +
  `\n${KINDS.map((k) => `.card-text [data-term="${TERM.kind[k]}"]`).join(", ")} { white-space: nowrap; }` +
  `\n${KINDS.map((k) => `.card-text [data-term="${TERM.kind[k]}"]::before`).join(", ")} { content: ""; display: inline-block; width: 1.25em; height: 1.25em; margin-right: 0.16em; vertical-align: -0.28em; background-size: contain; background-repeat: no-repeat; }`;

const PLATE: CSSProperties = { position: "absolute", display: "inline-flex", alignItems: "center", gap: 2, padding: "2px 3px", background: "var(--game-ink)", color: "var(--game-bone)", borderRadius: 4, lineHeight: 1, pointerEvents: "none" };

/** How far inside its picture's corner the plate stands, in px. */
const INSIDE = 3;

/** The share of its picture a plate may lie on where the words under it show the same signs. */
const LIES_ON = 1 / 7;
/** Whether the words of this card show a sign for each of these kinds (`beforeWords`). */
const wordsShow = (card: HTMLElement | null, kinds: readonly Kind[]): boolean => kinds.every((k) => card?.querySelector(`.card-text [data-term="${TERM.kind[k]}"]`) != null);

const TAKE_GLYPH: Readonly<Record<TakeOf, GlyphName>> = { health: "health", coin: "gold", grip: "grip", block: "guard", cards: "discard", energy: "energy", debt: "debt", junk: "junk" };
/** What comes to her with the card: she has more of it, so no minus stands before it. */
const COMES: ReadonlySet<TakeOf> = new Set(["debt", "junk"]);

/**
 * What a card takes, a plate each: "−3" and a heart, a minus and her Block where it is all of it, and what comes to her by
 * its picture alone, more than one with how many. As large as the words round them, and set close inside
 * `[data-close]` (stickers.ts).
 */
export function TakeMarks(props: { readonly takes: readonly Take[] }) {
  return props.takes.map(({ of, n }) => (
    <span key={of} aria-hidden="true" data-takes={`${of}:${n ?? "all"}`} className="display" style={{ ...PLATE, position: "static", gap: 1, padding: "1px 3px", color: WORSE_INK, whiteSpace: "nowrap" }}>
      {!COMES.has(of) && `\u2212${n ?? ""}`}
      <Glyph name={TAKE_GLYPH[of]} size={14} style={{ width: "0.95em", height: "0.95em" }} />
      {COMES.has(of) && n !== null && n > 1 && `\u00d7${n}`}
    </span>
  ));
}

/**
 * Its number on its name's strip and its signs and its price on its picture, where the two stand now: whoever gives the
 * picture more of the card after that asks again (hand-face.tsx).
 */
export function placeSigns(card: HTMLElement): void {
  const [bar, picture, number, plate, price] = [".card-bar", ".card-window", ":scope > [data-card-points]", ":scope > [data-card-signs]", ":scope > [data-card-takes]"].map((q) => card.querySelector<HTMLElement>(q));
  const topOf = (el: HTMLElement): number => el.offsetTop + ((el.offsetParent as HTMLElement | null)?.offsetTop ?? 0);
  // Before the plate: the name is fitted to the room the number leaves it (stickers.ts `--points`), and the strip of a card with no words to its height.
  if (number != null) {
    number.style.visibility = bar == null ? "hidden" : "";
    if (bar != null) {
      bar.style.setProperty("--points", `${number.offsetWidth}px`);
      bar.style.setProperty("--points-high", `${number.offsetHeight}px`);
      number.style.top = `${topOf(bar) + (bar.offsetHeight - number.offsetHeight) / 2}px`;
    }
  }
  for (const el of [plate, price]) {
    if (el == null) continue;
    const hides = picture == null ? 1 : (el.offsetHeight * el.offsetWidth) / (picture.offsetHeight * picture.offsetWidth);
    const holds = picture != null && picture.offsetHeight >= el.offsetHeight + INSIDE && (hides <= LIES_ON || !wordsShow(card, (el.dataset["cardSigns"] ?? "").split(" ") as Kind[]));
    el.style.visibility = holds || el === price ? "" : "hidden";
    if (picture != null && el === plate) el.style.scale = String(plateScale(el.offsetWidth, picture.offsetWidth));
    if (picture != null) el.style.top = `${topOf(picture) + picture.offsetHeight - el.offsetHeight - INSIDE}px`;
  }
}

/**
 * The cut of a card `h` px high, and its signs where it lays more than one, in the lower corner of its picture. Where the
 * picture is low and the card's words show the same signs, they stand in the words alone: a plate over a low picture hides
 * her, to say again what is said a line below.
 */
export function CardSigns(props: { readonly pinned: string; readonly h: number; /** The cut alone: its number and its signs stand elsewhere on the card. */ readonly cutOnly?: boolean }) {
  const { symbols: all, points, takes } = pinnedOf(props.pinned);
  const plate = useRef<HTMLSpanElement>(null);
  const price = useRef<HTMLSpanElement>(null);
  const number = useRef<HTMLSpanElement | null>(null);
  const cut = useRef<HTMLSpanElement>(null);
  // The card fits itself as it is laid out, and is drawn again for each step: its strip and its picture are found after each.
  useLayoutEffect(() => {
    const card = (number.current ?? plate.current ?? price.current)?.closest<HTMLElement>(".card") ?? null;
    if (card !== null) placeSigns(card);
  });
  // On a narrow card and on a phone they stand among what the card gives (the frame's marks), raised there as here.
  const raised = points?.up !== undefined, lowered = points?.down !== undefined;
  useLayoutEffect(() => {
    for (const el of cut.current?.closest(".card")?.querySelectorAll<HTMLElement>("[data-card-marks] *") ?? []) if (el.childElementCount === 0 && el.textContent?.startsWith("+") === true) el.style.color = lowered ? LESS_INK("currentColor") : raised ? MORE_INK : "";
  });
  const px = Math.max(14, Math.min(28, Math.round(props.h * 0.11)));
  const tip = useCardPart(points === null ? { title: "", line: "" } : { title: `+${points.n} ${points.plain ? "damage" : "to the line"}`, line: `${[points.down, points.up].filter((x) => x !== undefined).map((x) => `${x} `).join("")}${points.plain ? "The multiplier doesn't touch it." : "It is multiplied when you land."}` });
  return (
    <>
      <style href="skate-kind-signs" precedence="default">
        {beforeWords()}
      </style>
      <span ref={cut} hidden data-cut={cutName(all)} />
      {points !== null && props.cutOnly !== true && (
        <span {...tip} ref={(el) => { number.current = el; tip.ref(el); }} role="img" aria-label={`+${points.n} ${points.plain ? "damage" : "to the line"}`} data-card-points={points.plain ? "plain" : "line"} {...(lowered ? { "data-lowered": "" } : raised ? { "data-raised": "" } : {})} className="display" style={{ position: "absolute", top: 0, lineHeight: 1, fontSize: Math.max(18, Math.min(30, Math.round(props.h * 0.14))), color: ((own) => (lowered ? LESS_INK(own) : raised ? MORE_INK : own))(points.plain ? "var(--game-bone)" : "var(--game-spin)"), ...(points.now === true ? { borderBottom: "2px solid var(--focus)" } : {}) }}>
          +{points.n}
        </span>
      )}
      {takes.length > 0 && props.cutOnly !== true && (
        <span ref={price} data-card-takes="" style={{ position: "absolute", left: 5, top: 0, alignItems: "flex-end", gap: 2, fontSize: 15, pointerEvents: "none" }}>
          <TakeMarks takes={takes} />
        </span>
      )}
      {all.length > 1 && props.cutOnly !== true && (
        <span ref={plate} aria-hidden="true" data-card-signs={all.join(" ")} className="display" style={{ ...PLATE, background: "var(--game-tape)", color: "var(--game-tape-ink)", right: (props.h < 160 ? 5 : 7) + INSIDE, top: Math.round(28 + props.h * 0.09), fontSize: Math.round(px * 0.85), transformOrigin: "100% 100%", whiteSpace: "nowrap" }}>
          {plateOf(all).map(({ kinds, n }) => (
            <span key={kinds.join()} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
              {kinds.map((k, i) => (
                <Glyph key={i} name={kindGlyph(k)} size={px} />
              ))}
              {n > 1 && `×${n}`}
            </span>
          ))}
        </span>
      )}
    </>
  );
}
