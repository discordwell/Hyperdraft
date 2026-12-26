// The act's map as this act's rock cut open (the coordinator, 2026-12-23; skin/hillmap.ts draws it): where the page lays the
// rooms, on a desk down the page and on a phone across it, what each is to Wren by the map and her own way through the act,
// and the picture under the page's signs.

import type { CSSProperties } from "react";
import { useId, useMemo, useRef } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import type { Form, Size } from "../../../packages/shell/src/layout/screens.ts";
import type { MapFacts } from "../../../packages/shell/src/page.ts";
import type { WaysBy } from "../../../packages/shell/src/ui/map-ways.ts";
import { mapLayout } from "../../../packages/shell/src/ui/RunMap.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import type { DugStop } from "../mechanics/types.ts";
import { usePixels } from "./card.tsx";
import { usePace } from "./lively.ts";
import type { DelveObs, MapHeads } from "./shape.tsx";
import { artOf, stopOf } from "./lastdig.tsx";
import type { Picture } from "./painted.tsx";
import { Cells, Painted, cellOf, comes, paintAhead } from "./painted.tsx";
import { HALL_MORE } from "./phone/pages.tsx";
import { useReplayed } from "./replayed.ts";
import { GROUND, INK, RUN } from "./skin.tsx";
import { Actor } from "./skin/actor.ts";
import { PLACE } from "./skin/cut.ts";
import type { About, Hill, Room, RoomState } from "./skin/hillmap.ts";
import { flagIn, hillMap, lampIn, litWays, wayInto } from "./skin/hillmap.ts";
import { PAST, doorway } from "./skin/door.ts";
import { standWren } from "./skin/stage.ts";

type Point = { readonly x: number; readonly y: number };
/** The ways open from where she stands, by their stops. */
type Open = Readonly<Record<string, unknown>>;

// ---- where the rooms lie ---------------------------------------------------------------------------------------------

/** Where a page has an act's rooms, in design px from the left and the top of what the rock fills. */
export type HillPlaces = {
  /** Each stop's sign: its middle, and how large the signs are. */
  readonly signs: ReadonlyMap<string, Point>;
  readonly goes: Hill["goes"];
  readonly size: number;
  /** Each stop's room in the rock. */
  readonly rooms: ReadonlyMap<string, Rect>;
  /** Who waits in the boss's hall stands in this box, clear of the sign, and whoever waits with him in this one. */
  readonly boss: Rect;
  readonly beside: Rect;
  /** How far down the act's ground starts: the grass, or the ground of the act before. */
  readonly top: number;
  /** How far down the page the map may go. */
  readonly foot: number;
  /** Where the rock is bare of rooms and of the page's own things, at the sides. */
  readonly bare: readonly Rect[];
  /** From where the sky over it is clear of the page's words, for her house; null where it has no room. */
  readonly clear: number | null;
};

/** Her house and the lamp by it, on the grass, in px at the most. */
export const HOUSE_W = 130;

/** The rock between one row's rooms and the next, the boss's hall beside a room's row, the ground over the first, how far left of the middle her house starts, clear of the place's name over it, and how far beside the rooms the rock is bare. */
const DESK = { gap: 16, hall: 1.55, over: 24, house: 385, side: 20 } as const;

/**
 * Down a desk's page, in `box`: a row of rooms under each other and the boss's hall, taller and wide, at the foot. In it he
 * stands in the middle, his sign to his left and whoever waits with him to his right.
 */
