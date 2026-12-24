// The kerb a page stands on (docs/yard/only-skating/frame.md, section 1): a length of stone with an iron edge, along the
// foot of every page of a run. What she has is sprayed on its stone, and the way on is a board's tail lying over its
// right end, on every page in that one place. The kerb and the tail are pictures of the look's own things
// (skin/kerbshots.ts); numbers and words lie on them as live text. What stands on it is bar.tsx's and phone/bar.tsx's.

import type { CSSProperties, ReactNode } from "react";
import { useRef } from "react";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { RUN } from "../../../packages/shell/src/ui/plate/Fill.tsx";
import { marginOf } from "./margins.ts";
import { SPECKS } from "./worn.ts";

/** The kerb at a page's foot, in design px: its iron and the stone under it. */
export const KERB = { desk: { iron: 16, stone: 86 }, phone: { iron: 8, stone: 46 } } as const;
export const KERB_H = KERB.desk.iron + KERB.desk.stone;
export const PHONE_KERB_H = KERB.phone.iron + KERB.phone.stone;
/** The tail over its right end; it stands at the page's margin (margins.ts). */
export const TAIL = { desk: { w: 184, h: 96 }, phone: { w: 132, h: 54 } } as const;

/** How far down a fight's kerb, its iron from `y` on, comes to stand as every other page's does, on a page `H` high. */
export const kerbFalls = (k: { readonly y: number; readonly iron: number }, H: number, form: keyof typeof KERB): number => Math.max(0, H - KERB[form].stone - k.iron - k.y);

/** The kerb's height on this page, which the page's own part ends over. */
export const useKerbH = (): number => (useForm() === "phone" ? PHONE_KERB_H : KERB_H);

const PIECE = { iron: "thing/kerb_iron", stone: "thing/kerb_stone", tail: "thing/kerb_tail", nuts: "thing/kerb_nuts", radio: "thing/kerb_radio", deck: "thing/kerb_deck", book: "thing/kerb_book", help: "thing/kerb_help" } as const;
/** Her board from above, which a fight is played on, and the paper that is read and pressed there (tail.tsx, cost.tsx). */
const BOARD: readonly string[] = ["thing/grip", "thing/tail", "thing/ply", "thing/paper"];
/** Every piece, those a fight's kerb is made of first. */
export const KERB_PIECES: readonly string[] = [PIECE.stone, PIECE.iron, PIECE.nuts, PIECE.deck, PIECE.book, PIECE.help, PIECE.radio, ...BOARD, PIECE.tail];
/** What the line is read on in a fight: the face of the iron under its lit edge, darker. */
const FACE = "linear-gradient(transparent 16%, color-mix(in srgb, var(--game-night) 62%, transparent) 34%, color-mix(in srgb, var(--game-night) 48%, transparent))";
/** How large the kerb's two pictures lie: a length of it is half a page. */
const LENGTH = { w: 864, iron: 56, stone: 104 } as const;
/** A stone of the wall, two to a length, and the least of one a stretch of it ends on: under that a page ended on a strip of the next, black for its joint (2026-12-23). */
const BLOCK = { w: LENGTH.w / 2, least: 0.25 } as const;
/** How long the picture lies along `wide` px of wall, so that they end on a joint or well before the next. */
export function lengthOn(wide: number): number {
  const whole = Math.floor(wide / BLOCK.w), over = wide / BLOCK.w - whole;
  return whole === 0 || over >= BLOCK.least ? LENGTH.w : (2 * wide) / whole;
}

/** The address of a piece's picture, or null where the look has none (a test's page). */
function usePiece(piece: keyof typeof PIECE): string | null {
  return useStore().game.art.picture(PIECE[piece]);
}
const laid = (url: string | null, ground: string, how: string): string => (url === null ? ground : `url("${url}") ${how}, ${ground}`);

/** The kerb itself, `iron` high over `stone`: a picture, never a control. `fight`: where each of its stones ends there, hers before theirs, and a px of the page as drawn. */
export function KerbStone(props: { readonly iron: number; readonly stone: number; readonly fight?: { readonly joints: readonly number[]; readonly u: number } }) {
  const iron = usePiece("iron"), stone = usePiece("stone"), W = useDesignBox()?.size.w ?? LENGTH.w * 2, { fight } = props;
  const ends = fight === undefined ? [] : [0, ...fight.joints, W];
  return (
    <div aria-hidden="true" data-kerb-stone="" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {fight === undefined ? <div style={{ position: "absolute", left: 0, width: W, top: props.iron, height: props.stone, background: laid(stone, "var(--game-slate)", `left top / ${lengthOn(W)}px ${LENGTH.stone}px repeat-x`) }} /> : ends.slice(1).map((to, i) => <Stone key={i} url={stone} from={ends[i]!} to={to} top={props.iron - 2} high={props.stone + 2} nth={i} u={fight.u} />)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: props.iron, background: (fight === undefined ? "" : `${FACE}, `) + laid(iron, "var(--game-iron)", fight === undefined ? `0 0 / ${LENGTH.w}px ${LENGTH.iron}px repeat-x` : `${-24 * fight.u}px 0 / ${LENGTH.w * fight.u}px ${LENGTH.iron * fight.u}px repeat-x`), boxShadow: "0 5px 12px color-mix(in srgb, var(--game-night) 70%, transparent), 0 -8px 18px color-mix(in srgb, var(--game-night) 45%, transparent)" }} />
    </div>
  );
}
/** One stone of a fight's kerb, lit along its left edge and dark along its right: no joint of the picture lies in it, only its own. */
function Stone(props: { readonly url: string | null; readonly from: number; readonly to: number; readonly top: number; readonly high: number; readonly nth: number; readonly u: number }) {
  const { from, to, u } = props, wide = (to - from) / u, along = Math.max(4, Math.min(30 + ((props.nth * 97) % 300), LENGTH.w - 20 - wide));
  return <div style={{ position: "absolute", left: from, width: to - from, top: props.top, height: props.high, background: `linear-gradient(rgba(9,11,16,.12), rgba(9,11,16,.3)), ${laid(props.url, "#262f3a", `${-along * u}px 0 / ${2 * LENGTH.w * u}px 104%`)}`, boxShadow: "inset 3px 0 0 -1px rgba(150,178,210,.42), inset -4px 0 0 -1px #07090d, inset 0 -5px 6px -2px #07090d" }} />;
}

