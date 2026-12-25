// A card as every page of Delve draws it: the shell's card, with the still of its own act in its window (skin/stills.ts).
// Until the still is there the window shows the ground it will stand on with the card's sign large on it, and the still
// fades in over both; the sign stands on the card's own face only where nothing can draw a still.

import type { CSSProperties, ComponentProps, ReactNode } from "react";
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Card as ShellCard } from "../../../packages/shell/src/ui/card/Card.tsx";
import { plusesOf } from "../../../packages/shell/src/ui/card/name.ts";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import { glyphs } from "./glyphs.tsx";
import type { OnFace } from "./reckon.ts";
import { largerOn } from "./reckon.ts";
import type { GlyphName } from "./shape.tsx";
import { INK, tone } from "./skin.tsx";
import { BEHIND, UNDER, jobOf, type Job } from "./skin/still.ts";
import { cached } from "./skin/voxels.ts";
import type { When } from "./skin/asked.ts";
import { askStill, onStill, stillComes, stillKey, stillOf, stillSize } from "./skin/stills.ts";

/**
 * The most a page of offered cards waits for their pictures, in ms (2026-12-22, as asked: "the page waits for it at most
 * 300 ms and fades it in"), and what a picture that came late fades in over (2026-12-23, as asked: "its window must look
 * meant and not empty: the ground with the card's own sign large in it, and the picture comes in within 120 ms once it is
 * there, never with a jump of the card's height").
 */
export const WAITS = 300, FADES = 120;

/** On what holds cards offered: they come once every one of them has its picture, or after `WAITS`. */
export const OFFERS = { "data-offers": "" } as const;

/** The ground of a picture still to come, in the bands `still.ts` draws behind her. */
const under = ([sky, low, far, floor]: (typeof BEHIND)[Job]): string => `linear-gradient(${sky} 38%, ${tone(sky, 1)} 38% 64%, ${low} 64% 74%, ${far} 74% 88%, ${floor} 88%)`;

/**
 * Every still in whole cells, cut as it was set (still.ts `UNDER`), on the pages the shell draws too (the wiki, a card
 * held in a drag). The frame states it (frame/frame.tsx).
 */
export const STILL_CSS = `[data-art^="card/"] { image-rendering: pixelated; object-position: 50% ${100 * (1 - UNDER)}%; }
.card-window > [data-art^="card/"] { position: absolute; inset: 0; }
${(Object.keys(BEHIND) as Job[]).map((job) => `[data-still-job="${job}"] .card-window, .still[data-still-job="${job}"] { background: var(--still-sign, none) 50% 50% / auto 72% no-repeat, ${under(BEHIND[job])}; }`).join("\n")}
@keyframes still-in { from { opacity: 0; } }
@keyframes still-wait { from, to { opacity: 0; } }
[data-still="in"] [data-art^="card/"] { animation: still-in ${FADES}ms ease-out; }
[data-offers]:has([data-still="coming"]) { animation: still-wait ${WAITS}ms; }`;

