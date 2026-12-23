// What changes on a plate in a fight goes to what it is now (2026-12-23, as asked: "a number that changes jumps where it
// could run; two things that change on one plate at once"). Guard's shield came and went between two frames, and pushed
// the health beside it aside as it did; a blow took the shield and the health in the same one. Now the shield makes its
// room and gives it back, a number runs, and health waits until the shield has answered.
//
// The number a page is read by (`data-value-of`) is the true one from the first frame: the one that runs is drawn in its
// place. Nothing runs at Instant or with motion off (lively.ts), and Fast takes half as long.

import { type RefObject, useLayoutEffect, useRef, useState } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { FigureId, PlateModel } from "../../../packages/shell/src/game.ts";
import { STAMP } from "../../../packages/shell/src/stage/timing.ts";
import { BLOCK_TIP } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { BlockShield, shieldFontSize, usePlateText, valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { usePace } from "./lively.ts";

/** ms at Normal: how long a number runs, by how far it goes; how long health waits for the shield; how long the shield takes to come, to give under a blow, and to go; how long a status is seen to on its chip. */
export const PLATE = { least: 140, each: 9, most: 300, waits: 130, comes: 180, gives: 150, goes: 230, stamped: 260 } as const;
export const runsFor = (from: number, to: number): number => Math.min(PLATE.most, PLATE.least + PLATE.each * Math.abs(to - from));

/** The number to show `t` ms after it set out from `from` for `to`: fast at first, and there in time. Pure. */
export function numberAt(from: number, to: number, t: number, ms: number): number {
  const u = ms <= 0 ? 1 : Math.max(0, Math.min(1, t / ms));
  return Math.round(from + (to - from) * (1 - (1 - u) ** 2));
}

/** Runs the number in `over` to `n` whenever it changes, in the place of the true one, which `truth` finds. */
function useRun(n: number, over: RefObject<HTMLSpanElement | null>, truth: () => HTMLElement | null, wait: () => number, flows: boolean): void {
  const shown = useRef(n), pace = usePace(), now = useRef({ truth, wait });
  now.current = { truth, wait };
  useLayoutEffect(() => {
    const from = shown.current, a = now.current.truth(), b = over.current;
    if (from === n || a === null || b === null || pace === 0) {
      shown.current = n;
      return;
    }
    const began = performance.now() + now.current.wait() * pace, ms = runsFor(from, n) * pace;
    let frame = 0;
    const rest = () => {
      b.style.visibility = "hidden";
      if (flows) b.style.display = "none";
      a.style.position = a.style.opacity = "";
    };
    const go = (t: number) => {
      shown.current = numberAt(from, n, t - began, ms);
      b.textContent = String(shown.current);
      if (shown.current === n) rest();
      else frame = requestAnimationFrame(go);
    };
    b.style.visibility = "visible";
    if (flows) {
      b.style.display = "inline";
      a.style.position = "absolute";
    }
    a.style.opacity = "0";
    go(performance.now());
    return () => {
      cancelAnimationFrame(frame);
      rest();
    };
  }, [n, pace, over, flows]);
}

/** Health as the shell's plate writes it (packages/shell/src/ui/plate/PlateParts.tsx `HpNumbers`), its number running. */
function Health(props: { readonly figure: FigureId; readonly hp: number; readonly max: number; readonly u: number; readonly wait: () => number }) {
  const { u } = props, fs = usePlateText(), truth = useRef<HTMLSpanElement>(null), over = useRef<HTMLSpanElement>(null);
  useRun(props.hp, over, () => truth.current, props.wait, true);
  return (
    <span className="display" style={{ position: "relative", fontSize: fs(22 * u), lineHeight: 1, whiteSpace: "nowrap", flex: "none", color: "var(--on-plate)", background: "var(--hp-back)", padding: `${1 * u}px ${4 * u}px`, borderRadius: 4 * u }}>
      <span ref={truth} data-value-of={valueField.hp(props.figure)}>{props.hp}</span>
      <span ref={over} aria-hidden="true" style={{ display: "none" }} />
      <span data-value-of={valueField.maxHp(props.figure)} style={{ fontSize: Math.max(12, 14 * u) }}>
        /{props.max}
      </span>
    </span>
  );
}

const HELD = { position: "relative", flex: "none", display: "inline-flex", alignItems: "center" } as const;
/** What the shield is taller than its row by, above and below, by the plate's `u`: it stands over it, so the plate is as tall with a shield as without. */
const SPILLS = 3;
/** The room between two things in a plate's row, by its `u` (packages/shell/src/ui/plate/Plate.tsx). */
const GAP = 6;

/** Guard's shield while there is any. `comes`: it was not there when the plate was drawn first. */
function Shield(props: { readonly figure: FigureId; readonly n: number; readonly u: number; readonly comes: boolean }) {
  const { n, u } = props, words = useStore().game.words.block, fs = usePlateText(), pace = usePace();
  const box = useRef<HTMLSpanElement>(null), over = useRef<HTMLSpanElement>(null), was = useRef(props.comes ? 0 : n);
  const most = Math.max(n, was.current);
  useRun(n, over, () => box.current?.querySelector<HTMLElement>("[data-value-of]") ?? null, () => 0, false);
  useLayoutEffect(() => {
    const from = was.current, el = box.current;
    was.current = n;
    if (from === n || el === null || pace === 0) return;
    if (from === 0) el.animate([{ width: "0px", marginRight: `${-GAP * u}px`, opacity: 0, transform: "scale(.5)" }, { width: `${el.offsetWidth}px`, marginRight: "0px", opacity: 1, transform: "scale(1.2)", offset: 0.6 }, { transform: "scale(1)" }], { duration: PLATE.comes * pace, easing: "ease-out" });
    else el.animate([{}, { transform: n < from ? "scale(.8) rotate(-7deg)" : "scale(1.2)", offset: 0.35 }, {}], { duration: PLATE.gives * pace, easing: "ease-out" });
  }, [n, pace, u]);
  return (
    <span ref={box} style={{ ...HELD, marginBlock: -SPILLS * u }}>
      <BlockShield figure={props.figure} n={n} u={u} tip={BLOCK_TIP(n, words)} />
      <span ref={over} aria-hidden="true" className="display" style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", visibility: "hidden", fontSize: fs(shieldFontSize(most, u)), lineHeight: 1, color: "var(--on-chip)", paddingBottom: 2, pointerEvents: "none" }} />
    </span>
  );
}

/** The shield as its last Guard goes: it bursts outward, and what stood beside it takes its room. */
function ShieldGone(props: { readonly u: number; readonly done: () => void }) {
  const { u } = props, pace = usePace(), box = useRef<HTMLSpanElement>(null), done = useRef(props.done), s = 28 * u;
  done.current = props.done;
  useLayoutEffect(() => {
    const el = box.current;
    if (el === null || pace === 0) return done.current();
    const full = { width: `${s}px`, marginRight: "0px" };
    const goes = el.animate([{ ...full, opacity: 1, transform: "scale(1)" }, { ...full, opacity: 0, transform: "scale(1.5)", offset: 0.55 }, { width: "0px", marginRight: `${-GAP * u}px`, opacity: 0, transform: "scale(1.5)" }], { duration: PLATE.goes * pace, easing: "ease-out", fill: "forwards" });
    goes.onfinish = () => done.current();
    return () => goes.cancel();
  }, [pace, s, u]);
  return (
    <span ref={box} aria-hidden="true" data-shield-gone="" style={{ ...HELD, marginBlock: -SPILLS * u, width: s, height: s * 1.07, color: "var(--chip)" }}>
      <svg width={s} height={s * 1.07} viewBox="0 0 24 26" style={{ flex: "none" }}>
        <path d="M12 1L22 5V12C22 18 17.5 22.5 12 25C6.5 22.5 2 18 2 12V5Z" style={{ fill: "currentColor", stroke: "var(--chip-frame)", strokeWidth: 1.5 }} />
      </svg>
    </span>
  );
}

/** A status that comes or grows is seen to on its chip, as the stamp that puts it on slams down on the figure (packages/shell/src/stage/timing.ts `STAMP`); a light lit counts at once. */
function useStamped({ figure, statuses }: PlateModel): void {
  const was = useRef<ReadonlyMap<string, number> | null>(null), pace = usePace();
  useLayoutEffect(() => {
    const before = was.current;
    was.current = new Map(statuses.map((s) => [s.glyph, s.n]));
    if (before === null || pace === 0) return;
    for (const { glyph, n } of statuses) {
      const had = before.get(glyph);
      if (had !== undefined && n <= had) continue;
      const chip = document.querySelector(`[data-status-of="${CSS.escape(figure)}"][data-status="${CSS.escape(glyph)}"]`);
      chip?.animate([{ transform: "scale(1)", opacity: had === undefined ? 0 : 1 }, { transform: "scale(1.5)", opacity: 1, offset: 0.35 }, { transform: "scale(1)", opacity: 1 }], { duration: PLATE.stamped * pace, delay: glyph === "lamp" ? 0 : STAMP.land * pace, easing: "ease-out", fill: "backwards" });
    }
  });
}

function PlateHealth(props: { readonly plate: PlateModel; readonly u: number }) {
  const { figure, hp, maxHp, block } = props.plate, { u } = props, pace = usePace();
  const [gone, setGone] = useState(false), stood = useRef(false), had = useRef({ block, at: -Infinity });
  if (had.current.block !== block) {
    // The blow that takes the last of it takes the shield off; the next Guard puts it on again.
    if ((block === 0) !== gone) setGone(block === 0 && pace > 0);
    had.current = { block, at: performance.now() };
  }
  useLayoutEffect(() => void (stood.current = true), []);
  useStamped(props.plate);
  return (
    <>
      {block > 0 ? <Shield figure={figure} n={block} u={u} comes={stood.current} /> : gone ? <ShieldGone u={u} done={() => setGone(false)} /> : null}
      <Health figure={figure} hp={hp} max={maxHp} u={u} wait={() => Math.max(0, PLATE.waits - (performance.now() - had.current.at))} />
    </>
  );
}

/** A plate of the fight's, whose shield and health move (`Plate` draws the rest as it is). */
export const moving = (plate: PlateModel, u = 1): PlateModel => ({ ...plate, block: 0, instead: { drawn: <PlateHealth plate={plate} u={u} />, said: `health ${plate.hp} of ${plate.maxHp}`, bar: true } });
