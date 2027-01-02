// What she has, on the kerb of every page between fights (kerb.tsx; docs/yard/only-skating/frame.md, section 1), left to
// right: her health as the page's largest number with its plasters, her coin, what she owes the gods and what they
// gave her, and her parts (`STANDS`). Each says itself when pointed at, and carries the same names on the page as in a
// fight, by which what flies finds it (takings.tsx). The deck, the map, the wiki and the radio stand at the page's top
// (corner.tsx); the act and its place are said by the map there.

import { part } from "../content/keys.ts";
import type { CSSProperties, ReactNode } from "react";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { ATTR } from "../../../packages/shell/src/page.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { VariantMark } from "../../../packages/shell/src/ui/RunBar.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { Blessings, DebtCount, blessingsByGod, useBarStands } from "./bar.tsx";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import { BehindItem, readsOf } from "./grid.tsx";
import { Price, deedWide } from "./cost.tsx";
import { KerbSign, KerbStone, Plasters, STENCIL, kerbH, kerbOf } from "./kerb.tsx";
import { marginOf } from "./margins.ts";
import { MARK_H } from "./marks.tsx";
import { PhoneBlessings, PhoneDebts, PhoneParts } from "./phone/bar.tsx";
import { PartHeld, towedOn, withTowed } from "./pops.tsx";
import type { Model, Shape, SkateObs } from "./shape.tsx";
import { FIG, VALUE, pageObs } from "./shape.tsx";
import { pictureStands } from "./over.tsx";
import { TakeBack, undoRoom } from "./take-back.tsx";
import { Takings } from "./takings.tsx";
import { unit, unitOf } from "./unit.ts";
import { tailW } from "./way-on.tsx";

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

/** A number of hers with its foot there: the letters' own room under them hangs over it. */
const FOOT: CSSProperties = { lineHeight: 0.86, marginBottom: "-0.07em", paddingBottom: 0 };

/** A thing of hers on the stone that says itself when pointed at. */
function Said(props: { readonly tip: TipWords; readonly label: string; readonly gap: number; readonly region?: string; readonly children: ReactNode; readonly style?: CSSProperties }) {
  const tip = useTip(props.tip), phone = useForm() === "phone";
  return (
    <span {...tip} role="img" aria-label={props.label} {...(props.region === undefined ? {} : { "data-region": props.region })} style={{ ...ROW, gap: props.gap, ...(phone ? { minHeight: PHONE.tap } : {}), ...props.style }}>
      {props.children}
    </span>
  );
}

/** Her coin, and after it what she owes and what she was given for it (`gods` false: they stand elsewhere). */
export function Owns(props: ViewProps<Shape> & { readonly o: SkateObs; readonly s: Sizes; readonly gods?: boolean; /** Its number and its picture have their feet on one line. */ readonly stands?: boolean }) {
  const { o, s } = props, m: Model = props.model, phone = props.box.form === "phone";
  // The coin as the replay has folded it, as the health is: a loot takes it on the blow.
  const gold = m.view?.gold ?? o.run.gold;
  return (
    <>
      <Takings
        model={m}
        purse={(waits) => (
          <span style={{ display: "contents" }} {...(waits ? { [ATTR.valueWaits]: "" } : {})}>
            <Said label={`Coin ${gold}`} gap={phone ? 3 : props.stands === true ? s.sign * 0.18 : 5} tip={{ title: `Coin ${gold}`, line: "Fights pay it. A shop takes it." }} style={{ marginLeft: s.gap * (phone ? 0.6 : 1.4), ...(props.stands === true ? { alignItems: "flex-end" } : {}) }}>
              <KerbSign of="coins" w={s.sign} h={s.sign} />
              <span data-value-of={VALUE.gold} style={{ ...STENCIL, ...room(phone ? 2 : 3), ...(props.stands === true ? FOOT : {}), fontSize: s.n }}>{gold}</span>
            </Said>
          </span>
        )}
      />
      {props.gods !== false && <Owed o={o} s={s} />}
    </>
  );
}

/** How many debts she owes, and her blessings, one mark a god. */
export function Owed(props: { readonly o: SkateObs; readonly s: Sizes; /** How high each is, in design px: in a fight, by her numbers there. */ readonly h?: number; /** Her blessings are one count, where a mark a god has no room. */ readonly few?: boolean }) {
  const { gods, screen } = props.o, phone = useForm() === "phone", h = props.h ?? props.s.n * 0.8;
  // In a fight a debt is a mark on her, which what a card does to it finds by her name.
  const on = screen.view === "encounter" ? { "data-status-of": FIG.hero, "data-status": "debt" } : {};
  return (
    <span style={{ display: "contents", ...unit(1) }}>
      {gods.owed.length > 0 && <span style={ROW} {...on}>{phone ? <PhoneDebts gods={gods} /> : <DebtCount gods={gods} h={h} />}</span>}
      {phone || props.few === true ? <PhoneBlessings gods={gods} /> : <Blessings gods={gods} h={h} />}
    </span>
  );
}
/**
 * The room `Owed` takes, its marks `h` px high, `gap` between what she owes and what she was given. Regression (Act 3's
 * reward pages, 2026-12-24): a mark counted 46 px whatever it said, and with how many of a god's she has it is half as wide
 * again, so her first parts lay on the last of three.
 */
