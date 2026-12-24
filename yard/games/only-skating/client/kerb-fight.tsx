// The kerb of a fight (docs/yard/only-skating/frame.md, section 1), under the street she skates: the line runs on its iron
// (line.tsx, laid over it by the fight), with the act before it and her parts after; on the stone her half reads as on
// every other page (kerb-bar.tsx), and theirs holds each foe's health under his feet (`StonePlate`). What stands on her
// alone comes here and nowhere else: her Block and the marks on her, under her plasters.
//
// Her half has one of three forms, by the room it is left (table.tsx `theirsFrom`): one row, as drawn, down to the smallest
// its numbers read at; under that her things stand in a second row under her plasters, and what she owes goes up on the
// iron. A phone's stone is one tap high: one row again, her Block after the plasters and the marks on her under her feet,
// over the iron.

import type { ComponentProps, CSSProperties, ReactNode } from "react";
import type { PlateModel, ViewProps } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { BLOCK_TIP, Plate } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { BlockShield, Shield, StatusRow, valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { RunBar as ShellRunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { ActPlace, blessingsByGod, placeNow, useBarStands } from "./bar.tsx";
import { BehindItem } from "./grid.tsx";
import { Owed, Owns, MapSign, PartsRow, ROW, kerbSizes, owedW, room, type Sizes } from "./kerb-bar.tsx";
import { KerbStone, Plasters, STENCIL, useShellSigns } from "./kerb.tsx";
import type { Left } from "./costs.ts";
import { Scrape } from "./land.tsx";
import { written } from "./line.tsx";
import { marginOf } from "./margins.ts";
import { type Aside, type N, Num, wayInk } from "./num.tsx";
import { KERB, LINE_PRESS } from "./phone/table.ts";
import type { FightLayout, Shape, SkateObs } from "./shape.tsx";
import { FIG } from "./shape.tsx";
import { unitOf } from "./unit.ts";
import { COLUMN } from "./table.tsx";

/** What her one row asks at its full size, in design px: with each blessing's god over none, and with a debt's count. */
const ROW_ASKS = { row: 795, god: 48, debt: 66 } as const;
/** The least share of it her row is drawn at; under it her things take two rows, which ask this much. */
const ROW_LEAST = 0.7, TWO_ROWS = 456;
/** The part of the stone's height those sizes are for, down to where all of it stands, on a page `FULL` high. */
const STONE = 96, FULL = 900;

/** On a phone: the room her Block's shield keeps after the plasters, what everything but the plasters asks with three figures of coin, and the same drawn smaller, where her half is narrower than `under`. */
const SHIELD = 28, PHONE_ASKS = 312, TIGHT = { under: 370, asks: 288 } as const;

type Hers = { readonly s: Sizes; readonly form: "row" | "rows" | "phone" };
/** The sizes of her half in a room `wide` on a stone `high`. */
function hersIn(wide: number, high: number, gods: SkateObs["gods"], phone: boolean, /** The page's margin. */ edge: number): Hers {
  if (phone) {
    const tight = wide < TIGHT.under;
    return { form: "phone", s: { ...kerbSizes(Infinity, true), gap: 4, wide: Math.min(104, wide - (tight ? TIGHT.asks : PHONE_ASKS)), deck: tight ? 34 : 44, ...(tight ? { n: 21, sign: 22 } : {}) } };
  }
  const by = blessingsByGod(gods).length, k = Math.min(high / STONE, wide / (ROW_ASKS.row + by * ROW_ASKS.god + (gods.owed.length > 0 ? ROW_ASKS.debt : 0)));
  const full = kerbSizes(Infinity, false);
  if (k >= ROW_LEAST) return { form: "row", s: { edge, gap: full.gap * k, hp: 84 * Math.max(0.82, k), plaster: 46 * Math.max(0.85, k), wide: full.wide * k, n: full.n * Math.max(0.8, k), sign: full.sign * Math.max(0.8, k), deck: full.deck * k, part: full.part } };
  const t = Math.min(high / STONE, (wide - edge) / TWO_ROWS);
  return { form: "rows", s: { edge, gap: 9 * t, hp: 78 * t, plaster: 38 * t, wide: 138 * t, n: 32 * t, sign: 32 * t, deck: 74 * t, part: 40 } };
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
  const marks = <Marks plate={p} block={form !== "phone"} u={form === "phone" ? PHONE.u : form === "row" ? 1.1 * (high / STONE) : 0.95} {...(form === "phone" ? { style: { position: "absolute", left: 0, bottom: high + KERB.iron + LINE_PRESS, height: "auto" } } : {})} />;
  const plasters = <Plasters hp={p.hp} max={p.maxHp} wide={s.wide} h={s.plaster} />;
  return (
    <div {...tip} data-plate-of={p.figure} data-plate-owner={p.owner} data-tip-clear="" data-region="health" role="group" aria-label={`${props.name}, health ${p.hp} of ${p.maxHp}`} style={{ position: "absolute", willChange: "transform", left: s.edge, top: 0, height: high, display: "flex", alignItems: "center", gap: s.gap }}>
      {/* Its paint is a mask, which would cut off what stands over it. */}
      <span style={{ ...STENCIL, ...room(2), fontSize: s.hp, ...(props.then === undefined || props.then === p.hp ? {} : { maskImage: "none", transform: `translateY(${HP_THEN.down}em)` }) }}>
        <Num now={String(p.hp)} would={written(props.then)} by={HP_THEN.by} ink={wayInk(p.hp, props.then)} size={HP_THEN.size * s.hp} attrs={{ "data-value-of": valueField.hp(FIG.hero) }} />
      </span>
      {form === "phone" ? <><span style={{ width: s.wide }}>{plasters}</span><span style={{ width: SHIELD }}><Block plate={p} u={1} /></span>{marks}</> : <span style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "flex-start", height: "100%", padding: `${0.09 * high}px 0 ${0.05 * high}px`, boxSizing: "border-box", width: s.wide }}>
        {form === "row" ? <>{plasters}{marks}</> : <span style={{ ...ROW, gap: s.gap }}>{plasters}{marks}</span>}
      </span>}
    </div>
  );
}