export function deskPlaces(map: MapFacts, box: Rect): HillPlaces {
  const lay = mapLayout(map, "down"), last = map.stops.find((s) => s.kind === LAST_STOP)?.id;
  const rows = Math.max(1, ...[...lay.values()].map((p) => p.row));
  const widest = Math.max(1, ...[...lay.values()].map((p) => [...lay.values()].filter((q) => q.row === p.row).length));
  const pitch = (box.h - DESK.over) / (rows + DESK.hall), apart = box.w / (widest + 1);
  const size = Math.max(44, Math.min(60, pitch * 0.62, apart * 0.6)), high = pitch - DESK.gap, wide = Math.min(high * 2.3, apart * 0.8);
  const hall = { h: pitch * DESK.hall - 4, w: Math.min(box.w * 0.6, pitch * DESK.hall * 2.7) };
  const hard = new Set(map.stops.filter((s) => stopOf(s) === "hard").map((s) => s.id));
  const signs = new Map<string, Point>(), rooms = new Map<string, Rect>(), middle = box.x + box.w / 2, foot = box.y + DESK.over + rows * pitch;
  const at: Rect = { x: middle - hall.w / 2, y: foot, ...hall };
  for (const [id, p] of lay) {
    const x = box.x + p.x * box.w, y = box.y + DESK.over + p.row * pitch + high / 2;
    // A sign stands a little over its room's middle, for what hangs under it, and in a hard room beside who waits there.
    signs.set(id, id === last ? { x: at.x + hall.w * 0.17, y: at.y + hall.h / 2 } : { x: hard.has(id) ? x + wide * 0.12 : x, y: y - 5 });
    rooms.set(id, id === last ? at : { x: x - wide / 2, y: y - high / 2, w: wide, h: high });
  }
  const top = box.y + DESK.over - 14, all = [...rooms.values()], from = Math.min(...all.map((r) => r.x)) - DESK.side, to = Math.max(...all.map((r) => r.x + r.w)) + DESK.side;
  return {
    goes: "down", signs, size, rooms, top, foot: box.y + box.h, bare: [{ x: 0, y: top, w: from, h: box.y + box.h - top }, { x: to, y: top, w: box.x + box.w - to, h: box.y + box.h - top }].filter((r) => r.w > 0), clear: middle < DESK.house + 8 ? null : middle - DESK.house,
    boss: { x: at.x + hall.w * 0.29, y: at.y + 14, w: hall.w * 0.42, h: hall.h - 18 }, beside: { x: at.x + hall.w * 0.72, y: at.y + hall.h * 0.3, w: hall.w * 0.25, h: hall.h * 0.7 - 10 },
  };
}

/** Across a phone's page, in `box`, its signs where `c` stands them (phone/map.tsx `acrossCentres`): a column of rooms after each other and the boss's hall at the end, where he stands over his sign and whoever waits with him is under it. */
export function phonePlaces(map: MapFacts, box: Rect, c: { readonly stop: number; readonly at: ReadonlyMap<string, Point> }, clear: number | null): HillPlaces {
  const lay = mapLayout(map), last = map.stops.find((s) => s.kind === LAST_STOP)?.id;
  const rows = Math.max(0, ...[...lay.values()].map((p) => p.row)) + 1;
  const widest = Math.max(1, ...[...lay.values()].map((p) => [...lay.values()].filter((q) => q.row === p.row).length));
  const pitch = box.w / (rows + HALL_MORE), wide = pitch - 10, high = Math.min(box.h / widest - 8, wide), rooms = new Map<string, Rect>(), foot = last === undefined ? undefined : c.at.get(last);
  for (const [id, p] of c.at) rooms.set(id, { x: p.x - wide / 2, y: p.y - high / 2, w: wide, h: high });
  const sign = foot ?? { x: box.x + box.w, y: box.y + box.h / 2 }, hall = pitch * (1 + HALL_MORE) - 6, over = Math.min(sign.y - c.stop / 2 - box.y, hall);
  const at: Rect = { x: sign.x - hall / 2, y: sign.y - c.stop / 2 - over, w: hall, h: over + c.stop + Math.min(44, box.y + box.h - sign.y - c.stop / 2) };
  if (last !== undefined) rooms.set(last, at);
  return { goes: "across", signs: c.at, size: c.stop, rooms, top: box.y - 10, foot: box.y + box.h, bare: [], clear, boss: { x: at.x + 2, y: at.y + 3, w: at.w - 4, h: over }, beside: { x: at.x, y: sign.y + c.stop / 2 + 4, w: at.w, h: 30 } };
}

// ---- what the rooms are ----------------------------------------------------------------------------------------------

/** The stops a way still leads to from where she stands, or from the act's start. */
function reached(map: MapFacts, open: Open): ReadonlySet<string> {
  const out = new Set<string>(), todo = [...Object.keys(open), ...(map.at === null ? map.stops.filter((s) => !map.paths.some(([, b]) => b === s.id)).map((s) => s.id) : map.paths.filter(([a]) => a === map.at).map(([, b]) => b))];
  for (let id = todo.pop(); id !== undefined; id = todo.pop()) {
    if (out.has(id)) continue;
    out.add(id);
    for (const [a, b] of map.paths) if (a === id) todo.push(b);
  }
  return out;
}

