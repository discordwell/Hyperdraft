// The kerb of a fight (docs/yard/only-skating/frame.md, section 1), under the street she skates: the line runs on its iron
// (line.tsx, laid over it by the fight), with the act before it and her parts after; on the stone her half reads as on
// every other page (kerb-bar.tsx), and theirs holds each foe's health under his feet (`StonePlate`). What stands on her
// alone comes here and nowhere else: her Block and the marks on her, under her plasters.
//
// Her half is one row, by the room it is left (table.tsx `theirsFrom`), what she owes in it down to the smallest its numbers
// read at; under that what she owes goes up on the iron. A phone's stone is one tap high: her Block stands after the
// plasters and the marks on her under her feet, over the iron.

import type { ComponentProps, CSSProperties, ReactNode } from "react";
import type { PlateModel, ViewProps } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { BLOCK_TIP, Plate } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { BlockShield, Shield, StatusRow, valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { ActPlace, blessingsByGod, placeNow, useBarStands } from "./bar.tsx";
import { BehindItem } from "./grid.tsx";
import { KerbRow, Owed, Owns, PartsRow, ROW, kerbSizes, owedW, room, type Sizes } from "./kerb-bar.tsx";
import { KerbStone, Plasters, STENCIL } from "./kerb.tsx";
import { written } from "./line.tsx";
import { marginOf } from "./margins.ts";
import { type Aside, type N, Num, wayInk } from "./num.tsx";
import { KERB, LINE_PRESS } from "./phone/table.ts";
import type { FightLayout, Shape, SkateObs } from "./shape.tsx";
import { FIG } from "./shape.tsx";

/** What her row asks at its full size, in design px: with each blessing's god over none, and with a debt's count. */
const ROW_ASKS = { row: 420, god: 48, debt: 66 } as const;
/** The least share of it her row is drawn at with what she owes in it. */
const ROW_LEAST = 0.7;
/** The stone's height those sizes are for. */
const STONE = 96;

/** On a phone: the room her Block's shield keeps after the plasters. */
const SHIELD = 28;

type Hers = { readonly s: Sizes; readonly form: "row" | "iron" | "phone" };
/** The sizes of her half in a room `wide` on a stone `high`. */
function hersIn(wide: number, high: number, gods: SkateObs["gods"], phone: boolean, /** The page's margin. */ edge: number): Hers {
  if (phone) return { form: "phone", s: { ...kerbSizes(Infinity, true), gap: 4, wide: 104 } };
  const owes = blessingsByGod(gods).length * ROW_ASKS.god + (gods.owed.length > 0 ? ROW_ASKS.debt : 0), most = Math.min(1, high / STONE);
  const beside = Math.min(most, wide / (ROW_ASKS.row + owes)), form = beside >= Math.min(most, ROW_LEAST) ? "row" : "iron", k = form === "row" ? beside : Math.min(most, wide / ROW_ASKS.row);
  const full = kerbSizes(Infinity, false);
  return { form, s: { edge, gap: full.gap * k, hp: 84 * Math.max(0.82, k), plaster: 46 * Math.max(0.85, k), wide: full.wide * k, n: full.n * Math.max(0.8, k), sign: full.sign * Math.max(0.8, k), part: full.part } };
}

/** Her Block's shield, in her numbers' white. One a card would bring stands in its place already, with what is written in it. */
function Block(props: { readonly plate: PlateModel; readonly u: number }) {
  const { plate: p, u } = props;
  return (
    <span style={{ display: "contents", ["--chip" as string]: "var(--game-bone)", ["--on-chip" as string]: "var(--ink)" }}>
      {p.block === 0 && p.blockThen !== undefined ? <BlockShield figure={p.figure} n={0} u={u} tip={BLOCK_TIP(0)} drawn={p.blockThen} /> : <Shield figure={p.figure} n={p.block} u={u} tip={BLOCK_TIP(p.block)} gap={5 * u} then={p.blockThen} />}
    </span>
  );
}

/** The marks on her, in a row that goes on as far as they need. */
function Marks(props: { readonly plate: PlateModel; readonly u: number; readonly block: boolean; readonly style?: CSSProperties }) {
  const { plate: p, u } = props;
  return (
    <span style={{ ...ROW, position: "relative", gap: 5 * u, height: 30 * u, ...props.style }}>
      {props.block && <Block plate={p} u={u} />}
      {p.statuses.length > 0 && <StatusRow figure={p.figure} statuses={p.statuses} u={u} />}
    </span>
  );
}

/** How her health steps aside, over its place, for what a card would leave her; the share of its size that is written at; and how far `down` both stand, in em, off the place's name on the iron. */
const HP_THEN = { by: { to: "over", size: 0.42 }, size: 0.76, down: 0.12 } as const satisfies { readonly by: Aside; readonly size: number; readonly down: number };

/** Her health on the stone, as her plate on the page: what flies to her finds it here. `then`: her health with the card she looks at played, where that changes it. */
function HerPlate(props: { readonly plate: PlateModel; readonly then: N | undefined; readonly name: string; readonly of: Hers; readonly high: number }) {
  const { plate: p, high } = props, { s, form } = props.of;
  const tip = useTip({ title: props.name, line: p.tip ?? "" }, { ...(p.page === undefined ? {} : { page: p.page }) });
  const marks = <Marks plate={p} block={form !== "phone"} u={form === "phone" ? PHONE.u : 1.1 * (high / STONE)} {...(form === "phone" ? { style: { position: "absolute", left: 0, bottom: high + KERB.iron + LINE_PRESS, height: "auto" } } : {})} />;
  const plasters = <Plasters hp={p.hp} max={p.maxHp} wide={s.wide} h={s.plaster} />;
  return (
    <div {...tip} data-plate-of={p.figure} data-plate-owner={p.owner} data-tip-clear="" data-region="health" role="group" aria-label={`${props.name}, health ${p.hp} of ${p.maxHp}`} style={{ position: "absolute", willChange: "transform", left: s.edge, top: 0, height: high, display: "flex", alignItems: "center", gap: s.gap }}>
      {/* Its paint is a mask, which would cut off what stands over it. */}
      <span style={{ ...STENCIL, ...room(2), fontSize: s.hp, ...(props.then === undefined || props.then === p.hp ? {} : { maskImage: "none", transform: `translateY(${HP_THEN.down}em)` }) }}>
        <Num now={String(p.hp)} would={written(props.then)} by={HP_THEN.by} ink={wayInk(p.hp, props.then)} size={HP_THEN.size * s.hp} attrs={{ "data-value-of": valueField.hp(FIG.hero) }} />
      </span>
      {form === "phone" ? <><span style={{ width: s.wide }}>{plasters}</span><span style={{ width: SHIELD }}><Block plate={p} u={1} /></span>{marks}</> : <span style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "flex-start", height: "100%", padding: `${0.09 * high}px 0 ${0.05 * high}px`, boxSizing: "border-box", width: s.wide }}>
        {plasters}{marks}
      </span>}
    </div>
  );
}

