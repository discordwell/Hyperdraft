// The Gas Toad's gas on the page (2026-12-24): over which of her blocks it lies, which it takes next, and what the blast
// would do now. As asked: "Both flames are ONE sign (flame and number), and it stands nowhere else in the game." Hers
// stands at her plate and the toad's at its own, facing each other: what the blast hits each of them for. A flame with a
// broken rim is what would happen, a filled one what this turn will do. A turn before the gas goes off by itself it lies
// thin over Wren too, with that blast's number on it.

import type { CSSProperties } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { at as place } from "../../../packages/shell/src/ui/place.ts";
import { TWICE } from "../mechanics/course/foes/toad.ts";
import { enamel } from "./enamel.ts";
import { gasNow } from "./foe-looks.ts";
import type { Listed } from "./phone/hand.tsx";
import type { Model } from "./shape.tsx";
import { INK, tone } from "./skin.tsx";
import { type CourseBox, cellAt, foesDid, pageObs } from "./table.tsx";

export type GasOn = {
  /** The toad, by its uid. */
  readonly foe: number;
  /** The blocks it lies over now, those the row as laid burns clean, and the one it spreads over after this Work. */
  readonly lies: readonly number[];
  readonly burns: readonly number[];
  readonly next: number | null;
  /** What the blast hits her for: as the row stands, or `sure`, as it will this turn. 0 with no gas. */
  readonly n: number;
  readonly sure: "card" | "itself" | null;
  /** The card or thing that sets it off. */
  readonly by: number | null;
  /** It is over Wren: it goes off by itself this turn, or after the next one for `later`. */
  readonly over: "now" | "next" | null;
  readonly later: number;
  /** The blocks it lay over when it last went off in the turn being replayed. */
  readonly went: readonly number[];
};

/** The gas as the page shows it: the row as laid while she lays it, and while its turn is replayed as far as that has come. */
export function gasOn(m: Pick<Model, "obs" | "shown" | "view">): GasOn | null {
  const turn = pageObs(m)?.turn ?? null, f = turn?.course.foes.find((x) => x.gas !== undefined);
  if (turn === null || f === undefined) return null;
  const all = turn.after.signs.filter((s) => s.foe === f.uid), did = foesDid(m), done = did.filter((s) => s.foe === f.uid), will = all.slice(done.length);
  const goes = will.find((s) => s.kind === "sparks" || s.kind === "blows"), off = did.findLastIndex((s) => s.kind === "sparks" || s.kind === "blows");
  const onBlock = (s: (typeof all)[number]): number[] => ("block" in s.on ? [s.on.block] : []);
  const before = goes === undefined ? will : will.slice(0, will.indexOf(goes));
  const said = (goes ?? before.findLast((s) => s.kind === "burns") ?? done.findLast((s) => s.n !== undefined)), looms = all.find((s) => s.kind === "looms");
  const burns = before.flatMap((s) => (s.kind === "burns" ? onBlock(s) : []));
  const lies = gasNow(f, did), spreads = will.find((s) => s.kind === "spreads");
  const gone = goes === undefined && lies.length === 0;
  return {
    foe: f.uid,
    lies,
    burns,
    next: spreads === undefined ? null : (onBlock(spreads)[0] ?? null),
    n: gone ? 0 : (said?.n ?? f.n ?? 0),
    sure: goes === undefined ? null : goes.kind === "sparks" ? "card" : "itself",
    by: goes !== undefined && "card" in goes.on ? goes.on.card : null,
    over: looms !== undefined ? "next" : f.due === 1 && off < 0 && (goes !== undefined || lies.length - burns.length === f.gas?.length) ? "now" : null,
    later: looms?.n ?? 0,
    went: off < 0 ? [] : gasNow(f, did.slice(0, off)),
  };
}

// ---- its words ----

const TITLE = { card: "This Work sets off the gas", itself: "The gas goes off by itself this turn", none: "If the gas goes off now" } as const;
/** What a flame says, pointed at or held. */
export const blastListed = (gas: GasOn, who: "her" | "toad", toad: string): Listed => ({
  glyph: "blast",
  title: TITLE[gas.sure ?? "none"],
  line: who === "her" ? `It hits you for ${gas.n}. Your Guard meets it, then your walls.` : `It hits ${toad} for ${TWICE * gas.n}, twice as hard as you.`,
  n: who === "her" ? gas.n : TWICE * gas.n,
});
const laterListed = (gas: GasOn, toad: string): Listed => ({ glyph: "blast", title: "The gas goes off by itself next turn", line: `It hits you for ${gas.later} and ${toad} for ${TWICE * gas.later}, unless a card sets it off first.`, n: gas.later });

// ---- the cloud ----

