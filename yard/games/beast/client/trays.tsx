// Nan's trays (the owner, 2026-12-22, BRIEF 5.103; own.md "What is for sale"): her lift brings trays up the shaft, two
// things on each, bought whole or not at all, one price tag a tray (core `FenceDef.trays`).

import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import type { CardFaceView, FenceView, Observation } from "../../../packages/core/src/index.ts";
import { andList } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { SOFT_HYPHEN } from "../../../packages/shell/src/ui/card/name.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { LoudOver } from "./fight.tsx";
import { lineH, textW, wrap } from "./phone/rect.tsx";
import { Card } from "./pictured.tsx";
import { RaisedFace } from "./raised.tsx";
import type { Shape } from "./shape.tsx";
import { CHALK, PALETTE } from "./skin.tsx";
import { faceOf } from "./table.tsx";
import { HalfMark, NotNow, OwnCaption, Price, UNSEEN, notNow, small } from "./views.tsx";
import { thingAttr, trophyPage } from "./wiki.tsx";

/** What lies on a tray: a card (`own`: one only she sells) or a trophy. */
export type TrayThing =
  | { readonly on: "card"; readonly card: CardFaceView; readonly uid: number; readonly own: boolean }
  | { readonly on: "trophy"; readonly relic: string; readonly name: string; readonly text: string };

/** A tray: what lies on it, its price (`full`: struck out, where the tray is at half price), and what buys it whole. */
export type Tray = { readonly id: string; readonly things: readonly TrayThing[]; readonly price: number; readonly full?: number; readonly sold: boolean; readonly k: ActionKey | null };

export const thingName = (t: TrayThing): string => (t.on === "card" ? t.card.name : t.name);
/** How many cards a tray puts in his deck. */
export const trayCards = (t: Pick<Tray, "things">): number => t.things.filter((x) => x.on === "card").length;
export const trayName = (t: Pick<Tray, "things">): string => andList(t.things.map(thingName));

/** Every tray on her lift: a trophy's first, then her own cards', then a card for sale alone (a stock with no trays). */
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

// ---- the lift on the desk -----------------------------------------------------------------------------------------------------

/** How many trays stand on a deck of the lift; a tray's steel round its two things, the gap between them, and its rim, where the tag hangs. */
export const DECK_TRAYS = 3;
const PAD = 10;
const GAP = 8;
const RIM = 30;
const TRAY_GAP = 26;
/** The deck's own steel under its trays, the room over them, and the shaft's rails. */
const FLOOR = 10;
const OVER = 20;
const RAIL = 12;
const THING_W = 184;
const THING_ASPECT = 1.44;

/** The decks `trays` trays and the take-out beside them stand on. */
export const decksOf = (trays: number): number => Math.ceil((trays + 1) / DECK_TRAYS);

/** What a thing on a tray is drawn at: as large as the shaft's room holds `decks` of them, less what else stands on the page (`rest`). */
export function trayThing(room: { readonly w: number; readonly h: number }, rest: number, decks: number): { readonly w: number; readonly h: number } {
  const each = (room.h - rest) / decks - 2 * PAD - RIM - FLOOR - OVER;
  const across = (room.w - 2 * RAIL - (DECK_TRAYS + 1) * TRAY_GAP - DECK_TRAYS * (2 * PAD + GAP)) / (2 * DECK_TRAYS);
  const w = Math.max(60, Math.min(THING_W, Math.floor(across), Math.floor(each / THING_ASPECT)));
  return { w, h: Math.round(w * THING_ASPECT) };
}

/** Her lift: the shaft, its cables, and a deck of steel under each row of `decks`. */
export function Lift(props: { readonly decks: readonly ReactNode[] }) {
  const line = `2px solid ${PALETTE.ink}`;
  const rail: CSSProperties = { position: "absolute", top: 0, bottom: 0, width: RAIL, boxSizing: "border-box", background: PALETTE.steel, border: line };
  return (
    <div data-zone="shop" data-lift="" style={{ position: "relative", flex: "none", padding: `0 ${RAIL}px`, background: PALETTE.night, borderRadius: 4 }}>
      {["33%", "67%"].map((x) => (
        <span key={x} aria-hidden="true" style={{ position: "absolute", left: x, top: 0, bottom: 0, width: 4, background: PALETTE.steelDark, borderLeft: `1px solid ${PALETTE.ink}`, borderRight: `1px solid ${PALETTE.ink}` }} />
      ))}
      {props.decks.map((deck, i) => (
        <div key={i} data-deck="" style={{ position: "relative", paddingTop: OVER }}>
          <div className="row" style={{ position: "relative", gap: TRAY_GAP, padding: `0 ${TRAY_GAP}px`, alignItems: "flex-end", justifyContent: "center", flexWrap: "nowrap" }}>
            {deck}
          </div>
          <span aria-hidden="true" style={{ display: "block", position: "relative", height: FLOOR, boxSizing: "border-box", background: PALETTE.steel, border: line, margin: `0 -${RAIL}px` }} />
        </div>
      ))}
      <span aria-hidden="true" style={{ ...rail, left: 0 }} />
      <span aria-hidden="true" style={{ ...rail, right: 0 }} />
    </div>
  );
}

