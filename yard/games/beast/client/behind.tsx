// SCP-106 behind a card of the hand (mechanics/cage/foes/scp_106.ts; 2026-12-23), on the desk's cards and a phone's tabs:
// rot spreads round the card he is behind and his fingers come over its top edge, a stain lies on the one he goes to next,
// and with a card held, both show where playing it would send him. The rot lies under the card and shows only past its
// edges, and the fingers stop short of its name, so nothing the card says is under them (the coordinator, 2026-12-23).
// The card he is behind as the turn ends goes with him: END TURN says which before the press, it sinks into the hole in
// his chest, and there it is seen until he runs into the cage.

import type { CSSProperties, ReactNode } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { CageView } from "../mechanics/cage/words.ts";
import { RowName } from "./plus.tsx";
import { nameIn } from "./reads.ts";
import type { CageTold, PlayPreview } from "./shape.tsx";
import { ZONE } from "./shape.tsx";
import { nameList } from "../mechanics/cage/words.ts";
import { CHEST, InWall, PIT, RUST, useInWall } from "./in-wall.tsx";
import { PALETTE, READ } from "./skin.tsx";
import { useFlyingCard } from "./strip.tsx";

/** What he does at one card of the hand: he is there, he goes there next, or he would be there once the card held is played. */
export type AtCard = "here" | "leaves" | "next" | "would";

/** What he does at each card of the hand, by uid: from the cage as it is, what the card held would do, and where he has gone since the step began. */
export function behindAt(cage: CageView | null, preview: PlayPreview | null, told: CageTold | null): ReadonlyMap<number, AtCard> {
  const out = new Map<number, AtCard>();
  if (told?.behind !== undefined) return out.set(told.behind, "here");
  const at = cage?.things.find((x) => x.foe?.behind !== undefined)?.foe?.behind;
  if (at === undefined) return out;
  const to = preview?.does.find((s) => s.kind === "comesUp")?.on;
  if (at.next !== null && preview === null) out.set(at.next.card, "next");
  out.set(at.card, to === undefined ? "here" : "leaves");
  if (to !== undefined && "card" in to) out.set(to.card, "would");
  return out;
}

const SKIN = "#a89c96", FOLD = "#6b605c", NAIL = "#d6cbc0";