export function owedW(gods: SkateObs["gods"], h: number, few: boolean, gap: number): number {
  const by = blessingsByGod(gods), held = by.reduce((n, x) => n + x.held.length, 0);
  const owes = gods.owed.length === 0 ? 0 : deedWide(h, 1, 1);
  const given = by.length === 0 ? 0 : few ? deedWide(MARK_H.phone, by.length, held > by.length ? 1 : 0) + 8 : by.reduce((w, x) => w + deedWide(h, 1, x.held.length > 1 ? 1 : 0), 8 * (by.length - 1));
  return owes + given + (owes > 0 && given > 0 ? gap : 0);
}

/** From one part of hers to the next, in `wide` px: beside each other, or laid over each other. */
const partsStep = (n: number, px: number, wide: number): number => (n < 2 ? px + 8 : Math.min(px + 8, (wide - px) / (n - 1)));
/** Laid closer than this a part cannot be told: their number stands there, their names behind it. */
const LEAST_STEP = 20;

/** Her parts from the tail inwards, laid over each other where there are more of them than their room holds, and their number where they could not be told. */
export function PartsRow(props: { readonly o: SkateObs; readonly pops: NonNullable<Model["pops"]>; readonly px: number; readonly wide: number }) {
  const most = props.o.diary?.most ?? 0, parts = props.o.run.relics.map((p) => (most > 0 && p.relic === part("no_brakes") ? { ...p, text: `${p.text} Most rounds in a turn: ${most}.` } : p)), n = parts.length, phone = useForm() === "phone";
  if (n === 0) return null;
  const step = partsStep(n, props.px, props.wide);
  if (phone || step < LEAST_STEP) return <span style={ROW}><PhoneParts parts={parts.map((p) => ({ ...p, text: withTowed(p.text, towedOn(props.o, p.relic)) }))} /></span>;
  return (
    <span data-region="parts" style={ROW}>
      {parts.map((p, i) => (
        <span key={p.relic} style={{ display: "inline-flex", marginLeft: i === 0 ? 0 : step - props.px }}>
          <PartHeld part={p} pops={props.pops} size={props.px} towed={towedOn(props.o, p.relic)} />
        </span>
      ))}
    </span>
  );
}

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

/**
 * Where each thing of hers stands on the stone between fights, in px of the page as drawn (unit.ts; on a phone in the
 * page's own): one place on every page, all of them with their feet on one line, `foot` over the page's. The deck, the map,
 * the wiki and the radio stand at the page's top right (corner.tsx).
 */
export const STANDS = {
  desk: { foot: 20, hp: { x: 28, f: 80, gap: 14, to: 286, plaster: 56 }, coins: { x: 367, sign: 38, f: 30 }, gods: 465, parts: { x: 868, px: 56, step: 64, clear: 14 } },
  phone: { foot: 6, hp: { x: 10, f: 43, gap: 6, to: 140, plaster: 35 }, coins: { x: 156, sign: 25, f: 24 }, gods: 216, parts: { x: 424, px: 24, step: 44, clear: 6 } },
} as const;

/** Its feet on that line. */
const stood = (x: number, foot: number): CSSProperties => ({ position: "absolute", left: x, bottom: foot, display: "flex", alignItems: "flex-end" });
/** Her health: the number, and its plasters up to where the field ends whatever the number is; `healed`: what a rest or the way between acts gave back, beside them until the next step, so it is seen (on a phone, which has no room there, over them). */
function Health(props: { readonly hp: number; readonly max: number; readonly healed: number | undefined; /** What the way into the next act will give back (`dueBack`). */ readonly due: number; readonly k: number }) {
  const { hp, max, k, healed, due } = props, phone = useForm() === "phone", at = STANDS[phone ? "phone" : "desk"], z = at.hp, page = useDesignBox();
  const tip = useTip({ title: `Health ${hp}`, line: `${hp} of ${max}. At 0 the run is over.` }), coming = useTip({ title: `${due} health back`, line: "You get it as you go on into the next act." });
  // As wide as her most, so that nothing moves as it changes.
  const wide = String(Math.max(hp, max)).length * 0.4 * z.f;
  return (
    <>
      <span {...tip} role="img" aria-label={`Health ${hp} of ${max}`} data-region="health" data-tip-clear="others" style={{ ...stood(z.x * k, at.foot * k), gap: z.gap * k }}>
        <span data-value-of={valueField.hp(FIG.hero)} style={{ ...STENCIL, ...FOOT, fontSize: z.f * k, minWidth: wide * k, boxSizing: "content-box" }}>{hp}</span>
        <Plasters hp={hp} max={max} wide={(z.to - z.x - wide - z.gap) * k} h={z.plaster * k} />
      </span>
      {healed === undefined && due > 0 && (
        <span {...coming} data-region="due-back" role="img" aria-label={`${due} health back as the next act begins`} style={{ ...(phone ? stood((z.x + wide + z.gap) * k, page === null ? 0 : kerbH(page)) : stood((z.to + z.gap / 2) * k, at.foot * k)), ...unit(k), zIndex: 1 }}>
          <Price comes={{ gains: due }} h={z.plaster * 0.6} f={z.plaster * 0.5} />
        </span>
      )}
      {healed !== undefined && (
        <span data-region="rested" role="img" aria-label={`${healed} health back`} style={{ ...(phone ? stood((z.x + wide + z.gap) * k, page === null ? 0 : kerbH(page)) : stood((z.to + z.gap / 2) * k, at.foot * k)), ...unit(k), zIndex: 1 }}>
          <Price comes={{ gains: healed }} h={z.plaster * 0.6} f={z.plaster * 0.5} />
        </span>
      )}
    </>
  );
}

