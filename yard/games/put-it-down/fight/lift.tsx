// The lift as it stands on the landing: a tower of iron behind her end and to the right of it, a cabin as high as a door in it, whoever stands in the cabin
// (board.tsx draws them, between the two layers here), its doors, and over them the sign that says how full it is. How it moves is
// ../client/moving.ts.

import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { whole } from "../client/art.tsx";
import { IDLE, cabinAt, doorAt } from "../client/moving.ts";
import { INK } from "../client/skin.tsx";
import { type Fit, TAP } from "../client/phone.ts";
import { type Ev, type Fight, type Lift, lit, risesOf, signOf } from "./beam.ts";
import { TRIPS } from "./foes.ts";
import { CABIN, type Lay, cabinIn } from "./moves.ts";

const FRAME = 12;
/** Only what is over the landing's floor is seen of it: what goes down goes behind that. `under`: and only what is under the bar. */
const shaft = (l: Lay, under = 0) => ((c) => ({ position: "absolute", left: c.x - FRAME, top: 0, width: c.w + 2 * FRAME, height: l.floor, overflow: "hidden", pointerEvents: "none", ...(under === 0 ? {} : { clipPath: `inset(${under}px 0 0 0)` }) }) as const)(cabinIn(l));
const place = (l: Lay, f: Fight) => {
  const { w } = cabinIn(l), away = f.lift?.here === false;
  return { position: "absolute", left: FRAME, top: l.floor - CABIN.h - CABIN.sign, width: w, height: CABIN.h + CABIN.sign, transform: cabinAt(l, away ? 1 : 0) } as const;
};

/** A part of it as it is painted (../art/lift.py). */
const part = (name: string): string => `url("${whole(name) ?? ""}")`;
/** How high the wheel it hangs from stands over its sign. */
const ROOF = 34;

/** The tower it runs in, and the inside of the cabin: behind the people. `still`: the tower alone, as it is painted behind a phone's bar, which would else be hidden by it. */
export function Cabin({ l, f, under = 0, still = false }: { readonly l: Lay; readonly f: Fight; readonly under?: number; readonly still?: boolean }) {
  const { x, w } = cabinIn(l), wide = w + 2 * FRAME;
  return (
    <>
      <div aria-hidden="true" style={shaft(l, under)}>
        <div style={{ position: "absolute", inset: 0, background: `${part("lift.shaft")} left bottom / ${wide}px auto repeat-y` }} />
        <div {...(still ? {} : { "data-cabin": "" })} style={place(l, f)}>
          {/* What it hangs by, and what it hung by. */}
          <svg width={w} height={1} style={{ position: "absolute", left: 0, bottom: CABIN.h + CABIN.sign + ROOF - 14, overflow: "visible" }}>
            <path d={`M${w / 2 - 3} 0V-900M${w / 2 + 4} 0V-900`} stroke={INK.lacquer} strokeWidth={4} />
            <path d={`M${w / 2 - 4} 0V-900M${w / 2 + 3} 0V-900`} stroke={INK.slate} strokeWidth={1.6} />
            <path d={`M${w / 2 + 34} 8q26 -10 22 -34q-5 -22 14 -26M${w / 2 + 70} -52l9 -7M${w / 2 + 70} -52l11 1M${w / 2 + 70} -52l5 -11`} fill="none" stroke={INK.lacquer} strokeWidth={3.4} strokeLinecap="round" />
          </svg>
          <img src={whole("lift.cabin") ?? undefined} alt="" draggable={false} style={{ position: "absolute", left: 0, bottom: 0, width: w, height: CABIN.h }} />
        </div>
      </div>
      {/* Its light falls out over the landing. */}
      {f.lift?.here === true && !still && <div aria-hidden="true" style={{ position: "absolute", left: x - 150, top: l.floor - 30, width: w + 220, height: 120, borderRadius: "50%", background: `radial-gradient(closest-side, ${INK.lamp}, transparent)`, opacity: 0.5, mixBlendMode: "soft-light", pointerEvents: "none" }} />}
    </>
  );
}

const trips = (lift: Lift): string => ((n) => `${n} ${n === 1 ? "trip" : "trips"} left`)(TRIPS.length - lift.gone);
/** What the sign says over its squares: a small cabin for each trip it makes, the ones it has made empty. */
const Trips = ({ lift, size = 20 }: { readonly lift: Lift; readonly size?: number }) => <span style={{ display: "flex", gap: 6 }}>{TRIPS.map((_, i) => <svg key={i} width={size} height={size} viewBox="0 0 20 20" opacity={i < lift.gone ? 0.35 : 1}><path d="M2 2h16v16H2zM10 2v16" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinejoin="round" /></svg>)}</span>;

