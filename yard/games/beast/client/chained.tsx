// SCP-2317 in the open cage (2026-12-24, asked for so; mechanics/cage/foes/scp_2317.ts): it stands up out of it, further
// with every chain that comes off, and what holds it are the chains between its crown and the cage's top rail, each with
// a lock on the rail. The next to come off has the only pink lock, and on it what its push grows by. Its push stands on
// the cage's plate, where every door's does.
//
// It stands where the cage does and nowhere in the row (table.tsx `rosterOf`), so all of it is drawn here. The body is a
// dark cut-out until its figure is painted; the shape and the measures are the sketch's, in a desk's pixels from the
// middle of the rail.

import { useEffect, useId, useRef, useState } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { CHAINS } from "../mechanics/cage/foes/scp_2317.ts";
import { numberWord } from "../mechanics/cage/words.ts";
import { useMoves, usePace } from "./door.tsx";
import { useSaid } from "./phone/words.tsx";
import type { CageThing, CageView, Model } from "./shape.tsx";
import { CAGE_BODY } from "./shares.ts";
import { PALETTE } from "./skin/palette.ts";
import { sprungNow } from "./table.tsx";
import { SPRINGS } from "./unlocks.ts";

export type Chained = CageThing & { /** It is on its way back down, as the last door shuts. */ readonly goes?: true; /** What it does this moment of a replay (`CageTold.heaves`). */ readonly heaves?: { readonly does: "pushes" | "hits"; readonly at: number }; readonly foe: { readonly chains: { readonly off: number; readonly of: number; readonly each: number } } };

/** Who stands in the cage on chains, or null. */
export const chainedIn = (cage: Pick<CageView, "things"> | null): Chained | null => (cage?.things.find((x): x is Chained => x.foe?.chains !== undefined) ?? null);

/** The same as the page shows it now: in a replay with the chains told off since the step began, and with all of them as it comes in. */
export function chainedNow(m: Pick<Model, "obs" | "shown" | "told">, cage: Pick<CageView, "things"> | null): Chained | null {
  const x = chainedIn(cage), { off, of, each } = x?.foe.chains ?? { off: 0, of: 0, each: 0 };
  if (x === null || (m.shown?.turn ?? null) === null) return x;
  const stood = m.shown!.turn!.cage.things.some((t) => t.uid === x.uid), now = Math.min(of, (stood ? off : 0) + (m.told?.loosened ?? 0));
  // The door that shuts the Doorman in is the one it goes back behind.
  const goes = stood && m.told?.shut !== undefined, heaves = m.told?.heaves;
  return now === off && !goes && heaves === undefined ? x : { ...x, push: now * each, ...(goes ? { goes } : heaves === undefined ? {} : { heaves }), foe: { ...x.foe, chains: { off: now, of, each } } };
}

/** What it says when pointed at. */
export function chainedSays(x: Chained): TipWords {
  const { off, of, each } = x.foe.chains;
  const on = off >= of ? `All ${numberWord(of)} chains are off it, and it pushes ${x.push} on your bars.` : `It pushes ${x.push} on your bars now, and ${(off + 1) * each} next turn: each turn one of its chains comes off.`;
  return { title: x.name, line: `${on} No door shuts it in. Shut the Doorman in, and it goes back behind his door.` };
}

/** Wide of the cage's body in the sketch, and how far it stands over the rail with none of its chains off, one, two and so on. */
const BODY = 250, RISES = [93, 121, 151, 180, 209, 237, 264, 291] as const;
/** What stands on its crown, over it. */
const TOPS = 42;
/** Chain and lock by the place from the left at which each comes off: the outer ones first. */
const ORDER = [0, 6, 1, 5, 2, 4, 3] as const;
const APART = 30;
const WIDE = 170;

type Stood = { readonly k: number; readonly x: number; readonly y: number; readonly rise: number };
/** Where it stands: the middle of the cage's rail, how large, and how far up in its own pixels, as far as `top` lets it. */
function stoodAt(cage: Rect, top: number, off: number): Stood {
  const k = (cage.w * CAGE_BODY) / BODY;
  return { k, x: cage.x + (cage.w * CAGE_BODY) / 2, y: cage.y, rise: Math.min(RISES[Math.min(off, RISES.length - 1)]!, (cage.y - top) / k - TOPS) };
}

