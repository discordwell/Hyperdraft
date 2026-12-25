// The strip of painted country ends at the treeline. From there on the only streets are the ones in the run.
import type { Board, Street } from "./board.ts";
import type { Size } from "./ink.tsx";
import { Sheet, ridge, rnd } from "./ink.tsx";
import { HORIZON, TOWN } from "./town.ts";

const n1 = (n: number): number => Math.round(n * 10) / 10;

export function Ground({ board, bar, size }: { readonly board: Board; readonly bar: number; readonly size: Size }) {
  const { area, horizon, u } = board, { w, h } = size;
  const edge = ridge(w, (x) => horizon + (rnd(area, x) - 0.5) * 6 * u, 42 * u);
  const drift = (i: number): string => {
    const x = rnd("field", i) * w, y = horizon + rnd("field", i + 810) * (h - horizon), l = (18 + 84 * rnd(area, i)) * u;
    return `M${n1(x)} ${n1(y)}q${n1(l * 0.36)} ${n1(-l * 0.1)} ${n1(l)} 0q${n1(-l * 0.42)} ${n1(l * 0.06)} ${n1(-l)} 0`;
  };
  return <>
    <img src={HORIZON[area]} alt="" draggable={false} style={{ position: "absolute", top: bar, width: w, height: (horizon - bar) / (area === "city" ? 0.14 : 0.13), pointerEvents: "none", filter: "brightness(.78)" }} />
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
  village: { cabin: .31, thatch: .34, turf: .68, timber: .72, round: .8, storehouse: .25, shepherd: .28, leaning: .585, tower: .67, inn: .77, logs: .74, smithy: .73, schoolhouse: .37, rock: .79, barn: .74, bakery: .79, bridgehouse: .48, jutting: .69, loftmill: .76 },
  suburb: { ranch: .25, bungalow: .72, office: .55, last: .53, mobile: .79, prefab: .37, garage: .75, porch: .47, gables: .61, veranda: .37, aerials: .31, turret: .19, butterfly: .38, porthole: .345, twobox: .45, chimney: .5, balcony: .7, outstairs: .59, windows: .7 },
  city: { corner: .86, diner: .81, flowers: .69, repair: .39, boat: .36, sawtooth: .18, shed: .42, barrel: .22, loft: .52, narrow: .65, warehouse: .56, rounded: .76, bookshop: .32, noodles: .31, container: .4, barber: .27, firestation: .3, bay: .25, cinema: .8, printing: .82 },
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
  village: { rim: "#304574", edge: "#3e5681", lane: "#39547d" },
  suburb: { rim: "#121f52", edge: "#91a9f3", lane: "#2c407f" },
  city: { rim: "#12244b", edge: "#9bb4e1", lane: "#273f6b" },
};

const key = (p: Street): string => `${p.a}>${p.b}`;

