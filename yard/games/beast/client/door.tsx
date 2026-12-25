// The door's moment on the page (2026-12-22): as it slams, the bars shake where the cage stands, with everything he caught
// behind them (skin/foe-bodies.ts `shut` is what they do in there); then the shut cell goes to its place in the room with
// them in it. The stage moves the things, and the cell is read off where the stage has them, so the two never part.
// And the open cage's, with more in it than its bars hold (the coordinator, 2026-12-22): they bow and shake while he can
// still think better of it, and as it bursts they bow right out, the gate flies off, and they spring back without it.

import type { CSSProperties, ReactNode, RefObject } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { FigureId, Rect, Size } from "../../../packages/shell/src/game.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { look } from "./art.tsx";
import type { CageBent, CageThing, CageTold, Rods } from "./shape.tsx";
import type { CageNow, Stood } from "./skin/cage-back.ts";
import { cageIs } from "./skin/cage-back.ts";
import { onShakes } from "./skin/fear.ts";
import { KNOCK, knock } from "./hang.ts";
import { GIVES } from "./skin/foe-bodies.ts";
import { ease, heave, leap } from "./skin/foe-pose.ts";
import { CHANGES, GIVES_WAY, GOES, KNOCKS_AT, SPEAKS, SWELLS, SWINGS } from "./unlocks.ts";
import { CAGE_BODY } from "./shares.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";

/** How long the bars shake, and how far at first, as a share of the cage's width. */
const SHAKES = { ms: 300, far: 0.05 };
/** The things are down by then, and what the cell pays drops on it with them. */
const PAYS_AT = 330;
/** A door not carried off by then has been overtaken (a skip, another page): it stands at its place. */
const GIVE_UP = 4000;

/** The cage knocked by its door, `w` by `h`: it shakes on its foot, and a full one is off the floor and comes down again. */
const knocked = (ms: number, big: number, w: number, h: number): string => `translate(${shake(ms) * (1 + 1.4 * big) * w}px, ${-leap(ms, 0, 190, 0.13 * big * h)}px) rotate(${-4 * big * leap(ms, 0, 190, 1)}deg)`;

/** The counting of what a cell pays: the first price after this long, each next one this long after it at most. */
const COUNTS = { from: 50, every: 80 };
/** When price `i` of the `of` up to the one it pays is counted, in ms from the slam: the last as the things in it go down. */
export const countsAt = (i: number, of: number): number => PAYS_AT - (of - 1 - i) * Math.min(COUNTS.every, (PAYS_AT - COUNTS.from) / Math.max(1, of - 1));

const shake = (ms: number): number => (ms >= SHAKES.ms ? 0 : SHAKES.far * (1 - ms / SHAKES.ms) ** 2 * Math.cos(ms / 13));

/** Runs `frame` on the page's clock from now, with the ms since, until it answers false. */
export function run(clock: { now(): number; loop(frame: () => boolean): void }, frame: (ms: number) => boolean): () => void {
  const began = clock.now();
  let on = frame(0);
  if (on) clock.loop(() => (on &&= frame(clock.now() - began)));
  return () => {
    on = false;
  };
}

/**
 * `run` in ms at Normal, in step with the replay and the stage: a press that hurries those hurries this as much. Asked for
 * so (2026-12-23): "a press shortens all of it".
 */
export function runInStep(store: { readonly clock: Parameters<typeof run>[0]; readonly replayer: { progress(): { readonly rate?: number } | null } }, pace: number, frame: (ms: number) => boolean): () => void {
  let ms = 0, was = 0;
  return run(store.clock, (now) => {
    ms += ((now - was) * (store.replayer.progress()?.rate ?? 1)) / pace;
    was = now;
    return frame(ms);
  });
}

/** Where the last cell shut is: `there`, in the open cage's place, `going` to its own, or null, none on its way. */
export type Door = "there" | "going" | null;

/** Whether the page moves at all. */
export const useMoves = (): boolean => levelOf(useSnap().shell.settings.motion) !== "off";

/** How long a moment takes at the speed the page plays at, for one ms at Normal. */
export const usePace = (): number => Math.max(0.01, speedFactor[useSnap().shell.settings.speed]);

/** How the open cage stands: whole; bowed, too much in it for its bars; once it burst, until his next turn; and as it comes down, its gate to. */
export const STANDS = { whole: { bow: 0, gate: 1 }, tight: { bow: 0.5, gate: 1 }, burst: { bow: 0.16, gate: null }, comes: { bow: 0, gate: 0 } } as const satisfies Readonly<Record<string, CageBent>>;
/** From one to the other of them, where it does not burst. */
const BENDS = 220;
/**
 * How long its bars take up to the head of one taller than they are, who is on his way in, and down again. Regression
 * (filmed, 2026-12-24): as the Grey Man set out for it across the room it was half as tall again in one frame.
 */