/** The box of all that is seen of it, the cage's inside with it. */
export function chainedBox(cage: Rect, top: number, x: Chained): Rect {
  const s = stoodAt(cage, top, x.foe.chains.off), high = (s.rise + TOPS) * s.k;
  return { x: s.x - 153 * s.k, y: s.y - high, w: 306 * s.k, h: high + cage.h };
}

/** A closed line through points, or an open one. */
function smooth(pts: readonly (readonly [number, number])[], closed: boolean): string {
  const n = pts.length, at = (i: number) => (closed ? pts[(i + n) % n]! : pts[Math.min(Math.max(i, 0), n - 1)]!);
  let d = `M${pts[0]![0]} ${pts[0]![1]}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`;
  }
  return closed ? `${d}Z` : d;
}
const HEAD = smooth([[-126, 8], [-60, 1], [20, -1], [98, -7], [140, -6], [153, 12], [149, 40], [133, 60], [127, 92], [134, 132], [128, 172], [106, 206], [52, 222], [-18, 224], [-82, 214], [-120, 182], [-131, 136], [-125, 94], [-131, 62], [-149, 44], [-153, 18]], true);
const POSTS = [0, 1, 2, 3, 4, 5, 6].map((i) => `M${(i - 3) * APART} 6l${i % 2 === 1 ? -3 : 3} -22`).join("");
const [DARK, FAINT, PALE] = [PALETTE.ink, PALETTE.steelDark, PALETTE.paper];

const RISE_CSS = `@keyframes beast-rises-in { from { transform: translateY(30px); } }
@keyframes beast-chain-falls { 0% { opacity: 1; transform: none; } 30% { opacity: 1; } 100% { opacity: 0; transform: translateY(150px); } }`;
/** How long it takes to come up, and further up with each chain that comes off. */
export const RISE_MS = 620;

/**
 * Its body, under the cage's bars. `strains`: it leans on bars too few for it. `beside`: somebody else is in the cage, whom
 * the stage draws under this page, so in there it is dark round him and not over him.
 */
export function ChainedBody(props: { readonly x: Chained; readonly cage: Rect; /** How high it may reach. */ readonly top: number; readonly strains: boolean; readonly beside: boolean }) {
  const { cage, top, x } = props, moves = useMoves();
  const { k, x: mid, y, rise: stands } = stoodAt(cage, top, x.foe.chains.off), rise = x.goes === true ? -BODY : stands;
  const up = RISES.at(-1)! + TOPS + 20, down = cage.h / k - 6;
  const [over, round] = [useId(), useId()];
  const goes = moves ? { transition: `transform ${RISE_MS}ms cubic-bezier(.3, 1.5, .5, 1)` } : {};
  return (
    <div data-chained-body="" aria-hidden="true" style={{ position: "absolute", left: mid - WIDE * k, top: y - up * k, width: 2 * WIDE * k, height: (up + down) * k, overflow: "hidden", zIndex: 1, pointerEvents: "none" }}>
      <style>{RISE_CSS}</style>
      <svg width={2 * WIDE * k} height={(up + down) * k} viewBox={`${-WIDE} ${-up} ${2 * WIDE} ${up + down}`} style={{ display: "block", overflow: "visible" }}>
        <defs>
          <clipPath id={over}>
            <rect x={-WIDE} y={-up} width={2 * WIDE} height={up} />
          </clipPath>
          <linearGradient id={round}>
            {[[0, 1], [0.12, 0.9], [0.38, 0], [0.62, 0], [0.88, 0.9], [1, 1]].map(([at, o]) => (
              <stop key={at} offset={at} stopColor={DARK} stopOpacity={o} />
            ))}
          </linearGradient>
        </defs>
        <g clipPath={props.beside ? `url(#${over})` : undefined}>
          <g style={{ transform: `rotate(${props.strains ? -3.5 : 0}deg)`, ...goes }}>
            <g style={{ transform: `translateY(${-rise}px)`, ...goes, ...(moves ? { animation: `beast-rises-in ${RISE_MS}ms` } : {}) }}>
              <path d="M-104 185H104L114 260V640H-114V260Z" fill={DARK} />
              <path d={HEAD} fill={DARK} />
              <path d={`${POSTS}M100 0v-40h24v40`} fill={DARK} stroke={DARK} strokeWidth={5} strokeLinecap="round" />
              <path d="M106 -3v-32h7v32Z" fill={PALE} />
              {[-76, 76].map((ex) => (
                <g key={ex}>
                  <ellipse cx={ex} cy={76} rx={10} ry={8} fill={PALE} />
                  <circle cx={ex - 4} cy={76} r={4.4} fill={DARK} />
                </g>
              ))}
              <path d={[smooth([[-93, 64], [-76, 61], [-59, 66]], false), smooth([[59, 64], [76, 61], [93, 66]], false), "M-20 126l6 8M14 134l6 -8", smooth([[-92, 166], [-40, 173], [30, 170], [96, 160]], false), ...[0, 22, 44].map((d) => smooth([[-88, 244 + d], [0, 254 + d], [90, 242 + d]], false))].join("")} fill="none" stroke={FAINT} strokeWidth={2.6} strokeLinecap="round" />
            </g>
          </g>
        </g>
        {props.beside && <rect x={-112} width={224} height={down} fill={`url(#${round})`} />}
      </svg>
    </div>
  );
}

