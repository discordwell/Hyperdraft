// Her deck as her board turned over (docs/yard/only-skating/frame.md 4 and 5): every card she owns is a sticker on it, by
// kind, and on the tail is a dashed place for the next. On the wall of a won fight he sees what he has while he chooses;
// on a run's last page it lies on the kerb. A picture, never a control: the deck itself is opened from the bar. On the wall
// (`says`) each sticker says which card it is, and the dashed place what it is there for, as everything pointed at there does.

import type { CSSProperties } from "react";
import type { CardFaceView } from "../../../packages/core/src/index.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { wordsOf } from "../../../packages/shell/src/ui/card/faces.ts";
import { cardPage } from "../../../packages/shell/src/wiki/pages.ts";
import { PicturePlus, faceTitle } from "./card-plus.tsx";
import type { Kind } from "./shape.tsx";
import { KINDS } from "./shape.tsx";
import { pinnedOf } from "./signs.tsx";
import { askew, cutCorner, cutKinds, cutLine, cutPath } from "./stickers.ts";
import { faceOf } from "./table.tsx";

export type Owned = CardFaceView & { readonly uid: number };

/** The picture's height to its width (skin/frameshots.ts, printed 1400 by 271). */
export const BOARD_HIGH = 271 / 1400;
/** Where things lie on it, in shares of its width: a sticker's size, the wood between the trucks, how tall that is, the tail's place. */
const ON = { w: 0.0993, h: 0.0632, from: 0.205, to: 0.795, deck: 0.152, tail: { x: 0.876, w: 0.089, h: 0.0567 } } as const;
/** From this many cards on they stand in three rows. */
const THREE_ROWS = 21;
/** Next to each other they keep this much of a sticker between them, and each second row starts this much further in. */
const PITCH = 1.1, IN = 0.15;

const kindsOf = (c: Owned): readonly Kind[] => cutKinds(pinnedOf(faceOf(c).pinned ?? "").symbols);
/** By kind: those that lay nothing first, then the page's order of kinds, the same cards side by side. */
const order = (kinds: readonly Kind[]): number => (kinds.length === 0 ? 0 : 1 + KINDS.indexOf(kinds[0]!) * 4 + kinds.length);

type Place = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** Where `n` stickers lie between the trucks, in shares of the board's width from its middle line. */
function places(n: number): readonly Place[] {
  const rows = n >= THREE_ROWS ? 3 : n > 5 ? 2 : 1, each = Math.ceil(n / rows), wide = ON.to - ON.from;
  const pitch = each < 2 ? 0 : Math.min(ON.w * PITCH, (wide - ON.w * (1 + (rows > 1 ? IN : 0))) / (each - 1));
  const down = rows === 1 ? 0 : (ON.deck - ON.h) / (rows - 1), room = rows === 2 ? Math.min(down, ON.h * 1.12) : down;
  const left = ON.from + (wide - ON.w * (1 + (rows > 1 ? IN : 0)) - pitch * (each - 1)) / 2;
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / each);
    return { x: left + (i % each) * pitch + (row % 2 === 1 ? ON.w * IN : 0), y: (row - (rows - 1) / 2) * room - ON.h / 2, w: ON.w, h: ON.h };
  });
}

/** Where the free place on its tail is, on a board `wide` px, with a little round it. */
export function freePlace(wide: number): CSSProperties {
  const { x, w, h } = ON.tail, round = 5;
  return { position: "absolute", left: x * wide - round, top: (wide * BOARD_HIGH - h * wide) / 2 - round, width: w * wide + 2 * round, height: h * wide + 2 * round };
}