/** The stops of the act on a page's map: on the run's last page those of its way through the whole run. */
export const dugIn = (o: DelveObs): readonly DugStop[] => o.dug ?? o.dig?.stops.filter((s) => s.act === o.inner.run.act) ?? [];

/** The stop she stands on while its fight is not won: she is in it, or fell there. */
export const foughtAt = (map: MapFacts, dug: readonly DugStop[]): string | undefined => map.stops.find((s) => s.id === map.at && dug.some((x) => x.row === s.row && x.stood !== undefined))?.id;

/** What each stop is to her: one no way of hers leads to any more is as one she went past. */
export function roomStates(map: MapFacts, open: Open): ReadonlyMap<string, RoomState> {
  const ahead = reached(map, open);
  return new Map(map.stops.map((s) => [s.id, s.been === "taken" ? "dug" : open[s.id] !== undefined ? "next" : s.been === undefined && ahead.has(s.id) ? "ahead" : "passed"] as const));
}

/**
 * Where whoever waits at a stop stands, where there is as much room as he is wide: the boss in the middle of his hall, and
 * in a hard room he stands left of its sign.
 */
export function standsAt(places: HillPlaces, stop: MapFacts["stops"][number]): Rect | undefined {
  if (stop.kind === LAST_STOP) return places.boss;
  const room = places.rooms.get(stop.id)!, w = places.signs.get(stop.id)!.x - places.size * 0.56 - room.x - 5;
  return stopOf(stop) !== "hard" || w < 30 ? undefined : { x: room.x + 3, y: room.y, w, h: room.h - 3 };
}

/** The part of the picture that answers as a stop's sign does: who waits there, while he is ahead and drawn. */
export function reachOf(map: MapFacts, open: Open, heads: MapHeads | undefined, places: HillPlaces): (stop: MapFacts["stops"][number]) => Rect | undefined {
  const states = roomStates(map, open);
  return (s) => (heads?.[s.id] === undefined || states.get(s.id) === "dug" || states.get(s.id) === "passed" ? undefined : standsAt(places, s));
}

/** The map as its picture draws it, in cells of `cell` px. `dug`: the stops she has made in the act; `heads`: who waits at a stop, by its id, where the map tells it. */
function hillOf(map: MapFacts, open: Open, act: number, dug: readonly DugStop[], heads: MapHeads, places: HillPlaces, room: Size, cell: number): Hill {
  const w = Math.ceil(room.w / cell), h = Math.ceil(room.h / cell), at = new Map(map.stops.map((s, i) => [s.id, i])), states = roomStates(map, open);
  const about = (r: Rect): About => ({ x: Math.round((r.x + r.w / 2) / cell), y: Math.round((room.h - r.y - r.h / 2) / cell), w: Math.round(r.w / cell), h: Math.round(r.h / cell) });
  const rooms = map.stops.map((s): Room => {
    const been = s.been === "taken" ? dug.find((x) => x.row === s.row) : undefined, box = places.rooms.get(s.id)!, who = heads[s.id], stands = standsAt(places, s);
    return {
      ...about(box), stop: stopOf(been ?? s), state: states.get(s.id)!, felled: (been?.felled ?? []).map(artOf), stood: (been?.stood ?? []).map(artOf), ...(been?.event === undefined ? {} : { event: been.event }),
      ...(who === undefined || stands === undefined ? {} : { waits: { art: artOf(who.foe), box: about(stands), ...(who.comes === undefined ? {} : { way: who.comes.way }) } }),
    };
  });
  const ways = map.paths.map(([a, b]) => {
    const p = states.get(a)!, q = states.get(b)!;
    return { from: at.get(a)!, to: at.get(b)!, state: p === "dug" && q === "dug" ? "dug" : a === map.at ? q : p === "dug" || p === "passed" || q === "passed" ? "passed" : "ahead" } as const;
  });
  return { w, h, goes: places.goes, act: act - 1, top: h - Math.round(places.top / cell), bare: places.bare.map(about), clear: places.clear === null ? null : Math.round(places.clear / cell), rooms, ways, at: map.at === null ? null : (at.get(map.at) ?? null) };
}

// ---- the picture -----------------------------------------------------------------------------------------------------

/** The picture's rows of cells, about. */
const CELLS = { desk: 440, phone: 320 } as const;

/** Her way to a stop: how long after the press she sets out, how long it takes, both in ms at Normal, and in how many steps that are heard. */
export type Walk = { readonly to: string; readonly after: number; readonly ms: number; readonly steps: number };

