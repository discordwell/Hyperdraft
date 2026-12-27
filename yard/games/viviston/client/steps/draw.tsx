// Three small drawings of what a card does: her hands as hands, ships as wedges with their hull, what is thrown as what
// it is, and one arrow for what just happened. Everything that is drawn is in the frames (play.ts); here is only where
// it stands. Asked for by the lead, 2026-12-23.

import { useId } from "react";
import type { ReactNode } from "react";
import { painted } from "../art.ts";
import { HEADS } from "../heads.ts";
import { Box, Hand } from "../marks.tsx";
import { ink } from "../theme.ts";
import type { Spot } from "./place.ts";
import { alone, beside, BOX, change, gains, H, HOME, PALM, SHIP, spare, stand, ups, W, written } from "./place.ts";
import type { Body, Frame } from "./play.ts";
import type { Role } from "./scenes.ts";

const text = (x: number, y: number, size: number, fill: string, says: ReactNode, more: { readonly halo?: boolean; readonly from?: true } = {}): ReactNode => (
  <text x={x} y={y + size * 0.36} textAnchor={more.from ? "start" : "middle"} fill={fill} {...(more.halo ? { stroke: ink("panel"), strokeWidth: 4, paintOrder: "stroke", strokeLinejoin: "round" as const } : {})} style={{ font: `700 ${size}px var(--font-body)`, fontVariantNumeric: "tabular-nums" }}>{says}</text>
);

/** A ship, what is on it of the grip that catches it, and under it the blow it will strike as the turn ends. `room`: nothing stands beside its ring's words. */
function Ship({ body: b, at: { x, y }, room }: { readonly body: Body; readonly at: Spot; readonly room: boolean }) {
  // It says what it is a number of, as in the fight, and is there without that where two rings stand side by side (asked for so, 2026-12-23).
  const { r } = SHIP, { n, ring: count } = written(b), ring = count !== null && b.caught !== true && room ? `${count} to catch` : count, wide = 6 + 5.6 * (ring?.length ?? 0), round = 2 * Math.PI * r, share = b.caught === true ? 1 : Math.min(1, (b.grip ?? 0) / Math.max(1, b.pull ?? 1)), blows = b.blows ?? [];
  return (
    <g>
      <path d={`M${x - 19} ${y - 13}H${x + 19}L${x} ${y + 21}Z`} fill={ink("steel")} stroke={ink("sheen")} strokeWidth={1.6} strokeLinejoin="round" />
      {text(x, y - 3, 14, b.changed ? "#ff9384" : ink("chalk"), n)}
      {ring !== null && <><circle cx={x} cy={y} r={r} fill="none" stroke={ink("gun")} strokeWidth={1.6} strokeDasharray="3 4" /><circle cx={x} cy={y} r={r} fill="none" stroke={ink("rose")} strokeWidth={2.4} strokeDasharray={`${round * share} ${round}`} transform={`rotate(-90 ${x} ${y})`} />
        <rect x={x - wide / 2} y={y - r - 6} width={wide} height={12} fill={ink("panel")} />{text(x, y - r, 11.5, ink("ink"), ring)}</>}
      {blows.length > 0 && <g><path d={`M${x + 11} ${y + 22}V${y + 36}M${x + 6.5} ${y + 31.5}L${x + 11} ${y + 36}L${x + 15.5} ${y + 31.5}`} fill="none" stroke={ink("hurt")} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />{text(x + 19, y + 29.5, 13, ink("hurt"), blows.join(" "), { from: true })}</g>}
    </g>
  );
}
const Palm = ({ body: b, at: { x, y } }: { readonly body: Body; readonly at: Spot }) => (
  b.gone ? <path d={`M${x - 7} ${y - 7}L${x + 7} ${y + 7}M${x + 7} ${y - 7}L${x - 7} ${y + 7}`} stroke={ink("faded")} strokeWidth={2.4} strokeLinecap="round" /> : <g opacity={b.limp ? 0.4 : 1}>
    <g transform={`translate(${x - (PALM * 0.91) / 2} ${y - PALM / 2})`} color={b.role === "me" ? ink("wine") : ink("rose")}><Hand size={PALM} /></g>
    {text(x + 0.6, y + 5.4, 13, b.role === "me" ? ink("chalk") : ink("ink"), written(b).n)}
  </g>
);
/** Of the paints of a container, one that a light number can be read on. */
const PAINT = 5;
const Crate = ({ body: b, at: { x, y }, held }: { readonly body: Body; readonly at: Spot; readonly held: boolean }) => (
  <g opacity={held ? 1 : 0.55}><g transform={`translate(${x - (BOX * 1.7) / 2} ${y - BOX / 2})`}><Box i={PAINT} size={BOX} /></g>{text(x, y, 11.5, ink("chalk"), written(b).n)}</g>
);
/** A ship that is broken: the same wedge, small, in two pieces. */
const Wreck = ({ body: b, at: { x, y } }: { readonly body: Body; readonly at: Spot }) => (
  <g><path d={`M${x - 13} ${y - 7}H${x + 1}L${x - 3} ${y - 1}L${x + 1} ${y + 2}L${x - 2} ${y + 8}ZM${x + 5} ${y - 7}H${x + 14}L${x + 3} ${y + 8}L${x + 5} ${y + 1}L${x + 1.5} ${y - 2}Z`} fill={ink("steel")} stroke={ink("sheen")} strokeWidth={1.4} strokeLinejoin="round" />{text(x + 0.5, y - 1, 11.5, ink("chalk"), written(b).n, { halo: true })}</g>
);

