// What moves in the good ending's pictures. The owner, 2026-12-31 (BRIEF 5.266), kept as he said it: "And I NEVER fall (four
// words, four panels, showing her ship swooping through some absolutely ridiculous incoming fire, just barely getting through but
// completely untouched"; and the Emperor "is all skeletal on the golden throne but he's still doing the little fist-bump wiggle".
//
// The four panels are four pictures (`strip/never-1` to `-4`) on one page, each cut aslant and each with its word; they come
// one after another, and the page is whole without a press. A hand that wiggles is painted twice more over its picture
// (`wiggle/<picture>/open` and `/again`, clear but for the hands), and the second comes and goes over the first.

import type { CSSProperties, ReactNode } from "react";
import { useEffect } from "react";
import type { MotionLevel } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { art, SCENE_MIDDLE } from "./art.tsx";
import { CURVE } from "./pace.ts";
import { COSTS } from "./skin/palette.ts";
import { scenePictureKey } from "./slice.tsx";

type Size = { readonly w: number; readonly h: number };
type Corner = readonly [number, number];
type Panel = { readonly word: string; readonly is: readonly [Corner, Corner, Corner, Corner]; readonly at: Corner; readonly high: number; readonly comes: number };

/** Each panel's corners, its word's left edge and foot and how high its letters are, in shares of the page, and when it comes, in ms: NEVER stands alone for a moment before the last. */
const NEVER: readonly Panel[] = [
  { word: "And", is: [[0, 0], [0.43, 0], [0.385, 0.47], [0, 0.505]], at: [0.025, 0.455], high: 0.15, comes: 150 },
  { word: "I", is: [[0.437, 0], [1, 0], [1, 0.415], [0.392, 0.4695]], at: [0.445, 0.425], high: 0.15, comes: 700 },
  { word: "NEVER", is: [[0, 0.52], [0.622, 0.4635], [0.672, 1], [0, 1]], at: [0.025, 0.965], high: 0.3, comes: 1250 },
  { word: "fall.", is: [[0.629, 0.4629], [1, 0.4295], [1, 1], [0.679, 1]], at: [0.7, 0.68], high: 0.17, comes: 2350 },
];
const STRIP = scenePictureKey("a4-free", 5);
/** The pictures whose hands wiggle, and when they begin: at the throne once the two fists have met, in the hall behind her at once. */
const HANDS: Readonly<Record<string, number>> = { [scenePictureKey("a4-free", 6)]: 1200, [scenePictureKey("a4-free", 7)]: 500 };
const handKey = (picture: string, which: "open" | "again"): string => `wiggle/${picture.replace("/", "-")}/${which}`;

/** Whether this picture is the page of four panels, whose words are in them: no slip says them a second time. */
export const isStrip = (picture: string | null): boolean => picture === STRIP;

/** Every file those pages lay over their pictures, asked for as the ending opens: a panel that comes empty is no joke. */
export const AHEAD: readonly string[] = [...NEVER.map((_, i) => `strip/never-${i + 1}`), ...Object.keys(HANDS).flatMap((p) => [handKey(p, "open"), handKey(p, "again")])];

const pc = (share: number): string => `${(share * 100).toFixed(2)}%`;
/** The box round a panel, and its corners in shares of that box. */
function cutOf(p: Panel): { readonly box: CSSProperties; readonly path: string; readonly wide: number; readonly tall: number } {
  const xs = p.is.map((c) => c[0]), ys = p.is.map((c) => c[1]), x = Math.min(...xs), y = Math.min(...ys), wide = Math.max(...xs) - x, tall = Math.max(...ys) - y;
  return { box: { left: pc(x), top: pc(y), width: pc(wide), height: pc(tall) }, path: `polygon(${p.is.map(([u, v]) => `${pc((u - x) / wide)} ${pc((v - y) / tall)}`).join(",")})`, wide, tall };
}

function Strip(props: { readonly size: Size; readonly moves: boolean }): ReactNode {
  const { size, moves } = props, all: CSSProperties = { position: "absolute", inset: 0, pointerEvents: "none" };
  return (
    <span data-region="strip" style={{ ...all, overflow: "hidden", background: COSTS.ink, containerType: "size" }}>
      {NEVER.map((p, i) => {
        const cut = cutOf(p), late = `${p.comes}ms`;
        return (
          <span key={p.word} style={{ ...all, ...(moves ? { animation: `strip-panel 170ms ${CURVE.fall} ${late} both` } : {}) }}>
            <span aria-hidden="true" style={{ position: "absolute", ...cut.box, clipPath: cut.path }}>
              <span style={{ ...all, ...(moves ? { animation: `strip-drift 5200ms ${CURVE.ride} ${late} both` } : {}) }}>
                <Art artKey={`strip/never-${i + 1}`} w={size.w * cut.wide} h={size.h * cut.tall} fit="cover" />
              </span>
            </span>
            <span className="display" data-words="story" style={{ position: "absolute", left: pc(p.at[0]), bottom: pc(1 - p.at[1]), rotate: "-3deg", transformOrigin: "0 100%", fontSize: `${p.high * 100}cqh`, lineHeight: 0.9, whiteSpace: "nowrap", color: COSTS.bone, WebkitTextStroke: `${p.high * 13}cqh ${COSTS.outline}`, paintOrder: "stroke fill", ...(moves ? { animation: `strip-word 190ms ${CURVE.fall} ${p.comes + 90}ms both` } : {}) }}>
              {p.word}
            </span>
          </span>
        );
      })}
      {moves && <style>{"@keyframes strip-panel{from{opacity:0;transform:scale(1.14)}}@keyframes strip-word{from{opacity:0;scale:1.7}}@keyframes strip-drift{from{transform:scale(1.12)}to{transform:scale(1.02)}}"}</style>}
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
  useEffect(() => {
    for (const key of AHEAD) { const url = art.picture(key); if (url !== null) new Image().src = url; }
  }, []);
  if (isStrip(picture)) return <Strip size={size} moves={moves} />;
  return picture !== null && HANDS[picture] !== undefined ? <Hands picture={picture} size={size} moves={moves} /> : null;
}