const REACHES = 300;
/** On its way over him, or home from there (`overHim`), in ms at Normal. */
const ROLLS = 460;
/** The gate's way through the air, and how long it lies where it came down. */
const FLIES = { ms: 540, lies: 300 };
/** How long the bars ring after they gave. */
const RINGS = 520;

/**
 * How far the cage goes up over his feet, how wide it is with its open gate, and how far left of his feet the middle of its bars is, in his own
 * heights: his horns and both his arms are between the bars. Regression (2026-12-25): the furry one's horns stood over its roof, and his arm hung outside.
 */
const OVER_HIM = { high: 1.17, wide: 1.02, left: 0.075 } as const;

/** Where the cage stands while he hides in it (Switcheroo with nobody in there; as asked, 2026-12-24): round him, its foot on the floor it stood on. */
export function overHim(cage: Rect, him: { readonly feet: { readonly x: number }; readonly height: number }, stage: Rect): Rect {
  const h = Math.min(Math.max(cage.h, OVER_HIM.high * him.height), cage.y + cage.h - stage.y), w = Math.max(cage.w, OVER_HIM.wide * him.height);
  return { x: Math.max(stage.x + 2, him.feet.x - OVER_HIM.left * him.height - (w * CAGE_BODY) / 2), y: cage.y + cage.h - h, w, h };
}

/** A thing in the open cage and where its place in there is, across the stage. */
export type Inside = { readonly figure: FigureId; readonly x: number };

/** How near its place in the cage a thing is as it comes up against the bars, as a share of the cage's width; how long they ring with it; and when one that never came is let be. */
const LANDS = { near: 0.16, rings: 340, never: 1600 };
/** The bars as a thing has come up against them, `ms` ago: a knock the way it ran, to the left, and back. */
const rungBy = (ms: number, w: number): number => -0.035 * w * Math.exp(-ms / 90) * Math.cos(ms / 19);
const rung = (ms: number, w: number): string => `translateX(${rungBy(ms, w)}px) rotate(${-0.9 * Math.exp(-ms / 90) * Math.cos(ms / 19)}deg)`;

/** The bars of the cage ring as each thing that runs in comes up against them, where the stage has it (2026-12-23). `onLands` is said as they do, so it is heard then too. */
function useLandings(inside: readonly Inside[], w: number, onLands: () => void, moved: (x: number) => void): RefObject<HTMLSpanElement | null> {
  const el = useRef<HTMLSpanElement>(null);
  const store = useStore();
  const moves = useMoves();
  const known = useRef<ReadonlySet<FigureId> | null>(null);
  const running = useRef(new Map<FigureId, number>());
  const now = useRef({ inside, w, onLands, moved });
  now.current = { inside, w, onLands, moved };
  useLayoutEffect(() => {
    const before = known.current;
    known.current = new Set(inside.map((x) => x.figure));
    const far = (x: Inside): boolean => {
      const it = store.stageApi?.probe()?.figures.find((f) => f.id === x.figure);
      const at = it?.place ?? it?.x;
      return at !== undefined && Math.abs(at - x.x) > LANDS.near * now.current.w;
    };
    for (const f of running.current.keys()) if (!known.current.has(f)) running.current.delete(f);
    if (before === null || !moves) return;
    for (const x of inside) if (!before.has(x.figure) && far(x)) running.current.set(x.figure, store.clock.now());
    if (running.current.size === 0) return;
    let landed: number | null = null;
    return run(store.clock, (ms) => {
      for (const [f, since] of [...running.current]) {
        const x = now.current.inside.find((i) => i.figure === f);
        const over = store.clock.now() - since > LANDS.never;
        if (x !== undefined && !over && far(x)) continue;
        running.current.delete(f);
        if (x === undefined || over) continue;
        landed = ms;
        knock(KNOCK.lands);
        now.current.onLands();
      }
      const rings = landed !== null && ms - landed < LANDS.rings;
      if (el.current !== null) el.current.style.transform = rings ? rung(ms - landed!, now.current.w) : "";
      now.current.moved(rings ? rungBy(ms - landed!, now.current.w) : 0);
      return rings || running.current.size > 0;
    });
  }, [store, moves, inside.map((x) => x.figure).join(" ")]);
  return el;
}

/** The next open cage comes down into its place once the shut one is carried off, in ms: the fall, from how far over it in its own heights, and how long it settles. It stood there from one frame to the next (2026-12-23). */
const DOWN = { falls: 190, from: 1.5, settles: 180 };

