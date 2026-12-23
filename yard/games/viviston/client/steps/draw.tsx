// Three small drawings of what a card does: her hands as hands, ships as wedges with their hull, what is thrown as what
// it is, and one arrow for what just happened. Everything that is drawn is in the frames (play.ts); here is only where
// it stands. Asked for by the lead, 2026-12-23.

import type { ReactNode } from "react";
import { Box, Hand } from "../marks.tsx";
import { ink } from "../theme.ts";
import type { Spot } from "./place.ts";
import { BOX, chains, H, loss, PALM, SHIP, stand, W, written } from "./place.ts";
import type { Body, Frame } from "./play.ts";
import type { Role } from "./scenes.ts";

const text = (x: number, y: number, size: number, fill: string, says: ReactNode, more: { readonly halo?: boolean } = {}): ReactNode => (
  <text x={x} y={y + size * 0.36} textAnchor="middle" fill={fill} {...(more.halo ? { stroke: ink("panel"), strokeWidth: 4, paintOrder: "stroke", strokeLinejoin: "round" as const } : {})} style={{ font: `600 ${size}px var(--font-body)`, fontVariantNumeric: "tabular-nums" }}>{says}</text>
);

function Ship({ body: b, at: { x, y } }: { readonly body: Body; readonly at: Spot }) {
  const { r } = SHIP, { n, ring } = written(b), round = 2 * Math.PI * r, share = b.caught === true ? 1 : Math.min(1, (b.grip ?? 0) / Math.max(1, b.pull ?? 1));
  return (
    <g>
      <path d={`M${x - 19} ${y - 13}H${x + 19}L${x} ${y + 21}Z`} fill={ink("steel")} stroke={ink("sheen")} strokeWidth={1.6} strokeLinejoin="round" />
      {text(x, y - 3, 14, b.changed ? ink("hurt") : ink("chalk"), n)}
      {ring !== null && <><circle cx={x} cy={y} r={r} fill="none" stroke={ink("gun")} strokeWidth={1.6} strokeDasharray="3 4" /><circle cx={x} cy={y} r={r} fill="none" stroke={ink("flesh")} strokeWidth={2.4} strokeDasharray={`${round * share} ${round}`} transform={`rotate(-90 ${x} ${y})`} />
        <rect x={x - 19} y={y - r - 6} width={38} height={12} fill={ink("panel")} />{text(x, y - r, 11.5, ink("flesh"), ring)}</>}
    </g>
  );
}
const Palm = ({ body: b, at: { x, y } }: { readonly body: Body; readonly at: Spot }) => (
  <g opacity={b.limp ? 0.4 : 1}>
    <g transform={`translate(${x - (PALM * 0.91) / 2} ${y - PALM / 2})`} color={b.role === "me" ? ink("heat") : ink("flesh")}><Hand size={PALM} /></g>
    {text(x + 0.6, y + 5.4, 13, ink("ink"), written(b).n)}
  </g>
);
/** Of the paints of a container, one that a light number can be read on. */
const PAINT = 5;
const Crate = ({ body: b, at: { x, y }, held }: { readonly body: Body; readonly at: Spot; readonly held: boolean }) => (
  <g opacity={held ? 1 : 0.55}><g transform={`translate(${x - (BOX * 1.7) / 2} ${y - BOX / 2})`}><Box i={PAINT} size={BOX} /></g>{text(x, y, 11.5, ink("chalk"), written(b).n)}</g>
);

