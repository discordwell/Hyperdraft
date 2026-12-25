// The marks on the table of whatever he has in hand, carried, raised or aimed (places.ts): a dashed ring at the feet of
// every man who takes it, red where it is played on him and the spend's yellow where it stops his move; a second ring
// inside it where it would fell him, or where the move it stops is a blow; the ring whole on the one it is over or will
// hit. A card that names nobody frames the room. (ui-v2-additions section 1, mock a1-aim-next.) From a raised card a
// dashed line runs to that one's chest; one in the air lies on him itself (DragLayer). All of it stands under the plates
// and chips, so that no number is hidden.

import type { CardUid } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { Rect } from "../shared/layout/screens.ts";
import { UP } from "./drag.ts";
import { handPlaces } from "./hand-places.ts";
import type { EncounterModel, PlayOption } from "./model.ts";
import type { Held, Places } from "./places.ts";
import { ROOM, boxAt, manAt, placesOf, stopsHim } from "./places.ts";
import { RoomFrame } from "./RoomFrame.tsx";
import type { Aim } from "./targeting.ts";

/** The point on a target the line ends at: its chest (the mock's 45% down from the head). */
function chest(m: EncounterModel, i: number): { readonly x: number; readonly y: number } {
  const feet = m.layout.enemyFeet[i]!;
  return { x: feet.x, y: feet.y - (m.layout.enemyDrawn[i] ?? m.layout.figureH) * 0.55 };
}

/** The enemy the card will hit: the one it is over, the one in focus while aiming, or a raised card's only target. */
export function aimedAt(options: readonly PlayOption[], held: Held | null, carried: boolean, aim: Aim): number | null {
  if (held !== null && held.zone !== null) return held.zone === "play" ? held.target : null;
  if (carried) return null;
  if (aim.focus !== null) return aim.focus;
  const targets = options.flatMap((o) => (o.target === null ? [] : [o.target]));
  return targets.length === 1 ? targets[0]! : null;
}

/** Whether the move of his that a card stops is a blow. */
const strongAt = (places: Places, uid: number): boolean => (places.get(boxAt(uid, false)) ?? places.get(boxAt(uid, true)))?.strong === true;

/** Half a ring's width, over a man's plate and his own place in the row. */
const wide = (plate: Rect, own: Rect): number => Math.min(plate.w, own.w) * 0.46;

/** Half a ring's height, at u = 1. */
const RY = 19;

/** One man's ring, on a halo of its own, so it reads on a red floor (the cellar) as on a dark one. */
function Ring(props: { readonly uid: number; readonly at: { readonly x: number; readonly y: number }; readonly rx: number; readonly u: number; readonly on: boolean; readonly strong: boolean; readonly stops: boolean }) {
  const { u, on, strong } = props;
  const dash = on ? undefined : `${9 * u} ${7 * u}`;
  const ring = props.stops ? "var(--spot)" : "var(--aim-ring)";
  const halo = props.stops ? "var(--ink)" : "var(--aim-halo)";
  const oval = (k: number, stroke: string, strokeWidth: number, dashed: string | undefined) => <ellipse cx={props.at.x} cy={props.at.y} rx={props.rx * k} ry={RY * u * k} style={{ fill: "none", stroke, strokeWidth: strokeWidth * u, strokeDasharray: dashed, strokeLinecap: "round" }} />;
  return (
    <g data-aim-ring={props.uid} data-aim-solid={on ? "true" : undefined} data-strong={strong ? "true" : undefined} data-stops={props.stops ? "true" : undefined}>
      {/* The floor he stands on is lit with it, so that he is seen to be meant from across the room. */}
      <ellipse cx={props.at.x} cy={props.at.y} rx={props.rx} ry={RY * u} style={{ fill: ring, opacity: on ? 0.6 : 0.35 }} />
      {oval(1, halo, on ? 9 : 7, dash)}
      {oval(1, ring, on ? 5 : 4, dash)}
      {strong && oval(0.66, halo, 7, undefined)}
      {strong && oval(0.66, ring, 4, undefined)}
    </g>
  );
}