/** Brings the open cage down where `under`, a cell in its place, has just gone; whether it stands, its gate shut until then. `onStands` is said as it lands. */
function useComesDown(under: boolean, h: number, onStands: (() => void) | undefined, moved: (y: number) => void): { readonly el: RefObject<HTMLSpanElement | null>; readonly stands: boolean } {
  const el = useRef<HTMLSpanElement>(null);
  const store = useStore();
  const moves = useMoves();
  const [stands, setStands] = useState(!under);
  const was = useRef(under);
  const now = useRef({ h, onStands, moved });
  now.current = { h, onStands, moved };
  useLayoutEffect(() => {
    const comes = was.current && !under && moves;
    was.current = under;
    if (!comes) {
      setStands(!under);
      return;
    }
    let landed = false;
    const put = (transform: string, opacity: string): void => {
      if (el.current !== null) Object.assign(el.current.style, { transform, opacity });
    };
    const stop = run(store.clock, (ms) => {
      const u = ms / DOWN.falls, on = ms - DOWN.falls;
      if (on < 0) {
        put(`translateY(${-DOWN.from * now.current.h * (1 - u * u)}px)`, String(Math.min(1, u * 2.5)));
        now.current.moved(-DOWN.from * now.current.h * (1 - u * u));
        return true;
      }
      if (!landed) {
        landed = true;
        now.current.moved(0);
        setStands(true);
        now.current.onStands?.();
      }
      const k = Math.max(0, 1 - on / DOWN.settles) ** 2;
      put(k === 0 ? "" : `scale(${1 + 0.05 * k * Math.cos(on / 24)}, ${1 - 0.09 * k * Math.cos(on / 24)})`, "");
      return k > 0;
    });
    return () => {
      stop();
      put("", "");
      now.current.moved(0);
    };
  }, [store, moves, under]);
  return { el, stands };
}

/** The bars he puts up drop in from over the cage, one after another, and come out as they went in, the last first: ms from one to the next, all of them inside `most`; the fall and what it settles in; the way out. */
const RODS = { every: 40, most: 640, falls: 130, settles: 130, leaves: 150, from: 1.3 };

/** From one of `many` rods to the next, in ms. */
const rodsEvery = (many: number): number => Math.min(RODS.every, RODS.most / Math.max(1, many));
/** The step the `k`th of `many` is heard at as it lands, or null for one that is not: where they come closer than `RODS.every`, one is heard in each. */
export function rodHeard(k: number, many: number): number | null {
  const step = (i: number): number => Math.floor((i * rodsEvery(many)) / RODS.every);
  return k === 0 || step(k) > step(k - 1) ? step(k) : null;
}

/** The rods as they go from `from` to `to`, `ms` in: how many are to be drawn, how far off its place each is, how many are home, and whether it is over. */
export function rodsAt(from: number, to: number, ms: number): { readonly rods: Rods; readonly home: number; readonly over: boolean } {
  const many = Math.abs(to - from), every = rodsEvery(many);
  if (to >= from) {
    const at = (k: number): number => ms - (k - from) * every;
    const dropped = (k: number): number | null => {
      const t = at(k);
      if (k < from || t >= RODS.falls + RODS.settles) return 0;
      return t < 0 ? null : t < RODS.falls ? -RODS.from * (1 - (t / RODS.falls) ** 2) : -0.045 * Math.sin((Math.PI * (t - RODS.falls)) / RODS.settles);
    };
    let home = from;
    while (home < to && at(home) >= RODS.falls) home++;
    return { rods: { up: to, dropped }, home, over: ms >= (many - 1) * every + RODS.falls + RODS.settles };
  }
  const at = (k: number): number => ms - (from - 1 - k) * every;
  const dropped = (k: number): number | null => (k < to || at(k) <= 0 ? 0 : at(k) >= RODS.leaves ? null : -RODS.from * (at(k) / RODS.leaves) ** 2);
  let home = from;
  while (home > to && at(home - 1) >= 0) home--;
  return { rods: { up: from, dropped }, home, over: ms >= (many - 1) * every + RODS.leaves };
}

/** The page was come to by going back or forward again (ShellState.back): the bars it has more of stand, and none drops in or is heard again. */
const useStoodThere = (): boolean => useSnap().shell.back === true;

/** How many of `bars` stand by now, for the number under them: it counts with the rods. */
export function useStanding(bars: number): number {
  const store = useStore();
  const moves = useMoves();
  const pace = usePace(), there = useStoodThere();
  const [stands, setStands] = useState(bars);
  const last = useRef(bars);
  useLayoutEffect(() => {
    const from = last.current;
    last.current = bars;
    if (from === bars) return;
    if (!moves || (there && bars > from)) return setStands(bars);
    return run(store.clock, (ms) => {
      const now = rodsAt(from, bars, ms / pace), over = now.over || (ms === 0 && store.clock.frozen());
      last.current = over ? bars : now.home;
      setStands(last.current);
      return !now.over;
    });
    // `there` is read as the bars change, and does not itself start them.
  }, [store, moves, bars]);
  return moves ? stands : bars;
}

/** The bars behind whoever is in an open cage that nothing moves (room-behind.tsx): told to the stage, which draws them. */
export function useBarsBehind(is: CageNow | null): void {
  const store = useStore();
  useLayoutEffect(() => {
    if (is === null) return;
    cageIs(is);
    store.stageApi?.draw();
    return () => cageIs(null);
  }, [store, JSON.stringify(is)]);
}

