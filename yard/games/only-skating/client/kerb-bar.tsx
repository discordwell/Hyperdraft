// What she has, on the kerb of every page between fights (kerb.tsx; docs/yard/only-skating/frame.md, section 1), left to
// right: her health as the page's largest number with its plasters, her coin in nuts, her debts' count and her blessings;
// then the act and its place, and her parts up to the tail. Each says what it did on the strip, and carries the same names
// on the page, by which what flies finds it (takings.tsx). The deck, the map, the wiki and the radio stand at the page's
// top (corner.tsx).

import type { CSSProperties, ReactNode } from "react";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { ATTR } from "../../../packages/shell/src/page.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { VariantMark } from "../../../packages/shell/src/ui/RunBar.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { ActPlace, Blessings, DebtCount, blessingsByGod, placeNow, useBarStands } from "./bar.tsx";
import { BehindItem } from "./grid.tsx";
import { KERB, KerbSign, KerbStone, Plasters, STENCIL, TAIL } from "./kerb.tsx";
import { marginOf } from "./margins.ts";
import { PhoneBlessings, PhoneDebts, PhoneParts } from "./phone/bar.tsx";
import { PartHeld } from "./pops.tsx";
import type { Model, Shape, SkateObs } from "./shape.tsx";
import { FIG, VALUE, pageObs } from "./shape.tsx";
import { TakeBack, undoRoom } from "./take-back.tsx";
import { Takings } from "./takings.tsx";

/** The page's width the drawing's sizes hold at, and the least share of them a narrower page has. */
const FULL = 1665;
const LEAST = 0.68;

/** The sizes of the row, in design px. */
export type Sizes = { readonly edge: number; readonly gap: number; readonly hp: number; readonly plaster: number; readonly wide: number; readonly n: number; readonly sign: number; readonly part: number };
export const kerbSizes = (w: number, phone: boolean): Sizes => {
  const edge = marginOf(w, phone);
  if (phone) return { edge, gap: 6, hp: 42, plaster: 34, wide: 108, n: 24, sign: 26, part: 24 };
  const k = Math.min(1, Math.max(LEAST, w / FULL));
  return { edge, gap: 14 * k, hp: 73 * Math.max(0.8, k), plaster: 52 * Math.max(0.8, k), wide: 176 * k, n: 42 * Math.max(0.8, k), sign: 38 * Math.max(0.8, k), part: 44 * Math.max(0.86, k) };
};

export const ROW: CSSProperties = { display: "inline-flex", alignItems: "center", flex: "none", whiteSpace: "nowrap" };
/** The room a number of `n` letters keeps, so that nothing after it moves as it changes. */
export const room = (n: number): CSSProperties => ({ minWidth: `${n * 0.42}em`, display: "inline-block", boxSizing: "content-box" });

/** A thing of hers on the stone that says itself when pointed at. */
function Said(props: { readonly tip: TipWords; readonly label: string; readonly gap: number; readonly region?: string; readonly children: ReactNode; readonly style?: CSSProperties }) {
  const tip = useTip(props.tip), phone = useForm() === "phone";
  return (
    <span {...tip} role="img" aria-label={props.label} {...(props.region === undefined ? {} : { "data-region": props.region })} style={{ ...ROW, gap: props.gap, ...(phone ? { minHeight: PHONE.tap } : {}), ...props.style }}>
      {props.children}
    </span>
  );
}

/** Her health: the number, and its plasters beside it. */
function Health(props: { readonly hp: number; readonly max: number; readonly s: Sizes; readonly healed: number | undefined }) {
  const { hp, max, s } = props, phone = useForm() === "phone";
  return (
    <Said region="health" label={`Health ${hp} of ${max}`} gap={s.gap * (phone ? 0.8 : 1.1)} tip={{ title: `Health ${hp}`, line: `${hp} of ${max}. At 0 the run is over.` }}>
      <span data-value-of={valueField.hp(FIG.hero)} style={{ ...STENCIL, ...room(2), fontSize: s.hp }}>{hp}</span>
      <Plasters hp={hp} max={max} wide={s.wide} h={s.plaster} />
      {props.healed !== undefined && <Healed n={props.healed} px={s.n} />}
    </Said>
  );
}

