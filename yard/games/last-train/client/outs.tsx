// A card out of her deck: what the Cash Cow takes off her hands for a price, what she buys back, and what a stop on the
// line takes out. Which cards can go, what each costs or pays, and the deck laid out for it (bench.tsx).

import type { ActionKey, ViewProps } from "../../../packages/shell/src/game.ts";
import { SHE_BUYS } from "../mechanics/road/shop.ts";
import type { Laid } from "./bench.tsx";
import { Bench, PaysTag, berthOfCard, deckFace, kindsOf } from "./bench.tsx";
import { TrainBar } from "./chart.tsx";
import { PriceTag } from "./kit.tsx";
import type { Laying } from "./near.ts";
import type { LtObs, Model, Shape } from "./shape.tsx";
import { ZONE, pageObs } from "./shape.tsx";
import type { Given } from "./stop.tsx";
import { HIS_BILL, givenLaid } from "./stop.tsx";
import { useWayOn } from "./way.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";

type Props = ViewProps<Shape>;

/** Over Daisy's deck, of the card picked, and on the button that takes it. */
export const REMOVE_WORDS = { ask: "Remove a card", gone: "Gone for good.", take: "Remove it" } as const;
/** Said over the cards to sell. Regression (a player's run, 2026-12-23): two of fifteen stood there, and no word of the rest. */
export const SELL_UNDER = "She buys none you started with.";

/** Each card's removal, by its uid. */
const outs = (m: Model): ReadonlyMap<number, ActionKey> => new Map(m.legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "removeCard" ? [[l.action.action.card as unknown as number, l.key] as const] : [])));

/** What she takes a card for now, and each card's key; null once she has taken one, or while the scrip does not reach. */
export function removalOf(m: Model): { readonly price: number; readonly keys: readonly ActionKey[]; readonly keyOf: (uid: number) => ActionKey | null } | null {
  const screen = pageObs(m)?.inner.screen;
  const keys = outs(m);
  if (screen?.view !== "fence" || screen.removalUsed || keys.size === 0) return null;
  return { price: screen.removalPrice, keys: [...keys.values()], keyOf: (uid) => keys.get(uid) ?? null };
}

/** What she buys back here (mechanics/road/shop.ts): each card she would take with what she pays; empty once she has bought one. */
export function sellsOf(m: Model): readonly Given[] {
  const screen = pageObs(m)?.inner.screen;
  const hub = screen?.view === "fence" ? (screen.hub ?? []) : [];
  return m.legal.flatMap((l) => {
    const h = hub.find((x) => x.key === (l.key as string));
    const a = l.action.t === "inner" ? l.action.action : null;
    return h === undefined || a?.t !== "mech" ? [] : [{ key: l.key, it: a.payload.slice(a.payload.lastIndexOf("/") + 1), way: { name: h.name, asks: "", gives: (h.gives ?? "").replace(SHE_BUYS, "") } }];
  });
}

/** What her deck is open for at the shop, on her own car. */
export function openAt(m: Model): "out" | "sale" | null {
  if (m.removing === true) return removalOf(m) === null ? null : "out";
  return m.removing === "sell" && sellsOf(m).length > 0 ? "sale" : null;
}

/** The kinds of her whole deck, laid out for one to go. */
const wholeDeck = (o: LtObs): readonly (readonly number[])[] => kindsOf(o, o.inner.run.deck.map((c) => c.uid as unknown as number));

/** Her deck as it lies over the shop, or over the page of a stop that takes cards out of it; null: it is shut. */
export function outOver(m: Model): Laying | null {
  const o = pageObs(m);
  if (o === null) return null;
  if (o.inner.screen.view === "study") return takesOut(m) ? { n: wholeDeck(o).length, by: { lever: true }, head: { title: takesHead(o.inner.screen.left), price: false } } : null;
  const open = openAt(m);
  if (open === null) return null;
  return open === "out" ? { n: wholeDeck(o).length, by: {}, head: { title: REMOVE_WORDS.ask, price: true } } : { n: givenLaid(o, sellsOf(m)).length, by: { feet: true }, head: { title: "Sell a card", price: false, under: SELL_UNDER } };
}

/** Over the cards of a stop that takes some out. */
const takesHead = (left: number): string => (left > 1 ? `Remove up to ${left} cards` : REMOVE_WORDS.ask);

