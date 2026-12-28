// The lift as it stands on the landing, by the one of its two ways or the other (at the foot of this page). Full Up: a tower of iron behind her end and to the right of it, a cabin as high as a door in it, whoever stands in the cabin
// (board.tsx draws them, between the two layers here), its doors, and over them the sign that says how full it is. How it moves is
// ../client/moving.ts.

import { useEffect } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { NAIL, OutOfOrder, figureOf, painted, whole } from "../client/art.tsx";
import { IDLE, cabinAt, doorAt } from "../client/moving.ts";
import { INK } from "../client/skin.tsx";
import { type Fit, TAP } from "../client/phone.ts";
import { type Ev, type Fight, type Lift, START, comesOut, heavierBy, lit, people, risesOf, signOf, stopAt } from "./beam.ts";
import { CAGE, KINDS, TRIPS, everySo } from "./foes.ts";
import { setsDown } from "./times.ts";
import { CABIN, type Hangs, type Lay, LEGS, cabinIn, cabinOf, hisIn, isStuck } from "./moves.ts";

const FRAME = 12;
/** Only what is over the landing's floor is seen of it: what goes down goes behind that. `under`: and only what is under the bar. */
const shaft = (l: Lay, under = 0) => ((c) => ({ position: "absolute", left: c.x - FRAME, top: 0, width: c.w + 2 * FRAME, height: l.floor, overflow: "hidden", pointerEvents: "none", ...(under === 0 ? {} : { clipPath: `inset(${under}px 0 0 0)` }) }) as const)(cabinIn(l));
const place = (l: Lay, hangs: Hangs) => {
  const { w } = cabinIn(l);
  return { position: "absolute", left: FRAME, top: l.floor - CABIN.h - CABIN.sign, width: w, height: CABIN.h + CABIN.sign, transform: cabinAt(l, hangs), transformOrigin: "50% 40%" } as const;
};

/** A part of it as it is painted (../art/lift.py). */
const part = (name: string): string => `url("${whole(name) ?? ""}")`;
/** How wide the sign is that is hung on it. */
const SIGN = 118;
/** How high the wheel it hangs from stands over its sign. */
const ROOF = 34;

/** What the lift says of itself, wherever one points at it: at its sign, and into its cabin (a stranger found nothing there for twenty seconds, 12-24). `shows`: with the held act done. */
const useLiftTip = (f: Fight, shows: Fight) => ((more) => useTip({ title: "The lift", line: `Whoever falls off her end stands in it, and each weight lights a square. With just ${signOf(shows)} in it, it goes down with them, and with one more it does not. ${more === 1 ? "1 more trip" : `${more} trips`}, and it is won: nothing else wins here. ${everySo(risesOf(f))} one more comes up in it.` }, { page: "e:lift" }))(TRIPS.length - (shows.lift?.gone ?? 0));
/** The same of the cage. */
const useCageTip = (f: Fight) => ((left, now) => useTip({ title: KINDS["cage"]!.name, line: `Pull her end down as far as it hangs, ${now} ${now === 1 ? "rung" : "rungs"} at most. The lift takes it up again, which costs her nothing, and each rung lights a square. But each time the piano weighs ${heavierBy(f)} more at each end, for the rest of the fight. ${left} more squares, and it goes in: nothing else wins here. ${everySo(risesOf(f))} one more gets out.` }, { page: "e:cage" }))(CAGE.squares - (f.cage?.lit ?? 0), f.cage === undefined ? 0 : stopAt(f));
/** The cabin's whole front as a place to point at, behind whoever stands in it: the sign has the same to say. */
const Front = ({ l, tip }: { readonly l: Lay; readonly tip: ReturnType<typeof useTip> }) => ((c) => <div {...tip} data-lift-front="" style={{ position: "absolute", left: c.x, top: l.floor - CABIN.h, width: c.w, height: CABIN.h, pointerEvents: "auto" }} />)(cabinIn(l));