/** A chain from its crown down to the rail, `up` over it, with as much more under it as its rise will pull out. */
function Chain(props: { readonly at: number; readonly up: number }) {
  const d = `M${props.at} ${-props.up}V20`;
  return (
    <>
      <path d={d} stroke={PALE} strokeWidth={8.6} strokeLinecap="round" />
      <path d={d} stroke={DARK} strokeWidth={5.6} strokeDasharray="5.5 6.5" strokeLinecap="round" />
      <path d={d} stroke={DARK} strokeWidth={1.5} />
    </>
  );
}

/** A lock on the rail: shut and pale, the next one pink, and one that is off dark with its shackle up. */
function Lock(props: { readonly at: number; readonly is: "on" | "next" | "off" }) {
  const { at, is } = props;
  return (
    <g data-lock={is}>
      <path d={is === "off" ? `M${at - 5} -9v-3a5 5 0 0 1 10 0` : `M${at - 5} -2v-4a5 5 0 0 1 10 0v4`} fill="none" stroke={DARK} strokeWidth={3} strokeLinecap="round" />
      <rect x={at - 9} y={-3} width={18} height={20} rx={3} fill={is === "next" ? PALETTE.pink : is === "on" ? PALE : FAINT} stroke={DARK} strokeWidth={is === "off" ? 1.5 : 3} />
    </g>
  );
}

/** How long a chain that has come off falls. */
const FALLS_MS = 760;
/** How many of its chains have come off just now, while they fall. */
function useFallen(off: number): number {
  const was = useRef(off);
  const [fell, setFell] = useState(0);
  useEffect(() => {
    const by = off - was.current;
    was.current = off;
    setFell(Math.max(0, by));
    if (by <= 0) return;
    const t = setTimeout(() => setFell(0), FALLS_MS);
    return () => clearTimeout(t);
  }, [off]);
  return fell;
}

