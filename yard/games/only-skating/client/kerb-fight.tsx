// The kerb of a fight (docs/yard/only-skating/frame.md, section 1), under the street she skates. On its stone each has what
// stands on it: she her health with its plasters, her Block and her line (kerb-line.tsx, laid over it by the fight), and
// each of theirs his health under his feet (`StonePlate`). What is stuck on her lies on the stone under her health. On the
// iron over it is what the run owns: her coin, and at its other end what the gods, the crowd and her board have a say in,
// and her parts (the owner's sheet, 2026-12-24; the act's name is said by the map's sign, corner.tsx).
//
// Sizes are in the px of the page it was drawn on (unit.ts), so all of it is one size with the page.

import type { ComponentProps, CSSProperties, ReactNode } from "react";
import type { FigureId, PlateModel, ViewProps } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { BLOCK_TIP, Plate } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Blessings, DebtCount, blessingsByGod, useBarStands } from "./bar.tsx";
import { Shield } from "./cost.tsx";
import type { Left } from "./costs.ts";
import { BehindItem } from "./grid.tsx";
import { KerbRow, Owns, PartsRow, kerbSizes } from "./kerb-bar.tsx";
import { KerbStone, Plasters, STENCIL } from "./kerb.tsx";
import { Scrape } from "./land.tsx";
import { speaksOfGrip } from "./line.tsx";
import type { MarkOn } from "./marks.tsx";
import { MARK_H, MARK_LEAST, MarkRow, lineMarks, marksWide } from "./marks.tsx";
import { type N, UNSURE } from "./num.tsx";
import { PARTS_DRAWN, PhoneBlessings, PhoneDebts } from "./phone/bar.tsx";
import type { FightLayout, Shape, SkateObs } from "./shape.tsx";
import { FIG, mechOf } from "./shape.tsx";
import { COSTS } from "./skin/palette.ts";
import { u } from "./unit.ts";
import { COLUMN } from "./table.tsx";
import type { Numbers } from "./would.ts";

/**
 * Where her things stand, from the iron's top down (the sheet's sections 5 and 12, less the page's height over it): her
 * health's number with the plasters up to `to`, her Block's shield, what is stuck on her, her coin, and what the iron holds
 * at its right end.
 */
const HERS = {
  desk: { x: 28, feet: 140, hp: 80, gap: 14, to: 286, field: 56, shield: { x: 303, h: 52 }, marks: { x: 30, y: 150 }, coins: { x: 367, feet: 49, px: 30, n: 23 }, end: { right: 28, y: 3, h: 42, gap: 7, part: 42 }, taken: 480 },
  phone: { x: 10, feet: 69, hp: 43, gap: 8, to: 138, field: 28, shield: { x: 139, h: 26 }, marks: { x: 6, y: 1 }, coins: { x: 156, feet: 28, px: 22, n: 16 }, end: { right: 10, y: 0, h: 30, gap: 0, part: 24 }, taken: 250 },
} as const;
/** What each of the signs at the iron's right end takes of its room there, before her parts. */
const SAID_W = { god: 50, debt: 62, crowd: 190, board: 130 } as const;
/** How wide a figure of a sprayed number is, of its size. */
const FIGURE = 0.4;

/** The shield of whoever has Block, `h` high; one a card would bring stands in its place already, with what is written in it. */
function BlockOn(props: { readonly figure: FigureId; readonly n: number; readonly then?: N | undefined; readonly h: number; readonly style: CSSProperties }) {
  const { figure, n, then } = props, would = then !== undefined && then !== n, says = would ? then : n, tip = useTip(BLOCK_TIP(n));
  if (n <= 0 && !would) return null;
  return (
    <span {...tip} data-shield={figure} role="img" aria-label={BLOCK_TIP(n).title} style={{ display: "flex", ...props.style }}>
      <Shield h={props.h} says={says === UNSURE ? "?" : String(says)} would={would} attrs={{ "data-value-of": valueField.block(figure), ...(would ? { "data-would": String(then) } : {}) }} />
    </span>
  );
}