/** Her whole deck laid out for a card to be taken: those that can go first, then those that stay in, with why. `price`: what taking one costs, on its button. */
export function outLaid(o: LtObs, keyOf: (uid: number) => ActionKey | null, price: number | null): readonly Laid[] {
  const all = wholeDeck(o).map((copies): Laid => {
    const uid = copies.at(-1)!;
    const key = keyOf(uid);
    const billed = o.billed?.includes(uid) === true;
    const junk = o.inner.run.deck.find((c) => (c.uid as unknown as number) === uid)!.type === "junk";
    return {
      uid,
      n: copies.length,
      face: deckFace(o, uid)!,
      key,
      why: junk ? "It never leaves your deck." : "It's your last attack.",
      take: { word: REMOVE_WORDS.take, gone: billed ? `${REMOVE_WORDS.gone} ${HIS_BILL}` : REMOVE_WORDS.gone, price: price === null || key === null ? null : <Costs n={price} on={key} /> },
      berth: berthOfCard(o, uid),
      billed,
    };
  });
  return [...all.filter((t) => t.key !== null), ...all.filter((t) => t.key === null)];
}

/** The price on the button that pays it. */
const Costs = (props: { readonly n: number; readonly on: ActionKey }) => (
  <span {...saysAttrs({ what: "costs", of: "gold", n: props.n, on: [props.on] })} style={{ display: "inline-flex", alignItems: "center", gap: ".25em" }}>
    <Glyph name="gold" size={20} />
    {props.n}
  </span>
);

/** What it costs, beside the page's title. */
function RemovalPrice(props: { readonly n: number }) {
  const tip = useTip({ title: `Remove a card: ${props.n}`, line: "Pick a card: she takes it off your hands for good, for that much money." }, { focusable: false, page: "t:money" });
  return <PriceTag n={props.n} can {...tip} />;
}

/** The shop's car cleared for her own deck: one card of it goes, for a price. */
export const RemovalBench = (props: Props & { readonly removal: NonNullable<ReturnType<typeof removalOf>>; readonly onBack: () => void }) => {
  const o = pageObs(props.model)!;
  const { price, keyOf } = props.removal;
  return <Bench model={props.model} box={props.box} what="shop" car={false} zone={ZONE.remove} title={REMOVE_WORDS.ask} price={<RemovalPrice n={price} />} things={outLaid(o, keyOf, price)} back={{ word: "BACK", tip: { title: "Back", line: "Nothing is taken out and nothing is paid." }, on: props.onBack }} />;
};

/** The same car, for what she buys back: each card with what she pays for it. */
export const SaleBench = (props: Props & { readonly sells: readonly Given[]; readonly onBack: () => void }) => {
  const o = pageObs(props.model)!;
  return <Bench model={props.model} box={props.box} what="shop" car={false} zone={ZONE.remove} title="Sell a card" under={SELL_UNDER} things={givenLaid(o, props.sells)} back={{ word: "BACK", tip: { title: "Back", line: "Nothing is sold." }, on: props.onBack }} />;
};

/** Whether the stop just answered takes cards out of her deck (core `StudyView.does`): the shed's screen, but none of its work. */
export const takesOut = (m: Model): boolean => {
  const screen = pageObs(m)?.inner.screen;
  return screen?.view === "study" && screen.does === "remove";
};

/**
 * The page of a stop that takes cards out of her deck: laid out as the shop lays it, beside her train, and a way on for one
 * who keeps the rest. A press beside the cards does nothing here, for what it cost is paid.
 * Regression (a run played on the page, 2026-12-22): "Strike a line out" took 5 health and led to the engine shed, every card of it dim and none to take out.
 */
export function TakenOut(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const { lever, leaves } = useWayOn(m, props.box);
  if (o === null || o.inner.screen.view !== "study") return null;
  const { left } = o.inner.screen;
  const keys = outs(m);
  return (
    <>
      <Bench model={m} box={props.box} what="shop" zone={ZONE.remove} title={takesHead(left)} things={outLaid(o, (uid) => keys.get(uid) ?? null, null)} lever leaves={leaves} back={null} />
      {lever}
      <TrainBar model={m} send={props.send} />
    </>
  );
}
