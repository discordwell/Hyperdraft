// What a debt asks, as pictures over the line as it lies (mechanics/feats.ts `asked`): the feats that pay it, trick by
// trick in the kinds' own signs, each lit once the line has it for him. His Bailiff wears it over his head; a debt whose
// Bailiff is not on the stage, or has no room there, has it beside her, by its god's mark. The landing that pays him turns the
// feat it pays with into a lit stamp, before it is made; a feat spent on another debt is struck.

import type { CSSProperties } from "react";
import type { Rect, Size } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { AskWay } from "../mechanics/feats.ts";
import type { FightMech, Kind } from "./shape.tsx";
import { KINDS, godGlyph, kindGlyph } from "./shape.tsx";
import { UNSURE, wouldCome } from "./num.tsx";
import type { Numbers } from "./would.ts";

/** The most tricks drawn one by one; a longer feat is each kind's sign over as many pips as it asks of it. */
export const DRAWN_MOST = 8;

/** The card looked at lands the line by itself, and that pays this debt: it is owed no more then. */
const PAID = "paid";
/** What the card looked at would make of one debt's feats, or that it pays it; null with none looked at. */
export type AsksThen = Numbers["debts"][string] | typeof PAID | null;
type WayThen = Extract<AsksThen, readonly unknown[]>[number];
/** The same out of a fight's numbers with that card played. */
export const asksThen = (then: Numbers["debts"] | undefined, debt: number): AsksThen => (then === undefined ? null : (then[String(debt)] ?? PAID));

/** A trick she has for him is marked under its sign, since every kind's sign keeps its own colour; in a feat that pays, the signs are dark on the stamp. */
const LIT: CSSProperties = { boxShadow: "0 2px 0 var(--hot)" };
const NOT_YET: CSSProperties = { opacity: 0.7 };
const ON_STAMP: CSSProperties = { filter: "brightness(0)" };

/** Under a kind, each trick of it that is asked. */
const PIP = { w: 4, gap: 1 } as const;
/** One feat: every trick it asks for, in his kind's order. */
function Way(props: { readonly way: AskWay; readonly then: WayThen | undefined; readonly px: number }) {
  const { way, then, px } = props;
  const will = then !== undefined && then !== UNSURE ? then : null;
  const would = !way.pays && will?.pays === true;
  const spent = way.spent || (will === null ? way.shuts : will.spent === true || will.shuts === true);
  /** Whether the line has a trick for him, or a card looked at would bring or take it. */
  const at = way.tricks.map((t, i) => ({ ...t, comes: !t.has && will?.tricks[i]?.has === true, goes: t.has && will?.tricks[i]?.has === false, kind: t.kind ?? (will === null || will.tricks[i]?.kind === UNSURE ? null : (will.tricks[i]?.kind ?? null)) }));
  const ink = (t: { readonly has: boolean; readonly comes: boolean; readonly goes: boolean }): CSSProperties => (way.pays ? ON_STAMP : t.comes ? { ...LIT, ...wouldCome() } : t.has ? { ...LIT, ...(t.goes ? { opacity: 0.35 } : {}) } : NOT_YET);
  const byKind = at.length > DRAWN_MOST;
  return (
    <span
      data-ask={way.feat}
      {...(way.pays ? { "data-pays": "" } : would ? { "data-would-pay": "" } : {})}
      {...(spent ? { "data-spent": "" } : {})}
      style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: byKind ? Math.round(px / 3) : 2, padding: "2px 4px", borderRadius: 4, ...(way.pays ? { background: "var(--hot)", color: "var(--on-hot)" } : would ? { boxShadow: "0 0 0 2px var(--hot)" } : {}), ...(spent ? { opacity: 0.55 } : {}) }}
    >
      {byKind
        ? KINDS.map((k) => {
            const his = at.filter((t) => t.kind === k);
            const all = his.every((t) => t.has);
            return (
              <span key={k} style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
                <span style={{ display: "inline-flex", ...(way.pays ? ON_STAMP : all ? LIT : NOT_YET) }}>
                  <Glyph name={kindGlyph(k)} size={px} />
                </span>
                <span style={{ display: "flex", gap: PIP.gap }}>
                  {his.map((t, i) => (
                    <span key={i} data-had={t.has} style={{ width: PIP.w, height: PIP.w, borderRadius: "50%", boxSizing: "border-box", border: "1px solid currentColor", ...(t.has || t.comes ? { background: "currentColor" } : {}), ...(t.comes ? wouldCome() : t.goes ? { opacity: 0.35 } : {}) }} />
                  ))}
                </span>
              </span>
            );
          })
        : at.map((t, i) => (
            <span key={i} data-had={t.has} style={{ display: "inline-flex", ...ink(t) }}>
              <Glyph name={t.kind === null ? "otherkind" : kindGlyph(t.kind)} size={px} />
            </span>
          ))}
      {spent && <span aria-hidden="true" data-struck="" style={{ position: "absolute", left: 0, right: 0, top: "50%", borderTop: "2px solid var(--paper)", ...(way.spent ? {} : wouldCome("var(--paper)")) }} />}
    </span>
  );
}