/** How far from its middle an arrow leaves a thing or comes to it. */
const EDGE = { ship: SHIP.r + 3, hand: 16, box: 11 } as const;
function Arrow({ from, to, a, b, hurts }: { readonly from: Body; readonly to: Body; readonly a: Spot; readonly b: Spot; readonly hurts: boolean }) {
  const long = Math.hypot(b.x - a.x, b.y - a.y) || 1, u = { x: (b.x - a.x) / long, y: (b.y - a.y) / long };
  const p = { x: a.x + u.x * EDGE[from.is], y: a.y + u.y * EDGE[from.is] }, q = { x: b.x - u.x * (EDGE[to.is] - (to.is === "ship" ? 8 : 0)), y: b.y - u.y * (EDGE[to.is] - (to.is === "ship" ? 8 : 0)) }, k = 6;
  const head = `M${q.x - u.x * k - u.y * k * 0.7} ${q.y - u.y * k + u.x * k * 0.7}L${q.x} ${q.y}L${q.x - u.x * k + u.y * k * 0.7} ${q.y - u.y * k - u.x * k * 0.7}`;
  return <path d={`M${p.x} ${p.y}L${q.x} ${q.y}${head}`} fill="none" stroke={hurts ? ink("hurt") : ink("heat")} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />;
}

function Drawing({ frame, alone, top }: { readonly frame: Frame; readonly alone: boolean; /** So much of it is left out above, where in none of the three there is anything. */ readonly top: number }) {
  const { bodies, hits, says } = frame, at = stand(frame, alone), of = (r: Role): Body | undefined => bodies.find((b) => b.role === r), spot = (r: Role): Spot => at.get(r) ?? { x: 0, y: 0 };
  // What a hand has on its palm is held as plainly as can be, without an arrow.
  const arrow = frame.arrow === null || of(frame.arrow[0])?.on === frame.arrow[1] && of(frame.arrow[1])?.is === "box" ? null : frame.arrow;
  const [from, to] = arrow === null ? [] : [of(arrow[0]), of(arrow[1])];
  // What flies at a ship is the end of a chain.
  const end = (b: Body): Body => { const next = b.on === null || arrow?.[1] === b.on ? undefined : of(b.on); return next === undefined || next.is === "ship" || hits.length === 0 ? b : end(next); };
  return (
    <svg viewBox={`0 ${top} ${W} ${H - top}`} role="img" aria-label={says}>
      {bodies.map((b) => { const held = b.on === null || (arrow !== null && arrow[0] === b.role && arrow[1] === b.on) ? undefined : of(b.on); if (held === undefined || held.is === "box") return null; const p = spot(b.role), q = spot(held.role); return held.is === "ship" ? <path key={b.role} d={`M${p.x} ${p.y - 16}L${q.x + (p.x - q.x) * 0.4} ${q.y + SHIP.r + 2}`} stroke={ink("ash")} strokeWidth={1.6} strokeLinecap="round" /> : <path key={b.role} d={`M${p.x + 15} ${p.y}L${q.x - 15} ${q.y}`} stroke={ink("ash")} strokeWidth={1.6} strokeLinecap="round" />; })}
      {bodies.map((b) => { const p = spot(b.role); return b.is === "ship" ? <Ship key={b.role} body={b} at={p} /> : b.is === "hand" ? <Palm key={b.role} body={b} at={p} /> : <Crate key={b.role} body={b} at={p} held={bodies.some((h) => h.on === b.role)} />; })}
      {from !== undefined && to !== undefined && <Arrow from={end(from)} to={to} a={spot(end(from).role)} b={spot(to.role)} hurts={hits.length > 0} />}
      {to !== undefined && hits.map((n, i) => { const p = spot(to.role), right = p.x >= W / 2; return <g key={i}>{text(p.x + (bodies.some((b) => b.is === "ship" && b.role !== to.role) ? (right ? 1 : -1) * 24 : 14), p.y + (bodies.some((b) => b.is === "ship" && b.role !== to.role) ? 14 : 28) + i * 17, 17, ink("hurt"), loss(n), { halo: true })}</g>; })}
    </svg>
  );
}
/** All three, beside each other, their few words under them. */
export function Steps({ frames }: { readonly frames: readonly Frame[] | null }) {
  if (frames === null) return null;
  const alone = frames.every((f) => chains(f.bodies).length === 0), top = frames.some((f) => f.bodies.some((b) => written(b).ring !== null)) ? 0 : 12;
  return <span className="hs-steps">{frames.map((f) => <span key={f.says} className="hs-step"><Drawing frame={f} alone={alone} top={top} /><b>{f.says}</b></span>)}</span>;
}
