// Who steps in once the room is cleared, at a fight's top right: NEXT on ink and their heads on paper (docs/yard/only-skating/frame.md;
// the owner's sheet, 2026-12-24: "NEXT: the heads of the next foes."). A landing carries nothing on to them, so she knows of them before she spends a huge one
// on what stands now. One head for each of them; then, behind a line, who comes after those: how long the road is. Every head is of one size. Their names and
// what they hit for on their first turn are under the pointer.

import type { CSSProperties, ReactNode } from "react";
import { useRef } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import type { Lot } from "../mechanics/types.ts";
import { numberWord } from "../mechanics/line/say.ts";
import { cutOut, headOf } from "./art.tsx";
import { useLiesOnChalk } from "./chalked.ts";
import { Strip, u, unitOf } from "./cost.tsx";
import { useTermTip } from "./line.tsx";
import { cornerSizes, marginOf } from "./margins.ts";
import { lotNames, nextSaid } from "../mechanics/line/arrives.ts";
import type { DaemonKey } from "../mechanics/debt/daemons.ts";
import { NAMES, daemonAt } from "../mechanics/debt/daemons.ts";
import type { End, FightLayout, FightMech, LineView } from "./shape.tsx";
import { COSTS } from "./skin/palette.ts";

export type NextLine = Pick<LineView, "next" | "nextThen" | "nextHits" | "nextAtOne" | "nextOn" | "nextComes">;
/** Of a line, what NEXT says. */
export const nextLine = ({ next, nextThen, nextHits, nextAtOne, nextOn, nextComes }: NextLine): NextLine => ({ next, nextThen, nextHits, nextAtOne, nextOn, nextComes });

/** The same with the daemon of a second debt beside a boss, who steps in once the one before him is gone (mechanics/debt/fight.ts): after whoever else is still to come. `came`: he has by now, as the step is played. */
export function withWaiting(line: NextLine, debt: FightMech["debt"], act: number, came = false): NextLine {
  const keys = debt.owed.flatMap((d) => (d.waits && !came ? [daemonAt(d.god, act, "gate")] : [])), lots = keys.map((foe): Lot => [{ name: NAMES[foe].one, n: 1, foe }]), [first, ...more] = lots;
  if (first === undefined) return line;
  if (line.next.length > 0) return { ...line, nextThen: [...line.nextThen, ...lots] };
  const stands = debt.daemons[0], name = first[0]!.name;
  return { ...line, next: first, nextThen: more, nextHits: null, nextAtOne: false, nextOn: null, nextComes: `Once ${stands === undefined ? "the one beside the boss" : NAMES[stands.key as DaemonKey].one} is gone, ${name} steps in.` };
}

/** How many they are, all these lots together. */
const heads = (lots: readonly Lot[]): number => lots.flat().reduce((n, x) => n + x.n, 0);

/** Whether an end of the turn that is pointed at brings them in beside one it leaves. */
export const letsIn = (end: Pick<End, "beside"> | null | undefined): boolean => end?.beside !== undefined;
/** When they come, where that is with one of them still standing. */
const whenOf = (l: Pick<NextLine, "nextAtOne" | "nextOn">): string | null => (l.nextOn !== null ? `turn ${l.nextOn}` : l.nextAtOne ? "at 1 left" : null);

// ---- how large it is ----------------------------------------------------------------------------------------------------------

/** The strip as it was drawn, in px of the page it was drawn on: how far down it hangs and how high it is; the word's size, its air and how wide the ink under it is; a head, and what is between two; its sides; and how high the line before who comes later. The rest is what stands beside them. */
const NEXT = {
  desk: { y: 22, h: 58, word: 28, wordPad: 13, end: 78, head: 46, stroke: 32, gap: 6, pad: 8, digit: 12 },
  phone: { y: 7, h: 36, word: 19, wordPad: 8, end: 51, head: 29, stroke: 20, gap: 3, pad: 4, digit: 8 },
} as const;
type Look = (typeof NEXT)[keyof typeof NEXT];

/** What of them is drawn: `each` of those next in, or one head of a kind and how many; and so many of the lots after them, the others counted. */
export type NextShown = { readonly each: boolean; readonly lots: number };

