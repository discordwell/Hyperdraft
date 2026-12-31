// What moves in the good ending's pictures. The owner, 2026-12-31 (BRIEF 5.266), kept as he said it: "And I NEVER fall (four
// words, four panels, showing her ship swooping through some absolutely ridiculous incoming fire, just barely getting through but
// completely untouched"; and the Emperor "is all skeletal on the golden throne but he's still doing the little fist-bump wiggle".
//
// The four panels are four pictures (`strip/never-1` to `-4`), each with its word on it. Each comes down over the whole page, so
// that it is seen large, and the last then draws back into its corner: the four stand side by side, cut aslant, as a page of a
// comic. Nothing waits for a press. A hand that wiggles is painted twice more over its picture (`wiggle/<picture>/open` and
// `/again`, clear but for the hands), and the second comes and goes over the first.

import type { CSSProperties, ReactNode } from "react";
import type { MotionLevel, SoundAsk } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { art, SCENE_MIDDLE } from "./art.tsx";
import { CURVE } from "./pace.ts";
import { COSTS } from "./skin/palette.ts";
import { scenePictureKey } from "./slice.tsx";

type Size = { readonly w: number; readonly h: number };
type Corner = readonly [number, number];
type Panel = { readonly word: string; readonly is: readonly [Corner, Corner, Corner, Corner]; readonly high: number; readonly left: number; readonly foot: number; readonly from: number; readonly at: string };

/**
 * Each panel's corners on the finished page, in shares of it; how high its word is, how far from its left edge and its foot, in
 * shares of the panel; when it comes, in ms (NEVER stands longest); and which of its picture it shows where it cannot show all. No word lies on her face or on the men who duck.
 */
const NEVER: readonly Panel[] = [
  { word: "And", is: [[0, 0], [0.46, 0], [0.425, 0.455], [0, 0.49]], high: 0.24, left: 0.05, foot: 0.13, from: 150, at: "50% 40%" },
  { word: "I", is: [[0.467, 0], [1, 0], [1, 0.41], [0.432, 0.4545]], high: 0.24, left: 0.035, foot: 0.08, from: 850, at: "50% 50%" },
  { word: "NEVER", is: [[0, 0.505], [0.6, 0.458], [0.64, 1], [0, 1]], high: 0.33, left: 0.02, foot: 0.06, from: 1550, at: "50% 25%" },
  { word: "fall.", is: [[0.607, 0.4575], [1, 0.4265], [1, 1], [0.647, 1]], high: 0.22, left: 0.63, foot: 0.67, from: 2950, at: "50% 20%" },
];
/** How long the last has the whole page to itself, and how long it takes to draw back. */
const ALONE = 1200, BACK = 380, DOWN = 150, WHOLE_PAGE = "polygon(0% 0%,100% 0%,100% 100%,0% 100%)";
const STRIP = scenePictureKey("a4-free", 5);
/** The pictures whose hands wiggle, and when they begin: at the throne once the two fists have met, in the hall behind her at once. */
const HANDS: Readonly<Record<string, number>> = { [scenePictureKey("a4-free", 6)]: 1200, [scenePictureKey("a4-free", 7)]: 500 };
const handKey = (picture: string, which: "open" | "again"): string => `wiggle/${picture.replace("/", "-")}/${which}`;

/** Whether this picture is the page of four panels, whose words are in them: no slip says them a second time. */
export const isStrip = (picture: string | null): boolean => picture === STRIP;
/** What tells of these two lies from their upper edge to their foot (his face, the board she rides): they stand whole on the page, so wide for their height; the four panels fill a phone's as far as they can. */
const WHOLE: Readonly<Record<string, number>> = { [scenePictureKey("a4-free", 6)]: 1.7, [scenePictureKey("a4-free", 7)]: 1.6 };
export const shapeOf = (picture: string | null, phone: boolean): { readonly wide?: number } => {
  const wide = isStrip(picture) ? (phone ? 2.05 : undefined) : WHOLE[picture ?? ""];
  return wide === undefined ? {} : { wide };
};

/** What those pages lay over their pictures, by art key: it is there before the page comes (over.tsx `overNeeds`), for a panel that comes empty is no joke. */
export const movesOver = (picture: string): readonly string[] =>
  (isStrip(picture) ? NEVER.map((_, i) => `strip/never-${i + 1}`) : HANDS[picture] === undefined ? [] : [handKey(picture, "open"), handKey(picture, "again")]).filter((key) => art.picture(key) !== null);

/** What is heard as they move, beside the page's own turning: each panel comes down as a landing does, NEVER the hardest, over the guns; and two fists that meet knock. */
export const endingSounds = (picture: string | null): readonly SoundAsk[] =>
  isStrip(picture)
    ? [{ sound: "foe.cannon", gain: -7, real: true }, ...NEVER.map((p, i): SoundAsk => ({ sound: `land.hit.${[1, 2, 4, 3][i]!}`, after: p.from, real: true, ...(i === 2 ? { dip: 8 } : {}) }))]
    : picture === scenePictureKey("a4-free", 6) ? [{ sound: "her.block.1", after: 300, real: true }] : [];