/** The kerb of a fight: what stands on it but the line, what the crowd and her board say, and the foes. */
export function FightKerb(props: ViewProps<Shape> & { readonly o: SkateObs; readonly l: FightLayout; readonly plate: PlateModel; readonly hpThen: N | undefined; readonly name: string; /** What is said on the iron after the line. */ readonly signs: ReactNode; readonly said: number }) {
  useBarStands();
  const { o, l, plate } = props, W = props.box.size.w, m = props.model, { iron, y } = l.kerb;
  const signs = useShellSigns(), phone = useForm() === "phone", stone = phone ? PHONE.tap : Math.round((STONE * l.u) / unitOf({ form: "desk", size: { w: W, h: FULL } })), of = hersIn(l.hero.plate.w - (phone ? 0 : 14), stone, o.gods, phone, marginOf(W, phone)), { s, form } = of;
  const after = l.line.x + l.line.w + (phone ? 4 : 14), wide = W - after - s.edge - props.said;
  const named = l.line.x > 100;
  // Her parts lie closer over each other where what she owes stands on the iron before them.
  const owes = form === "row" ? 0 : owedW(o.gods, wide) + (phone ? 0 : 10);
  const from = s.edge + 0.84 * s.hp + s.gap, row = form === "row" ? { left: from + s.wide, top: 0.03 * stone, height: 0.62 * stone } : form === "rows" ? { left: from, top: 0.5 * stone, height: 0.46 * stone } : { left: from + s.wide + SHIELD + 2 * s.gap, top: 0, height: stone };
  return (
    <div data-region="kerb" style={{ position: "absolute", left: 0, top: y, width: W, height: iron + l.kerb.stone, ...signs, ["--radio-w" as string]: `${Math.round((phone ? 50 : 66) * (s.sign / 38))}px` }}>
      <KerbStone iron={iron} stone={l.kerb.stone} fight={{ joints: l.kerb.joints, u: l.u }} />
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
        <ShellRunBar
          style={{ position: "absolute", ...row, minHeight: 0, boxSizing: "border-box", padding: 0, gap: s.gap, border: "none", background: "none" }}
          left={
            <>
              <Owns {...props} o={o} s={s} gods={form === "row"} />
              <BehindItem o={o} />
              <MapSign {...props} o={o} s={s} />
            </>
          }
          right={null}
          variant={o.run.tuning?.name ?? null}
        />
        <HerPlate plate={plate} then={props.hpThen} name={props.name} of={of} high={stone} />
      </div>
    </div>
  );
}

