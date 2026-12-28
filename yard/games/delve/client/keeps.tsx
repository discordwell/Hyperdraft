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
export type Gift = { readonly relic: string; readonly sign: GlyphName | null; readonly to: readonly Lands[]; /** On its way so long, and each lands so long after the one before: a status is stamped on one foe after another (ms at Normal). */ readonly ms: number; readonly each: number; /** It sets out so long after its beat. */ readonly waits: number };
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

/** An event's place in its block. */
type Place = { readonly list: Log<DelveEvent>; readonly i: number };

/** What the keepsake that acts at `i` gives, told by the events after it up to `end`. */
function giftAt({ list, i }: Place): { readonly to: readonly Lands[]; readonly sign: GlyphName | null; readonly stamped: boolean; readonly end: number } {
  const to = new Map<string, Lands>();
  let sign: GlyphName | null = null, stamped = false, end = i + 1;
  for (; end < list.length; end++) {
    const x = list[end]!, lands = landsBy(x);
    if (lands === null) continue;
    // Cards that come after anything else it gave are the turn's own deal.
    if (lands === "over" || ("hand" in lands.to && [...to.values()].some((t) => !("hand" in t)))) break;
    to.set(JSON.stringify(lands.to), lands.to);
    sign ??= lands.sign;
    stamped ||= !isBlock(x) && x.e === "status";
  }
  return { to: [...to.values()], sign, stamped, end };
}

/**
 * As a fight or a turn opens, the hand is dealt under what the keepsakes give (the coordinator, 2026-12-24: "deal under the
 * keepsakes. No number may change before its own sign has said so"): their signs leave one on another, each to land as its
 * own number changes, the numbers change so long apart, and the first card is on its way so long after the last; ms at
 * Normal. Every fight opened on an empty hand for a second and more.
 */
const OPENS = 70;
type Around = readonly Block<DelveEvent>[];
const actsOf = (x: DelveEvent | Block<DelveEvent> | undefined): string | null => (x !== undefined && !isBlock(x) && x.e === "triggered" && x.by.src === "relic" ? x.by.relic : null);

/** What is told from a fight's opening, or a turn's, to its first card; nothing for an event told anywhere else. */
function openingOf(within: Around, log: Log<DelveEvent>): Log<DelveEvent> {
  const block = within.at(-1), around = within.at(-2)?.children ?? log, k = block === undefined ? -1 : around.indexOf(block);
  const named = (x: DelveEvent | Block<DelveEvent> | undefined, name: string): Log<DelveEvent> => (x !== undefined && isBlock(x) && x.block === name ? x.children : []);
  const all = k < 0 ? [] : block!.block === "encounterStart" ? [...block!.children, ...named(around[k + 1], "turnStart")] : block!.block === "turnStart" ? [...named(around[k - 1], "encounterStart"), ...block!.children] : [];
  return all.slice(0, Math.max(0, all.findIndex((x) => !isBlock(x) && x.e === "cardMoved" && x.to === "hand")));
}

/** The keepsakes that act in an opening, by the place of each: the first of those whose signs leave together, and how long after its own each leaves. */
function leavesIn(opening: Log<DelveEvent>): ReadonlyMap<number, { readonly first: number; readonly waits: number }> {
  const out = new Map<number, { readonly first: number; readonly waits: number }>();
  let first = -1, waits = 0, end = 0;
  opening.forEach((x, i) => {
    if (actsOf(x) !== null) {
      if (first < 0) [first, waits] = [i, 0];
      out.set(i, { first, waits });
      end = giftAt({ list: opening, i }).end;
    } else if (isBlock(x)) first = -1;
    else if (i < end && (x.e === "status" || (x.e === "block" && x.delta > 0))) waits += OPENS;
    // Whatever else has a time of its own ends the row.
    else if (x.e !== "turnStarted" && x.e !== "intent" && !(x.e === "block" && x.delta <= 0)) first = -1;
  });
  return out;
}

/** So long after the event what follows it is told, where a keepsake gave it before the hand is dealt; null anywhere else. */
export function underGift(e: DelveEvent, within: Around, log: Log<DelveEvent>): number | null {
  const list = openingOf(within, log), i = list.indexOf(e), acts = list.slice(0, Math.max(0, i)).findLastIndex((x) => actsOf(x) !== null);
  return i < 0 || acts < 0 || landsBy(e) === null || i >= giftAt({ list, i: acts }).end ? null : OPENS;
}

/** A keepsake acts, by the event at `i` of `list`: what it gives is told by those after it. Nothing where it gives nobody anything. */
export function giftBeats(within: Around, place: Place, log: Log<DelveEvent>): readonly Beat[] {
  const sends = (at: Place, ms: number, each: number, waits: number, holds: number): readonly GiftBeat[] => {
    const relic = actsOf(at.list[at.i]), { to, sign, stamped } = giftAt(at);
    return relic === null || to.length === 0 ? [] : [{ beat: "hold", ms: holds, gift: { relic, sign, to, ms, each: stamped ? each : 0, waits } }];
  };
  const list = openingOf(within, log), i = list.indexOf(place.list[place.i]!), leaves = leavesIn(list);
  // The first of a row sends the signs of them all.
  if (i >= 0) return [...leaves].filter(([, x]) => x.first === i).flatMap(([k, x]) => sends({ list, i: k }, FLIES, OPENS, x.waits, k === i ? FLIES : 0));
  // Of many that act in a row each is quicker, and no more than half as long.
  const row = place.list.filter((x) => !isBlock(x) && x.e === "triggered").length, ms = Math.round(FLIES * Math.max(0.5, Math.min(1, 3 / row)));
  return sends(place, ms, STAMP.gap, 0, ms);
}