/**
 * What she gets back of the health she has lost as the next act begins, on the pages between the boss she has beaten and that: 0 on any other.
 * Regression (a stranger's run, 2027-01-01): 53 stood there for three pages after the Two Brothers, and then it was 70.
 */
export function dueBack(o: SkateObs): number {
  const { map, hp, maxHp } = o.run, last = map?.stops.find((s) => s.kind === LAST_STOP);
  return o.screen.view === "encounter" || last === undefined || last.id !== map?.at ? 0 : Math.floor((maxHp - hp) * (readsOf(o).back ?? 0));
}
/** The room her parts keep where they are only their number. */
const COUNT_W = 64;
/** Where her `n` parts begin, where they `end` and what room they have, and how her marks of the gods stand before them: `high`, and one count for all (`few`) where a mark a god leaves the parts none. */
function kerbLay(box: ViewProps<Shape>["box"], gods: SkateObs["gods"], n: number) {
  const phone = box.form === "phone", k = phone ? 1 : unitOf(box), at = STANDS[phone ? "phone" : "desk"], { clear, px, step, x } = at.parts;
  const high = phone ? MARK_H.phone : 42 * k, end = box.size.w - tailW(box) - undoRoom(box) - clear * k;
  const past = (few: boolean): number => at.gods * k + owedW(gods, high, few, clear * k) + 2 * clear * k;
  const few = phone || past(false) + (n === 0 ? 0 : COUNT_W * k) > end;
  // Her parts stand where they do on every page, nearer her other things only where a narrow page has no room for them there.
  const from = Math.max(past(few), Math.min(x * k, end - (px + Math.max(0, n - 1) * step) * k));
  return { from, end, wide: Math.max(px * k, end - from), few, high };
}

/** What is on the kerb of every page between fights. */
export function KerbBar(props: ViewProps<Shape>) {
  useBarStands();
  const m = props.model, o = pageObs(m);
  if (o === null) return null;
  const { box } = props, { size } = box, form = box.form ?? "desk", phone = form === "phone", k = phone ? 1 : unitOf(box), kerb = kerbOf(box), h = kerb.iron + kerb.stone, at = STANDS[form];
  const n = o.run.relics.length, { from, end, wide, few, high } = kerbLay(box, o.gods, n);
  const s: Sizes = { edge: 0, gap: 0, hp: 0, plaster: 0, wide: 0, n: at.coins.f * k, sign: at.coins.sign * k, part: at.parts.px * k };
  return (
    <div data-region="kerb" style={{ position: "absolute", left: 0, top: size.h - h, width: size.w, height: h, zIndex: 1 }}>
      <KerbStone {...kerb} />
      <KerbRow o={o} style={{ left: 0, top: 0, width: size.w, height: h, alignItems: "flex-end", gap: at.parts.clear * k, padding: `0 ${size.w - (n === 0 ? end : from)}px ${at.foot * k}px ${at.gods * k}px` }}>
        <Health hp={m.view?.hp ?? o.run.hp} max={o.run.maxHp} healed={m.rest?.heal} due={dueBack(o)} k={k} />
        <span data-tip-clear="others" style={{ ...stood(at.coins.x * k, at.foot * k) }}><Owns {...props} o={o} s={s} gods={false} stands /></span>
        <Owed o={o} s={s} h={high} few={few} />
        <BehindItem o={o} />
        <span style={{ ...stood(from, at.foot * k) }}>
          <PartsRow o={o} pops={m.pops ?? []} px={at.parts.px * k} wide={wide} />
          {/* Where the next one she takes comes to (takings.tsx). */}
          <span data-next-part="" aria-hidden="true" style={{ width: 0, height: at.parts.px * k, transform: `translateX(${(at.parts.px / 2 + (n === 0 ? 0 : 8)) * k}px)` }} />
        </span>
      </KerbRow>
      {!pictureStands(props.model) && <TakeBack />}
    </div>
  );
}
