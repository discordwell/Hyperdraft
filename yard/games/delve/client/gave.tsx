// What an event, a night at the bunk or a trade gives: shown where it is given as the reward page shows it (a keepsake's
// picture, name and words, a card's face, so much gold or ore by its glyph), and then seen on its way to where it is kept,
// the keepsakes or the pack on her belt, or Wren's pack where Tansy's page shows it.
//
// 2026-12-23, a fresh player at Tansy's Cups: a bet of 80 gold won "her best piece", and the page never said what it was;
// the one sign of it was a new small picture on the run bar.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CardView } from "../../../packages/core/src/index.ts";
import type { Size } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { numberWord } from "../mechanics/course/words.ts";
import { metalName } from "./bar.tsx";
import { swungNow } from "./dig-times.ts";
import type { Gave } from "./event.ts";
import { Named, namedIn } from "./named.tsx";
import { Peekable } from "./peek.tsx";
import { useSaid } from "./phone/words.tsx";
import { hurried } from "./hurry.ts";
import { cameBack, usePace } from "./lively.ts";
import type { DelveObs, GivenNow, Model } from "./shape.tsx";
import { CONTROL, keepsakeArt } from "./shape.tsx";
import { FLY, WARE } from "./stall-times.ts";
import { faceOf } from "./table.tsx";
import { keepsakePage } from "./things.tsx";
import { CARD, Gain, SmallCard, pageObs } from "./views.tsx";

// ---- where it is given ---------------------------------------------------------------------------------------------------

/** The zone of a card an event has just given, as its page shows it. */
const GAVE_ZONE = "gave";

/** A keepsake as the reward page shows one: its picture, its name and what it does. */
function KeepsakeGiven(props: { readonly relic: DelveObs["inner"]["run"]["relics"][number]; readonly phone: boolean }) {
  const { relic: r, phone } = props;
  const tip = useTip({ title: r.name, line: r.text, ...namedIn(r.text) }, { page: keepsakePage(r.relic) });
  const pic = phone ? 72 : 112;
  return (
    <span {...tip} role="group" aria-label={r.name} data-gave-relic={r.relic} style={{ display: "inline-flex", alignItems: "center", gap: phone ? 10 : 18, maxWidth: 520, textAlign: "left" }}>
      <span aria-hidden="true" style={{ flex: "none", width: pic, height: pic }}>
        <Art artKey={keepsakeArt(r.relic)} w={pic} h={pic} fit="contain" />
      </span>
      <span className="col" style={{ gap: 4, minWidth: 0 }}>
        <span className="display" style={{ fontSize: phone ? 16 : "var(--fs-lg)", lineHeight: 1.15 }}>
          {r.name}
        </span>
        <span data-words="rules" style={{ fontSize: phone ? 13 : "var(--fs-md)", lineHeight: 1.32 }}>
          <Named text={r.text} />
        </span>
      </span>
    </span>
  );
}

/** A card as the reward page shows one; it is in the deck already, so it is no control. */
function CardGiven(props: { readonly card: CardView; readonly o: DelveObs; readonly size: Size }) {
  const { card, o, size } = props;
  const uid = card.uid as unknown as number;
  const f = faceOf(card, uid, o.inner);
  const tip = useSaid(f.said);
  return (
    <Peekable card={card} uid={uid} o={o.inner} w={size.w} h={size.h} face={CARD}>
      <span {...tip} style={{ display: "block" }}>
        <SmallCard layout={CARD} size={size}>
          <Card face={f.face} w={CARD.w} h={CARD.h} zone={GAVE_ZONE} tips kindWord={false} />
        </SmallCard>
      </span>
    </Peekable>
  );
}