/** The keepsake `relic` does something with nothing to give: it is seen to stir. */
const stirBeat = (relic: string): Beat => ({ beat: "hold", ms: 0, gift: { relic, sign: null, to: [], ms: 0, each: 0, waits: 0 } }) as GiftBeat;

/**
 * What a keepsake gives in the row, told by an event of its own (28 December 2026): the 5 Guard of an empty block, what is left of a
 * hit for the next foe, and what she eats. It goes from its loop to whom it is for before that is told.
 */
function rowGift(e: DelveEvent): Beat | null {
  if (e.e !== "mech" || e.by !== COURSE || e.about?.relic === undefined) return null;
  const goes = (sign: GlyphName | null, on: FigureId): Beat => ({ beat: "hold", ms: FLIES, gift: { relic: e.about!.relic!, sign, to: [{ on }], ms: FLIES, each: 0, waits: 0 } }) as GiftBeat;
  return e.ev === "strewn" ? goes("guard", HERO) : e.ev === "carried" && e.about.foe !== undefined ? goes("hit", foeFigure(e.about.foe)) : e.ev === "fed" ? goes("health", HERO) : null;
}

/** What the log tells of the event's place in it: a foe's own act, or else whether block 1 has fired just once before in this Work; and of a hit on her that is a foe's blow and no snap, whether it goes past her walls; `copy`: a card goes up with another like it (raise.tsx `upAsCopy`). */
export type Within = ({ readonly theirs: true } | { readonly theirs: false; readonly again: boolean }) & { readonly blow: { readonly past: boolean } | null; readonly copy: boolean };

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
    if (within.copy) return ["mould"];
    if (e.e !== "mech") return [];
    if (e.by === COURSE) return e.ev === "fired" && e.about?.block === 0 ? ["plumb", ...(!within.theirs && within.again ? (["doublehook"] as const) : [])] : [];
    // A mark passed lifts every card under the Echo Stone; who comes in is heavier for the Night's Bargain.
    return e.by !== NOISE ? [] : e.ev === "marked" ? ["echostone"] : e.ev === "arrived" ? ["bargain"] : [];
  })();
  return [...(e.e === "mech" && e.about?.relic !== undefined ? [rowGift(e) ?? stirBeat(e.about.relic)] : []), ...parts.filter(has).map((key) => stirBeat(keepsakeId(key)))];
}

type Flight = { readonly key: string; readonly gift: Gift; readonly from: Rect; readonly to: readonly { readonly x: number; readonly y: number }[]; readonly ms: number; readonly each: number; readonly waits: number };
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

const CSS_GIFTS = "@keyframes delve-gift{from{opacity:1;transform:translate(-50%,-50%) translate(var(--from-x),var(--from-y)) scale(.7)}25%{opacity:1;transform:translate(-50%,-50%) translate(var(--from-x),calc(var(--from-y) + 14px)) scale(1.15)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}@keyframes delve-gift-lands{from{opacity:1;transform:translate(-50%,-50%) scale(1)}to{opacity:0;transform:translate(-50%,-50%) scale(1.5)}}";
const SIZE = { desk: 36, phone: 24 } as const;

/** A keepsake that acts swings on its loop, where her belt has it; `k`: how much slower than Normal the page goes. */
const stirs = (gift: Gift, k: number): void => void document.querySelector(loopOf(gift.relic))?.animate(SWINGS, { duration: STIRS * k, delay: gift.waits * k, easing: "ease-out" });

/** That alone, on a page with no fight on it (the forge's: a raise under a Clay Mould). */
export function useStirs(): void {
  const store = useStore(), lively = useLively(), k = speedFactor[useSnap().shell.settings.speed];
  useEffect(() => {
    if (!lively) return;
    return store.replayer.subscribe((d) => {
      if (!d.snap) for (const gift of d.beats.flatMap((b) => giftOf(b) ?? [])) stirs(gift, k);
    });
  }, [store, lively, k]);
}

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
        stirs(gift, k);
        if (gift.to.length > 0) setFlights((was) => [...was.slice(-7), { key: `${d.at}-${++n}`, gift, from, to: gift.to.flatMap((to) => placeOf(to, at.current) ?? []), ms: gift.ms * k, each: gift.each * k, waits: gift.waits * k }]);
      }
    });
  }, [store, lively, k]);
  // What has landed is gone from the page: a still page holds none of it.
  const over = Math.max(0, ...flights.map((f) => f.waits + f.ms + f.each * f.to.length)) + LANDS;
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
          const from = mid(f.from), goes: CSSProperties = { ["--from-x" as never]: `${from.x - to.x}px`, ["--from-y" as never]: `${from.y - to.y}px`, animation: `delve-gift ${Math.round(f.ms)}ms ${Math.round(f.waits + i * f.each)}ms cubic-bezier(.45,0,.85,.7), delve-gift-lands ${LANDS}ms ${Math.round(f.waits + f.ms + i * f.each)}ms ease-out` };
          const size = isPhone(props.l) ? SIZE.phone : SIZE.desk;
          return (
            <span key={`${f.key}-${i}`} data-gift={f.gift.relic} style={{ position: "absolute", left: to.x, top: to.y, display: "inline-flex", opacity: 0, ...goes }}>
              {f.gift.sign === null ? <Art artKey={keepsakeArt(f.gift.relic)} w={size} h={size} fit="contain" /> : <Glyph name={f.gift.sign} size={size} />}
            </span>
          );
        }),
      )}
    </div>
  );
}
