// The carriage a foe will take before the turn is ended: felled by the turn as it is laid out, it becomes another who
// climbs aboard (`FoeData.then`), and the carriage it climbs onto sits out for as long as it stands there. That carriage
// is grey, and what the foe wears hangs on its small card. Which one it is, is read off the turn (forecast.ts `arrives`):
// it goes with a card taken back, and moves with a card laid behind.
//
// 2026-12-24, as asked: "the carriage he will take shows it before the pull: his hat on it, and it goes grey, because it
// does nothing while he stands there."

import type { CSSProperties } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import type { TurnAhead } from "../mechanics/train/forecast.ts";
import { figureSheet, figureUrl, paintedId } from "./art.tsx";
import { paceOf } from "./going.ts";
import { isRider } from "./layout.tsx";
import type { Spot } from "./shape.tsx";
import { ART } from "./shape.tsx";
import { hatOf } from "./rail/ride.ts";
import { becomes } from "./table.tsx";
import { climbsHere } from "./words.tsx";

/** Who climbs onto a carriage as this turn ends: the kind that comes, whether the carriage works on under it (then it keeps its colour), and what the page says of it there. */
export type Claim = { readonly comes: string; readonly works: boolean; readonly words: TipWords };

/** The carriages foes climb onto in place of those the turn fells, by flatcar. One who finds no carriage to stand on claims none. */
export function claimsOf(turn: TurnAhead | null, foes: readonly { readonly uid: unknown; readonly enemy: unknown; readonly name: string }[]): ReadonlyMap<number, Claim> {
  return new Map(
    foes.flatMap((e) => {
      const comes = becomes(turn, e.uid as number, String(e.enemy));
      if (comes === null || comes.on === null) return [];
      const works = turn!.worksBoarded;
      const line = isRider(String(e.enemy)) ? climbsHere("the Devil", "he", works) : climbsHere(e.name.replace(/^The /, "the "), "it", works);
      return [[comes.on, { comes: comes.key, works, words: { title: String((game.content.enemies[comes.key as never] as { readonly name: string } | undefined)?.name ?? comes.key), line } }] as const];
    }),
  );
}

/** How grey a claimed carriage and its card's picture are: no colour, and near as light as they were, where one that sits out is dark. */
export const CLAIMED_GREY = "grayscale(1) brightness(.93)";

/** How far past its outline a carriage is taken grey, as a share of its length: as far as the ride sways it (rail/ride.ts), or a line of its paint shows at one side. */
const SWAYS = 0.022;

/** Takes the colour out of a carriage as it stands on the rail: what the stage draws there, inside the outline of the carriage's own picture. */
export function ClaimedCar(props: { readonly flatcar: number; readonly car: Spot }) {
  const { box, art } = props.car;
  const [url, sheet] = [figureUrl(art, "idle"), figureSheet(paintedId(art) ?? "", "idle")];
  const [l, t, r, b] = sheet?.box ?? [0, 0, 1, 1];
  const [kx, ky] = [box.w / (r - l), box.h / (b - t)];
  const m = SWAYS * box.w;
  const laid = [[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]].map(([x, y]) => `${m - l * kx + x!}px ${m - t * ky + y!}px`);
  const mask = url === null ? {} : { maskImage: laid.map(() => `url("${url}")`).join(", "), maskRepeat: "no-repeat", maskSize: `${(sheet?.w ?? 1) * kx}px ${(sheet?.h ?? 1) * ky}px`, maskPosition: laid.join(", ") };
  return <span data-claimed-car={props.flatcar} aria-hidden="true" style={{ ...at({ x: box.x - m, y: box.y - m, w: box.w + 2 * m, h: box.h + 2 * m }), pointerEvents: "none", backdropFilter: CLAIMED_GREY, WebkitBackdropFilter: CLAIMED_GREY, ...mask }} />;
}