/** Her coin, and after it what she owes and what she was given for it (`gods` false: they stand elsewhere). */
export function Owns(props: ViewProps<Shape> & { readonly o: SkateObs; readonly s: Sizes; readonly gods?: boolean; /** How much of the row what she owes may take. */ readonly wide?: number }) {
  const { o, s } = props, m: Model = props.model, phone = props.box.form === "phone";
  // The coin as the replay has folded it, as the health is: a loot takes it on the blow.
  const gold = m.view?.gold ?? o.run.gold;
  return (
    <>
      <Takings
        model={m}
        purse={(waits) => (
          <span style={{ display: "contents" }} {...(waits ? { [ATTR.valueWaits]: "" } : {})}>
            <Said label={`Coin ${gold}`} gap={phone ? 3 : 5} tip={{ title: `Coin ${gold}`, line: "Fights pay it. A shop takes it." }} style={{ marginLeft: s.gap * (phone ? 0.6 : 1.4) }}>
              <KerbSign of="nuts" w={s.sign} h={s.sign} />
              <span data-value-of={VALUE.gold} style={{ ...STENCIL, ...room(phone ? 2 : 3), fontSize: s.n }}>{gold}</span>
            </Said>
          </span>
        )}
      />
      {props.gods !== false && <Owed o={o} s={s} {...(props.wide === undefined ? {} : { wide: props.wide })} />}
    </>
  );
}

/** How many debts she owes, and her blessings, one mark a god. */
export function Owed(props: { readonly o: SkateObs; readonly s: Sizes; /** The room they have; where it does not hold a mark a god, her blessings are one count. */ readonly wide?: number }) {
  const { gods, screen } = props.o, phone = useForm() === "phone", few = godsAsOne(gods, props.wide ?? Infinity);
  // In a fight a debt is a mark on her, which what a card does to it finds by her name.
  const on = screen.view === "encounter" ? { "data-status-of": FIG.hero, "data-status": "debt" } : {};
  return (
    <>
      {gods.owed.length > 0 && <span style={ROW} {...on}>{phone ? <PhoneDebts gods={gods} /> : <DebtCount gods={gods} px={props.s.n * 0.72} />}</span>}
      {phone || few ? <PhoneBlessings gods={gods} /> : <Blessings gods={gods} size={30} />}
    </>
  );
}
/** What one god's mark asks, with how many of his she has; what her blessings ask as one count; and what a debt's count does. */
const GOD_W = 46, ONE_COUNT = 120, DEBT_W = 66;
const godsAsOne = (gods: SkateObs["gods"], wide: number): boolean => blessingsByGod(gods).length * GOD_W > wide;
/** The room `Owed` takes of `wide` px. */
export function owedW(gods: SkateObs["gods"], wide: number): number {
  const by = blessingsByGod(gods).length;
  return (gods.owed.length > 0 ? DEBT_W : 0) + (by === 0 ? 0 : godsAsOne(gods, wide) ? ONE_COUNT : by * GOD_W);
}

/** Health a rest or the way between acts gave back, beside her plasters until the next step, so it is seen. */
function Healed(props: { readonly n: number; readonly px: number }) {
  return (
    <span data-region="rested" role="img" aria-label={`${props.n} health back`} style={{ ...STENCIL, fontSize: props.px, color: "var(--game-verdigris)" }}>
      +{props.n}
    </span>
  );
}

/** From one part of hers to the next, in `wide` px: beside each other, or laid over each other. */
const partsStep = (n: number, px: number, wide: number): number => (n < 2 ? px + 8 : Math.min(px + 8, (wide - px) / (n - 1)));
/** Laid closer than this a part cannot be told: their number stands there, their names behind it. */
const LEAST_STEP = 20;

