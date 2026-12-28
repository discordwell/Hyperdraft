// The cleaners (the Shop; screens.json "Merchant", synthesis 6.2): a rock where shrimp clean visiting fish and trade.
// Followers and tricks and keepsakes for catch, each with its price, and one card of the deck cleaned out, its price
// said before it is pressed (the T7 stops unit, round 1, 2026-12-20). One line from a shrimp as it opens.
//
// The stock stands in rows that wrap, so the shop has room for its wider stock (LN2064c, LN538). The clean-out shows the
// deck only when it is pressed (`Local.removal`, LN2064b, LN539): the cards it can take out, each the button that
// does, and BACK (`data-control="back"`), which removes nothing and costs nothing, as Escape does (slice.tsx `cancel`).
// The frames runner holds every legal action's control on the page drawn at rest: a removal's is reached through the
// clean-out, and with the deck open everything else through BACK (gestures.tsx, the shell's `via`; LN2089).

import type { CSSProperties } from "react";
import { useEffect } from "react";
import type { FenceView } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Send, Size, ViewProps } from "../../../packages/shell/src/game.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../packages/shell/src/app/store.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { REFUSES, shortOf, whyNot } from "../../../packages/shell/src/ui/refused.ts";
import { PHONE_STRIP } from "../../../packages/shell/src/ui/ScrollMore.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { withMore } from "../content/more.ts";
import { TERM } from "../content/term-ids.ts";
import { answers } from "./carried.ts";
import { HOVER } from "./hover.ts";
import { Practise, PractiseButton, practices } from "./practise.tsx";
import { Shell, toldIn } from "./shell.tsx";
import { STONE, STONE_LIT } from "./stone.ts";
import type { PgObs, Shape } from "./shape.tsx";
import { ART, CONTROL, THING, VALUE, pageObs } from "./shape.tsx";
import { Arrow } from "./undo.tsx";
import { putBack } from "./shelf.ts";
import type { StopLayout } from "./stops.tsx";
import { Foot, Hung, Offered, StopPage, Title, keyWhere, facesFor, isWide, othersOf, stopLayout, useReturned } from "./stops.tsx";

type Props = ViewProps<Shape>;

/** Every word the cleaners' page says at rest and in its tooltips (the words unit's table may take them over). */
const SHOP_WORDS = {
  title: game.words?.dayOffName?.fence ?? "The cleaners",
  catch: (n: number) => `${n} catch`,
  buyKeepsake: (name: string, n: number, text: string) => ({ title: `Buy ${name}: ${n} catch`, line: text }),
  cleanOut: "CLEAN OUT",
  cleanOutTitle: "Clean out a card",
  cleanOutTip: (n: number, can: boolean) => ({
    title: `Clean out a card: ${n} catch`,
    line: can ? "Shows your deck: pick a card to take it out." : `You need ${n} catch to clean a card out.`,
  }),
  used: "One card a visit is cleaned out.",
  poor: (n: number) => `You need ${n} catch.`,
  pick: "Pick a card to clean out.",
  kept: (names: readonly string[]) => `Never cleaned out: ${names.join(", ")}.`,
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
 * What a thing costs: the catch's mark and the number. Where it can be bought now, the claim the engine's step is held
 * to (page.ts `Says`: it costs that much of the run's catch).
 */
export function Price(props: { readonly n: number; readonly on: readonly ActionKey[] }) {
  const claim = props.on.length === 0 ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: props.n, on: props.on.map((k) => k as string) });
  return (
    <span {...claim} role="img" data-price="" data-tip-clear="" aria-label={SHOP_WORDS.catch(props.n)} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
      <Glyph name="catch" size={18} />
      <span>{props.n}</span>
    </span>
  );
}

