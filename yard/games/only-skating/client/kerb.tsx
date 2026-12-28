// The kerb a page stands on (docs/yard/only-skating/frame.md, section 1): a length of stone with an iron lip, along the
// foot of every page of a run. What she has is sprayed on its stone (kerb-bar.tsx), and the way on is a board's tail lying
// over its right end (way-on.tsx), on every page in that one place. The kerb is a picture of the look's own things
// (skin/kerbshots.ts); numbers and words lie on it as live text.

import type { CSSProperties } from "react";
import { useRef } from "react";
import { useDesignBox } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { RUN } from "../../../packages/shell/src/ui/plate/Fill.tsx";
import { Img } from "../../../packages/shell/src/ui/Img.tsx";
import { letters, u, unitOf } from "./unit.ts";
import { SPECKS } from "./worn.ts";

/** The kerb at a page's foot: its iron, and the stone under that; on a desk in px of the page as drawn (unit.ts), on a phone in the page's own. */
const KERB = { desk: { iron: 18, stone: 100 }, phone: { iron: 8, stone: 46 } } as const;
/** The same on this page. */
export function kerbOf(box: Pick<DesignBox, "form" | "size">): { readonly iron: number; readonly stone: number } {
  const k = box.form === "phone" ? 1 : unitOf(box), at = KERB[box.form ?? "desk"], iron = Math.round(at.iron * k);
  return { iron, stone: Math.round((at.iron + at.stone) * k) - iron };
}
/** How high it is, which the page's own part ends over. */
export const kerbH = (box: Pick<DesignBox, "form" | "size">): number => { const k = kerbOf(box); return k.iron + k.stone; };

/** How far down a fight's kerb, its iron from `y` on, comes to stand as every other page's does. */
export const kerbFalls = (k: { readonly y: number; readonly iron: number }, box: Pick<DesignBox, "form" | "size">): number => Math.max(0, box.size.h - kerbOf(box).stone - k.iron - k.y);

const PIECE = { iron: "thing/kerb_iron", stone: "thing/kerb_stone", coins: "thing/kerb_coins", radio: "thing/kerb_radio", deck: "thing/kerb_deck" } as const;
/** Her board from above, which a fight is played on and whose tail is every page's way on, and the paper that is read and pressed there (tail.tsx, way-on.tsx, cost.tsx); the last is what her line rides on (kerb-line.tsx). */
const BOARD: readonly string[] = ["thing/tail", "thing/paper", "thing/grip", "thing/ply", "thing/wax"];
/** Every piece, those a fight's kerb is made of first. */
export const KERB_PIECES: readonly string[] = [PIECE.stone, PIECE.iron, PIECE.coins, PIECE.deck, PIECE.radio, ...BOARD];
/** What the iron is under its lit edge, darker: a line is read on it in a fight. */
const FACE = "linear-gradient(transparent 16%, color-mix(in srgb, var(--game-night) 62%, transparent) 34%, color-mix(in srgb, var(--game-night) 48%, transparent))";
/** How large the kerb's two pictures lie on the page as drawn: a length of it is half a page. */
const LENGTH = { w: 864, iron: 56 } as const;
/** Where the stones end between fights, in shares of the page: no number of hers lies over a joint, and none is under the tail. */
const JOINTS = [840 / 1728, 1230 / 1728] as const;

/** The address of a piece's picture, or null where the look has none (a test's page). */
function usePiece(piece: keyof typeof PIECE): string | null {
  return useStore().game.art.picture(PIECE[piece]);
}
const laid = (url: string | null, ground: string, how: string): string => (url === null ? ground : `url("${url}") ${how}, ${ground}`);