/** Her health on the stone, as her plate on the page: what flies to her finds it here. `then`: with the card she looks at played, where that changes it. */
function HerPlate(props: { readonly plate: PlateModel; readonly marks: readonly MarkOn[]; readonly then: N | undefined; readonly blockThen: N | undefined; readonly name: string; readonly phone: boolean; readonly k: number }) {
  const { plate: p, k, phone } = props, at = HERS[phone ? "phone" : "desk"], would = props.then !== undefined && props.then !== p.hp;
  const tip = useTip({ title: props.name, line: p.tip ?? "" }, { ...(p.page === undefined ? {} : { page: p.page }) });
  const wide = at.to - at.x - at.gap - Math.max(2, String(p.hp).length) * FIGURE * at.hp;
  return (
    <div {...tip} data-plate-of={p.figure} data-plate-owner={p.owner} data-tip-clear="" data-region="health" role="group" aria-label={`${props.name}, health ${p.hp} of ${p.maxHp}`} style={{ position: "absolute", willChange: "transform", left: u(at.x), top: u(at.feet - at.field), width: u(at.to - at.x), height: u(at.field), display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
      {/* What it would be has its line beside the paint and not in it: that ends at the number's own box (kerb.tsx `STENCIL`). */}
      <span style={{ position: "relative", display: "flex", alignItems: "flex-end" }}>
        <span style={{ ...STENCIL, fontSize: u(at.hp), lineHeight: 0.86, marginBottom: "calc(-0.07em - 3px)" }}>
          <span data-value-of={valueField.hp(FIG.hero)} {...(would ? { "data-would": String(props.then) } : {})}>{would ? (props.then === UNSURE ? "?" : props.then) : p.hp}</span>
        </span>
        {would && <span data-would-line="" aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, bottom: u(-8), height: u(3), background: COSTS.bone }} />}
      </span>
      <Plasters hp={would && props.then !== UNSURE ? props.then! : p.hp} max={p.maxHp} wide={wide * k} h={at.field * k} />
      <BlockOn figure={p.figure} n={p.block} then={props.blockThen} h={at.shield.h} style={{ position: "absolute", left: u(at.shield.x - at.x), bottom: 0 }} />
      <MarkRow figure={p.figure} marks={props.marks} phone={phone} k={k} style={{ position: "absolute", left: u(at.marks.x - at.x), top: u(at.marks.y - at.feet + at.field) }} />
    </div>
  );
}

/** What the gods have of hers and gave her, on the iron: a deed in their violet for what she owes, and one for each god whose blessing she has. */
function Gods(props: { readonly gods: SkateObs["gods"]; readonly phone: boolean }) {
  const { gods, phone } = props, owes = gods.owed.length > 0;
  // What a card does to a debt finds it by her name, as a mark on her.
  const on = { "data-status-of": FIG.hero, "data-status": "debt" };
  if (phone) return <>{owes && <span {...on}><PhoneDebts gods={gods} /></span>}<PhoneBlessings gods={gods} /></>;
  return <>{owes && <span {...on} style={{ display: "inline-flex" }}><DebtCount gods={gods} h={MARK_H.desk} /></span>}<Blessings gods={gods} h={MARK_H.desk} /></>;
}

/** What the signs at the iron's right end take of its room, before her parts. */
const saysWide = (o: SkateObs): number => ((line) => blessingsByGod(o.gods).length * SAID_W.god + (o.gods.owed.length > 0 ? SAID_W.debt : 0) + (line?.crowd?.called == null ? 0 : SAID_W.crowd) + (line?.board == null ? 0 : SAID_W.board))(mechOf(o)?.line ?? null);

/** Where the signs at the right end of a phone's iron begin, her parts with them, and their top; `wide`: the page. */
export function signsAt(o: SkateObs, l: FightLayout, wide: number): { readonly x: number; readonly y: number } {
  const { end } = HERS.phone, parts = o.run.relics.length;
  return { x: wide - (end.right + saysWide(o)) * l.u - (parts > PARTS_DRAWN ? 1 : parts) * PHONE.tap, y: l.kerb.y + end.y * l.u };
}

/** The kerb of a fight: all that stands on it but her line and the foes. */
export function FightKerb(props: ViewProps<Shape> & { readonly o: SkateObs; readonly l: FightLayout; readonly plate: PlateModel; /** With the card she looks at played. */ readonly then: Numbers | null; /** The cards of her hand. */ readonly hand: Parameters<typeof speaksOfGrip>[0]; readonly name: string; /** What the crowd and her board say (crowd.tsx, board-sign.tsx). */ readonly signs: ReactNode }) {
  useBarStands();
  const as = useTextPx(), { o, l, plate, then } = props, k = l.u, m = props.model, phone = useForm() === "phone", at = HERS[phone ? "phone" : "desk"], line = mechOf(o)?.line ?? null;
  const marks: readonly MarkOn[] = [...plate.statuses, ...(line === null ? [] : lineMarks(line, then?.line ?? null, speaksOfGrip(props.hand)))];
  const says = saysWide(o);
  return (
    <div data-region="kerb" style={{ position: "absolute", left: 0, top: l.kerb.y, width: props.box.size.w, height: l.kerb.iron + l.kerb.stone }}>
      <KerbStone iron={l.kerb.iron} stone={l.kerb.stone} fight={{ joints: l.kerb.joints, u: k }} />
      {/* Over a foe's part of the page, which reaches down past his feet: pointed at, what stands there is what answers. */}
      <div data-goes="all-out" style={{ position: "absolute", zIndex: "var(--z-live)", right: u(at.end.right), top: u(at.end.y), height: u(at.end.h), display: "flex", alignItems: "center", gap: u(at.end.gap) }}>
        <Gods gods={o.gods} phone={phone} />
        {props.signs}
        <PartsRow o={o} pops={m.pops ?? []} px={at.end.part * k} wide={Math.max(60, props.box.size.w - (at.taken + says) * k)} />
      </div>
      <KerbRow o={o} style={{ left: u(at.coins.x), top: u(at.coins.feet - at.coins.px), height: u(at.coins.px), alignItems: "flex-end" }}>
        <Owns {...props} o={o} s={{ ...kerbSizes(Infinity, phone), gap: 0, sign: at.coins.px * k, n: as(at.coins.n) * k }} gods={false} stands />
        <BehindItem o={o} />
      </KerbRow>
      <HerPlate plate={plate} marks={marks} then={then?.hp} blockThen={then?.block} name={props.name} phone={phone} k={k} />
    </div>
  );
}

