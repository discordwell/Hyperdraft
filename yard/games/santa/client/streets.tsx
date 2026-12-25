// The strip of painted country ends at the treeline. From there on the only streets are the ones in the run.
import type { Board, Street } from "./board.ts";
import type { Size } from "./ink.tsx";
import { Sheet, ridge, rnd } from "./ink.tsx";
import { GROUND } from "./town.ts";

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
      <path fill="var(--shade-1)" opacity=".45" d={Array.from({ length: 165 }, (_, i) => drift(i)).join("")} />
      <path fill="var(--snow-lit)" opacity=".22" d={Array.from({ length: 85 }, (_, i) => drift(i + 200)).join("")} />
      <path stroke="var(--shade-0)" opacity=".55" strokeWidth={1.4 * u} d={Array.from({ length: 230 }, (_, i) => `M${n1(rnd("fleck", i) * w)} ${n1(horizon + rnd("fleck", i + 540) * (h - horizon))}l${n1(u * (1 + rnd("fleck", i + 300) * 6))} ${n1(u)}`).join("")} />
    </Sheet>
  </>;
}

export type Road = Street & { readonly how: "walked" | "now" | "ahead" | "gone" };
type Paint = "now" | "ahead" | "walked" | "beyond";

const INK = {
  village: { rim: "#233969", edge: "#acc6f7", lane: "#486dab" },
  suburb: { rim: "#14235d", edge: "#b2c2fa", lane: "#324789" },
  city: { rim: "#12244b", edge: "#9bb4e1", lane: "#273f6b" },
};

/** All kerbs first, then all the roadbeds, so there is never a line across the mouth of another street. */
function Roads({ board, roads, paint }: { readonly board: Board; readonly roads: readonly Street[]; readonly paint: Paint }) {
  if (roads.length === 0) return null;
  const { area, u } = board, { rim, edge, lane } = INK[area], now = paint === "now", walked = paint === "walked";
  const surface = now ? "#fffdf2" : walked ? "var(--shade-lit)" : paint === "beyond" ? "var(--track-bed)" : lane;
  const d = roads.map((p) => p.d).join(""), width = now ? 26 : area === "city" ? 23 : 21;
  const line = (ink: string, wide: number) => <path d={d} stroke={ink} strokeWidth={wide * u} />;
  return <g strokeLinecap="round" strokeLinejoin="round" fill="none">
    {line(now ? "var(--k)" : rim, width)}
    {line(now ? "var(--sheet)" : edge, width - 3)}
    {line(surface, width - (now ? 5 : 8))}
    {walked && <>{line("var(--night-deep)", 9)}{line(surface, 5)}</>}
    {now && <path d={d} stroke="var(--night-deep)" strokeWidth={3 * u} strokeDasharray={`${10 * u} ${9 * u}`} />}
    {paint === "ahead" && (area === "village"
      ? <path d={d} stroke="#92b3e8" strokeWidth={2.2 * u} strokeDasharray={`${3 * u} ${6 * u} ${1 * u} ${18 * u}`} />
      : <path d={d} stroke={edge} opacity=".85" strokeWidth={1.8 * u} strokeLinecap="butt" strokeDasharray={`${10 * u} ${12 * u}`} />)}
  </g>;
}

type StreetsProps = {
  readonly board: Board; readonly size: Size; readonly paths: readonly Road[];
  readonly on: ReadonlySet<string> | null; readonly there: ReadonlySet<string> | null;
  readonly plan: { readonly sure: ReadonlySet<string>; readonly may: ReadonlySet<string> };
};

export function Streets({ board, size, paths, on, there, plan }: StreetsProps) {
  const { area, u, curb } = board, now: Road[] = [], ahead: Road[] = [];
  const key = (p: Road) => `${p.a}>${p.b}`, has = (set: ReadonlySet<string>, p: Road) => set.has(key(p)) || (p.how === "now" && set.has(`>${p.b}`));
  for (const p of paths) {
    if (p.how === "gone" || p.how === "walked") continue;
    if (on === null) (p.how === "now" ? now : ahead).push(p);
    else if (on.has(p.b) && (on.has(p.a) || p.how === "now" && there!.has(p.b))) (there!.has(p.b) ? now : ahead).push(p);
  }
  return <>
    <Sheet size={size}>
      <g opacity=".23"><Roads board={board} roads={paths.filter((p) => p.how === "gone")} paint="ahead" /></g>
      <Roads board={board} roads={paths.filter((p) => p.how === "ahead")} paint="ahead" />
      <Roads board={board} roads={paths.filter((p) => p.how === "walked")} paint="walked" />
      {on !== null && <Roads board={board} roads={paths.filter((p) => p.how === "now")} paint="now" />}
      {[...new Set(paths.map((p) => p.b))].map((id) => {
        const at = board.at(id), rise = curb / u;
        return <g key={id} transform={`translate(${n1(at.x)} ${n1(at.y)}) scale(${u})`}>
          <path d={`M-8 -3H8L14 ${rise - 8}H-14Z`} fill={area === "suburb" ? "#576caf" : "var(--shade-lit)"} stroke="var(--shade-0)" strokeWidth="1.6" />
          {area === "suburb" && <path d="M-10 5H10M-12 11H12" stroke="var(--track)" strokeWidth="1.5" />}
        </g>;
      })}
      {area === "city" && paths.map((p) => {
        const at = board.at(p.b);
        return p.how === "ahead" && <path key={key(p)} d={`M${n1(at.x - 44 * u)} ${n1(at.y + curb)}h${18 * u}`} stroke="var(--snow-lit)" strokeWidth={13 * u} strokeDasharray={`${2.6 * u} ${2 * u}`} />;
      })}
    </Sheet>
    {on !== null && <div aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: 60, background: "var(--night-deep)", opacity: 0.66, pointerEvents: "none", animation: "i-veil 120ms linear" }} />}
    <Sheet size={size} style={{ zIndex: 61 }}>
      {on !== null && <Roads board={board} roads={ahead} paint="beyond" />}
      <Roads board={board} roads={now} paint="now" />
      {paths.map((p) => {
        const sure = has(plan.sure, p), may = has(plan.may, p);
        return <path key={key(p)} data-path={key(p)} d={p.d} data-plan={sure ? "sure" : may ? "may" : undefined} fill="none" stroke={sure || may ? "#db342f" : "none"} strokeWidth={(sure ? 7 : 5.5) * u} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={sure ? undefined : `${u} ${10 * u}`} />;
      })}
    </Sheet>
  </>;
}
