// The Shop's trays (BRIEF 5.103; own.md "What is for sale"): two things on each in the machine's hatches (machine.tsx),
// bought whole or not at all, one price tag a tray (core `FenceDef.trays`).

import type { CSSProperties } from "react";
import { useState } from "react";
import type { CardFaceView, FenceView, Observation } from "../../../packages/core/src/index.ts";
import { andList } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, Rect } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { Taken } from "../../../packages/shell/src/ui/CardList.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { shortOf } from "../../../packages/shell/src/ui/refused.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { lineH, textW, wrap } from "./phone/rect.tsx";
import type { Lamp } from "./machine.tsx";
import { Card, useCardPicture } from "./pictured.tsx";
import { RaisedFace } from "./raised.tsx";
import type { Shape } from "./shape.tsx";
import { liesIn } from "./skin/pictures.ts";
import { PALETTE, useRead } from "./skin.tsx";
import { faceOf } from "./table.tsx";
import { TrophyPicture } from "./trophy-picture.tsx";
import { NotNow, OWN_SHELF, Price, UNSEEN, notNow } from "./views.tsx";
import { thingAttr, trophyPage } from "./wiki.tsx";
import { MAIN_FACE } from "./keys.ts";

/** What lies on a tray: a card (`own`: one no fight gives) or a trophy. */
export type TrayThing =
  | { readonly on: "card"; readonly card: CardFaceView; readonly uid: number; readonly own: boolean }
  | { readonly on: "trophy"; readonly relic: string; readonly name: string; readonly text: string };

/** A tray: what lies on it, its price (`full`: struck out, where the tray is at half price), and what buys it whole. */
export type Tray = { readonly id: string; readonly things: readonly TrayThing[]; readonly price: number; readonly full?: number; readonly sold: boolean; readonly k: ActionKey | null };

export const thingName = (t: TrayThing): string => (t.on === "card" ? t.card.name : t.name);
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

/** What a thing on a tray is drawn at: as large as a hatch holds two. */
export function trayThing(hatch: { readonly w: number; readonly h: number }): { readonly w: number; readonly h: number } {
  const w = Math.max(60, Math.min(THING_W, Math.floor((hatch.w - GAP - 2 * BESIDE) / 2), Math.floor((hatch.h - OVER - TAG_IN) / THING_ASPECT)));
  return { w, h: Math.round(w * THING_ASPECT) };
}