/** What the cabin hangs by, the inside of it, and what it hung by once that is `torn`: it curled there from the first turn, and a reader took it for the moment the lift broke (12-27). */
const Inside = ({ w, torn }: { readonly w: number; readonly torn: boolean }) => (
  <>
    <svg width={w} height={1} style={{ position: "absolute", left: 0, bottom: CABIN.h + CABIN.sign + ROOF - 14, overflow: "visible" }}>
      <path d={`M${w / 2 - 3} 0V-900M${w / 2 + 4} 0V-900`} stroke={INK.lacquer} strokeWidth={4} />
      <path d={`M${w / 2 - 4} 0V-900M${w / 2 + 3} 0V-900`} stroke={INK.slate} strokeWidth={1.6} />
      {torn && <path d={`M${w / 2 + 34} 8q26 -10 22 -34q-5 -22 14 -26M${w / 2 + 70} -52l9 -7M${w / 2 + 70} -52l11 1M${w / 2 + 70} -52l5 -11`} fill="none" stroke={INK.lacquer} strokeWidth={3.4} strokeLinecap="round" />}
    </svg>
    <img src={whole("lift.cabin") ?? undefined} alt="" draggable={false} style={{ position: "absolute", left: 0, bottom: 0, width: w, height: CABIN.h }} />
  </>
);

/** The tower it runs in, and the inside of the cabin: behind the people. `still`: the tower alone, as it is painted behind a phone's bar, which would else be hidden by it. */
export function Cabin({ l, f, under = 0, still = false }: { readonly l: Lay; readonly f: Fight; readonly under?: number; readonly still?: boolean }) {
  const { x, w } = cabinIn(l), wide = w + 2 * FRAME, tip = useLiftTip(f, f);
  return (
    <>
      <div aria-hidden="true" style={shaft(l, under)}>
        <div style={{ position: "absolute", inset: 0, background: `${part("lift.shaft")} left bottom / ${wide}px auto repeat-y` }} />
        <div {...(still ? {} : { "data-cabin": "" })} style={place(l, cabinOf(l, f))}><Inside w={w} torn={isStuck(f)} /></div>
      </div>
      {!still && f.lift?.here === true && <Front l={l} tip={tip} />}
      {/* Its light falls out over the landing. */}
      {f.lift?.here === true && !still && <div aria-hidden="true" style={{ position: "absolute", left: x - 150, top: l.floor - 30, width: w + 220, height: 120, borderRadius: "50%", background: `radial-gradient(closest-side, ${INK.lamp}, transparent)`, opacity: 0.5, mixBlendMode: "soft-light", pointerEvents: "none" }} />}
    </>
  );
}

/** How often it still goes. None is left while whoever was on the lid at its last trip goes home: the page asked for the trip after the last then and stopped, with the act won (a stranger, 12-24). */
const staysDown = (more: number): string => (more < 1 ? "It stays down now" : more === 1 ? "Once more, and it stays down" : `${more} trips, and it stays down`);
const trips = (lift: Lift): string => ((n) => `${n} ${n === 1 ? "trip" : "trips"} left`)(TRIPS.length - lift.gone);
/** What the sign says over its squares: a small cabin for each trip it makes, the ones it has made empty. */
const Trips = ({ lift, size = 20 }: { readonly lift: Lift; readonly size?: number }) => <span style={{ display: "flex", gap: 6 }}>{TRIPS.map((_, i) => <svg key={i} width={size} height={size} viewBox="0 0 20 20" opacity={i < lift.gone ? 0.35 : 1}><path d="M2 2h16v16H2zM10 2v16" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinejoin="round" /></svg>)}</span>;

/** Its two gates in the hole of the cabin, so far `shut`. */
const Gates = ({ w, shut }: { readonly w: number; readonly shut: number }) => (
  <div style={{ position: "absolute", left: 0, bottom: 0, width: w, height: CABIN.h, overflow: "hidden" }}>
    {([0, 1] as const).map((side) => (
      <div key={side} data-door={side} style={{ position: "absolute", top: 0, bottom: 0, left: side === 0 ? 0 : w / 2, width: w / 2, transform: doorAt(side, shut) }}><div style={{ height: "100%", background: `${part("lift.gate")} center / 100% 100%`, transform: side === 1 ? "scaleX(-1)" : undefined }} /></div>
    ))}
  </div>
);
/** How dark it is then. */
const OUT = 0.72;
/** Its lamps out, the one inside and those of its sign: over all of it. */
const Dark = ({ w, is }: { readonly w: number; readonly is: number }) => <div data-dark="" aria-hidden="true" style={{ position: "absolute", left: 0, bottom: 0, width: w, height: CABIN.h + CABIN.sign, background: `rgb(from ${INK.lacquer} r g b / ${OUT})`, opacity: is }} />;

