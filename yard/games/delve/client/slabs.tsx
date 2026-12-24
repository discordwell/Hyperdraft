// The end of a won fight is a place and no page (2026-12-23, asked for: "The room the fight stood in stays, the last foe
// lies there as he fell. She turns to the rock behind him and strikes it once; three slabs stand in the wall where she
// struck"). What is offered stands in the rock, the black opening at its right is the way on, the hole in the floor before
// her is dig on, and where the hand lay her pack's tiles lie while there is ore for one. views.tsx `Reward` and
// phone/views.tsx `PhoneReward` stand their controls where this says; skin/rock.ts paints the rock.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import type { ActionKey, DesignBox, Rect } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { type TipProps, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { HpBar, HpNumbers } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { figureAspect, look } from "./art.tsx";
import { holeOf, useOpenFace, useWaySign } from "./digon.tsx";
import { WALL, overBelt } from "./frame/room.ts";
import { useFilms, useLively, usePace } from "./lively.ts";
import { DUSK, groundOf, type Hour } from "./plan.ts";
import type { Stone } from "./raise.tsx";
import { HERO, type Fell, type Model, type OpenFace } from "./shape.tsx";
import { placeOfAct } from "./grid.tsx";
import { REACH, struckAt, type DigRoom } from "./skin/digs.ts";
import { tallOf as cellsTall } from "./skin/cast.ts";
import { fallsTo, type Edge } from "./skin/remains.ts";
import { asideOf, liesAcross, type Cells, type Rock } from "./skin/rock.ts";
import { unitOf } from "./skin/rooms.ts";
import { WonRoom, type Strikes } from "./skin/theatre.tsx";
import { BOSSES, fightLayout, heroSaid, hourAt, tallOf, weightOf } from "./table.tsx";
import { goesOutIn } from "./taken.tsx";
import { BREAKS, WON, atParting } from "./won.tsx";
import { PRESS, enamel } from "./enamel.ts";
import { placesOf, widths } from "./wide.ts";

/** So many cells under a room's foot its ground is paving, its edge and the beds under that (skin/rooms.ts `brink`); from there down it is rock. */
const BRINK = 70;
/** And so many under where the fight's own painting ends it is cut off. */
const CUT = 22;
/** What hangs over there ends so many cells over the ledge, where her tiles lie. */
const CLEAR = 3;

/** Where everything stands, in px from the page's corner. */
export type WonPlaces = {
  readonly room: DigRoom;
  readonly unit: number;
  /** The fight's own painting ends here, and its ground goes on to where it is cut off; the ledge is where the band of the hand began. */
  readonly high: number;
  readonly ledge: number;
  readonly offers: readonly Rect[];
  readonly way: Rect;
  readonly pit: Rect | null;
  /** Her plate, where the fight had it; on a phone at her boots. */
  readonly plate: Rect;
  /** The last foe's feet, and how tall it stood. */
  readonly lies: { readonly x: number; readonly y: number; readonly tall: number };
  /** Where the rock begins and its foot. */
  readonly from: number;
  readonly foot: number;
};
/** What a room has to hold: what is offered, each as wide and as tall as it is at the least and at the most. */
export type WonNeeds = { readonly n: number; /** How many blocks each card offered takes; one each where that is not said. */ readonly takes?: readonly number[]; readonly least: { readonly w: number; readonly h: number }; readonly most: number; readonly dig: boolean; /** How tall one so wide has to be. */ readonly tall?: (w: number) => number };

const mix = (a: number, b: number, u: number): number => a + (b - a) * Math.min(1, Math.max(0, u));

/** The fight's own layout, with nothing on it but her and those who stood with the one who fell last, and he. */
function stoodIn(size: DesignBox["size"], form: "desk" | "phone", fell: Fell | null) {
  const of = fell?.of ?? 1, foes = Array.from({ length: of }, () => fell?.enemy ?? "");
  const l = fightLayout({ size, form }, foes.map((_, i) => i + 1), 0, 4, 8, fell === null ? {} : { foes: foes.map((e) => figureAspect(look.figureArt(e))), heavy: foes.map((e) => weightOf(e) !== "medium"), tall: foes.map(tallOf) }, Math.max(of, fell?.pack ?? 0), of);
  return { l, her: l.figures[0]!, he: l.figures[1 + (fell?.i ?? 0)] ?? l.figures[0]! };
}