/** Between two things of which one is had or asked. */
export const Or = (props: { readonly h: number }) => <span aria-hidden="true" data-or="" style={{ width: 0, height: props.h, borderLeft: "2px solid currentColor", opacity: 0.35, transform: "rotate(16deg)", flex: "none" }} />;

/** Of a way that is struck by the landing she could make now. */
const SHUTS = "The way that is struck pays your other debt if you land now, and not this one after.";

/** The feats that pay a debt, over the line as it lies: the one this landing pays him with alone, once it does. In words under the pointer, and why a way that is struck, or gone, pays nothing. */
export function Asks(props: { readonly debt: Pick<FightMech["debt"]["owed"][number], "ways" | "asks" | "shut">; /** She owes others too. */ readonly others: boolean; readonly then: AsksThen; readonly px: number; readonly style?: CSSProperties }) {
  const { asks, shut } = props.debt, paid = props.then === PAID;
  const paying = props.debt.ways.filter((w) => w.pays);
  const ways = paying.length > 0 ? paying : props.debt.ways;
  // Regression (2026-12-23, a stranger's first runs): the short way was struck, and gone in the next fight, and nothing said why.
  // Regression (2026-12-24, somebody's whole evening): with two owed, a line of four of every kind had the price of both and paid
  // one, and nothing said that it would.
  const tip = useTip({ title: "What pays this debt", line: `${asks} ${shut ?? (ways.some((w) => w.shuts) ? SHUTS : props.others ? "Each trick in your line counts for one debt." : "Once it is paid, its Bailiff is gone for good.")}` }, { focusable: false });
  const then: readonly WayThen[] = props.then === null || props.then === UNSURE || props.then === PAID ? [] : props.then;
  return (
    <span {...tip} data-asks="" {...(paid ? { "data-would-pay": "" } : {})} role="img" aria-label={asks} style={{ pointerEvents: "auto", display: "inline-flex", alignItems: "center", gap: 3, whiteSpace: "nowrap", lineHeight: 1, color: "var(--paper)", filter: "drop-shadow(0 1px 1px var(--ink))", ...(paid ? { borderRadius: 4, boxShadow: "0 0 0 2px var(--hot)" } : {}), ...props.style }}>
      {ways.map((w, i) => (
        <span key={w.feat} style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
          {i > 0 && <Or h={props.px} />}
          <Way way={w} then={then.find((x) => x !== UNSURE && x.feat === w.feat)} px={props.px} />
        </span>
      ))}
    </span>
  );
}

/** The debt a Bailiff on the stage stands for, by his uid, or null. */
export const debtOn = (mech: Pick<FightMech, "debt"> | null, uid: number): FightMech["debt"]["owed"][number] | null => mech?.debt.owed.find((d) => d.stands === uid) ?? null;

/**
 * How wide a debt's price stands with its signs `px` large, and how high. Regression (2026-12-25, Lord Alabaster with two
 * Bailiffs on a phone): the four pips under a small sign are wider than it is, and the end of one price lay on the next.
 */
