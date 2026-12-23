// The lift as it is drawn: a shaft behind her end and to the right of it, a cabin as high as a door in it, whoever stands in the cabin
// (board.tsx draws them, between the two layers here), its doors, and over them the sign that says how full it is. How it moves is
// ../client/moving.ts.

import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { whole } from "../client/art.tsx";
import { cabinAt, doorAt } from "../client/moving.ts";
import { INK } from "../client/skin.tsx";
import { type Ev, type Fight, type Lift, lit, risesOf, signOf } from "./beam.ts";
import { TRIPS } from "./foes.ts";
import { CABIN, type Lay, cabinIn } from "./moves.ts";

const FRAME = 12;
/** Only what is over the landing's floor is seen of it: what goes down goes behind that. */
const shaft = (l: Lay) => ((c) => ({ position: "absolute", left: c.x - FRAME, top: 0, width: c.w + 2 * FRAME, height: l.floor, overflow: "hidden", pointerEvents: "none" }) as const)(cabinIn(l));
const place = (l: Lay, f: Fight) => {
  const { w } = cabinIn(l), away = f.lift?.here === false;
  return { position: "absolute", left: FRAME, top: l.floor - CABIN.h - CABIN.sign, width: w, height: CABIN.h + CABIN.sign, transform: cabinAt(l, away ? 0 : f.floor[1], away ? 1 : 0) } as const;
};

/** The shaft, and the inside of the cabin: behind the people. */
export function Cabin({ l, f }: { readonly l: Lay; readonly f: Fight }) {
  const { w } = cabinIn(l), url = whole("lift.cabin");
  return (
    <div aria-hidden="true" style={shaft(l)}>
      <div style={{ position: "absolute", inset: 0, background: INK.lacquer, opacity: 0.72 }} />
      {[7, w + 2 * FRAME - 12].map((x) => <div key={x} style={{ position: "absolute", left: x, top: 0, bottom: 0, width: 5, background: INK.slate, opacity: 0.8 }} />)}
      <div data-cabin="" style={place(l, f)}>
        <div style={{ position: "absolute", left: w / 2 - 2, bottom: CABIN.h + CABIN.sign - 14, width: 4, height: 900, background: INK.dust }} />
        {url !== null ? <img src={url} alt="" draggable={false} style={{ position: "absolute", left: 0, bottom: 0, width: w, height: CABIN.h }} /> : (
          <svg width={w} height={CABIN.h} viewBox={`0 0 ${w} ${CABIN.h}`} style={{ position: "absolute", left: 0, bottom: 0 }}>
            <rect width={w} height={CABIN.h} fill={INK.brass} />
            <path d={`M0 0H${w}L${w - 26} 22H26Z`} fill={INK.ivory} />
            <path d={`M26 22H${w - 26}V${CABIN.h - 22}H26Z`} fill={INK.lamp} />
            <path d={`M0 ${CABIN.h}L26 ${CABIN.h - 22}H${w - 26}L${w} ${CABIN.h}Z`} fill={INK.stone} />
            <path d={`M26 ${CABIN.h * 0.56}H${w - 26}`} stroke={INK.rust} strokeWidth={6} />
            {[0.33, 0.66].map((t) => <path key={t} d={`M${26 + (w - 52) * t} 22V${CABIN.h - 22}`} stroke={INK.brass} strokeWidth={2} />)}
          </svg>
        )}
      </div>
    </div>
  );
}

/** What the sign says over its squares. */
const trips = (lift: Lift): string => ((n) => `${n} ${n === 1 ? "TRIP" : "TRIPS"} LEFT`)(TRIPS.length - lift.gone);

