// SCP-2317 in the open cage (2026-12-24, asked for so; mechanics/cage/foes/scp_2317.ts): it stands up out of it, further
// with every chain that comes off, and what holds it are the chains between its crown and the cage's top rail, each with
// a lock on the rail. The next to come off has the only pink lock, and under it what its push grows by. Its push stands on
// the cage's plate, where every door's does.
//
// It stands where the cage does and nowhere in the row (table.tsx `rosterOf`). Its figure is the stage's (skin/scp_2317.ts;
// `huge` says how it stands), its chains over the rail too. What is fixed to the cage is drawn here, over the bars: the
// locks, what is slack of the chains, and its fingers round the posts. Where the page has no 3D the body is a dark
// cut-out. The measures are the sketch's, in a desk's pixels from the middle of the rail.

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { useOwnStage } from "../../../packages/shell/src/cinema/available.ts";
import { useStill } from "../../../packages/shell/src/cinema/use-still.ts";
import type { Rect, StageFigure } from "../../../packages/shell/src/game.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { CHAINS, looseLock } from "../mechanics/cage/foes/scp_2317.ts";
import type { FoeState } from "../mechanics/types.ts";
import { numberWord } from "../mechanics/cage/words.ts";
import { cageOf } from "./card-now.ts";
import { STANDS, useMoves, usePace } from "./door.tsx";
import { useSaid } from "./phone/words.tsx";
import type { CageThing, CageView, Model } from "./shape.tsx";
import { CAGE_BODY } from "./shares.ts";
import { CRUMB, HIGH, SPRUNG, type Chains2317 } from "./skin/chains-now.ts";
import { HUGE_HAND, HUGE_ONE } from "./skin/names.ts";
import { PALETTE } from "./skin/palette.ts";
import { trophies } from "./skin/site.tsx";
import { CHAINED_COMES, SPRINGS } from "./unlocks.ts";

export type Chained = CageThing & { /** It is on its way back down, as the last door shuts. */ readonly goes?: true; /** What it does this moment of a replay (`CageTold.heaves`). */ readonly heaves?: { readonly does: "pushes" | "hits"; readonly at: number }; /** The lock the Doorman has thrown in this replay (`CageTold.threw`), by when its chain came off, and whether it is gone from the floor. */ readonly flies?: { readonly by: number; readonly lock: number; readonly gone: boolean }; readonly foe: { readonly chains: NonNullable<FoeState["chains"]> } };

/** Who stands in the cage on chains, or null. */
export const chainedIn = (cage: Pick<CageView, "things"> | null): Chained | null => (cage?.things.find((x): x is Chained => x.foe?.chains !== undefined) ?? null);

/**
 * What it pushes with at `off` chains off, in a replay: as the newest view has it there, or as the page's own view tells of its next chain, with all
 * that a trophy takes off a push. Regression (a reader, 2026-12-26): each chain added its whole number as it came off, and the
 * count fell back once the step was told.
 */
export function pushWith(x: Chained, off: number, newest: Chained | null): number {
  const { chains } = x.foe;
  if (off === chains.off) return x.push;
  if (newest?.foe.chains.off === off) return newest.push;
  return off === chains.off + 1 && x.nextChain !== undefined ? x.nextChain.push : off * chains.each;
}

/** The same as the page shows it now: in a replay with the chains told off since the step began, and with all of them as it comes in; null till the Doorman has changed and is on his way to his place. */
export function chainedNow(m: Pick<Model, "obs" | "shown" | "told">, cage: Pick<CageView, "things"> | null): Chained | null {
  const x = chainedIn(cage), { off, of, each } = x?.foe.chains ?? { off: 0, of: 0, each: 0 };
  if (x === null || (m.shown?.turn ?? null) === null) return x;
  if (m.told?.gate === "open" || m.told?.gate === "changes") return null;
  const was = chainedIn(m.shown!.turn!.cage)?.foe.chains, stood = m.shown!.turn!.cage.things.some((t) => t.uid === x.uid), now = Math.min(of, (stood ? off : 0) + (m.told?.loosened ?? 0));
  // The door that shuts the Doorman in is the one it goes back behind.
  const goes = stood && m.told?.shut !== undefined, heaves = m.told?.heaves;
  // The lock he throws is off the rail from then on.
  const lock = m.told?.threw === undefined || was === undefined ? null : looseLock(was), flies = lock === null ? {} : { flies: { by: m.told!.threw!.foe, lock, gone: m.told!.threw!.gone === true } };
  const thrown = [...(was?.thrown ?? []), ...(lock === null ? [] : [lock])];
  if (now === off && !goes && heaves === undefined && lock === null) return x;
  const newest = chainedIn(cageOf(m.obs)), { nextChain, ...it } = x, next = now === off ? nextChain : newest?.foe.chains.off === now ? newest.nextChain : undefined;
  return { ...it, push: pushWith(x, now, newest), ...(next === undefined ? {} : { nextChain: next }), ...flies, ...(goes ? { goes } : heaves === undefined ? {} : { heaves }), foe: { ...x.foe, chains: { off: now, of, each, thrown } } };
}