/**
 * How far across the page the middle of what lies there of the one she felled is, where it is so `tall`: a boss lies where its own
 * fall left it, in the shape it fell into (2026-12-24, as asked: "He lies where he fell"), anyone else is thrown there by the
 * last blow (last-fell.tsx).
 */
function fellAt({ l, he }: ReturnType<typeof stoodIn>, enemy: string, tall: number): number {
  if (BOSSES[enemy] === undefined) return he.feet.x;
  const art = look.figureArt(enemy), unit = unitOf(l.stage);
  return l.stage.x + fallsTo(art, he.feet.x - l.stage.x, he.height, { w: l.stage.w, unit }) + asideOf(art, Math.round(tall / unit)) * unit;
}

/** The desk's room. */
export function wonPlaces(size: DesignBox["size"], fell: Fell | null, need: WonNeeds): WonPlaces {
  const known = fell !== null, stood = stoodIn(size, "desk", fell), { l, her, he } = stood, { w, h } = overBelt(size, "desk"), unit = unitOf(l.stage);
  const k = Math.max(1, Math.round(her.height / unit)) / cellsTall("hero"), home = her.feet.x / unit, face = home + REACH * k, sill = 10;
  const ground = l.ground, foot = ground - sill * unit, from = Math.round(face) - 3;
  const wayW = Math.round(mix(108, 150, (w - 1024) / 416)), wayH = Math.min(foot - 56, Math.round(wayW * 1.4));
  const way: Rect = { x: w - wayW - Math.max(Math.round(w * 0.045), WALL.desk + 12), y: foot - wayH, w: wayW, h: wayH };
  const left = (from + 9) * unit, span = way.x - 4 * unit - left, gap = Math.round(mix(18, 34, (w - 1024) / 416));
  const { n, least, most } = need, shape = least.h / least.w;
  const cw = n === 0 ? 0 : Math.round(Math.max(Math.min(least.w, (span - (n - 1) * gap) / n), Math.min(most, (span - (n - 1) * gap) / n, (foot - 34) / shape)));
  const ch = Math.max(Math.round(cw * shape), need.tall?.(cw) ?? 0), wide = widths(need.takes ?? Array.from({ length: n }, () => 1), span, { one: cw, least: Math.round(cw * 0.86), gap }), all = wide.reduce((a, b) => a + b, 0) + (n - 1) * gap, x0 = Math.round(left + (span - all) / 2), top = Math.max(12, Math.min(18, Math.round((foot - ch) / 2)));
  const ledge = l.bandTop, high = l.stage.h, front = Math.min(ledge - 2 * unit, high + CUT * unit);
  // He lies clear of the slabs, his head whole (2026-12-23, asked for), and of the hole and him who waits by it (digon.tsx): before it, or right of it where there is no room for that.
  const pitX = Math.max(Math.round(face - 4) * unit, her.plate.x + her.plate.w + 10 * unit), pitW = Math.min(500, w - 40), right = pitX + pitW + 7 * unit, pitY = Math.max(ground + 5 * unit, front - 82), pitH = front - pitY;
  const under = top + ch + unit, whole = known ? lieIn(fell.enemy, he.height, unit) : NOBODY, beside = need.dig && (under + whole.h > pitY - unit || (known ? fellAt(stood, fell.enemy, he.height) : he.feet.x) - whole.w / 2 < pitX + pitW - 30);
  const tall = he.height * Math.min(1, (front - under) / Math.max(1, whole.h), beside ? (w - right) / Math.max(1, whole.w) : 1);
  const body = known ? lieIn(fell.enemy, tall, unit) : NOBODY, lieY = Math.round(Math.max(ground, Math.min(front, under + body.h)));
  const there = known ? fellAt(stood, fell.enemy, tall) : he.feet.x, lieX = beside ? Math.max(there, Math.min(right + body.w / 2, w - body.w / 2)) : there;
  return {
    room: { w: w / unit, home, face, hole: (way.x + way.w / 2) / unit, floor: ground / unit, unit, rows: h / unit, k, sill },
    unit, high, ledge, from, foot, way,
    offers: placesOf(wide, gap).map((by, i) => ({ x: x0 + by, y: top, w: wide[i]!, h: ch })),
    plate: her.plate,
    pit: need.dig ? { x: pitX, y: pitY, w: pitW, h: pitH } : null,
    lies: { x: lieX, y: lieY, tall },
  };
}

