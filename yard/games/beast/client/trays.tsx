// The Shop's trays (BRIEF 5.103; own.md "What is for sale"): two things on each in the machine's hatches (machine.tsx),
// bought whole or not at all, one price tag a tray (core `FenceDef.trays`).

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useState } from "react";
import type { CardFaceView, FenceView, Observation } from "../../../packages/core/src/index.ts";
import { andList, cardLabel } from "../../../packages/core/src/index.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { ActionKey, Legal, Rect } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { Taken } from "../../../packages/shell/src/ui/CardList.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { CardOf } from "../../../packages/shell/src/ui/card/page.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { shortOf } from "../../../packages/shell/src/ui/refused.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import { TIP_OFFER, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { CardWorksWith, WorksWith } from "../../../packages/shell/src/ui/WorksWith.tsx";
import { wrap } from "./phone/rect.tsx";
import { run, useMoves, usePace } from "./door.tsx";
import type { Lamp } from "./machine.tsx";
import { machineInside } from "./machine.tsx";
import { Card, SignUntil, Together, useCardPicture, useRowSizes } from "./pictured.tsx";
import { RaisedFace } from "./raised.tsx";
import { RowName } from "./plus.tsx";
import type { NameSet, Sizes } from "./reads.ts";
import { LEAD, nameIn, nameSize, wordsSize } from "./reads.ts";
import type { Shape } from "./shape.tsx";
import { liesIn } from "./skin/pictures.ts";
import { HOLDS, InDeckSign, PALETTE, useRead } from "./skin.tsx";
import { offeredFace } from "./in-deck.ts";
import { faceOf } from "./table.tsx";
import { TrophyPicture } from "./trophy-picture.tsx";
import { OWN_SHELF, Price, UNSEEN, notNow } from "./views.tsx";
import { trophyPage, wordsExplained } from "./wiki.tsx";
import { MAIN_FACE } from "./keys.ts";

/** What lies on a tray: a card (`own`: one no fight gives) or a trophy. */
export type TrayThing =
  | { readonly on: "card"; readonly card: CardFaceView; readonly uid: number; readonly own: boolean }
  | { readonly on: "trophy"; readonly relic: string; readonly name: string; readonly text: string };

/** A tray: what lies on it, its price (`full`: struck out, where the tray is at half price), and what buys it whole. */
export type Tray = { readonly id: string; readonly things: readonly TrayThing[]; readonly price: number; readonly full?: number; readonly sold: boolean; readonly k: ActionKey | null };

export const thingName = (t: TrayThing): string => (t.on === "card" ? cardLabel(t.card) : t.name);
/** How many cards a tray puts in his deck. */
export const trayCards = (t: Pick<Tray, "things">): number => t.things.filter((x) => x.on === "card").length;
export const trayName = (t: Pick<Tray, "things">): string => andList(t.things.map(thingName));

/** Every tray in the machine: a trophy's first, then those with its own cards, then a card for sale alone (a stock with no trays). */
export function traysOf(s: FenceView, legal: readonly Legal<Shape>[]): readonly Tray[] {
  const keyOf = (is: (a: Legal<Shape>["action"]) => boolean): ActionKey | null => legal.find((l) => is(l.action))?.key ?? null;
  const beside = (c: CardFaceView | undefined, uid: number): TrayThing[] => (c === undefined ? [] : [{ on: "card", card: c, uid, own: false }]);
  const tag = (c: { readonly price: number; readonly full?: number; readonly sold: boolean }) => ({ price: c.price, ...(c.full === undefined ? {} : { full: c.full }), sold: c.sold });
  const card = (c: FenceView["cards"][number], uid: number, own: boolean): Tray => ({
    id: c.card.card, things: [{ on: "card", card: c.card, uid, own }, ...beside(c.with, uid + 50)], ...tag(c), k: c.sold ? null : keyOf((a) => a.t === "buyCard" && a.card === c.card.card),
  });
  return [
    ...s.relics.map((r, i): Tray => ({ id: r.relic, things: [{ on: "trophy", relic: r.relic, name: r.name, text: r.text }, ...beside(r.with, 2200 + i)], ...tag(r), k: r.sold ? null : keyOf((a) => a.t === "buyRelic" && a.relic === r.relic) })),
    ...(s.secondShelf ?? []).map((c, i) => card(c, 2100 + i, true)),
    ...s.cards.map((c, i) => card(c, 2000 + i, false)),
  ];
}

// ---- what a tray says when pointed at -------------------------------------------------------------------------------------------

/**
 * A thing on a tray, which explains itself: its name, and the game's words on it, a line each (as asked, 2026-12-24; the
 * tray's button said "Buy Broken Heater with Going Live, for 15" there, which its cards and its tag say already).
 * `bare`: its own words are not on its face, and stand first. `beside`: others lie beside it, and no words lie on any of
 * them (the shell's `TIP_OFFER`). A press on it is the tray's.
 */
export function Explained(props: { readonly t: TrayThing; readonly o: Observation; readonly bare?: boolean; readonly beside?: boolean; readonly style?: CSSProperties; readonly children: ReactNode }) {
  const { t } = props;
  const text = t.on === "card" ? faceOf(t.card, t.uid, props.o).text : t.text;
  const words = wordsExplained(text);
  const line = props.bare === true || words === "" ? [text, words].filter((x) => x !== "").join("\n") : words;
  const tip = useTip({ title: thingName(t), line }, { focusable: false, acts: true, page: t.on === "card" ? `c:${t.card.card as string}` : trophyPage(t.relic) });
  return (
    <span {...tip} {...(props.beside === true ? TIP_OFFER : {})} data-moved={t.on} style={{ display: "block", position: "relative", ...props.style }}>
      {props.children}
      {/* A card drawn whole has its number by itself, and higher (skin.tsx `WORKS_UP`): this one's name is at its foot, and over it hangs a price. */}
      {t.on === "trophy" ? <WorksWith thing={t} /> : props.bare === true && <CardWorksWith face={faceOf(t.card, t.uid, props.o)} zone="shop" style={{ top: -9 }} />}
    </span>
  );
}

/** What a tray's tag says: why he cannot pay it, or that its card is the machine's own, or what its price buys. */
export function tagWords(t: Tray, gold: number): TipWords {
  const short = shortOf(t.price, gold);
  if (short !== null) return { title: short, line: notNow(t.sold, t.price, gold) };
  if (t.things.some((x) => x.on === "card" && x.own)) return OWN_SHELF;
  return { title: `${t.price} prize money`, line: `It buys ${t.things.length === 1 ? "what lies" : "both things"} on the tray${t.full === undefined ? "" : ", at half price"}.` };
}

// ---- the trays in the machine, on the desk --------------------------------------------------------------------------------------

/** The gap between a tray's two things; how much of its tag stands in the hatch, the rest over its lower rim; the room over the things, under the hatch's lamp. */
const GAP = 8;
const TAG = 28;
const TAG_IN = TAG / 2;
const OVER = 8;
/** What a hatch keeps clear at either side of a tray. */
const BESIDE = 14;
const THING_W = 184;
const THING_ASPECT = 1.44;

/** A hatch's light: full over what he can buy, low over what he cannot pay for, out over what he bought. */
export const lampOver = (t: Tray): Lamp => (t.sold ? "out" : t.k === null ? "low" : "lit");

/** How long after the one before it each lamp goes down, and the least that all of them take, in ms at Normal. */
const GO_DOWN = { each: 180, all: 500 } as const;

/** Which lamps go down as `was` becomes `now`, by their hatches, the nearest to where he paid first: the tray he bought, or the chute. None where one comes on again. */
export function goingDown(was: readonly Lamp[], now: readonly Lamp[]): readonly number[] {
  if (was.length !== now.length || now.some((l, i) => l === "lit" && was[i] !== "lit")) return [];
  const { hatches, chute } = machineInside(1500, 860, now.length), paid = hatches[now.findIndex((l, i) => l === "out" && was[i] !== "out")] ?? chute;
  const far = (i: number): number => Math.hypot(hatches[i]!.x + hatches[i]!.w / 2 - paid.x - paid.w / 2, hatches[i]!.y + hatches[i]!.h / 2 - paid.y - paid.h / 2);
  return now.flatMap((l, i) => (l === "low" && was[i] === "lit" ? [i] : [])).sort((a, b) => far(a) - far(b));
}

/**
 * Each hatch's lamp as the page shows it. As asked, 2026-12-25: once he has paid, those over what he can pay for no more go
 * down one after another, from where he paid outward, each with its click. Only the light waits: no such tray can be bought
 * from the first moment. With motion off and at Instant all of them are down at once.
 */
export function useLamps(trays: readonly Tray[]): readonly Lamp[] {
  const store = useStore(), pace = usePace();
  const moves = useMoves() && store.getSnapshot().shell.settings.speed !== "instant";
  const now = trays.map(lampOver), is = now.join(" ");
  const [at, setAt] = useState({ is, lamps: now, down: [] as readonly number[], n: 0 });
  const shown = (s: typeof at): readonly Lamp[] => s.lamps.map((l, i) => (s.down.indexOf(i) >= s.n ? "lit" : l));
  let to = at;
  if (at.is !== is) setAt((to = { is, lamps: now, down: moves ? goingDown(shown(at), now) : [], n: 0 }));
  const { down } = to;
  useLayoutEffect(() => {
    if (down.length === 0) return;
    const each = pace * Math.max(GO_DOWN.each, GO_DOWN.all / down.length);
    let n = 0;
    return run(store.clock, (ms) => {
      if (ms < (n + 1) * each) return true;
      n++;
      setAt((s) => (s.down === down ? { ...s, n } : s));
      store.send({ kind: "local", msg: { t: "heard", what: "hatch", step: -n / 2 } });
      return n < down.length;
    });
  }, [store, down, pace]);
  return shown(to);
}

/** What a thing on a tray is drawn at: as large as a hatch holds two. */
export function trayThing(hatch: { readonly w: number; readonly h: number }): { readonly w: number; readonly h: number } {
  const w = Math.max(60, Math.min(THING_W, Math.floor((hatch.w - GAP - 2 * BESIDE) / 2), Math.floor((hatch.h - OVER - TAG_IN) / THING_ASPECT)));
  return { w, h: Math.round(w * THING_ASPECT) };
}

/** A tray in each of the machine's `hatches` (machine.tsx `machineInside`), from its window's corner. */
export function TraysIn(props: { readonly trays: readonly Tray[]; readonly o: Observation; readonly window: Rect; readonly hatches: readonly Rect[]; readonly lamps: readonly Lamp[]; readonly onOver: (tray: string | null) => void; readonly taken: Taken }) {
  return (
    <Together cards={props.trays.flatMap((t) => t.things.map((x) => (x.on === "card" ? offeredFace(x.card, x.uid, props.o) : null)))}>
      <div data-zone="shop" style={{ position: "absolute", inset: 0 }}>
        {props.trays.map((t, i) => {
          const r = props.hatches[i]!;
          const thing = trayThing(r);
          return (
            <div key={t.id} data-in-hatch="" style={{ position: "absolute", left: r.x - props.window.x, top: r.y - props.window.y, width: r.w, height: r.h + TAG_IN, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
              <TrayForSale t={t} lamp={props.lamps[i]!} o={props.o} w={thing.w} h={thing.h} onOver={props.onOver} taken={props.taken} />
            </div>
          );
        })}
      </div>
    </Together>
  );
}

/**
 * A tray in its hatch: its two things side by side as they are, its tag over the hatch's rim under them. A press takes it
 * up, its tag then its BUY, and that alone buys it: no press on the things does (as asked, 2026-12-24). One he cannot pay
 * for has lost its colours, its tag dashed, as its lamp goes down; one bought is gone, and its hatch is dark.
 */
function TrayForSale(props: { readonly t: Tray; readonly lamp: Lamp; readonly o: Observation; readonly w: number; readonly h: number; readonly onOver: (tray: string | null) => void; readonly taken: Taken }) {
  const { t, w, h } = props;
  const [pointed, setOver] = useState(false);
  const up = props.taken.up === t.id, over = pointed || up;
  const n = t.things.length;
  const size = { width: n * w + (n - 1) * GAP, height: h + TAG };
  if (t.sold) return <SoldTray what={trayName(t)} size={size} />;
  const off = t.k === null;
  const button = (
    <ActionButton goods actionKey={t.k} reason={notNow(t.sold, t.price, props.o.run.gold)} short={shortOf(t.price, props.o.run.gold)} tip={null} control={`tray-${t.id}`} label={`${trayName(t)}, for ${t.price}`} style={{ position: "relative", ...size, padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, ...HOLDS, display: "block", textAlign: "left", ...(over && !off ? { outline: "none" } : {}) }}>
      <span style={{ position: "absolute", left: 0, top: 0, display: "flex", gap: GAP, borderRadius: "var(--radius-card)", ...(over && !off ? { outline: `3px solid ${PALETTE.pink}`, outlineOffset: 3 } : {}), ...(props.lamp === "low" ? SHORT : {}) }}>
        {t.things.map((x) => (
          <ThingOnTray key={thingName(x)} t={x} o={props.o} w={w} h={h} />
        ))}
      </span>
      {!up && <span style={AT_FOOT}><Tag t={t} lamp={props.lamp} gold={props.o.run.gold} /></span>}
    </ActionButton>
  );
  return (
    <span data-tray={t.id} data-no-sale="" {...(off ? { "data-short": "" } : props.taken.on(t.id))} onPointerEnter={() => (setOver(true), props.onOver(t.id))} onPointerLeave={() => (setOver(false), props.onOver(null))} style={{ position: "relative", display: "inline-flex", flex: "none" }}>
      {button}
      {up && <span style={AT_FOOT}><Buy t={t} /></span>}
    </span>
  );
}

/** A tray he cannot pay for: its colours gone and its light down, never seen through. */
export const SHORT: CSSProperties = { filter: "grayscale(0.85) brightness(0.55)" };

/** Where a tray's tag hangs, and its BUY stands. */
const AT_FOOT: CSSProperties = { position: "absolute", left: 0, right: 0, bottom: 0, height: TAG, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 };

/** What the tag of a tray taken up becomes: the button that buys it. As asked, 2026-12-24: it "says what it does ("BUY 90")". */
function Buy(props: { readonly t: Tray }) {
  const { t } = props;
  return (
    <ActionButton pays actionKey={t.k} control={`buy-${t.id}`} tip={null} attrs={{ "data-buy": "" }} style={{ display: "inline-flex", alignItems: "center", gap: 8, height: TAG + 8, minHeight: 0, marginBottom: -4, padding: "0 16px", boxSizing: "border-box", ...MAIN_FACE, whiteSpace: "nowrap", fontSize: "var(--fs-md)", textTransform: "uppercase" }}>
      <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>BUY <Price n={t.price} full={t.full} /></span>
    </ActionButton>
  );
}

/** The tray's one tag, which says when pointed at what its price buys or why he cannot pay it (as asked, 2026-12-24). */
function Tag(props: { readonly t: Tray; readonly lamp: Lamp; readonly gold: number }) {
  const off = props.t.k === null;
  const tip = useTip(tagWords(props.t, props.gold), { focusable: off, acts: true });
  return (
    <span data-tag="" {...tip} style={{ display: "inline-flex", alignItems: "center", gap: 6, height: TAG, padding: "0 10px 0 7px", boxSizing: "border-box", borderRadius: "14px 4px 4px 14px", background: PALETTE.paper, color: PALETTE.ink, border: `2px ${props.lamp === "low" ? "dashed" : "solid"} ${PALETTE.ink}`, whiteSpace: "nowrap" }}>
      <span aria-hidden="true" style={{ width: 7, height: 7, borderRadius: "50%", background: PALETTE.steelDark, border: `1.5px solid ${PALETTE.ink}` }} />
      <span>
        <span style={UNSEEN}>{` ${trayName(props.t)}`}</span>
        <Price n={props.t.price} full={props.t.full} />
      </span>
    </span>
  );
}

function SoldTray(props: { readonly what: string; readonly size: { readonly width: number; readonly height: number } }) {
  const tip = useTip({ title: `${props.what}: sold`, line: "You bought the tray. Both are yours now." });
  return (
    <span {...tip} data-sold="" role="img" aria-label={`${props.what}: sold`} style={{ flex: "none", ...props.size }} />
  );
}

/** A thing as it lies on a tray: a card's whole face, or a trophy's. */
function ThingOnTray(props: { readonly t: TrayThing; readonly o: Observation; readonly w: number; readonly h: number }) {
  const { t, w, h } = props;
  if (t.on === "trophy") return <TrophyFace t={t} o={props.o} w={w} h={h} beside />;
  return (
    <Explained t={t} o={props.o} beside>
      <RaisedFace card={t.card} uid={t.uid} o={props.o} w={w} h={h}>
        <Card face={offeredFace(t.card, t.uid, props.o)} w={w} h={h} zone="shop" tips />
      </RaisedFace>
    </Explained>
  );
}

/** A trophy's words where the size of a card's beside it does not stand on its face. */
const TROPHY_PX = [16, 15, 14, 13, 12, 11] as const;
/** A trophy's name at its largest, and the least height of its picture. */
const TROPHY_NAME = 24, TROPHY_PIC = 28;

/**
 * How a trophy's face is laid at `w` by `h`: as a card's of that measure beside it (reads.ts), its name on its one line and
 * its words at the size all cards' have there, for which its picture gives the room (as asked, 2026-12-24), or at `least`
 * where that is more; and the picture's height. A face that cannot hold them so has them the largest that hold; where none
 * do, `text` is null, and the face is its name over its picture, its words under the pointer. Regression (seen
 * 2026-12-23): in a window of 1024 by 768 the names of the Shop's trophies lay over their own words.
 * `row`: what the cards it stands with are read at by a player who has the text larger; its words are that large too as long
 * as its picture keeps half of its height, as a card's does.
 */
function trophyFace(t: { readonly name: string; readonly text: string }, w: number, h: number, least = 0, row: Sizes | null = null): TrophyLaid {
  const inner = w - 20, normal = nameSize(inner, TROPHY_NAME);
  const tall = (text: number): number => wrap(t.text, text, inner).lines * text * LEAD;
  const laid = (size: number, words: readonly number[], pic: number): TrophyLaid => {
    // Its name's line, its margins and the gaps between its three parts.
    const name = nameIn(t.name, inner, size), under = h - 24 - name.px * LEAD, text = words.find((px) => tall(px) + pic <= under) ?? null;
    return { name, text, pic: Math.max(pic, Math.min(Math.round(w * 0.62), Math.floor(under - (text === null ? 0 : tall(text))))) };
  };
  const now = laid(normal, [Math.max(least, wordsSize(w, h)), ...TROPHY_PX], TROPHY_PIC), at = now.text;
  if (row === null || at === null) return now;
  const larger = laid(Math.max(normal, row.name), Array.from({ length: Math.max(0, 2 * (row.words - at) + 1) }, (_, i) => row.words - i / 2), Math.max(TROPHY_PIC, now.pic / 2));
  return larger.text === null ? now : larger;
}
type TrophyLaid = { readonly name: NameSet; readonly text: number | null; readonly pic: number };

/** A trophy drawn as large as the card beside it: its name, its picture, what it does. */
export function TrophyFace(props: { readonly t: Extract<TrayThing, { readonly on: "trophy" }>; readonly o: Observation; readonly w: number; readonly h: number; readonly beside?: boolean }) {
  const { t, w, h } = props;
  const s = trophyFace(t, w, h, useRead()(0), useRowSizes(w, h));
  return (
    <Explained t={t} o={props.o} beside={props.beside === true} bare={s.text === null}>
      <span data-trophy-of={t.relic} style={{ width: w, height: h, boxSizing: "border-box", flex: "none", display: "flex", flexDirection: "column", gap: 4, padding: "6px 8px", borderRadius: "var(--radius-card)", background: "var(--card)", color: "var(--on-card)", border: "var(--stroke) solid var(--card-frame)", overflow: "hidden" }}>
        <span className="display" data-trophy-name="" style={{ fontSize: s.name.px, letterSpacing: `${s.name.track}em`, lineHeight: 1.15, whiteSpace: "nowrap", flex: "none" }}>
          {t.name}
        </span>
        <span className="card-window" style={{ position: "relative", height: s.pic, flex: "none", borderRadius: 2, overflow: "hidden", display: "grid", placeItems: "center" }}>
          <TrophyPicture relic={t.relic} side={s.pic} />
        </span>
        {s.text !== null && (
          <span data-words="rules" style={{ flex: 1, minHeight: 0, display: "grid", alignContent: "center", fontSize: s.text, lineHeight: LEAD, textWrap: "pretty", textAlign: "center" }}>
            <span>
              <RulesText text={t.text} size={s.text} tips />
            </span>
          </span>
        )}
      </span>
    </Explained>
  );
}

// ---- a tray on a phone ------------------------------------------------------------------------------------------------------

/** A name on a face `w` wide too small for its words, on one line as every name (reads.ts), and how high its line stands: as high on all of them. */
export function miniName(name: string, w: number, larger = 1): NameSet & { readonly h: number } {
  const size = nameSize(w - 8, MINI_NAME * larger);
  return { ...nameIn(name, w - 8, size), h: Math.ceil(size * 1.2) };
}
const MINI_NAME = 16;

/** A thing on a tray too small for its words: its picture over its name. Its words are a tap away, on the tray's sheet; a card names itself, so the shell can show it beside the open plan. */
export function MiniThing(props: { readonly t: TrayThing; readonly o: Observation; readonly w: number; readonly h: number }) {
  const { t, w, h } = props;
  const face = t.on === "card" ? offeredFace(t.card, t.uid, props.o) : null;
  const picture = useCardPicture(t.on === "card" ? (t.card.card as string) : null);
  const name = miniName(thingName(t), w, useTextFactor());
  const pic = Math.max(0, h - name.h - 8);
  return (
    <span data-mini={t.on} style={{ width: w, height: h, boxSizing: "border-box", flex: "none", display: "flex", flexDirection: "column", padding: 2, borderRadius: 5, background: "var(--card)", color: "var(--on-card)", border: `2px solid ${PALETTE.ink}`, overflow: "hidden" }}>
      <CardOf face={face} />
      {pic >= 16 && (
        <span style={{ position: "relative", height: pic, flex: "none", display: "grid", placeItems: "center", overflow: "hidden", borderRadius: 2, background: face === null ? "transparent" : PALETTE.deep, color: PALETTE.paper }}>
          {t.on === "trophy" ? <TrophyPicture relic={t.relic} side={pic} /> : picture !== null ? <span style={{ width: w - 8, height: pic }}><Art artKey={picture} w={w - 8} h={pic} fit="cover" style={{ objectPosition: liesIn(picture, w - 8, pic) }} /></span> : face?.glyph && <Glyph name={face.glyph} size={Math.min(28, pic - 4)} />}
          <SignUntil card={t.on === "card" ? (t.card.card as string) : null} glyph={face?.glyph ?? null} w={w - 8} h={pic} />
          {face?.inDeck !== undefined && <InDeckSign on={face.inDeck} style={{ position: "absolute", left: 1, bottom: 1 }} />}
        </span>
      )}
      <span className="display" style={{ flex: 1, display: "grid", placeItems: "center", fontSize: name.size, lineHeight: 1.2, whiteSpace: "nowrap" }}>
        <span><RowName set={name} /></span>
      </span>
    </span>
  );
}
