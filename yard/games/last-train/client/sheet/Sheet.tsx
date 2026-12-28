// The act's chart between fights, this game's own (chart.tsx draws the page round it): the land, the line running left
// over it as real track, a picture standing on it for each stop, her engine at the stop she is at, and whoever waits at
// the end of the line. Drawn from the game's own observation of the map (core run/map.ts `MapView`).
//
// - A stop she can go to now stands lit on its lit way and is the page's action (a `travel`), and a right click marks it (the
//   owner, 2026-12-25); a stop a way still leads to can be marked on the way she plans, which is pencilled from her to it; a stop taken stands dark on the dark track
//   behind her; one no way leads to is part of the land, its rails lifted.
// - Resting on a stop says its words. On one ahead it lights every way that still leads there, leaves all that can still be
//   reached from it as it is, and the rest steps back (map-ways.ts); on one she can go to now it
//   lights every way on from there, and all that going there would close stands closed. The arrow keys follow the chart:
//   left goes on.
// - She runs to the stop pressed in 900 ms (beats.tsx holds the page that long), drawn off the replay's own clock; the
//   move is made at the press, so a second press makes none.
//
// Where each thing stands is layout.ts and press.ts; the land is land.tsx, the pictures pictures.tsx, the strokes draw.tsx.

import type { MouseEvent, ReactNode } from "react";
import { memo, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { ActionKey, Rect, Size } from "../../../../packages/shell/src/game.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { pageTakenBy } from "../../../../packages/shell/src/app/keys.ts";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import type { PressAt } from "../../../../packages/shell/src/ui/again.ts";
import { isAgain } from "../../../../packages/shell/src/ui/again.ts";
import { ActionButton, UiButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { waysBy } from "../../../../packages/shell/src/ui/map-ways.ts";
import { marking } from "../../../../packages/shell/src/ui/RunMap.tsx";
import { closes } from "../../../../packages/shell/src/ui/click.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { at as placed } from "../../../../packages/shell/src/ui/place.ts";
import type { TipProps, TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { TIP_SPARE, useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { useTextPx } from "../../../../packages/shell/src/ui/text-px.ts";
import { openWiki } from "../../../../packages/shell/src/wiki/store.ts";
import type { Trouble } from "../../mechanics/types.ts";
import type { GlyphName } from "../shape.tsx";
import { ART, CONTROL } from "../shape.tsx";
import { useUnfolds } from "../going.ts";
import { INK } from "../skin.tsx";
import { Filled, aspectDrawn } from "../staged.tsx";
import { useTaught } from "../taught.tsx";
import { Line, Pencil, Ring, Track, mix, n1 } from "./draw.tsx";
import { landInks } from "./skin.ts";
import type { Laid, Place, Pt, StopState, Stood, Turn, Way, Ways } from "./layout.ts";
import { RUN, SLOWS, YARD, alongWay, chartKey, clamp, hash, joined, keyTo, layOut, onFrom, ownWays, plotted, ranMs, runsAt, settled, standing, takenOf, waysAhead, waysTo, wentTo } from "./layout.ts";
import { Land } from "./land.tsx";
import { Engine, StopPicture } from "./pictures.tsx";
import type { NameLaid } from "./press.ts";
import { askedBox, boardBox, namesLaid, omenBox, pictureBox, plateOf, pressBox, titleOf } from "./press.ts";

/** What a stop says (chart.tsx `stopSaid`): its tooltip and what a screen reader calls it. `named`: it has a name of its own, drawn by it, which says what stands there and opens its page. */
export type StopSaid = { readonly tip: TipWords; readonly label: string; readonly page?: string | null; readonly named?: StopNamed };
/** `page`: the wiki's, which a press on the name opens; null for a name that says no more than itself. */
export type StopNamed = { readonly name: string; readonly tip: TipWords; readonly label: string; readonly page: string | null };

/** `row`: the row she comes to as it is taken. `mark`: what is taken, as the game writes such things: its sign and how many. `page`: the wiki's. */
export type Omened = { readonly row: number; readonly mark: { readonly glyph: GlyphName; readonly text: string }; readonly tip: TipWords; readonly page: string };

export type SheetProps = {
  readonly act: number;
  /** The act's name, over the land. */
  readonly name: string;
  readonly map: MapFacts;
  /** The stops she can go to, each by the legal action that takes her. */
  readonly open: Readonly<Record<string, ActionKey>>;
  readonly w: number;
  readonly h: number;
  readonly phone: boolean;
  /** Who waits at the end of the line: the picture's key and the name. `hauls`: her back carriage is behind his engine, and Buck in it. */
  readonly boss: { readonly art: string; readonly name: string; readonly hauls: boolean };
  /** What whoever waits takes off her as she comes to a row ahead, said at that row; null where he takes nothing, and once he has it. */
  readonly omen: Omened | null;
  readonly foesOf: (id: string) => Trouble | null;
  /** What the days in the sheet's margin say: the bar's own words of the day. */
  readonly day: TipWords;
  /** `marked`: it is on the way she plans. `leaves`: how many stops of that way going there would close. `taught`: she has marked a stop before. `look`: the chart is only looked at. */
  readonly said: (id: string, state: StopState, plan: { readonly marked: boolean; readonly leaves: number; readonly taught: boolean; readonly look?: boolean }) => StopSaid;
  /** The stop she runs to while the step that takes her there plays; null at rest. */
  readonly runTo: string | null;
  /** Whether the page she runs to still waits for its picture: she slows and rolls on until it is here. */
  readonly late?: (() => boolean) | undefined;
  /** What the stop she stands at offers, on a board beside her, and the board's size. */
  readonly board: { readonly node: ReactNode; readonly w: number; readonly h: number } | null;
  /** It lies over another page to be looked at (chart.tsx `MapOver`): no press goes to a stop or marks one, and each still says what it is. */
  readonly look?: true;
  /** What she owes, at the sheet's foot under whoever waits, where no stop can be; told how much room there is under his name. */
  readonly foot: (room: Size) => ReactNode;
};

/** How wide whoever waits is drawn in his room, and how tall for his width, by act: each is painted to his own measure. */
const FIT: Readonly<Record<number, { readonly wide: number; readonly tall: number }>> = { 1: { wide: 1, tall: 0.585 }, 2: { wide: 0.94, tall: 0.77 }, 3: { wide: 1.02, tall: 0.576 } };

/** What the Hangman hauls off, of his own train's width: how long her carriage is, how tall Buck stands on it, and how high its wheels are over his picture's foot. */
const HAUL = { car: 0.27, ox: 0.17, up: 0.042 } as const;

const CSS = `
.lt-lamp { animation: lt-lamp 1.8s ease-in-out infinite; }
@keyframes lt-lamp { 0%, 100% { opacity: 0; } 50% { opacity: .55; } }
.lt-in { animation: lt-in .1s ease-out; }
@keyframes lt-in { from { opacity: .25; } }
.lt-way { transition: opacity .1s; }
.lt-pic { transition: transform .14s ease-out; transform-box: fill-box; transform-origin: 50% 100%; }
.lt-up .lt-pic { transform: scale(1.12); }
@media (prefers-reduced-motion: reduce) { .lt-lamp { animation: none; opacity: .4; } .lt-in { animation: none; } }
html[data-frozen] .lt-lamp { animation: none; opacity: .4; }
html[data-frozen] .lt-in { animation: none; }
[data-known]:is(:hover, :focus-visible):not(:disabled) { outline: none; box-shadow: none; }
[data-known]:active [data-slip] { translate: 0 2px; filter: brightness(.85); }
@media (hover: hover) { [data-known]:hover [data-slip] { outline: 2px solid var(--focus); } }
:root[data-input="keys"] [data-known]:focus-visible [data-slip] { outline: 3px solid var(--focus); outline-offset: 1px; }
`;

/** A stop's picture, which comes up over the ground when it becomes another; what a chart comes with stands there. */
function Changing<T extends string>(props: { readonly to: T; readonly children: (to: T) => ReactNode }) {
  const first = useRef(props.to);
  const changed = useRef(false);
  changed.current ||= props.to !== first.current;
  return (
    <g key={props.to} className={changed.current ? "lt-in" : undefined}>
      {props.children(props.to)}
    </g>
  );
}

/** How much is left of what steps back. */
const BACK = 0.4;

/** How long the chart goes on showing where a stop leads after the pointer has left it, ms: between two stops lies open land. */
const RESTS_ON = 140;

/**
 * The stop the pointer, a finger or the keys rest on, and what says so. Regression (a film, 2026-12-23): from one stop to
 * the next the whole chart lit up for 100 ms and went dim again.
 */
function useRested(): readonly [string | null, (id: string | null, now?: true) => void] {
  const [over, set] = useState<string | null>(null);
  const leaves = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(leaves.current), []);
  const rest = useCallback((id: string | null, now?: true): void => {
    clearTimeout(leaves.current);
    if (id === null && now !== true) leaves.current = setTimeout(() => set(null), RESTS_ON);
    else set(id);
  }, []);
  return [over, rest];
}

export function Sheet(props: SheetProps) {
  const { act, map, w, h, phone, runTo } = props;
  const look = props.look === true;
  const own = steadyWays(map, act);
  const key = chartKey(map, act, own);
  // The key says all that the layout reads of the map.
  const laid = useMemo(() => laidFor(`${key}|${w}|${h}|${phone}`, () => layOut(map, act, { w, h }, phone, own)), [key, w, h, phone]);
  const stood = useMemo(() => standing(map, laid), [map, laid]);
  const marks = useSyncExternalStore(planned.watch, () => planned.of(key), () => planned.of(key));
  const lessons = useTaught();
  const taught = lessons.told.includes("mark");
  const [over, rest] = useRested();
  /** The stop a finger marked last. */
  const [asked, ask] = useState<string | null>(null);
  const { ms, late } = useRun(runTo !== null, props.late);
  const box = useRef<HTMLDivElement>(null);
  useArrows(box, map, laid, stood, runTo === null, look ? `drawer:${CONTROL.map}` : null);

  const land = landInks(act);
  const { u, at, rim } = laid;
  const live = (id: string): boolean => stood.of[id] === "ahead" || stood.of[id] === "open";
  const marked = joined(stood, marks.filter(live));
  const taken = takenOf(map).length;
  const rested = over !== null && runTo === null ? stood.of[over] : undefined;
  // Rested on, a stop she can go to shows the chart as going there would leave it. Regression (a player's look,
  // 2026-12-23): nothing showed what a lit stop led to; she pressed one, and ten more stops closed with it.
  const seen = useMemo(() => (rested === "open" ? wentTo(stood, over!) : stood), [stood, rested, over]);
  const traced = rested === "ahead" ? waysTo(stood, over!) : rested === "open" ? waysAhead(seen) : [];
  // Of what lies ahead, all that no way through the stop rested on comes by steps back (BRIEF 5.178, the owner, 2026-12-25).
  const by = useMemo(() => (rested === "ahead" ? waysBy(map, over!) : null), [map, rested, over]);
  const back = (state: Way["state"] | StopState, on: boolean): number => (by !== null && !on && (state === "ahead" || state === "open") ? BACK : 1);
  // The stops she did not go to go out as she starts.
  const out = (id: string): number => (runTo !== null && id !== runTo && stood.of[id] === "open" ? 1 - 0.75 * clamp(ms / 160, 0, 1) : 1);
  const laidWays = useMemo(() => [...seen.ways].sort((a, b) => ORDER[a.state] - ORDER[b.state]), [seen]);
  const layer = (part: "bed" | "ties" | "rails") => (
    <g>
      {laidWays.map((x) => (
        <g key={`${x.a}>${x.b}`} {...(part === "ties" && by?.road(x.a, x.b) != null ? { "data-way": `${x.a}>${x.b}`, "data-lit": by.road(x.a, x.b)! } : {})} className={runTo === null ? "lt-way" : undefined} opacity={(x.state === "open" ? out(x.b) : 1) * (part === "bed" ? 1 : back(x.state, x.b === "" || (x.a === YARD ? by?.there.has(x.b) === true : by?.road(x.a, x.b) != null)))}>
          <Track pts={x.pts} state={x.state} u={u} land={land} layer={part} {...(part === "ties" && x.b !== "" && x.a !== YARD ? { path: `${x.a}>${x.b}` } : {})} />
        </g>
      ))}
    </g>
  );
  const stops = [...map.stops].filter((s) => s.id !== laid.end).sort((a, b) => at[a.id]!.y - at[b.id]!.y);
  const drawn = stops.map((s) => s.id);
  const [still, dark] = [drawn.filter((id) => stood.of[id] !== "shut" && stood.of[id] !== "taken"), drawn.filter((id) => stood.of[id] === "shut" || stood.of[id] === "taken")];
  const ground = (y: number): string => land.ground[clamp(Math.floor(((y - h * 0.115) / (h * 0.885)) * 5), 0, 4)]!;
  const her = runTo === null ? restsAt(laid, stood.here) : null;
  const tx = useTextPx();
  const plate = plateOf(laid, props.boss.name, tx);
  const foot: Size = { w: laid.bossW + (phone ? 20 : 34), h: h - rim - 12 - plate.y - plate.h };
  const title = titleOf(laid, tx);
  const markOrNot = (id: string, finger: boolean): void => {
    if (!marked.includes(id)) lessons.tell("mark");
    ask(finger ? id : null);
    planned.set(key, marked.includes(id) ? marked.filter((x) => x !== id) : joined(stood, [...marked, id]));
  };
  const saidOf = (id: string): StopSaid => {
    const state = stood.of[id]!;
    return props.said(id, state, { marked: marked.includes(id), leaves: state === "open" && marked.length > 0 ? marked.filter((x) => !onFrom(stood, id).has(x)).length : 0, taught, look });
  };
  const named = drawn.flatMap((id) => { const n = saidOf(id).named; return n === undefined ? [] : [{ id, ...n }]; });
  const names = useMemo(() => namesLaid(laid, named, still, dark, tx), [laid, named.map((n) => `${n.id} ${n.name}`).join(), still.join(), tx(14)]);
  const omen = props.omen;
  const sign = useMemo(() => (omen === null ? null : omenBox(laid, omen.row, map.stops, Object.values(names).map((n) => n.slip), stood.ways, tx)), [laid, omen?.row, names, stood, tx(14)]);
  const press = (s: MapFacts["stops"][number]): ReactNode => {
    const state = stood.of[s.id]!;
    return (
      <Stop
        key={s.id}
        id={s.id}
        kind={s.kind}
        been={s.been}
        state={state}
        box={pressBox(laid, s.id, state === "open", props.boss.name, tx)}
        picture={s.id === laid.end || (state !== "open" && state !== "ahead") ? null : pictureBox(laid, s.id, state === "open", s.kind)}
        round={s.id !== laid.end}
        said={saidOf(s.id)}
        action={runTo === null && state === "open" ? props.open[s.id] : undefined}
        marked={marked.includes(s.id)}
        mark={runTo === null && !look ? markOrNot : null}
        look={look}
        over={rest}
      />
    );
  };

  return (
    <div ref={box} data-region="map" style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: "inherit", isolation: "isolate" }}>
      <style>{CSS}</style>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={LAYER}>
        <Land laid={laid} act={act} own={own} seed={hash(key)} />
        {sign !== null && <path data-omen-row={omen!.row} d={`M${n1(laid.rows[omen!.row]!)} ${n1(sign.plate.y)}V${n1(h - rim - 2)}`} stroke={INK.raspberry} strokeWidth={n1(Math.max(2, 3.4 * u))} strokeDasharray={`${n1(9 * u)} ${n1(8 * u)}`} opacity={0.85} />}
        {layer("bed")}
        {layer("ties")}
        {layer("rails")}
        {traced.length > 0 && <Traced ways={traced} u={u} land={land} />}
        {runTo !== null && ms > 0 && <RoadBehind laid={laid} stood={stood} to={runTo} ms={runsAt(ms, late)} land={land} />}
        <Plan map={map} laid={laid} stood={seen} marks={marked.filter((id) => seen.of[id] !== "shut")} />
        {stops.map((s) => {
          const state = stood.of[s.id]!;
          if (state === "here") return null;
          const p = at[s.id]!;
          return (
            <g key={s.id} transform={`translate(${n1(p.x)} ${n1(p.y)})`} className={over === s.id && runTo === null ? "lt-up" : undefined} opacity={s.id === runTo ? 1 - clamp((runsAt(ms, late) - 560) / 200, 0, 1) : out(s.id) * back(state, by?.there.has(s.id) === true || by?.on.has(s.id) === true)}>
              <Changing to={seen.of[s.id] === "shut" ? "shut" : state}>
                {(shown) => <StopPicture kind={s.kind} foes={props.foesOf(s.id)} state={shown} u={u} land={land} ground={ground(p.y)} />}
              </Changing>
              {runTo === null && marked.includes(s.id) && <Ring u={u} seed={hash(s.id)} {...(state === "open" ? { wide: 1.16, tall: 1.2 } : {})} />}
              {(s.left !== undefined || s.waits !== undefined) && <Pennant u={u} stop={s.id} left={s.left?.says} waits={s.waits} />}
            </g>
          );
        })}
      </svg>
      {sign !== null && <Omen omen={omen!} laid={sign} phone={phone} />}
      <Waiting laid={laid} act={act} taken={taken} open={stood.of[laid.end] === "open"} marked={runTo === null && marked.includes(laid.end)} boss={props.boss} mark={land.mark} />
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={LAYER}>
        {her !== null ? (
          <g transform={`translate(${n1(her.x)} ${n1(her.y)})`} data-engine="">
            <Engine u={u * 1.05} />
          </g>
        ) : (
          <Running laid={laid} stood={stood} to={runTo!} ms={ms} late={late} />
        )}
        <text {...{ [TIP_SPARE]: "stop" }} className="display" textAnchor="end" x={n1(title.x)} y={n1(title.y)} fontSize={n1(title.px)} style={{ fontWeight: 700, letterSpacing: ".06em" }} fill={INK.bone} stroke={land.sky[0]} strokeWidth={phone ? 3 : 6} paintOrder="stroke" strokeLinejoin="round">
          {props.name}
        </text>
        {!phone && <Margin laid={laid} taken={taken} />}
      </svg>
      {!phone && <Days laid={laid} says={props.day} />}
      {/* The stops she can go to come first to the Tab key, and lie over all else: on a short phone the board may stand on the edge of one, and a press on it is always its own. */}
      {map.stops.filter((s) => stood.of[s.id] === "open").map(press)}
      {map.stops.filter((s) => stood.of[s.id] !== "open").map(press)}
      {named.map((n) => names[n.id] !== undefined && <NameOf key={n.id} id={n.id} named={n} laid={names[n.id]!} over={rest} />)}
      {asked !== null && runTo === null && marked.includes(asked) && <Asked laid={laid} title={saidOf(asked).tip.title} kept={sign === null ? [] : [sign.plate]} />}
      <div style={{ position: "absolute", left: rim + (phone ? 4 : 8), bottom: rim + (phone ? 4 : 6), width: foot.w, maxHeight: foot.h, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 6 }}>{props.foot(foot)}</div>
      {props.board !== null && her !== null && <Board laid={laid} her={her} next={stood.here === null ? (map.next ?? []) : map.paths.filter(([a]) => a === stood.here).map(([, b]) => b)} ahead={drawn.filter((id) => stood.of[id] === "ahead")} size={props.board}>{props.board.node}</Board>}
    </div>
  );
}

const LAYER = { position: "absolute", left: 0, top: 0, display: "block", pointerEvents: "none" } as const;
/** What lies over what where ways meet: the lit ones on top. */
const ORDER: Readonly<Record<Way["state"], number>> = { shut: 0, ahead: 1, taken: 2, open: 3 };

// ---- what lies on the track --------------------------------------------------------------------------------------

/** Every way that still leads to the stop pointed at, its road filled white from her to it. */
function Traced(props: { readonly ways: readonly Way[]; readonly u: number; readonly land: ReturnType<typeof landInks> }) {
  const { ways, u, land } = props;
  return (
    <g data-traced="">
      {ways.map((w) => (
        <Line key={`${w.a}>${w.b}`} pts={w.pts} ink={INK.plum} w={19 * u} />
      ))}
      {ways.map((w) => (
        <Line key={`${w.a}>${w.b}`} pts={w.pts} ink={w.state === "open" ? INK.lemon : INK.white} w={15 * u} />
      ))}
      {ways.map((w) => (
        <g key={`${w.a}>${w.b}`}>
          <Track pts={w.pts} state="traced" u={u} land={land} layer="ties" />
          <Track pts={w.pts} state="traced" u={u} land={land} layer="rails" />
        </g>
      ))}
    </g>
  );
}

/** The way she plans, pencilled from the first stop on it to the last one marked: whole where it is settled, broken where she has yet to choose. */
function Plan(props: { readonly map: MapFacts; readonly laid: Laid; readonly stood: Stood; readonly marks: readonly string[] }) {
  const { map, laid, stood, marks } = props;
  const on = plotted(map, laid, stood, marks);
  const sure = settled(stood, on, marks);
  const parts: { readonly guess: boolean; readonly pts: Pt[] }[] = [];
  on.forEach((id, i) => {
    const a = i === 0 ? (stood.here ?? YARD) : on[i - 1]!;
    const w = stood.ways.find((x) => x.a === a && x.b === id);
    // The way to a stop she can go to now is lit already.
    if (w === undefined || w.state === "open") return;
    const guess = !sure.has(`${a}>${id}`);
    const last = parts.at(-1);
    if (last?.guess === guess) last.pts.push(...w.pts);
    else parts.push({ guess, pts: [...w.pts] });
  });
  return parts.length === 0 ? null : (
    <g data-plan={on.join(" ")}>
      {parts.map((p, i) => (
        <g key={i} data-plan-part={p.guess ? "open" : "settled"}>
          <Pencil pts={p.pts} u={laid.u} seed={hash(on.join())} guess={p.guess} />
        </g>
      ))}
    </g>
  );
}

/** A pennant on a pole beside a stop that left something behind, or where it waits, with how many. */
function Pennant(props: { readonly u: number; readonly stop: string; readonly left: string | undefined; readonly waits: { readonly n: number; readonly says: string } | undefined }) {
  const { u, stop, waits } = props;
  return (
    <g transform={`translate(${n1(30 * u)} ${n1(-22 * u)}) scale(${n1(u * 10) / 10})`} data-stop-mark={waits === undefined ? "left" : "waits"} data-mark-of={stop} data-mark-n={waits?.n} role="img" aria-label={waits?.says ?? props.left}>
      <path d="M0 24V-30" stroke={INK.plum} strokeWidth={7} strokeLinecap="round" />
      <path d="M0 24V-30" stroke={INK.bone} strokeWidth={2.6} strokeLinecap="round" />
      <path d="M0 -30H30L23 -19L30 -8H0Z" fill={INK.raspberry} stroke={INK.plum} strokeWidth={2.6} strokeLinejoin="round" />
      {waits !== undefined && (
        <text className="display" x={12} y={-12.5} textAnchor="middle" fontSize={17} style={{ fontWeight: 700 }} fill={INK.white}>
          {waits.n}
        </text>
      )}
    </g>
  );
}

/** Where the days in the margin begin and end, from the right: a part for each row. */
const cutOf = ({ w, rim, rows }: Laid): readonly number[] => [w - rim, ...rows.slice(1).map((x, i) => (x + rows[i]!) / 2), rim];

/** The sheet's paper margin, and in its foot the railway's scale: a part for each row, inked in as she passes. */
const Margin = memo(function Margin(props: { readonly laid: Laid; readonly taken: number }) {
  const { w: W, h: H, rim } = props.laid;
  const cut = cutOf(props.laid);
  const y = H - rim * 0.81;
  return (
    <>
      <path d={`M0 0H${W}V${H}H0ZM${n1(rim)} ${n1(rim)}V${n1(H - rim)}H${n1(W - rim)}V${n1(rim)}Z`} fill={INK.bone} fillRule="evenodd" />
      <rect x={n1(rim)} y={n1(rim)} width={n1(W - 2 * rim)} height={n1(H - 2 * rim)} fill="none" stroke={INK.plum} strokeWidth={n1(rim * 0.25)} />
      {cut.slice(1).map((x, i) => (
        <rect key={x} x={n1(x)} y={n1(y)} width={n1(cut[i]! - x)} height={n1(rim * 0.62)} fill={i < props.taken ? INK.plum : i === props.taken ? INK.lemon : INK.bone} stroke={INK.plum} strokeWidth={1.5} />
      ))}
    </>
  );
});

/**
 * The words of the days in the margin, under the pointer on any of them. Each part is an anchor of its own, so they stand
 * by the one pointed at. Regression (a player's look, 2026-12-24): the lit part at the map's foot said nothing.
 */
function Days(props: { readonly laid: Laid; readonly says: TipWords }) {
  const { h, rim } = props.laid;
  const cut = cutOf(props.laid);
  const tip = useTip(props.says, { focusable: false });
  return cut.slice(1).map((x, i) => <span key={x} {...tip} data-day={i + 1} aria-hidden="true" style={placed({ x, y: h - rim - 6, w: cut[i]! - x, h: rim + 6 })} />);
}

// ---- who waits at the end of the line ----------------------------------------------------------------------------

/**
 * Whoever waits at the end of the line, on its last rail, facing her as she comes. He is further off at the first stop
 * than at the last but one; when he is the next stop he stands in the lamp and his name is the lit button.
 */
const Waiting = memo(function Waiting(props: { readonly laid: Laid; readonly act: number; readonly taken: number; readonly open: boolean; readonly marked: boolean; readonly boss: SheetProps["boss"]; readonly mark: string }) {
  const { laid, open } = props;
  const { u, w: W, h: H } = laid;
  const p = laid.at[laid.end]!;
  const fit = FIT[props.act] ?? FIT[1]!;
  const w = laid.bossW * fit.wide * (0.82 + 0.18 * Math.min(1, props.taken / 10));
  const h = w * fit.tall;
  // With her carriage behind him the two of them stand in his room.
  const own = props.boss.hauls ? w / (1 + HAUL.car) : w;
  const foot = p.y + 6 * u;
  const tx = useTextPx();
  const plate = plateOf(laid, props.boss.name, tx);
  const title = titleOf(laid, tx);
  const edge = laid.rim + 4;
  return (
    <div data-waiting={props.boss.art} aria-hidden="true" style={{ pointerEvents: "none" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={LAYER}>
        {open && (
          <>
            <ellipse cx={n1(p.x)} cy={n1(p.y - h * 0.44)} rx={n1(w * 0.56)} ry={n1(h * 0.62)} fill={INK.white} className="lt-lamp" />
            <ellipse cx={n1(p.x)} cy={n1(p.y - h * 0.44)} rx={n1(w * 0.52)} ry={n1(h * 0.57)} fill={INK.lemon} stroke={INK.plum} strokeWidth={n1(3 * u)} />
          </>
        )}
        <ellipse cx={n1(p.x)} cy={n1(p.y + 4 * u)} rx={n1(w * 0.52)} ry={n1(12 * u)} fill={props.mark} opacity={0.6} />
      </svg>
      {/* Every foe is painted looking left, the way her train runs; here he looks back along the line at her. */}
      <span style={{ position: "absolute", left: p.x + w / 2 - own, top: foot - own * 0.85, width: own, height: own * 0.85, transform: "scaleX(-1)" }}>
        <Art artKey={props.boss.art} w={own} h={own * 0.85} fit="contain" alt="" style={{ objectPosition: "50% 100%" }} />
      </span>
      {props.boss.hauls && <Hauled left={p.x - w / 2} foot={foot - HAUL.up * own} own={own} />}
      {props.marked && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={LAYER}>
          <g transform={`translate(${n1(p.x)} ${n1(p.y - h * 0.44 + 29 * u)})`}>
            <Ring u={u} seed={hash(laid.end)} wide={(w * 0.53) / (50 * u)} tall={(h * 0.58) / (47 * u)} />
          </g>
        </svg>
      )}
      <span style={{ position: "absolute", left: edge, minWidth: 2 * (p.x - edge), top: plate.y, display: "flex", justifyContent: "center" }}>
        <span className="display" style={{ flex: "none", height: plate.h, padding: `0 ${n1(plate.px * 0.55)}px`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontSize: plate.px, lineHeight: 1.1, fontWeight: 700, letterSpacing: ".04em", whiteSpace: "nowrap", borderRadius: plate.px * 0.25, border: `${laid.phone ? 1.6 : 3}px solid ${INK.plum}`, background: open ? INK.lemon : INK.raspberry, color: open ? INK.plum : INK.white }}>
          {plate.lines.map((x) => (
            <span key={x}>{x}</span>
          ))}
        </span>
      </span>
    </div>
  );
});

/**
 * Her back carriage behind the Hangman's engine with Buck in it, on the chart from the scene that takes it until he is
 * beaten. Regression (a player's look, 2026-12-23): he lifted it off her train in one picture, and no page after it
 * showed that it was gone, or that he had it.
 */
function Hauled(props: { readonly left: number; readonly foot: number; readonly own: number }) {
  const { left, foot, own } = props;
  const long = HAUL.car * own;
  const tall = long / aspectDrawn(ART.empty);
  const ox = HAUL.ox * own;
  const wide = ox * aspectDrawn("ox");
  return (
    <span data-hauled="">
      <span data-stood="ox" style={{ position: "absolute", left: left + (long - wide) / 2, top: foot - tall * 0.9 - ox, width: wide, height: ox, transform: "scaleX(-1)" }}>
        <Filled art="ox" />
      </span>
      <span data-stood={ART.empty} style={{ position: "absolute", left, top: foot - tall, width: long, height: tall }}>
        <Filled art={ART.empty} />
      </span>
    </span>
  );
}

/**
 * What whoever waits will take off her, hung over the row where he does it: its sign and how many on a plate of his name's
 * own colours, and the row's line under it (`data-omen-row`). It is no stop: nothing on it is pressed, and what is given
 * a finger round it lies under every stop's own press. Pointed at or held, it says what happens there. The Tab key passes
 * it by, for his own sign at the end of the line says the same.
 * Regression (strangers' runs, 2026-12-24): he took her back carriage at the tenth stop, and no page had said he would.
 */
function Omen(props: { readonly omen: Omened; readonly laid: ReturnType<typeof omenBox>; readonly phone: boolean }) {
  const { omen, phone } = props;
  const { plate, press, px } = props.laid;
  const tip = useTip(omen.tip, { focusable: false, page: omen.page });
  return (
    <>
      <span aria-hidden="true" className="display" style={{ ...placed(plate), boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: phone ? 3 : 5, borderRadius: px * 0.25, border: `${phone ? 1.6 : 3}px solid ${INK.plum}`, background: INK.raspberry, color: INK.white, fontSize: px, lineHeight: 1, fontWeight: 700, whiteSpace: "nowrap", pointerEvents: "none" }}>
        <Glyph name={omen.mark.glyph} size={Math.round(px * 1.55)} />
        {omen.mark.text}
      </span>
      <span {...tip} data-omen="" role="img" aria-label={`${omen.tip.title}. ${omen.tip.line}`} style={{ ...placed(press), zIndex: -1 }} />
    </>
  );
}

// ---- a stop's press ----------------------------------------------------------------------------------------------

/** What a press lies in: nothing of its own is drawn, since the picture under it says what it is. */
const CLEAR = { minWidth: 0, minHeight: 0, padding: 0, margin: 0, background: "none", border: "none", WebkitTapHighlightColor: "transparent", touchAction: "manipulation" } as const;

/** An anchor's handlers, which also light the ways to its stop while the pointer, a finger or the keys rest on it. `finger`: whether the last press was one's. */
function restsOn(tip: TipProps, id: string, over: (id: string | null) => void, finger: { current: boolean }): TipProps {
  return {
    ...tip,
    onPointerEnter: (e) => {
      tip.onPointerEnter(e);
      if (e.pointerType === "mouse") over(id);
    },
    onPointerLeave: (e) => {
      tip.onPointerLeave(e);
      over(null);
    },
    // A finger held on a stop lights the ways to it for as long as it is held.
    onPointerDown: (e) => {
      tip.onPointerDown(e);
      finger.current = e.pointerType !== "mouse";
      if (finger.current) over(id);
    },
    onPointerCancel: (e) => {
      tip.onPointerCancel(e);
      over(null);
    },
    onFocus: (e) => {
      tip.onFocus(e);
      if (e.currentTarget.matches(":focus-visible")) over(id);
    },
    onBlur: (e) => {
      tip.onBlur(e);
      over(null);
    },
  };
}

function Stop(props: {
  readonly id: string;
  readonly kind: string;
  readonly been: "taken" | "passed" | undefined;
  readonly state: StopState;
  readonly box: { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
  readonly round: boolean;
  /** Where its picture stands about a round press (press.ts `pictureBox`): a press on it is the stop's too. Null where there is nothing to press or the press holds the picture. */
  readonly picture: Rect | null;
  readonly said: StopSaid;
  readonly action: ActionKey | undefined;
  readonly marked: boolean;
  /** Marks a stop on the way planned or takes it off; null while she runs. */
  readonly mark: ((id: string, finger: boolean) => void) | null;
  readonly look: boolean;
  readonly over: (id: string | null) => void;
}) {
  const { id, state, said, over } = props;
  const pressed = props.action !== undefined || (state === "ahead" && props.mark !== null);
  const finger = useRef(false);
  const marks = marking(props.marked, props.action === undefined || props.mark === null ? null : () => props.mark!(id, false));
  const rests = restsOn(useTip({ ...said.tip, ...marks.words }, { focusable: pressed || (props.look && (state === "ahead" || state === "open")), page: said.page ?? null }), id, over, finger);
  const last = useRef<PressAt | null>(null);
  const style = { ...placed(props.box), ...CLEAR, borderRadius: props.round ? "50%" : 12, ...(state === "open" ? { zIndex: 1 } : {}) } as const;
  // A tooltip keeps off her and off every stop she can go to, and hides the least it can of those ahead: they are what
  // its words are weighed against.
  const attrs: Record<string, string> = { ...(state === "open" || state === "here" ? { "data-tip-clear": "" } : state === "ahead" ? { [TIP_SPARE]: "stop" } : {}), "data-stop": id, "data-stop-kind": props.kind, "data-stop-been": props.been ?? (state === "open" ? "next" : "ahead"), "data-stop-state": state, ...(state === "here" ? { "aria-current": "location" } : {}) };
  // Under every stop's own round press, so where two stand close each keeps its own.
  const whole = props.picture === null ? null : <span data-picture="" style={{ position: "absolute", left: n1(props.picture.x), top: n1(props.picture.y), width: n1(props.picture.w), height: n1(props.picture.h), zIndex: -1 }} />;
  if (props.action !== undefined)
    return (
      <ActionButton actionKey={props.action} tip={marks.on(rests)} label={said.label} control={`stop-${id}`} attrs={attrs} style={style}>
        {whole}
      </ActionButton>
    );
  if (state === "ahead" && props.mark !== null) {
    const mark = props.mark;
    // The second of two quick presses is the first over again. Regression (a player's look, 2026-12-23): a double press
    // marked a stop and took the mark off, and seemed to do nothing.
    const once = (e: MouseEvent): void => {
      const now = { x: e.clientX, y: e.clientY, at: e.timeStamp };
      if (last.current !== null && isAgain(last.current, now)) return;
      last.current = now;
      mark(id, finger.current && e.detail > 0);
    };
    return (
      <UiButton onClick={once} label={said.label} control={`plot-${id}`} tip={rests} attrs={{ ...attrs, "aria-pressed": String(props.marked) }} style={style}>
        {whole}
      </UiButton>
    );
  }
  return (
    <div {...attrs} {...rests} role="img" aria-label={said.label} style={style}>
      {whole}
    </div>
  );
}

/**
 * What a stop is, in the sky over whoever waits, once a finger has marked it: a finger rests on nothing, and only a hold
 * opens a stop's words. Regression (a player's look at a phone, 2026-12-23): a tap on a stop ahead ringed it, and nothing
 * said what it was or that holding it would.
 */
function Asked(props: { readonly laid: Laid; readonly title: string; readonly kept: readonly Rect[] }) {
  const { px, ...box } = askedBox(props.laid, props.title.length, useTextPx(), props.kept);
  return (
    <div data-region="stop-asked" aria-hidden="true" style={{ position: "absolute", left: box.x, top: box.y, maxWidth: box.w, boxSizing: "border-box", padding: "3px 8px 4px", borderRadius: 6, border: `2px solid ${INK.plum}`, background: INK.bone, color: INK.plum, fontSize: px, lineHeight: 1.25, pointerEvents: "none" }}>
      <b style={{ display: "block" }}>{props.title}</b>
      Hold it to read more.
    </div>
  );
}

/**
 * The name of a stop that has one of its own (an Unknown she has been told of), on a slip by it: a thing of its own beside
 * the stop's sign. Pointed at, held by a finger or stood on by the keys it says what can be done there (told.tsx), and a
 * press opens its page in the wiki over this one. The slip is of its tunnel's colour, as the last stop's is of the boss's:
 * where stops stand close it says whose the name is. It lies over the signs, so a press on it never travels; what a
 * finger is given round it (`press`) lies under them, so a press on a stop's picture is that stop's.
 * Regression (a player's look at a phone, 2026-12-24): a tap on the top of a fight she could go to opened the page of the
 * Unknown beside it.
 * The owner, 2026-12-24: "if I had the cow who reveals unknown events, to actually be able to look up what those are in the wiki!"
 */
function NameOf(props: { readonly id: string; readonly named: StopNamed; readonly laid: NameLaid; readonly over: (id: string | null) => void }) {
  const { id, named } = props;
  const { page } = named;
  const { slip, press, px, lines } = props.laid;
  const finger = useRef(false);
  const rests = restsOn(useTip(named.tip, { page }), id, props.over, finger);
  return (
    // It makes no layer of its own, or its two parts would lie on the stops as one; so it answers a press in its own way too.
    <UiButton onClick={closes(() => page !== null && openWiki(page))} label={named.label} control={`known-${id}`} tip={rests} attrs={{ "data-known": id, "data-own-touch": "" }} style={{ ...placed(press), ...CLEAR, pointerEvents: "none" }}>
      <span data-round="" style={{ position: "absolute", inset: 0, zIndex: -1, pointerEvents: "auto" }} />
      <span data-over="" style={{ ...placed({ ...slip, x: slip.x - press.x, y: slip.y - press.y }), zIndex: 2, display: "flex", justifyContent: "center", alignItems: "center" }}>
        <span data-slip="" className="display" style={{ pointerEvents: "auto", padding: "0 6px", borderRadius: 4, border: `1.5px solid ${INK.plum}`, background: INK.plumLight, color: INK.bone, fontSize: px, lineHeight: 1.25, textAlign: "center", whiteSpace: "nowrap", textTransform: "none" }}>
          {lines.map((x) => (
            <span key={x} style={{ display: "block" }}>
              {x}
            </span>
          ))}
        </span>
      </span>
    </UiButton>
  );
}

// ---- the board beside her ----------------------------------------------------------------------------------------

/** The station's board beside her engine: what the stop she stands at offers, or what the last step gave her. */
function Board(props: { readonly laid: Laid; readonly her: Place; readonly next: readonly string[]; readonly ahead: readonly string[]; readonly size: { readonly w: number; readonly h: number }; readonly children: ReactNode }) {
  const b = boardBox(props.laid, props.her, props.size, props.next, props.ahead, useTextPx());
  const tail = props.laid.phone ? 7 : 11;
  const y = clamp(props.her.y - 34 * props.laid.u, b.y + 18, b.y + b.h - 18);
  const x = clamp(props.her.x + 20 * props.laid.u, b.x + 18, b.x + b.w - 18);
  const set = b.side === "behind" ? { left: b.x - tail / 2, top: y - tail / 2, rotate: -45 } : b.side === "over" ? { left: x - tail / 2, top: b.y + b.h - tail / 2, rotate: 225 } : { left: x - tail / 2, top: b.y - tail / 2, rotate: 45 };
  const board = useRef<HTMLDivElement>(null);
  useUnfolds(board, { x: set.left - b.x, y: set.top - b.y }, `${b.w} ${b.h}`);
  return (
    <>
      <div ref={board} data-region="stop-board" data-side={b.side} data-near={b.near} style={{ ...placed(b), display: "flex", flexDirection: "column", alignItems: "stretch", justifyContent: "center", gap: props.laid.phone ? 6 : 8, padding: props.laid.phone ? "6px 8px" : "10px 12px", borderRadius: 8, background: INK.bone, color: INK.plum, border: `${props.laid.phone ? 2 : 3}px solid ${INK.plum}`, boxShadow: `0 ${props.laid.phone ? 2 : 4}px 0 ${mix(INK.plum, INK.plumDeep, 0.5)}55` }}>
        {props.children}
      </div>
      {b.near && <span aria-hidden="true" style={{ position: "absolute", left: set.left, top: set.top, width: tail, height: tail, background: INK.bone, borderLeft: `${props.laid.phone ? 2 : 3}px solid ${INK.plum}`, borderTop: `${props.laid.phone ? 2 : 3}px solid ${INK.plum}`, transform: `rotate(${set.rotate}deg)`, pointerEvents: "none" }} />}
    </>
  );
}

// ---- the run to the next stop ------------------------------------------------------------------------------------

/** Where her engine stands at rest: a little short of the stop she is at, in the yard before the first, before whoever waits at the last. */
function restsAt(laid: Laid, here: string | null): Place {
  if (here === laid.end) return laid.meet;
  const p = laid.at[here ?? YARD]!;
  return here === null ? { x: laid.rows[0]! + 104 * laid.u, y: p.y } : { x: p.x + 12 * laid.u, y: p.y };
}

/** The way she runs from where she is to a stop. */
function runWay(laid: Laid, stood: Stood, to: string): readonly Pt[] {
  const { u } = laid;
  const from = stood.here;
  if (from === null) return [[laid.rows[0]! + 92 * u, laid.at[to]!.y], [laid.at[to]!.x, laid.at[to]!.y]];
  if (to === laid.end) return [[laid.at[from]!.x, laid.at[from]!.y], [laid.meet.x - 12 * u, laid.meet.y]];
  return stood.ways.find((w) => w.a === from && w.b === to)?.pts ?? [[laid.at[from]!.x, laid.at[from]!.y], [laid.at[to]!.x, laid.at[to]!.y]];
}

/** How far along the way she is `ms` after the press, 0 to 1: she gathers speed and brakes. */
const gone = (ms: number): number => {
  const t = clamp((ms - RUN.go) / (RUN.end - RUN.go), 0, 1);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

/** Her engine on its way and its smoke. She backs a hair before she starts and rocks as she stops. */
function Running(props: { readonly laid: Laid; readonly stood: Stood; readonly to: string; readonly ms: number; readonly late: number | null }) {
  const { laid, stood, to, ms, late } = props;
  const { u } = laid;
  const on = useMemo(() => alongWay(runWay(laid, stood, to)), [laid, stood, to]);
  const at = runsAt(ms, late);
  const p = on(gone(at));
  const rock = ms < RUN.go ? -3 * u * Math.sin((ms / RUN.go) * Math.PI) : at > RUN.end ? 3 * u * Math.sin(((at - RUN.end) / (RUN.all - RUN.end)) * Math.PI) : 0;
  const back = rock - 12 * u;
  // She heads left: her lean is how far the way turns from that.
  const lean = clamp((Math.atan2(-Math.sin(p.turn), -Math.cos(p.turn)) * 180) / Math.PI, -38, 38);
  const puffs: ReactNode[] = [];
  for (let m: number = RUN.go; m < ms; m += 85) {
    const a = (ms - m) / 520;
    if (a >= 1) continue;
    const q = on(gone(runsAt(m, late)));
    puffs.push(<circle key={m} cx={n1(q.x - 14 * u + a * 16 * u)} cy={n1(q.y - 66 * u - a * 20 * u)} r={n1((7 + 15 * a) * u)} fill={INK.white} opacity={n1((1 - a) * 9) / 10} />);
  }
  return (
    <>
      <g data-engine="" transform={`translate(${n1(p.x + back * Math.cos(p.turn))} ${n1(p.y + back * Math.sin(p.turn))}) rotate(${n1(lean)})`}>
        <Engine u={u * 1.05} />
      </g>
      {puffs}
    </>
  );
}

/** The road behind her darkens as she runs. */
function RoadBehind(props: { readonly laid: Laid; readonly stood: Stood; readonly to: string; readonly ms: number; readonly land: ReturnType<typeof landInks> }) {
  const { laid, stood, to, land } = props;
  const on = useMemo(() => alongWay(runWay(laid, stood, to)), [laid, stood, to]);
  const t = gone(props.ms);
  if (t < 0.01) return null;
  const pts = Array.from({ length: 25 }, (_, i): Pt => {
    const p = on(t * (i / 24));
    return [p.x, p.y];
  });
  return (
    <g>
      {(["bed", "ties", "rails"] as const).map((l) => (
        <Track key={l} pts={pts} state="taken" u={laid.u} land={land} layer={l} />
      ))}
    </g>
  );
}

/**
 * How long the step that takes her on has played, in ms at Normal, while it does (a skip hurries it), and from when on she
 * goes slowly (`runsAt`), for the page she runs to waits for its picture; null where it does not. The step's own clock
 * stands as it waits, and hers goes on. With nothing moving she is there at once.
 */
function useRun(on: boolean, isLate: (() => boolean) | undefined): { readonly ms: number; readonly late: number | null } {
  const store = useStore();
  const [run, set] = useState<{ readonly ms: number; readonly late: number | null }>({ ms: 0, late: null });
  const asks = useRef(isLate);
  asks.current = isLate;
  useEffect(() => {
    if (!on) return set({ ms: 0, late: null });
    let ms = 0;
    let late: number | null = null;
    let was = performance.now();
    let frame = requestAnimationFrame(function tick() {
      const now = performance.now();
      const p = store.replayer.progress();
      ms = p !== null ? Math.max(ms, ranMs(p)) : ms === 0 ? RUN.all : ms + now - was;
      was = now;
      if (late === null && ms >= SLOWS && ms < RUN.end && asks.current?.() === true) late = ms;
      set({ ms, late });
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [on, store]);
  return run;
}

// ---- the arrow keys ----------------------------------------------------------------------------------------------

const TURNS: Readonly<Record<string, Turn>> = { ArrowLeft: "on", ArrowRight: "back", ArrowUp: "up", ArrowDown: "down" };

/** The arrow keys go from stop to stop as the chart runs (layout.ts `keyTo`), from the ground it lies on or a stop; Enter presses the one they stand on. `over`: the layer the chart is, or null where it is the page. */
function useArrows(box: { readonly current: HTMLDivElement | null }, map: MapFacts, laid: Laid, stood: Stood, on: boolean, over: string | null): void {
  const store = useStore();
  useEffect(() => {
    if (!on) return;
    const press = (e: KeyboardEvent): void => {
      const turn = TURNS[e.key];
      const root = box.current;
      if (turn === undefined || root === null || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || pageTakenBy(store) !== over) return;
      const held = document.activeElement;
      if (held instanceof HTMLElement && !held.contains(root) && !root.contains(held)) return;
      const to = keyTo(map, laid, stood, held instanceof HTMLElement ? (held.dataset["stop"] ?? null) : null, turn);
      if (to === null) return;
      e.preventDefault();
      root.querySelector<HTMLElement>(`[data-stop="${to}"]`)?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [store, box, map, laid, stood, on, over]);
}

// ---- what the page keeps ------------------------------------------------------------------------------------------

/** The charts laid out last, each by what it was laid from: an act's own on its page and over the others, in one window and the one before. */
const lately = new Map<string, Laid>();
const LATELY = 4;
function laidFor(id: string, lay: () => Laid): Laid {
  const laid = lately.get(id) ?? lay();
  lately.delete(id);
  lately.set(id, laid);
  if (lately.size > LATELY) lately.delete(lately.keys().next().value!);
  return laid;
}

const kept = new Map<string, readonly string[]>();
const watching = new Set<() => void>();
const NO_MARKS: readonly string[] = [];

/**
 * The stops marked on the way planned, in the order they were pressed, by the chart they are on (`chartKey`), for the
 * page's life. They are the player's own and change nothing of the run.
 */
const planned = {
  of: (key: string): readonly string[] => kept.get(key) ?? NO_MARKS,
  set: (key: string, marks: readonly string[]): void => {
    kept.set(key, marks);
    for (const fn of watching) fn();
  },
  watch: (fn: () => void): (() => void) => {
    watching.add(fn);
    return () => void watching.delete(fn);
  },
};

/**
 * The ways the act was laid with. An event may send her past a row (mechanics/road/chart.ts `jumpRow`), and then the way
 * she was to take is gone from the map: the chart stays as it was laid, and the new way is drawn over it.
 */
let lastLaid: { readonly stops: string; readonly ways: Ways } | null = null;
function steadyWays(map: MapFacts, act: number): Ways {
  const stops = chartKey(map, act, []);
  const own = ownWays(map);
  if (lastLaid !== null && lastLaid.stops === stops && own.length < lastLaid.ways.length) {
    const had = new Set(lastLaid.ways.map((w) => w.join(">")));
    if (own.every((w) => had.has(w.join(">")))) return lastLaid.ways;
  }
  lastLaid = { stops, ways: own };
  return own;
}
