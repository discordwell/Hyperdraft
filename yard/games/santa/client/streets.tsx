// The strip of painted country ends at the treeline. From there on the only streets are the ones in the run.
import type { Board, Street } from "./board.ts";
import type { Size } from "./ink.tsx";
import { Sheet, ridge, rnd } from "./ink.tsx";
import { GROUND, TOWN } from "./town.ts";

const n1 = (n: number): number => Math.round(n * 10) / 10;

export function Ground({ board, bar, size }: { readonly board: Board; readonly bar: number; readonly size: Size }) {
  const { area, horizon, u } = board, { w, h } = size;
  const edge = ridge(w, (x) => horizon + (rnd(area, x) - 0.5) * 6 * u, 42 * u);
  const drift = (i: number): string => {
    const x = rnd("field", i) * w, y = horizon + rnd("field", i + 810) * (h - horizon), l = (18 + 84 * rnd(area, i)) * u;
    return `M${n1(x)} ${n1(y)}q${n1(l * 0.36)} ${n1(-l * 0.1)} ${n1(l)} 0q${n1(-l * 0.42)} ${n1(l * 0.06)} ${n1(-l)} 0`;
  };
  return <>
    <img src={GROUND[area]} alt="" draggable={false} style={{ position: "absolute", top: bar, width: w, height: (horizon - bar) / (area === "city" ? 0.14 : 0.13), pointerEvents: "none", filter: "brightness(.78)" }} />
    <Sheet size={size}>
      <defs><linearGradient id="i-field" x2="0" y2="1"><stop stopColor="var(--snow-0)" /><stop offset=".45" stopColor="var(--snow-2)" /><stop offset="1" stopColor="var(--snow-3)" /></linearGradient></defs>
      <path d={`${edge}V${h + 2}H${-50 * u}Z`} stroke="var(--night-deep)" strokeWidth={3 * u} fill="url(#i-field)" />
      <path fill="var(--shade-0)" opacity=".46" d={Array.from({ length: 38 }, (_, i) => {
        const x = rnd("wind", i) * w, y = horizon + rnd("field", i + 820) * (h - horizon);
        return `M${n1(x)} ${n1(y)}q${n1(-54 * u)} ${n1(-17 * u)} ${n1(-147 * u)} ${n1(-3 * u)}q${n1(90 * u)} ${n1(-6 * u)} ${n1(147 * u)} ${n1(3 * u)}`;
      }).join("")} />
      <path fill="var(--shade-1)" opacity=".45" d={Array.from({ length: 165 }, (_, i) => drift(i)).join("")} />
      <path fill="var(--snow-lit)" opacity=".22" d={Array.from({ length: 85 }, (_, i) => drift(i + 200)).join("")} />
      <path stroke="var(--shade-0)" opacity=".55" strokeWidth={1.4 * u} d={Array.from({ length: 230 }, (_, i) => `M${n1(rnd("fleck", i) * w)} ${n1(horizon + rnd("fleck", i + 540) * (h - horizon))}l${n1(u * (1 + rnd("fleck", i + 300) * 6))} ${n1(u)}`).join("")} />
    </Sheet>
  </>;
}

export type Road = Street & { readonly how: "walked" | "now" | "ahead" | "gone" };
type Paint = "now" | "ahead" | "walked" | "beyond";

// Position of each painted door (or gate) across the unturned picture. The clocks, skylights and last houses open in the middle.
const doors = new Map(Object.entries({
  village: { cabin: .31, thatch: .34, turf: .68, timber: .72, round: .76, storehouse: .25, shepherd: .28, leaning: .62, tower: .67, inn: .77, logs: .74, smithy: .73, schoolhouse: .37, rock: .79, barn: .74, bakery: .79, bridgehouse: .48, jutting: .69, loftmill: .76 },
  suburb: { ranch: .25, bungalow: .72, mobile: .81, prefab: .37, garage: .75, porch: .47, gables: .61, veranda: .37, aerials: .29, turret: .19, butterfly: .38, porthole: .32, twobox: .44, chimney: .67, balcony: .7, outstairs: .78, windows: .7 },
  city: { corner: .86, diner: .83, flowers: .69, repair: .39, boat: .36, sawtooth: .18, shed: .42, barrel: .25, loft: .52, narrow: .65, warehouse: .57, rounded: .76, bookshop: .29, noodles: .35, container: .4, barber: .27, firestation: .3, bay: .25, cinema: .8, printing: .84 },
}).flatMap(([area, at]) => Object.entries(at).map(([name, fraction]) => [TOWN[area as Board["area"]][name]!, fraction] as const)));