/** New hands, as many as came. */
const Fresh = ({ n, at: { x, y } }: { readonly n: number; readonly at: Spot }) => <g><g transform={`translate(${x - (PALM * 0.91) / 2} ${y - PALM / 2})`} color={ink("gain")}><Hand size={PALM} /></g>{text(x + 0.4, y + 5.4, 13, ink("chalk"), change(n))}</g>;
/** Her blood, and what goes of it. */
const Blood = ({ n, by, at: { x, y } }: { readonly n: number; readonly by: number; readonly at: Spot }) => (
  <g><path d={`M${x} ${y - 17}C${x + 5} ${y - 9} ${x + 11} ${y - 4} ${x + 11} ${y + 3}A11 11 0 0 1 ${x - 11} ${y + 3}C${x - 11} ${y - 4} ${x - 5} ${y - 9} ${x} ${y - 17}Z`} fill={ink("blood")} />{text(x, y + 3, 13, ink("chalk"), n)}{by !== 0 && text(x + 14, y + 2, 17, by < 0 ? ink("hurt") : ink("gain"), change(by), { halo: true, from: true })}</g>
);
/** The places for her hands, as the small hands on a card have them, and how many of them are taken. */
const Places = ({ n, of }: { readonly n: number; readonly of: number }) => <g>{Array.from({ length: Math.max(n, of) }, (_, i) => <g key={i} transform={`translate(${W / 2 + (i - Math.max(n, of) / 2) * 14} ${H - 7})`} color={ink("rose")}><Hand size={13} open={i >= n} /></g>)}</g>;

