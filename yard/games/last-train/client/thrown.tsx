// What is in the air over the page, drawn behind every plate and every sign of a foe. The coal: a highball's lumps fall out
// of the firebox into the ash pan, one after another, under what comes next, so the turn waits for none of them. As the
// discard pile is shuffled the pan is emptied into the draw pile, and the hand waits for the last of them. What burns one
// takes it up out of the pan alight. And the sign of a fitting that strikes a foe, out of the bar at him. The replay lays each
// as a sign gained (beats.tsx, gains.tsx), so all of it goes by its clock.

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useState } from "react";
import { placeIn } from "../../../packages/shell/src/stage/fx/fx.ts";
import type { StampDrawn } from "../../../packages/shell/src/stage/fx/numbers.ts";
import { Burning, Flying, MOST, TURNS } from "./coal.tsx";
import { art } from "./art.tsx";
import type { PanAir, PanSize } from "./pan.tsx";
import { LEANS, PAN, inTheAir, onPan, topOf } from "./pan.tsx";
import { FIG, ZONE } from "./shape.tsx";
import { DRAW } from "./skin.tsx";

/** What a lump in the air is doing, as the glyph of the sign the replay lays (`status`): so many fall into the pan; so many are poured out of it; one is taken out, to `who`, or where it burns for no blow, over the pan; one is thrown away, to the discard pile; all of them go into the furnace `who`. */
export const COAL = { falls: "cinder", pours: "cinder:pours", out: "cinder:out", tossed: "cinder:tossed", fed: "cinder:fed" } as const;
const SIGN = "sign:";
/** The same for a fitting that strikes the foe `who`: its sign flies out of the bar at him. */
export const thrownSign = (key: string): string => `${SIGN}${key}`;
export const isThrownSign = (glyph: string): boolean => glyph.startsWith(SIGN);
/** How long that is on its way, ms at Normal. */
export const SIGN_MS = 240;
/** Whether what the replay lays as a sign gained is in the air over the page, drawn here. */
export const inTheOpen = (glyph: string): boolean => isThrownSign(glyph) || (Object.values(COAL) as readonly string[]).includes(glyph);

/**
 * Ms at Normal. How long one lump `falls`, how long after it the next goes, how long after the first the last one goes at
 * most (many go closer together), and how long the pan `gives` under each; the same for those it `pours`, once it has
 * `leaned`; how long one is on its way `out` to what burns it; and one that is `fed` to a furnace.
 */
export const COAL_MS = { falls: 520, each: 85, all: 425, gives: 130, leaned: 120, pours: 300, pourEach: 60, pourAll: 330, out: 220, fed: 340, fedEach: 55, fedAll: 440 } as const;
/** How long a sign of coal is drawn at the most. */
export const COAL_STANDS = COAL_MS.falls + COAL_MS.all + COAL_MS.gives;

const gapOf = (lumps: number, each: number, all: number): number => Math.min(each, all / Math.max(1, lumps - 1));
/** How long the pan takes to be emptied of `n`, the last of them lying on the draw pile. */
export const poursFor = (n: number): number => COAL_MS.leaned + COAL_MS.pours + gapOf(Math.min(MOST, n), COAL_MS.pourEach, COAL_MS.pourAll) * (Math.min(MOST, n) - 1);
/** How long a furnace takes to be fed `n`. */
export const fedFor = (n: number): number => COAL_MS.fed + gapOf(Math.min(MOST, n), COAL_MS.fedEach, COAL_MS.fedAll) * (Math.min(MOST, n) - 1);

/** The firebox's door, as shares of the engine and tender's length and height. */
const DOOR = { x: 0.755, y: 0.93 } as const;
/** How large a lump is in the air, and how high it goes over where it came from, px in a window 934 high. */
const SIZE = 34;
const UP = { falls: 6, pours: 3, burns: 60, thrown: 150 } as const;

type At = { readonly x: number; readonly y: number };

/** Where a lump is at `u` of its way from `a` to `b`: up by `up` and down, faster as it falls. */
export function lumpAt(a: At, b: At, up: number, u: number): At {
  // Thrown up at `v` with a fall of `g` it is `up` over where it began at its highest, and at `b` at 1.
  const fall = b.y - a.y, v = 2 * up + 2 * Math.sqrt(up * Math.max(0, up + fall)), g = 2 * (fall + v);
  return { x: a.x + (b.x - a.x) * u, y: a.y - v * u + (g * u * u) / 2 };
}