/** The open cage's bars, and what becomes of them. `up`: how many he has put up, `old` how many of them count and `wall` how many somebody asks for (`rodsOf`), and `more` how many the card held would put up; `onRod`: one of them has come down in its place, the so-manieth of its card. `under`: a cell just shut is in their place, and `onStands` the next ones have come down there; `inside`: the things in it; `onLands`: one that ran in has come up against them. `tight`: the door would burst it, as the turn stands or with the card held played; `burst`: it has, in the turn's end that is playing. */
export function CageBars(props: { readonly size: Size; /** How far across it stands, whether that is over him (`overHim`), and what is heard as it goes there and as it is set down. */ readonly x?: number; readonly over?: boolean; readonly onRolls?: (what: "goes" | "sits") => void; readonly under?: boolean; readonly onStands?: () => void; readonly inside: readonly Inside[]; readonly onLands: () => void; readonly tight: boolean; readonly burst: boolean; readonly up: number; readonly old: number; readonly wall: number; readonly more: number; /** Where it stands on the stage, whose picture has the bars behind whoever is in it (skin/cage-back.ts); null while none of it is to be seen. */ readonly on?: Stood | null; readonly onRod: (step: number) => void; readonly attrs?: Readonly<Record<string, string>> }) {
  const bars = useRef<HTMLSpanElement>(null);
  const gate = useRef<HTMLDivElement>(null);
  const store = useStore();
  const moves = useMoves();
  const { size, tight, burst } = props;
  // What is off its place now, across and down: as it rings, as it comes down, and as it shakes with him.
  const off = useRef({ rings: 0, falls: 0, shakes: 0 });
  const behind = useRef<() => void>(() => {});
  const rings = useLandings(props.inside, size.w, props.onLands, (x) => { off.current.rings = x; behind.current(); });
  const down = useComesDown(props.under ?? false, size.h, props.onStands, (y) => { off.current.falls = y; behind.current(); });
  const over = props.over === true, across = props.x ?? 0;
  const to: CageBent = burst ? STANDS.burst : !down.stands || over ? STANDS.comes : tight ? STANDS.tight : STANDS.whole;
  // As it is laid out; on its way, how far off that it is and how large by now; and so how large it is drawn.
  const laid = useRef(size), way = useRef<{ readonly x: number; readonly size: Size } | null>(null);
  laid.current = size;
  const now = useRef(size);
  now.current = way.current?.size ?? size;
  // As it was drawn last, so what comes next goes on from there. Emptied, the cage is laid out lower at once.
  const was = useRef<CageBent | null>(null);
  const stood = useRef({ w: size.w, h: size.h, over });
  const pace = usePace(), there = useStoodThere();
  // The rods as they stand or move now, and the last the cage was drawn as, so that what moves one draws the other as it is.
  const rods = useRef<Rods>({ up: props.up });
  const home = useRef(props.up);
  const drawn = useRef<() => void>(() => {});
  const held = useRef({ old: props.old, wall: props.wall, more: props.more });
  held.current = { old: props.old, wall: props.wall, more: props.more };
  const on = useRef(props.on);
  on.current = props.on;
  const heard = useRef(props.onRod);
  heard.current = props.onRod;
  useLayoutEffect(() => {
    const from = was.current;
    const draw = (bent: CageBent, h: number, x = 0) => {
      was.current = bent;
      stood.current = { w: now.current.w, h, over };
      // Drawn again at rest, it is as tall as it is laid out by then.
      const rests = h === now.current.h;
      drawn.current = () => draw(bent, rests ? now.current.h : h, x);
      const tall = rests ? now.current.h : h;
      behind.current = () => {
        const at = on.current, { rings: rung, falls, shakes } = off.current;
        cageIs(at == null ? null : { ...at, size: { w: now.current.w, h: tall }, body: CAGE_BODY, bent, bars: { ...rods.current, ...held.current }, moved: [x + (way.current?.x ?? 0) + rung + shakes, laid.current.h - tall + falls] });
        // A stage where nothing moves is drawn for this alone.
        if (!moves || store.clock.frozen()) store.stageApi?.draw();
      };
      behind.current();
      if (bars.current === null) return;
      bars.current.innerHTML = look.cage({ w: now.current.w, h }, bent, { ...rods.current, ...held.current });
      bars.current.style.transform = `translate(${x + (way.current?.x ?? 0)}px, ${laid.current.h - h}px)`;
    };
    // Behind a cell just shut, and on a page laid out anew, it is as tall as it stands by now at once; on its way over him, or home, `rolls` has its size.
    const last = stood.current, high = props.under === true || (last.over !== over ? !burst : last.w !== now.current.w) ? now.current.h : last.h;
    if (from === null || !moves) {
      draw(to, now.current.h);
      if (!moves || !tight || burst) return;
    }
    const bent = from ?? to, grows = high !== now.current.h;
    let gives = burst;
    return run(store.clock, (ms) => {
      const { w, h } = now.current;
      if (burst) {
        if (gives && ms >= GIVES) {
          gives = false;
          knock(KNOCK.bursts);
        }
        // It gives, `GIVES` in, with all of them against it; then the bars ring, and the gate is over the room.
        const u = ms / GIVES, on = ms - GIVES, k = Math.exp(-on / 130);
        if (on < 0) draw({ bow: bent.bow + (1.15 - bent.bow) * u ** 2 + 0.05 * Math.sin(ms / 7), gate: (bent.gate ?? 1) * (1 - ease(ms, 0, 60)) }, high * (1 + 0.05 * u ** 2), 0.012 * w * Math.sin(ms / 9) * u);
        else draw({ bow: to.bow + k * Math.cos(on / 34), gate: null }, h + (high * 1.05 - h) * (1 - ease(on, 0, 140)), 0.03 * w * k * Math.sin(on / 21));
        if (gate.current !== null) {
          const v = Math.min(1, Math.max(0, on / FLIES.ms)), lies = on - FLIES.ms;
          gate.current.style.opacity = on < 0 ? "0" : String(1 - ease(lies, FLIES.lies - 160, FLIES.lies));
          // Up over all of them to the right, nearer as it comes, and flat on the floor.
          gate.current.style.transform = `translate(${w * (0.62 + 2.2 * v ** 0.8)}px, ${h * (0.04 - 5 * v * (1 - v) + 0.36 * v ** 3)}px) scale(${1 + 0.35 * v}, ${(1 + 0.35 * v) * (1 - 0.72 * ease(lies, -50, 10))}) rotate(${430 * v + 20 * ease(lies, -60, 0)}deg)`;
        }
        if (on < Math.max(RINGS, FLIES.ms + FLIES.lies)) return true;
        draw(to, h);
        return false;
      }
      const k = ease(ms, 0, BENDS), over = Math.sin(Math.PI * k) * 0.35 * Math.sign(to.bow - bent.bow);
      const shoved = tight ? 0.28 * heave(ms) + 0.03 * Math.sin(ms / 23) * heave(ms) : 0;
      // On a held clock it stands as it ends up.
      if (ms === 0 && store.clock.frozen()) draw(to, h);
      else draw({ bow: Math.max(0, bent.bow + (to.bow - bent.bow) * k + over + shoved), gate: (bent.gate ?? 0) + ((to.gate ?? 0) - (bent.gate ?? 0)) * k }, h + (high - h) * (1 - ease(ms / pace, 0, REACHES)));
      if (tight || ms < BENDS || (grows && ms / pace < REACHES)) return true;
      draw(to, h);
      return false;
    });
    // While it lies burst it is drawn as tall as it is laid out by then, and does not burst again for it.
  }, [store, moves, tight, burst, down.stands, over, burst ? 0 : size.h]);
  const lies = useRef({ over, x: across, size }), rolls = useRef(props.onRolls);
  rolls.current = props.onRolls;
  useLayoutEffect(() => {
    const from = lies.current;
    if (from.over === over) return;
    const put = (is: typeof way.current): void => {
      way.current = is;
      now.current = is?.size ?? laid.current;
      drawn.current();
    };
    // Where nothing moves it stands there at once.
    if (!moves || store.clock.frozen()) return rolls.current?.("sits");
    // Heard as it is taken up only as he goes in: that is the act.
    if (over) rolls.current?.("goes");
    const off = from.x - across;
    const stop = run(store.clock, (ms) => {
      const k = 1 - ease(ms / pace, 0, ROLLS), { w, h } = laid.current;
      put(k === 0 ? null : { x: off * k, size: { w: w + (from.size.w - w) * k, h: h + (from.size.h - h) * k } });
      if (k === 0) rolls.current?.("sits");
      return k > 0;
    });
    return () => {
      stop();
      put(null);
    };
  }, [store, moves, over]);
  useLayoutEffect(() => {
    lies.current = { over, x: across, size };
  });
  // They rattle with him while he is afraid (skin/fear.ts), by a pixel or two, over whatever else they do.
  useEffect(() => onShakes((by, up) => {
    const el = bars.current, loose = el?.querySelector<SVGGElement>("[data-gate]");
    const over = by * Math.max(1.5, 0.012 * now.current.w), at = by === 0 ? "" : `${over.toFixed(2)}px 0`;
    off.current.shakes = up ? over : 0;
    behind.current();
    if (el) el.style.translate = up ? at : "";
    if (loose) loose.style.translate = up ? "" : at;
  }), []);
  useLayoutEffect(() => {
    const from = home.current, { up } = props;
    const stand = (r: Rods, n: number): void => {
      rods.current = r;
      home.current = n;
      drawn.current();
    };
    // Behind a cell just shut they are out by the time it is carried off.
    if (from === up || !moves || props.under === true || (there && up > from)) return stand({ up }, up);
    let down = from;
    return run(store.clock, (ms) => {
      const now = rodsAt(from, up, ms / pace);
      for (; down < now.home; down++) {
        const step = rodHeard(down - from, up - from);
        if (step !== null) heard.current(step);
      }
      // On a held clock they stand as they end up.
      if (now.over || (ms === 0 && store.clock.frozen())) stand({ up }, up);
      else stand(now.rods, now.home);
      return !now.over;
    });
  }, [store, moves, props.up, props.under]);
  const { x, y, stage } = props.on ?? { x: null, y: null, stage: null };
  useLayoutEffect(() => drawn.current(), [props.more, props.old, props.wall, x, y, stage?.w, stage?.h]);
  useLayoutEffect(() => () => cageIs(null), []);
  return (
    <>
      <span ref={down.el} style={{ display: "inline-block", lineHeight: 0, transformOrigin: "50% 100%" }}>
        <span ref={rings} style={{ display: "inline-block", lineHeight: 0, transformOrigin: "50% 100%" }}>
          <span ref={bars} {...props.attrs} aria-hidden="true" style={{ display: "inline-block", width: size.w, height: size.h, lineHeight: 0, flex: "none", pointerEvents: "none", transformOrigin: "0 0" }} dangerouslySetInnerHTML={{ __html: look.cage(size, to, { up: props.up, old: props.old, wall: props.wall, more: props.more }) }} />
        </span>
      </span>
      {burst && moves && <div ref={gate} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, opacity: 0, lineHeight: 0, pointerEvents: "none" }} dangerouslySetInnerHTML={{ __html: look.gate({ w: size.w * 0.42, h: size.h * 0.8 }) }} />}
    </>
  );
}