/** A card's sign as its window wears it over that ground (`STILL_CSS`), by its glyph's name. */
const signOf = cached(80, (glyph) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" color="${INK.paper}">${glyphs[glyph as GlyphName].svg}</svg>`)}")`);

/** A raised card's pluses behind its name, wherever that stands off a whole face (the shell's `CardFace.plus`), in the ink every one has (`PLUS_CSS`): a forge's red, for the corner beside it has its rarity's. */
export const PLUS_CSS = `[data-plus] { color: ${INK.dress}; }`;
export const Pluses = (props: { readonly of: Pick<CardFace, "upgraded" | "plus">; readonly px?: number }): ReactNode => (plusesOf(props.of) === "" ? null : <span data-plus="true" style={props.px === undefined ? undefined : { fontSize: props.px, lineHeight: 0 }}>{plusesOf(props.of)}</span>);

/** The least a window is cut to by its card's words and still holds a picture, in px. */
const LEAST = 14;

/** What a card shows of its picture: the art's key, null where it wears its sign, and, for one that was not there when the card came, what the page's styles read (`STILL_CSS`). */
type Pictured = { readonly art: string | null; readonly attrs: Readonly<Record<string, string>> };

/** The screen's own pixels to one of the page's. */
export const usePixels = (): number => pixelsOf(useDesignBox());
/** A cell of what the frame round every page is drawn in (frame/frame.tsx), whole pixels of the screen. */
export const frameCell = (px: number, phone: boolean): number => Math.max(1, Math.round((phone ? 1.35 : 1.9) * px)) / px;
export const pixelsOf = (box: { readonly scale: number } | null): number => (box?.scale ?? 1) * (typeof devicePixelRatio === "number" ? devicePixelRatio : 1);

/** `card`'s picture for a window `w` by `h` of the page's px, null before it is laid out: the last one made of the card at another size until its own is there. `ahead`: cards to draw at this size once there is time. */
function useStill(card: string | undefined, at: { readonly w: number; readonly h: number } | null, when: When = "now", ahead?: string): Pictured {
  const px = usePixels(), low = at !== null && at.h < LEAST;
  const size = at === null || low ? null : stillSize(at.w * px, at.h * px);
  const key = size === null || card === undefined ? null : stillKey(card, size);
  const art = key ?? `card/${card ?? ""}`, read = () => stillOf(art) ?? (card !== undefined && stillComes(card) ? "coming" : "none");
  const now = useSyncExternalStore(onStill, read, read);
  const came = useRef<{ readonly card: string | undefined; readonly late: boolean } | null>(null);
  if (came.current?.card !== card) came.current = { card, late: now === "coming" };
  useEffect(() => {
    if (key !== null) askStill(key, when);
  }, [key, when]);
  useEffect(() => {
    if (size !== null && ahead !== undefined) for (const id of ahead.split(" ")) askStill(stillKey(id, size), "later");
  }, [size, ahead]);
  return {
    art: low || now === "none" ? null : art,
    attrs: low || now === "none" || card === undefined || !came.current!.late ? {} : { "data-still": now === "coming" ? "coming" : "in", "data-still-job": jobOf(card) },
  };
}

/**
 * Has the pictures of `cards` drawn at about the size they will be asked for, before any card he does not hold. Regression (a hand by finger, 2026-12-23):
 * a phone's tabs show no picture, so the first press on a card showed its face with an empty window.
 */
export function useStillsAhead(cards: readonly string[], w: number, h: number): void {
  const px = usePixels(), all = cards.join(" ");
  useEffect(() => {
    if (all !== "") for (const id of new Set(all.split(" "))) if (stillOf(`card/${id}`) === null) askStill(stillKey(id, stillSize(w * px, h * px)), "next");
  }, [all, w, h, px]);
}

/** A card's face set before its page comes (the shell's FacesAhead.tsx), where nobody sees it: its picture waits behind the page's own. */
export const CardAhead = (props: ComponentProps<typeof ShellCard>): ReactNode => <Card {...props} when="next" />;

/** No cards: one that is read by itself. */
export const ALONE: readonly OnFace[] = [];
const Row = createContext(ALONE);
/**
 * Cards that stand in one row or list, each as it is drawn there. For a player who has the text larger than normal they are
 * all read at one size, as large as the wordiest of them has room for (reckon.ts `grown`).
 */
export const Together = (props: { readonly faces: readonly OnFace[]; readonly children: ReactNode }) => <Row.Provider value={props.faces}>{props.children}</Row.Provider>;
/** Where a card is held up to be read, so by itself, over the row it is of. */
const HELD_UP: ReadonlySet<string | undefined> = new Set(["peek", "sheet"]);

/**
 * `ahead`: the ids of the cards that may come to this one's place, a space between them, pictured once the page's own are. `when`: how soon its own picture is wanted.
 * `among`: the cards it is read with, where they are others than its row's. One with `reads` of its own has them as large already as the player has the text.
 */
export function Card(props: ComponentProps<typeof ShellCard> & { readonly ahead?: string; readonly when?: When; readonly among?: readonly OnFace[] | undefined }) {
  const { ahead, when, among, ...card } = props, at = useRef<HTMLSpanElement>(null), row = useContext(Row), larger = useTextFactor(), phone = useForm() === "phone";
  const by = among ?? (HELD_UP.has(card.zone) ? ALONE : row);
  const reads = useMemo(() => card.reads ?? (larger <= 1 ? undefined : largerOn(card, by, larger, phone)), [card.reads, card.face, card.w, card.h, card.short, card.wordsClear, by, larger, phone]);
  const [size, setSize] = useState<{ readonly w: number; readonly h: number } | null>(null);
  // The window is as tall as the card's words leave it (the shell's `fitText`), so its picture is made for what it is.
  useLayoutEffect(() => {
    const pic = at.current?.querySelector<HTMLElement>(".card-window");
    if (pic == null) return;
    const read = () => setSize((was) => (was?.w === pic.offsetWidth && was.h === pic.offsetHeight ? was : { w: pic.offsetWidth, h: pic.offsetHeight }));
    read();
    const seen = new ResizeObserver(read);
    seen.observe(pic);
    return () => seen.disconnect();
  }, []);
  const { art, attrs } = useStill(card.face.id, size, when, ahead);
  return (
    <span ref={at} {...attrs} style={{ display: "contents", ...("data-still" in attrs && card.face.glyph !== null ? { "--still-sign": signOf(card.face.glyph) } : {}) } as CSSProperties}>
      <ShellCard {...card} reads={reads} face={{ ...card.face, art }} />
    </span>
  );
}

/**
 * A card's picture by itself, `w` by `h`: on the forge's tile, a phone's block and a phone's hand. Regression (2026-12-23,
 * the forge at 1728 by 934): its row had no height of its own, so the picture stood 64 high in a box of 52, over the name.
 */
export function Still(props: { readonly card: string; readonly w: number; readonly h: number; readonly sign: ReactNode }) {
  const { art, attrs } = useStill(props.card, props);
  return art === null ? props.sign : (
    <span className="still" {...attrs} style={{ display: "grid", gridTemplate: "100% / 100%", placeItems: "center", width: props.w, height: props.h }}>
      {"data-still" in attrs && <span style={{ gridArea: "1/1" }}>{props.sign}</span>}
      <Art artKey={art} w={props.w} h={props.h} fit="cover" style={{ gridArea: "1/1", position: "relative" }} />
    </span>
  );
}