const boxOf = (selector: string) => {
  const el = document.querySelector(selector);
  return el === null ? null : placeIn(el);
};

/** The pan as it hangs on the page: its size there, and any point of it (`onPan`). */
function panOnPage(): { readonly s: PanSize; readonly lean: number; readonly at: (x: number, y: number, lean?: number) => At; readonly k: number } | null {
  const el = document.querySelector<SVGElement>("[data-ash-pan]"), r = el === null ? null : placeIn(el);
  if (el === null || r === null) return null;
  const phone = document.querySelector('[data-region="app"]')?.getAttribute("data-form") === "phone";
  const s = PAN[phone ? "phone" : "desk"], k = r.w / s.box.w, now = Number(el.dataset["lean"] ?? 0);
  return { s, k, lean: now, at: (x, y, lean = now) => { const p = onPan(s, lean, x, y); return { x: r.x + (s.mid.x + p.x) * k, y: r.y + (s.mid.y + p.y) * k }; } };
}

/** Over the page, but for the plates and what the foes mean to do: coal goes behind them. */
function Over(props: { readonly name: string; readonly children: ReactNode }) {
  const page = boxOf('[data-region="app"]');
  if (page === null) return null;
  const signs = [...document.querySelectorAll("[data-plate-of], [data-intent-of]")].flatMap((el) => placeIn(el) ?? []);
  const holes = signs.map((r) => `M${r.x.toFixed(1)} ${r.y.toFixed(1)}h${r.w.toFixed(1)}v${r.h.toFixed(1)}h${(-r.w).toFixed(1)}Z`).join("");
  return (
    <svg data-coal={props.name} aria-hidden="true" width={page.w} height={page.h} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none", color: DRAW.line }}>
      <clipPath id="coal-behind"><path clipRule="evenodd" d={`M-99 -99H${page.w + 99}V${page.h + 99}H-99Z${holes}`} /></clipPath>
      <g clipPath="url(#coal-behind)">{props.children}</g>
    </svg>
  );
}

/** Tells the pan and the draw pile what of this flight has not landed yet, for as long as it is drawn. */
function useFlight(part: Partial<PanAir> | null): void {
  const [flight] = useState(() => Symbol("coal"));
  useLayoutEffect(() => inTheAir(flight, part));
  useEffect(() => () => inTheAir(flight, null), []);
}

const scaleOf = (): number => Math.max(0.56, Math.min(1, (boxOf('[data-region="app"]')?.h ?? 934) / 934));

function Falls({ delta, age }: Pick<StampDrawn, "delta" | "age">) {
  const lumps = Math.min(MOST, delta), each = gapOf(lumps, COAL_MS.each, COAL_MS.all);
  const since = Array.from({ length: lumps }, (_, i) => age - each * i);
  const landed = since.filter((t) => t >= COAL_MS.falls);
  const down = landed.length === 0 ? COAL_MS.gives : landed.at(-1)! - COAL_MS.falls;
  useFlight({ falling: delta - Math.floor((delta * landed.length) / lumps), dip: down < COAL_MS.gives ? Math.sin((Math.PI * down) / COAL_MS.gives) : 0 });
  const e = boxOf(`[data-over="${FIG.engine}"]`), pan = panOnPage(), k = scaleOf();
  if (landed.length === lumps || e === null || pan === null) return null;
  const door = { x: e.x + DOOR.x * e.w, y: e.y + DOOR.y * e.h }, into = pan.at(0, -pan.s.lump);
  return (
    <Over name="falls">
      {age < COAL_MS.falls + each * (lumps - 1) && (
        <g transform={`translate(${door.x.toFixed(1)} ${door.y.toFixed(1)}) scale(${k.toFixed(2)})`}>
          <path d="M-17 -9H17L13 7H-13Z" fill={DRAW.lamp} stroke={DRAW.line} strokeWidth={2.4} strokeLinejoin="round" />
          <path d="M-10 -5H10L8 4H-8Z" fill={DRAW.white} />
        </g>
      )}
      {since.map((t, i) => {
        if (t < 0 || t >= COAL_MS.falls) return null;
        const u = t / COAL_MS.falls, at = lumpAt(door, into, UP.falls * k, u);
        const size = SIZE * k * Math.min(1, 0.5 + u * 3);
        return <Flying key={i} {...at} size={size + (pan.s.lump * pan.k - size) * u ** 2} turn={TURNS[i % TURNS.length]! + 300 * u} />;
      })}
    </Over>
  );
}