/** How many of a cell's `of` prices have been counted since it shut, all of them with motion off (`countsAt`); `of` 0 while none is shutting. `onCount`: one more is. */
export function useCounted(of: number, onCount: (n: number) => void): number {
  const store = useStore();
  const moves = useMoves();
  const [counted, setCounted] = useState<number | null>(null);
  const said = useRef(onCount);
  said.current = onCount;
  useLayoutEffect(() => {
    if (of === 0 || !moves) return;
    let now = 0;
    setCounted(0);
    const stop = run(store.clock, (ms) => {
      const was = now;
      while (now < of && ms >= countsAt(now, of)) now++;
      if (now !== was) {
        setCounted(now);
        said.current(now);
      }
      return now < of;
    });
    return () => {
      stop();
      setCounted(null);
    };
  }, [store, moves, of]);
  return counted ?? of;
}

/** How long ago somebody in there last knocked on the lock, `ms` from the slam; less than 0: not yet. */
const sinceKnock = (ms: number): number => ms - (KNOCKS_AT.findLast((k) => k <= ms) ?? Number.POSITIVE_INFINITY);
/** The bars tremble with each knock. */
const knockedIn = (ms: number, w: number): string => {
  const since = sinceKnock(ms), by = since < 0 ? 0 : Math.exp(-since / 90) * Math.sin(since / 11);
  return `translateX(${0.012 * w * by}px) rotate(${0.5 * by}deg)`;
};
const KNOCKED_MS = KNOCKS_AT.at(-1)! + 400;
/** The lock jumps each time a knock is heard; with the second it has heard him. */
const knocks = (ms: number) => {
  const since = sinceKnock(ms);
  return { struck: since < 0 ? 0 : Math.exp(-since / 90), heard: ms >= KNOCKS_AT[1] };
};