const pc = (share: number): string => `${(share * 100).toFixed(2)}%`;
/** Where a panel stands on the finished page: the box round it, and its corners in shares of that box. */
function placeOf(p: Panel): { readonly at: string; readonly wide: number; readonly tall: number } {
  const xs = p.is.map((c) => c[0]), ys = p.is.map((c) => c[1]), x = Math.min(...xs), y = Math.min(...ys), wide = Math.max(...xs) - x, tall = Math.max(...ys) - y;
  return { wide, tall, at: `left:${pc(x)};top:${pc(y)};width:${pc(wide)};height:${pc(tall)};clip-path:polygon(${p.is.map(([u, v]) => `${pc((u - x) / wide)} ${pc((v - y) / tall)}`).join(",")})` };
}
const ALL = `left:0%;top:0%;width:100%;height:100%;clip-path:${WHOLE_PAGE}`;
/** From the first panel's coming to the finished page, in ms, and each panel's way through it. */
const LASTS = NEVER.at(-1)!.from + ALONE + BACK;
const STYLE = NEVER.map((p, i) => {
  const at = (ms: number): string => pc(ms / LASTS), next = NEVER[i + 1], place = placeOf(p).at, leaves = next === undefined ? LASTS - BACK : next.from + DOWN;
  const came = `${at(p.from)}{opacity:0;transform:scale(1.16);${ALL};animation-timing-function:${CURVE.fall}}${at(p.from + 1)}{opacity:1;transform:scale(1.16);${ALL};animation-timing-function:${CURVE.fall}}${at(p.from + DOWN)}{opacity:1;transform:none;${ALL}}`;
  // One that another has come down over is in its place at once; the last is seen to go there.
  return `@keyframes strip-${i}{0%{opacity:0;transform:scale(1.16);${ALL}}${came}${at(leaves)}{transform:none;${ALL};animation-timing-function:${next === undefined ? CURVE.ride : "step-start"}}100%{transform:none;${place}}}[data-panel="${i}"]{${place}}`;
}).join("");

function Strip(props: { readonly size: Size; readonly moves: boolean }): ReactNode {
  const { size, moves } = props;
  return (
    <span data-region="strip" style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden", background: COSTS.ink }}>
      <style>{STYLE}</style>
      {NEVER.map((p, i) => (
        <span key={p.word} data-panel={i} style={{ position: "absolute", overflow: "hidden", containerType: "size", background: COSTS.ink, ...(moves ? { animation: `strip-${i} ${LASTS}ms linear both` } : {}) }}>
          <Art artKey={`strip/never-${i + 1}`} w={size.w} h={size.h} fit="cover" style={{ objectPosition: p.at }} />
          <span className="display" data-words="story" style={{ position: "absolute", left: pc(p.left), bottom: pc(p.foot), rotate: "-3deg", transformOrigin: "0 100%", fontSize: `${p.high * 100}cqh`, lineHeight: 0.82, whiteSpace: "nowrap", color: COSTS.bone, WebkitTextStroke: `${(p.high * 9).toFixed(2)}cqh ${COSTS.outline}`, paintOrder: "stroke fill" }}>
            {p.word}
          </span>
        </span>
      ))}
    </span>
  );
}

function Hands(props: { readonly picture: string; readonly size: Size; readonly moves: boolean }): ReactNode {
  const { picture, size, moves } = props, from = `${HANDS[picture]!}ms`;
  const over = (which: "open" | "again", style: CSSProperties): ReactNode =>
    art.picture(handKey(picture, which)) !== null && (
      <span key={which} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", ...style }}>
        <Art artKey={handKey(picture, which)} w={size.w} h={size.h} fit="cover" style={{ objectPosition: SCENE_MIDDLE.map(pc).join(" ") }} />
      </span>
    );
  return (
    <>
      {over("open", moves ? { animation: `hands-open 1ms linear ${from} both` } : {})}
      {over("again", moves ? { animation: `hands-wiggle 2600ms step-end ${from} infinite both` } : { opacity: 0 })}
      {moves && <style>{"@keyframes hands-open{from{opacity:0}}@keyframes hands-wiggle{0%,10%,20%,30%,40%,50%{opacity:0}5%,15%,25%,35%,45%{opacity:1}}"}</style>}
    </>
  );
}

/** What lies over the picture of the good ending that stands on the page now; nothing over any other. */
export function EndingMoves(props: { readonly picture: string | null; readonly size: Size; readonly level: MotionLevel; readonly still: boolean }): ReactNode {
  const { picture, size } = props, moves = props.level !== "off" && !props.still;
  if (isStrip(picture)) return <Strip size={size} moves={moves} />;
  return picture !== null && HANDS[picture] !== undefined ? <Hands picture={picture} size={size} moves={moves} /> : null;
}