function Pours({ delta, age }: Pick<StampDrawn, "delta" | "age">) {
  const lumps = Math.min(MOST, delta), each = gapOf(lumps, COAL_MS.pourEach, COAL_MS.pourAll);
  const since = Array.from({ length: lumps }, (_, i) => age - COAL_MS.leaned - each * i);
  const share = (n: number): number => (n === lumps ? delta : Math.floor((delta * n) / lumps));
  const [gone, landed] = [since.filter((t) => t >= 0).length, since.filter((t) => t >= COAL_MS.pours).length];
  // The draw pile holds them itself as soon as the next thing is told: until just after that they are said to lie there.
  const over = age > poursFor(delta) + COAL_MS.gives;
  useFlight(over ? null : { pours: { left: delta - share(gone), landed: share(landed), lean: gone < lumps || age < COAL_MS.leaned + each * lumps + 80 ? LEANS.pours : 0 } });
  const pan = panOnPage(), pile = boxOf(`[data-zone="${ZONE.draw}"]`);
  if (landed === lumps || pan === null || pile === null) return null;
  const onto = { x: pile.x + Math.min(pile.w / 2, 14), y: pile.y + pile.h * 0.42 };
  const lip = pan.at(-pan.s.half - pan.s.lip, -pan.s.lump * 0.5);
  return (
    <Over name="pours">
      {since.map((t, i) => {
        if (t < 0 || t >= COAL_MS.pours) return null;
        const u = t / COAL_MS.pours, at = lumpAt(lip, onto, UP.pours, u);
        return <Flying key={i} {...at} size={pan.s.lump * pan.k * (1 - 0.35 * u)} turn={TURNS[i % TURNS.length]! + 200 * u} />;
      })}
    </Over>
  );
}

/** The mouth of Old Bessemer's pot, as shares of its picture's length and height. */
const MOUTH = { x: 0.31, y: 0.07 } as const;

/** The pan's lumps go to a furnace alight, one behind another. The count of the pan is nothing by then, and those still in it are shown there (`falling` under 0). */
function Fed({ who, delta, age }: Pick<StampDrawn, "who" | "delta" | "age">) {
  const lumps = Math.min(MOST, delta), each = gapOf(lumps, COAL_MS.fedEach, COAL_MS.fedAll);
  const since = Array.from({ length: lumps }, (_, i) => age - each * i);
  const left = delta - Math.ceil((delta * since.filter((t) => t >= 0).length) / lumps);
  useFlight(left > 0 ? { falling: -left } : null);
  const pan = panOnPage(), to = boxOf(`[data-over="${CSS.escape(who)}"]`), k = scaleOf();
  if (age >= fedFor(delta) || pan === null || to === null) return null;
  const from = pan.at(0, -pan.s.lump), into = { x: to.x + MOUTH.x * to.w, y: to.y + MOUTH.y * to.h };
  const up = Math.max(0, from.y - into.y) + UP.burns * k;
  return (
    <Over name="fed">
      {since.map((t, i) => {
        if (t < 0 || t >= COAL_MS.fed) return null;
        const u = t / COAL_MS.fed, at = lumpAt(from, into, up, u), was = lumpAt(from, into, up, Math.max(0, u - 0.02));
        return <Burning key={i} {...at} size={SIZE * k * (0.7 + 0.2 * u)} turn={TURNS[i % TURNS.length]! + 300 * u} deg={u < 0.02 ? 0 : (Math.atan2(at.y - was.y, at.x - was.x) * 180) / Math.PI + 90} />;
      })}
    </Over>
  );
}

/** Where a lump of the pan was let go by hand, for as long as the replay takes to take it from there. */
let letGo: (At & { readonly when: number }) | null = null;
export const letGoAt = (at: At): void => void (letGo = { x: at.x, y: at.y, when: performance.now() });
const LET_GO_MS = 400;

/** How many sparks it leaves behind it, how far apart in shares of its way, and how large. */
const SPARKS = [[0.05, DRAW.white], [0.095, DRAW.lamp], [0.135, DRAW.steel]] as const;
const Sparks = (props: { readonly u: number; readonly way: (v: number) => At; readonly k: number }) =>
  SPARKS.map(([back, ink], i) => {
    if (props.u <= back) return null;
    const s = props.way(props.u - back);
    return <circle key={i} cx={s.x} cy={s.y} r={4.6 * props.k * (1 - i * 0.25)} fill={ink} stroke={DRAW.line} strokeWidth={1.6 * props.k} />;
  });