const NOBODY = { w: 0, h: 0, left: 0, right: 0 };
/** How much room the one she felled takes as it lies, in px. */
function lieIn(enemy: string, tall: number, unit: number): typeof NOBODY {
  const { w, h, left, right } = liesAcross(look.figureArt(enemy), Math.round(tall / unit));
  return { w: w * unit, h: h * unit, left: left * unit, right: right * unit };
}

/** A phone's room, over the belt of a page `box` large: where phone/pages.tsx `wonLayout` stands the things, with the same room painted round them. `r`: its rects. */
export function phonePlaces(box: DesignBox["size"], fell: Fell | null, r: { readonly offers: readonly Rect[]; readonly way: Rect | null; readonly pit: Rect | null; /** Her tiles' row, over which he lies. */ readonly forge: Rect | null; readonly plate: Rect; readonly ground: number; readonly sill: number }): WonPlaces {
  const under = (x: Rect, by = 0): Rect => ({ x: x.x - by, y: x.y - by, w: x.w + 2 * by, h: x.h + 2 * by });
  const size = overBelt(box, "phone"), unit = 2, h = size.h, ground = r.ground, ledge = ground + 14, tall = Math.min(150, Math.round(ground * 0.6)), k = Math.round(tall / unit) / cellsTall("hero");
  const home = (SIDE_W + tall * 0.33) / unit, face = home + REACH * k, sill = r.sill / unit, first = r.offers[0]?.x ?? size.w / 2, mid = r.offers.length === 0 ? size.w / 2 : (first + r.offers.at(-1)!.x + r.offers.at(-1)!.w) / 2;
  // The dark way's crown stands clear of the page's top (2026-12-23, asked for).
  const crown = 12, out = r.way === null ? { x: size.w - 160, y: 4, w: 150, h: ground - r.sill - 4 } : under(r.way), way = { ...out, y: out.y + crown, h: out.h - crown };
  // He lies under the slabs, his head whole, as large as the room there has him; on a phone too short for him not at all.
  const slabs = Math.max(0, ...r.offers.map((x) => x.y + x.h)) + 6, foot = Math.min((r.forge?.y ?? size.h) - 6, ground + 48), stood = tall * 0.9, body = fell === null ? NOBODY : lieIn(fell.enemy, stood, unit);
  const room = body.h === 0 ? 1 : Math.min(1, (foot - slabs) / body.h), fits = room < 0.35 ? 0 : room;
  // As near to where he fell as the slabs over him go (2026-12-24: he lay in their middle, wherever that was).
  const ends = r.offers.length === 0 ? null : [first + body.left * fits, r.offers.at(-1)!.x + r.offers.at(-1)!.w - body.right * fits] as const;
  const lieX = fell === null || ends === null || ends[0] > ends[1] ? mid : Math.max(ends[0], Math.min(ends[1], fellAt(stoodIn(box, "phone", fell), fell.enemy, stood * fits)));
  return {
    room: { w: size.w / unit, home, face, hole: (way.x + way.w / 2) / unit, floor: ground / unit, unit, rows: h / unit, k, sill },
    unit, high: ground + 10, ledge, foot: ground - r.sill, way, from: Math.round(Math.min(face - 3, first / unit - 12)),
    offers: r.offers, plate: r.plate, pit: r.pit === null ? null : under(r.pit, 4),
    lies: { x: lieX, y: Math.max(ground, Math.min(foot, slabs + body.h * fits)), tall: stood * fits },
  };
}
const SIDE_W = 10;