/** The end of the act by this way: its last load was too much for the lift, and now his sign is true. How he comes and hangs it is ../client/moving.ts (times.ts `JAMS`); as he stands here he has. */
function Him({ l }: { readonly l: Lay }) {
  const { x } = cabinIn(l), at = hisIn(l);
  return (
    <>
      {(["goes", "hangs", "leans"] as const).map((way) => ((p) => p !== null && (
        <div key={way} aria-hidden="true" data-his={way} style={{ position: "absolute", left: x + (way === "leans" ? at.leans : at.hangs) - p.w / 2, top: l.floor + 6 - p.h, width: p.w, height: p.h, zIndex: 4, pointerEvents: "none", opacity: way === "leans" ? 1 : 0 }}><img src={p.url} alt="" draggable={false} style={{ display: "block", width: "100%", height: "100%", transform: way === "leans" ? undefined : "scaleX(-1)" }} /></div>
      ))(painted(`man.below.${way}`)))}
    </>
  );
}

/** The page after the run shows the landing lower than the fight did, and the tower goes on up to its top. */
const HIGHER = 400;
/** The lift as the page after the run finds it (../client/pages.tsx `Ends`), where there is no fight any more: `stuck` with his sign on it, or going on as ever. With the piano in it too it hangs crooked: it hung straight, and under
 *  "Now it really is out of order" a reader saw a lift that was whole (12-27). */
export function After({ l, is }: { readonly l: Lay; readonly is: "stuck" | "goes" }) {
  const { w } = cabinIn(l), hangs: Hangs = is === "stuck" ? cabinOf(l, { lift: { here: false, gone: TRIPS.length, since: 0 } }) : { down: 0, lean: 0, shut: 0, dark: 0 };
  return (
    <div data-lift-after={is}>
      <div aria-hidden="true" style={{ ...shaft(l), top: -HIGHER, height: l.floor + HIGHER }}>
        <div style={{ position: "absolute", inset: 0, background: `${part("lift.shaft")} left bottom / ${w + 2 * FRAME}px auto repeat-y` }} />
        <div style={{ position: "absolute", left: 0, top: HIGHER }}>
          <div style={place(l, hangs)}>
            <Inside w={w} torn={is === "stuck"} />
            <Gates w={w} shut={hangs.shut} />
            <div style={{ position: "absolute", left: 0, bottom: 0, width: w, height: CABIN.h + CABIN.sign + ROOF, background: `${part("lift.front")} center / 100% 100%` }} />
            <Dark w={w} is={hangs.dark} />
            {is !== "goes" && <OutOfOrder w={SIGN} style={{ left: hisIn(l).nail - SIGN * NAIL[0], top: 14 }} />}
          </div>
        </div>
      </div>
      {is !== "goes" && <Him l={l} />}
    </div>
  );
}

/** Any press ends the scene that closes the act. The shell hurries only what follows on a turn's end, and the last one may go down at a throw of one's own. */
function EndsAtAPress() {
  const store = useStore();
  useEffect(() => {
    const ends = (e: Event): void => {
      if (!store.getSnapshot().shell.busy) return;
      e.stopImmediatePropagation(), e.preventDefault(), store.skipToEnd(), store.goOn();
    };
    for (const on of ["pointerdown", "keydown"]) addEventListener(on, ends, true);
    return () => { for (const on of ["pointerdown", "keydown"]) removeEventListener(on, ends, true); };
  }, [store]);
  return null;
}