export function AimLayer(props: { readonly m: EncounterModel; readonly options: readonly PlayOption[]; readonly aim: Aim; readonly held: Held | null; /** It is in the air, not raised in the hand. */ readonly carried: boolean; /** Whom a card for the whole room has swing at him. */ readonly swing: ReadonlySet<number> }) {
  const store = useStore();
  const snap = useSnap();
  const { m, options, held, carried } = props;
  const l = m.layout;
  const u = l.u;
  const uid = held?.uid ?? snap.selected;
  if (uid === null) return null;
  const places = placesOf(store, m, uid as CardUid);
  const at = aimedAt(options, held, carried, props.aim);
  // A blow at a man who keeps somebody in front of him lands on them, and the line says so.
  const front = m.faceOf(uid)?.type === "attack" ? m.enc.enemies.find((e) => e.uid === at)?.coveredBy : undefined;
  const solid = front ?? at;
  const i = solid === null ? -1 : m.pv.enemies.findIndex((e) => e.uid === solid);
  const slot = carried ? undefined : handPlaces(store).of(m).get(uid as CardUid);
  const from = slot === undefined ? null : { x: slot.x + slot.w / 2, y: slot.y - UP * u };
  const to = i >= 0 ? chest(m, i) : null;
  // One that swings wide hits every man in the room, whoever it is aimed at (Drunk and Disorderly).
  const face = m.faceOf(uid);
  const everybody = solid !== null && face !== null && "miss" in face && face.miss === "sweeps";
  const W = l.backdrop.w;
  const H = l.backdrop.h;
  const men = [...m.pv.enemies.map((e, k) => ({ uid: e.uid as number, feet: l.enemyFeet[k]!, rx: wide(l.enemyPlates[k]!, l.enemySlots[k]!) })), ...m.lying.map((d) => ({ uid: d.uid, feet: d.feet, rx: wide(d.plate, d.slot) }))];
  const room = props.aim.stops === true ? undefined : places.get(ROOM);
  return (
    <>
      <svg data-region="aim-rings" aria-hidden="true" width={W} height={H} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible" }}>
        {men.map((e) => {
          // Given to one of several, only they are lit, he himself where his box takes it.
          if (props.aim.stops === true) return props.aim.keys.has(e.uid) ? <Ring key={e.uid} uid={e.uid} at={e.feet} rx={e.rx} u={u} on={e.uid === props.aim.focus} strong={strongAt(places, e.uid)} stops /> : null;
          const spot = places.get(manAt(e.uid));
          // Whoever stands in front of the one it is aimed at wears its ring though it cannot be aimed at him.
          if (spot === undefined && e.uid !== solid && !props.swing.has(e.uid)) return null;
          const stops = stopsHim(spot?.goes.zone) || spot?.goes.zone === "now";
          return <Ring key={e.uid} uid={e.uid} at={e.feet} rx={e.rx} u={u} on={e.uid === solid || props.swing.has(e.uid) || (everybody && !stops) || (stops && held?.zone === spot!.goes.zone && held.target === e.uid)} strong={spot?.strong === true} stops={stops} />;
        })}
      </svg>
      {room !== undefined && <RoomFrame m={m} hot={held?.zone === "play"} strong={room.strong} />}
      {from !== null && to !== null && (
        <svg data-region="aim-line" data-aim-from={`${Math.round(from.x)},${Math.round(from.y)}`} data-aim-to={`${Math.round(to.x)},${Math.round(to.y)}`} aria-hidden="true" width={W} height={H} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible" }}>
          <path d={`M${from.x} ${from.y} Q ${(from.x + to.x) / 2} ${Math.min(from.y, to.y) - 120 * u} ${to.x} ${to.y}`} style={{ fill: "none", stroke: "var(--aim-halo)", strokeWidth: 7 * u, strokeLinecap: "round", strokeDasharray: `${10 * u} ${7 * u}`, opacity: 0.55 }} />
          <path d={`M${from.x} ${from.y} Q ${(from.x + to.x) / 2} ${Math.min(from.y, to.y) - 120 * u} ${to.x} ${to.y}`} style={{ fill: "none", stroke: "var(--aim-line)", strokeWidth: 4 * u, strokeLinecap: "round", strokeDasharray: `${10 * u} ${7 * u}` }} />
          <circle cx={to.x} cy={to.y} r={6 * u} style={{ fill: "var(--aim-line)", stroke: "var(--aim-halo)", strokeWidth: 2 * u }} />
        </svg>
      )}
    </>
  );
}

/** The light that falls on whoever moves before your cards land, for a card laid past your limit (plan.ts `firstOf`): it goes with the card. */
export function FirstLayer(props: { readonly m: EncounterModel; readonly first: readonly number[] }) {
  const l = props.m.layout;
  if (props.first.length === 0) return null;
  return (
    <svg data-region="goes-first" aria-hidden="true" width={l.backdrop.w} height={l.backdrop.h} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible", mixBlendMode: "screen" }}>
      <defs>
        <linearGradient id="goes-first-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--spot)" stopOpacity="0" />
          <stop offset="0.35" stopColor="var(--spot)" stopOpacity="0.2" />
          <stop offset="1" stopColor="var(--spot)" stopOpacity="0.42" />
        </linearGradient>
      </defs>
      {props.m.pv.enemies.map((e, k) => {
        if (!props.first.includes(e.uid)) return null;
        const at = l.enemyFeet[k]!;
        const rx = wide(l.enemyPlates[k]!, l.enemySlots[k]!) * 1.2;
        const ry = RY * 1.3 * l.u;
        const top = Math.max(0, at.y - (l.enemyDrawn[k] ?? l.figureH) * 1.4);
        return (
          <g key={e.uid} data-goes-first-light={e.uid}>
            <path d={`M${at.x - rx * 0.3} ${top}L${at.x + rx * 0.3} ${top}L${at.x + rx} ${at.y}A${rx} ${ry} 0 0 1 ${at.x - rx} ${at.y}Z`} style={{ fill: "url(#goes-first-beam)", filter: `blur(${5 * l.u}px)` }} />
            <ellipse cx={at.x} cy={at.y} rx={rx} ry={ry} style={{ fill: "var(--spot)", opacity: 0.55 }} />
          </g>
        );
      })}
    </svg>
  );
}