/** Where the price of a thing stood that she has bought: a press puts it back and has so much come back (2026-12-23, the lead: UNDO's arrow, the catch's mark and the number, in the green of what one may press, and no sentence). */
function ComesBack(props: { readonly n: number }) {
  return (
    <span aria-hidden="true" data-comes-back={props.n} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
      <Arrow size={20} />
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
  const page: Page = { ...props, f, removes };
  return open ? <CleanOut {...page} /> : <Stock {...page} />;
}

/** A removal listed now: its key, and the uid of the card it takes out. */
type Removal = { readonly key: ActionKey; readonly uid: number };
type Page = Props & { readonly f: FenceView; readonly removes: readonly Removal[] };

/** What stands under the cleaners' cards on a desk: the shrimp's line, a row of keepsakes and the clean-out. */
const REST = 240;
/** What stands under each card, its price, and a little water under that: the sand of the swap question lay over its lower edge (a player, 2026-12-27). */
const PRICED = 34;
/**
 * A card for sale on a phone, where the title stands in the foot: a row stands whole with its prices over the strip that
 * says there is more below, wherever its words still have the room, and narrow, so the eyes and the mouth are seen round it.
 */
const shelfOf = (l: StopLayout): Size => ({ w: 132, h: Math.min(l.card.h, Math.max(176, l.list.h - PHONE_STRIP - l.pad - PRICED)) });

/** What she has not the catch for is as plain to read as the rest, and its price is red. */
const SHORT = `
[data-short] [data-price] { color: color-mix(in srgb, var(--game-hurt), white 34%); }
[data-tile][data-short] [data-price] { color: color-mix(in srgb, var(--game-hurt), var(--ink) 45%); }
[data-short] button:disabled { opacity: 1; }
[data-tile][data-short] [data-told] > img { filter: brightness(.86) saturate(.6); }
[data-region="removal"] button { ${STONE} padding: 4px 26px 8px; }
[data-region="removal"] button:enabled${HOVER} { ${STONE_LIT} }
[data-region="removal"] button:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }
[data-part="eye"] { transition: transform 190ms cubic-bezier(.2,.8,.3,1); }
[data-part^="reach-"] { opacity: 0; }
`;
/** The great fish's No, in ms from the press: his teeth `meet`, and he has opened again after `ms`. Hers is over after `hers`. */
export const NO = { meets: 100, ms: 250, hers: 300 } as const;

/** He shuts his mouth a finger's breadth and opens it again; what works in it is carried in by the water and out; and the arm she put out for the thing comes back empty. */
function saysNo(): void {
  const part = (name: string): NodeListOf<Element> => document.querySelectorAll(`[data-part="${name}"]`);
  const at = NO.meets / NO.ms;
  const o = { duration: NO.ms, easing: "ease-in" } as const;
  part("mouth").forEach((el) => el.animate([{ scale: "1 1" }, { scale: "1 .944", offset: at, easing: "linear" }, { scale: "1 .948", offset: at + 0.16, easing: "ease-in-out" }, { scale: "1 1" }], o));
  document.querySelectorAll('[data-own="wrasse"], [data-own="shrimp"]').forEach((el) => {
    const r = el.getBoundingClientRect();
    const inward = r.x + r.width / 2 < window.innerWidth / 2 ? 1 : -1;
    el.animate([{ translate: "0 0" }, { translate: `${inward * 16}px -6px`, offset: at }, { translate: "0 0" }], { ...o, duration: NO.hers });
  });
  // Drawn half way and all the way out: there as his teeth meet, and back the way it went.
  const seen = (from: number, to: number): Keyframe[] => [0, from, to, 1].map((offset, i) => ({ offset, opacity: i === 1 ? 1 : 0, easing: "steps(1,end)" }));
  const half = [seen(0.1, 0.24), seen(0.52, 0.76)];
  part("reach-1").forEach((el) => half.forEach((k) => el.animate(k, { duration: NO.hers, composite: "add" })));
  part("reach-2").forEach((el) => el.animate(seen(0.24, 0.52), { duration: NO.hers }));
  if (part("reach-1").length > 0) part("hers").forEach((el) => el.animate([0, 0.1, 0.76, 1].map((offset, i) => ({ offset, opacity: i === 1 ? 0 : 1, easing: "steps(1,end)" })), { duration: NO.hers }));
}

/** Pressed, the great fish says why it stays: his mouth is shut on it (`NO`). Its price and her catch, which it is more than, light up red and stay where they are. */
function useShort(still: boolean): void {
  useEffect(() => {
    const refuses = (e: Event): void => {
      const thing = e.target instanceof Element ? e.target.closest("[data-short]") : null;
      if (thing === null) return;
      const catches = document.querySelector('[data-region="run-bar"] [data-value-of="gold"]')?.parentElement;
      for (const el of [thing.querySelector("[data-price]"), catches]) el?.animate?.({ color: ["var(--game-hurt)", "var(--game-hurt)", getComputedStyle(el).color] }, { duration: 240, easing: "ease-out" });
      // Till his picture stands there is no mouth to shut, and the page answers as everywhere.
      if (still || document.querySelector('[data-part="mouth"]') === null) return;
      answers(e);
      saysNo();
    };
    // Before the page's own answer (carried.ts), which leaves alone what has one.
    document.addEventListener(REFUSES, refuses, { capture: true });
    return () => document.removeEventListener(REFUSES, refuses, { capture: true });
  }, [still]);
}

/** Where the great fish's eye goes while nobody points, in turn, and for how long: ahead, to who is at its teeth, to her. In px of its picture, inward from the middle of the eye. */
const LOOKS = [[12, 14, 2900], [-2, 20, 1700], [20, 26, 2300]] as const;
/** The pointer has been still this long: its eye goes about its own business again. */
const LEFT_ALONE = 4500;

/** The great fish's eyes follow the pointer. Its picture has them only alive (skin/stops/shop.ts). */
function useEyes(still: boolean): void {
  useEffect(() => {
    if (still) return undefined;
    let timer = 0;
    const eyes = (): readonly HTMLElement[] => [...document.querySelectorAll<HTMLElement>('[data-part="eye"]')];
    /** The first is its left one as drawn, and `inward` of it is to the right. The iris is drawn at the first of `LOOKS`. */
    const turn = (eye: HTMLElement, i: number, inward: number, y: number): void => void (eye.style.transform = `translate(${(i === 0 ? 1 : -1) * (inward - LOOKS[0][0])}px, ${y - LOOKS[0][1]}px)`);
    const idles = (n: number): void => {
      const [inward, y, ms] = LOOKS[n % LOOKS.length]!;
      eyes().forEach((eye, i) => turn(eye, i, inward, y));
      timer = window.setTimeout(() => idles(n + 1), ms);
    };
    const looks = (e: PointerEvent): void => {
      eyes().forEach((eye, i) => {
        const r = eye.previousElementSibling!.getBoundingClientRect();
        const [x, y] = [e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2];
        // As far round as its white goes once the pointer is two of its eyes away; its lid hides what is above.
        const far = Math.max(Math.hypot(x, y), 2 * r.width);
        turn(eye, i, (i === 0 ? 1 : -1) * 27 * (x / far), 8 + 21 * (y / far));
      });
      window.clearTimeout(timer);
      timer = window.setTimeout(() => idles(0), LEFT_ALONE);
    };
    idles(0);
    for (const on of ["pointermove", "pointerdown"] as const) window.addEventListener(on, looks, { capture: true, passive: true });
    return () => {
      window.clearTimeout(timer);
      for (const on of ["pointermove", "pointerdown"] as const) window.removeEventListener(on, looks, { capture: true });
    };
  }, [still]);
}

/** What a card brings with it stands on its upper edge ("+2" and its pearl): the title keeps clear of it. */
const OVER_CARDS = 22;

/** The stock: the cards and keepsakes for sale, each with its price, the clean-out, and LEAVE. */
function Stock(props: Page) {
  const m = props.model;
  const o = pageObs(m)!;
  const f = props.f;
  const still = levelOf(m.shell.settings.motion) === "off";
  useShort(still);
  useEyes(still);
  const buys = f.cards.map((c) => (c.sold ? null : keyWhere(m.legal, (a) => a.t === "buyCard" && a.card === c.card.card)));
  const keeps = f.relics.map((r) => (r.sold ? null : keyWhere(m.legal, (a) => a.t === "buyRelic" && a.relic === r.relic)));
  const leave = keyWhere(m.legal, (a) => a.t === "leaveFence");
  const store = useStore() as unknown as Store<Shape>;
  /** What puts a thing bought back where it hung, while the step that bought it can be taken back. */
  const back = (key: string): (() => void) | null => (o.undoable.includes(key as ActionKey) ? () => putBack(store, key as ActionKey) : null);
  // The removals are drawn only once the clean-out is pressed (LN2089): they are not this page's, nor the foot's.
  const drawn = new Set<string>([...buys, ...keeps, leave, ...props.removes.map((r) => r.key), ...practices(o).map((c) => c.key)].flatMap((k) => (k === null ? [] : [k])));
  const others = othersOf(m, drawn);
  const l = stopLayout(props.box, leave !== null || others.length > 0);
  // Every card offered whole, as large as leaves the keepsakes and the clean-out in sight under them (`REST`; the slice's
  // fixer, 2026-12-20: at 96 by 134 names and words were cut on a phone and on the clean-out); the body scrolls where a
  // row runs past it.
  const phone = props.box.form === "phone";
  const size: Size = phone ? shelfOf(l) : facesFor(props.box, l, f.cards.length, { under: REST, each: PRICED });
  const title = <Title glyph="stop-shop" word={SHOP_WORDS.title} thing={THING.term(TERM.cleaners)} box={props.box} />;
  const footed = leave !== null || others.length > 0;
  const foot = !footed ? null : (
    <Foot box={props.box} others={others}>
      {/* No ground of its own: beside LEAVE it was taken for a second button, some service of theirs (a player, 2026-12-27). */}
      {phone && <span style={{ padding: "0 14px", color: "var(--paper)", filter: "drop-shadow(0 0 1px var(--ink)) drop-shadow(0 0 2px var(--ink)) drop-shadow(0 0 4px var(--ink))" }}>{title}</span>}
      {leave !== null && <Leave k={leave} box={props.box} last={[...drawn].every((k) => k === leave)} />}
    </Foot>
  );
  return (
    <StopPage m={m} box={props.box} send={props.send} region="fence" foot={foot} behind={{ art: ART.stop(`shop-${o.run.act}`), lit: true }} head={phone && footed ? null : phone ? title : <div style={{ marginBottom: OVER_CARDS }}>{title}</div>}>
      <style>{SHORT + toldIn("[data-tile] > button")}</style>
      <Offered zone="shop" size={size} gap={l.gap} cards={f.cards.map((c, i) => ({ face: c.card, uid: 2000 + i, key: buys[i] ?? null, gone: c.sold, back: back(`buyCard:${c.card.card}`), short: (buys[i] ?? null) === null, lacks: c.sold ? null : shortOf(c.price, o.run.gold), under: c.sold ? <ComesBack n={c.price} /> : <Price n={c.price} on={buys[i] === null || buys[i] === undefined ? [] : [buys[i]!]} /> }))} />
      {f.relics.length > 0 && (
        <div className="row" data-region="keepsakes" style={{ gap: l.gap, justifyContent: "center", flexWrap: "wrap", width: "100%" }}>
          {f.relics.map((r, i) => (
            <KeepsakeForSale key={r.relic} relic={r.relic} name={r.name} text={r.text} price={r.price} sold={r.sold} back={back(`buyRelic:${r.relic}`)} k={keeps[i] ?? null} short={shortOf(r.price, o.run.gold)} box={props.box} />
          ))}
        </div>
      )}
      {f.noRemoval === true ? <PractiseButton {...props} /> : <CleanOutButton f={f} purse={o.run.gold} removes={props.removes.map((r) => r.key)} send={props.send} box={props.box} />}
    </StopPage>
  );
}

/** LEAVE: on down the slope, nothing more bought. `last`: she can pay for nothing here, and it is lit. */
function Leave(props: { readonly k: ActionKey; readonly box: DesignBox; readonly last: boolean }) {
  const tip = useTip(SHOP_WORDS.leaveTip);
  const tap = props.box.form === "phone" ? PHONE.tap : 40;
  return (
    <ActionButton actionKey={props.k} tip={tip} moveOn="leave" style={{ minHeight: tap, minWidth: 2 * tap, ...(props.last ? { background: "var(--hot)", color: "var(--on-hot)" } : {}) }}>
      {SHOP_WORDS.leave}
    </ActionButton>
  );
}

/** A keepsake's tile's width: three in a row in the desk's narrowest body, two or three in a phone's. */
const TILE = { desk: 280, phone: 232, wide: 380 } as const;

/**
 * A keepsake for sale: its picture, its name and price, and what it does in its own words, seen without a pointer
 * (LN2009); the whole of it the button that buys it. Once it is sold its place stands empty, and the others where they stood.
 */
function KeepsakeForSale(props: { readonly relic: string; readonly name: string; readonly text: string; readonly price: number; readonly sold: boolean; /** What puts it back once it is sold. */ readonly back: (() => void) | null; readonly k: ActionKey | null; /** What she lacks for it. */ readonly short: string | null; readonly box: DesignBox }) {
  // Its page on the button that carries its words (LN2094): on the tile round it no explanation found it (T7 r2's lookers).
  const phone = props.box.form === "phone";
  // On a desk all of it stands on the tile, and only its marked words say more.
  const tip = useTip(SHOP_WORDS.buyKeepsake(props.name, props.price, withMore(THING.relic(props.relic), props.text)), { page: THING.relic(props.relic), hovers: phone });
  const returned = useReturned(props.sold);
  const wide = isWide(props.box);
  const pic = phone ? 40 : wide ? 72 : 48;
  const lies: CSSProperties = { flex: "1 1 auto", display: "block", padding: 0, border: "none", background: "none", boxShadow: "none", outline: "none", minHeight: PHONE.tap, textTransform: "none", textAlign: "left", whiteSpace: "normal" };
  const tile = phone ? TILE.phone : wide ? TILE.wide : TILE.desk;
  const place: CSSProperties = { display: "flex", flex: `0 1 ${tile}px`, minWidth: 0 };
  const faint = props.sold ? { "data-faint": "" } : {};
  const inner = (
    <span className="col" data-told="" style={{ height: "100%", alignItems: "stretch", gap: 4, padding: phone ? "21px 22px 26px" : "18px 30px 30px", paddingTop: `calc(${phone ? 21 : 18}px + 24px * var(--text-more, 0))`, paddingBottom: `calc(${phone ? 26 : 30}px + 24px * var(--text-more, 0))` }}>
      {/* On a phone it is drawn as high as its words make it: a low one drawn out had a rim twice as thick, and that crossed its name (a player, 2026-12-27). */}
      <Shell w={tile} h={phone ? 90 + 18 * Math.ceil(props.text.length / 24) : wide ? 150 : 124} seed={props.relic} />
      <span className="row" style={{ gap: 8, alignItems: "center", flexWrap: "nowrap" }}>
        <span aria-hidden="true" {...faint} {...(props.sold ? {} : { "data-home": ART.relic(props.relic) })} style={{ width: pic, height: pic, flex: "none" }}>
          <Art artKey={ART.relic(props.relic)} w={pic} h={pic} fit="contain" />
        </span>
        <span className="col" style={{ gap: 2, alignItems: "flex-start", minWidth: 0 }}>
          <span className="display" {...faint} style={{ fontSize: wide ? "var(--fs-lg)" : "var(--fs-md)", lineHeight: 1.1 }}>
            {props.name}
          </span>
          {/* A space between the parts, drawn as nothing in a flex box, so the tile's words read apart ("Pumice300When you"). */}{" "}
          {props.sold ? <ComesBack n={props.price} /> : <Price n={props.price} on={props.k === null ? [] : [props.k]} />}
        </span>
      </span>{" "}
      <span data-words="rules" {...faint} style={{ fontSize: wide ? "var(--fs-md)" : "var(--fs-sm)", lineHeight: 1.3 }}>
        {/* On a phone a tap on the tile opens the tile's words, never a keyword's inside it (a tap on Pumice opened "Vent"). */}
        <RulesText text={props.text} size={phone ? PHONE.rules : wide ? 16 : 13} tips={!phone && !props.sold} />
      </span>
    </span>
  );
  if (props.sold && props.back !== null) return <span style={place}><Hung id={props.relic} name={props.name} back={props.back} style={lies}>{inner}</Hung></span>;
  return (
    <span data-tile="" {...(returned ? { "data-returned": "" } : {})} {...(props.sold ? { "aria-hidden": true, "data-empty": "" } : props.k === null ? { "data-short": "" } : {})} style={{ ...place, ...(props.sold ? { visibility: "hidden" } : {}) }}>
      <ActionButton actionKey={props.k} control={CONTROL.keepsake(props.relic)} tip={tip} short={props.sold ? null : props.short} attrs={{ "data-keepsake": props.relic }} style={lies}>
        {inner}
      </ActionButton>
    </span>
  );
}

/**
 * The clean-out, closed: its word and its price (the claim the step of each removal is held to). Pressed, it shows the deck (`Local.removal`). Shut where nothing can be cleaned out now, saying why.
 */
function CleanOutButton(props: { readonly f: FenceView; readonly purse: number; readonly removes: readonly ActionKey[]; readonly send: Props["send"]; readonly box: DesignBox }) {
  const f = props.f;
  const can = props.removes.length > 0;
  const tip = useTip(SHOP_WORDS.cleanOutTip(f.removalPrice, can), { page: THING.term(TERM.cleaners) });
  const tap = props.box.form === "phone" ? PHONE.tap : 40;
  if (f.removalUsed || f.noRemoval === true) return null;
  return (
    <div data-region="removal" className="col" {...(can ? {} : { "data-short": "", ...whyNot(shortOf(f.removalPrice, props.purse)) })} style={{ alignItems: "center", gap: 2 }}>
      <UiButton control={CONTROL.removal} tip={tip} label={SHOP_WORDS.cleanOutTitle} disabled={!can} onClick={() => props.send(CLEAN_OUT.open)} style={{ minHeight: tap, display: "inline-flex", alignItems: "center", gap: 10 }}>
        <span>{SHOP_WORDS.cleanOut}</span>
        <Price n={f.removalPrice} on={props.removes} />
      </UiButton>
      {!can && <span style={{ fontSize: "var(--fs-sm)" }}>{SHOP_WORDS.poor(f.removalPrice)}</span>}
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
  const l = stopLayout(props.box, true);
  const byUid = new Map(props.removes.map((r) => [r.uid, r.key] as const));
  const cards = o.run.deck.flatMap((c) => {
    const key = byUid.get(c.uid);
    return key === undefined ? [] : [{ face: c, uid: c.uid, key }];
  });
  const backTip = useTip(SHOP_WORDS.backTip);
  const foot = (
    <UiButton control={CONTROL.back} tip={backTip} label={SHOP_WORDS.backTip.title} onClick={() => props.send(CLEAN_OUT.back)} style={{ minHeight: l.tap, minWidth: 2 * l.tap }}>
      {SHOP_WORDS.back}
    </UiButton>
  );
  return (
    <StopPage m={m} box={props.box} send={props.send} region="clean-out" foot={foot} behind={{ art: ART.stop(`shop-${o.run.act}`) }} head={<CleanOutTitle n={f.removalPrice} on={props.removes.map((r) => r.key)} kept={f.kept ?? []} box={props.box} />}>
      <Offered zone="remove" size={facesFor(props.box, l, cards.length, { under: 48 })} gap={l.gap} cards={cards} />
    </StopPage>
  );
}

/** The open clean-out's title: what to do, its price, and the cards it never takes. */
function CleanOutTitle(props: { readonly n: number; readonly on: readonly ActionKey[]; readonly kept: readonly string[]; readonly box: DesignBox }) {
  return (
    <Title word={SHOP_WORDS.cleanOutTitle} thing={THING.term(TERM.cleaners)} box={props.box}>
      <span className="row" style={{ gap: 10, alignItems: "center", justifyContent: "center" }}>
        <span>{SHOP_WORDS.pick}</span>
        <Price n={props.n} on={props.on} />
      </span>
      {props.kept.length > 0 && <span style={{ fontSize: "var(--fs-sm)" }}>{SHOP_WORDS.kept(props.kept)}</span>}
    </Title>
  );
}