/** How far her lamp's light falls on the walls as it goes, in cells: about a tunnel's width on either side. */
const SHINES = 34;
/** Her lamp in the room she has reached. As she goes on, her small one takes it down the tunnel to where that breaks into the next, and lights it as she goes (2026-12-23 and 24, as asked: "the small one with her lamp walks the tunnel into the tile"). */
function HerLamp(props: { readonly hill: Hill; readonly cell: number; readonly walk: (Omit<Walk, "to"> & { readonly to: number }) | null }) {
  const { hill, cell, walk } = props, room = hill.rooms[hill.at ?? walk?.to ?? -1];
  const lamp = useMemo(() => (room === undefined ? null : lampIn(room)), [room?.x, room?.y, room?.w, room?.h]);
  if (lamp === null) return null;
  if (walk === null) return <span data-lamp-here="" style={{ position: "absolute", left: lamp.x * cell, bottom: lamp.y * cell }}><Cells of={lamp.pic} cell={cell} /></span>;
  return <SmallOne hill={hill} cell={cell} walk={walk} lamp={lamp} />;
}

/** The small one of her: how large beside her own size, and the box she is drawn in, in cells: so wide, so high, her feet so far over its foot. */
const SMALL = { k: 0.5, w: 44, h: 30, foot: 5 } as const;
/** She goes in under the stop's sign over the last of her way. */
const GOES_IN = 0.12;
function SmallOne(props: { readonly hill: Hill; readonly cell: number; readonly walk: Omit<Walk, "to"> & { readonly to: number }; readonly lamp: ReturnType<typeof lampIn> }) {
  const { hill, cell, walk, lamp } = props, px = usePixels(), shines = 2 * SHINES * cell;
  const she = useRef<HTMLSpanElement>(null), body = useRef<HTMLCanvasElement>(null), carried = useRef<HTMLSpanElement>(null);
  // At one pace round every corner of the way, and on under the sign of the stop.
  const { way, gone, actor } = useMemo(() => {
    const { x, y } = hill.rooms[walk.to]!, into = wayInto(hill, walk.to), end = into.at(-1)!, way = [...into, { x, y: Math.min(end.y, y) }], gone = [0];
    way.slice(1).forEach((p, i) => gone.push(gone[i]! + Math.hypot(p.x - way[i]!.x, p.y - way[i]!.y)));
    // Two of her small steps to one that is heard.
    const far = Math.sign(way.at(-1)!.x - way[0]!.x || 1) * walk.steps * 2 * 24;
    const actor = new Actor({ home: far, tall: 33, cell: 1, spots: [], foe: () => null, foes: () => [] });
    actor.comes(0, 0, walk.ms);
    return { way, gone, actor };
  }, [walk.to]);
  const shows = (t: number) => {
    const u = Math.min(1, Math.max(0, t / walk.ms)), long = gone.at(-1)! * u, i = Math.max(1, gone.findIndex((g) => g >= long)), a = way[i - 1]!, b = way[i]!, v = (long - gone[i - 1]!) / Math.max(0.01, gone[i]! - gone[i - 1]!);
    const el = body.current, k = t < 0 ? 0 : 1;
    if (el === null || she.current === null || carried.current === null) return;
    she.current.style.transform = `translate(${(a.x + (b.x - a.x) * v) * cell}px, ${-(a.y + (b.y - a.y) * v) * cell}px)`;
    // Before the first of an act's stops she is in none of its rooms yet.
    she.current.style.opacity = String(k === 0 ? (hill.at === null ? 0 : 1) : Math.min(1, (1 - u) / GOES_IN));
    she.current.style.setProperty("--lit", String(Math.min(1, Math.max(0, t / 90))));
    carried.current.style.transform = k === 0 ? "none" : `translate(${Math.sign(actor.ground.home) * 9 * cell}px, ${-4 * cell - 1.5 * cell * Math.abs(Math.sin((t / walk.ms) * walk.steps * 2 * Math.PI))}px)`;
    const ctx = el.getContext("2d")!, dots = Math.max(1, Math.round(cell * px));
    if (el.width !== SMALL.w * dots) [el.width, el.height] = [SMALL.w * dots, SMALL.h * dots];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, el.width, el.height);
    if (k === 0) return;
    ctx.setTransform(dots, 0, 0, dots, 0, 0);
    ctx.imageSmoothingEnabled = false;
    standWren((image, x, y, w, h, alpha = 1) => {
      ctx.globalAlpha = alpha;
      ctx.drawImage(image, x, y, w, h);
    }, actor.body(t), { lead: null, off: null }, SMALL.w / 2, SMALL.h - SMALL.foot, { unit: 1, k: SMALL.k });
  };
  // Until the large one is out of the picture her lamp stands in her room as it did.
  useReplayed((t) => shows(t - walk.after));
  const over = { position: "absolute", left: 0, bottom: 0 } as const;
  return (
    <span ref={she} data-lamp-here="goes" style={{ ...over, transform: `translate(${way[0]!.x * cell}px, ${-way[0]!.y * cell}px)` }}>
      <span aria-hidden="true" style={{ ...over, left: -shines / 2, bottom: -shines * 0.4, width: shines, height: shines, background: `radial-gradient(circle, ${INK.lamp}cc, ${INK.lamp}55 38%, transparent 68%)`, mixBlendMode: "overlay", opacity: "var(--lit, 0)" }} />
      <canvas ref={body} data-small-wren="" style={{ ...over, left: (-SMALL.w / 2) * cell, bottom: -SMALL.foot * cell, width: SMALL.w * cell, height: SMALL.h * cell, imageRendering: "pixelated" }} />
      <span ref={carried} style={{ ...over, left: (-lamp.pic.w / 2) * cell }}>
        <Cells of={lamp.pic} cell={cell} />
      </span>
    </span>
  );
}