/** One goes out of the pan alight: up over the train to the carriage that burns it or into the firebox, in an arc at the foe it hits, over to the discard pile; or, where nothing takes it, it burns up over the pan. */
function Out({ who, glyph, age }: Pick<StampDrawn, "who" | "glyph" | "age">) {
  // One thrown by hand flies on from where it was let go.
  const [by] = useState(() => (letGo !== null && performance.now() - letGo.when < LET_GO_MS ? letGo : null));
  const pan = panOnPage(), page = boxOf('[data-region="app"]'), k = scaleOf();
  const tossed = glyph === COAL.tossed;
  const to = tossed ? boxOf(`[data-zone="${ZONE.discard}"]`) : who === FIG.hero ? null : boxOf(`[data-over="${CSS.escape(who)}"]`);
  const u = age / COAL_MS.out;
  if (u >= 1 || pan === null || page === null) return null;
  const n = Number(document.querySelector<SVGElement>("[data-ash-pan]")?.dataset["ashPan"] ?? 0);
  const top = topOf(pan.s, n + 1, pan.lean) ?? { x: 0, y: -pan.s.lump };
  const from = by ?? pan.at(top.x, top.y);
  const goal = to === null ? { x: from.x, y: from.y - 70 * k } : who === FIG.engine ? { x: to.x + DOOR.x * to.w, y: to.y + 0.6 * to.h } : { x: to.x + to.w / 2, y: to.y + to.h * 0.44 };
  const up = to === null ? 0 : tossed ? 20 * k : by !== null ? Math.max(0, from.y - goal.y) + 1 : who === FIG.engine || who.startsWith("car") ? from.y - goal.y + UP.burns * k : Math.max(UP.thrown * k, from.y - goal.y + UP.burns * k);
  const way = (v: number): At => (up === 0 ? { x: goal.x, y: from.y + (goal.y - from.y) * (1 - (1 - v) ** 2) } : lumpAt(from, goal, up, v));
  const at = way(u), was = way(Math.max(0, u - 0.02));
  const deg = u < 0.02 ? 0 : (Math.atan2(at.y - was.y, at.x - was.x) * 180) / Math.PI + 90;
  const size = SIZE * k * (to === null ? 1 - 0.75 * u : 0.7 + 0.3 * Math.min(1, u * 3));
  return (
    <Over name="out">
      <Sparks u={u} way={way} k={k} />
      <Burning {...at} size={size} turn={300 * u} deg={deg} />
    </Over>
  );
}

/** How wide a fitting's sign is as it gets to him, px in a window 934 high. */
const SIGN_SIZE = 52;

/** A fitting's sign flies from its place in the bar at the foe it strikes, and is as large as his number by then. */
function Sign({ who, glyph, age }: Pick<StampDrawn, "who" | "glyph" | "age">) {
  const picture = `relic/${glyph.slice(SIGN.length)}`, url = art.picture(picture);
  const held = boxOf(`[data-held="${picture}"]`), to = boxOf(`[data-over="${CSS.escape(who)}"]`), k = scaleOf();
  const u = age / SIGN_MS;
  if (u >= 1 || url === null || held === null || to === null) return null;
  const from = { x: held.x + held.w / 2, y: held.y + held.h / 2 }, goal = { x: to.x + to.w / 2, y: to.y + to.h * 0.44 };
  const way = (v: number): At => lumpAt(from, goal, 0, v);
  const at = way(u), r = (SIGN_SIZE / 2) * k * (0.55 + 0.45 * Math.min(1, u * 2));
  return (
    <Over name="sign">
      <Sparks u={u} way={way} k={k} />
      <g transform={`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`}>
        <clipPath id={`sign-${who}`}><circle r={r} /></clipPath>
        <circle r={r + 4 * k} fill={DRAW.lamp} stroke={DRAW.line} strokeWidth={2.4 * k} />
        <image href={url} x={-r} y={-r} width={2 * r} height={2 * r} preserveAspectRatio="xMidYMid slice" clipPath={`url(#sign-${who})`} />
      </g>
    </Over>
  );
}

/** What is in the air (`inTheOpen`), as old as it is. */
export function InTheOpen(props: Pick<StampDrawn, "who" | "glyph" | "delta" | "age">) {
  if (isThrownSign(props.glyph)) return <Sign {...props} />;
  return props.glyph === COAL.pours ? <Pours {...props} /> : props.glyph === COAL.falls ? <Falls {...props} /> : props.glyph === COAL.fed ? <Fed {...props} /> : <Out {...props} />;
}
