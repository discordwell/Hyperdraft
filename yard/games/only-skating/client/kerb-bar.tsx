// What she has, on the kerb of every page between fights (kerb.tsx; docs/yard/only-skating/frame.md, section 1), left to
// right as on the drawing: her health as the page's largest number with its plasters, her coin in nuts, the deck as the
// board it is with three of her own cards lying on it, cracked once for each debt she owes, with the debts' count and her
// blessings after it, the map, `?` and the radio; then the act and its place, and her parts up to the tail. Each opens
// and says what it did on the strip, and carries the same names on the page, by which what flies finds it (takings.tsx).
//
// The rules' and the settings' buttons are the shell's (RunBar.tsx draws both, and exports neither with a drawing of the
// game's inside): the sheet lays the radio over the settings' sign and puts the row in its order (`kerb` in sheet.ts).

import type { CSSProperties, ReactNode } from "react";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { ATTR } from "../../../packages/shell/src/page.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { RunBar as ShellRunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { CardPicture, smallCard } from "./card-plus.tsx";
import { ActPlace, Blessings, DebtCount, blessingsByGod, placeNow, useBarStands } from "./bar.tsx";
import { BehindItem } from "./grid.tsx";
import { KERB, KerbSign, KerbStone, Plasters, STENCIL, TAIL, useShellSigns } from "./kerb.tsx";
import { marginOf } from "./margins.ts";
import { PhoneBlessings, PhoneDebts, PhoneParts } from "./phone/bar.tsx";
import { PartHeld } from "./pops.tsx";
import type { Kind, Model, Shape, SkateObs } from "./shape.tsx";
import { CONTROL, FIG, VALUE, pageObs } from "./shape.tsx";
import { debtCracks } from "./skin/flat.ts";
import { Takings } from "./takings.tsx";

/** The page's width the drawing's sizes hold at, and the least share of them a narrower page has. */
const FULL = 1665;
const LEAST = 0.68;