/** What the act's rock is drawn from, over `room`, the whole of the page over her belt. */
export type Rock<Way = unknown> = { /** It is drawn over another page (map-over.tsx), and keeps a picture of its own. */ readonly over?: true; readonly map: MapFacts; readonly open: Readonly<Record<string, Way>>; readonly act: number; readonly dug: readonly DugStop[]; readonly heads: MapHeads | undefined; readonly places: HillPlaces; readonly room: Size; readonly form: Form };
/** The picture of it, on a screen of `px` of its own pixels to one of the page's. */
function rockPicture(rock: Rock, px: number): Picture & { readonly hill: Hill; readonly cell: number } {
  const { map, open, act, dug, heads, places, room, form } = rock, cell = cellOf(room.h, px, CELLS[form]);
  const hill = hillOf(map, open, act, dug, heads ?? {}, places, room, cell);
  return { region: rock.over === true ? "section-over" : "section", of: JSON.stringify(hill), parts: () => hillMap(hill), hill, cell };
}
/** Paints an act's rock before its page comes: while what she comes from still stands (offered.tsx). */
export const paintRockAhead = (rock: Rock, px: number): void => paintAhead(rockPicture(rock, px));
/** Comes once an act's rock is there for its page to come with; null where it is. */
export const rockDrawn = (rock: Rock, px: number): Promise<void> | null => comes(rockPicture(rock, px));

/** The act's rock on its page, and her lamp in it; `walk` where she goes to a stop now. */
export function HillPicture(props: Rock & { readonly walk?: Walk | null }) {
  const { room, places, act, walk = null } = props, { hill, cell, ...picture } = rockPicture(props, usePixels());
  const { under } = GROUND[PLACE[act - 1] ?? "hall"], over = act === 1 ? GROUND.fell.sky : GROUND[PLACE[act - 2] ?? "salt"].under;
  return (
    <div data-section={PLACE[act - 1]} style={{ position: "absolute", left: 0, top: 0, width: room.w, height: room.h }}>
      <Painted {...picture} w={hill.w} h={hill.h} cell={cell} bare={`linear-gradient(${over} ${places.top}px, ${under} ${places.top}px)`} comes="with its page">
        <HerLamp hill={hill} cell={cell} walk={walk === null ? null : { ...walk, to: props.map.stops.findIndex((s) => s.id === walk.to) }} />
      </Painted>
    </div>
  );
}

// ---- the ways she points out and plans -------------------------------------------------------------------------------

