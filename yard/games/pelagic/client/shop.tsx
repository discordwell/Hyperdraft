// The cleaners (the Shop; screens.json "Merchant", synthesis 6.2): a rock where shrimp clean visiting fish and trade.
// Followers and tricks and keepsakes for catch, each with its price, and one card of the deck cleaned out, its price
// said before it is pressed (the T7 stops unit, round 1, 2026-12-20). One line from a shrimp as it opens.
//
// The stock stands in rows that wrap, so the shop has room for its wider stock (LN2064c, LN538). The clean-out shows the
// deck only when it is pressed (`Local.removal`, LN2064b, LN539): the cards it can take out, each the button that
// does, and BACK (`data-control="back"`), which removes nothing and costs nothing, as Escape does (slice.tsx `cancel`).
// The frames runner holds every legal action's control on the page drawn at rest: a removal's is reached through the
// clean-out, and with the deck open everything else through BACK (gestures.tsx, the shell's `via`; LN2089).

import type { FenceView } from "../../../packages/core/src/index.ts";
import { onMap } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Send, Size, ViewProps } from "../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { TERM } from "../content/term-ids.ts";
import { Practise, PractiseButton, practiceEnds, practices } from "./practise.tsx";
import type { PgObs, Shape } from "./shape.tsx";
import { ART, CONTROL, THING, VALUE, pageObs } from "./shape.tsx";
import { Foot, Offered, StopPage, Title, keyWhere, facesFor, isWide, othersOf, stopLayout } from "./stops.tsx";

type Props = ViewProps<Shape>;

/** The cleaners' one line, the same at every Shop (bible/story.ts `strings`, "shop/line"), or null with none. */
const SHRIMP = story.strings?.find((s) => s.path === "shop/line")?.text ?? null;

/** Every word the cleaners' page says at rest and in its tooltips (the words unit's table may take them over). */
export const SHOP_WORDS = {
  title: game.words?.dayOffName?.fence ?? "The cleaners",
  line: SHRIMP,
  catch: (n: number) => `${n} catch`,
  sold: "Sold",
  buyCard: (name: string, n: number) => ({ title: `Buy ${name}: ${n} catch`, line: "It joins the gang's deck." }),
  buyKeepsake: (name: string, n: number, text: string) => ({ title: `Buy ${name}: ${n} catch`, line: text }),
  cleanOut: "CLEAN OUT",
  cleanOutTitle: "Clean out a card",
  cleanOutTip: (n: number, can: boolean, ends: boolean) => ({
    title: `Clean out a card: ${n} catch`,
    line: !can ? `You need ${n} catch to clean a card out.` : ends ? "Shows your deck: pick a card to take it out. Then nothing here is left that you can pay for, so your visit ends." : "Shows your deck: pick a card to take it out.",
  }),
  used: "One card a visit is cleaned out.",
  poor: (n: number) => `You need ${n} catch.`,
  pick: "Pick a card to clean out.",
  ends: "Ends your visit",
  oneThing: "Your catch buys one thing here. Then you go on.",
  kept: (names: readonly string[]) => `Never cleaned out: ${names.join(", ")}.`,
  removeCard: (name: string, n: number) => ({ title: `Clean out ${name}: ${n} catch`, line: "It leaves the gang's deck for good." }),
  leave: "LEAVE",
  leaveTip: { title: "Leave", line: "Go on down the slope." },
  back: "BACK",
  backTip: { title: "Back", line: "Back to the stock: nothing is cleaned out, and nothing is paid." },
} as const;

/** What the clean-out's two controls send: the list shown, and shut again with nothing removed and nothing paid. */
export const CLEAN_OUT = {
  open: { kind: "local", msg: { t: "removal", open: true } },
  back: { kind: "local", msg: { t: "removal", open: false } },
} as const satisfies Readonly<Record<string, Parameters<Send<Shape>>[0]>>;