/**
 * A tray on her lift, the whole of it the button that buys it: its two things side by side as they are, its tag on the
 * rim. One he cannot pay for has lost its colours, its tag dashed; one bought stands empty, SOLD chalked on it.
 */
export function TrayForSale(props: { readonly t: Tray; readonly o: Observation; readonly w: number; readonly h: number; readonly onOver: (tray: string | null) => void }) {
  const { t, w, h } = props;
  const [over, setOver] = useState(false);
  const n = t.things.length;
  const size = { width: n * w + (n - 1) * GAP + 2 * PAD, height: h + 2 * PAD + RIM };
  const short = notNow(t.sold, t.price, props.o.run.gold);
  const why = useTip({ title: trayName(t), line: short });
  const steel: CSSProperties = { position: "absolute", inset: 0, boxSizing: "border-box", borderRadius: 12, background: PALETTE.steelDark, border: `2px solid ${PALETTE.ink}` };
  const rim = <span aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: RIM, boxSizing: "border-box", background: PALETTE.steel, border: `2px solid ${PALETTE.ink}`, borderRadius: "4px 4px 12px 12px" }} />;
  if (t.sold)
    return (
      <SoldTray what={trayName(t)} size={size}>
        <span aria-hidden="true" style={steel} />
        {rim}
      </SoldTray>
    );
  const off = t.k === null;
  const button = (
    <ActionButton actionKey={t.k} reason={short} {...(off ? { tip: why } : {})} control={`tray-${t.id}`} style={{ position: "relative", ...size, padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", display: "block", textAlign: "left" }}>
      <span style={{ position: "absolute", inset: 0, ...(off ? SHORT : {}) }}>
        <span aria-hidden="true" style={{ ...steel, ...(over && !off ? { outline: `3px solid ${PALETTE.pink}`, outlineOffset: 1 } : {}) }} />
        {rim}
        <span style={{ position: "absolute", left: PAD, top: PAD, display: "flex", gap: GAP }}>
          {t.things.map((x) => (
            <ThingOnTray key={thingName(x)} t={x} o={props.o} w={w} h={h} short={off ? short : null} />
          ))}
        </span>
        {t.things.some((x) => x.on === "card" && x.own) && (
          <span style={{ position: "absolute", left: PAD, bottom: 4, color: PALETTE.ink }}>
            <OwnCaption />
          </span>
        )}
      </span>
      <Tag t={t} off={off} />
      {t.full !== undefined && <HalfMark />}
    </ActionButton>
  );
  return (
    <span data-tray={t.id} {...(off ? { "data-short": "" } : {})} onPointerEnter={() => (setOver(true), props.onOver(t.id))} onPointerLeave={() => (setOver(false), props.onOver(null))} style={{ display: "inline-flex", flex: "none" }}>
      {off ? <NotNow title={trayName(t)} why={short}>{button}</NotNow> : button}
    </span>
  );
}

/** A tray he cannot pay for: its colours gone and its light down, never seen through (the lift's cables stand behind it). */
export const SHORT: CSSProperties = { filter: "grayscale(0.85) brightness(0.55)" };

/** The tray's one tag, hung over its rim. */
function Tag(props: { readonly t: Tray; readonly off: boolean }) {
  return (
    <span data-tag="" style={{ position: "absolute", left: "50%", bottom: 1, transform: "translateX(-50%) rotate(-2deg)", display: "inline-flex", alignItems: "center", gap: 6, height: 28, padding: "0 10px 0 7px", boxSizing: "border-box", borderRadius: "14px 4px 4px 14px", background: PALETTE.paper, color: PALETTE.ink, border: `2px ${props.off ? "dashed" : "solid"} ${PALETTE.ink}`, whiteSpace: "nowrap" }}>
      <span aria-hidden="true" style={{ width: 7, height: 7, borderRadius: "50%", background: PALETTE.steelDark, border: `1.5px solid ${PALETTE.ink}` }} />
      <span>
        <span style={UNSEEN}>{` ${trayName(props.t)}`}</span>
        <Price n={props.t.price} full={props.t.full} />
      </span>
    </span>
  );
}

function SoldTray(props: { readonly what: string; readonly size: { readonly width: number; readonly height: number }; readonly children: ReactNode }) {
  const tip = useTip({ title: `${props.what}: sold`, line: "You bought the tray. Both are yours now." });
  return (
    <span {...tip} data-sold="" role="img" aria-label={`${props.what}: sold`} style={{ position: "relative", flex: "none", ...props.size }}>
      {props.children}
      <span className="display" style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: RIM, display: "grid", placeItems: "center", color: CHALK, fontSize: "var(--fs-lg)" }}>
        Sold
      </span>
    </span>
  );
}