/** How much of the coal's dark lies on the rock that is out of the way of what she points at, how softly that ends round the rooms that are not, and how faint the signs in it are. */
const OUT = { rock: 0.55, soft: 9, sign: 0.3 } as const;
const VEINS = { plan: { ink: INK.rose, edge: INK.wine, thin: false }, on: { ink: INK.lamp, edge: INK.brass, thin: true }, there: { ink: INK.flame, edge: INK.amber, thin: false } } as const;
/** Her flag: how wide it is drawn, how far over its room's floor it is stuck, and how far its stick may stand before its sign's edge, in cells. */
const FLAG = { w: 15, floor: 2, over: 2 } as const;
/** What a mark on a stop is called here ("mark" is a term of the game's, on a block). */
export const FLAG_SAYS = {
  press: { mark: "Press to flag it on the way you plan.", marked: "Flagged on the way you plan. Press to take the flag down.", planned: "Flagged on the way you plan." },
  right: { mark: "Right-click to flag it.", off: "Right-click to take the flag down.", marks: "Flag it", takes: "Take the flag down" },
};

/** Whether a stop is out of the way of what is pointed at, `by`: no way there goes by it, and none from there leads to it. */
export const outOf = (map: MapFacts, by: WaysBy | null, id: string): boolean => by !== null && id !== map.at && !by.there.has(id) && !by.on.has(id);

/** The stops she has marked that a way still leads to. */
const markedOf = (course: readonly string[], states: ReadonlyMap<string, RoomState>): readonly string[] => course.filter((id) => states.get(id) === "next" || states.get(id) === "ahead");

/**
 * Over the rock and under its signs, what she points at and what she plans (BRIEF 5.178, the owner, 2026-12-25: a stop pointed at
 * shows "where I can reach"): the ways there lit as by her lamp, those on from it paler, and the rest of the rock dark; and down the
 * way she plans a red cord.
 */
export function HillWays(props: { readonly rock: Rock; readonly cell: number; readonly by: WaysBy | null; readonly course: readonly string[] }) {
  const { rock: { map, open, act, places, room }, cell, by, course } = props, states = roomStates(map, open);
  const plans = new Set(markedOf(course, states));
  const roads = (is: (a: string, b: string) => boolean): ReadonlySet<number> => new Set(map.paths.flatMap(([a, b], i) => (is(a, b) ? [i] : [])));
  const ways = { plan: roads((a, b) => plans.has(b) && (plans.has(a) || a === map.at)), on: roads((a, b) => by?.road(a, b) === "on"), there: roads((a, b) => by?.road(a, b) === "there") };
  const lies = JSON.stringify([room, cell, [...places.rooms.values()], [...ways.plan], [...ways.on], [...ways.there]]);
  const veins = useMemo(() => (ways.plan.size + ways.on.size + ways.there.size === 0 ? null : litWays(hillOf(map, open, act, [], {}, places, room, cell), (["plan", "on", "there"] as const).map((k) => ({ ...VEINS[k], ways: ways[k] })))), [lies]);
  const said = (is: ReadonlySet<number>): string => [...is].map((i) => map.paths[i]!.join(">")).join(" ");
  const lit = useId(), soft = useId(), comesOn = usePace() === 0 ? {} : { animation: "yard-comes 120ms ease-out" }, at = (id: string): Rect => places.rooms.get(id)!;
  // The words of what she points at keep off the way there and the next steps on from it.
  const clear = by === null ? [] : map.paths.filter(([a, b]) => by.road(a, b) === "there" || (by.there.has(a) && by.road(a, b) === "on")).map(([a, b]) => ({ x: Math.min(at(a).x, at(b).x), y: Math.min(at(a).y, at(b).y), r: Math.max(at(a).x + at(a).w, at(b).x + at(b).w), b: Math.max(at(a).y + at(a).h, at(b).y + at(b).h) }));
  return (
    <div aria-hidden="true" data-ways-there={said(ways.there)} data-ways-on={said(ways.on)} data-ways-planned={said(ways.plan)} style={{ position: "absolute", left: 0, top: 0, width: room.w, height: room.h, overflow: "hidden", pointerEvents: "none" }}>
      {by !== null && (
        <svg width={room.w} height={room.h} style={{ position: "absolute", left: 0, top: 0, ...comesOn }}>
          <filter id={soft}><feGaussianBlur stdDeviation={OUT.soft} /></filter>
          <mask id={lit}>
            <rect width={room.w} height={room.h} fill="#fff" />
            <g filter={`url(#${soft})`}>{map.stops.filter((s) => !outOf(map, by, s.id)).map((s) => <rect key={s.id} x={at(s.id).x} y={at(s.id).y} width={at(s.id).w} height={at(s.id).h} />)}</g>
          </mask>
          <rect y={places.top} width={room.w} height={room.h - places.top} fill={INK.coal} fillOpacity={OUT.rock} mask={`url(#${lit})`} />
        </svg>
      )}
      {veins !== null && <span style={{ position: "absolute", left: 0, bottom: 0, ...comesOn }}><Cells of={veins} cell={cell} /></span>}
      {clear.map((r, i) => <span key={i} data-tip-clear="" style={{ position: "absolute", left: r.x, top: r.y, width: r.r - r.x, height: r.b - r.y }} />)}
    </div>
  );
}