/** How wide the strip is so, in px of the page as drawn. */
export function nextWide(l: NextLine, shown: NextShown, phone: boolean): number {
  const n: Look = NEXT[phone ? "phone" : "desk"], digits = (x: number | string): number => String(x).length * n.digit;
  const lot = (x: Lot, size: number, each: boolean): number => x.reduce((w, k) => w + (each ? k.n * (size + n.gap) : size + n.gap + (k.n === 1 ? 0 : digits(k.n) + n.gap)), -n.gap);
  const rest = heads(l.nextThen.slice(shown.lots));
  return n.end + 2 * n.pad + (whenOf(l) === null ? 0 : digits(whenOf(l)!) + n.gap) + lot(l.next, n.head, shown.each)
    + l.nextThen.slice(0, shown.lots).reduce((w, x) => w + 2 * n.gap + 1.5 + lot(x, n.head, true), 0)
    + (rest === 0 ? 0 : n.gap + digits(`+${rest}`));
}
/** What of them is drawn in `room` px of the page as drawn: each of them, and as many of the lots after them as there is room for. */
function nextShown(l: NextLine, room: number, phone: boolean): NextShown {
  for (const each of [true, false]) for (let lots = l.nextThen.length; lots >= 0; lots--) if (nextWide(l, { each, lots }, phone) <= room) return { each, lots };
  return { each: false, lots: 0 };
}

// ---- where it stands on a desk ------------------------------------------------------------------------------------------------

/** The air at its ends; the most it takes, and what it has at least of the place's sentence's row; where the place's sign ends beside it. How high a foe's signs stand over their foot, what his debt asks over those, and how far they reach to a side where they are four. */
const STANDS = { off: 14, most: 476, least: 284, sign: 431, row: 72, asks: 24, half: 104 } as const;
/** How far down it reaches there, in px of the page as drawn. */
export const NEXT_FOOT = NEXT.desk.y + NEXT.desk.h;
/** How much lower a foe's row of signs may stand than 6 over his crown to clear who is next in (4 of it are his crown's), and the air it leaves under them where that is enough. */
const LOWERS = 10, AIR = 4;
/**
 * Where a foe's row of signs has its foot: a row that is in the way of who is next in by no more than `LOWERS` stands that
 * much lower (2026-12-23, The Brooms and the Oathless at 1024 by 768: 3 px of a row sent who is next in onto the place's
 * sentence).
 */
export function clearOfNext(y: number, asks: boolean, k: number): number {
  const clear = NEXT_FOOT * k + STANDS.row + (asks ? STANDS.asks : 0);
  return y < clear + AIR && y >= clear - LOWERS ? Math.max(clear, Math.min(clear + AIR, y + LOWERS)) : y;
}
/** What it may take of a desk's top, between the place's sign and the signs at the page's corner. */
const nextRoom = (box: DesignBox): number => {
  const k = unitOf(box);
  return Math.max(STANDS.least * k, Math.min(STANDS.most * k, cornerSizes(box.size.w, false).x - 2 * STANDS.off - STANDS.sign * k));
};
/** What it keeps of it, with the air at both its ends: the same all through a fight, whoever comes. */
export const nextKept = (box: DesignBox): number => nextRoom(box) + 2 * STANDS.off;
/** Where what is said at the page's left ends (spot-sign.tsx): it leaves room for one of them with what he does. */
export const nextFrom = (box: DesignBox): number => cornerSizes(box.size.w, false).x - 2 * STANDS.off - STANDS.least * unitOf(box);
/**
 * Where it stands along a desk's top: how far off the page's right edge, and what it may take from there, both in the page's
 * own px. Before the signs at the page's corner; left of a foe whose signs stand as high there (2026-12-23: it lay over a
 * daemon's, and over what his debt asks). `from`: where the place's sentence ends while it stands.
 */
export function nextAt(box: DesignBox, foes: FightLayout["foes"], next: NextLine | null, from: number = marginOf(box.size.w, false)): { readonly right: number; readonly room: number } {
  const wide = box.size.w, k = unitOf(box), has = nextRoom(box);
  let end = cornerSizes(wide, false).x - STANDS.off;
  if (next === null || next.next.length === 0) return { right: wide - end, room: Math.min(has, end - from) };
  const least = nextWide(next, { each: false, lots: 0 }, false) * k, high = foes.filter((f) => f.intent.y - STANDS.row - (f.asks === true ? STANDS.asks : 0) < NEXT_FOOT * k).map((f) => f.intent.x);
  for (const x of high.sort((a, b) => b - a)) {
    if (x + STANDS.half + least <= end) return { right: wide - end, room: Math.min(has, end - Math.max(from, x + STANDS.half)) };
    end = x - STANDS.half;
  }
  return { right: wide - end, room: Math.min(has, end - from) };
}