/** `next`: the kinds of the sticker pointed at, whose cut the dashed place takes (none of them: a square one), or the card she has chosen, which lies there before it is hers. `null`: nothing is offered, and the last card she took lies there. */
export function HerBoard(props: { readonly deck: readonly Owned[]; readonly wide: number; readonly next: readonly Kind[] | Owned | null; readonly says?: boolean; readonly style?: CSSProperties }) {
  const { deck, wide, next, says = false } = props, One = says ? SaysItself : Stuck, high = Math.round(wide * BOARD_HIGH), px = (n: number) => Math.round(n * wide * 10) / 10;
  // What she started with fills the board between the trucks; the tail is for what she took.
  const taken = next === null && deck.length > 10 ? deck.reduce((a, b) => (b.uid > a.uid ? b : a)) : null;
  const laid = deck.filter((c) => c !== taken).map((c) => ({ c, kinds: kindsOf(c) })).sort((a, b) => order(a.kinds) - order(b.kinds) || (a.c.card as string).localeCompare(b.c.card as string) || a.c.uid - b.c.uid);
  const at = places(laid.length), tail: Place = { x: ON.tail.x, y: -ON.tail.h / 2, w: ON.tail.w, h: ON.tail.h };
  // How much of the `i`th is seen: the next one in its row lies over the rest of it.
  const seen = (i: number): number => { const p = at[i]!, q = at[i + 1]; return px(q !== undefined && q.y === p.y ? Math.min(p.w, q.x - p.x) : p.w); };
  const lies = (p: Place, uid: number): CSSProperties => ({ position: "absolute", left: px(p.x), top: px(p.y) + high / 2, width: px(p.w), height: px(p.h), rotate: `${askew(uid) * 2.4}deg` });
  return (
    <div data-her-board="" {...(says ? {} : { "aria-hidden": true })} style={{ position: "relative", width: wide, height: high, flex: "none", pointerEvents: "none", ...props.style }}>
      <Art artKey="thing/her_board" w={wide} h={high} fit="fill" />
      {laid.map(({ c, kinds }, i) => (
        <One key={c.uid} card={c} kinds={kinds} w={px(ON.w)} h={px(ON.h)} seen={seen(i)} style={lies(at[i]!, c.uid)} />
      ))}
      {taken !== null && <One card={taken} kinds={kindsOf(taken)} w={px(tail.w)} h={px(tail.h)} style={lies(tail, taken.uid)} />}
      {next !== null && "card" in next && <One key={next.card} card={next} kinds={kindsOf(next)} w={px(ON.w)} h={px(ON.h)} style={{ ...lies({ x: tail.x + (tail.w - ON.w) / 2, y: -ON.h / 2, w: ON.w, h: ON.h }, 3), animation: "skate-sticks var(--grab) ease-out" }} attrs={{ "data-next-sticker": "" }} />}
      {next !== null && !("card" in next) && (
        <svg data-next-sticker="" width={px(tail.w)} height={px(tail.h)} style={{ ...lies(tail, 3), overflow: "visible" }}>
          <path d={cutLine(next, px(tail.w), px(tail.h))} fill="none" stroke="var(--game-ink)" strokeWidth={Math.max(1.5, wide / 380)} strokeDasharray={`${wide / 170} ${wide / 240}`} strokeLinejoin="round" />
        </svg>
      )}
      {next !== null && !("card" in next) && says && <FreePlace style={freePlace(wide)} />}
    </div>
  );
}

/** What the dashed place is there for, on it. */
function FreePlace(props: { readonly style: CSSProperties }) {
  const tip = useTip({ title: "Your deck", line: "Each sticker is a card of yours. The one you take goes here." }, { focusable: false });
  return <span {...tip} data-free-place="" style={{ ...props.style, pointerEvents: "auto" }} />;
}

type Sticker = { readonly card: Owned; readonly kinds: readonly Kind[]; readonly w: number; readonly h: number; /** How much of its width no other lies over, where one does. */ readonly seen?: number; readonly style: CSSProperties; readonly attrs?: object };
/** One that says which card it is, pointed at. */
function SaysItself(props: Sticker) {
  const face = faceOf(props.card), name = faceTitle(face), tip = useTip({ title: name, line: wordsOf(face) }, { focusable: false, page: cardPage(face) });
  return <Stuck {...props} style={{ ...props.style, pointerEvents: "auto" }} attrs={{ ...props.attrs, ...tip, role: "img", "aria-label": name }} />;
}
/**
 * A small sticker: the card's picture in its cut, with its rarity's edge. A fixed card's + is in the corner of what is seen
 * of it. Regression (played by hand, 2026-12-27): it was in the sticker's own corner, under the next one, and two fixed
 * cards were taken for cards that still could be.
 */
function Stuck(props: Sticker) {
  const { w, h, kinds } = props, face = faceOf(props.card), cut = cutPath(kinds), edge = Math.max(1, w * 0.018);
  const layer = (inset: string, background: string): CSSProperties => ({ position: "absolute", inset, background, clipPath: cut });
  return (
    <span data-stuck={props.card.card} {...props.attrs} style={{ ...props.style, containerType: "inline-size" }}>
      <span style={{ ...layer("0", "var(--game-ink)"), translate: `0 ${edge * 1.4}px`, opacity: 0.55 }} />
      <span style={layer("0", face.rarity === "uncommon" || face.rarity === "rare" ? `var(--rarity-${face.rarity})` : "var(--game-bone)")} />
      <span style={layer(`${edge}px`, "var(--game-ink)")}>{face.art !== null && <Art artKey={face.art} w={Math.round(w)} h={Math.round(h)} fit="cover" style={{ width: "100%", height: "100%" }} />}</span>
      {face.upgraded && <PicturePlus h={h} style={{ right: w - (props.seen ?? w), top: kinds.length === 0 ? 0 : cutCorner(kinds) * w }} />}
    </span>
  );
}