/**
 * Her flag in each room she has marked (a mark is no "box around it", BRIEF 5.178), before the signs: on a phone, and on the map over a page, a
 * room is no wider than the doorway in it, which hid the flag of a stop she could take now.
 */
export function HillFlags(props: { readonly rock: Rock; readonly cell: number; readonly course: readonly string[] }) {
  const { rock: { map, open, places, room }, cell, course } = props, states = roomStates(map, open), marked = markedOf(course, states), w = FLAG.w * cell;
  const flag = useMemo(() => (marked.length === 0 ? null : flagIn()), [marked.length === 0]);
  return flag === null ? null : (
    <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: room.w, height: room.h, overflow: "hidden", pointerEvents: "none" }}>
      {marked.map((id) => {
        // At the right of its room's floor, or where the sign takes that at the sign's edge, before its own doorway's post and not the next one's; in the
        // boss's hall at the left, for beside him stands who waits with him.
        const r = places.rooms.get(id)!, edge = places.signs.get(id)!.x + places.size / 2 - FLAG.over * cell;
        const left = map.stops.find((s) => s.id === id)?.kind === LAST_STOP ? r.x : Math.min(room.w - w, Math.max(r.x + r.w - w, edge));
        return <span key={id} data-planned={id} style={{ position: "absolute", left, bottom: room.h - r.y - r.h + FLAG.floor * cell, filter: DARK }}><Cells of={flag} cell={cell} /></span>;
      })}
    </div>
  );
}

// ---- what the page lays over it --------------------------------------------------------------------------------------

/** The dark of the rock round a sign, so that it reads on any bed. */
const DARK = `drop-shadow(0 2px 0 ${INK.coal}) drop-shadow(0 0 3px ${INK.coal})`;

/** One cell of the act's rock on a page's room `h` high, in the page's px. */
export const useHillCell = (h: number, form: Form): number => cellOf(h, usePixels(), CELLS[form]);

/**
 * A stop's sign on the rock, `size` px large, in cells of `cell` px. One she can take stands in a lit doorway of pit timber
 * (as asked, 2026-12-23; skin/door.ts), and the doorway throws no glow on the rock (BRIEF 5.177); one ahead is its glyph alone in the dark of its room, one out
 * of her way is faint; and of a room she has dug there is no sign, for it shows what it was: it is only pointed at. `out`: it is
 * out of the way of what she points at now.
 */
export function signLook(state: RoomState, size: number, cell: number, out = false): CSSProperties {
  const n = Math.round(size / cell), past = (Object.keys(PAST) as (keyof typeof PAST)[]).map((k) => [k, PAST[k] * cell + (n * cell - size) / 2] as const), edges = Object.fromEntries(past) as Record<keyof typeof PAST, number>;
  const lit = { background: "transparent", border: "3px solid transparent", borderImage: `${doorway(`${n}:${n}`)} 0 fill / 0 / ${edges.top}px ${edges.right}px ${edges.bottom}px ${edges.left}px stretch`, boxShadow: "none" };
  const bare = { background: "transparent", border: "3px solid transparent", boxShadow: "none", filter: DARK };
  return { borderRadius: 0, ...(state === "next" ? lit : bare), opacity: state === "dug" ? 0 : out ? OUT.sign : state === "passed" ? 0.45 : 1 };
}

/** Where she is, for whoever points at her lamp in the last room she has dug. */
export function HereSpot(props: { readonly hero: string; readonly room: Rect }) {
  const { room: r } = props, tip = useTip({ title: props.hero, line: `${props.hero} is here.` }, { focusable: false });
  return <span {...tip} role="img" aria-label={`${props.hero} is here`} data-here-mark="" style={{ position: "absolute", left: r.x, top: r.y, width: r.w * 0.38, height: r.h, zIndex: 1 }} />;
}