/** Her parts from the tail inwards, laid over each other where there are more of them than their room holds, and their number where they could not be told. */
export function PartsRow(props: { readonly o: SkateObs; readonly pops: NonNullable<Model["pops"]>; readonly px: number; readonly wide: number }) {
  const parts = props.o.run.relics, n = parts.length, phone = useForm() === "phone";
  if (n === 0) return null;
  const step = partsStep(n, props.px, props.wide);
  if (phone || step < LEAST_STEP) return <span style={ROW}><PhoneParts parts={parts} /></span>;
  return (
    <span data-region="parts" style={ROW}>
      {parts.map((p, i) => (
        <span key={p.relic} style={{ display: "inline-flex", marginLeft: i === 0 ? 0 : step - props.px }}>
          <PartHeld part={p} pops={props.pops} size={props.px} />
        </span>
      ))}
    </span>
  );
}

/** How far the act and its place stand after her things, on a page with room and on a closer one, and the room their words take. */
const ACT = { off: 90, close: 32, w: 140 } as const;

/** The row on the stone, by the name the shell has for a run's row, with what the shell says in one: how the run is tuned, and that this browser keeps no save. */
export function KerbRow(props: { readonly o: SkateObs; readonly style: CSSProperties; readonly children: ReactNode; readonly end?: ReactNode }) {
  const unsaved = useSnap().shell.saveError !== null;
  return (
    <div data-region="run-bar" className="ink display" style={{ position: "absolute", display: "flex", alignItems: "center", boxSizing: "border-box", background: "none", ...props.style }}>
      {props.children}
      <VariantMark name={props.o.run.tuning?.name ?? null} named />
      <span style={{ flex: 1 }} />
      {props.end}
      {unsaved && <span className="small">Not saving: this browser blocked storage.</span>}
    </div>
  );
}

/** What her health and her coin take of the row. */
const hersW = (s: Sizes): number => 0.84 * s.hp + 1.1 * s.gap + s.wide + 2.4 * s.gap + s.sign + 5 + 1.26 * s.n;

/** What is on the kerb of every page between fights. */
export function KerbBar(props: ViewProps<Shape>) {
  useBarStands();
  const m = props.model, o = pageObs(m);
  if (o === null) return null;
  const { size } = props.box, form = props.box.form ?? "desk", phone = form === "phone", s = kerbSizes(size.w, phone), kerb = KERB[form], tail = TAIL[form];
  const h = kerb.iron + kerb.stone, end = tail.w + s.edge + undoRoom(form) + (phone ? 8 : 22);
  // A page as narrow as a tablet's leaves the act out, as a phone does (the map says it): its room is the parts'.
  const act = phone || size.w < 1300 ? 0 : size.w < 1500 ? ACT.close : ACT.off;
  const left = size.w - s.edge - hersW(s) - s.gap - end, owed = owedW(o.gods, left);
  const wide = Math.max(0, left - owed - 4 * s.gap - (act === 0 ? 0 : act + ACT.w));
  return (
    <div data-region="kerb" style={{ position: "absolute", left: 0, top: size.h - h, width: size.w, height: h, zIndex: 1 }}>
      <KerbStone {...kerb} />
      <KerbRow o={o} style={{ left: 0, top: kerb.iron, width: size.w, height: kerb.stone, padding: `0 ${end}px 0 ${s.edge}px`, gap: s.gap }} end={<PartsRow o={o} pops={m.pops ?? []} px={s.part} wide={wide} />}>
        <Health hp={m.view?.hp ?? o.run.hp} max={o.run.maxHp} s={s} healed={m.rest?.heal} />
        <Owns {...props} o={o} s={s} wide={left} />
        <BehindItem o={o} />
        {act > 0 && <ActPlace act={o.run.act} place={placeNow(o)} style={{ marginLeft: act }} />}
      </KerbRow>
      <TakeBack edge={s.edge} />
    </div>
  );
}