/** How far each of a cloud's columns stops short of its box, in cells: its top and its foot, uneven and the same every time. */
const TOPS = [1, 0, 0, 1, 2, 1, 1, 0, 1, 2, 2, 1], FEET = [1, 1, 0, 0, 1, 0, 1, 2, 1, 0, 0, 1];
/** A cloud's outline in a box `w` by `h`, in square steps of `c`. `ends`: which of its sides are its own, not another block's gas. */
export function cloudPath(w: number, h: number, c: number, from: number, ends: { readonly left: boolean; readonly right: boolean }): string {
  const n = Math.max(4, Math.round(w / c)), step = w / n;
  const short = (i: number): number => Math.max(ends.left ? 3 - i : 0, ends.right ? 3 - (n - 1 - i) : 0, 0);
  const top = (i: number): number => (TOPS[(from * n + i) % TOPS.length]! + short(i) * 1.5) * c, foot = (i: number): number => h - (FEET[(from * n + i) % FEET.length]! + short(i)) * c;
  const cols = Array.from({ length: n }, (_, i) => i), r = (x: number): number => Math.round(x * 10) / 10;
  return `M0 ${r(top(0))}${cols.map((i) => `V${r(top(i))}H${r((i + 1) * step)}`).join("")}${cols.toReversed().map((i) => `V${r(foot(i))}H${r(i * step)}`).join("")}Z`;
}

const svg = (w: number, h: number, body: string): string => `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="display:block;overflow:visible">${body}</svg>`;
/** One cloud. `thin`: where it is not yet, a haze with a broken edge. */
function Cloud(props: { readonly r: Rect; readonly cell: number; readonly from: number; readonly ends: { readonly left: boolean; readonly right: boolean }; readonly thin: boolean; readonly name: string; readonly style?: CSSProperties }) {
  const { r, cell, thin } = props, d = cloudPath(r.w, r.h, cell, props.from, props.ends);
  const bits = Array.from({ length: 7 }, (_, i) => { const x = ((i * 37 + props.from * 23) % 88) + 5, y = ((i * 53 + props.from * 31) % 74) + 12, s = i % 3 === 0 ? 2 : 1; return `<rect x="${Math.round((x / 100) * r.w)}" y="${Math.round((y / 100) * r.h)}" width="${s * cell * 1.6}" height="${s * cell}" fill="${tone(INK.moss, i % 2 === 0 ? 4 : -5)}" fill-opacity="${thin ? 0.3 : 0.5}"/>`; }).join("");
  const body = thin
    ? `<path d="${d}" fill="${INK.moss}" fill-opacity="0.16"/><path d="${d}" fill="none" stroke="${INK.moss}" stroke-width="${cell / 2.6}" stroke-dasharray="${cell * 1.6} ${cell * 1.2}" stroke-opacity="0.9"/>`
    : `<path d="${d}" fill="${tone(INK.moss, -6)}" fill-opacity="0.5" transform="translate(0 ${cell / 2})"/><path d="${d}" fill="${INK.moss}" fill-opacity="0.42"/>`;
  return <span data-gas={props.name} aria-hidden="true" style={{ ...place(r), pointerEvents: "none", ...props.style }} dangerouslySetInnerHTML={{ __html: svg(r.w, r.h, body + bits) }} />;
}

const GAS_CSS = `@keyframes delve-gas-comes{from{transform:translateX(28%) scaleX(.5);opacity:0}}
@keyframes delve-gas-bursts{0%{opacity:1;transform:scale(.9)}35%{opacity:.9;transform:scale(1.12)}100%{opacity:0;transform:scale(1.2)}}`;

/** The gas over her blocks, behind the cards laid on them; and, as it goes off in a replay, the blast. */
export function GasOnBlocks(props: { readonly gas: GasOn; /** The blocks of the card that sets it off. */ readonly lit: { readonly at: number; readonly width: number } | null; readonly course: CourseBox; readonly phone: boolean }) {
  const { gas, course, phone, lit } = props, out = phone ? 5 : 15, cell = phone ? 3.5 : 8;
  const came = (b: number): boolean => gas.lies.includes(b) && !gas.went.includes(b);
  const boxOf = (b: number, has: (b: number) => boolean) => {
    const r = cellAt(course, b), left = !has(b - 1), right = !has(b + 1), [l, w] = [left ? out : course.gap / 2, right ? out : course.gap / 2];
    return { r: { x: r.x - l, y: r.y - out, w: r.w + l + w, h: r.h + 2 * out }, ends: { left, right } };
  };
  const tile = (b: number, thin: boolean, has: (b: number) => boolean) => <Cloud key={`${b}-${thin}`} {...boxOf(b, has)} from={b} cell={cell} thin={thin} name={thin ? "next" : "lies"} style={gas.burns.includes(b) ? { opacity: 0.35 } : !thin && came(b) && gas.went.length > 0 ? { animation: "delve-gas-comes var(--t-slow) ease-out" } : {}} />;
  const last = gas.went.length;
  return (
    <>
      <style>{GAS_CSS}</style>
      {gas.lies.map((b) => tile(b, false, (x) => gas.lies.includes(x)))}
      {gas.next !== null && tile(gas.next, true, () => false)}
      {/* The card that sets it off, aglow all round. */}
      {lit !== null && <span data-gas="lit" data-over={lit.at} aria-hidden="true" style={{ ...place(cellAt(course, lit.at, lit.width)), borderRadius: 6, pointerEvents: "none", boxShadow: `0 0 0 ${phone ? 2 : 4}px ${INK.flame}, 0 0 ${phone ? 9 : 22}px ${phone ? 5 : 11}px ${INK.amber}` }} />}
      {gas.went.map((b) => (
        <span key={`went-${last}-${b}`} data-gas="went" aria-hidden="true" style={{ ...place(cellAt(course, b)), pointerEvents: "none", zIndex: 3, opacity: 0, background: `radial-gradient(${INK.flame} 20%, ${INK.amber} 52%, transparent 74%)`, animation: "delve-gas-bursts var(--t-slow) ease-out" }} />
      ))}
    </>
  );
}

