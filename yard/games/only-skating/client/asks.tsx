// The trick that sends one of the gods' daemons home, as pictures over the line as it lies (mechanics/feats.ts `asked`), trick by
// trick in the kinds' own signs, each lit once the line has it for him. He wears it over his head; where he has no room there it stands beside her, by
// his god's mark, and so in the last fight does what each debt asks. The landing that does it turns the feat into a lit stamp, before it is made.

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

/** The card looked at lands the line by itself, and he goes home: nobody asks it then. */
const PAID = "paid";
/** What the card looked at would make of his feats, or that he goes; null with none looked at. */
export type AsksThen = Numbers["debts"][string] | typeof PAID | null;
type WayThen = Extract<AsksThen, readonly unknown[]>[number];
/** The same out of a fight's numbers with that card played: of several alike, what it makes of the one it would send home, and else of the one who has the signs. */
export const asksThen = (then: Numbers["debts"] | undefined, asks: Pick<Asking, "id" | "alike">): AsksThen => {
  if (then === undefined) return null;
  const pays = (x: AsksThen | undefined): boolean => Array.isArray(x) && x.some((w: WayThen) => w !== UNSURE && w.pays === true);
  return then[String([asks.id, ...asks.alike].find((id) => pays(then[String(id)])) ?? asks.id)] ?? PAID;
};

/** Who asks: one of them by his uid, or in the last fight a debt by its own number, with the trick in words and in pictures. */
export type Asking = { readonly id: number; readonly god: Kind; readonly asks: string; readonly ways: readonly AskWay[]; /** Those like him whom this line sends nowhere yet: the signs are theirs too. */ readonly alike: readonly number[]; /** What it sends others like him home by, one for each. */ readonly sends: readonly AskWay[]; /** He gets a turn first, and no trick sends him home yet. */ readonly later?: boolean };
/** Everybody who asks for a trick in this fight. */
export const askingIn = (debt: FightMech["debt"]): readonly Asking[] => [
  ...debt.daemons.map((d) => {
    const like = debt.daemons.filter((x) => x.key === d.key && x.uid !== d.uid && x.ways.length > 0), goes = like.flatMap((x) => x.ways.filter((w) => w.pays));
    return { id: d.uid, god: d.god, asks: d.asks, ways: d.ways, alike: like.filter((x) => !x.ways.some((w) => w.pays)).map((x) => x.uid), sends: goes, later: d.looks > 0 };
  }),
  ...debt.owed.map((d) => ({ ...d, alike: [], sends: [] })),
].filter((a) => a.ways.length > 0);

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
  /** Whether the line has a trick for him, or a card looked at would bring or take it. */
  const at = way.tricks.map((t, i) => ({ ...t, comes: !t.has && will?.tricks[i]?.has === true, goes: t.has && will?.tricks[i]?.has === false, kind: t.kind ?? (will === null || will.tricks[i]?.kind === UNSURE ? null : (will.tricks[i]?.kind ?? null)) }));
  const ink = (t: { readonly has: boolean; readonly comes: boolean; readonly goes: boolean }): CSSProperties => (way.pays ? ON_STAMP : t.comes ? { ...LIT, ...wouldCome() } : t.has ? { ...LIT, ...(t.goes ? { opacity: 0.35 } : {}) } : NOT_YET);
  const byKind = at.length > DRAWN_MOST;
  return (
    <span
      data-ask={way.feat}
      {...(way.pays ? { "data-pays": "" } : would ? { "data-would-pay": "" } : {})}
      style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: byKind ? Math.round(px / 3) : 2, padding: "2px 4px", borderRadius: 4, ...(way.pays ? { background: "var(--hot)", color: "var(--on-hot)" } : would ? { boxShadow: "0 0 0 2px var(--hot)" } : {}) }}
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
    </span>
  );
}

/** Between two things of which one is had or asked. */
export const Or = (props: { readonly h: number }) => <span aria-hidden="true" data-or="" style={{ width: 0, height: props.h, borderLeft: "2px solid currentColor", opacity: 0.35, transform: "rotate(16deg)", flex: "none" }} />;

/** The feats that send him home, over the line as it lies: the one this landing does it with alone, once it does. In words under the pointer. */
export function Asks(props: { readonly debt: Pick<Asking, "ways" | "asks" | "sends" | "later">; readonly then: AsksThen; readonly px: number; readonly style?: CSSProperties }) {
  const { asks } = props.debt, paid = props.then === PAID;
  const paying = props.debt.ways.filter((w) => w.pays);
  const ways = paying.length > 0 ? paying : props.debt.ways;
  const tip = useTip({ title: "What sends him home", line: `${asks} Each trick in your line counts for one of them.${props.debt.later === true ? " Not yet: he gets a turn first." : ""}` }, { focusable: false });
  const then: readonly WayThen[] = props.then === null || props.then === UNSURE || props.then === PAID ? [] : props.then;
  return (
    <span {...tip} data-asks="" {...(paid ? { "data-would-pay": "" } : {})} {...(props.debt.later === true ? { "data-later": "" } : {})} role="img" aria-label={asks} style={{ pointerEvents: "auto", ...(props.debt.later === true ? { opacity: 0.5 } : {}), display: "inline-flex", alignItems: "center", gap: 3, whiteSpace: "nowrap", lineHeight: 1, color: "var(--paper)", filter: "drop-shadow(0 1px 1px var(--ink))", ...(paid ? { borderRadius: 4, boxShadow: "0 0 0 2px var(--hot)" } : {}), ...props.style }}>
      {/* He gets a turn first: the clock is a turn to come, as on a card. */}
      {props.debt.later === true && <Glyph name="turns" size={props.px} />}
      {/* Of three alike one is sent home by it already: his feat stands stamped before what the next one asks. Regression (a stranger's first debt, 2027-01-01): a flip, a spin and a grab were in the line, and the signs said that it had a spin. */}
      {props.debt.sends.map((w, i) => (
        <span key={`goes:${i}`} style={{ display: "inline-flex", alignItems: "center", marginRight: 6 }}>
          <Way way={w} then={undefined} px={props.px} />
        </span>
      ))}
      {ways.map((w, i) => (
        <span key={w.feat} style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
          {i > 0 && <Or h={props.px} />}
          <Way way={w} then={then.find((x) => x !== UNSURE && x.feat === w.feat)} px={props.px} />
        </span>
      ))}
    </span>
  );
}