/** The dark way out, in parts of a window `h` px tall, for the page to close in on as she goes on (walk.tsx). */
export const wonWay = ({ way }: WonPlaces, size: DesignBox["size"]): { readonly x: number; readonly y: number } => ({ x: (way.x + way.w / 2) / size.w, y: (way.y + way.h * 0.6) / size.h });

/** Where a card lies before her as she strikes it (raise.tsx), in px of the whole page. */
export function wonStone({ room, unit }: WonPlaces): Stone {
  const on = struckAt(room), w = 16 * room.k;
  return { x: (on.x + w / 2) * unit, y: (on.y + 7) * unit, w: w * unit };
}

/** Who lies there: the last one she felled, or on a page come back to with no word of it, the last the fight names; null where the last of them left. */
export function fellOn(m: Model): Fell | null {
  if (m.fell === "nobody") return null;
  if (m.fell != null) return m.fell;
  const last = (m.shown ?? m.obs)?.won?.last ?? null;
  return last === null ? null : { enemy: last, i: 0, of: 1 };
}

/** Where the ground is cut off before the one who lies there, and how much of the cut is free under that; on a phone her tiles lie there. */
export const edgeOf = ({ high, ledge, lies, unit }: WonPlaces): Edge => {
  const cut = high / unit + CUT;
  return { at: Math.round(cut - lies.y / unit), free: Math.max(0, Math.round(ledge / unit - cut) - CLEAR) };
};

const cells = (r: Rect, unit: number): Cells => ({ x: Math.round(r.x / unit), y: Math.round(r.y / unit), w: Math.round(r.w / unit), h: Math.round(r.h / unit) });

/** As large as the gold is as it comes out of him: as its mark on her plate. */
const GOLD = 20;
/** The room itself, `size` large, under all that is pressed in it. */
export function WonPlace(props: { readonly model: Model; readonly size: DesignBox["size"]; readonly places: WonPlaces; readonly face: OpenFace | undefined; readonly strikes: Strikes | null; readonly offers: string }) {
  const { model: m, places: p, size } = props, o = (m.shown ?? m.obs)!, { unit } = p, fell = fellOn(m), pace = usePace(), lively = useLively(), films = useFilms();
  const act = o.inner.run.act, place = placeOfAct(act);
  const hour: Hour = o.won === undefined ? DUSK : hourAt(place, o.inner.run.map, o.won.fight), ground = groundOf(place, hour);
  const open = useOpenFace(props.face, p.room, lively);
  const art = fell === null || p.lies.tall === 0 ? null : look.figureArt(fell.enemy), out = m.took == null ? null : goesOutIn(m.took);
  const rock: Rock = { w: Math.ceil(size.w / unit), h: Math.ceil(size.h / unit), from: p.from, foot: Math.round(p.foot / unit), ground, beds: p.offers.map((r) => cells(r, unit)), way: cells(p.way, unit), pit: p.pit === null ? null : cells(holeOf(p.pit), unit), lamp: { x: Math.round(p.room.home + 8), y: Math.round(p.room.floor - 44 * p.room.k) }, deep: Math.round(p.high / unit) + BRINK };
  const body = art === null ? NOBODY : lieIn(fell!.enemy, p.lies.tall, unit);
  return (
    <>
      <WonRoom {...open} strikes={props.strikes} offers={props.offers} won={{ place, hour, high: p.high, rock, lies: art === null ? null : { art, x: p.lies.x / unit, y: p.lies.y / unit, tall: p.lies.tall / unit, edge: edgeOf(p) }, out: out !== null && pace > 0 ? out * pace : null, breaks: films ? { first: BREAKS.first * pace, next: BREAKS.next * pace } : null }} />
      {/* The gold comes out of him (won.tsx). */}
      {art !== null && <span data-fell={fell!.enemy} aria-hidden="true" style={{ position: "absolute", left: p.lies.x - GOLD / 2, top: p.lies.y - body.h / 2 - GOLD / 2, width: GOLD, height: GOLD, pointerEvents: "none" }} />}
    </>
  );
}

