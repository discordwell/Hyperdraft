// What changes on a plate in a fight goes to what it is now (2026-12-23, as asked: "a number that changes jumps where it
// could run; two things that change on one plate at once"). Guard's shield came and went between two frames, and pushed
// the health beside it aside as it did; a blow took the shield and the health in the same one. Now the shield makes its
// room and gives it back, a number runs, and health waits until the shield has answered.
//
// The numbers are the shell's to count (packages/shell/src/ui/numbers.ts); what stands here is the order they go in and
// the shield's own moves. Nothing moves at Instant or with motion off (lively.ts), and Fast takes half as long.

import { type CSSProperties, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { FigureId, PlateModel } from "../../../packages/shell/src/game.ts";
import { STAMP } from "../../../packages/shell/src/stage/timing.ts";
import { BLOCK_TIP } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { BlockShield, HpNumbers, usePlateText, valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { type TipWords, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { pressRoom } from "../../../packages/shell/src/theme/css.ts";
import { usePace } from "./lively.ts";

/** ms at Normal: how long health waits for the shield; how long the shield takes to come, to give under a blow, and to go; how long a status is seen to on its chip. */
const PLATE = { waits: 130, comes: 180, gives: 150, goes: 230, stamped: 260 } as const;

const HELD = { position: "relative", flex: "none", display: "inline-flex", alignItems: "center" } as const;
/** What the shield is taller than its row by, above and below, by the plate's `u`: it stands over it, so the plate is as tall with a shield as without. */
const SPILLS = 3;
/** The room between two things in a plate's row, by its `u` (packages/shell/src/ui/plate/Plate.tsx). */
const GAP = 6;

/**
 * On a phone the shield stands at its plate's left, over the line of signs, with the health and its bar beside it: its
 * number at 15.5 px at the least (as asked, 2026-12-23: in the health's row it was drawn 11 px high in a shield 14 px wide,
 * and could hardly be read).
 */
const ON_PHONE = { px: 15.5, h: 22, beside: 3 } as const;
const phoneShield = (n: number): { readonly w: number; readonly h: number } => ({ w: 18 + 8.5 * (String(n).length - 1), h: ON_PHONE.h });
/** The room a phone's plate at scale `u` keeps at its left for a shield of `n`. */
export const shieldRoom = (n: number, u: number): CSSProperties => ({ paddingLeft: n > 0 ? phoneShield(n).w + 2 * ON_PHONE.beside : 3 * u, transition: "padding-left var(--t-fast) ease-out" });
const phonePlace = (n: number): CSSProperties => ({ position: "absolute", left: ON_PHONE.beside, top: 1, ...pressRoom(phoneShield(n)), boxSizing: "content-box", color: "var(--chip)" });

/** The shield's shape, `w` by `h`. */
const Shape = ({ w, h }: { readonly w: number; readonly h: number }) => (
  <svg width={w} height={h} viewBox="0 0 24 26" preserveAspectRatio="none" aria-hidden="true" style={{ flex: "none", gridArea: "1/1" }}>
    <path d="M12 1L22 5V12C22 18 17.5 22.5 12 25C6.5 22.5 2 18 2 12V5Z" style={{ fill: "currentColor", stroke: "var(--chip-frame)", strokeWidth: 1.5 }} />
  </svg>
);

/** The shield with its number in it on a phone's plate; a press on it says what Guard is. */
function PhoneShield(props: { readonly figure: FigureId; readonly n: number; readonly tip: TipWords }) {
  const tip = useTip(props.tip);
  return (
    <span {...tip} role="img" aria-label={props.tip.title} style={{ display: "grid", placeItems: "center" }}>
      <Shape {...phoneShield(props.n)} />
      <span className="display" data-value-of={valueField.block(props.figure)} style={{ gridArea: "1/1", position: "relative", fontSize: ON_PHONE.px, lineHeight: 1, color: "var(--on-chip)", paddingBottom: 2 }}>
        {props.n}
      </span>
    </span>
  );
}

/** Guard's shield while there is any. `comes`: it was not there when the plate was drawn first. */
function Shield(props: { readonly figure: FigureId; readonly n: number; readonly u: number; readonly comes: boolean }) {
  const { n, u } = props, words = useStore().game.words.block, pace = usePace(), phone = useForm() === "phone";
  const box = useRef<HTMLSpanElement>(null), was = useRef(props.comes ? 0 : n);
  useLayoutEffect(() => {
    const from = was.current, el = box.current;
    was.current = n;
    if (from === n || el === null || pace === 0) return;
    if (from === 0 && phone) el.animate([{ opacity: 0, transform: "scale(.5)" }, { opacity: 1, transform: "scale(1.2)", offset: 0.6 }, { transform: "scale(1)" }], { duration: PLATE.comes * pace, easing: "ease-out" });
    else if (from === 0) el.animate([{ width: "0px", marginRight: `${-GAP * u}px`, opacity: 0, transform: "scale(.5)" }, { width: `${el.offsetWidth}px`, marginRight: "0px", opacity: 1, transform: "scale(1.2)", offset: 0.6 }, { transform: "scale(1)" }], { duration: PLATE.comes * pace, easing: "ease-out" });
    else el.animate([{}, { transform: n < from ? "scale(.8) rotate(-7deg)" : "scale(1.2)", offset: 0.35 }, {}], { duration: PLATE.gives * pace, easing: "ease-out" });
  }, [n, pace, u, phone]);
  return (
    <span ref={box} style={phone ? phonePlace(n) : { ...HELD, marginBlock: -SPILLS * u }}>
      {phone ? <PhoneShield figure={props.figure} n={n} tip={BLOCK_TIP(n, words)} /> : <BlockShield figure={props.figure} n={n} u={u} tip={BLOCK_TIP(n, words)} />}
    </span>
  );
}

/** The shield as its last Guard goes: it bursts outward, and what stood beside it takes its room. */
function ShieldGone(props: { readonly u: number; readonly done: () => void }) {
  const { u } = props, pace = usePace(), phone = useForm() === "phone", box = useRef<HTMLSpanElement>(null), done = useRef(props.done), s = 28 * u;
  done.current = props.done;
  useLayoutEffect(() => {
    const el = box.current;
    if (el === null || pace === 0) return done.current();
    const full = phone ? {} : { width: `${s}px`, marginRight: "0px" }, none = phone ? {} : { width: "0px", marginRight: `${-GAP * u}px` };
    const goes = el.animate([{ ...full, opacity: 1, transform: "scale(1)" }, { ...full, opacity: 0, transform: "scale(1.5)", offset: 0.55 }, { ...none, opacity: 0, transform: "scale(1.5)" }], { duration: PLATE.goes * pace, easing: "ease-out", fill: "forwards" });
    goes.onfinish = () => done.current();
    return () => goes.cancel();
  }, [pace, s, u, phone]);
  return (
    <span ref={box} aria-hidden="true" data-shield-gone="" style={phone ? { ...phonePlace(0), pointerEvents: "none" } : { ...HELD, marginBlock: -SPILLS * u, width: s, height: s * 1.07, color: "var(--chip)" }}>
      <Shape {...(phone ? phoneShield(0) : { w: s, h: s * 1.07 })} />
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
      const chip = document.querySelector<HTMLElement>(`[data-status-of="${CSS.escape(figure)}"][data-status="${CSS.escape(glyph)}"]`), row = chip?.closest("[data-status-row],[data-marks-of]");
      if (chip == null || row == null) continue;
      // One that comes makes its room as it does, like the shield: the marks beside it stepped aside before the stamp was down.
      const none = had === undefined ? { width: "0px", marginRight: `-${getComputedStyle(row).columnGap}`, opacity: 0 } : {}, whole = had === undefined ? { width: `${chip.offsetWidth}px`, marginRight: "0px", opacity: 1 } : {};
      chip.animate([{ ...none, transform: "scale(1)" }, { ...whole, transform: "scale(1.5)", offset: 0.35 }, { ...whole, transform: "scale(1)" }], { duration: PLATE.stamped * pace, delay: glyph === "lamp" ? 0 : STAMP.land * pace, easing: "ease-out", fill: "backwards" });
    }
  });
}

/**
 * Her health with what her next turn finds of it right behind it, as large as it is: "70 → 51/70" (2026-12-24, as asked, after
 * a stranger who lost 19 and trusted her own sum over the small "→ 51": "The number that says how a turn ends is the most
 * important one on the page"). `next` is that number (fight.tsx `NextHealth`), null where there is none; `whole`: with the
 * most she has after it, which her bar and her words say where the plate has no room.
 */
export type NextOn = { readonly next: ReactNode; readonly whole: boolean };
function HpWithNext(props: { readonly figure: FigureId; readonly hp: number; readonly max: number; readonly u: number } & NextOn) {
  const { figure, u } = props, fs = usePlateText();
  return (
    <span className="display" style={{ display: "inline-flex", alignItems: "baseline", fontSize: fs(22 * u), lineHeight: 1, whiteSpace: "nowrap", flex: "none", color: "var(--on-plate)", background: "var(--hp-back)", padding: `${u}px ${4 * u}px`, borderRadius: 4 * u }}>
      <span data-value-of={valueField.hp(figure)}>{props.hp}</span>
      {props.next}
      {props.whole && <span data-value-of={valueField.maxHp(figure)} style={{ fontSize: fs(Math.max(12, 14 * u)) }}>/{props.max}</span>}
    </span>
  );
}

function PlateHealth(props: { readonly plate: PlateModel; readonly u: number; readonly on?: NextOn }) {
  const { figure, hp, maxHp, block } = props.plate, { u } = props, pace = usePace();
  const [was, setWas] = useState(block), [gone, setGone] = useState(false), [answers, setAnswers] = useState(false), stood = useRef(false);
  if (was !== block) {
    setWas(block);
    // The blow that takes the last of it takes the shield off; the next Guard puts it on again.
    setGone(block === 0 && pace > 0);
    setAnswers(pace > 0);
  }
  useLayoutEffect(() => void (stood.current = true), []);
  useEffect(() => {
    const t = setTimeout(() => setAnswers(false), PLATE.waits * pace);
    return () => clearTimeout(t);
  }, [block, pace]);
  useStamped(props.plate);
  return (
    <>
      {block > 0 ? <Shield figure={figure} n={block} u={u} comes={stood.current} /> : gone ? <ShieldGone u={u} done={() => setGone(false)} /> : null}
      <span data-value-waits={answers ? "" : undefined} style={{ display: "contents" }}>
        {props.on === undefined ? <HpNumbers figure={figure} hp={hp} max={maxHp} u={u} /> : <HpWithNext figure={figure} hp={hp} max={maxHp} u={u} {...props.on} />}
      </span>
    </>
  );
}

/** A plate of the fight's, whose shield and health move (`Plate` draws the rest as it is). `on`: what stands right behind the health, hers alone. */
export const moving = (plate: PlateModel, u = 1, on?: NextOn): PlateModel => ({ ...plate, block: 0, instead: { drawn: <PlateHealth plate={plate} u={u} {...(on === undefined ? {} : { on })} />, said: `health ${plate.hp} of ${plate.maxHp}`, bar: true } });