/** The Doorman's cell while he is in it: he knocks on its lock, then its front stands `open`. */
export type HisCell = "shut" | "open";
/** Its front as it is thrown open: right out, and back a little off its stop. */
const thrown = (ms: number): number => ease(ms, 0, SWINGS) - 0.1 * Math.exp(-Math.max(0, ms - SWINGS) / 130) * Math.sin(Math.max(0, ms - SWINGS) / 42);

/** The cage as a door slams that leaves it standing there: the one that wins the fight, or the Doorman's own (`his`). `big` as `slamOf`. */
export function Slammed(props: { readonly size: Size; readonly big: number; readonly his: HisCell | null; readonly children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  const over = useRef<HTMLDivElement>(null);
  const store = useStore();
  const moves = useMoves();
  const pace = usePace();
  useLayoutEffect(() => {
    if (props.his === "open") {
      const draw = (ms: number): boolean => {
        if (over.current !== null) over.current.innerHTML = look.ownCell(props.size, { open: thrown(ms) });
        // It is knocked as its front goes, and shakes as he begins to swell in it.
        const swells = ease(ms, SPEAKS - SWELLS, SPEAKS);
        if (el.current !== null) el.current.style.transform = `translateX(${(0.02 * leap(ms, SWINGS - 40, SWINGS + 160, 1) + 0.008 * swells * Math.sin(ms / 13)) * props.size.w}px)`;
        return ms < SPEAKS + 200;
      };
      draw(moves ? 0 : SPEAKS - SWELLS);
      return moves ? run(store.clock, (now) => draw(now / pace)) : undefined;
    }
    if (!moves) return;
    if (props.his === null) knock(KNOCK.door);
    return run(store.clock, (now) => {
      const ms = now / pace;
      if (over.current !== null) over.current.innerHTML = look.hisKnock(props.size, knocks(ms));
      if (el.current !== null) el.current.style.transform = props.his !== null && ms > KNOCKS_AT[0] ? knockedIn(ms, props.size.w) : knocked(now, props.big, props.size.w, props.size.h);
      return props.his !== null ? ms < KNOCKED_MS : now < SHAKES.ms;
    });
  }, [store, moves, props.his]);
  return <div ref={el} style={{ position: "absolute", inset: 0, transformOrigin: "50% 100%" }}>{props.children}{props.his !== null && <div ref={over} data-his-cell={props.his} style={{ position: "absolute", inset: 0, lineHeight: 0 }} />}</div>;
}

/**
 * A shut cell and its tag. One the page saw shut stands in the open cage's place first (`cage`, drawn as `shut`), shaking,
 * and goes with the thing in it (`figure`, whose place is `home` across the stage) to its own (`box`). `onDoor` says where
 * it is, so the open cage is not drawn under it, and `onHeard` that it is picked up, and set down. `big`: how big the slam was (`slamOf`); `of`: how many prices its tag counts; `stood`: it has stood there since it was shut, and goes at once (last-door.ts). `rides`: what hangs on it until it is set down, in a cage's own box.
 */
export function CellGoes(props: { readonly figure: FigureId; readonly home: number; readonly box: Rect; readonly cage: Rect; readonly onDoor: (door: Door) => void; readonly onHeard: (what: "goes" | "sits") => void; readonly big: number; readonly of: number; readonly stood: boolean; readonly rides: ReactNode; readonly shut: ReactNode; readonly cell: ReactNode; readonly tag: ReactNode }) {
  const bars = useRef<HTMLDivElement>(null);
  const el = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const store = useStore();
  const moves = useMoves();
  const now = useRef(props);
  now.current = props;
  const [there, setThere] = useState(false), [goes, setGoes] = useState(false);
  // Only as it is first drawn: a cell stands where it is from then on.
  useLayoutEffect(() => {
    const at = (): number => {
      const it = store.stageApi?.probe()?.figures.find((f) => f.id === now.current.figure);
      return it?.place ?? it?.x ?? now.current.home;
    };
    const from = at();
    if (!moves || Math.abs(from - now.current.home) < 2) return;
    let shut = true, gone = false;
    if (!now.current.stood) knock(KNOCK.door);
    setThere(true);
    setGoes(true);
    now.current.onDoor("there");
    const since = now.current.stood ? GIVE_UP : 0;
    const stop = run(store.clock, (on) => {
      const { box, cage, home, onDoor, big, of } = now.current;
      const ms = since + on;
      const left = on > GIVE_UP ? 0 : Math.min(1, Math.max(0, (at() - home) / (from - home)));
      if (shut && (left === 0 || (left < 0.98 && ms > SHAKES.ms))) {
        shut = false;
        setThere(false);
        if (left > 0) now.current.onHeard("goes");
      }
      // The open cage is there again once this one is out of its way.
      if (!gone && left < 0.55) {
        gone = true;
        onDoor("going");
      }
      const k = shut ? 1 : left;
      const mix = (a: number, b: number): number => a + (b - a) * k;
      const [wide, tall] = [mix(box.w, cage.w) / box.w, mix(box.h, cage.h) / box.h];
      if (bars.current !== null) bars.current.style.transform = knocked(ms, big, cage.w, cage.h);
      if (el.current !== null) el.current.style.transform = k === 0 ? "" : `translate(${mix(box.x, cage.x)}px, ${mix(box.y, cage.y)}px) scale(${wide}, ${tall}) translate(${-box.x}px, ${-box.y}px)`;
      if (tag.current !== null) {
        // As large as it reads at its place, however small the cell is, and stamped on.
        const stamped = ms < PAYS_AT ? 1 : 1 + 0.5 * Math.max(0, 1 - (ms - PAYS_AT) / 150) ** 2;
        Object.assign(tag.current.style, k === 0 ? { opacity: "", transform: "" } : { opacity: ms < countsAt(0, of) ? "0" : "", transformOrigin: `${box.x + box.w / 2}px ${box.y}px`, transform: `scale(${stamped / wide}, ${stamped / tall})` });
      }
      if (k === 0) {
        setGoes(false);
        onDoor(null);
        now.current.onHeard("sits");
      }
      return k > 0;
    });
    return () => {
      stop();
      now.current.onDoor(null);
    };
  }, [store]);
  const { box, cage } = props;
  return (
    <>
      {there && <div ref={bars} style={{ position: "absolute", left: cage.x, top: cage.y, width: cage.w, height: cage.h, transformOrigin: "50% 100%", zIndex: 1 }}>{props.shut}</div>}
      <div ref={el} style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformOrigin: "0 0", zIndex: 1 }}>
        <div style={there ? { opacity: 0 } : undefined}>{props.cell}</div>
        {goes && <div style={{ position: "absolute", left: box.x, top: box.y, transformOrigin: "0 0", transform: `scale(${box.w / cage.w}, ${box.h / cage.h})`, zIndex: 1 }}>{props.rides}</div>}
        <div ref={tag} style={{ position: "absolute", left: 0, top: 0, zIndex: 2 }}>{props.tag}</div>
      </div>
    </>
  );
}