/** Whether the Doorman is on his way out of his cell to his place, and it comes up after him (unlocks.ts `CHAINED_COMES`). */
export const comesUp = (m: Pick<Model, "told">): boolean => m.told?.gate === "free";

/** What it says when pointed at. Regression (a reader, 2026-12-26): next turn's push was a whole chain more, whatever a trophy takes off it. */
export function chainedSays(x: Chained): TipWords {
  const { off, of } = x.foe.chains, next = x.nextChain === undefined ? "" : `, and ${x.nextChain.push} next turn`;
  const on = off >= of ? `All ${numberWord(of)} chains are off it, and it pushes ${x.push} on your bars.` : `It pushes ${x.push} on your bars now${next}: each turn one of its chains comes off.`;
  return { title: x.name, line: `${on} No door shuts it in. Shut the Doorman in, and it goes back behind his door.` };
}

/** Wide of the cage's body in the sketch, and how far it stands over the rail with none of its chains off, one, two and so on. */
const BODY = 250, RISES = [93, 121, 151, 180, 209, 237, 264, 291] as const;
/** What stands on its crown, over it. */
const TOPS = 52;
/** How far it stands over the rail of a cage that is as high as the Doorman in it, its head bowed: its look, and its mouth, are still over it (asked for so, 2026-12-24). */
const BOWED = 166;
const APART = 30;
const WIDE = 170;

type Stood = { readonly k: number; readonly x: number; readonly y: number; readonly rise: number };
/** Where it stands: the middle of the cage's rail, how large, and how far up in its own pixels, as far as `top` lets it, and somebody `beside` it in there. */
function stoodAt(cage: Rect, top: number, off: number, beside: boolean): Stood {
  const k = (cage.w * CAGE_BODY) / BODY;
  return { k, x: cage.x + (cage.w * CAGE_BODY) / 2, y: cage.y, rise: Math.min(RISES[Math.min(off, RISES.length - 1)]!, (cage.y - top) / k - TOPS, beside ? BOWED : Infinity) };
}

/** The box of all that is seen of it, the cage's inside with it. */
export function chainedBox(cage: Rect, top: number, x: Chained, beside: boolean): Rect {
  const s = stoodAt(cage, top, x.foe.chains.off, beside), high = (s.rise + TOPS) * s.k;
  return { x: s.x - 153 * s.k, y: s.y - high, w: 306 * s.k, h: high + cage.h };
}

