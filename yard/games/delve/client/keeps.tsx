// A keepsake that acts is seen to act. As asked (2026-12-23): "it stirs in its row and what it gives goes from it to where it
// lands." The rules say which acts before they tell what it gives (core's `triggered`; mechanics/acts.ts): it hops in the run
// bar, and the sign of what it gives flies from there to each it is for. The replay tells what was given as that is there.

import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Beat, Block, FigureId, Log, MotionLevel, Rect } from "../../../packages/shell/src/game.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { domLocate } from "../../../packages/shell/src/stage/fx/fx.ts";
import { STAMP, speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { isBlock } from "../../../packages/shell/src/game.ts";
import type { UnitRef } from "../../../packages/core/src/index.ts";
import type { KeepsakeKey } from "../content/pool/skeleton.ts";
import { KEEP, keepsakeId } from "../mechanics/course/keepsakes.ts";
import { COURSE, NOISE } from "../mechanics/types.ts";
import { useLively } from "./lively.ts";
import { isPhone } from "./phone/fight.tsx";
import { type DelveEvent, type DelveObs, type DelveView, type GlyphName, HERO, ZONE, foeFigure, keepsakeArt, turnIn } from "./shape.tsx";
import { type FightLayout, blockAt } from "./table.tsx";

/** Where what a keepsake gives lands: on somebody, on a block of the course (below 0: beside it), or in the hand. */
type Lands = { readonly on: FigureId } | { readonly block: number } | { readonly hand: true };
/** What one gives: its sign, or its own picture where that has none, to each it is for. */
export type Gift = { readonly relic: string; readonly sign: GlyphName | null; readonly to: readonly Lands[]; /** On its way so long, and each lands so long after the one before: a status is stamped on one foe after another (ms at Normal). */ readonly ms: number; readonly each: number };
type GiftBeat = Extract<Beat, { readonly beat: "hold" }> & { readonly gift: Gift };
const giftOf = (b: Beat): Gift | null => (b.beat === "hold" && "gift" in b ? (b as GiftBeat).gift : null);

/** What it gives is there in so long, and it is still again in its row in so long: ms at Normal. */
const FLIES = 200, STIRS = 340, LANDS = 90;

const figureOf = (u: UnitRef): FigureId => (u.unit === "player" ? HERO : foeFigure(u.uid));

/** What the event tells of a gift: where it lands and its sign; null where it is no part of one, and "over" where the gift is told. */
function landsBy(x: DelveEvent | Block<DelveEvent>): { readonly to: Lands; readonly sign: GlyphName | null } | "over" | null {
  if (isBlock(x)) return "over";
  switch (x.e) {
    case "block":
      return { to: { on: figureOf(x.unit) }, sign: "guard" };
    case "status":
      return { to: { on: figureOf(x.unit) }, sign: x.status as string as GlyphName };
    case "hp":
      return { to: { on: figureOf(x.unit) }, sign: null };
    case "cardMoved":
      return x.to === "hand" ? { to: { hand: true }, sign: null } : null;
    case "cardGained":
      return null;
    case "mech":
      return x.by === COURSE && x.ev === "built" ? { to: { block: x.about?.block ?? -1 }, sign: null } : "over";
    default:
      return "over";
  }
}

/** The keepsake `relic` acts, by the event at `i` of `list`: what it gives is told by those after it. Nothing where it gives nobody anything. */
export function giftBeats(relic: string, { list, i }: { readonly list: Log<DelveEvent>; readonly i: number }): readonly Beat[] {
  const to = new Map<string, Lands>();
  let sign: GlyphName | null = null, stamped = false;
  for (const x of list.slice(i + 1)) {
    const lands = landsBy(x);
    if (lands === "over") break;
    if (lands === null) continue;
    to.set(JSON.stringify(lands.to), lands.to);
    sign ??= lands.sign;
    stamped ||= !isBlock(x) && x.e === "status";
  }
  // Of many that act in a row, as a fight opens, each is quicker, and no more than half as long.
  const row = list.filter((x) => !isBlock(x) && x.e === "triggered").length, ms = Math.round(FLIES * Math.max(0.5, Math.min(1, 3 / row)));
  const gives: GiftBeat = { beat: "hold", ms, gift: { relic, sign, to: [...to.values()], ms, each: stamped ? STAMP.gap : 0 } };
  return to.size === 0 ? [] : [gives];
}

/** The keepsake `relic` does something with nothing to give: it is seen to stir. */
const stirBeat = (relic: string): Beat => ({ beat: "hold", ms: 0, gift: { relic, sign: null, to: [], ms: 0, each: 0 } }) as GiftBeat;

/** What the log tells of the event's place in it: a foe's own act, or else whether block 1 has fired just once before in this Work; and of a hit on her that is a foe's blow and no snap, whether it goes past her walls. */
export type Within = ({ readonly theirs: true } | { readonly theirs: false; readonly again: boolean }) & { readonly blow: { readonly past: boolean } | null };

/**
 * The keepsakes that have a part in what the event tells and give nothing by themselves: the one its rule names, those
 * that change a blow or a snap on her as it lands, a card as it fires, and what the dark
 * sends or hears.
 */
export function partBeats(e: DelveEvent, at: { readonly view: DelveView; readonly before?: DelveObs | null; readonly level?: MotionLevel }, within: Within): readonly Beat[] {
  if (at.level === "off" || at.before == null) return [];
  const has = (key: KeepsakeKey): boolean => at.before!.inner.run.relics.some((r) => r.relic === keepsakeId(key));
  const parts = ((): readonly KeepsakeKey[] => {
    if (e.e === "hit" && e.attack && e.target.unit === "player") {
      if (within.blow === null) return ["apron"];
      return ["hardhat", ...(turnIn(at.view) <= KEEP.pocketmirror.turns ? (["pocketmirror"] as const) : []), ...(within.blow.past ? (["apron"] as const) : [])];
    }
    if (e.e !== "mech") return [];
    if (e.by === COURSE) return e.ev === "fired" && e.about?.block === 0 ? ["plumb", ...(!within.theirs && within.again ? (["doublehook"] as const) : [])] : [];
    // A mark passed lifts every card under the Echo Stone; who comes in is heavier for the Night's Bargain.
    return e.by !== NOISE ? [] : e.ev === "marked" ? ["echostone"] : e.ev === "arrived" ? ["bargain"] : [];
  })();
  return [...(e.e === "mech" && e.about?.relic !== undefined ? [stirBeat(e.about.relic)] : []), ...parts.filter(has).map((key) => stirBeat(keepsakeId(key)))];
}

type Flight = { readonly key: string; readonly gift: Gift; readonly from: Rect; readonly to: readonly { readonly x: number; readonly y: number }[]; readonly ms: number; readonly each: number };
const mid = (r: Rect) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

/** A keepsake's own loop on her belt. */
const loopOf = (relic: string): string => `[data-relic="${relic}"]`;
/** Where that is on the page; null where she has none. */
export const keptAt = (relic: string): Rect | null => domLocate(loopOf(relic));
/** What a keepsake does as it does something: it swings on its loop (as asked, 2026-12-23: "A keepsake that does something shakes on its loop"). */
const SWINGS: Keyframe[] = [{ transform: "none" }, { transform: "translateY(-3px) scale(1.25) rotate(-20deg)", offset: 0.18 }, { transform: "translateY(-2px) scale(1.2) rotate(17deg)", offset: 0.4 }, { transform: "scale(1.1) rotate(-11deg)", offset: 0.62 }, { transform: "rotate(6deg)", offset: 0.82 }, { transform: "none" }];

/** Where a gift lands on the page: a figure's breast, a block of the course, or the hand. */
function placeOf(to: Lands, l: FightLayout): { readonly x: number; readonly y: number } | null {
  if ("block" in to) return mid(to.block < 0 ? l.beside : blockAt(l.course, to.block));
  if ("hand" in to) {
    const hand = domLocate(`[data-zone="${ZONE.hand}"]`);
    return hand === null ? null : mid(hand);
  }
  const f = l.figures.find((x) => x.id === to.on);
  return f === undefined ? null : { x: f.feet.x, y: f.feet.y - f.height * 0.5 };
}

const CSS_GIFTS = "@keyframes delve-gift{from{opacity:1;transform:translate(-50%,-50%) translate(var(--from-x),var(--from-y)) scale(.7)}25%{opacity:1;transform:translate(-50%,-50%) translate(var(--from-x),calc(var(--from-y) + 14px)) scale(1.15)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}@keyframes delve-gift-lands{to{opacity:0;transform:translate(-50%,-50%) scale(1.5)}}";
const SIZE = { desk: 36, phone: 24 } as const;

/** What the keepsakes give, over the fight's page, each on its way as the replay tells that it acts. */
export function Gifts(props: { readonly l: FightLayout }) {
  const store = useStore(), lively = useLively(), k = speedFactor[useSnap().shell.settings.speed], at = useRef(props.l);
  useLayoutEffect(() => { at.current = props.l; });
  const [flights, setFlights] = useState<readonly Flight[]>([]);
  useEffect(() => {
    if (!lively) return;
    let n = 0;
    return store.replayer.subscribe((d) => {
      if (d.snap) return setFlights((was) => (was.length === 0 ? was : []));
      for (const gift of d.beats.flatMap((b) => giftOf(b) ?? [])) {
        const from = keptAt(gift.relic);
        if (from === null) continue;
        document.querySelector(loopOf(gift.relic))!.animate(SWINGS, { duration: STIRS * k, easing: "ease-out" });
        if (gift.to.length > 0) setFlights((was) => [...was.slice(-3), { key: `${d.at}-${++n}`, gift, from, to: gift.to.flatMap((to) => placeOf(to, at.current) ?? []), ms: gift.ms * k, each: gift.each * k }]);
      }
    });
  }, [store, lively, k]);
  // What has landed is gone from the page: a still page holds none of it.
  const over = Math.max(0, ...flights.map((f) => f.ms + f.each * f.to.length)) + LANDS;
  useEffect(() => {
    if (flights.length === 0) return;
    const t = setTimeout(() => setFlights([]), over);
    return () => clearTimeout(t);
  }, [flights, over]);
  if (flights.length === 0) return null;
  return (
    <div data-gifts="" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 7 }}>
      <style>{CSS_GIFTS}</style>
      {flights.flatMap((f) =>
        f.to.map((to, i) => {
          const from = mid(f.from), goes: CSSProperties = { ["--from-x" as never]: `${from.x - to.x}px`, ["--from-y" as never]: `${from.y - to.y}px`, animation: `delve-gift ${Math.round(f.ms)}ms ${Math.round(i * f.each)}ms cubic-bezier(.45,0,.85,.7) backwards, delve-gift-lands ${LANDS}ms ${Math.round(f.ms + i * f.each)}ms ease-out forwards` };
          const size = isPhone(props.l) ? SIZE.phone : SIZE.desk;
          return (
            <span key={`${f.key}-${i}`} data-gift={f.gift.relic} style={{ position: "absolute", left: to.x, top: to.y, display: "inline-flex", ...goes }}>
              {f.gift.sign === null ? <Art artKey={keepsakeArt(f.gift.relic)} w={size} h={size} fit="contain" /> : <Glyph name={f.gift.sign} size={size} />}
            </span>
          );
        }),
      )}
    </div>
  );
}