/** So much of what is counted, as its mark says it. */
export function gaveWords(g: Extract<Gave, { readonly n: number }>): { readonly title: string; readonly line: string } {
  switch (g.k) {
    case "gold":
      return { title: "Gold", line: `You got ${g.n} gold.` };
    case "ore":
      return { title: "Ore", line: `You got ${g.n} ${metalName(g.metal)} ore.` };
    case "raise":
      return { title: "The forge", line: `You can raise ${g.n === 1 ? "a card" : `${numberWord(g.n)} cards`} at the forge for no ore.` };
    case "hp":
      return { title: "Health", line: `You got back ${g.n} health.` };
  }
}

const GLYPH = { gold: "gold", ore: "ore", raise: "forge", hp: "health" } as const;

/** What the choice taken at an event gave: each keepsake and card, and so much of the rest. Nothing where it gave nothing. */
export function Given(props: { readonly gave: readonly Gave[]; readonly healed: number; readonly o: DelveObs; readonly phone?: Size }): ReactNode {
  const { o, phone } = props;
  const { relics, deck } = o.inner.run;
  const all: readonly Gave[] = props.healed > 0 ? [...props.gave, { k: "hp", n: props.healed }] : props.gave;
  if (all.length === 0) return null;
  // On a phone a card is as tall as its room.
  const h = phone === undefined ? CARD.h : Math.min(CARD.h, phone.h);
  const size = { w: Math.round((h * CARD.w) / CARD.h), h };
  return (
    <div data-gave="" className="row" style={{ gap: 18, alignItems: "center", justifyContent: phone === undefined ? "center" : "flex-start", ...(phone === undefined ? {} : { height: "100%" }) }}>
      {all.map((g, i) => {
        if (g.k === "keepsake") {
          const relic = relics.find((r) => (r.relic as string) === g.relic);
          return relic === undefined ? null : <KeepsakeGiven key={i} relic={relic} phone={phone !== undefined} />;
        }
        if (g.k === "card") {
          const card = deck.find((c) => (c.uid as unknown as number) === g.uid);
          return card === undefined ? null : <CardGiven key={i} card={card} o={o} size={size} />;
        }
        return <Gain key={i} glyph={GLYPH[g.k]} n={g.n} {...(g.k === "ore" ? { metal: g.metal } : {})} says={gaveWords(g)} attrs={{ "data-gave-much": g.k }} size={phone === undefined ? 30 : 24} font={phone === undefined ? "var(--fs-xl)" : "20px"} />;
      })}
    </div>
  );
}

// ---- on its way ----------------------------------------------------------------------------------------------------------

export type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
type Flight = { readonly key: string; readonly thing: { readonly relic: string } | { readonly card: CardView }; readonly from: Box; readonly to: Box; readonly into: Element; readonly own: boolean; /** Its own place on the page, which goes as it does; null for a page that goes on showing it. */ readonly leaves: { readonly card: Element; readonly slab: Element } | null; /** Until when it is not seen. */ readonly comes: number; readonly wait: number; readonly ms: number };

const is = (attr: string, v: string): string => `[${attr}="${v}"]`;
/** The place a ware just left (views.tsx `EmptyPlace`). */
const LEFT = '[data-stock="sold"] [data-empty]';
const PICTURE = " [data-art]";

/** Where a thing just given stands on the page, the first of these it has: an event's page, a dug hole's, the bunk's, a stall's shelf. */
const FROM = {
  relic: (r: string) => [`${is("data-gave-relic", r)}${PICTURE}`, `${is("data-dig-got", r)}${PICTURE}`, `${is("data-keepsake-ware", r)}${LEFT}`],
  card: (c: CardView) => [
    ...[GAVE_ZONE, "sit"].map((zone) => `${is("data-card-uid", String(c.uid))}${is("data-card-zone", zone)}`),
    `${is("data-dig-got", c.card)}${PICTURE}`,
    ...["data-ware", "data-trade"].map((ware) => `${is(ware, c.card)}${LEFT}`),
  ],
} as const;

/** The first of these the page has. */
export const first = (among: readonly string[]): Element | null => among.reduce<Element | null>((found, s) => found ?? document.querySelector(s), null);