/** Its chains, over the cage's bars, and on the next lock what its push grows by as that comes off. */
export function Chains(props: { readonly x: Chained; readonly cage: Rect; /** How high it may reach. */ readonly top: number; /** The size of the number at a desk. */ readonly u: number }) {
  const { cage, top, x } = props, moves = useMoves();
  const { off, of, each } = x.foe.chains;
  const { k, x: mid, y, rise } = stoodAt(cage, top, off);
  const fell = useFallen(off);
  const spot = (i: number): number => (ORDER[i]! - 3) * APART;
  const up = RISES.at(-1)! + 20, down = 60;
  const tip = useSaid({ title: "The next chain", line: `It comes off as your next turn starts, and ${x.name} pushes ${each} harder.` }, { focusable: false });
  const px = Math.max(13, 16 * props.u), wide = px * 1.9, high = px * 1.35;
  return (
    <>
      <svg data-chains={String(of - off)} aria-hidden="true" width={2 * WIDE * k} height={(up + down) * k} viewBox={`${-WIDE} ${-up} ${2 * WIDE} ${up + down}`} style={{ position: "absolute", left: mid - WIDE * k, top: y - up * k, overflow: "visible", zIndex: 1, pointerEvents: "none" }}>
        <g fill="none">
          {Array.from({ length: of }, (_, i) => i).slice(off).map((i) => <Chain key={i} at={spot(i)} up={rise - 3} />)}
          {moves && fell > 0 && <g style={{ animation: `beast-chain-falls ${FALLS_MS}ms ease-in both` }}>{Array.from({ length: fell }, (_, i) => off - 1 - i).map((i) => <Chain key={i} at={spot(i)} up={rise - 40} />)}</g>}
        </g>
        {Array.from({ length: of }, (_, i) => i).map((i) => <Lock key={i} at={spot(i)} is={i < off ? "off" : i === off ? "next" : "on"} />)}
      </svg>
      {off < of && (
        <span {...tip} data-next-chain={String(each)} role="img" aria-label={`The next chain: ${x.name} pushes ${each} harder`} className="display" style={{ position: "absolute", left: mid + spot(off) * k - wide / 2, top: y + 7 * k - high / 2, width: wide, height: high, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 4, border: `2px solid ${DARK}`, boxSizing: "border-box", background: PALETTE.pink, color: PALE, fontSize: px, lineHeight: 1, zIndex: "var(--z-live)" }}>
          +{each}
        </span>
      )}
    </>
  );
}

const SPRUNG_CSS = `@keyframes beast-lock-shut { to { visibility: hidden; } } @keyframes beast-lock-open { from { visibility: hidden; } }`;
/**
 * Its locks once the Doorman is shut in for good (table.tsx `sprungNow`; 2026-12-24, as asked: "the seven locks are open for
 * good"): one after another they spring open along the rail as the door lands, the chains still on them fall, and there
 * they hang; as that cage is carried off they come down on the open one's. `x`: it, while its going is told.
 */
export function Sprung(props: { readonly m: Model; readonly x: Chained | null; readonly cage: Rect; /** How high it may reach. */ readonly top: number }) {
  const { cage, top, x } = props, now = sprungNow(props.m), moves = useMoves(), pace = usePace();
  if (now === null) return null;
  const { of } = CHAINS, on = x?.foe.chains.off ?? of, { k, x: mid, y, rise } = stoodAt(cage, top, on);
  const springs = moves && now === "now", spot = (i: number): number => (ORDER[i]! - 3) * APART;
  const at = (i: number): number => pace * (SPRINGS.after + SPRINGS.next * (i - on));
  const up = RISES.at(-1)! + 20, down = 160;
  return (
    <svg data-sprung={String(of)} aria-hidden="true" width={2 * WIDE * k} height={(up + down) * k} viewBox={`${-WIDE} ${-up} ${2 * WIDE} ${up + down}`} style={{ position: "absolute", left: mid - WIDE * k, top: y - up * k, overflow: "visible", zIndex: 1, pointerEvents: "none", ...(moves && now === "since" ? { transition: `top ${pace * 160}ms ease-in` } : {}) }}>
      {springs && <style>{RISE_CSS + SPRUNG_CSS}</style>}
      {Array.from({ length: of }, (_, i) => (springs && i >= on ? (
        <g key={i}>
          <g fill="none" style={{ animation: `beast-chain-falls ${pace * FALLS_MS}ms ease-in ${at(i)}ms both` }}><Chain at={spot(i)} up={rise - 40} /></g>
          <g style={{ animation: `beast-lock-shut 1ms ${at(i)}ms both` }}><Lock at={spot(i)} is="on" /></g>
          <g style={{ animation: `beast-lock-open 1ms ${at(i)}ms both` }}><Lock at={spot(i)} is="off" /></g>
        </g>
      ) : <Lock key={i} at={spot(i)} is="off" />))}
    </svg>
  );
}

/** Where all of it is pointed at, but for the cage under it, which says the same (fight.tsx `OpenCage`). */
export function ChainedSpot(props: { readonly x: Chained; readonly cage: Rect; readonly top: number }) {
  const box = chainedBox(props.cage, props.top, props.x);
  const tip = useSaid(chainedSays(props.x), { focusable: false });
  return <div {...tip} data-chained={String(props.x.uid)} role="img" aria-label={props.x.name} style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: props.cage.y - box.y, zIndex: 1 }} />;
}