/** A number sprayed on the stone. */
export const STENCIL: CSSProperties = { fontFamily: "var(--font-display)", color: "var(--game-bone)", lineHeight: 0.8, whiteSpace: "nowrap", letterSpacing: 0, maskImage: SPECKS, textShadow: "0 0 5px color-mix(in srgb, var(--game-bone) 40%, transparent)", padding: "4px 3px", margin: "-4px -3px" };

/** The tail as a page's way on: the one control in it is the whole of the tail (sheet.ts), of one size with its word in capitals on every page. */
export function Tail(props: { readonly children: ReactNode; /** Another height, where the tail is larger. */ readonly at?: CSSProperties }) {
  const form = useForm(), edge = marginOf(useDesignBox()?.size.w ?? Infinity, form === "phone"), tail = usePiece("tail"), t = TAIL[form];
  return (
    <div data-region="tail" style={{ position: "absolute", right: edge, bottom: form === "phone" ? 2 : 6, height: t.h, minWidth: t.w, zIndex: 2, display: "flex", ["--tail" as string]: tail === null ? "none" : `url("${tail}")`, ...props.at }}>
      {props.children}
    </div>
  );
}

/** What stands for a thing of hers where the look has no picture of it. */
const DRAWN = { nuts: "gold", deck: "deck", book: "map" } as const;
/** One of the things she owns, on the kerb: what it is a picture of, `w` wide. */
export function KerbSign(props: { readonly of: keyof typeof DRAWN; readonly w: number; readonly h: number; readonly style?: CSSProperties }) {
  const url = usePiece(props.of);
  if (url === null) return <Glyph name={DRAWN[props.of]} size={Math.min(props.w, props.h)} />;
  return <img src={url} alt="" draggable={false} data-kerb-sign={props.of} style={{ display: "block", flex: "none", width: props.w, height: props.h, objectFit: "contain", ...props.style }} />;
}
/** The radio and the scrap with a question on it, for the sheet that lays them on the shell's own two buttons. */
export const useShellSigns = (): CSSProperties => {
  const radio = usePiece("radio"), help = usePiece("help"), url = (at: string | null): string => (at === null ? "none" : `url("${at}")`);
  return { ["--radio" as string]: url(radio), ["--help" as string]: url(help) };
};

// ---- her health ---------------------------------------------------------------------------------------------------------------

/** What one plaster stands for. */
const TEN = 10;
/** A plaster upright, 19 wide and 54 high. */
const STRIP = { w: 19, h: 54 } as const;
const HOLES = [0.12, 0.23, 0.77, 0.88].flatMap((y) => [6, 13].map((x) => ({ x, y: y * STRIP.h })));

/** Her health as plasters of ten, the last for what is over; each as full as it is still on. `wide` for all of them. What a blow takes stands pale for as long as on a foe's bar, and is gone. */
export function Plasters(props: { readonly hp: number; readonly max: number; readonly wide: number; readonly h: number }) {
  const n = Math.max(1, Math.ceil(props.max / TEN)), k = props.h / STRIP.h;
  const step = Math.min(27 * k, (props.wide - STRIP.w * k) / Math.max(1, n - 1));
  const at = useRef({ hp: props.hp, was: props.hp, blows: 0 }), speed = speedFactor[useSnap().shell.settings.speed];
  if (at.current.hp !== props.hp) at.current = { hp: props.hp, was: at.current.hp, blows: at.current.blows + 1 };
  const { was, blows } = at.current;
  return (
    <svg aria-hidden="true" data-plasters={n} width={Math.round(step * (n - 1) + STRIP.w * k)} height={props.h} style={{ flex: "none", overflow: "visible" }}>
      {Array.from({ length: n }, (_, i) => {
        const holds = Math.min(TEN, props.max - i * TEN), stuck = (hp: number): number => Math.max(0, Math.min(1, (hp - i * TEN) / holds)), on = stuck(props.hp), y = STRIP.h * (1 - on), before = STRIP.h * (1 - stuck(was));
        return (
          <g key={i} transform={`translate(${step * i} 0) scale(${k})`}>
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