export function asksSize(debt: Pick<FightMech["debt"]["owed"][number], "ways">, px: number): Size {
  const paying = debt.ways.filter((w) => w.pays), ways = (paying.length > 0 ? paying : debt.ways).map((w) => w.tricks), pips = (all: readonly unknown[]): boolean => all.length > DRAWN_MOST;
  const under = (n: number): number => Math.max(px, n * (PIP.w + PIP.gap) - PIP.gap);
  const wide = (all: (typeof ways)[number]): number => (pips(all) ? KINDS.reduce((w, k) => w + under(all.filter((t) => t.kind === k).length), (KINDS.length - 1) * Math.round(px / 3)) : all.length * px + (all.length - 1) * 2) + 8;
  return { w: ways.reduce((all, way) => all + wide(way) + 8, -8), h: px + 4 + (ways.some(pips) ? 5 : 0) };
}

/** A Bailiff on the stage: the middle and the top of what he will do, and what his debt asks. */
type Bearer = { readonly uid: number; readonly x: number; readonly top: number; readonly size: Size };
/** Where his price stands over that: how far beside its middle, how far up, and how far up it ends. */
export type Worn = { readonly side: number; readonly up: number; readonly high: number };
/**
 * Which Bailiffs have what their debts ask over what they will do, and where: on nothing that is `taken` and on no other's, in
 * one of so many `rows`, `gap` apart, and on the page (`to`), which it may stand a little beside his middle for. Whoever is not
 * among them has it beside her (`Owes`). Regression (2026-12-24, the last boss with four owed): on a desk nobody asked, and from two
 * Bailiffs on the price of one lay on that of the next.
 */
export function pricesOver(bailiffs: readonly Bearer[], taken: readonly Rect[], { to, rows, gap }: { readonly to: number; readonly rows: number; readonly gap: number }): ReadonlyMap<number, Worn> {
  const lies = [...taken], out = new Map<number, Worn>();
  for (const { uid, x, top, size: { w, h } } of [...bailiffs].sort((a, b) => a.x - b.x)) {
    const side = Math.min(0, to - w / 2 - x);
    if (-side > w / 4) continue;
    for (let row = 0; row < rows; row++) {
      const up = gap + row * (h + gap), at: Rect = { x: x + side - w / 2, y: top - up - h, w, h };
      if (at.y < 0 || lies.some((r) => meets(r, at))) continue;
      // Side by side they would read as one price of more ways.
      lies.push({ ...at, x: at.x - APART * gap, w: at.w + 2 * APART * gap });
      out.set(uid, { side, up, high: up + h });
      break;
    }
  }
  return out;
}
/** Between two prices in a row there is this many times what there is between two rows. */
const APART = 4;
const meets = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
/** The price over his signs, where `pricesOver` has it. */
export const overHis = ({ side, up }: Pick<Worn, "side" | "up">): CSSProperties => ({ position: "absolute", left: `calc(50% + ${side}px)`, bottom: `calc(100% + ${up}px)`, transform: "translateX(-50%)" });

/** The debts whose Bailiff is not on the stage, or has no room over him for what they ask (`bare`). */
export const owesBeside = (debt: FightMech["debt"], bare?: (bailiff: number) => boolean) => debt.owed.filter((d) => (d.stands === null || bare?.(d.stands) === true) && d.ways.length > 0);
/** Over the iron, what each of those asks, by its god's mark. */
export function Owes(props: { readonly debt: FightMech["debt"]; readonly then: Numbers["debts"] | null; readonly px: number; readonly bare?: (bailiff: number) => boolean; readonly at: CSSProperties }) {
  const owed = owesBeside(props.debt, props.bare);
  if (owed.length === 0) return null;
  return (
    <span data-counter="" data-goes="" style={{ position: "absolute", display: "flex", alignItems: "center", gap: 14, lineHeight: 1.1, whiteSpace: "nowrap", color: "var(--paper)", textShadow: "0 1px 2px var(--ink)", zIndex: "var(--z-live)", ...props.at }}>
      {owed.map((d) => (
        <span key={d.id} data-debt-asks={d.id} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
          <GodOf god={d.god} px={props.px} />
          <Asks debt={d} others={props.debt.owed.length > 1} then={asksThen(props.then ?? undefined, d.id)} px={props.px} />
        </span>
      ))}
    </span>
  );
}

const GodOf = (props: { readonly god: Kind; readonly px: number }) => (
  <span style={{ display: "inline-flex", color: "var(--game-gods, var(--focus))" }}>
    <Glyph name={godGlyph(props.god)} size={props.px} />
  </span>
);