/** A rib of hers, a piece of her side; and one with a wound, as deep as its number. */
const Rib = ({ body: b, at: { x, y } }: { readonly body: Body; readonly at: Spot }) => (
  <g><path d={`M${x - 27} ${y + 5}Q${x} ${y - 5} ${x + 27} ${y + 5}`} fill="none" stroke={ink("rose")} strokeWidth={8} strokeLinecap="round" />
    {b.is === "wound" && <><path d={`M${x} ${y - 21}Q${x + 23} ${y} ${x} ${y + 21}Q${x - 23} ${y} ${x} ${y - 21}Z`} fill={ink("blood")} stroke={ink("panel")} strokeWidth={2.4} />{text(x, y, 14, ink("chalk"), written(b).n)}</>}</g>
);
/** Somebody aboard, by their own face as the bar has it (asked for so by the lead, 2026-12-23). */
function Person({ who = "", at: { x, y } }: { readonly who?: string | undefined; readonly at: Spot }) {
  const id = useId().replace(/\W/g, ""), url = painted(`whole/${who}`), head = HEADS[who];
  if (url === null || head === undefined) return <g fill={ink("faded")}><circle cx={x} cy={y - 8} r={7} /><path d={`M${x - 14} ${y + 15}Q${x - 14} ${y + 2} ${x} ${y + 2}Q${x + 14} ${y + 2} ${x + 14} ${y + 15}Z`} /></g>;
  const w = (2 * FACE) / head[2];
  return <g><clipPath id={id}><circle cx={x} cy={y} r={FACE} /></clipPath><circle cx={x} cy={y} r={FACE} fill="#a9b8a4" /><image href={url} x={x - head[0] * w} y={y - head[1] * w} width={w} height={w * 4} preserveAspectRatio="xMidYMin meet" clipPath={`url(#${id})`} /></g>;
}
const FACE = 17;

/** How far from its middle an arrow leaves a thing or comes to it. */
const EDGE = { ship: SHIP.r + 3, hand: 16, box: 11, wreck: 13, rib: 14, wound: 14, person: 18 } as const;
function Arrow({ from, to, a, b, tone }: { readonly from: Body; readonly to: Body; readonly a: Spot; readonly b: Spot; readonly tone: string }) {
  const long = Math.hypot(b.x - a.x, b.y - a.y) || 1, u = { x: (b.x - a.x) / long, y: (b.y - a.y) / long };
  const p = { x: a.x + u.x * EDGE[from.is], y: a.y + u.y * EDGE[from.is] }, q = { x: b.x - u.x * (EDGE[to.is] - (to.is === "ship" ? 8 : 0)), y: b.y - u.y * (EDGE[to.is] - (to.is === "ship" ? 8 : 0)) }, k = 6;
  const head = `M${q.x - u.x * k - u.y * k * 0.7} ${q.y - u.y * k + u.x * k * 0.7}L${q.x} ${q.y}L${q.x - u.x * k + u.y * k * 0.7} ${q.y - u.y * k - u.x * k * 0.7}`;
  return <path d={`M${p.x} ${p.y}L${q.x} ${q.y}${head}`} fill="none" stroke={tone} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />;
}