/** The kerb of a fight: what stands on it but the line, what the crowd and her board say, and the foes. */
export function FightKerb(props: ViewProps<Shape> & { readonly o: SkateObs; readonly l: FightLayout; readonly plate: PlateModel; readonly hpThen: N | undefined; readonly name: string; /** What is said on the iron after the line. */ readonly signs: ReactNode; readonly said: number }) {
  useBarStands();
  const { o, l, plate } = props, W = props.box.size.w, m = props.model, { iron, stone, y } = l.kerb;
  const phone = useForm() === "phone", of = hersIn(l.hero.plate.w - (phone ? 0 : 14), stone, o.gods, phone, marginOf(W, phone)), { s, form } = of;
  const after = l.line.x + l.line.w + (phone ? 4 : 14), wide = W - after - s.edge - props.said;
  const named = l.line.x > 100;
  // Her parts lie closer over each other where what she owes stands on the iron before them.
  const owes = form === "row" ? 0 : owedW(o.gods, wide) + (phone ? 0 : 10);
  const from = s.edge + 0.84 * s.hp + s.gap, row = phone ? { left: from + s.wide + SHIELD + 2 * s.gap, top: 0, height: stone } : { left: from + s.wide, top: 0.03 * stone, height: 0.62 * stone };
  return (
    <div data-region="kerb" style={{ position: "absolute", left: 0, top: y, width: W, height: iron + stone }}>
      <KerbStone iron={iron} stone={stone} joint={l.hero.plate.w} />
      <div data-goes="all-out" style={{ display: "contents" }}>
      {named && <ActPlace act={o.run.act} place={placeNow(o)} style={{ position: "absolute", left: s.edge, top: 0, height: iron, justifyContent: "center" }} />}
      <div style={{ position: "absolute", left: after, width: W - after - s.edge, top: 0, height: iron, display: "flex", alignItems: "center", gap: phone ? 0 : 10 }}>
        {props.signs}
        <span style={{ flex: 1 }} />
        <span className="display" style={{ display: "contents" }}>
          {form !== "row" && <Owed o={o} s={s} wide={wide} />}
          <PartsRow o={o} pops={m.pops ?? []} px={Math.min(s.part, iron - 8)} wide={Math.max(60, wide - owes)} />
        </span>
      </div>
      </div>
      <div style={{ position: "absolute", left: 0, top: iron, width: l.hero.plate.w, height: stone }}>
        <KerbRow o={o} style={{ ...row, gap: s.gap }}>
          <Owns {...props} o={o} s={s} gods={form === "row"} />
          <BehindItem o={o} />
        </KerbRow>
        <HerPlate plate={plate} then={props.hpThen} name={props.name} of={of} high={stone} />
      </div>
    </div>
  );
}