/** The doors, the frame round them and the sign: before the people. `now`: with the held act done. `end`: when the turn ends. `was`: the moment before. */
export function Doors({ l, f, now, end, was, ev, fit, under = 0 }: { readonly under?: number; readonly l: Lay; readonly f: Fight; readonly now: Fight; readonly end: Fight; readonly was: Fight | null; readonly ev: Ev | null; readonly fit: Fit }) {
  const lift = f.lift!, { x, w } = cabinIn(l);
  // As it goes down the sign is still the one that was full.
  const goes = ev?.t === "lift" && ev.does === "goes" && was?.lift != null;
  const shows = goes ? was : now.lift!.gone > lift.gone ? f : now, full = goes || now.lift!.gone > lift.gone;
  const n = signOf(shows), on = full ? n : lit(shows), over = on > n, then = !full && lift.here && end.lift!.gone > lift.gone;
  /** As the fight begins its squares light up one after the other, three times over: a stranger went by the numbers over the heads for a whole turn before he saw what wins here (12-24). */
  const opens = f.turn === 1 && lift.gone === 0;
  const ends = isStuck(f) && setsDown(ev) !== null;
  const squares = Math.min(24, Math.floor((w - 22) / n) - 4);
  const more = TRIPS.length - shows.lift!.gone;
  const tip = useLiftTip(f, shows);
  const away = useTip({ title: "The lift is away", line: `It is back when this turn ends, with others in it. ${staysDown(more)}.` }, { page: "e:lift" });
  return (
    <>
      {opens && <style>{`@keyframes pid-square { 0%, 45%, 100% { box-shadow: none; } 12%, 30% { background: ${INK.lamp}; border-color: ${INK.ivory}; box-shadow: 0 0 14px 3px ${INK.lamp}; transform: scale(1.22); } }
.${IDLE.on} .pid-square { animation: pid-square 1.3s ease-out 3 backwards; }`}</style>}
      <div style={{ ...shaft(l, under), zIndex: 3 }}>
        <div data-cabin="" style={place(l, cabinOf(l, f))}>
          <Gates w={w} shut={cabinOf(l, f).shut} />
          <div aria-hidden="true" style={{ position: "absolute", left: 0, bottom: 0, width: w, height: CABIN.h + CABIN.sign + ROOF, background: `${part("lift.front")} center / 100% 100%` }} />
          <div {...tip} data-lift={`${on}/${n}`} data-tip-clear="" role="img" aria-label={`The lift: ${on} of ${n} squares lit, ${over ? "too full, and it does not go, " : ""}${trips(shows.lift!)}`} style={{ position: "absolute", left: 0, top: 0, width: w, height: CABIN.sign, boxSizing: "border-box", color: full || then ? INK.lacquer : INK.ivory, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 7, pointerEvents: "auto" }}>
            <span className="display" style={{ display: "flex", alignItems: "center", gap: 8, height: 26, padding: "0 10px", borderRadius: 5, background: full || then ? INK.lamp : over ? "var(--hot)" : "transparent" }}>{over ? <><Glyph name="still" size={22} />{on}/{n}</> : full || then ? <><Glyph name="down" size={24} /><Trips lift={{ ...shows.lift!, gone: shows.lift!.gone + (then ? 1 : 0) }} /></> : <Trips lift={shows.lift!} />}</span>
            <span style={{ display: "flex", gap: 4 }}>{Array.from({ length: n }, (_, i) => <span key={i} data-square={i < on ? "lit" : ""} className={opens ? "pid-square" : undefined} style={{ ...(opens ? { animationDelay: `${500 + i * 90}ms` } : {}), width: squares, height: squares, boxSizing: "border-box", borderRadius: 4, background: over ? "var(--hot)" : i < on ? INK.lamp : INK.seam, border: `2px solid ${i < on ? INK.ivory : INK.dust}`, boxShadow: i < on && !over ? `0 0 9px ${INK.lamp}` : undefined }} />)}</span>
            {/* On a phone it is lower than a finger: room over and under it. */}
            {fit.k < 1 && <span aria-hidden="true" style={{ position: "absolute", inset: `${-Math.max(0, (TAP / fit.k - CABIN.sign) / 2)}px 0` }} />}
          </div>
          <Dark w={w} is={cabinOf(l, f).dark} />
          {ends && <OutOfOrder w={SIGN} data-his-sign="" style={{ left: hisIn(l).nail - SIGN * NAIL[0], top: 14 }} />}
        </div>
      </div>
      {ends && <><Him l={l} /><EndsAtAPress /></>}
      {!lift.here && !goes && ev === null && (
        <div {...away} data-lift="away" role="img" aria-label={`The lift is away: back at the turn's end, ${trips(lift)}`} className="display" style={{ pointerEvents: "auto", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, position: "absolute", left: x, width: w, top: l.floor - CABIN.h - CABIN.sign, boxSizing: "border-box", padding: "8px 4px", borderRadius: 3, background: INK.ivory, color: INK.lacquer, textAlign: "center", fontSize: 18, lineHeight: 1.25, zIndex: 3, transform: `rotate(-2deg)${fit.q === 1 ? "" : ` scale(${fit.q})`}`, boxShadow: `0 4px 10px ${INK.lacquer}` }}>
          <Trips lift={lift} />
          <Glyph name="next" size={24} /><span style={{ fontSize: 24, lineHeight: 1 }}>1</span>
        </div>
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// The other way (beam.ts `Cage`): the frame and its sign stand on the landing, and the cabin hangs behind it where its brake let go, its floor so many rungs
// under her end. From that floor a plate of iron comes out under the end, and there the end comes to rest. All of it goes on to the next stop by itself.

const MOVES = "transform .55s cubic-bezier(.5, 0, .3, 1)";
/** How high over the landing the cage's floor is: where the piano's feet come to when her end is pulled down to it. With the last square lit there is no step any more. */
const floorAt = (l: Lay, f: Fight): number => (f.cage!.lit >= CAGE.squares ? 0 : (START - stopAt(f)) * l.u);
/** How thick the plate is. */
const PLATE = 15;

/** Behind the people. `still`: the tower alone. */
export function Hung({ l, f, under = 0, still = false, glides = false }: { readonly l: Lay; readonly f: Fight; readonly under?: number; readonly still?: boolean; readonly glides?: boolean }) {
  const cage = f.cage!, { x, w } = cabinIn(l), wide = w + 2 * FRAME, up = floorAt(l, f), go = { transform: `translateY(${-up}px)`, transition: glides ? MOVES : undefined } as const;
  const next = comesOut(f)!, who = figureOf(next.id, "stands"), from = l.x[1] - (1 - LEGS[2]) * (l.x[1] - l.x[0]) - 52, long = x + 26 - from, tip = useCageTip(f);
  return (
    <>
      <div aria-hidden="true" style={shaft(l, under)}>
        <div style={{ position: "absolute", inset: 0, background: `${part("lift.shaft")} left bottom / ${wide}px auto repeat-y` }} />
        {!still && <div style={{ position: "absolute", left: FRAME, bottom: 0, width: w, height: CABIN.h, overflow: "hidden", background: `linear-gradient(${INK.lacquer}, ${INK.hole})` }}>
          <div data-hoisted={CABIN.h} style={{ position: "absolute", inset: 0, ...go }}>
            <img src={whole("lift.cabin") ?? undefined} alt="" draggable={false} style={{ position: "absolute", left: 0, bottom: 0, width: w, height: CABIN.h }} />
            {/* Who gets out next stands in it, in the half light. */}
            {who !== null && cage.lit < CAGE.squares && <img src={who.url} alt="" draggable={false} style={{ position: "absolute", left: w * 0.62 - who.w * 0.41, bottom: 8, width: who.w * 0.82, height: who.h * 0.82, filter: "brightness(.62) saturate(.8)" }} />}
            <div style={{ position: "absolute", left: 0, right: 0, top: "100%", height: 12, background: INK.slate, borderBottom: `4px solid ${INK.lacquer}` }} />
          </div>
        </div>}
      </div>
      {!still && <Front l={l} tip={tip} />}
      {!still && (
        <svg aria-hidden="true" data-hoisted={up} data-step={stopAt(f)} width={long} height={PLATE} style={{ position: "absolute", left: from, top: l.floor, overflow: "visible", pointerEvents: "none", ...go }}>
          <defs><pattern id="pid-step" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="22" height="22" fill={INK.ochre} /><rect width="11" height="22" fill={INK.lacquer} /></pattern></defs>
          {/* What holds it: two arms from under the cabin. */}
          <path d={`M${long - 8} ${PLATE + 46}L${long - 116} ${PLATE - 3}M${long + 4} ${PLATE + 22}L${long - 60} ${PLATE - 3}`} stroke={INK.lacquer} strokeWidth={9} strokeLinecap="round" opacity={up < 40 ? 0 : 1} />
          <path d={`M4 0H${long}V${PLATE}H4q-4 0 -4 -4V4q0 -4 4 -4Z`} fill="url(#pid-step)" stroke={INK.lacquer} strokeWidth={3} strokeLinejoin="round" />
          <path d={`M5 0H${long}`} stroke={INK.ivory} strokeWidth={3} opacity={0.85} />
        </svg>
      )}
    </>
  );
}

/** Head and shoulders of one of them, to say who it is where there is no room for all of him; a crate is seen whole. */
export const Head = ({ id, size }: { readonly id: string; readonly size: number }) => ((p, thing) => p !== null && (
  <span style={{ position: "relative", display: "inline-block", width: size * 1.05, height: size, overflow: "hidden" }}><img src={p.url} alt="" draggable={false} style={{ position: "absolute", left: "50%", top: thing ? size * 0.2 : 1, height: size * (thing ? 0.6 : 2.3), width: (p.w / p.h) * size * (thing ? 0.6 : 2.3), maxWidth: "none", transform: "translateX(-50%)" }} /></span>
))(figureOf(id, KINDS[id]?.thing === true ? "sits" : "stands"), KINDS[id]?.thing === true);

/** The stair one takes it up: a ride of the cage, wherever it is counted. */
export const Stairs = ({ size }: { readonly size: number }) => <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5h6v5h6v5h5" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round" /></svg>;
/** Who gets out next, and in how many turns; with the next one, he stands behind what the lift does then. */
const Next = ({ id, turns, size }: { readonly id: string; readonly turns: number; readonly size: number }) => (
  <span data-gets-out={`${id}-${turns}`} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
    <Head id={id} size={size} />
    {turns > 1 && <><Glyph name="next" size={18} /><span>{turns}</span></>}
  </span>
);

/** Its frame and the sign: how far down it stops now and next, who gets out, and the squares. Those that would light as the turn ends are pale. */
export function StepSign({ l, f, end, fit, under = 0 }: { readonly under?: number; readonly l: Lay; readonly f: Fight; readonly end: Fight; readonly fit: Fit }) {
  const cage = f.cage!, { w } = cabinIn(l), now = stopAt(f), then = stopAt(f, 1), all = CAGE.squares, on = Math.min(all, cage.lit), soon = Math.min(all, end.cage!.lit), next = comesOut(f)!;
  const row = Math.ceil(all / Math.ceil(all / 12)), size = Math.min(15, Math.floor((w - 24) / row) - 4), left = all - on;
  const tip = useCageTip(f);
  /** As the fight begins its squares light up one after the other, as those of the other way do. */
  const opens = f.turn === 1 && on === 0;
  return (
    <>
      {opens && <style>{`@keyframes pid-square { 0%, 45%, 100% { box-shadow: none; } 12%, 30% { background: ${INK.lamp}; border-color: ${INK.ivory}; box-shadow: 0 0 14px 3px ${INK.lamp}; transform: scale(1.22); } }
.${IDLE.on} .pid-square { animation: pid-square 1.3s ease-out 3 backwards; }`}</style>}
      <div style={{ ...shaft(l, under), zIndex: 1 }}>
        <div style={{ position: "absolute", left: FRAME, top: l.floor - CABIN.h - CABIN.sign, width: w, height: CABIN.h + CABIN.sign }}>
          <Gates w={w} shut={0} />
          <div aria-hidden="true" style={{ position: "absolute", left: 0, bottom: 0, width: w, height: CABIN.h + CABIN.sign + ROOF, background: `${part("lift.front")} center / 100% 100%` }} />
          <div {...tip} data-cage={`${on}/${all}`} data-soon={soon} data-tip-clear="" role="img" aria-label={`The cage hangs ${now} rungs down, and ${then} next turn. ${on} of ${all} squares lit, ${soon} when the turn ends.`} style={{ position: "absolute", left: 0, top: 0, width: w, height: CABIN.sign, boxSizing: "border-box", color: INK.ivory, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 5, pointerEvents: "auto" }}>
            <span className="display" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: w < 235 ? 8 : 14, height: 28, fontSize: w < 235 ? 17 : 19, lineHeight: 1 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 3, padding: "1px 8px 1px 4px", borderRadius: 5, background: INK.lamp, color: INK.lacquer, fontSize: 25 }}><Glyph name="down" size={22} />{now}</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><Glyph name="next" size={18} /><Glyph name="down" size={16} />{then}</span>
              {(next.in > 1 || end.cage!.out > cage.out) && <Next id={next.id} turns={next.in} size={28} />}
            </span>
            <span style={{ display: "grid", gridTemplateColumns: `repeat(${row}, ${size}px)`, gap: 4 }}>{Array.from({ length: all }, (_, i) => <span key={i} data-square={i < on ? "lit" : i < soon ? "soon" : ""} className={opens ? "pid-square" : undefined} style={{ ...(opens ? { animationDelay: `${500 + i * 60}ms` } : {}), width: size, height: size, boxSizing: "border-box", borderRadius: 3, background: i < on ? INK.lamp : i < soon ? INK.haze : INK.seam, border: `2px solid ${i < on ? INK.ivory : i < soon ? INK.lamp : INK.dust}`, boxShadow: i < on ? `0 0 7px ${INK.lamp}` : undefined }} />)}</span>
            {fit.k < 1 && <span aria-hidden="true" style={{ position: "absolute", inset: `${-Math.max(0, (TAP / fit.k - CABIN.sign) / 2)}px 0` }} />}
          </div>
          <Dark w={w} is={0} />
        </div>
      </div>
      {people(f).length === 0 && cage.lit >= all && <EndsAtAPress />}
    </>
  );
}