/**
 * The cell the Doorman has let himself out of (table.tsx `ownWayOut`), open and empty at its place (`box`) for the rest of the
 * fight, its front gone and its bars bent. While he `comes` out of his livery in it ("changes") it stands where the door
 * shut on him (`cage`) and gives way round him; as he goes to his place it is set down at its own, and the open cage comes
 * back to where it stood (`CellGoes`, whose `onDoor` and `onHeard` these are). One shut round him where he stood `loose`
 * is no cage of the player's, and the open cage stands where it was all the while.
 */
export function CellLeft(props: { readonly comes: CageTold["gate"]; readonly box: Rect; readonly cage: Rect; readonly loose: boolean; readonly onDoor: (door: Door) => void; readonly onHeard: (what: "goes" | "sits") => void; readonly tag: ReactNode }) {
  const breaks = useRef<HTMLDivElement>(null);
  const stands = useRef<HTMLDivElement>(null);
  const store = useStore();
  const moves = useMoves();
  const pace = usePace();
  const now = useRef(props);
  now.current = props;
  const comes = moves && (props.comes === "changes" || props.comes === "free") ? props.comes : null;
  useLayoutEffect(() => {
    // The open cage is back in its place too where the step is cut short.
    if (comes === null) return now.current.onDoor(null);
    if (!now.current.loose) now.current.onDoor("there");
    const draw = (ms: number): boolean => {
      const { cage } = now.current;
      if (breaks.current !== null) breaks.current.innerHTML = look.ownCell({ w: cage.w, h: cage.h }, { open: 1, apart: ms });
      if (stands.current !== null) {
        stands.current.style.opacity = String(ease(ms, 0, GOES * 0.6));
        stands.current.style.transform = `translateY(${-0.3 * now.current.box.h * (1 - ease(ms, 0, GOES * 0.7))}px)`;
      }
      return ms < (comes === "changes" ? CHANGES : GOES);
    };
    draw(0);
    return run(store.clock, (ms) => {
      if (draw(ms / pace)) return true;
      if (comes === "changes") return false;
      // The open cage comes down once he is out from under it.
      now.current.onHeard("sits");
      if (!now.current.loose) now.current.onDoor("going");
      return false;
    });
  }, [store, moves, comes]);
  const { box, cage } = props;
  if (comes === "changes") return <div key="breaks" ref={breaks} data-cell-left="breaks" aria-hidden="true" style={{ position: "absolute", left: cage.x, top: cage.y, width: cage.w, height: cage.h, lineHeight: 0, zIndex: 1, pointerEvents: "none" }} />;
  return (
    <div key={comes ?? "stands"} ref={stands}>
      <div data-cell-left="" aria-hidden="true" style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, lineHeight: 0, zIndex: 1 }} dangerouslySetInnerHTML={{ __html: look.cage({ w: box.w, h: box.h }, { bow: 0.6, gate: null }) }} />
      <div style={{ position: "absolute", left: 0, top: 0, zIndex: 2 }}>{props.tag}</div>
    </div>
  );
}

/** How far a thing that stands up on the page has stood up, 0 to 1: its nerve is counted up and its bar fills with it (`rising`, `filled`). 1 for any other, and with motion off. */
export function useRises(rises: boolean): number {
  const store = useStore();
  const moves = useMoves();
  const pace = usePace();
  const [up, setUp] = useState(1);
  useLayoutEffect(() => {
    if (!rises || !moves) return;
    setUp(0);
    const stop = run(store.clock, (now) => {
      const k = ease(now / pace, GIVES_WAY, CHANGES - 120);
      setUp(k);
      return k < 1;
    });
    return () => {
      stop();
      setUp(1);
    };
  }, [store, moves, rises]);
  return up;
}
export const rising = (x: CageThing, up: number): CageThing => (up === 1 ? x : { ...x, nerve: Math.max(1, Math.round(x.nerve * up)) });
export const filled = (up: number): CSSProperties => (up === 1 ? {} : { clipPath: `inset(-2px ${100 * (1 - up)}% -2px -2px)` });