/**
 * How large a foe's health is sprayed on the stone, in px. On a desk its bar lies under it, so that the two end over the
 * landing's sign (line.tsx `landRect`); `low`: a sign of three rows, which begins higher.
 */
export const foeFigures = (high: number, wide: number, phone: boolean, low = false): number => (phone ? (wide < 100 ? 24 : 32) : (low ? 36 : 42) * (high / STONE));

/**
 * A foe's health on the stone under him (sheet.ts): its number as hers is sprayed there, on a desk under his very middle, with
 * his Block before it, what stands on him after it and its bar under them; on a phone the bar is beside it, where the
 * landing's sign comes. On a desk the sign has the stone below them (line.tsx `landRect`).
 */
export function StonePlate(props: ComponentProps<typeof Plate> & { readonly high: number; /** Its part of the stone, where `rect` does not say. */ readonly wide?: number; /** One of this fight's signs has three rows: every foe's health stands as high as his whose has. */ readonly low?: boolean; /** What the landing pointed at leaves him, where it runs on to him. */ readonly then?: number | undefined }) {
  const { high, wide: across, low, then, ...rest } = props, p = rest.plate, wide = rest.rect?.w ?? across ?? 200, phone = useForm() === "phone";
  const px = foeFigures(high, wide, phone, low), beside = besideHealth(p);
  const u = rest.u ?? Math.min(1.05 * (high / STONE), Math.max(MARK.least, (wide - String(p.hp).length * 0.4 * px - 12) / Math.max(1, beside)));
  const drawn = (
    <span data-hp="" style={{ ...STENCIL, fontSize: px, flex: "none", ...(then === undefined ? {} : { maskImage: "none" }) }}>
      <Num now={String(p.hp)} would={written(then)} by={HP_THEN.by} ink={wayInk(p.hp, then, "more")} size={HP_THEN.size * px} attrs={{ "data-value-of": valueField.hp(p.figure) }} />
    </span>
  );
  // On a phone, with Block and no room beside the number for its shield too: the shield stands with the bar (sheet.ts `TIGHT`).
  const tight = phone && p.block > 0 && wide - String(p.hp).length * 0.4 * px < MARK.shield * u;
  return (
    <span {...(tight ? { "data-tight": "" } : {})} style={{ display: "contents", ["--foe-bar" as string]: `${phone ? 15 : Math.round((low ? 8 : 9) * (high / STONE))}px` }}>
      <Plate {...rest} u={u} emptyRow={false} plate={p.instead === undefined ? { ...p, instead: { drawn, said: `health ${p.hp} of ${p.maxHp}`, bar: true } } : p} />
    </span>
  );
}
/** What a mark on a foe and his Block's shield take beside his number with the gap before them, in a mark's own unit, and the least of that. */
const MARK = { w: 48, shield: 44, least: 0.72 } as const;
/** What a foe's marks and his Block's shield take beside his number at the size they are drawn at where there is room, in px. */
export const besideHealth = (p: { readonly statuses: readonly unknown[]; readonly block: number }): number => p.statuses.length * MARK.w + (p.block > 0 ? MARK.shield : 0);