/** Its figures on the stage, whose own place on the page is `at`, and how they stand: it, and the hand it hits with, which has its feet under all the stage shows. */
export function huge(x: Chained, cage: Rect, top: number, is: { readonly strains: boolean; readonly beside: boolean; readonly comes: boolean }, at: Rect): { readonly it: StageFigure; readonly hand: StageFigure; readonly chains: Chains2317 } {
  const { off, of } = x.foe.chains, { k, x: mid, y, rise } = stoodAt(cage, top, off, is.beside), under = at.y + at.h + 2 * CRUMB * k;
  const one = (id: string, art: string, foot: number, height: number): StageFigure => ({ id, art, faces: "left", feet: { x: mid - at.x, y: foot - at.y }, height: height * k, weight: "heavy", kind: "bystander", dark: false });
  return {
    it: one("huge", HUGE_ONE, cage.y + cage.h, HIGH),
    hand: one("huge:hand", HUGE_HAND, under, CRUMB),
    chains: { off, of, rise, deep: cage.h / k, low: (under - y) / k, strains: is.strains, bows: is.beside && RISES[off]! > BOWED, heaves: x.heaves?.does ?? null, goes: x.goes === true, comes: is.comes },
  };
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

const RISE_CSS = `@keyframes beast-rises-in { from { transform: translateY(var(--under)); } }
@keyframes beast-chain-falls { 0% { opacity: 1; transform: none; } 30% { opacity: 1; } 100% { opacity: 0; transform: translateY(150px); } }`;
/** How long it takes to come up, and further up with each chain that comes off. */
const RISE_MS = 620;

/**
 * Its body, under the cage's bars. `strains`: it leans on bars too few for it. `beside`: somebody else is in the cage, whom
 * the stage draws under this page, so in there it is dark round him and not over him. `comes`: as it is first drawn, whether it comes up after the Doorman.
 */
export function ChainedBody(props: { readonly x: Chained; readonly cage: Rect; /** How high it may reach. */ readonly top: number; readonly strains: boolean; readonly beside: boolean; readonly comes: boolean }) {
  const { cage, top, x } = props, moves = useMoves(), pace = usePace(), [after] = useState(props.comes);
  const { k, x: mid, y, rise: stands } = stoodAt(cage, top, x.foe.chains.off, props.beside), rise = x.goes === true ? -BODY : stands;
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
            <g style={{ transform: `translateY(${-rise}px)`, ...goes, ...(moves ? ({ "--under": after ? `${down + TOPS}px` : "30px", animation: `beast-rises-in ${RISE_MS}ms ${after ? pace * CHAINED_COMES.after : 0}ms backwards` } as CSSProperties) : {}) }}>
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

type LockIs = "on" | "next" | "off";
/** A lock on the rail where the page has no 3D: shut and pale, the next one pink, and one that is off dark with its shackle up. */
function Lock(props: { readonly is: LockIs }) {
  const { is } = props;
  return (
    <>
      <path d={is === "off" ? "M-5 -12v-3a5 5 0 0 1 10 0" : "M-5 -8v-6a5 5 0 0 1 10 0v6"} fill="none" stroke={DARK} strokeWidth={3} strokeLinecap="round" />
      <rect x={-12.5} y={-10} width={25} height={21} rx={3} fill={is === "next" ? PALETTE.pink : is === "on" ? PALE : FAINT} stroke={DARK} strokeWidth={is === "off" ? 1.5 : 3} />
    </>
  );
}

/** The pictures of what is fixed to the cage (skin/chain_things.ts): each a square this wide in its own measure, its middle so far over where it is put. */
export const PICTURES = {
  "chain/lock": { side: 64.4, over: 12.6 },
  "chain/next": { side: 64.4, over: 12.6 },
  "chain/open": { side: 79.8, over: 20.1 },
  "chain/loop": { side: 108.2, over: -1.1 },
} as const;
const LOCKS = { on: "chain/lock", next: "chain/next", off: "chain/open" } as const satisfies Readonly<Record<LockIs, keyof typeof PICTURES>>;

/** One of them, `big` times its own measure, at a point of the page. Its place is kept empty until it is there. */
function Fixed(props: { readonly thing: keyof typeof PICTURES; readonly big: number; readonly x: number; readonly y: number }) {
  const { thing, big } = props, still = useStill(trophies, thing), { side, over } = PICTURES[thing], w = side * big;
  if (still === "none" || still === "waiting") return null;
  return <img alt="" draggable={false} src={still.url} style={{ position: "absolute", left: props.x - w / 2, top: props.y - over * big - w / 2, width: w, height: w, maxWidth: "none" }} />;
}

/** How far the open cage's bars are bent (door.tsx `CageBars`): `tight`, too few for what is in it; `burst`, they gave. */
export const cageBow = (tight: boolean, burst: boolean): number => (burst ? STANDS.burst : tight ? STANDS.tight : STANDS.whole).bow;

/** How far under the rail's top a lock has its middle, how wide its body is, and how wide the picture's is. */
const LOCK_AT = 22, LOCK_W = 26, LOCK_DRAWN = 44;
/**
 * A lock whose chain is off hangs loose from the rail: lower by its open shackle, and turned a little the way that is open,
 * so none lies on the next (asked for so with its paler body, 2026-12-24): those still shut are counted at one look.
 */
const LOOSE = { lower: 8.9, turned: [10, 14, 8, 12, 9, 15, 11] } as const;
/** Where along the rail the lock of a chain is, from the rail's middle, by when that chain comes off. */
const spot = (i: number): number => (SPRUNG[i]! - 3) * APART;
/** How one hangs, on a cage `k` times the sketch's. */
const hangs = (is: LockIs, i: number, k: number) => ({ transformOrigin: `0 ${-(LOCK_AT + LOOSE.lower) * k}px`, transform: `rotate(${is === "off" ? LOOSE.turned[i]! : 0}deg)` });
export function LockDrawn(props: { readonly is: LockIs; readonly k: number; readonly theatre: boolean }) {
  const { is, k } = props;
  return props.theatre ? <Fixed thing={LOCKS[is]} big={(LOCK_W * k) / LOCK_DRAWN} x={0} y={0} /> : <svg width={2} height={2} viewBox="0 0 2 2" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}><g transform={`scale(${(LOCK_W * k) / 25})`}><Lock is={is} /></g></svg>;
}

/** Where on the page the middle of a lock whose chain is off hangs, on bars bent so far (`cageBow`), how it is turned, in degrees, and how large the cage is for it. */
export function lockHangs(cage: Rect, i: number, bow: number): { readonly x: number; readonly y: number; readonly turn: number; readonly k: number } {
  const { k, x, y } = stoodAt(cage, 0, 0, false), turn = LOOSE.turned[i]!, long = (LOCK_AT + LOOSE.lower) * k, a = (turn * Math.PI) / 180;
  return { x: x + spot(i) * k - long * Math.sin(a), y: railAt(cage, i, bow) + long * Math.cos(a), turn, k };
}
/** The rail goes up in its middle as the bars bend (skin/cage.ts). */
const railAt = (cage: Rect, i: number, bow: number): number => cage.y - bow * cage.h * 0.4 * (0.25 - (spot(i) / BODY) ** 2);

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

/**
 * What holds it, fixed to the cage and over its bars: a lock on the rail for each chain, shut, and open and loose once that
 * is off; under the next one, the only pink, what its push grows by; and a loop of each chain, as much as is slack of it until its turn
 * comes. `bow`: how far the bars are bent
 * (door.tsx). With no 3D the chains over the rail are here too.
 *
 * `opens`: the door has just shut the Doorman in for good (table.tsx `sprungNow`; 2026-12-24, as asked: "the seven locks are
 * open for good"). The locks still shut spring open one after another, and their chains fall. `comes`: it is on its way up, and they are seen once it is over the rail.
 */
export function Chains(props: { readonly x: Chained; readonly opens: boolean; readonly cage: Rect; /** How high it may reach. */ readonly top: number; /** The size of the number at a desk. */ readonly u: number; readonly theatre: boolean; readonly beside: boolean; readonly bow: number; readonly comes: boolean }) {
  const { cage, top, x, theatre, bow, opens } = props, moves = useMoves(), pace = usePace();
  const { off: were, of, each, thrown = [] } = x.foe.chains, off = opens ? of : were, adds = x.nextChain?.adds ?? each;
  const { k, x: mid, y, rise } = stoodAt(cage, top, were, props.beside);
  const fell = useFallen(were);
  /** How long after the slam each of the last ones springs open. */
  const at = (i: number): number => pace * (SPRINGS.after + SPRINGS.next * (i - were));
  const up = RISES.at(-1)! + 20, down = 60;
  const tip = useSaid({ title: "The next chain", line: `It comes off as your next turn starts, and ${x.name} pushes ${adds} harder.` }, { focusable: false });
  const px = Math.max(13, 16 * props.u);
  const isOf = (i: number): LockIs => (i < off ? "off" : i === off ? "next" : "on");
  const lockY = (i: number): number => railAt(cage, i, bow) + (LOCK_AT + (i < off ? LOOSE.lower : 0)) * k;
  // The number under the next lock, as wide as its figures: at an end of the rail it goes no further out than the lock does.
  const sign = { w: px * 1.6, h: px * 1.2 }, signX = Math.max(-1, Math.min(1, spot(off) / (3 * APART))) * Math.max(0, (sign.w - LOCK_W * k) / 2);
  return (
    <div style={moves && props.comes ? { animation: `beast-lock-open 1ms ${pace * (CHAINED_COMES.after + CHAINED_COMES.locks)}ms both` } : undefined}>
      {!theatre && (
        <svg aria-hidden="true" width={2 * WIDE * k} height={(up + down) * k} viewBox={`${-WIDE} ${-up} ${2 * WIDE} ${up + down}`} style={{ position: "absolute", left: mid - WIDE * k, top: y - up * k, overflow: "visible", zIndex: 1, pointerEvents: "none" }}>
          <g fill="none">
            {Array.from({ length: of }, (_, i) => i).slice(off).map((i) => <Chain key={i} at={spot(i)} up={rise - 3} />)}
            {moves && fell > 0 && <g style={{ animation: `beast-chain-falls ${FALLS_MS}ms ease-in both` }}>{Array.from({ length: fell }, (_, i) => were - 1 - i).map((i) => <Chain key={i} at={spot(i)} up={rise - 40} />)}</g>}
            {moves && opens && Array.from({ length: of }, (_, i) => i).slice(were).map((i) => <g key={i} style={{ animation: `beast-chain-falls ${pace * FALLS_MS}ms ease-in ${at(i)}ms both` }}><Chain at={spot(i)} up={rise - 40} /></g>)}
          </g>
        </svg>
      )}
      <div data-chains={String(of - off)} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, zIndex: 1, pointerEvents: "none" }}>
        <style>{HOLDS_CSS}</style>
        {theatre && Array.from({ length: of }, (_, i) => i).slice(off + 1).map((i) => {
          const slack = ((RISES[i]! - RISES[off]!) / 2) * k, w = PICTURES["chain/loop"].side * k;
          return (
            <div key={`loop-${i}`} style={{ position: "absolute", left: mid + spot(i) * k - w / 2, top: lockY(i), width: w, height: slack + 6 * k, overflow: "hidden", ...(moves ? { transition: `height ${RISE_MS}ms` } : {}) }}>
              <div style={{ position: "absolute", left: 0, bottom: 0, width: w, height: 54 * k }}>
                <Fixed thing="chain/loop" big={k} x={w / 2} y={0} />
              </div>
            </div>
          );
        })}
        {Array.from({ length: of }, (_, i) => i).filter((i) => !thrown.includes(i)).map((i) => {
          const is = isOf(i), just = moves && i >= were - fell && i < were, now = moves && opens && i >= were, after = now ? ` ${at(i)}ms` : "";
          return (
            <div key={i} data-lock={is} style={{ position: "absolute", left: mid + spot(i) * k, top: lockY(i), ...hangs(is, i, k), ...(moves ? { transition: `top 220ms${after}, transform 220ms${after}` } : {}) }}>
              {now && <div style={{ animation: `beast-lock-shut 1ms ${at(i)}ms both` }}><LockDrawn is={i === were ? "next" : "on"} k={k} theatre={theatre} /></div>}
              <div style={now ? { animation: `beast-lock-open 1ms ${at(i)}ms both` } : undefined}>
                <div style={{ transformOrigin: `0 ${-LOCK_AT * k}px`, ...(just || now ? { animation: `beast-lock-springs ${now ? pace * FALLS_MS : FALLS_MS}ms${after} both` } : {}) }}>
                  <LockDrawn is={is} k={k} theatre={theatre} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {off < of && (
        <span {...tip} data-next-chain={String(adds)} role="img" aria-label={`The next chain: ${x.name} pushes ${adds} harder`} className="display" style={{ position: "absolute", left: mid + spot(off) * k - signX - sign.w / 2, top: lockY(off) + 12 * k, width: sign.w, height: sign.h, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 3, background: PALETTE.pink, color: PALE, fontSize: px, lineHeight: 1, letterSpacing: "-0.04em", zIndex: "var(--z-live)" }}>
          +{adds}
        </span>
      )}
    </div>
  );
}
/** A lock jumps open as its chain comes off. */
const HOLDS_CSS = `@keyframes beast-lock-springs { 0% { transform: rotate(0deg) scale(1.25); } 18% { transform: rotate(24deg) scale(1.12); } 40% { transform: rotate(-15deg); } 62% { transform: rotate(8deg); } 82% { transform: rotate(-3deg); } 100% { transform: none; } }
@keyframes beast-lock-shut { to { visibility: hidden; } }
@keyframes beast-lock-open { from { visibility: hidden; } }`;

/**
 * The seven of them on the cell the Doorman is carried off in for good, all open, in that cage's own box, but for those he
 * has `thrown`: they hang on it as `Chains` left them, and go with it (door.tsx `CellGoes`).
 */
export function OpenLocks(props: { readonly cage: Rect; readonly thrown: readonly number[] }) {
  const theatre = useOwnStage();
  const { k, x } = stoodAt({ ...props.cage, x: 0, y: 0 }, 0, 0, false);
  return (
    <div data-open-locks={String(CHAINS.of - props.thrown.length)} aria-hidden="true">
      {Array.from({ length: CHAINS.of }, (_, i) => i).filter((i) => !props.thrown.includes(i)).map((i) => (
        <div key={i} style={{ position: "absolute", left: x + spot(i) * k, top: (LOCK_AT + LOOSE.lower) * k, ...hangs("off", i, k) }}>
          <LockDrawn is="off" k={k} theatre={theatre} />
        </div>
      ))}
    </div>
  );
}

/** Where all of it is pointed at, but for the cage under it, which says the same (fight.tsx `OpenCage`). */
export function ChainedSpot(props: { readonly x: Chained; readonly cage: Rect; readonly top: number; readonly beside: boolean }) {
  const box = chainedBox(props.cage, props.top, props.x, props.beside);
  const tip = useSaid(chainedSays(props.x), { focusable: false });
  return <div {...tip} data-chained={String(props.x.uid)} role="img" aria-label={props.x.name} style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: props.cage.y - box.y, zIndex: 1 }} />;
}