/**
 * Whether taking a card out leaves nothing to do here, so the visit ends with it (core run/fence.ts `leaveIfOneWay`: on a
 * map, nothing left that can be paid for). The clean-out says so before it is pressed (ask beast T5-shop-remove-ends: the
 * visit ended with no word, the player meaning to buy after).
 */
export function removalEnds(f: FenceView, gold: number): boolean {
  if (f.removalUsed || !(onMap(game) || game.content.oneWay === "on")) return false;
  const left = gold - f.removalPrice;
  return !f.cards.some((c) => !c.sold && c.price <= left) && !f.relics.some((r) => !r.sold && r.price <= left);
}

/**
 * Whether buying this leaves nothing here she can pay for, so the visit ends with it (core run/fence.ts `leaveIfOneWay`):
 * said under its price, as the clean-out says it. Regression (the player of 2026-12-22): the shop shut with no word on the
 * last thing the catch would buy.
 */
export function buyEnds(o: PgObs, thing: FenceView["cards"][number] | FenceView["relics"][number]): boolean {
  if (o.screen.view !== "fence" || !(onMap(game) || game.content.oneWay === "on")) return false;
  const f = o.screen;
  const left = o.run.gold - thing.price;
  if (left < 0 || [...f.cards, ...f.relics].some((x) => x !== thing && !x.sold && x.price <= left)) return false;
  // A card bought is one more that can be practised.
  if (o.deck !== null && o.deck.practice <= left && ("card" in thing || practices(o).length > 0)) return false;
  return f.removalUsed || f.noRemoval === true || f.removalPrice > left;
}

/** The word under what ends the visit; where each thing she can pay for ends it, one line under the title says so instead. */
const Ends = () => <span data-buy-ends="true" style={{ fontSize: "var(--fs-sm)" }}>{SHOP_WORDS.ends}</span>;

/**
 * What a thing costs: the catch's mark and the number. Where it can be bought now, the claim the engine's step is held
 * to (page.ts `Says`: it costs that much of the run's catch); a thing sold says so.
 */
export function Price(props: { readonly n: number; readonly on: readonly ActionKey[]; readonly sold?: boolean }) {
  const claim = props.on.length === 0 ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: props.n, on: props.on.map((k) => k as string) });
  if (props.sold === true) return <span style={{ fontSize: "var(--fs-sm)", opacity: 0.7 }}>{SHOP_WORDS.sold}</span>;
  return (
    <span {...claim} role="img" aria-label={SHOP_WORDS.catch(props.n)} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, opacity: props.on.length === 0 ? 0.6 : 1 }}>
      <Glyph name="catch" size={18} />
      <span>{props.n}</span>
    </span>
  );
}

/** The cleaners' stock and the clean-out; or, with the clean-out pressed, the deck it takes a card from. */
export function Shop(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  if (o === null || o.screen.view !== "fence") return null;
  const f = o.screen;
  const removes = m.legal.flatMap((l) => (l.action.t === "pack" && l.action.action.t === "removeCard" ? [{ key: l.key, uid: l.action.action.card as number }] : []));
  if (m.local.removal && practices(o).length > 0) return <Practise {...props} />;
  const open = m.local.removal && removes.length > 0;
  const page: Page = { ...props, f, removes, ends: removes.length > 0 && removalEnds(f, o.run.gold) };
  return open ? <CleanOut {...page} /> : <Stock {...page} />;
}

/** A removal listed now: its key, and the uid of the card it takes out. */
type Removal = { readonly key: ActionKey; readonly uid: number };
type Page = Props & { readonly f: FenceView; readonly removes: readonly Removal[]; readonly ends: boolean };

/** What stands under the cleaners' cards on a desk: the shrimp's line, a row of keepsakes and the clean-out. */
const REST = 240;