/** The kerb itself, `iron` high over `stone`: a picture, never a control. `fight`: where each of its stones ends there, hers before theirs, and a px of the page as drawn. */
export function KerbStone(props: { readonly iron: number; readonly stone: number; readonly fight?: { readonly joints: readonly number[]; readonly u: number } }) {
  const iron = usePiece("iron"), stone = usePiece("stone"), box = useDesignBox(), W = box?.size.w ?? LENGTH.w * 2, { fight } = props;
  const k = fight?.u ?? (box === null ? 1 : unitOf(box)), low = fight === undefined ? { edge: -4 * k, iron: -8 * k } : { edge: 0, iron: 0 };
  const ends = [0, ...(fight?.joints ?? JOINTS.map((x) => Math.round(x * W))), W];
  return (
    <div aria-hidden="true" data-kerb-stone="" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {ends.slice(1).map((to, i) => <Stone key={i} url={stone} from={ends[i]!} to={to} top={props.iron - 2} high={props.stone + 2} nth={i} u={k} />)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: props.iron, background: `${FACE} 0 ${low.edge}px, ${laid(iron, "var(--game-iron)", `${-24 * k}px ${low.iron}px / ${LENGTH.w * k}px ${LENGTH.iron * k}px repeat-x`)}`, boxShadow: "0 5px 12px color-mix(in srgb, var(--game-night) 70%, transparent), 0 -8px 18px color-mix(in srgb, var(--game-night) 45%, transparent)" }} />
    </div>
  );
}
/** One stone of the kerb, lit along its left edge and dark along its right: no joint of the picture lies in it, only its own. */
function Stone(props: { readonly url: string | null; readonly from: number; readonly to: number; readonly top: number; readonly high: number; readonly nth: number; readonly u: number }) {
  const { from, to, u } = props, wide = (to - from) / u, along = Math.max(4, Math.min(30 + ((props.nth * 97) % 300), LENGTH.w - 20 - wide));
  return <div style={{ position: "absolute", left: from, width: to - from, top: props.top, height: props.high, background: `linear-gradient(rgba(9,11,16,.12), rgba(9,11,16,.3)), ${laid(props.url, "#262f3a", `${-along * u}px 0 / ${2 * LENGTH.w * u}px 104%`)}`, boxShadow: "inset 3px 0 0 -1px rgba(150,178,210,.42), inset -4px 0 0 -1px #07090d, inset 0 -5px 6px -2px #07090d" }} />;
}

/** A number sprayed on the stone. */
export const STENCIL: CSSProperties = { fontFamily: "var(--font-display)", color: "var(--game-bone)", lineHeight: 0.8, whiteSpace: "nowrap", letterSpacing: 0, maskImage: SPECKS, textShadow: "0 0 5px color-mix(in srgb, var(--game-bone) 40%, transparent)", padding: "4px 3px", margin: "-4px -3px" };

/** What stands for a thing of hers where the look has no picture of it. */
const DRAWN = { coins: { glyph: "gold" }, deck: { glyph: "deck" }, radio: { letter: "≡" } } as const;
/** One of the things she owns, as a sign: what it is a picture of, `w` wide. */
export function KerbSign(props: { readonly of: keyof typeof DRAWN; readonly w: number; readonly h: number; readonly style?: CSSProperties }) {
  const url = usePiece(props.of);
  const drawn = DRAWN[props.of], px = Math.min(props.w, props.h);
  if (url === null) return "glyph" in drawn ? <Glyph name={drawn.glyph} size={px} /> : <span aria-hidden="true" style={{ width: props.w, fontSize: px, lineHeight: 1, textAlign: "center" }}>{drawn.letter}</span>;
  return <Img src={url} data-kerb-sign={props.of} style={{ display: "block", flex: "none", width: props.w, height: props.h, objectFit: "contain", ...props.style }} />;
}
/** Coin, what a thing costs or (`paid`) what she is given: the coins that lie on her kerb, and the number, `f` px of its page's unit high; before it what it would have been where the half is off. */
export function Coins(props: { readonly n: number; readonly full?: number | undefined; readonly f?: number; readonly paid?: boolean }) {
  const { n, full, f = 30 } = props, px = f * (22 / 30);
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: u(f * 0.2), fontFamily: "var(--font-display)", fontSize: letters(f), lineHeight: 1, whiteSpace: "nowrap", color: "var(--game-bone)" }}>
      <KerbSign of="coins" w={px} h={px} style={{ width: u(px), height: u(px) }} />
      {full !== undefined && <s data-price-was={full} style={{ opacity: 0.6 }}>{full}</s>}
      <span>{props.paid === true ? `+${n}` : n}</span>
    </span>
  );
}
// ---- her health ---------------------------------------------------------------------------------------------------------------