// ---- the strip ------------------------------------------------------------------------------------------------------------------

/** One of them: his head on slate, inked round. */
function Mug(props: { readonly foe: string; readonly size: number }) {
  const { foe, size } = props, art = useStore().game.art, url = art.picture(headOf(foe)) ?? art.picture(cutOut(foe));
  return <span data-mug={foe} style={{ boxSizing: "border-box", flex: "none", width: u(size), height: u(size), background: `${url === null ? "" : `url("${url}") 50% 0/cover no-repeat, `}${COSTS.slate}`, outline: `${u(1.5)} solid ${COSTS.ink}` }} />;
}

/** A lot of them; `out`: her landing keeps them out, and they are struck through. */
function Kept(props: { readonly out: boolean; readonly style: CSSProperties; readonly children: ReactNode }) {
  return (
    <span {...(props.out ? { "data-stays-out": "" } : {})} style={{ ...props.style, position: "relative" }}>
      <span style={{ display: "contents" }}>{props.children}</span>
      {props.out && (
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: `${u(-1)} ${u(-3)}`, width: `calc(100% + ${u(6)})`, height: `calc(100% + ${u(2)})`, background: `color-mix(in srgb, ${COSTS.sheet} 55%, transparent)` }}>
          <path d="M3 10L97 90M3 90L97 10" stroke={COSTS.theirs} strokeWidth={6} vectorEffect="non-scaling-stroke" />
        </svg>
      )}
    </span>
  );
}

/** Who steps in next. `room`: what it may take, in px of the page as drawn. `at`: where it hangs. `out`: so many of the lots stay out (would.ts `staysOut`): they are crossed out. `comes`: an end of the turn is pointed at that lets them in (`letsIn`), and when they come and what they do then is lit. */
export function NextIn(props: { readonly line: NextLine; readonly at: CSSProperties; readonly room: number; readonly phone?: boolean; readonly out?: number; readonly comes?: boolean }) {
  const { next, nextThen } = props.line, when = whenOf(props.line);
  const phone = props.phone === true, z = NEXT[phone ? "phone" : "desk"], out = props.out ?? 0;
  const stays = out === 0 ? "" : out === 1 ? "Land now and they stay out. " : `Land now and the next ${numberWord(out)} lots stay out. `;
  const { tip, attrs } = useTermTip(null, () => ({ title: `Next in: ${lotNames(next)}`, line: `${stays}${nextSaid(props.line)}` }));
  const el = useRef<HTMLSpanElement>(null);
  useLiesOnChalk("next", el);
  if (next.length === 0) return null;
  const shown = nextShown(props.line, props.room, phone), rest = heads(nextThen.slice(shown.lots));
  const row: CSSProperties = { display: "inline-flex", alignItems: "center", gap: u(z.gap) };
  const lot = (l: Lot, size: number, each: boolean): ReactNode =>
    l.map((x) => (
      <span key={x.name} data-next-who={`${x.foe}:${x.n}`} style={row}>
        {Array.from({ length: each ? x.n : 1 }, (_, i) => <Mug key={i} foe={x.foe} size={size} />)}
        {!each && x.n > 1 && x.n}
      </span>
    ));
  return (
    <span ref={el} {...tip} {...attrs} data-next-in="" style={{ position: "absolute", top: u(z.y), zIndex: "var(--z-live)", ...props.at }}>
      <Strip h={z.h} f={z.word} end="Next" endPad={`0 ${u(z.wordPad)}`} pad={`0 ${u(z.pad)}`}>
        <span style={row}>
          <Kept out={out > 0} style={row}>
            {when !== null && <span data-next-at-one={props.comes === true && out === 0 ? "comes" : ""} style={{ whiteSpace: "nowrap", ...(props.comes === true && out === 0 ? { color: COSTS.theirs } : {}) }}>{when}</span>}
            {lot(next, z.head, shown.each)}
          </Kept>
          {nextThen.slice(0, shown.lots).map((l, i) => (
            <span key={i} data-next-then="" style={row}>
              <span aria-hidden="true" style={{ flex: "none", width: u(1.5), height: u(z.stroke), background: COSTS.ink, opacity: 0.45 }} />
              <Kept out={out > i + 1} style={row}>{lot(l, z.head, true)}</Kept>
            </span>
          ))}
          {rest > 0 && <Kept out={out > nextThen.length} style={row}><span data-next-rest={rest}>+{rest}</span></Kept>}
        </span>
      </Strip>
    </span>
  );
}