function Drawing({ frame, of: most, middle, top }: { readonly frame: Frame; readonly of: number; readonly middle: boolean; /** So much of it is left out above, where in none of the three there is anything. */ readonly top: number }) {
  const { bodies, says } = frame, at = stand(frame, most, middle), of = (r: Role): Body | undefined => bodies.find((b) => b.role === r), spot = (r: Role): Spot => at.get(r) ?? { x: 0, y: 0 };
  // What a hand has on its palm is held as plainly as can be, without an arrow.
  const arrow = frame.arrow === null || of(frame.arrow[0])?.on.includes(frame.arrow[1]) && !["ship", "hand", "wound", "person"].includes(of(frame.arrow[1])?.is ?? "") ? null : frame.arrow;
  const [from, to] = arrow === null ? [] : [of(arrow[0]), of(arrow[1])], struck = (to?.hits.length ?? 0) > 0;
  // What flies at a ship is the end of a chain.
  const end = (b: Body): Body => { const next = b.on[0] === undefined || arrow?.[1] === b.on[0] ? undefined : of(b.on[0]); return next === undefined || next.is === "ship" || !struck ? b : end(next); };
  const up = (b: Body): boolean => b.is !== "hand" && b.is !== "box" && b.is !== "wreck";
  return (
    <svg viewBox={`0 ${top} ${W} ${H - top + (frame.places === null ? 0 : 8)}`} role="img" aria-label={says}>
      {bodies.flatMap((b) => b.on.map((r) => {
        const held = arrow !== null && arrow[0] === b.role && arrow[1] === r ? undefined : of(r);
        if (held === undefined) return null;
        const p = spot(b.role), q = spot(r);
        if (held.is === "box" || held.is === "wreck") return Math.abs(p.x - q.x) < 8 ? null : <path key={`${b.role}${r}`} d={`M${p.x + 6 * Math.sign(q.x - p.x)} ${p.y - 16}L${q.x - 11 * Math.sign(q.x - p.x)} ${q.y + 4}`} stroke={ink("faded")} strokeWidth={1.6} strokeLinecap="round" />;
        const r2 = held.is === "ship" ? SHIP.r + 2 : 14;
        return <path key={`${b.role}${r}`} d={up(held) ? `M${p.x} ${p.y - 16}L${q.x + (p.x - q.x) * 0.4} ${q.y + r2}` : `M${p.x + 15 * Math.sign(q.x - p.x)} ${p.y}L${q.x - 15 * Math.sign(q.x - p.x)} ${q.y}`} stroke={ink("faded")} strokeWidth={1.6} strokeLinecap="round" />;
      }))}
      {bodies.map((b) => { const p = spot(b.role); return b.is === "ship" ? <Ship key={b.role} body={b.hits.length > 0 || from === b ? { ...b, blows: [] } : b} at={p} room={most < 3 && bodies.filter((o) => written(o).ring !== null).length < 2} /> : b.is === "hand" ? <Palm key={b.role} body={b} at={p} /> : b.is === "wreck" ? <Wreck key={b.role} body={b} at={p} /> : b.is === "box" ? <Crate key={b.role} body={b} at={p} held={b.back === true || b.over !== undefined || bodies.some((h) => h.on.includes(b.role))} /> : b.is === "person" ? <Person key={b.role} who={b.who} at={p} /> : <Rib key={b.role} body={b} at={p} />; })}
      {from !== undefined && to !== undefined && <Arrow from={end(from)} to={to} a={spot(end(from).role)} b={spot(to.role)} tone={ink(!struck ? "heat" : from.is === "person" && gains(to, to.hits[0] ?? 0) ? "gain" : "hurt")} />}
      {bodies.flatMap((b) => {
        const p = beside(b, at, most, arrow === null || arrow[1] !== b.role ? null : spot(arrow[0])), all = new Set(b.hits).size === 1 && b.hits.length > 2 ? [`${change(b.hits[0] ?? 0)} ×${b.hits.length}`] : b.hits.map(change);
        return all.map((says, i) => <g key={`${b.role}${i}`}>{text(p.x, p.y + i * 17, 17, gains(b, b.hits[i] ?? 0) ? ink("gain") : ink("hurt"), says, { halo: true })}</g>);
      })}
      {frame.hands > 0 && <Fresh n={frame.hands} at={{ x: spare(at, [W - 18, 22, W / 2, W / 2 - 32, W / 2 + 32], 27), y: HOME }} />}
      {frame.blood !== null && <Blood {...frame.blood} at={{ x: spare(at, [20, W - 34, 56, W / 2], 34), y: HOME }} />}
      {frame.places !== null && <Places {...frame.places} />}
    </svg>
  );
}
/** All three, beside each other, their few words under them. */
export function Steps({ frames }: { readonly frames: readonly Frame[] | null }) {
  if (frames === null) return null;
  const of = Math.max(...frames.map(ups)), middle = frames.every(alone), top = frames.some((f) => f.bodies.some((b) => written(b).ring !== null)) ? 0 : 12;
  return <span className="hs-steps">{frames.map((f) => <span key={f.says} className="hs-step"><Drawing frame={f} of={of} middle={middle} top={top} /><b>{f.says}</b></span>)}</span>;
}