/** The sizes of the row, in design px. */
export type Sizes = { readonly edge: number; readonly gap: number; readonly hp: number; readonly plaster: number; readonly wide: number; readonly n: number; readonly sign: number; readonly deck: number; readonly part: number };
export const kerbSizes = (w: number, phone: boolean): Sizes => {
  const edge = marginOf(w, phone);
  if (phone) return { edge, gap: 6, hp: 42, plaster: 34, wide: w < 800 ? 66 : 108, n: 24, sign: 26, deck: 58, part: 24 };
  const k = Math.min(1, Math.max(LEAST, w / FULL));
  return { edge, gap: 14 * k, hp: 73 * Math.max(0.8, k), plaster: 52 * Math.max(0.8, k), wide: 176 * k, n: 42 * Math.max(0.8, k), sign: 38 * Math.max(0.8, k), deck: 112 * Math.max(0.74, k), part: 44 * Math.max(0.86, k) };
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

/** A thing of hers on the stone that opens something: bare, its picture the whole of it. */
function Opens(props: { readonly control: string; readonly tip: TipWords; readonly label: string; readonly onClick: () => void; readonly gap: number; readonly children: ReactNode; readonly style?: CSSProperties }) {
  const tip = useTip(props.tip), phone = useForm() === "phone";
  return (
    <UiButton control={props.control} tip={tip} label={props.label} onClick={props.onClick} style={{ ...ROW, gap: props.gap, padding: 0, border: "none", background: "none", color: "inherit", textTransform: "none", height: "100%", minHeight: phone ? PHONE.tap : 0, minWidth: phone ? PHONE.tap : 0, justifyContent: "center", ...props.style }}>
      {props.children}
    </UiButton>
  );
}

/** Her board as the deck's sign: up to three of the cards in it on its belly, no two alike while it has others, and a crack for each debt in its god's sign. */
function DeckSign(props: { readonly deck: SkateObs["run"]["deck"]; readonly owed: readonly Kind[]; readonly w: number }) {
  const { w } = props, h = w * 0.42, card = { w: w * 0.215, h: w * 0.3 };
  // The newest of each picture.
  const cards = [...props.deck].reverse().flatMap((c) => smallCard(c) ?? []).filter((c, i, all) => all.findIndex((x) => x.art === c.art) === i).slice(0, 3);
  return (
    <span aria-hidden="true" data-board={props.owed.join(" ")} style={{ position: "relative", display: "block", flex: "none", width: w, height: h }}>
      <KerbSign of="deck" w={w} h={h} />
      {cards.map((c, i) => (
        <span key={c.art} style={{ position: "absolute", left: w * 0.5 + (i - (cards.length - 1) / 2) * card.w * 0.82 - card.w / 2, top: (h - card.h) / 2, width: card.w, height: card.h, boxSizing: "border-box", border: "2px solid var(--game-bone)", borderRadius: 4, overflow: "hidden", transform: `rotate(${[-9, 3, 11][i]}deg)`, boxShadow: "0 2px 3px var(--game-night)" }}>
          <CardPicture of={c} w={card.w} h={card.h} {...(i < cards.length - 1 ? { plus: { right: card.w * 0.14 } } : {})} />
        </span>
      ))}
      {props.owed.length > 0 && <svg width={w} height={h} viewBox="-28 -11.76 56 23.52" style={{ position: "absolute", inset: 0, overflow: "visible" }} dangerouslySetInnerHTML={{ __html: debtCracks(props.owed, false) }} />}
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

/** Her coin and her deck, and after the deck what she owes and what she was given for it (`gods` false: they stand elsewhere). */
export function Owns(props: ViewProps<Shape> & { readonly o: SkateObs; readonly s: Sizes; readonly gods?: boolean }) {
  const { o, s } = props, m: Model = props.model, phone = props.box.form === "phone";
  // The coin as the replay has folded it, as the health is: a loot takes it on the blow.
  const gold = m.view?.gold ?? o.run.gold;
  const deck = o.run.deck.length, between = s.gap * (phone ? 0.6 : 1.4);
  return (
    <>
      <Takings
        model={m}
        purse={(waits) => (
          <span style={{ display: "contents" }} {...(waits ? { [ATTR.valueWaits]: "" } : {})}>
            <Said label={`Coin ${gold}`} gap={phone ? 3 : 5} tip={{ title: `Coin ${gold}`, line: "Fights pay it. A shop takes it." }} style={{ marginLeft: between }}>
              <KerbSign of="nuts" w={s.sign} h={s.sign} />
              <span data-value-of={VALUE.gold} style={{ ...STENCIL, ...room(phone ? 2 : 3), fontSize: s.n }}>{gold}</span>
            </Said>
          </span>
        )}
      />
      <Opens control={CONTROL.deck} label={`Deck ${deck}`} gap={phone ? 4 : 9} tip={{ title: `Your deck, ${deck} cards`, line: "Every card you own." }} onClick={() => props.send({ kind: "drawer", open: "deck" })} style={{ marginLeft: between }}>
        <DeckSign deck={o.run.deck} owed={o.gods.owed.map((d) => d.god)} w={s.deck} />
        <span data-value-of={VALUE.deck} style={{ ...STENCIL, ...room(2), fontSize: s.n }}>{deck}</span>
      </Opens>
      {props.gods !== false && <Owed o={o} s={s} />}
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

/** The book of her map, in sizes of the signs beside it. */
const BOOK = { w: 1.1, h: 1.24 } as const;
/** The map: its place stays where the page is the map itself, so nothing after it moves. */
export function MapSign(props: ViewProps<Shape> & { readonly o: SkateObs; readonly s: Sizes; readonly map?: boolean | undefined }) {
  const { s } = props;
  if (props.o.run.map === undefined || props.map === false) return <span aria-hidden="true" style={{ flex: "none", width: props.box.form === "phone" ? PHONE.tap : s.sign * BOOK.w }} />;
  return (
    <Opens control={CONTROL.map} label="Map" gap={0} tip={{ title: "Map", line: "Every stop of the act and the roads between them." }} onClick={() => props.send({ kind: "drawer", open: "map" })}>
      <KerbSign of="book" w={s.sign * BOOK.w} h={s.sign * BOOK.h} />
    </Opens>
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
  if (phone || step < LEAST_STEP) return <span style={{ ...ROW, order: 6 }}><PhoneParts parts={parts} /></span>;
  return (
    <span data-region="parts" style={{ ...ROW, order: 6 }}>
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

/** What is on the kerb of every page between fights. `map` false: this page is the map. */
export function KerbBar(props: ViewProps<Shape> & { readonly map?: boolean }) {
  useBarStands();
  const m = props.model, o = pageObs(m);
  const signs = useShellSigns();
  if (o === null) return null;
  const { size } = props.box, form = props.box.form ?? "desk", phone = form === "phone", s = kerbSizes(size.w, phone), kerb = KERB[form], tail = TAIL[form];
  const h = kerb.iron + kerb.stone;
  // A page as narrow as a tablet's leaves the act out, as a phone does (the map says it): its room is the parts'. `hers`: what her things take, down to the radio (measured in the build at 1728, 1366 and 1024 wide).
  const narrow = !phone && size.w < 1300, k = s.gap / 14, hers = (narrow ? (640 * k) / LEAST : 75 + 717 * k) + 43 * (blessingsByGod(o.gods).length - 2) + (o.gods.owed.length > 0 ? 45 : 0);
  const act = phone || narrow ? 0 : size.w < 1500 ? ACT.close : ACT.off;
  const wide = Math.max(0, size.w - s.edge - hers - (act === 0 ? 0 : act + ACT.w) - tail.w - s.edge - 30);
  return (
    <div data-region="kerb" style={{ position: "absolute", left: 0, top: size.h - h, width: size.w, height: h, zIndex: 1, ...signs, ["--radio-w" as string]: `${phone ? 40 : Math.round(66 * Math.max(0.8, s.sign / 38))}px` }}>
      <KerbStone {...kerb} />
      <ShellRunBar
        style={{ position: "absolute", left: 0, top: kerb.iron, width: size.w, height: kerb.stone, minHeight: 0, boxSizing: "border-box", padding: `0 ${tail.w + s.edge + (phone ? 8 : 22)}px 0 ${s.edge}px`, gap: s.gap, border: "none", background: "none" }}
        left={
          <>
            <Health hp={m.view?.hp ?? o.run.hp} max={o.run.maxHp} s={s} healed={m.rest?.heal} />
            <Owns {...props} o={o} s={s} />
            <BehindItem o={o} />
            <MapSign {...props} o={o} s={s} />
            {act > 0 && <ActPlace act={o.run.act} place={placeNow(o)} style={{ order: 3, marginLeft: act }} />}
          </>
        }
        right={<PartsRow o={o} pops={m.pops ?? []} px={s.part} wide={wide} />}
        variant={o.run.tuning?.name ?? null}
      />
    </div>
  );
}