/** The hat on a small card, in shares of the card's width: how wide, where its middle is, and how far down the card its foot; its pale rim, and the sign in its place, in px. */
const HAT = { w: 1.02, x: 0.34, down: 0.2, rim: 1.4, sign: 26 } as const;
const DROPS_IN = "@keyframes lt-claims { from { transform: translateY(-14px) rotate(-7deg); opacity: 0 } }";
const outlineOf = (points: readonly (readonly number[])[]): string => `M${points.map(([x, y]) => `${x} ${y}`).join("L")}Z`;

/** Where the hat of the one who comes hangs on the page: `chip`, the small card it is on; `top`, how high it may reach; `lifted`, px it stands higher, clear of what is on that corner. */
export function hatRect(claim: Claim, chip: Rect, top: number, lifted: number): Rect {
  const box = hatOf(ART.foe(claim.comes))?.box;
  const w = box === undefined ? HAT.sign : HAT.w * chip.w;
  const h = box === undefined ? HAT.sign : (w * (box[3] - box[1])) / (box[2] - box[0]);
  return { x: chip.x + HAT.x * chip.w - w / 2, y: Math.max(top, chip.y + HAT.down * chip.w - h - lifted), w, h };
}

/**
 * What the one who comes wears, hung on the top left corner of the small card of the carriage it will climb onto, cut out of
 * its own picture (rail/foes.json `hat`); the sign of a foe aboard for one whose row names none. Pointed at, or held by a
 * finger, it says what happens. `rect`: where (`hatRect`), from the corner of what holds it. `laid`: on a card laid this
 * turn, which a tap takes back: the hat lies over a third of it, so a tap on the hat does the same.
 */
export function ClaimedBy(props: { readonly flatcar: number; readonly claim: Claim; readonly rect: Rect; readonly laid: boolean }) {
  const { claim, rect } = props;
  const pace = paceOf(useStore().getSnapshot().shell);
  const tip = useTip(claim.words, { focusable: false, acts: props.laid });
  const art = ART.foe(claim.comes);
  const [hat, url, sheet] = [hatOf(art), figureUrl(art, "idle"), figureSheet(paintedId(art) ?? "", "idle")];
  const [l, t, r, b] = hat?.box ?? [0, 0, 1, 1];
  const comes: CSSProperties = pace === 0 ? {} : { animation: `lt-claims ${200 * pace}ms cubic-bezier(.3, 0, .4, 1)`, transformOrigin: "20% 100%" };
  return (
    <span {...tip} data-claimed={props.flatcar} data-claimed-by={claim.comes} data-tip-clear="" role="img" aria-label={claim.words.line} style={{ ...at(rect), display: "block", ...comes }}>
      {pace > 0 && <style>{DROPS_IN}</style>}
      {hat !== null && url !== null && sheet !== null ? (
        <svg aria-hidden="true" viewBox={`${l} ${t} ${r - l} ${b - t}`} width={rect.w} height={rect.h} style={{ display: "block", overflow: "visible", filter: [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => `drop-shadow(${x! * HAT.rim}px ${y! * HAT.rim}px 0 var(--game-ink-steel))`).join(" ") }}>
          <clipPath id={`hat-${claim.comes}`}>
            <path d={outlineOf(hat.cut)} />
          </clipPath>
          <g clipPath={`url(#hat-${claim.comes})`}>
            <image href={url} width={sheet.w} height={sheet.h} />
            {/* The brim runs on where his head was. */}
            <path d={outlineOf(hat.under)} fill={hat.brim} />
            <path d={outlineOf(hat.cut)} fill="none" stroke="var(--game-ink-plum-deep)" strokeWidth={4} />
          </g>
        </svg>
      ) : (
        <span style={{ display: "grid", placeItems: "center", width: rect.w, height: rect.h, boxSizing: "border-box", borderRadius: 4, background: "var(--plate)", color: "var(--on-plate)", border: "1px solid var(--game-ink-steel)" }}>
          <Glyph name="aboard" size={18} />
        </span>
      )}
    </span>
  );
}