/** A tray in each of the machine's `hatches` (machine.tsx `machineInside`), from its window's corner. */
export function TraysIn(props: { readonly trays: readonly Tray[]; readonly o: Observation; readonly window: Rect; readonly hatches: readonly Rect[]; readonly onOver: (tray: string | null) => void; readonly taken: Taken }) {
  return (
    <div data-zone="shop" style={{ position: "absolute", inset: 0 }}>
      {props.trays.map((t, i) => {
        const r = props.hatches[i]!;
        const thing = trayThing(r);
        return (
          <div key={t.id} data-in-hatch="" style={{ position: "absolute", left: r.x - props.window.x, top: r.y - props.window.y, width: r.w, height: r.h + TAG_IN, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
            <TrayForSale t={t} o={props.o} w={thing.w} h={thing.h} onOver={props.onOver} taken={props.taken} />
          </div>
        );
      })}
    </div>
  );
}

/**
 * A tray in its hatch, the whole of it the button that buys it: its two things side by side as they are, its tag over the
 * hatch's rim under them. The first press takes it up, its tag then its BUY; the next buys it. One he cannot pay for has lost its colours, its tag dashed; one bought is gone, and its hatch is dark.
 */
function TrayForSale(props: { readonly t: Tray; readonly o: Observation; readonly w: number; readonly h: number; readonly onOver: (tray: string | null) => void; readonly taken: Taken }) {
  const { t, w, h } = props;
  const [pointed, setOver] = useState(false);
  const up = props.taken.up === t.id, over = pointed || up;
  const n = t.things.length;
  const size = { width: n * w + (n - 1) * GAP, height: h + TAG };
  const short = notNow(t.sold, t.price, props.o.run.gold);
  const why = useTip({ title: trayName(t), line: short });
  if (t.sold) return <SoldTray what={trayName(t)} size={size} />;
  const off = t.k === null;
  const button = (
    <ActionButton actionKey={t.k} reason={short} short={shortOf(t.price, props.o.run.gold)} {...(off ? { tip: why } : {})} control={`tray-${t.id}`} style={{ position: "relative", ...size, padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", display: "block", textAlign: "left", ...(over && !off ? { outline: "none" } : {}) }}>
      <span style={{ position: "absolute", left: 0, top: 0, display: "flex", gap: GAP, borderRadius: "var(--radius-card)", ...(over && !off ? { outline: `3px solid ${PALETTE.pink}`, outlineOffset: 3 } : {}), ...(off ? SHORT : {}) }}>
        {t.things.map((x) => (
          <span key={thingName(x)} data-moved={x.on} style={{ display: "block" }}>
            <ThingOnTray t={x} o={props.o} w={w} h={h} short={off ? short : null} />
          </span>
        ))}
      </span>
      <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: TAG, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
        {up ? <Buy t={t} /> : <Tag t={t} off={off} />}
      </span>
    </ActionButton>
  );
  return (
    <span data-tray={t.id} data-no-sale="" {...(off ? { "data-short": "" } : props.taken.on(t.id))} onPointerEnter={() => (setOver(true), props.onOver(t.id))} onPointerLeave={() => (setOver(false), props.onOver(null))} style={{ display: "inline-flex", flex: "none" }}>
      {off ? <NotNow title={trayName(t)} why={short}>{button}</NotNow> : button}
    </span>
  );
}

/** A tray he cannot pay for: its colours gone and its light down, never seen through. */
export const SHORT: CSSProperties = { filter: "grayscale(0.85) brightness(0.55)" };

/** What the tag of a tray taken up becomes: the button that buys it. The whole tray is that button, so this is its look. */
function Buy(props: { readonly t: Tray }) {
  return (
    <span data-buy="" className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8, height: TAG + 8, marginBottom: -4, padding: "0 16px", boxSizing: "border-box", ...MAIN_FACE, whiteSpace: "nowrap", fontSize: "var(--fs-md)", textTransform: "uppercase" }}>
      BUY <Price n={props.t.price} full={props.t.full} />
    </span>
  );
}

/** The tray's one tag; on a tray with a card only the machine sells, it says so when pointed at. */
function Tag(props: { readonly t: Tray; readonly off: boolean }) {
  const own = useTip(OWN_SHELF, { focusable: false }), only = props.t.things.some((x) => x.on === "card" && x.own);
  return (
    <span data-tag="" {...(only ? { ...own, "data-own-shelf": "" } : {})} style={{ display: "inline-flex", alignItems: "center", gap: 6, height: TAG, padding: "0 10px 0 7px", boxSizing: "border-box", borderRadius: "14px 4px 4px 14px", background: PALETTE.paper, color: PALETTE.ink, border: `2px ${props.off ? "dashed" : "solid"} ${PALETTE.ink}`, whiteSpace: "nowrap" }}>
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
function ThingOnTray(props: { readonly t: TrayThing; readonly o: Observation; readonly w: number; readonly h: number; readonly short: string | null }) {
  const { t, w, h } = props;
  if (t.on === "trophy") return <TrophyFace t={t} w={w} h={h} short={props.short} />;
  return (
    <RaisedFace card={t.card} uid={t.uid} o={props.o} w={w} h={h}>
      <Card face={faceOf(t.card, t.uid, props.o)} w={w} h={h} zone="shop" tips />
    </RaisedFace>
  );
}

const TROPHY_PX = [15, 14, 13, 12, 11] as const;
/** A trophy's name where its face is too small for it at its size, largest first; and the least height of its picture. */
const TROPHY_NAME = [13, 12, 11] as const;
const TROPHY_PIC = 28;

/**
 * How a trophy's face is laid at `w` by `h`: its name's size, its words' largest that leave its picture two fifths of the
 * face, and the picture's height. Neither its name nor its words go under `least`, for which its picture gives them the
 * room, but on a face that cannot hold them so. There the name goes a step down and the words to the largest that hold;
 * where none do, `text` is null, and the face is its name over its picture, its words under the pointer. Regression (seen
 * 2026-12-23): in a window of 1024 by 768 the names of the Shop's trophies lay over their own words.
 */
export function trophyFace(t: { readonly name: string; readonly text: string }, w: number, h: number, least = 0): { readonly name: number; readonly text: number | null; readonly pic: number } {
  const inner = w - 20;
  const under = (name: number): number => h - 22 - wrap(t.name, name, inner, "display").lines * lineH(name);
  const tall = (text: number | null): number => (text === null ? 0 : wrap(t.text, text, inner).lines * lineH(text));
  // As it is drawn: its lines at 1.15 and 1.3, its margins and the gaps between its three parts.
  const holds = (name: number, text: number): boolean => wrap(t.name, name, inner, "display").lines * name * 1.15 + TROPHY_PIC + wrap(t.text, text, inner).lines * text * 1.3 <= h - 24;
  const laid = (name: number, text: number | null) => ({ name, text, pic: Math.max(TROPHY_PIC, Math.min(Math.round(w * 0.62), Math.floor(under(name) - tall(text)))) });
  const name = wrap(t.name, 17, inner, "display").lines === 1 ? 17 : Math.max(15, least);
  const text = Math.max(least, TROPHY_PX.find((px) => tall(px) <= under(name) * 0.6) ?? 11);
  if (holds(name, text)) return laid(name, text);
  const small = TROPHY_NAME.find((px) => wrap(t.name, px, inner, "display").fits) ?? 11;
  return laid(small, TROPHY_PX.find((px) => holds(small, px)) ?? null);
}

/** A trophy drawn as large as the card beside it: its name, its picture, what it does. `short`: why he cannot buy it now. */
export function TrophyFace(props: { readonly t: Extract<TrayThing, { readonly on: "trophy" }>; readonly w: number; readonly h: number; readonly short?: string | null }) {
  const { t, w, h } = props;
  const s = trophyFace(t, w, h, useRead()(0));
  const tip = useTip({ title: t.name, line: `${props.short === undefined || props.short === null ? "" : `${props.short} `}${t.text}` }, { focusable: false });
  return (
    <span {...tip} {...thingAttr(trophyPage(t.relic))} data-trophy-of={t.relic} style={{ width: w, height: h, boxSizing: "border-box", flex: "none", display: "flex", flexDirection: "column", gap: 4, padding: "6px 8px", borderRadius: "var(--radius-card)", background: "var(--card)", color: "var(--on-card)", border: "var(--stroke) solid var(--card-frame)", overflow: "hidden" }}>
      <span className="display" data-trophy-name="" style={{ fontSize: s.name, lineHeight: 1.15, flex: "none" }}>
        {t.name}
      </span>
      <span className="card-window" style={{ position: "relative", height: s.pic, flex: "none", borderRadius: 2, overflow: "hidden", display: "grid", placeItems: "center" }}>
        <TrophyPicture relic={t.relic} side={s.pic} />
      </span>
      {s.text !== null && (
        <span data-words="rules" style={{ flex: 1, minHeight: 0, display: "grid", alignContent: "center", fontSize: s.text, lineHeight: 1.3, textAlign: "center" }}>
          <span>
            <RulesText text={t.text} size={s.text} tips />
          </span>
        </span>
      )}
    </span>
  );
}

// ---- a tray on a phone ------------------------------------------------------------------------------------------------------

/** A tray's name at its largest, and a line of it at 1.15. */
const MINI_NAME = 12, MINI_LINE = 14;
/**
 * A name on a face `w` wide: how large its letters stand, and how high it stands. It breaks between words, or after a hyphen
 * it is written with, and one long word makes its letters smaller (as asked, 2026-12-23). Regression (seen the same day):
 * "UNDER OBSER-VATION" on a tray of the phone's shop, its long word broken at a syllable.
 */
export function miniName(name: string, w: number): { readonly px: number; readonly h: number } {
  const words = name.split(/ |(?<=-)/), room = w - 8;
  const px = Math.min(MINI_NAME, Math.floor((MINI_NAME * 10 * room) / textW(Math.max(...words.map((x) => x.length)), MINI_NAME, "display")) / 10);
  let [lines, used] = [1, 0];
  for (const word of words) {
    const wide = textW(word.length + (used > 0 ? 1 : 0), px, "display");
    [lines, used] = used + wide <= room ? [lines, used + wide] : [lines + 1, textW(word.length, px, "display")];
  }
  return { px, h: Math.ceil((lines * px * MINI_LINE) / MINI_NAME) };
}

/** A thing on a tray too small for its words: its picture over its name. Its words are a tap away, on the tray's sheet. */
export function MiniThing(props: { readonly t: TrayThing; readonly o: Observation; readonly w: number; readonly h: number }) {
  const { t, w, h } = props;
  const face = t.on === "card" ? faceOf(t.card, t.uid, props.o) : null;
  const picture = useCardPicture(t.on === "card" ? (t.card.card as string) : null);
  const title = face?.title ?? thingName(t), name = miniName(title, w);
  const pic = Math.max(0, h - name.h - 8);
  return (
    <span data-mini={t.on} style={{ width: w, height: h, boxSizing: "border-box", flex: "none", display: "flex", flexDirection: "column", padding: 2, borderRadius: 5, background: "var(--card)", color: "var(--on-card)", border: `2px solid ${PALETTE.ink}`, overflow: "hidden" }}>
      {pic >= 16 && (
        <span style={{ height: pic, flex: "none", display: "grid", placeItems: "center", overflow: "hidden", borderRadius: 2, background: face === null ? "transparent" : PALETTE.deep, color: PALETTE.paper }}>
          {t.on === "trophy" ? <TrophyPicture relic={t.relic} side={pic} /> : picture !== null ? <span style={{ width: w - 8, height: pic }}><Art artKey={picture} w={w - 8} h={pic} fit="cover" style={{ objectPosition: liesIn(picture, w - 8, pic) }} /></span> : face?.glyph && <Glyph name={face.glyph} size={Math.min(28, pic - 4)} />}
        </span>
      )}
      <span className="display" style={{ flex: 1, display: "grid", placeItems: "center", fontSize: name.px, lineHeight: MINI_LINE / MINI_NAME, textAlign: "center" }}>
        {title}
      </span>
    </span>
  );
}