/** What one on the stage asks, by his uid, or null for anybody who asks nothing. */
export const debtOn = (mech: Pick<FightMech, "debt"> | null, uid: number): Asking | null => (mech === null || askedForBy(mech.debt).has(uid) || !mech.debt.daemons.some((d) => d.uid === uid) ? null : (askingIn(mech.debt).find((a) => a.id === uid) ?? null));

/**
 * How wide what one asks stands with its signs `px` large, and how high. Regression (2026-12-25, the Collector with two
 * of them on a phone): the four pips under a small sign are wider than it is, and the end of one price lay on the next.
 */
export function asksSize(debt: Pick<Asking, "ways" | "sends"> & Partial<Pick<Asking, "later">>, px: number): Size {
  const paying = debt.ways.filter((w) => w.pays), ways = (paying.length > 0 ? paying : debt.ways).map((w) => w.tricks), pips = (all: readonly unknown[]): boolean => all.length > DRAWN_MOST;
  const under = (n: number): number => Math.max(px, n * (PIP.w + PIP.gap) - PIP.gap);
  const wide = (all: (typeof ways)[number]): number => (pips(all) ? KINDS.reduce((w, k) => w + under(all.filter((t) => t.kind === k).length), (KINDS.length - 1) * Math.round(px / 3)) : all.length * px + (all.length - 1) * 2) + 8;
  return { w: ways.reduce((all, way) => all + wide(way) + 8, -8) + debt.sends.reduce((all, w) => all + wide(w.tricks) + 9, 0) + (debt.later === true ? px + 3 : 0), h: px + 4 + (ways.some(pips) ? 5 : 0) };
}

/** One of them on the stage: the middle and the top of what he will do, and what he asks. */
type Bearer = { readonly uid: number; readonly x: number; readonly top: number; readonly size: Size };
/** Where his price stands over that: how far beside its middle, how far up, and how far up it ends. */
export type Worn = { readonly side: number; readonly up: number; readonly high: number };
/**
 * Which of them have what they ask over what they will do, and where: on nothing that is `taken` and on no other's, in
 * one of so many `rows`, `gap` apart, and before the page's edge or what else stands at its right (`to`), which it may stand a little beside his middle for. Whoever is not
 * among them has it beside her (`Owes`). Regression (2026-12-24, the last boss with four owed): on a desk nobody asked, and from two
 * of them on the price of one lay on that of the next.
 */
export function pricesOver(bearers: readonly Bearer[], taken: readonly Rect[], { to, rows, gap }: { readonly to: readonly number[]; readonly rows: number; readonly gap: number }): ReadonlyMap<number, Worn> {
  const lies = [...taken], out = new Map<number, Worn>();
  for (const { uid, x, top, size: { w, h } } of [...bearers].sort((a, b) => a.x - b.x)) {
    for (let n = 0; n < rows * to.length; n++) {
      const row = Math.floor(n / to.length), side = Math.min(0, to[n % to.length]! - w / 2 - x);
      const up = gap + row * (h + gap), at: Rect = { x: x + side - w / 2, y: top - up - h, w, h };
      if (-side > w / 4 || at.y < 0 || lies.some((r) => meets(r, at))) continue;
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

/** Those for whom another asks: of several alike, one god's of one size, the one in the middle has the signs, and they are everybody's. Three rows of the same four signs said that each wanted something of his own. */
export function askedForBy(mech: Pick<FightMech["debt"], "daemons">): ReadonlySet<number> {
  const alike = new Map<string, number[]>();
  for (const d of mech.daemons) if (d.ways.length > 0) alike.set(d.key, [...(alike.get(d.key) ?? []), d.uid]);
  return new Set([...alike.values()].flatMap((uids) => uids.filter((_, i) => i !== Math.floor((uids.length - 1) / 2))));
}
/** Those who have no room over them for what they ask (`bare`), and in the last fight every debt. */
export const owesBeside = (mech: FightMech["debt"], bare?: (uid: number) => boolean): readonly Asking[] => askingIn(mech).filter((a) => !askedForBy(mech).has(a.id)).filter((a) => !mech.daemons.some((d) => d.uid === a.id && d.ways.length > 0) || bare?.(a.id) === true);
/** Over the iron, what each of those asks, by its god's mark. */
export function Owes(props: { readonly debt: FightMech["debt"]; readonly then: Numbers["debts"] | null; readonly px: number; readonly bare?: (uid: number) => boolean; readonly at: CSSProperties }) {
  const owed = owesBeside(props.debt, props.bare);
  if (owed.length === 0) return null;
  return (
    <span data-counter="" data-goes="" style={{ position: "absolute", display: "flex", alignItems: "center", gap: 14, lineHeight: 1.1, whiteSpace: "nowrap", color: "var(--paper)", textShadow: "0 1px 2px var(--ink)", zIndex: "var(--z-live)", ...props.at }}>
      {owed.map((d) => (
        <span key={d.id} data-debt-asks={d.id} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
          <GodOf god={d.god} px={props.px} />
          <Asks debt={d} then={asksThen(props.then ?? undefined, d)} px={props.px} />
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