/** The stock: the cards and keepsakes for sale, each with its price, the clean-out, and LEAVE. */
function Stock(props: Page) {
  const m = props.model;
  const o = pageObs(m)!;
  const f = props.f;
  const buys = f.cards.map((c) => (c.sold ? null : keyWhere(m.legal, (a) => a.t === "buyCard" && a.card === c.card.card)));
  const keeps = f.relics.map((r) => (r.sold ? null : keyWhere(m.legal, (a) => a.t === "buyRelic" && a.relic === r.relic)));
  const leave = keyWhere(m.legal, (a) => a.t === "leaveFence");
  // The removals are drawn only once the clean-out is pressed (LN2089): they are not this page's, nor the foot's.
  const drawn = new Set<string>([...buys, ...keeps, leave, ...props.removes.map((r) => r.key), ...practices(o).map((c) => c.key)].flatMap((k) => (k === null ? [] : [k])));
  const others = othersOf(m, drawn);
  const last = [...f.cards.filter((_, i) => buys[i] != null).map((c) => buyEnds(o, c)), ...f.relics.filter((_, i) => keeps[i] != null).map((r) => buyEnds(o, r)), ...(props.removes.length > 0 ? [props.ends] : []), ...(practices(o).length > 0 ? [practiceEnds(o)] : [])];
  const oneThing = last.length > 1 && last.every((x) => x);
  const l = stopLayout(props.box, o, leave !== null || others.length > 0);
  const phone = props.box.form === "phone";
  // Every card offered whole, as large as leaves the keepsakes and the clean-out in sight under them (`REST`; the slice's
  // fixer, 2026-12-20: at 96 by 134 names and words were cut on a phone and on the clean-out); the body scrolls where a
  // row runs past it.
  const size: Size = facesFor(props.box, l, f.cards.length, { under: REST, each: 28 });
  const foot = leave === null && others.length === 0 ? null : (
    <Foot box={props.box} others={others}>
      {leave !== null && <Leave k={leave} box={props.box} />}
    </Foot>
  );
  return (
    <StopPage m={m} box={props.box} send={props.send} region="fence" foot={foot} behind={{ art: ART.stop(`shop-${o.run.act}`), lit: true }} head={<ShopTitle oneThing={oneThing} box={props.box} />}>
      <Offered zone="shop" size={size} gap={l.gap} cards={f.cards.map((c, i) => ({ face: c.card, uid: 2000 + i, key: buys[i] ?? null, tip: SHOP_WORDS.buyCard(c.card.name, c.price), under: <><Price n={c.price} on={buys[i] === null || buys[i] === undefined ? [] : [buys[i]!]} sold={c.sold} />{!oneThing && buys[i] != null && buyEnds(o, c) && <Ends />}</> }))} />
      {f.relics.length > 0 && (
        <div className="row" data-region="keepsakes" style={{ gap: l.gap, justifyContent: "center", flexWrap: "wrap", width: "100%" }}>
          {f.relics.map((r, i) => (
            <KeepsakeForSale key={r.relic} relic={r.relic} name={r.name} text={r.text} price={r.price} sold={r.sold} k={keeps[i] ?? null} ends={!oneThing && keeps[i] != null && buyEnds(o, r)} box={props.box} />
          ))}
        </div>
      )}
      {f.noRemoval === true ? <PractiseButton {...props} quiet={oneThing} /> : <CleanOutButton f={f} removes={props.removes.map((r) => r.key)} ends={!oneThing && props.ends} send={props.send} box={props.box} />}
    </StopPage>
  );
}

/** The cleaners' title and the shrimp's one line; and, where any one thing she can pay for ends the visit, that it does. */
function ShopTitle(props: { readonly oneThing: boolean; readonly box: DesignBox }) {
  return (
    <Title glyph="stop-shop" word={SHOP_WORDS.title} thing={THING.term(TERM.cleaners)} box={props.box}>
      {SHOP_WORDS.line !== null && (
        <q data-line="shop" style={{ fontStyle: "italic", fontSize: "var(--fs-sm)" }}>
          {SHOP_WORDS.line}
        </q>
      )}
      {props.oneThing && <span data-buy-ends="true">{SHOP_WORDS.oneThing}</span>}
    </Title>
  );
}