/** A thing as it lies on a tray: a card's whole face, or a trophy's. */
function ThingOnTray(props: { readonly t: TrayThing; readonly o: Observation; readonly w: number; readonly h: number; readonly short: string | null }) {
  const { t, w, h } = props;
  if (t.on === "trophy") return <TrophyFace t={t} w={w} h={h} short={props.short} />;
  const face = faceOf(t.card, t.uid, props.o);
  return (
    <RaisedFace card={t.card} uid={t.uid} o={props.o} w={w} h={h}>
      <LoudOver face={small(face, w)} w={w} h={h}>
        <Card face={small(face, w)} w={w} h={h} zone="shop" tips />
      </LoudOver>
    </RaisedFace>
  );
}

const TROPHY_PX = [15, 14, 13, 12, 11] as const;

/** How a trophy's face is laid at `w` by `h`: its name's size, its words' largest that leave its picture two fifths of the face, and the picture's height. */
export function trophyFace(t: { readonly name: string; readonly text: string }, w: number, h: number): { readonly name: number; readonly text: number; readonly pic: number } {
  const inner = w - 20;
  const name = wrap(t.name, 17, inner, "display").lines === 1 ? 17 : 15;
  const room = h - 22 - wrap(t.name, name, inner, "display").lines * lineH(name);
  const tall = (px: number): number => wrap(t.text, px, inner).lines * lineH(px);
  const text = TROPHY_PX.find((px) => tall(px) <= room * 0.6) ?? 11;
  return { name, text, pic: Math.max(28, Math.min(Math.round(w * 0.62), Math.floor(room - tall(text)))) };
}

/** A trophy drawn as large as the card beside it: its name, its picture, what it does. `short`: why he cannot buy it now. */
export function TrophyFace(props: { readonly t: Extract<TrayThing, { readonly on: "trophy" }>; readonly w: number; readonly h: number; readonly short?: string | null }) {
  const { t, w, h } = props;
  const s = trophyFace(t, w, h);
  const tip = useTip({ title: t.name, line: `${props.short === undefined || props.short === null ? "" : `${props.short} `}${t.text}` }, { focusable: false });
  return (
    <span {...tip} {...thingAttr(trophyPage(t.relic))} data-trophy-of={t.relic} style={{ width: w, height: h, boxSizing: "border-box", flex: "none", display: "flex", flexDirection: "column", gap: 4, padding: "6px 8px", borderRadius: "var(--radius-card)", background: "var(--card)", color: "var(--on-card)", border: "var(--stroke) solid var(--card-frame)", overflow: "hidden" }}>
      <span className="display" data-trophy-name="" style={{ fontSize: s.name, lineHeight: 1.15, flex: "none" }}>
        {t.name}
      </span>
      <span className="card-window" style={{ position: "relative", height: s.pic, flex: "none", borderRadius: 2, overflow: "hidden", display: "grid", placeItems: "center" }}>
        <span style={{ width: s.pic, height: s.pic }}>
          <Art artKey={`relic/${t.relic}`} w={s.pic} h={s.pic} fit="contain" />
        </span>
      </span>
      <span data-words="rules" style={{ flex: 1, minHeight: 0, display: "grid", alignContent: "center", fontSize: s.text, lineHeight: 1.3, textAlign: "center" }}>
        <span>
          <RulesText text={t.text} size={s.text} tips />
        </span>
      </span>
    </span>
  );
}