/** How large a foe's health is sprayed on the stone, in px: 46 on the page as drawn, and 36 where a crowd's columns are narrow. `as`: a size as the player has it (TEXT in Settings). */
const foeFigures = (k: number, wide: number, phone: boolean, as = (px: number): number => px): number => as(phone ? (wide < 100 * k ? 22 : 25) : isTight(wide, k) ? 36 : 46) * k;
/** Whether a foe's column is one of a crowd's (table.tsx `COLUMN`). */
export const isTight = (wide: number, k: number): boolean => wide < ((COLUMN.w + COLUMN.tight) / 2) * k;

/** A foe's bar beside that number: how high and at most how wide it is, the gap before it, his shield over its left end, in the drawn page's px. */
const BAR = { desk: { high: 30, most: 164, gap: 9, shield: 40, says: 23 }, phone: { high: 17, most: 96, gap: 7, shield: 26, says: 15 } } as const;

/** How far the shield stands out past the bar's left end (sheet.ts), in the drawn page's px. */
const SHIELD_OUT = 6;
/** What is stuck on one of them: of how much of its size, and whether it stands before his body, where nobody else does, and not on it. */
function marksStand(marks: readonly MarkOn[], phone: boolean, k: number, wide: number, before: { readonly room: number } | undefined): { readonly of: number; readonly aside: boolean } {
  const h = MARK_H[phone ? "phone" : "desk"], of = Math.min(1, Math.max(MARK_LEAST, wide / k / Math.max(1, marksWide(marks, h))));
  return { of, aside: before !== undefined && marksWide(marks, h * of) * k <= before.room };
}

/**
 * A foe's health on the stone under him (sheet.ts), his column centred under his feet: its number as hers is sprayed there,
 * and beside it the red bar, on one foot over the landing's strip (land.tsx). What is stuck to him stands over the bar and
 * his Block's shield over its left end, and neither takes anything of it. What the end of the turn she looks at would leave
 * him is on his bar (`left`). `k`: a px of the page as drawn. On a phone the strip comes where the bar is.
 */
export function StonePlate(props: ComponentProps<typeof Plate> & { readonly k: number; /** How wide his part of the stone is and how high down to where it all has its foot, where `rect` does not say. */ readonly wide?: number; readonly high?: number; /** On a phone, where his body begins, from his part's left, and how much of the stage is free before it. */ readonly before?: { readonly to: number; readonly room: number } | undefined; readonly left?: Left | null | undefined; /** A card held can be played on him. */ readonly aimed?: boolean }) {
  const { k, wide: across, high: tallest, before, left, aimed, ...rest } = props, p = rest.plate, wide = rest.rect?.w ?? across ?? 200, high = rest.rect?.h ?? tallest ?? 0, phone = useForm() === "phone", b = BAR[phone ? "phone" : "desk"];
  const as = useTextPx(), px = foeFigures(k, wide, phone, as), figures = String(p.hp).length * FIGURE * px;
  const bar = Math.floor(Math.max(0, Math.min(b.most * k, wide - figures - (b.gap + 6) * k))), tall = Math.round(b.high * k);
  const u = rest.u ?? (phone ? Math.min(PHONE.u, 1) : k);
  // A phone has them over the iron, where they would lie across his shins: they stand before his feet, where nobody else does.
  const { of, aside } = marksStand(p.statuses, phone, k, wide, before);
  const drawn = (
    <>
      <span data-hp="" style={{ ...STENCIL, fontSize: px, flex: "none" }}>
        <span data-value-of={valueField.hp(p.figure)}>{p.hp}</span>
      </span>
      {left != null && p.hp > 0 && <Scrape of={left} wide={bar} high={tall} f={Math.min(as(b.says), b.high * 0.95) * k} clear={p.block > 0 ? Math.min((b.shield * 0.84 - SHIELD_OUT + 3) * k, bar * 0.5) : 0} />}
      <BlockOn figure={p.figure} n={p.block} h={b.shield} style={{}} />
      <MarkRow figure={p.figure} marks={p.statuses} phone={phone} k={k} of={of} {...(aside && before !== undefined ? { style: { left: "auto", right: `calc(50% + ${Math.round(wide / 2 - before.to)}px)`, translate: "none" } } : {})} />
    </>
  );
  const at = { "--foe-bar": `${tall}px`, "--foe-wide": `${bar}px`, "--foe-gap": `${b.gap * k}px`, "--foe-feet": `${high}px` };
  return (
    <span {...(aimed === true ? { "data-aimed": "" } : {})} style={{ display: "contents", ...(at as CSSProperties) }}>
      <Plate {...rest} u={u} tall plate={p.instead === undefined ? { ...p, statuses: [], block: 0, instead: { drawn, said: `health ${p.hp} of ${p.maxHp}`, bar: true } } : p} />
    </span>
  );
}