/** How large a foe's health is sprayed on the stone, in px: 46 on the page as drawn, and 36 where a crowd's columns are narrow. */
export const foeFigures = (k: number, wide: number, phone: boolean): number => (phone ? (wide < 100 * k ? 22 : 25) : isTight(wide, k) ? 36 : 46) * k;
/** Whether a foe's column is one of a crowd's (table.tsx `COLUMN`). */
export const isTight = (wide: number, k: number): boolean => wide < ((COLUMN.w + COLUMN.tight) / 2) * k;

/** A foe's bar beside that number: how high and at most how wide it is, the gap before it, his shield over its left end, in the drawn page's px. */
const BAR = { desk: { high: 30, most: 164, gap: 9, shield: 38, says: 23 }, phone: { high: 17, most: 96, gap: 7, shield: 26, says: 15 } } as const;
/** How wide a figure of that number is, of its size. */
const FIGURE = 0.4;

/**
 * A foe's health on the stone under him (sheet.ts), his column centred under his feet: its number as hers is sprayed there,
 * and beside it the red bar, on one foot over the landing's strip (land.tsx). What is stuck to him stands over the bar and
 * his Block's shield over its left end, and neither takes anything of it. What the end of the turn she looks at would leave
 * him is on his bar (`left`). `k`: a px of the page as drawn. On a phone the strip comes where the bar is.
 */
export function StonePlate(props: ComponentProps<typeof Plate> & { readonly k: number; /** How wide his part of the stone is and how high down to where it all has its foot, where `rect` does not say. */ readonly wide?: number; readonly high?: number; readonly left?: Left | null | undefined; /** A card held can be played on him. */ readonly aimed?: boolean }) {
  const { k, wide: across, high: tallest, left, aimed, ...rest } = props, p = rest.plate, wide = rest.rect?.w ?? across ?? 200, high = rest.rect?.h ?? tallest ?? 0, phone = useForm() === "phone", b = BAR[phone ? "phone" : "desk"];
  const px = foeFigures(k, wide, phone), figures = String(p.hp).length * FIGURE * px;
  const bar = Math.floor(Math.max(0, Math.min(b.most * k, wide - figures - (b.gap + 6) * k))), tall = Math.round(b.high * k);
  const u = rest.u ?? (phone ? Math.min(PHONE.u, 1) : Math.min(1.05 * k, Math.max(MARK.least * k, (wide - figures) / Math.max(1, besideHealth(p)))));
  const drawn = (
    <>
      <span data-hp="" style={{ ...STENCIL, fontSize: px, flex: "none" }}>
        <span data-value-of={valueField.hp(p.figure)}>{p.hp}</span>
      </span>
      {left != null && p.hp > 0 && <Scrape of={left} wide={bar} high={tall} f={b.says * k} />}
    </>
  );
  const at = { "--foe-bar": `${tall}px`, "--foe-wide": `${bar}px`, "--foe-gap": `${b.gap * k}px`, "--foe-feet": `${high}px`, "--foe-shield": (b.shield * k) / (30 * u) };
  return (
    <span {...(aimed === true ? { "data-aimed": "" } : {})} style={{ display: "contents", ...(at as CSSProperties) }}>
      <Plate {...rest} u={u} emptyRow={false} plate={p.instead === undefined ? { ...p, instead: { drawn, said: `health ${p.hp} of ${p.maxHp}`, bar: true } } : p} />
    </span>
  );
}
/** What a mark on a foe and his Block's shield take over his bar with the gap before them, in a mark's own unit, and the least of that. */
const MARK = { w: 48, shield: 44, least: 0.72 } as const;
/** What a foe's marks and his Block's shield take beside his number, over his bar, at the size they are drawn at where there is room, in px. */
export const besideHealth = (p: { readonly statuses: readonly unknown[]; readonly block: number }): number => p.statuses.length * MARK.w + (p.block > 0 ? MARK.shield : 0);
