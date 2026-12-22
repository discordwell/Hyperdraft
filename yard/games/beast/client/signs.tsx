// What the things' own rules do, drawn in the room where it happens (2026-12-22): over the figure, at the bars, along an
// aim. Each picture is read from the cage's own view and from the signs of the card held, played on a copy
// (turn.tsx `PlayPreview`), so what is drawn is what the fight does. What stands now is drawn whole; what the card held
// would make is drawn fainter, with his dashed chalk round it. The words stay in the hovers.

import type { CSSProperties, ReactNode } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { dueOf, handUp } from "./shape.tsx";
import type { CageThing, PlayPreview, ThingAfter } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";

/** A thing on the stage: its line's numbers, what the card held would make of it, its figure's box and the foot of its intent. */
export type Signed = { readonly x: CageThing; readonly after: ThingAfter | null; readonly box: Rect; readonly head: { readonly x: number; readonly y: number } };
export type SignsProps = { readonly things: readonly Signed[]; readonly cage: Rect; readonly stage: Rect; readonly preview: PlayPreview | null; /** The size it is drawn at: 1 on a desk. */ readonly u?: number };

const INK = PALETTE.ink;
const place = (r: Rect, more: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, ...more });

/** An arm up with its palm open, as wide as 40 of its 56 tall. */
function HandUp(props: { readonly w: number; readonly faint: boolean }) {
  const limbs = (
    <>
      <rect x="13" y="38" width="15" height="24" rx="4" />
      <rect x="8" y="22" width="25" height="22" rx="8" />
      <rect x="8.4" y="6" width="6.4" height="24" rx="3.2" transform="rotate(-9 11.6 28)" />
      <rect x="14.8" y="2.6" width="6.4" height="26" rx="3.2" transform="rotate(-2 18 28)" />
      <rect x="21.2" y="4" width="6.4" height="25" rx="3.2" transform="rotate(5 24.4 28)" />
      <rect x="26.6" y="9" width="6" height="21" rx="3" transform="rotate(13 29.6 28)" />
      <rect x="1.6" y="22" width="6.6" height="18" rx="3.3" transform="rotate(-38 6 38)" />
    </>
  );
  return (
    <svg width={props.w} height={props.w * 1.33} viewBox="-9 -1 48 64" style={{ display: "block", opacity: props.faint ? 0.72 : 1 }} aria-hidden="true">
      <g fill={INK} stroke={INK} strokeWidth="5" strokeLinejoin="round" strokeDasharray={props.faint ? "5 3" : undefined}>{limbs}</g>
      <g fill={PALETTE.lilac}>{limbs}</g>
    </svg>
  );
}

/** A sign with its words on its hover. */
function Said(props: { readonly tip: TipWords; readonly at: Rect; readonly attrs: Readonly<Record<string, string>>; readonly children: ReactNode; readonly style?: CSSProperties }) {
  const tip = useTip(props.tip);
  return (
    <span {...tip} {...props.attrs} role="img" aria-label={`${props.tip.title}. ${props.tip.line}`} style={place(props.at, { zIndex: "var(--z-live)", ...props.style })}>
      {props.children}
    </span>
  );
}

/** What a paper tag over a thing says of when it runs in. */
const DUE_WORDS = { tomorrow: "TOMORROW", next: "NEXT CARD" } as const;

/** The way each thing that waited goes with the one it waited for: his chalk from the thing to the open cage. */
function Goes(props: { readonly from: readonly Rect[]; readonly cage: Rect; readonly stage: Rect; readonly u: number }) {
  const { cage, stage, u } = props;
  const to = { x: cage.x + cage.w * 0.8, y: cage.y + cage.h * 0.3 };
  return (
    <svg data-goes="" aria-hidden="true" style={place(stage, { pointerEvents: "none", overflow: "visible", zIndex: 2 })} viewBox={`${stage.x} ${stage.y} ${stage.w} ${stage.h}`}>
      {props.from.map((b, i) => {
        const at = { x: b.x + b.w * 0.42, y: b.y + b.h * 0.34 };
        const end = { x: to.x + i * 10 * u, y: to.y + i * 26 * u };
        const d = `M${at.x} ${at.y}Q${(at.x + end.x) / 2} ${Math.min(at.y, end.y) - (30 + 14 * i) * u} ${end.x} ${end.y}`;
        const head = `M${end.x + 20 * u} ${end.y - 15 * u}L${end.x} ${end.y}L${end.x + 22 * u} ${end.y + 9 * u}`;
        return (
          <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round">
            {([[INK, 8], [PALETTE.pink, 5], [PALETTE.chalkLight, 1.4]] as const).map(([ink, w]) => (
              <g key={ink} stroke={ink} strokeWidth={w * u}>
                <path d={d} strokeDasharray={`${14 * u} ${11 * u}`} />
                <path d={head} />
              </g>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

/** Every sign of the things' own rules that stands in the room. */
export function Signs(props: SignsProps) {
  const u = props.u ?? 1;
  const loose = props.things.filter((t) => !t.x.inCage);
  const w = 48 * u;
  // Everyone who waited goes in behind the one it waited for. Only a play aimed for good says so, never the least of several.
  const runs = loose.filter((t) => props.preview?.runsIn.includes(t.x.uid) === true);
  const goes = runs.some((t) => handUp(t.x)) ? runs : [];
  return (
    <>
      {goes.length > 0 && <Goes from={goes.map((t) => t.box)} cage={props.cage} stage={props.stage} u={u} />}
      {loose.map((t) => {
        const now = handUp(t.x);
        const then = t.after !== null && t.after.waits === true && !now;
        if (!now && !then) return null;
        const keeper = t.x.keptBy ?? "something else";
        const tip = { title: now ? "It's waiting" : "It will wait", line: `Its nerve is gone, and it can't run in while ${keeper} is loose. More Fright on it is panic.` };
        return (
          <Said key={t.x.uid} tip={tip} attrs={{ "data-hand-up": String(t.x.uid), ...(now ? {} : { "data-preview": "" }) }} at={{ x: Math.min(t.head.x + 50 * u, props.stage.x + props.stage.w - w - 4 * u), y: t.head.y - 36 * u, w, h: w * 1.33 }}>
            <HandUp w={w} faint={!now} />
          </Said>
        );
      })}
      {loose.map((t) => {
        const due = dueOf(t.x) ?? (t.after?.due === undefined ? null : t.after.due);
        if (due === null) return null;
        const now = dueOf(t.x) !== null;
        const tip = { title: due === "tomorrow" ? "It waits until tomorrow" : "It runs in with your next card", line: due === "tomorrow" ? `It stays out of the cage today, and runs in with your next turn's first card. It will push with ${t.x.push}.` : `It runs in as the next card you play is done, whatever the card is. It will push with ${t.x.push}.` };
        return (
          <Said key={t.x.uid} tip={tip} attrs={{ "data-due": due, "data-due-of": String(t.x.uid), ...(now ? {} : { "data-preview": "" }) }} at={{ x: t.head.x - 74 * u, y: t.head.y - 78 * u, w: 148 * u, h: 34 * u }} style={{ display: "flex", justifyContent: "center" }}>
            <span className="display" style={{ display: "inline-flex", alignItems: "center", height: 30 * u, padding: `0 ${10 * u}px`, borderRadius: 4, background: "var(--chip)", color: "var(--on-chip)", border: now ? `2px solid ${INK}` : `2px dashed ${PALETTE.pink}`, fontSize: 18 * u, lineHeight: 1, whiteSpace: "nowrap", transform: "rotate(-2deg)" }}>{DUE_WORDS[due]}</span>
          </Said>
        );
      })}
    </>
  );
}