/** LEAVE: on down the slope, nothing more bought. */
function Leave(props: { readonly k: ActionKey; readonly box: DesignBox }) {
  const tip = useTip(SHOP_WORDS.leaveTip);
  const tap = props.box.form === "phone" ? PHONE.tap : 40;
  return (
    <ActionButton actionKey={props.k} tip={tip} moveOn="leave" style={{ minHeight: tap, minWidth: 2 * tap }}>
      {SHOP_WORDS.leave}
    </ActionButton>
  );
}

/** A keepsake's tile's width: three in a row in the desk's narrowest body, two or three in a phone's. */
const TILE = { desk: 280, phone: 232, wide: 380 } as const;

/**
 * A keepsake for sale: its picture, its name and price, and what it does in its own words, seen without a pointer
 * (LN2009); the whole of it the button that buys it.
 */
function KeepsakeForSale(props: { readonly relic: string; readonly name: string; readonly text: string; readonly price: number; readonly sold: boolean; readonly k: ActionKey | null; readonly ends: boolean; readonly box: DesignBox }) {
  // Its page on the button that carries its words (LN2094): on the tile round it no explanation found it (T7 r2's lookers).
  const tip = useTip(SHOP_WORDS.buyKeepsake(props.name, props.price, props.text), { page: THING.relic(props.relic) });
  const phone = props.box.form === "phone";
  const wide = isWide(props.box);
  const pic = phone ? 40 : wide ? 72 : 48;
  return (
    // Its own ground, so that one she cannot pay for, half seen through, has nothing of the picture under its words.
    <span style={{ display: "flex", flex: `0 1 ${phone ? TILE.phone : wide ? TILE.wide : TILE.desk}px`, minWidth: 0, borderRadius: 8, background: "#1b1420" }}>
      <ActionButton actionKey={props.k} tip={tip} attrs={{ "data-keepsake": props.relic }} style={{ flex: "1 1 auto", display: "flex", flexDirection: "column", alignItems: "stretch", gap: 4, padding: phone ? "6px 10px" : "8px 12px", minHeight: PHONE.tap, textTransform: "none", textAlign: "left", whiteSpace: "normal" }}>
        <span className="row" style={{ gap: 8, alignItems: "center", flexWrap: "nowrap" }}>
          <span aria-hidden="true" style={{ width: pic, height: pic, flex: "none" }}>
            <Art artKey={ART.relic(props.relic)} w={pic} h={pic} fit="contain" />
          </span>
          <span className="col" style={{ gap: 2, alignItems: "flex-start", minWidth: 0 }}>
            <span className="display" style={{ fontSize: wide ? "var(--fs-lg)" : "var(--fs-md)", lineHeight: 1.1 }}>
              {props.name}
            </span>
            {/* A space between the parts, drawn as nothing in a flex box, so the tile's words read apart ("Pumice300When you"). */}{" "}
            <Price n={props.price} on={props.k === null ? [] : [props.k]} sold={props.sold} />
            {props.ends && <Ends />}
          </span>
        </span>{" "}
        <span data-words="rules" style={{ fontSize: wide ? "var(--fs-md)" : "var(--fs-sm)", lineHeight: 1.3 }}>
          {/* On a phone a tap on the tile opens the tile's words, never a keyword's inside it (a tap on Pumice opened "Vent"). */}
          <RulesText text={props.text} size={phone ? PHONE.rules : wide ? 16 : 13} tips={!phone} />
        </span>
      </ActionButton>
    </span>
  );
}

/**
 * The clean-out, closed: its word, its price (the claim the step of each removal is held to), and whether a removal
 * ends the visit. Pressed, it shows the deck (`Local.removal`). Shut where nothing can be cleaned out now, saying why.
 */