/** All kerbs first, then all the roadbeds, so there is never a line across the mouth of another street. */
function Roads({ board, roads, paint, overlay }: { readonly board: Board; readonly roads: readonly Street[]; readonly paint: Paint; readonly overlay?: boolean }) {
  if (roads.length === 0) return null;
  const { area, u } = board, { rim, edge, lane } = INK[area], now = paint === "now", walked = paint === "walked";
  const surface = now ? "#fffdf2" : walked ? "var(--shade-lit)" : paint === "beyond" ? "var(--track-bed)" : lane;
  const pathOf = (p: Street) => paint === "ahead" ? p.bank ?? p.d : p.d;
  const d = roads.map(pathOf).join(""), width = now ? 26 : area === "village" ? 20 : 23;
  const line = (ink: string, wide: number) => <path d={d} stroke={ink} strokeWidth={wide * u} />;
  return <g strokeLinecap="round" strokeLinejoin="round" fill="none">
    {area === "village" && paint === "ahead" && <>
      {/* (the owner, 2026-12-25: "A trodden lane has no road paint.") Windrows of snow caught along the banks. */}
      <path d={d} transform={`translate(${-1.3 * u} ${-1.8 * u})`} stroke="#a2bce7" strokeWidth={22 * u} />
    </>}
    {area === "city" && paint === "ahead" && <>
      {line("#486699", 28)}
      {line("#87a3ce", 26)}
    </>}
    {roads.map((p) => <path key={key(p)} data-path={overlay ? undefined : key(p)} d={pathOf(p)} stroke={now ? "var(--k)" : rim} strokeWidth={width * u} />)}
    {line(now ? "var(--sheet)" : edge, width - 3.6)}
    {line(surface, width - (now ? 5 : 7))}
    {area === "village" && paint === "ahead" && line("url(#i-trampled)", 18)}
    {walked && <>{line("var(--night-deep)", 9)}{line(surface, 5)}</>}
    {now && <path d={d} stroke="var(--night-deep)" strokeWidth={3 * u} strokeDasharray={`${10 * u} ${9 * u}`} />}
    {paint === "ahead" && area === "suburb" && <path d={d} stroke={edge} opacity=".8" strokeWidth={1.8 * u} strokeLinecap="butt" strokeDasharray={`${10 * u} ${13 * u}`} />}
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
      {area === "village" && <defs>
        <pattern id="i-trampled" width="53" height="39" patternUnits="userSpaceOnUse" patternTransform={`scale(${u})`}>
          <path d="M2 3l3 1m14 9h5m9 -8h2m9 18l5 1m-35 4h3m7 8l2 -1m13 -3h3" stroke="#94b2d5" strokeWidth="1.6" opacity=".55" strokeLinecap="round" />
          <path d="M5 21h3m23 2l3 -1m12 -11h2m-35 24h3m-5 -23h2m23 3h3" stroke="#1f385c" strokeWidth="2" opacity=".6" strokeLinecap="round" />
        </pattern>
      </defs>}
      <g opacity=".20"><Roads board={board} roads={paths.filter((p) => p.how === "gone")} paint="ahead" /></g>
      <Roads board={board} roads={paths.filter((p) => p.how === "ahead")} paint="ahead" />
      <Roads board={board} roads={paths.filter((p) => p.how === "walked")} paint="walked" />
      {on !== null && <Roads board={board} roads={paths.filter((p) => p.how === "now")} paint="now" />}
      {[...new Set(paths.flatMap((p) => p.a ? [p.a, p.b] : [p.b]))].map((id) => {
        const at = board.at(id), rise = curb / u, door = (doors.get(at.piece) ?? 0.5) - 0.5;
        const x = n1(door * at.piece.w * at.s * (at.flip ? -1 : 1) / u), r = area === "suburb" ? 8 : 6;
        return <g key={id} transform={`translate(${n1(at.x)} ${n1(at.y)}) scale(${u})`}>
          <path d="M-58 -2Q-42 -9 14 -7L53 -4L61 2Q40 3 39 5Q7 10 -55 4L-39 3Z" fill="var(--shade-0)" opacity=".58" />
          <path d={`M${x} -4V${rise - 10}`} stroke="var(--shade-0)" opacity=".68" strokeWidth={2 * r} />
          {area === "suburb" && at.piece.kind === "low" && at.piece !== TOWN.suburb["garage"] &&
            <image href={TOWN.suburb["letterbox"]!.dark} x={x + (x < 0 ? -20 : 10)} y="-4" width="10" height="18" />}
          {area === "village" && at.piece.kind !== "machine" && rnd("wall" + id) < .62 && <>
            <Wall start={-38 - 12 * rnd(id, 3)} end={x - 10} />
            <Wall start={x + 10} end={at.piece.kind === "tall" ? 20 : 38 + 12 * rnd(id, 4)} />
          </>}
        </g>;
      })}
      {area === "city" && [...new Set(paths.filter((p) => p.how === "ahead").map((p) => p.b))].map((id) => {
        const at = board.at(id);
        return <path key={id} d={`M${n1(at.x - 23 * u)} ${n1(at.y + curb)}h${14 * u}`} stroke="var(--snow-lit)" strokeWidth={13 * u} strokeDasharray={`${2.6 * u} ${2 * u}`} />;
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