/** The doors, the frame round them and the sign: before the people. `now`: with the held act done. `end`: when the turn ends. `was`: the moment before. */
export function Doors({ l, f, now, end, was, ev, fit, under = 0 }: { readonly under?: number; readonly l: Lay; readonly f: Fight; readonly now: Fight; readonly end: Fight; readonly was: Fight | null; readonly ev: Ev | null; readonly fit: Fit }) {
  const lift = f.lift!, { x, w } = cabinIn(l);
  // As it goes down the sign is still the one that was full.
  const goes = ev?.t === "lift" && ev.does === "goes" && was?.lift != null;
  const shows = goes ? was : now.lift!.gone > lift.gone ? f : now, full = goes || now.lift!.gone > lift.gone;
  const n = signOf(shows), on = full ? n : lit(shows), then = !full && lift.here && end.lift!.gone > lift.gone;
  /** As the fight begins its squares light up one after the other, three times over: a stranger went by the numbers over the heads for a whole turn before he saw what wins here (12-24). */
  const opens = f.turn === 1 && lift.gone === 0;
  const squares = Math.min(24, Math.floor((w - 22) / n) - 4);
  const more = TRIPS.length - shows.lift!.gone;
  const tip = useTip({ title: "The lift", line: `Everything on the floor at her end stands in it, and each weight lights a square. When all ${n} are lit it goes down with them, and they are home. Nothing else wins here. ${more === 1 ? "Once more, and it stays down" : `${more} trips, and it stays down: the next one takes ${TRIPS[shows.lift!.gone + 1]!.takes}`}. Every ${risesOf(f)} turns one more of them gets out of it, and at once when somebody goes home by himself.` }, { page: "e:lift" });
  const away = useTip({ title: "The lift is away", line: `It is back when this turn ends, with others in it. ${more === 1 ? "Once more, and it stays down" : `${more} trips, and it stays down`}.` }, { page: "e:lift" });
  return (
    <>
      {opens && <style>{`@keyframes pid-square { 0%, 45%, 100% { box-shadow: none; } 12%, 30% { background: ${INK.lamp}; border-color: ${INK.ivory}; box-shadow: 0 0 14px 3px ${INK.lamp}; transform: scale(1.22); } }
.${IDLE.on} .pid-square { animation: pid-square 1.3s ease-out 3 backwards; }`}</style>}
      <div style={{ ...shaft(l, under), zIndex: 3 }}>
        <div data-cabin="" style={place(l, f)}>
          <div style={{ position: "absolute", left: 0, bottom: 0, width: w, height: CABIN.h, overflow: "hidden" }}>
            {([0, 1] as const).map((side) => (
              <div key={side} data-door={side} style={{ position: "absolute", top: 0, bottom: 0, left: side === 0 ? 0 : w / 2, width: w / 2, transform: doorAt(side, lift.here ? 0 : 1) }}><div style={{ height: "100%", background: `${part("lift.gate")} center / 100% 100%`, transform: side === 1 ? "scaleX(-1)" : undefined }} /></div>
            ))}
          </div>
          <div aria-hidden="true" style={{ position: "absolute", left: 0, bottom: 0, width: w, height: CABIN.h + CABIN.sign + ROOF, background: `${part("lift.front")} center / 100% 100%` }} />
          <div {...tip} data-lift={`${on}/${n}`} data-tip-clear="" role="img" aria-label={`The lift: ${on} of ${n} squares lit, ${trips(shows.lift!)}`} style={{ position: "absolute", left: 0, top: 0, width: w, height: CABIN.sign, boxSizing: "border-box", color: full || then ? INK.lacquer : INK.ivory, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 7, pointerEvents: "auto" }}>
            <span className="display" style={{ display: "flex", alignItems: "center", gap: 8, height: 26, padding: "0 10px", borderRadius: 5, background: full || then ? INK.lamp : "transparent" }}>{full || then ? <><Glyph name="down" size={24} /><Trips lift={{ ...shows.lift!, gone: shows.lift!.gone + (then ? 1 : 0) }} /></> : <Trips lift={shows.lift!} />}</span>
            <span style={{ display: "flex", gap: 4 }}>{Array.from({ length: n }, (_, i) => <span key={i} data-square={i < on ? "lit" : ""} className={opens ? "pid-square" : undefined} style={{ ...(opens ? { animationDelay: `${500 + i * 90}ms` } : {}), width: squares, height: squares, boxSizing: "border-box", borderRadius: 4, background: i < on ? INK.lamp : INK.seam, border: `2px solid ${i < on ? INK.ivory : INK.dust}`, boxShadow: i < on ? `0 0 9px ${INK.lamp}` : undefined }} />)}</span>
            {/* On a phone it is lower than a finger: room over and under it. */}
            {fit.k < 1 && <span aria-hidden="true" style={{ position: "absolute", inset: `${-Math.max(0, (TAP / fit.k - CABIN.sign) / 2)}px 0` }} />}
          </div>
        </div>
      </div>
      {!lift.here && !goes && ev === null && (
        <div {...away} data-lift="away" role="img" aria-label={`The lift is away: back at the turn's end, ${trips(lift)}`} className="display" style={{ pointerEvents: "auto", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, position: "absolute", left: x, width: w, top: l.floor - CABIN.h - CABIN.sign, boxSizing: "border-box", padding: "8px 4px", borderRadius: 3, background: INK.ivory, color: INK.lacquer, textAlign: "center", fontSize: 18, lineHeight: 1.25, zIndex: 3, transform: `rotate(-2deg)${fit.q === 1 ? "" : ` scale(${fit.q})`}`, boxShadow: `0 4px 10px ${INK.lacquer}` }}>
          <Trips lift={lift} />
          <Glyph name="next" size={24} /><span style={{ fontSize: 24, lineHeight: 1 }}>1</span>
        </div>
      )}
    </>
  );
}