/** What one plaster stands for. */
const TEN = 10;
/** A plaster upright, 19 wide and 54 high. */
const STRIP = { w: 19, h: 54, /** Its share of the way to the next. */ of: 0.81 } as const;
const HOLES = [0.12, 0.23, 0.77, 0.88].flatMap((y) => [6, 13].map((x) => ({ x, y: y * STRIP.h })));

/** Her health as plasters of ten, the last for what is over; each as full as it is still on. They fill the field `wide` they have, so their width gives way and not the field, but none is much fatter than a plaster is. What a blow takes stands pale for as long as on a foe's bar, and is gone. */
export function Plasters(props: { readonly hp: number; readonly max: number; readonly wide: number; readonly h: number }) {
  const n = Math.max(1, Math.ceil(props.max / TEN)), k = props.h / STRIP.h;
  const step = Math.min(27 * k, props.wide / n), across = (step * STRIP.of) / STRIP.w;
  const at = useRef({ hp: props.hp, was: props.hp, blows: 0 }), speed = speedFactor[useSnap().shell.settings.speed];
  if (at.current.hp !== props.hp) at.current = { hp: props.hp, was: at.current.hp, blows: at.current.blows + 1 };
  const { was, blows } = at.current;
  return (
    <svg aria-hidden="true" data-plasters={n} width={Math.round(step * n)} height={props.h} style={{ flex: "none", overflow: "visible" }}>
      {Array.from({ length: n }, (_, i) => {
        const holds = Math.min(TEN, props.max - i * TEN), stuck = (hp: number): number => Math.max(0, Math.min(1, (hp - i * TEN) / holds)), on = stuck(props.hp), y = STRIP.h * (1 - on), before = STRIP.h * (1 - stuck(was));
        return (
          <g key={i} transform={`translate(${step * i} 0) scale(${across} ${k})`}>
            <rect width={STRIP.w} height={STRIP.h} rx={9.5} fill="var(--game-night)" stroke="var(--game-verdigris)" strokeOpacity={0.55} strokeWidth={1.6} {...(on === 0 ? { strokeDasharray: "4 3" } : {})} />
            {before < y && (
              <svg key={blows} y={before} width={STRIP.w} height={y - before} viewBox={`0 ${before} ${STRIP.w} ${y - before}`} style={{ animation: `skate-peels ${(RUN.stands + RUN.runs) * speed}ms ease-in both` }}>
                <rect width={STRIP.w} height={STRIP.h} rx={9.5} fill="var(--game-verdigris)" />
              </svg>
            )}
            {on > 0 && (
              <svg y={y} width={STRIP.w} height={STRIP.h - y} viewBox={`0 ${y} ${STRIP.w} ${STRIP.h - y}`}>
                <rect width={STRIP.w} height={STRIP.h} rx={9.5} fill="var(--game-verdigris)" />
                <rect y={STRIP.h * 0.34} width={STRIP.w} height={STRIP.h * 0.32} fill="color-mix(in srgb, var(--game-verdigris) 24%, white)" />
                {HOLES.map((o, j) => (
                  <circle key={j} cx={o.x} cy={o.y} r={1.7} fill="var(--game-verdigris-deep)" />
                ))}
              </svg>
            )}
          </g>
        );
      })}
    </svg>
  );
}