/** The low garden walls run up to the path, with a lip of snow facing the lane. */
function Wall({ start, end }: { readonly start: number; readonly end: number }) {
  const w = end - start;
  if (w < 18) return null;
  return <g transform={`translate(${start} 2)`} stroke="var(--k)" strokeWidth="1.4" strokeLinejoin="round">
    <path d={`M0 2H${w}V10H0Z`} fill="#626782" />
    <path d={`M0 6H${w}` + Array.from({ length: Math.floor((w - 2) / 7) }, (_, i) => `M${6 + i * 7} 6v${i % 2 ? 4 : -4}`).join("")} />
    <path d={`M-1 4Q-2 -1 4 0Q${w * .35} -3 ${w * .6} 0Q${w + 2} -2 ${w + 1} 4L${w - 2} 5Q${w * .65} 3 ${w * .4} 5L6 4L3 6Z`} fill="#bdd2f9" />
  </g>;
}

const INK = {
  village: { rim: "#162c50", edge: "#94afde", lane: "#354b75" },
  suburb: { rim: "#121f52", edge: "#91a9f3", lane: "#2c407f" },
  city: { rim: "#12244b", edge: "#9bb4e1", lane: "#273f6b" },
};

const key = (p: Street): string => `${p.a}>${p.b}`;

/** All kerbs first, then all the roadbeds, so there is never a line across the mouth of another street. */
function Roads({ board, roads, paint, overlay }: { readonly board: Board; readonly roads: readonly Street[]; readonly paint: Paint; readonly overlay?: boolean }) {
  if (roads.length === 0) return null;
  const { area, u } = board, { rim, edge, lane } = INK[area], now = paint === "now", walked = paint === "walked";
  const surface = now ? "#fffdf2" : walked ? "var(--shade-lit)" : paint === "beyond" ? "var(--track-bed)" : lane;
  const d = roads.map((p) => p.d).join(""), width = now ? 26 : area === "village" ? 20 : 23;
  const line = (ink: string, wide: number) => <path d={d} stroke={ink} strokeWidth={wide * u} />;
  return <g strokeLinecap="round" strokeLinejoin="round" fill="none">
    {area === "village" && paint === "ahead" && <>
      {line("#4b6898", 26)}
      <path d={d} stroke="#a4bfee" strokeWidth={26 * u} strokeDasharray={[1, 21, 4, 25, 11, 32, 8, 22].map((n) => n * u).join(" ")} />
      {line("#c3d7f8", 23)}
    </>}
    {area === "city" && paint === "ahead" && <>
      {line("#506ba1", 30)}
      {line("#7898d1", 28)}
      <path d={d} stroke="#5773aa" strokeWidth={28 * u} strokeLinecap="butt" strokeDasharray={`${1.4 * u} ${12 * u}`} />
    </>}
    {roads.map((p) => <path key={key(p)} data-path={overlay ? undefined : key(p)} d={p.d} stroke={now ? "var(--k)" : rim} strokeWidth={width * u} />)}
    {line(now ? "var(--sheet)" : edge, width - 3.6)}
    {line(surface, width - (now ? 5 : 7))}
    {walked && <>{line("var(--night-deep)", 9)}{line(surface, 5)}</>}
    {now && <path d={d} stroke="var(--night-deep)" strokeWidth={3 * u} strokeDasharray={`${10 * u} ${9 * u}`} />}
    {paint === "ahead" && (area === "village"
        ? <path d={d} stroke="#7692c2" strokeWidth={3 * u} strokeDasharray={[2, 7, 1, 9, 2, 9, 1, 23].map((n) => n * u).join(" ")} />
        : <path d={d} stroke={edge} opacity=".8" strokeWidth={1.8 * u} strokeLinecap="butt" strokeDasharray={`${10 * u} ${13 * u}`} />)}
    {!walked && roads.map((p) => p.arrow && <g key={p.a + p.b} transform={`${p.arrow} scale(${u})`}>
      <path d="M-8 0H8" stroke={surface} strokeWidth="8" />
      <path d="M-4 -5L4 0L-4 5" stroke={paint === "ahead" ? "#e5eeff" : "var(--track)"} strokeWidth="3.2" />
    </g>)}
  </g>;
}