/** The page a thing crosses, whatever it is drawn on. */
export const wholePage = (): HTMLElement | null => document.querySelector<HTMLElement>('[data-region="app"]');

/** Where an element stands in `host`, in the px it is laid out in. */
export function boxIn(host: HTMLElement): (el: Element) => Box {
  const b = host.getBoundingClientRect();
  const k = host.offsetWidth === 0 ? 1 : b.width / host.offsetWidth;
  return (el) => {
    const r = el.getBoundingClientRect();
    return { x: (r.left - b.left) / k, y: (r.top - b.top) / k, w: r.width / k, h: r.height / k };
  };
}

/** Whether an element can be seen: a card of a pack that scrolls may be past its edge. */
function seen(el: Element | null): el is Element {
  if (el === null) return false;
  const r = el.getBoundingClientRect();
  const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return top !== null && (el.contains(top) || top.contains(el));
}

/** The flights of what was just given, from where it stands on the page to where it is kept; none while the page does not show it. `comes`: when a thing dug out is in her hands (dig-times.ts), ms at Normal. */
function flights(given: GivenNow, o: DelveObs, host: HTMLElement, pace: number, comes: number): readonly Flight[] {
  const boxOf = boxIn(host);
  const flight = (key: string, thing: Flight["thing"], from: Element | null, own: Element | null, else_: Element | null): Flight[] => {
    const into = seen(own) ? own : else_;
    if (from === null || into === null) return [];
    const at = boxOf(from);
    // A card flies as a card, whatever stood for it on the page.
    const h = "card" in thing ? (at.w * CARD.h) / CARD.w : at.h;
    const [wait, ms] = from.closest("[data-stock]") !== null ? [WARE.waits, WARE.goes] : [from.closest("[data-dig-got]") !== null ? FLY.dug : FLY.read, FLY.ms];
    const slab = from.closest(NIGHT_DONE);
    return [{ key, thing, leaves: slab === null ? null : { card: from, slab }, from: { ...at, y: at.y + (at.h - h) / 2, h }, to: boxOf(into), into, own: into === own, comes: comes * pace, wait: wait * pace, ms: ms * pace }];
  };
  return [
    ...given.relics.flatMap((r) => flight(r, { relic: r }, first(FROM.relic(r)), document.querySelector(is("data-relic", r)), document.querySelector("[data-keepsakes]"))),
    ...given.cards.flatMap((uid) => {
      const card = o.inner.run.deck.find((c) => (c.uid as unknown as number) === uid);
      return card === undefined ? [] : flight(String(uid), { card }, first(FROM.card(card)), document.querySelector(`[data-pack-card~="${uid}"]`), document.querySelector(is("data-control", CONTROL.pack)));
    }),
  ];
}

/** Where the card she raised in the night stands on the page after it (bunk.tsx, phone/views.tsx). */
const NIGHT_DONE = '[data-night-done="sit"]';
/** How long its slab takes to go from under it, ms at Normal. */
const SLAB_GOES = 160;