// ---- the two flames ----

const FLAME = { desk: { h: 44, glyph: 34, px: 32, pad: 8, off: 8 }, phone: { h: 24, glyph: 18, px: 18, pad: 3, off: 3 } } as const;

/** A flame and its number: in `ink`, filled where it is `sure`, with a broken rim where it is not. */
function Flame(props: { readonly n: number; readonly ink: "rose" | "moss"; readonly sure: boolean; readonly of: string; readonly says: Listed; readonly phone: boolean; readonly style: CSSProperties }) {
  const t = FLAME[props.phone ? "phone" : "desk"], ink = INK[props.ink];
  const tip = useTip({ title: props.says.title, line: props.says.line }, { focusable: false });
  return (
    <span {...tip} data-blast={props.of} data-blast-n={props.n} data-sure={props.sure ? "" : undefined} role="img" aria-label={`${props.says.title}. ${props.says.line}`} className="display" style={{ position: "absolute", zIndex: "var(--z-live)", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: props.phone ? 1 : 4, boxSizing: "border-box", height: t.h, padding: `0 ${t.pad}px`, fontSize: t.px, lineHeight: 1, whiteSpace: "nowrap", ...(props.sure ? enamel(props.ink) : { background: "var(--plate)", color: ink, border: `${props.phone ? 1.5 : 3}px dashed ${ink}`, borderRadius: "var(--rim)" }), ...props.style }}>
      <Glyph name="blast" size={t.glyph} />
      <span>{props.n}</span>
    </span>
  );
}

/** How wide the toad's flame stands beside its plate, its gap with it. */
export function blastWidth(gas: GasOn, phone: boolean): number {
  const t = FLAME[phone ? "phone" : "desk"];
  return gas.n === 0 ? 0 : 2 * t.off + 2 * t.pad + t.glyph + String(TWICE * gas.n).length * 0.62 * t.px;
}

/** What the blast hits each of them for, each at its own plate; and the gas over Wren, a turn before it goes off by itself and in that turn. */
export function Blast(props: { readonly gas: GasOn; readonly toad: string; readonly plates: { readonly her: Rect; readonly toad: Rect }; /** Wren's figure. */ readonly wren: Rect; readonly phone: boolean }) {
  const { gas, plates, wren, phone } = props, { off } = FLAME[phone ? "phone" : "desk"];
  const mid = (r: Rect): number => r.y + (phone ? r.h / 2 : Math.min(r.h, 40) / 2);
  const out = phone ? 6 : 18, cloud = { x: wren.x - out, y: wren.y - out / 2, w: wren.w + 2 * out, h: wren.h + out / 2 };
  return (
    <>
      {gas.over !== null && <Cloud r={cloud} cell={phone ? 3.5 : 8} from={0} ends={{ left: true, right: true }} thin={gas.over === "next"} name={gas.over === "next" ? "her-next" : "her"} style={{ zIndex: 1 }} />}
      {gas.over === "next" && gas.later > 0 && <Flame n={gas.later} ink="rose" sure={false} of="later" says={laterListed(gas, props.toad)} phone={phone} style={{ left: wren.x + wren.w / 2, top: wren.y + wren.h * 0.4, transform: "translate(-50%, -50%)", opacity: 0.86 }} />}
      {gas.n > 0 && <Flame n={gas.n} ink="rose" sure={gas.sure !== null} of="her" says={blastListed(gas, "her", props.toad)} phone={phone} style={{ left: plates.her.x + plates.her.w + off, top: mid(plates.her), transform: "translateY(-50%)" }} />}
      {gas.n > 0 && <Flame n={TWICE * gas.n} ink="moss" sure={gas.sure !== null} of="toad" says={blastListed(gas, "toad", props.toad)} phone={phone} style={{ left: plates.toad.x - off, top: mid(plates.toad), transform: "translate(-100%, -50%)" }} />}
    </>
  );
}