type StreetsProps = {
  readonly board: Board; readonly size: Size; readonly paths: readonly Road[];
  readonly on: ReadonlySet<string> | null; readonly there: ReadonlySet<string> | null;
  readonly plan: { readonly sure: ReadonlySet<string>; readonly may: ReadonlySet<string> };
};

export function Streets({ board, size, paths, on, there, plan }: StreetsProps) {
  const { area, u, curb } = board, now: Road[] = [], ahead: Road[] = [];
  const has = (set: ReadonlySet<string>, p: Road) => set.has(key(p)) || (p.how === "now" && set.has(`>${p.b}`));
  for (const p of paths) {
    if (p.how === "gone" || p.how === "walked") continue;
    if (on === null) (p.how === "now" ? now : ahead).push(p);
    else if (on.has(p.b) && (on.has(p.a) || p.how === "now" && there!.has(p.b))) (there!.has(p.b) ? now : ahead).push(p);
  }
  return <>
    <Sheet size={size}>
      <g opacity=".20"><Roads board={board} roads={paths.filter((p) => p.how === "gone")} paint="ahead" /></g>
      <Roads board={board} roads={paths.filter((p) => p.how === "ahead")} paint="ahead" />
      <Roads board={board} roads={paths.filter((p) => p.how === "walked")} paint="walked" />
      {on !== null && <Roads board={board} roads={paths.filter((p) => p.how === "now")} paint="now" />}
      {[...new Set(paths.flatMap((p) => p.a ? [p.a, p.b] : [p.b]))].map((id) => {
        const at = board.at(id), rise = curb / u, door = (doors.get(at.piece) ?? 0.5) - 0.5;
        const x = n1(door * at.piece.w * at.s * (at.flip ? -1 : 1) / u), turn = n1(x * 0.55), r = area === "suburb" ? 15 : 10;
        return <g key={id} transform={`translate(${n1(at.x)} ${n1(at.y)}) scale(${u})`}>
          <path d="M-58 -2Q-42 -9 14 -7L53 -4L61 2Q40 3 39 5Q7 10 -55 4L-39 3Z" fill="var(--shade-0)" opacity=".58" />
          <path d={`M${x - r + 3} -3h${2 * r - 6}L${turn + r} ${rise - 9}h${-2 * r}Z`} fill={area === "suburb" ? "#576caf" : "var(--shade-lit)"} stroke="var(--shade-0)" strokeWidth="1.6" />
          {area === "village" && at.piece.kind !== "machine" && rnd("wall" + id) < .78 && <>
            <Wall start={-47} end={Math.min(x, turn) - 14} />
            <Wall start={Math.max(x, turn) + 14} end={at.piece.kind === "tall" ? 20 : 47} />
          </>}
          {area === "suburb" && <path d={`M${x * .82 - 13} 5h26M${x * .68 - 14} 11h28`} stroke="var(--track)" strokeWidth="1.5" />}
        </g>;
      })}
      {area === "city" && [...new Set(paths.filter((p) => p.how === "ahead").map((p) => p.b))].map((id) => {
        const at = board.at(id);
        return <path key={id} d={`M${n1(at.x - 44 * u)} ${n1(at.y + curb)}h${18 * u}`} stroke="var(--snow-lit)" strokeWidth={13 * u} strokeDasharray={`${2.6 * u} ${2 * u}`} />;
      })}
    </Sheet>
    {on !== null && <div aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: 60, background: "var(--night-deep)", opacity: 0.66, pointerEvents: "none", animation: "i-veil 120ms linear" }} />}
    <Sheet size={size} style={{ zIndex: 61 }}>
      {on !== null && <Roads board={board} roads={ahead} paint="beyond" overlay />}
      <Roads board={board} roads={now} paint="now" overlay={on !== null} />
      {paths.map((p) => {
        const sure = has(plan.sure, p), may = has(plan.may, p);
        if (!sure && !may) return null;
        return <path key={key(p)} d={p.d} data-plan={sure ? "sure" : "may"} fill="none" stroke="#db342f" strokeWidth={(sure ? 7 : 5.5) * u} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={sure ? undefined : `${u} ${10 * u}`} />;
      })}
    </Sheet>
  </>;
}
