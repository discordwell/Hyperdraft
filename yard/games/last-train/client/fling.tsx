// A Cinder thrown out of the ash pan (mechanics/train/fling.ts), as a card of the hand is played: a press on the pan picks
// the top one up and puts it back, a press on a foe throws it there; or it is dragged onto a foe, and where one foe stands
// alone it may be let go anywhere on the open ground. What a press and a drop do is the shell's one rule for a card
// (ui/hand/plays.ts). The turn the page shows is the one a release would leave (ahead.tsx).

import type { PointerEvent, ReactNode } from "react";
import { useState, useSyncExternalStore } from "react";
import type { ActionKey, Legal, Rect } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useInputKind } from "../../../packages/shell/src/app/input.ts";
import { designPoint, drags, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import type { Place, Spot, Then } from "../../../packages/shell/src/ui/hand/plays.ts";
import { aimedSpot, dropCard, outcome, spotUnder, spotsOf } from "../../../packages/shell/src/ui/hand/plays.ts";
import { Burning } from "./coal.tsx";
import type { Shape } from "./shape.tsx";
import { ZONE } from "./shape.tsx";
import { DRAW } from "./skin.tsx";
import { PAN_LUMP, waysOf } from "./table.tsx";
import { letGoAt } from "./thrown.tsx";

const holds = (r: Rect, x: number, y: number): boolean => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

/** The Cinder on top of the pan as something to play: its ways, and its places among those of the table: the foes. Pure. */
export function lumpOf(legal: readonly Legal<Shape>[], places: readonly Place[]) {
  const card = { ways: waysOf(legal, PAN_LUMP) };
  return { card, spots: spotsOf(card, places.filter((p) => p.exact !== true)) };
}
type LumpHeld = ReturnType<typeof lumpOf>;

/** What letting it go at a point of the page does: nothing over the pan it came from. Pure. */
export function dropLump(lump: LumpHeld, over: string | null, up: boolean): Then {
  return dropCard(lump.card, lump.spots, over, { up, marked: [] });
}
export const lumpUnder = (lump: LumpHeld, pan: Rect, hand: Rect, ground: Rect, x: number, y: number, low: number | null = null, reach?: number): string | null => (holds(pan, x, y) ? null : spotUnder(lump.spots, hand, ground, x, y, low, reach));

const overNow = (): string | null | undefined => {
  const d = drags.get();
  return d?.from === ZONE.pan ? d.over : undefined;
};
/** Where the lump in the air is held; undefined while none is. */
export const useLumpDragged = (): string | null | undefined => useSyncExternalStore(drags.subscribe, overNow, overNow);

/** The act the lump would make where it is held, or where the pointer rests with it up; null for none. */
export const lumpKey = (lump: LumpHeld, over: string | null, dragged: boolean): ActionKey | null => outcome(lump.card, lump.spots, over, { up: !dragged, marked: [] }, dragged).key;
/** The place it would go to. */
export const lumpAim = (lump: LumpHeld, over: string | null, dragged: boolean): Spot | null => aimedSpot(lump.card, lump.spots, over, dragged);

/** How large the lump in the air counts as, and how far over a finger its middle is held, so the finger does not lie on it. */
const LUMP = 34, OVER_FINGER = 34;

/** Watches a press on the pan for a drag; one that never moves is a press, which picks the lump up. */
export function liftLump(e: PointerEvent, o: { readonly lump: LumpHeld; readonly up: boolean; readonly hand: Rect; readonly ground: Rect; readonly pan: Rect; readonly blocked: () => boolean; readonly act: (key: ActionKey) => void; readonly aims: (up: boolean) => void }): void {
  const { x, y } = designPoint(e.nativeEvent.clientX, e.nativeEvent.clientY), over = e.nativeEvent.pointerType === "touch" ? OVER_FINGER : 0;
  startDrag({
    uid: PAN_LUMP,
    from: ZONE.pan,
    event: e.nativeEvent,
    card: { x: x - LUMP / 2, y: y - over - LUMP / 2, w: LUMP, h: LUMP },
    away: true,
    blocked: o.blocked,
    over: (x, y, low, reach) => lumpUnder(o.lump, o.pan, o.hand, o.ground, x, y, low, reach),
    onDrop: (_, over, held) => {
      const then = dropLump(o.lump, over, o.up);
      if (then.t !== "play") {
        o.aims(then.t === "up");
        return then.t === "up" ? "taken" : "none";
      }
      letGoAt(held);
      o.act(then.key);
      return "taken";
    },
  });
}

/** The lump in the air, alight, about its middle. */
export function LumpGhost(props: { readonly size: number }) {
  const d = useSyncExternalStore(drags.subscribe, drags.get, drags.get);
  if (d === null || d.from !== ZONE.pan) return null;
  return (
    <svg data-drag-ghost={d.uid} aria-hidden="true" width={1} height={1} style={{ position: "absolute", left: d.x, top: d.y, zIndex: "var(--z-flight)", overflow: "visible", pointerEvents: "none", color: DRAW.line }}>
      <Burning x={0} y={0} size={props.size} turn={-14} deg={0} />
    </svg>
  );
}

/** Each foe the lump can be thrown at, marked: while it is up, a press on one throws it. */
export function LumpPlaces(props: { readonly lump: LumpHeld; readonly dragged: string | null | undefined; readonly mark: (place: string, lit: boolean) => ReactNode; readonly onAt: (over: string | null) => void }) {
  const { lump, dragged } = props;
  const [at, setAt] = useState<string | null>(null);
  const aim = lumpAim(lump, dragged === undefined ? at : dragged, dragged !== undefined);
  const rests = (over: string | null): void => (setAt(over), props.onAt(over));
  return (
    <div data-at-once="" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "calc(var(--z-live) + 1)" }}>
      {lump.spots.map((s) => (
        <div key={s.id} data-mark={s.name} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {(aim === null || aim.id === s.id) && props.mark(s.name, aim?.id === s.id)}
        </div>
      ))}
      {dragged === undefined && lump.spots.map((s) => <LumpPlace key={s.id} spot={s} onAt={(on) => rests(on ? s.id : null)} />)}
    </div>
  );
}

function LumpPlace(props: { readonly spot: Spot; readonly onAt: (on: boolean) => void }) {
  const { spot } = props;
  const tip = useTip({ title: spot.says, line: `${useInputKind() === "touch" ? "Tap" : "Press"} to throw the Cinder at ${spot.says}.` });
  if (spot.does.t !== "play") return null;
  return (
    <span style={{ display: "contents" }} onPointerEnter={() => props.onAt(true)} onPointerLeave={() => props.onAt(false)} onFocus={() => props.onAt(true)} onBlur={() => props.onAt(false)}>
      <ActionButton actionKey={spot.does.key} tip={tip} control="aim-at" attrs={{ "data-spot": spot.id }} style={{ position: "absolute", left: spot.rect.x, top: spot.rect.y, width: spot.rect.w, height: spot.rect.h, padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "none", boxShadow: "none", pointerEvents: "auto", cursor: "pointer" }}>
        {null}
      </ActionButton>
    </span>
  );
}