// ---- a tray on a phone ------------------------------------------------------------------------------------------------------

/**
 * A long word's pieces, each opening on the consonants of its syllable (SUR-PRISE!, CARD-BOARD, BLACK-OUT), three letters
 * or more on either side, or two before the first where there is no other place (AU-DIENCE). The shell's `syllables` leaves a word whole where two consonants open the syllable, and a
 * tray's names stand in half a card's width.
 */
const OPENS = /^(?:[bcdfgp][lr]|tr|[cpst]h|s[pt])$/i;
const pieces = (word: string): readonly string[] =>
  word.split(/(?<=-)/).flatMap((part) => {
    const letters = (x: string): number => x.replace(/[^a-z]/gi, "").length;
    const vowel = (x: string | undefined): boolean => x !== undefined && /[aeiouy]/i.test(x);
    const cuts: number[] = [];
    let early = 0;
    for (let i = 1; i < part.length && letters(part) >= 7; i++) {
      if (!vowel(part[i]) || vowel(part[i - 1]) || letters(part[i - 1]!) === 0) continue;
      const two = part.slice(i - 2, i).toLowerCase();
      const at = two === "ck" ? i : OPENS.test(two) ? i - 2 : i - 1;
      if (letters(part.slice(at)) < 3) continue;
      if (letters(part.slice(0, at)) >= 3) cuts.push(at);
      else if (at === 2) early = at;
    }
    if (cuts.length === 0 && early > 0) cuts.push(early);
    return [0, ...cuts].map((from, k) => part.slice(from, cuts[k] ?? part.length));
  });

/** A line of a tray's name, 12 px drawn at 1.15. */
const MINI_LINE = 14;
/** A name on a face `w` wide at 12 px: its long words broken at their syllables, how high it stands, and whether every piece fits a line. */
export function miniName(name: string, w: number): { readonly words: string; readonly h: number; readonly fits: boolean } {
  const words = name.split(" ").map(pieces);
  const long = (x: string): number => textW(x.length, 12, "display");
  let [lines, used] = [1, 0];
  for (const word of words)
    for (const [i, piece] of word.entries()) {
      const wide = long(i === 0 && used > 0 ? ` ${piece}` : piece);
      [lines, used] = used + wide <= w - 8 ? [lines, used + wide] : [lines + 1, long(piece)];
    }
  return { words: words.map((x) => x.reduce((said, piece) => said + (said.endsWith("-") ? "" : SOFT_HYPHEN) + piece)).join(" "), h: lines * MINI_LINE, fits: words.flat().every((x) => long(x) <= w - 8) };
}

/** A thing on a tray too small for its words: its picture over its name. Its words are a tap away, on the tray's sheet. */
export function MiniThing(props: { readonly t: TrayThing; readonly o: Observation; readonly w: number; readonly h: number }) {
  const { t, w, h } = props;
  const face = t.on === "card" ? faceOf(t.card, t.uid, props.o) : null;
  const name = miniName(face?.title ?? thingName(t), w);
  const pic = Math.max(0, h - name.h - 8);
  return (
    <span data-mini={t.on} style={{ width: w, height: h, boxSizing: "border-box", flex: "none", display: "flex", flexDirection: "column", padding: 2, borderRadius: 5, background: "var(--card)", color: "var(--on-card)", border: `2px solid ${PALETTE.ink}`, overflow: "hidden" }}>
      {pic >= 16 && (
        <span style={{ height: pic, flex: "none", display: "grid", placeItems: "center", overflow: "hidden", borderRadius: 2, background: face === null ? "transparent" : PALETTE.deep, color: PALETTE.paper }}>
          {t.on === "trophy" ? <span style={{ width: pic, height: pic }}><Art artKey={`relic/${t.relic}`} w={pic} h={pic} fit="contain" /></span> : face?.art ? <span style={{ width: w - 8, height: pic }}><Art artKey={face.art} w={w - 8} h={pic} fit="cover" /></span> : face?.glyph && <Glyph name={face.glyph} size={Math.min(28, pic - 4)} />}
        </span>
      )}
      <span className="display" style={{ flex: 1, display: "grid", placeItems: "center", fontSize: 12, lineHeight: `${MINI_LINE}px`, textAlign: "center", hyphens: "manual" }}>
        {name.words}
      </span>
    </span>
  );
}
