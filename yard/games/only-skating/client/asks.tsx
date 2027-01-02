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

/** The most tricks drawn one by one; a longer feat is each kind's sign, and beside it how many of those asked of it there are. */
export const DRAWN_MOST = 8;
const many = (all: readonly unknown[]): boolean => all.length > DRAWN_MOST;
const between = (px: number): number => Math.round(px / 3);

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
export type Asking = { readonly id: number; readonly god: Kind; readonly asks: string; readonly ways: readonly AskWay[]; /** Those like him whom this line sends nowhere yet: the signs are theirs too. */ readonly alike: readonly number[]; /** What it sends others like him home by, one for each. */ readonly sends: readonly AskWay[]; /** He gets a turn first, and no trick sends him home yet. */ readonly later?: boolean; /** In the last fight: how much less Block whoever collects there has once it is paid. */ readonly block?: number };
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

/** Beside a kind, how many of those it asks of her line has: how large its figures are of the sign, and how wide the three of them. Regression (a stranger's last fight, 2027-01-01): four dots of 4 px under each sign were not seen for what they are. */
const COUNT = { of: 0.74, wide: 1.1 } as const;
/** One feat: every trick it asks for, in his kind's order. */
function Way(props: { readonly way: AskWay; readonly then: WayThen | undefined; readonly px: number }) {
  const { way, then, px } = props;
  const will = then !== undefined && then !== UNSURE ? then : null;
  const would = !way.pays && will?.pays === true;
  /** Whether the line has a trick for him, or a card looked at would bring or take it. */
  const at = way.tricks.map((t, i) => ({ ...t, comes: !t.has && will?.tricks[i]?.has === true, goes: t.has && will?.tricks[i]?.has === false, kind: t.kind ?? (will === null || will.tricks[i]?.kind === UNSURE ? null : (will.tricks[i]?.kind ?? null)) }));
  const ink = (t: { readonly has: boolean; readonly comes: boolean; readonly goes: boolean }): CSSProperties => (way.pays ? ON_STAMP : t.comes ? { ...LIT, ...wouldCome() } : t.has ? { ...LIT, ...(t.goes ? { opacity: 0.35 } : {}) } : NOT_YET);
  const byKind = many(at);
  return (
    <span
      data-ask={way.feat}
      {...(way.pays ? { "data-pays": "" } : would ? { "data-would-pay": "" } : {})}
      style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: byKind ? between(px) : 2, padding: "2px 4px", borderRadius: 4, ...(way.pays ? { background: "var(--hot)", color: "var(--on-hot)" } : would ? { boxShadow: "0 0 0 2px var(--hot)" } : {}) }}
    >
      {byKind
        ? KINDS.map((k) => {
            const his = at.filter((t) => t.kind === k);
            const all = his.every((t) => t.has);
            return (
              <span key={k} data-kind-has={his.filter((t) => t.has).length} data-kind-asks={his.length} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
                <span style={{ display: "inline-flex", ...(way.pays ? ON_STAMP : all ? LIT : NOT_YET) }}>
                  <Glyph name={kindGlyph(k)} size={px} />
                </span>
                <span className="display" style={{ width: COUNT.wide * px, fontSize: COUNT.of * px, lineHeight: 1, ...(his.some((t) => t.comes || t.goes) ? wouldCome() : {}) }}>{his.filter((t) => (t.has && !t.goes) || t.comes).length}/{his.length}</span>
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
export function Asks(props: { readonly debt: Pick<Asking, "ways" | "asks" | "sends" | "later" | "block" | "alike">; readonly then: AsksThen; readonly px: number; readonly style?: CSSProperties }) {
  const { asks, block = 0 } = props.debt, paid = props.then === PAID;
  const paying = props.debt.ways.filter((w) => w.pays);
  const ways = paying.length > 0 ? paying : props.debt.ways;
  const tip = useTip({ title: block > 0 ? "What clears this debt" : "What sends him home", line: `${asks} Each trick in your line counts for one of them.${block > 0 ? ` Once it is clear, whoever comes out of Velvet has ${block} less Block.${props.debt.alike.length > 0 ? " Each of the others wants as many again." : ""}` : ""}${props.debt.later === true ? " Not yet: he gets a turn first." : ""}` }, { focusable: false });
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
      {/* What it pays, as a card's signs say it: this, and then that. */}
      {block > 0 && (
        <span data-pays-block={block} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: COUNT.of * props.px, lineHeight: 1 }}>
          <span>:</span>
          <Glyph name="guard" size={props.px} />
          <span>{"\u2212"}{block}</span>
        </span>
      )}
    </span>
  );
}

/** What one on the stage asks, by his uid, or null for anybody who asks nothing. */
export const debtOn = (mech: Pick<FightMech, "debt"> | null, uid: number): Asking | null => (mech === null || askedForBy(mech.debt).has(uid) || !mech.debt.daemons.some((d) => d.uid === uid) ? null : (askingIn(mech.debt).find((a) => a.id === uid) ?? null));

/**
 * How wide what one asks stands with its signs `px` large, and how high. Regression (2026-12-25, the Collector with two
 * of them on a phone): what stood by a small sign was wider than it was reckoned, and the end of one price lay on the next.
 */
export function asksSize(debt: Pick<Asking, "ways" | "sends"> & Partial<Pick<Asking, "later">>, px: number): Size {
  const paying = debt.ways.filter((w) => w.pays), ways = (paying.length > 0 ? paying : debt.ways).map((w) => w.tricks);
  const wide = (all: (typeof ways)[number]): number => (many(all) ? KINDS.length * (px * (1 + COUNT.wide) + 2) + (KINDS.length - 1) * between(px) : all.length * px + (all.length - 1) * 2) + 8;
  return { w: ways.reduce((all, way) => all + wide(way) + 8, -8) + debt.sends.reduce((all, w) => all + wide(w.tricks) + 9, 0) + (debt.later === true ? px + 3 : 0), h: px + 4 };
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
/**
 * The debts of the last fight are one: each asks for the same there and the gods stand in a row before it, the one whose debt goes
 * next first; those this landing pays are a stamp each, with what comes off for it. Two lists alike looked as if one landing did for both, and five of them covered the place's rule on a phone.
 */
function together(owed: readonly Asking[]): readonly (Asking & { readonly gods: readonly Kind[]; readonly paid: readonly Asking[] })[] {
  const last = owed.filter((d) => (d.block ?? 0) > 0), goes = (d: Asking): boolean => d.ways.some((w) => w.pays), next = last.find((d) => !goes(d)) ?? last[0];
  const rest = last.filter((d) => d !== next), open = rest.filter((d) => !goes(d));
  return [
    ...(next === undefined ? [] : [{ ...next, gods: [next, ...open].map((d) => d.god), alike: open.map((d) => d.id), paid: rest.filter(goes) }]),
    ...owed.filter((d) => !last.includes(d)).map((d) => ({ ...d, gods: [d.god], paid: [] })),
  ];
}
/** Of so many gods in a row, how large each is of the signs beside them. */
const godOf = (n: number): number => (n > 3 ? 0.6 : 1);
/** How large the last fight's debts stand in a place `w` wide, at most `most`. */
export function owedPx(debts: FightMech["debt"]["owed"], w: number, most: number): number {
  const paid = debts.filter((d) => d.ways.some((x) => x.pays)).length, open = debts.length - paid;
  return Math.floor(Math.min(most, w / (KINDS.length * (1 + COUNT.wide) + 4.6 + open * godOf(open) + Math.min(paid, debts.length - 1) * 4)));
}
/** What each of those asks, by its god's mark. */
export function Owes(props: { readonly debt: FightMech["debt"]; readonly then: Numbers["debts"] | null; readonly px: number; readonly bare?: (uid: number) => boolean; readonly at: CSSProperties }) {
  const owed = together(owesBeside(props.debt, props.bare));
  if (owed.length === 0) return null;
  return (
    <span data-counter="" data-goes="" style={{ position: "absolute", display: "flex", alignItems: "center", gap: 14, lineHeight: 1.1, whiteSpace: "nowrap", color: "var(--paper)", textShadow: "0 1px 2px var(--ink)", zIndex: "var(--z-live)", ...props.at }}>
      {owed.map((d) => (
        <span key={d.id} data-debt-asks={d.id} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
          {d.paid.map((x) => (
            <span key={x.id} data-pays="" role="img" aria-label={`This landing clears it: ${x.block} less Block.`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 2, marginRight: 4, padding: "2px 4px", borderRadius: 4, background: "var(--hot)", color: "var(--on-hot)", textShadow: "none", fontSize: COUNT.of * props.px, lineHeight: 1 }}>
              <Glyph name={godGlyph(x.god)} size={props.px} />
              <Glyph name="guard" size={props.px} />
              <span>{"\u2212"}{x.block}</span>
            </span>
          ))}
          {d.gods.map((g, i) => <GodOf key={i} god={g} px={props.px * godOf(d.gods.length)} />)}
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