/** One thing on its way, and where it lands answers it. It leaves the page's copy where it was, but for the card she raised in the night (the coordinator, 2026-12-24: "the card itself goes into her pack and nothing of it stays on the page"). */
function Flying(props: { readonly f: Flight; readonly o: DelveObs; readonly over: () => void }) {
  const { f, o } = props;
  const at = useRef<HTMLDivElement | null>(null);
  const over = useRef(props.over);
  over.current = props.over;
  useLayoutEffect(() => {
    const el = at.current;
    if (el === null || typeof el.animate !== "function") return over.current();
    const { from, to } = f;
    const dx = to.x + to.w / 2 - (from.x + from.w / 2);
    const dy = to.y + to.h / 2 - (from.y + from.h / 2);
    const k = Math.min(1, to.w / from.w, to.h / from.h);
    const flies = hurried(el.animate(
      [
        { transform: "none", easing: "cubic-bezier(.3, 0, .5, 1)" },
        { transform: "translateY(-14px) scale(1.06)", offset: 0.24, easing: "cubic-bezier(.5, 0, .4, 1)" },
        { transform: `translate(${dx}px, ${dy}px) scale(${k})` },
      ],
      { duration: f.ms, delay: f.wait, fill: "both" },
    ));
    const comes = f.comes > 0 ? hurried(el.animate([{ opacity: 0 }, { opacity: 0 }], { duration: f.comes })) : null;
    const leaves = f.leaves === null ? [] : [
      f.leaves.card.animate([{ visibility: "hidden" }, { visibility: "hidden" }], { fill: "both" }),
      hurried(f.leaves.slab.animate([{ opacity: 1, visibility: "visible" }, { opacity: 0, visibility: "hidden" }], { duration: (SLAB_GOES * f.ms) / FLY.ms, delay: f.wait, fill: "both" })),
    ];
    const waits = f.own ? hurried(f.into.animate([{ opacity: 0 }, { opacity: 0 }], { duration: f.ms + f.wait })) : null;
    flies.onfinish = () => {
      f.into.animate([{ transform: "scale(1)" }, { transform: `scale(${f.own ? 1.1 : 1.3})`, offset: 0.35 }, { transform: "scale(1)" }], { duration: FLY.lands, easing: "ease-out" });
      over.current();
    };
    return () => {
      // Once it is in the pack nothing of it comes back.
      if (flies.playState !== "finished") for (const a of leaves) a.cancel();
      flies.cancel();
      comes?.cancel();
      waits?.cancel();
    };
  }, [f]);
  const { thing, from } = f;
  const style: CSSProperties = { position: "absolute", left: from.x, top: from.y, width: from.w, height: from.h, zIndex: "var(--z-dialog)", pointerEvents: "none" };
  return (
    <div ref={at} aria-hidden="true" data-flies={f.key} style={style}>
      {"relic" in thing ? (
        <Art artKey={keepsakeArt(thing.relic)} w={from.w} h={from.h} fit="contain" />
      ) : (
        <SmallCard layout={CARD} size={{ w: from.w, h: from.h }}>
          <Card face={faceOf(thing.card, thing.card.uid as unknown as number, o.inner).face} w={CARD.w} h={CARD.h} zone="flies" kindWord={false} />
        </SmallCard>
      )}
    </div>
  );
}

/** What has been seen on its way, so that a page drawn again does not send it a second time. */
const flown = new WeakSet<GivenNow>();

/** Whether the card raised in the night just spent still stands on the page after it: until it has gone into her pack, and where nothing moves until the next step. */
export function useStillHere(m: Model): boolean {
  const given = m.given ?? null, [stood] = useState(() => given !== null && !flown.has(given));
  return stood && given !== null;
}

/** What the last step gave, on its way over the page. The frame draws it, so every page has it. Nothing moves where the player lets nothing move. */
export function Flights(props: { readonly model: Model }): ReactNode {
  const given = props.model.given ?? null;
  const o = pageObs(props.model);
  const pace = usePace();
  const [air, setAir] = useState<{ readonly host: HTMLElement; readonly all: readonly Flight[] } | null>(null);
  // At each draw until it is sent: a step's page may stand as it was for a moment before it shows what came.
  const back = cameBack(props.model);
  useLayoutEffect(() => {
    // What UNDO took back flies no further.
    if (back) return setAir(null);
    if (given === null || o === null || flown.has(given)) return;
    const host = wholePage();
    if (host === null || pace === 0) return;
    const all = flights(given, o, host, pace, swungNow(props.model)?.has ?? 0);
    if (all.length === 0) return;
    flown.add(given);
    setAir({ host, all });
  });
  if (air === null || o === null) return null;
  const lands = (f: Flight) => setAir((a) => (a === null || a.all.length === 1 ? null : { ...a, all: a.all.filter((x) => x !== f) }));
  return createPortal(
    air.all.map((f) => <Flying key={f.key} f={f} o={o} over={() => lands(f)} />),
    air.host,
  );
}