function CleanOutButton(props: { readonly f: FenceView; readonly removes: readonly ActionKey[]; readonly ends: boolean; readonly send: Props["send"]; readonly box: DesignBox }) {
  const f = props.f;
  const can = props.removes.length > 0;
  const ends = can && props.ends;
  const tip = useTip(SHOP_WORDS.cleanOutTip(f.removalPrice, can, ends), { page: THING.term(TERM.cleaners) });
  const tap = props.box.form === "phone" ? PHONE.tap : 40;
  if (f.removalUsed || f.noRemoval === true) return null;
  return (
    <div data-region="removal" className="col" style={{ alignItems: "center", gap: 2 }}>
      <UiButton control={CONTROL.removal} tip={tip} label={SHOP_WORDS.cleanOutTitle} disabled={!can} onClick={() => props.send(CLEAN_OUT.open)} style={{ minHeight: tap, display: "inline-flex", alignItems: "center", gap: 10 }}>
        <span>{SHOP_WORDS.cleanOut}</span>
        <Price n={f.removalPrice} on={props.removes} />
      </UiButton>
      {!can && <span style={{ fontSize: "var(--fs-sm)" }}>{SHOP_WORDS.poor(f.removalPrice)}</span>}
      {ends && <span data-removal-ends="true">{SHOP_WORDS.ends}</span>}
    </div>
  );
}

/**
 * The clean-out, open: the cards of the deck it can take out, each the button that does, under its price; and BACK,
 * which shuts the list with nothing removed and nothing paid (LN2064b).
 */
function CleanOut(props: Page) {
  const m = props.model;
  const o = pageObs(m)!;
  const f = props.f;
  const l = stopLayout(props.box, o, true);
  const byUid = new Map(props.removes.map((r) => [r.uid, r.key] as const));
  const cards = o.run.deck.flatMap((c) => {
    const key = byUid.get(c.uid);
    return key === undefined ? [] : [{ face: c, uid: c.uid, key, tip: SHOP_WORDS.removeCard(c.name, f.removalPrice) }];
  });
  const backTip = useTip(SHOP_WORDS.backTip);
  const foot = (
    <UiButton control={CONTROL.back} tip={backTip} label={SHOP_WORDS.backTip.title} onClick={() => props.send(CLEAN_OUT.back)} style={{ minHeight: l.tap, minWidth: 2 * l.tap }}>
      {SHOP_WORDS.back}
    </UiButton>
  );
  return (
    <StopPage m={m} box={props.box} send={props.send} region="clean-out" foot={foot} behind={{ art: ART.stop(`shop-${o.run.act}`) }} head={<CleanOutTitle n={f.removalPrice} on={props.removes.map((r) => r.key)} ends={props.ends} kept={f.kept ?? []} box={props.box} />}>
      <Offered zone="remove" size={facesFor(props.box, l, cards.length, { under: 48 })} gap={l.gap} cards={cards} />
    </StopPage>
  );
}

/** The open clean-out's title: what to do, its price, whether it ends the visit, and the cards it never takes. */
function CleanOutTitle(props: { readonly n: number; readonly on: readonly ActionKey[]; readonly ends: boolean; readonly kept: readonly string[]; readonly box: DesignBox }) {
  return (
    <Title word={SHOP_WORDS.cleanOutTitle} thing={THING.term(TERM.cleaners)} box={props.box}>
      <span className="row" style={{ gap: 10, alignItems: "center", justifyContent: "center" }}>
        <span>{SHOP_WORDS.pick}</span>
        <Price n={props.n} on={props.on} />
      </span>
      {props.ends && <span data-removal-ends="true">{SHOP_WORDS.ends}</span>}
      {props.kept.length > 0 && <span style={{ fontSize: "var(--fs-sm)" }}>{SHOP_WORDS.kept(props.kept)}</span>}
    </Title>
  );
}