/** What stands in the rock: one slab, as thick as the stone it was cut from. */
export const Slab = (props: { readonly r: Rect; readonly children: ReactNode }) => (
  <div data-slab="" style={{ ...at(props.r), borderRadius: "var(--radius-card)", boxShadow: "4px 5px 0 var(--game-ink-slate-light)" }}>
    {props.children}
  </div>
);

/** The plate the room's small marks stand on, as a foe's health does in a fight. */
export const ON_PLATE: CSSProperties = { ...enamel("iron"), padding: "4px 10px" };

/** What an act's end has given her so far, heart by heart as each lands: she leaves with the last, so none is left to count. */
function useGiven(n: number): number {
  const pace = usePace(), [given, setGiven] = useState(0);
  useEffect(() => {
    const ids = atParting(n).map((p) => setTimeout(() => setGiven((had) => had + p.n), (p.at + p.ms) * pace));
    return () => ids.forEach(clearTimeout);
  }, [n]);
  return given;
}

/** Her plate as the fight had it: her health, what was given back (`healed`) and what the act's end gives (`gives`) running in as their marks land on it, and under it what the fight gave. On a phone the numbers stand over her health's bar. */
export function HerPlate(props: { readonly r: Rect; readonly hp: number; readonly most: number; readonly healed: number; readonly gives: number; readonly phone?: boolean; readonly children?: ReactNode }) {
  const { r, hp, most, healed, gives, phone = false } = props, pace = usePace(), films = useFilms(), [back, setBack] = useState(healed === 0 || !films), tip = useTip(heroSaid(hp, most));
  useEffect(() => {
    if (back) return;
    const id = setTimeout(() => setBack(true), (WON.first + WON.ms) * pace);
    return () => clearTimeout(id);
  }, []);
  const now = (back ? hp : hp - healed) + useGiven(gives);
  return (
    <div data-won="" data-tip-clear="" className="col" style={{ ...at(r), ...ON_PLATE, ...(phone ? { boxSizing: "border-box", justifyContent: "center", padding: "4px 6px" } : { height: "auto", gap: 6, padding: "5px 8px 6px" }) }}>
      <span {...tip} role="img" aria-label={`Health ${now} of ${most}`} style={{ display: "flex", ...(phone ? { flexDirection: "column", alignItems: "stretch", gap: 5 } : { alignItems: "center", gap: 8 }) }}>
        <span style={{ flex: "none" }}><HpNumbers figure={HERO} hp={now} max={most} u={phone ? 0.8 : 1} /></span>
        <span style={{ display: "flex", flex: 1 }}><HpBar hp={now} max={most} owner="hero" height={phone ? 7 : 12} label={`Wren: health ${now} of ${most}`} /></span>
      </span>
      {props.children}
    </div>
  );
}

/** How high the way out's word stands with its plate, at 18 px. */
export const SKIP_H = 36;
/** How far that plate stands over the opening's floor: a share of its width, and midway between its floor and its crown where the opening is low. */
export const skipLift = (r: Rect): number => Math.max(2, Math.min(r.w * 0.18, (r.h - 12 - SKIP_H) / 2));

/** The black way out: the whole of it is pressed, and its one word says what it is. */
export function WayOn(props: { readonly r: Rect; readonly k: ActionKey; readonly tip: TipProps; readonly face: OpenFace | undefined; readonly took: Model["took"]; readonly px?: number }) {
  const sign = useWaySign(props.face, props.took != null && goesOutIn(props.took) !== null);
  return (
    <ActionButton actionKey={props.k} moveOn="skip" tip={props.tip} attrs={{ "data-tip-clear": "others", "data-way-on": "" }} style={{ ...at(props.r), minHeight: 0, minWidth: 0, padding: 0, border: "none", boxShadow: "none", background: "transparent", display: "flex", alignItems: "flex-end", justifyContent: "center", borderRadius: `${props.r.w / 2}px ${props.r.w / 2}px 0 0` }}>
      <span {...PRESS} className="display" style={{ marginBottom: skipLift(props.r), paddingInline: 10, paddingTop: 5, fontSize: props.px ?? 20, lineHeight: 1.1, ...sign }}>
        Skip
      </span>
    </ActionButton>
  );
}