/** The doors, the frame round them and the sign: before the people. `now`: with the held act done. `end`: when the turn ends. `was`: the moment before. */
export function Doors({ l, f, now, end, was, ev }: { readonly l: Lay; readonly f: Fight; readonly now: Fight; readonly end: Fight; readonly was: Fight | null; readonly ev: Ev | null }) {
  const lift = f.lift!, { x, w } = cabinIn(l);
  // As it goes down the sign is still the one that was full.
  const goes = ev?.t === "lift" && ev.does === "goes" && was?.lift != null;
  const shows = goes ? was : now.lift!.gone > lift.gone ? f : now, full = goes || now.lift!.gone > lift.gone;
  const n = signOf(shows), on = full ? n : lit(shows), then = !full && lift.here && end.lift!.gone > lift.gone;
  const squares = Math.min(24, Math.floor((w - 22) / n) - 4);
  const more = TRIPS.length - shows.lift!.gone;
  const tip = useTip({ title: "The lift", line: `Everything on the floor at her end stands in it, and each weight lights a square. When all ${n} are lit it goes down with them, and they are home. ${more === 1 ? "Once more, and it stays down" : `${more} trips, and it stays down`}. Every ${risesOf(f)} turns its floor comes up 1 under her end.` }, { page: "e:lift" });
  return (
    <>
      <div style={{ ...shaft(l), zIndex: 3 }}>
        <div data-cabin="" style={place(l, f)}>
          <div style={{ position: "absolute", left: 0, bottom: 0, width: w, height: CABIN.h, overflow: "hidden" }}>
            {([0, 1] as const).map((side) => (
              <div key={side} data-door={side} style={{ position: "absolute", top: 0, bottom: 0, left: side === 0 ? 0 : w / 2, width: w / 2, boxSizing: "border-box", background: `linear-gradient(90deg, ${INK.slate}, ${INK.haze} 46%, ${INK.slate})`, borderLeft: side === 1 ? `2px solid ${INK.lacquer}` : undefined, transform: doorAt(side, lift.here ? 0 : 1) }}>
                <div style={{ position: "absolute", left: "34%", right: "34%", top: 36, height: 84, borderRadius: 4, background: INK.lamp, border: `3px solid ${INK.lacquer}` }} />
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", left: 0, bottom: 0, width: w, height: CABIN.h, boxSizing: "border-box", border: `9px solid ${INK.lacquer}`, borderBottom: "none" }} />
          <div {...tip} data-lift={`${on}/${n}`} data-tip-clear="" role="img" aria-label={`The lift: ${on} of ${n} squares lit, ${trips(shows.lift!).toLowerCase()}`} style={{ position: "absolute", left: 0, top: 0, width: w, height: CABIN.sign, boxSizing: "border-box", borderRadius: "10px 10px 0 0", background: INK.lacquer, color: full || then ? INK.lacquer : INK.ivory, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 7, pointerEvents: "auto" }}>
            <span className="display" style={{ fontSize: 18, lineHeight: 1, padding: "3px 12px", borderRadius: 6, whiteSpace: "nowrap", background: full || then ? INK.lamp : "transparent" }}>{full ? "FULL: IT GOES DOWN" : then ? "GOES AT THE TURN'S END" : trips(shows.lift!)}</span>
            <span style={{ display: "flex", gap: 4 }}>{Array.from({ length: n }, (_, i) => <span key={i} data-square={i < on ? "lit" : ""} style={{ width: squares, height: squares, boxSizing: "border-box", borderRadius: 4, background: i < on ? INK.lamp : INK.seam, border: `2px solid ${i < on ? INK.ivory : INK.dust}`, boxShadow: i < on ? `0 0 9px ${INK.lamp}` : undefined }} />)}</span>
          </div>
        </div>
      </div>
      {!lift.here && !goes && ev === null && (
        <div data-lift="away" className="display" style={{ position: "absolute", left: x, width: w, top: l.floor - CABIN.h - CABIN.sign, boxSizing: "border-box", padding: "8px 4px", borderRadius: 8, background: INK.ivory, color: INK.lacquer, textAlign: "center", fontSize: 18, lineHeight: 1.25, zIndex: 3 }}>
          <div>{trips(lift)}</div>
          <div style={{ fontSize: 16, whiteSpace: "nowrap" }}>{end.lift!.here ? "BACK AT THE TURN'S END" : "BACK A TURN LATER"}</div>
        </div>
      )}
    </>
  );
}