/** The edge of a patch of rot `out` px past a box: a closed line that swells and sinks, the same for the same `turn`. */
function rim(w: number, h: number, out: number, turn: number): string {
  const steps = 44;
  const points = Array.from({ length: steps }, (_, i) => {
    const a = (i / steps) * 2 * Math.PI;
    const swell = out * (0.62 + 0.24 * Math.sin(5 * a + turn) + 0.2 * Math.sin(11 * a + 2 * turn) + 0.14 * Math.sin(17 * a));
    // Along a box with round corners, and out from it.
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const k = 1 / (Math.abs(c) ** 7 + Math.abs(s) ** 7) ** (1 / 7);
    return `${(w / 2 + c * (k * (w / 2) + swell)).toFixed(1)},${(h / 2 + s * (k * (h / 2) + swell)).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
}

const over = (z: number): CSSProperties => ({ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none", zIndex: z });

/**
 * The rot round a card, drawn under it: `next`, a stain at its head alone. It comes with the card, and not before it.
 * Regression (his run filmed, 2026-12-24): of a new hand it stood in the empty place with his fingers over it, and the card flew into it.
 */
export function Rot(props: { readonly uid: number; readonly so: AtCard; readonly w: number; readonly h: number; readonly u?: number; readonly turn: number }) {
  const { so, w, h, u = 1, turn } = props;
  const flies = useFlyingCard(props.uid);
  if (flies) return null;
  const stain = so === "next";
  const out = (stain ? 9 : 17) * u;
  return (
    <svg {...{ [`data-rot-${so}`]: String(props.uid) }} aria-hidden="true" width={w} height={h} style={{ ...over(-1), opacity: so === "leaves" ? 0.35 : so === "would" ? 0.7 : stain ? 0.75 : 1, ...(stain ? { clipPath: `inset(${-30 * u}px ${-30 * u}px ${h * 0.72}px)` } : {}) }}>
      <path d={rim(w, h, out + 2.5 * u, turn)} fill={RUST} />
      <path d={rim(w, h, out, turn)} fill={PIT} />
    </svg>
  );
}

/** How far past its edge his finger ends come down on the card, before `FINGER_U`: short of its name. */
export const FINGER_IN = 5;
/** His fingers, left to right: where each is along the edge, and how far it stands up past it. */
const FINGERS = [[7, 10], [15.5, 12.5], [24, 12], [32.5, 9]] as const;
/** How big they are drawn on a card at its full size. */
const FINGER_U = 1.45;
const COME_UP = "@keyframes beast-fingers { from { transform: translateY(18px); opacity: 0; } }";

/** His fingers over a card's top edge, drawn over it. A held card's answer (`would`) is dashed, as what would be is everywhere. */
export function Fingers(props: { readonly uid: number; readonly so: AtCard; readonly w: number; readonly u?: number; readonly name: string }) {
  const { so, w } = props;
  const u = (props.u ?? 1) * FINGER_U;
  const flies = useFlyingCard(props.uid);
  if (so === "next" || flies) return null;
  const would = so === "would";
  return (
    <svg {...{ [`data-fingers-${so}`]: String(props.uid) }} {...(would ? { "data-preview": "" } : {})} role="img" aria-label={would ? `SCP-106 would be behind ${props.name}` : `SCP-106 is behind ${props.name}`} width={w} height={20} style={{ ...over(2), top: 0, height: 20, opacity: so === "leaves" ? 0.35 : 1 }}>
      <style>{COME_UP}</style>
      <g style={so === "here" ? { animation: "beast-fingers 240ms ease-out backwards" } : {}}>
        {FINGERS.map(([x, up], i) => (
          <g key={x} transform={`translate(${x * u} 0) scale(${u}) rotate(${(i - 1.5) * 4})`}>
            <rect x={-5} y={-up} width={10} height={up + FINGER_IN} rx={5} fill={SKIN} stroke={would ? PALETTE.pink : PIT} strokeWidth={1.6} {...(would ? { strokeDasharray: "3 2" } : {})} />
            <path d={`M-3 ${-up + 6}q3 -2 6 0M-3 ${-up + 9}q3 -2 6 0`} fill="none" stroke={FOLD} strokeWidth={1.2} />
            <rect x={-2.6} y={FINGER_IN - 6} width={5.2} height={5} rx={2.2} fill={NAIL} />
          </g>
        ))}
      </g>
    </svg>
  );
}

// ---- the cards he has taken ------------------------------------------------------------------------------------------

/** What END TURN says of the card he takes. */
export const sinksSaid = (name: string): string => `SCP-106 sinks into the wall and takes ${name} with him, until he runs into your cage.`;

/** A card going down into the rot, for END TURN. */
function Going(props: { readonly size: number }) {
  return (
    <svg width={props.size} height={props.size} viewBox="0 0 20 20" aria-hidden="true" style={{ display: "block", flex: "none", overflow: "visible" }}>
      <path d="M5 1h10v11q-2.5 2-5 0t-5 0Z" fill={PALETTE.paper} />
      <path d="M10 3.5v5M7.6 6.4L10 8.8L12.4 6.4" fill="none" stroke={PIT} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M1 15q2.2-2.4 4.5 0t4.5 0t4.5 0t4.5 0" fill="none" stroke={RUST} strokeWidth={2.6} strokeLinecap="round" />
    </svg>
  );
}

const goes = (px: number) => ({ "--plus": PALETTE.chalkLight, display: "inline-flex", alignItems: "center", gap: px * 0.3, maxWidth: "100%", boxSizing: "border-box", padding: `${px * 0.12}px ${px * 0.5}px ${px * 0.12}px ${px * 0.35}px`, borderRadius: px, background: PIT, color: PALETTE.paper, border: `${Math.max(1.5, px * 0.13)}px solid ${RUST}`, fontSize: px, lineHeight: 1.1, whiteSpace: "nowrap" }) as CSSProperties;

/** A card's name in such a sign, `w` px wide at the most: whole on its one line, with what the picture and the sides leave it. */
const Goes = (props: { readonly name: string; readonly px: number; readonly icon: number; readonly w: number }) => <span><RowName set={nameIn(props.name, props.w - props.icon - Math.ceil(props.px * 1.45), props.px)} /></span>;

/** Under END TURN, whose column is `w` px wide: the card he takes with him if the turn ends now, by name; `narrow`: with no row left for its name. */
export function SinksUnder(props: { readonly name: string; readonly w: number; readonly narrow: boolean }) {
  const tip = useTip({ title: `He takes ${props.name}`, line: `${sinksSaid(props.name)} Play it, or play another card so that he moves on.` });
  return (
    <span {...tip} data-sinks-under={props.name} role="img" aria-label={sinksSaid(props.name)} className="display" style={props.narrow ? { ...goes(READ), padding: "2px 3px" } : goes(READ)}>
      <Going size={16} />
      {!props.narrow && <Goes name={props.name} px={READ} icon={16} w={props.w} />}
    </span>
  );
}

/** The same in a phone's END TURN, whose own hold says it in words, `w` px wide at the most; `narrow`: with no room for the name beside HOLD DOOR. */
export function SinksTab(props: { readonly name: string; readonly w: number; readonly narrow: boolean }) {
  return (
    <span data-sinks-under={props.name} className="display" style={goes(11)}>
      <Going size={12} />
      {!props.narrow && <Goes name={props.name} px={11} icon={12} w={props.w} />}
    </span>
  );
}

/** How wide a card he has is drawn in the hole, before `u`: under the width at which one is its picture alone. */
const SUNK_W = 44;
/** The cards he has, as far as the step has told. */
const has = (uid: number, holds: readonly number[], told: CageTold | null): readonly number[] => (told?.gaveBack?.includes(uid) === true ? [] : [...holds, ...(told?.sunk ?? []).filter((c) => !holds.includes(c))]);
/** The hole in his chest, by his figure's box, for so many cards. */
function holeOf(figure: Rect, cards: number, u: number): Rect {
  const w = (SUNK_W + 22 + Math.max(0, cards - 1) * SUNK_W * 0.55) * u;
  const h = 26 * u;
  return { x: figure.x + figure.w * 0.5 - w / 2, y: figure.y + figure.h * (1 - CHEST) - h / 2, w, h };
}

/**
 * The cards he has taken, up to their middle in a hole in his chest, which goes where his chest goes; while he is in the
 * wall, the sign of it where he went in (in-wall.tsx). A card of the hand sinks to him into the rot at his feet, for he is
 * down in it then, and he comes up with it. `small` draws a card of his, so wide. `figure`: the box he stands in, on
 * `stage`; `head`: where his next move hangs over him.
 */
export function Sunk(props: { readonly who: string; readonly uid: number; readonly holds: readonly number[]; readonly told: CageTold | null; readonly small: (uid: number, at: { readonly w: number }) => { readonly name: string; readonly h: number; readonly drawn: ReactNode } | null; readonly of: string; readonly figure: Rect; readonly stage: Rect; readonly head: { readonly y: number }; readonly u: number }) {
  const { u, figure } = props;
  const { chest, gone } = useInWall(props.of, figure.x + figure.w / 2 - props.stage.x, figure.h);
  const cards = has(props.uid, props.holds, props.told);
  const w = Math.round(SUNK_W * u);
  const held = cards.flatMap((c) => props.small(c, { w }) ?? []);
  const names = nameList(held.map((c) => c.name));
  const tip = useTip({ title: "Gone with him", line: `He has ${names} with him. You get ${held.length === 1 ? "it" : "them"} back as he runs into your cage.` });
  const hole = holeOf(figure, held.length, u);
  const at: CSSProperties = { position: "absolute", left: hole.x, top: hole.y, width: hole.w, height: hole.h };
  const rot = <span data-zone={ZONE.wall} aria-hidden="true" style={{ ...at, top: figure.y + figure.h * 0.94 - hole.h / 2, pointerEvents: "none" }} />;
  const sign = gone && <InWall who={props.who} figure={props.of} box={figure} head={props.head} u={u} />;
  if (held.length === 0) return <>{rot}{sign}</>;
  const tall = held[0]!.h;
  const up = tall * 0.72;
  const step = w * 0.55;
  return (
    <>
    {rot}
    {sign}
    <div ref={chest} style={{ position: "absolute", left: 0, top: 0, transformOrigin: `${hole.x + hole.w / 2}px ${hole.y + hole.h / 2}px`, pointerEvents: gone ? "none" : undefined }}>
    <span {...tip} data-sunk={String(props.uid)} role="img" aria-label={`${props.who} has ${names}`} style={{ ...at, zIndex: "var(--z-live)" }}>
      <svg width={hole.w} height={hole.h} aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={rim(hole.w, hole.h, 9 * u, 1)} fill={RUST} />
        <path d={rim(hole.w, hole.h, 6 * u, 1)} fill={PIT} />
      </svg>
      <span aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: hole.h * 0.62 - up, height: up, overflow: "hidden" }}>
        {held.map((c, i) => (
          <span key={cards[i]} data-sunk-card={String(cards[i])} style={{ position: "absolute", left: 11 * u + i * step, top: 0, width: w, height: tall, transform: `rotate(${(i - (held.length - 1) / 2) * 7}deg)`, transformOrigin: "50% 100%" }}>
            {c.drawn}
          </span>
        ))}
      </span>
      <svg width={hole.w} height={hole.h} aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={lip(hole.w, hole.h, u)} fill={PIT} stroke={RUST} strokeWidth={2.5 * u} strokeLinejoin="round" />
      </svg>
    </span>
    </div>
    </>
  );
}

/** The near edge of the hole, over the cards' feet: they stand in it, not before it. */
function lip(w: number, h: number, u: number): string {
  const y = h * 0.5;
  const waves = 5;
  const step = (w - 4 * u) / waves;
  return `M${2 * u} ${y}${Array.from({ length: waves }, (_, i) => `q${step / 2} ${(i % 2 === 0 ? 6 : -3) * u} ${step} 0`).join("")}L${w - 6 * u} ${h}Q${w / 2} ${h + 8 * u} ${6 * u} ${h}Z`;
}
