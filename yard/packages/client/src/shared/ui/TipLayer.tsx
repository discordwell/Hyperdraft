// Draws the explanations open (Tip.tsx `Tips.chain`): one of a thing or a word on the page, above its anchor, and held,
// those opened inside it, each beside the one before; on a phone the deepest alone, with a way back.
//
// The owner, 2026-12-19: "you basically can do like a whole lil nested menu (not infinite recursive forever; a click once
// you're inside the menu takes you to the wiki)."

import type { CSSProperties, ReactNode } from "react";
import { useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CardFaceView } from "@yard/core";
import type { CompiledTerm } from "../../../../wiki/src/registry.ts";
import { ExplainContext, HOLD_KEY } from "../../../../shell/src/ui/explain.ts";
import { StoreContext } from "../app/context.tsx";
import type { InputKind } from "../app/input.ts";
import { useInputKind } from "../app/input.ts";
import { PHONE, useForm } from "../layout/phone.ts";
import { skin } from "../theme/skin.ts";
import { useTextFactor } from "../theme/text.ts";
import { cardsLeft, printedCard } from "../wiki/pages.ts";
import { TERMS, cardTerms, termPage, termsIn, useTerms, wordRead } from "../wiki/terms.ts";
import { Card } from "./card/Card.tsx";
import { installCardCss } from "./card/style.ts";
import { cardName, ruleOf, upgradeOf } from "./card/words.ts";
import type { Open, TipWords } from "./Tip.tsx";
import { TIP_ID, pageOf, tips } from "./Tip.tsx";
import { TipTerm, Words } from "./Words.tsx";

installCardCss();

/** The gap between an explanation and its anchor, and its widest. */
const GAP = 8;
const WIDTH = 300;
/** Beside a card's faces, the column of its words. */
const COLUMN = 240;
/** The larger side of the desk's faces against the hand's; on a phone they take the height there is, up to `PHONE_FACE`. */
const DESK_FACE = 1.3;
const PHONE_FACE = 1.2;

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
type Size = { readonly w: number; readonly h: number };
/** The page an explanation stands on, and the widest its words are set there: `WIDTH` as it is, more where he has the words larger. */
type Room = Size & { readonly words?: number };
type At = { readonly x: number; readonly y: number };
const meets = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** A card of the hand, a phone's tab and its raised face: what a play aims at stands above it. */
const IN_HAND = "[data-hand-uid], [data-raised]";

/**
 * Where an explanation `tip` big stands for its anchor in a box `room` big, never past the box's edges: above it, centred,
 * when there is room, else below; where it fits neither, or where its words ask (`TipWords.side`) or it is a hand card's
 * (`beside`: above the hand stand the enemies), at its side where a side has the room. A card he has up lies in the place he
 * points at (`lies`, DragLayer.tsx): beside the two of them, where it would cover that.
 */
export function placeTip(anchor: Box, tip: Size, room: Size, want: { readonly beside?: boolean | undefined; readonly lies?: Box | undefined } = {}): At {
  if (want.lies !== undefined) {
    const at = placeTip(anchor, tip, room, { beside: want.beside });
    if (!meets({ ...at, ...tip }, want.lies)) return at;
    const [x, y] = [Math.min(anchor.x, want.lies.x), Math.min(anchor.y, want.lies.y)];
    const both = { x, y, w: Math.max(anchor.x + anchor.w, want.lies.x + want.lies.w) - x, h: Math.max(anchor.y + anchor.h, want.lies.y + want.lies.h) - y };
    return placeTip(both, tip, room, { beside: true });
  }
  const inX = (x: number) => Math.max(GAP, Math.min(room.w - tip.w - GAP, x));
  const inY = (y: number) => Math.max(GAP, Math.min(room.h - tip.h - GAP, y));
  const above = anchor.y - GAP - tip.h;
  const below = anchor.y + anchor.h + GAP;
  const fitsBelow = below + tip.h <= room.h - GAP;
  if (want.beside === true || (above < GAP && !fitsBelow)) {
    const right = anchor.x + anchor.w + GAP;
    const left = anchor.x - GAP - tip.w;
    const x = right + tip.w <= room.w - GAP ? right : left >= GAP ? left : null;
    if (x !== null) return { x, y: inY(want.beside === true ? anchor.y : anchor.y + anchor.h / 2 - tip.h / 2) };
  }
  return { x: inX(anchor.x + anchor.w / 2 - tip.w / 2), y: above >= GAP ? above : inY(below) };
}

/** From this many cards on the hand's ends have no room for words: they stand over the card. */
const FULL_ROW = 6;
/** The narrowest column a card's words are set in at the row's end. */
const ROW_COLUMN = 190;

/** The hand as the page draws it: every card's box, the panels at its two ends, and what of each foe is on the page: his figure, his plate, his moves. */
type Row = { readonly cards: readonly Box[]; readonly from: number; readonly to: number; readonly foes: readonly Box[] };
/**
 * Where the card of the hand that stands up will stand, though it is still on its way there (HandCard.tsx `data-stands`).
 * Regression (a picture of ten cards, 2026-12-23): its words were placed as it began to rise, and lay on its name and cost.
 */
export function standsAt(card: Element): Box | null {
  const [x, y, w, h] = (card.getAttribute("data-stands") ?? "").split(" ").map(Number);
  return x === undefined || y === undefined || w === undefined || h === undefined ? null : { x, y, w, h };
}
/** What a card of the hand is played at. */
const FOES = "[data-enemy-hit], [data-enemy-uid], [data-intent-of]";
/** Whose bar and statuses are read as a turn is weighed. */
const BARS = "[data-enemy-uid], [data-region=player-plate]";

/**
 * Where the words of a card of the hand stand, and how wide they are set: beside the row, at the end nearer to the card
 * that has the room, else over the card. They never lie on another card, nor on a foe where there is room before the first.
 */
export function placeByRow(card: Box, row: Row, sized: (maxWidth: number) => Size, room: Room): At {
  const widest = room.words ?? WIDTH;
  const inX = (x: number, w: number) => Math.max(GAP, Math.min(room.w - w - GAP, x));
  const left = Math.min(card.x, ...row.cards.map((c) => c.x)) - GAP;
  const right = Math.max(card.x + card.w, ...row.cards.map((c) => c.x + c.w)) + GAP;
  const ends = [
    { room: left - row.from - GAP, x: (w: number) => left - w, far: card.x + card.w / 2 - left },
    { room: row.to - GAP - right, x: () => right, far: right - card.x - card.w / 2 },
  ].sort((a, b) => a.far - b.far);
  const end = row.cards.length < FULL_ROW ? ends.find((e) => e.room >= ROW_COLUMN) : undefined;
  if (end !== undefined) {
    const tip = sized(Math.min(widest, end.room));
    const foot = Math.max(...row.cards.map((c) => c.y + c.h));
    return { x: end.x(tip.w), y: Math.max(GAP, foot - Math.max(tip.h, Math.min(...row.cards.map((c) => c.h)))) };
  }
  const tip = sized(widest);
  const over = { x: inX(card.x + card.w / 2 - tip.w / 2, tip.w), y: Math.max(GAP, card.y - GAP - tip.h) };
  const onFoe = (at: At): boolean => row.foes.some((f) => meets({ ...at, ...tip }, f));
  const before = { ...over, x: inX(Math.min(...row.foes.map((f) => f.x)) - GAP - tip.w, tip.w) };
  return onFoe(over) && !onFoe(before) ? before : over;
}

/**
 * Where the words of a thing stand that lies in a row of others to choose from (`others`), those of a word on it too: under
 * it, no wider than it is, else at the row's end nearer to it that has the room, and never on another of them.
 * Regression (a reviewer's film, 2026-12-23): they lay whole on the next card just as he compared the three.
 */
export function placeByOffers(one: Box, others: readonly Box[], sized: (maxWidth: number) => Size, room: Room): At {
  const widest = room.words ?? WIDTH;
  const tip = sized(Math.min(widest, one.w));
  const at = { x: Math.max(GAP, Math.min(room.w - tip.w - GAP, one.x + (one.w - tip.w) / 2)), y: one.y + one.h + GAP };
  if (at.y + tip.h <= room.h - GAP && !others.some((o) => meets({ ...at, ...tip }, o))) return at;
  const left = Math.min(one.x, ...others.map((o) => o.x)) - GAP;
  const right = Math.max(one.x + one.w, ...others.map((o) => o.x + o.w)) + GAP;
  const ends = [
    { room: left - GAP, x: (w: number) => left - w, far: one.x - left },
    { room: room.w - GAP - right, x: () => right, far: right - one.x - one.w },
  ].sort((a, b) => a.far - b.far);
  const end = ends.find((e) => e.room >= ROW_COLUMN);
  if (end === undefined) return { ...at, y: Math.max(GAP, Math.min(at.y, room.h - GAP - tip.h)) };
  const beside = sized(Math.min(widest, end.room));
  return { x: end.x(beside.w), y: Math.max(GAP, Math.min(room.h - GAP - beside.h, one.y)) };
}

/**
 * Where the words of END TURN stand: over it, set wider where they would else reach up to somebody's bar (`bars`), and
 * where even that is not enough, as on a phone, over all the bars: the hand he weighs lies open too.
 */
export function placeUnderBars(button: Box, bars: readonly Box[], sized: (maxWidth: number) => Size, room: Room): At {
  const widest = room.words ?? WIDTH;
  for (const w of [widest, 1.4 * widest, 1.8 * widest]) {
    const tip = sized(w);
    const at = placeTip(button, tip, room);
    if (!bars.some((b) => meets({ ...at, ...tip }, b))) return at;
  }
  const tip = sized(1.8 * widest);
  return { x: Math.max(GAP, Math.min(room.w - GAP, button.x + button.w) - tip.w), y: Math.max(GAP, Math.min(...bars.map((b) => b.y)) - GAP - tip.h) };
}

/**
 * Where the explanation of a word on a card of a list stands: over none of the list, in the large card's place beside it
 * (`beside`, run/CardRoom.tsx), under that card (`large`), or over it where there is more room.
 */
export function placeInRoom(beside: Box, large: Box, tip: Size, room: Size): At {
  const under = large.y + large.h + GAP;
  const x = Math.max(GAP, Math.min(room.w - tip.w - GAP, beside.x + (beside.w - tip.w) / 2));
  const y = beside.y + beside.h - large.y - large.h >= large.y - beside.y ? under : large.y - GAP - tip.h;
  return { x, y: Math.max(GAP, Math.min(room.h - tip.h - GAP, y)) };
}

/**
 * Where an explanation opened inside another stands: beside the one it opened from (`prev`), level with the word that
 * opened it (`word`), so neither covers the other where the box allows: right, then left, then below, then above. Where
 * every side covers one before it (`clear`), the first that leaves the word in sight.
 */
export function placeBeside(prev: Box, word: Box, tip: Size, room: Size, clear: readonly Box[] = []): At {
  const inX = (x: number) => Math.max(GAP, Math.min(room.w - tip.w - GAP, x));
  const inY = (y: number) => Math.max(GAP, Math.min(room.h - tip.h - GAP, y));
  const level = word.y - 7;
  const sides = [
    { x: prev.x + prev.w + GAP, y: level },
    { x: prev.x - GAP - tip.w, y: level },
    { x: word.x, y: prev.y + prev.h + GAP },
    { x: word.x, y: prev.y - GAP - tip.h },
  ].map((p) => ({ x: inX(p.x), y: inY(p.y) }));
  const covers = (p: At, b: Box) => meets({ ...p, ...tip }, b);
  return sides.find((p) => !covers(p, word) && !clear.some((c) => covers(p, c))) ?? sides.find((p) => !covers(p, word)) ?? sides[0]!;
}

/** A held explanation's mark: a pin, so a player learns it stays. */
function PinMark() {
  return (
    <svg data-held-mark="" role="img" aria-label="Held" width="14" height="14" viewBox="0 0 14 14" style={{ flex: "none", marginTop: 4 }}>
      <path d="M5 1h4l-.5 4 2.5 2.5H3L5.5 5zM7 7.5V13" style={{ fill: "currentColor", stroke: "currentColor", strokeWidth: 1.2, strokeLinejoin: "round" }} />
    </svg>
  );
}

const termOf = (el: HTMLElement | undefined): string | undefined => (typeof el?.getAttribute === "function" ? (el.getAttribute("data-term") ?? undefined) : undefined);

/** Each term of some rules text once, in the order it says them. */
const termsOnce = (text: string): readonly CompiledTerm[] => [...new Set(termsIn(text).map((h) => h.term))];

/** The face an explanation's anchor draws, or null: a hand card's own, an offer's, the upgraded face of a Study slot. */
const faceAt = (anchor: HTMLElement): HTMLElement | null => (typeof anchor.querySelector !== "function" ? null : anchor.matches(FACE) ? anchor : anchor.querySelector<HTMLElement>(FACE));
const FACE = ".enc-card, .face";

/** The line over the card another leaves in your deck, in px. */
const LEAVES = 20;

/** How long a word's meaning stands before him to be counted as read. */
const READ_MS = 1000;

/**
 * A card's part of its explanation: what each word of its text means and, held, its upgrade as the card it becomes, what
 * changes marked on it; beside it the card as it is now, where the explanation's anchor does not draw that itself (a
 * pill of a list, a Study slot, whose face is the upgraded one).
 *
 * The owner, 2026-12-06, BRIEF 5.9: "when I right-click on a card, I should be able to see the upgraded version or what it
 * would look like upgraded"; 2026-12-19: "right clicking on a card selection should show upgrades".
 */
function CardPart(props: { readonly face: CardFaceView; readonly mark: TipWords["mark"]; readonly marks: readonly string[]; readonly only: readonly string[] | null | undefined; readonly held: boolean; readonly anchor: HTMLElement; readonly phone: boolean; readonly room: number; readonly line: ReactNode; readonly wiki: ReactNode }) {
  const store = useContext(StoreContext), larger = useTextFactor();
  const { now, up: better } = upgradeOf(props.face);
  // A card whose better self says and gives the same is shown once.
  const up = better !== null && better.text === now.text && better.cost === now.cost && better.symbols.join() === now.symbols.join() ? null : better;
  const { w, h } = skin.card.wide;
  const drawn = faceAt(props.anchor);
  const seen = drawn !== null && drawn.hasAttribute("data-upgraded") === props.face.upgraded;
  // On the desk never smaller than the face it explains (an offer's is drawn 1.6 times the hand's).
  const k = props.phone ? Math.min(PHONE_FACE, props.room / h) : Math.max(DESK_FACE, drawn === null ? 0 : Number.parseFloat(getComputedStyle(drawn).getPropertyValue("--face-k")) || 0);
  const shown = up ?? now;
  const marked = props.marks.map((id) => TERMS.byId.get(id)).filter((t): t is CompiledTerm => t !== undefined);
  // The upgraded card is drawn only when held, and its words are explained only beside it.
  const all = [...new Set([...marked, ...cardTerms({ type: now.type, text: `${now.text}\n${props.held ? shown.text : ""}\n${ruleOf(props.face)}` })])];
  const brief = props.only !== undefined && !props.held;
  const words = brief ? all.filter((t) => props.only?.includes(t.id)) : all;
  // What has stood here long enough to be read is known from then on (wiki/terms.ts `newTerms`): marked as it goes, for a
  // word known while it is being read would take its own meaning away.
  const said = words.map((t) => t.id).join(" ");
  useEffect(() => {
    const since = performance.now();
    return () => {
      if (store === null || said === "" || performance.now() - since < READ_MS) return;
      for (const id of said.split(" ")) store.markTaught(wordRead(id));
    };
  }, [said, store]);
  const means = (words.length > 0 || props.mark !== undefined) && (
    <div className="col" data-definitions="true" style={{ gap: 4, marginTop: brief ? 0 : 6 }}>
      {props.mark !== undefined && (
        <div data-room-mark="" style={{ fontSize: "var(--fs-sm)", lineHeight: 1.3 }}>
          <span className="display kw-name">{props.mark.title}</span> <Words text={props.mark.line} />
        </div>
      )}
      {words.map((t) => (
        <div key={t.id} style={{ fontSize: "var(--fs-sm)", lineHeight: 1.3 }}>
          <TipTerm text={t.name} term={t} className="display kw-name" /> <Words text={t.short} not={t.id} />
        </div>
      ))}
    </div>
  );
  const act = store?.getSnapshot().obs?.run.act ?? 1;
  // What it leaves in your deck is what you weigh before you play it, so it is drawn, not named.
  const left = cardsLeft(props.face.card).map(printedCard).filter((f) => f !== null);
  const leaves = left.length > 0 && (
    <div data-leaves="" style={{ marginTop: 8 }}>
      <div style={{ fontSize: "var(--fs-sm)", marginBottom: 4 }}>It leaves this in your deck:</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {left.map((f) => (
          <div key={f.card} data-leaves-card={f.card} style={{ position: "relative", width: w, height: h }}>
            <Card face={f} act={act} w={w} h={h} tip={false} />
          </div>
        ))}
      </div>
    </div>
  );
  if (!props.held || store === null)
    return (
      <>
        {props.line}
        {means}
        {leaves}
      </>
    );
  const face = (f: CardFaceView, was?: CardFaceView, at = k) => (
    <div style={{ position: "relative", width: Math.round(w * at), height: Math.round(h * at), flex: "none" }}>
      <div style={{ position: "absolute", left: 0, top: 0, transform: `scale(${at})`, transformOrigin: "0 0" }}>
        <Card face={f} was={was} act={act} w={w} h={h} tips tip={false} textFloor={props.phone ? PHONE.rules / at : undefined} scale={at} />
      </div>
    </div>
  );
  // The price of the one that has no better self stands where that would, beside it. Regression (a first player on a phone,
  // 2026-12-24): Sign It stood beside Sign It+, word for word the same, and the paper it leaves was under the window's edge.
  const price = up === null && left.length === 1 ? left[0]! : null;
  return (
    <div data-explain-card={props.face.card} style={{ display: "flex", gap: 12, alignItems: "flex-start", marginTop: 4 }}>
      {(up !== null || !seen || price !== null) && (
        <div data-upgrades={up === null ? undefined : ""} data-upgrade-faces="" style={{ display: "flex", gap: 10, alignItems: "center", flex: "none" }}>
          {!seen && face(now)}
          {up !== null && (
            <div data-upgrade={1} role="group" aria-label={`${cardName(up)}, upgraded`}>
              {face(up, now)}
            </div>
          )}
          {price !== null && (
            <div data-leaves="" data-leaves-card={price.card}>
              <div style={{ fontSize: "var(--fs-sm)", lineHeight: `${LEAVES}px`, height: LEAVES }}>It leaves this in your deck:</div>
              {face(price, undefined, k - LEAVES / h)}
            </div>
          )}
        </div>
      )}
      <div style={{ width: COLUMN * larger, minWidth: 0 }}>
        {props.line}
        {better === null && (
          <div data-upgrades-none="" style={{ fontSize: "var(--fs-sm)", fontStyle: "italic", marginTop: 4 }}>
            {props.face.upgraded ? "Already upgraded." : "It has no upgrade."}
          </div>
        )}
        {means}
        {price === null && leaves}
        {props.wiki}
      </div>
    </div>
  );
}

/**
 * The terms a held explanation lists under its words, each a way in: those marked in what it opened for (a step's tile),
 * and for a finger those of its own words too, each a tap's size (its words' own marks are a line high).
 */
function MoreTerms(props: { readonly from: HTMLElement | undefined; readonly said: string; readonly own: string | null; readonly finger: boolean }) {
  const said = new Set(termsOnce(props.said).map((t) => t.id));
  const marked = typeof props.from?.querySelectorAll === "function" ? [...props.from.querySelectorAll("[data-term]")].map((el) => el.getAttribute("data-term") ?? "") : [];
  const ids = [...new Set([...(props.finger ? said : []), ...marked.filter((id) => props.finger || !said.has(id))])].filter((id) => termPage(id) !== props.own);
  const terms = ids.map((id) => TERMS.byId.get(id)).filter((t): t is CompiledTerm => t !== undefined);
  if (terms.length === 0) return null;
  return (
    <div data-tip-terms="" style={{ marginTop: 6, display: "flex", flexWrap: "wrap", gap: 6 }}>
      {terms.map((t) => (
        <TipTerm key={t.id} text={t.name} term={t} className={props.finger ? "kw-chip kw-tap" : "kw-chip"} />
      ))}
    </div>
  );
}

/** One explanation of the chain: its words with their terms marked and, held, its mark, its close mark, its way to the wiki. */
function Explanation(props: { readonly open: Open; readonly place: At | null; readonly box: (el: HTMLDivElement | null) => void; readonly phone: boolean; readonly height: number; readonly input: InputKind; readonly back: boolean; readonly closes: boolean }) {
  const { open: o, phone } = props;
  const { words, depth, pinned: held } = o;
  // A finger's explanation has its controls a finger wide (on the phone form a design px is a CSS px).
  const finger = phone || props.input === "touch" || o.by === "touch";
  const tap = finger ? PHONE.tap : 28;
  const page = held ? pageOf(words) : null;
  const anchor = o.from ?? o.el;
  const card = depth === 1 ? words.card : undefined;
  const by = useRef(""), larger = useTextFactor();
  const button: CSSProperties = { flex: "none", minWidth: tap, minHeight: tap, padding: 0 };
  const widest = card !== undefined && held ? undefined : `${(words.width ?? WIDTH) * larger}px`;
  const style: CSSProperties = {
    position: "absolute",
    left: props.place?.x ?? 0,
    top: props.place?.y ?? 0,
    visibility: props.place !== null ? "visible" : "hidden",
    maxWidth: widest,
    padding: "7px 10px",
    zIndex: "var(--z-tip)",
    pointerEvents: "none",
    border: "var(--stroke) solid var(--ink)",
    borderRadius: "var(--radius)",
    boxShadow: "var(--shadow-hard)",
    textAlign: "left",
    textTransform: "none",
    // Held: touchable and scrolling inside, never past the box's edges, with a firmer edge.
    ...(held
      ? { pointerEvents: "auto", width: "max-content", maxWidth: `min(${widest ?? "100%"}, calc(100% - ${2 * GAP}px))`, maxHeight: `calc(100% - ${2 * GAP}px)`, overflowY: "auto", overscrollBehavior: "contain", touchAction: "pan-y", outline: "2px solid var(--spot)", outlineOffset: 0 }
      : {}),
  };
  const title = words.title !== "" && (
    <div className="display" style={{ fontSize: "var(--fs-lg)", letterSpacing: "var(--track-display)", lineHeight: 1.05, textTransform: "uppercase", ...(held ? { flex: 1, minWidth: 0, paddingTop: finger ? 6 : 2 } : {}) }}>
      {words.title}
    </div>
  );
  // Beside others to compare it says what is new on this one, and not what its face says already.
  const brief = words.only !== undefined && !held;
  const said = brief ? "" : [words.line, held ? "" : (words.press ?? "")].filter((x) => x !== "").join(" ");
  const line = (said !== "" || words.key !== undefined) && (
    <div style={words.large === true ? { fontSize: "calc(var(--fs-md) * 1.25)", lineHeight: 1.4, whiteSpace: "pre-line" } : { fontSize: "var(--fs-sm)", lineHeight: "var(--lh-body)" }}>
      {words.story === true ? said : <Words text={said} not={termOf(anchor)} />}
      {words.key !== undefined && (
        <span className="keycap" data-tip-key={words.key} style={{ marginLeft: 6, verticalAlign: "middle" }}>
          {words.key}
        </span>
      )}
    </div>
  );
  // At the foot of what is shown, however far the words over it run: on a phone a card's five words ran it out of sight.
  // `bottom: 0` is where it lies by itself: any more lifts it, and the paper round it, onto the words' plates over it. The paper under it goes
  // down to the panel's edge. Regression (a new player, 2026-12-28): the tips of the next line's letters stood out under it.
  const wiki = page !== null && (
    <button type="button" data-tip-wiki={page} onClick={() => tips.wiki(page)} style={{ display: "block", width: "100%", minHeight: tap, marginTop: 10, position: "sticky", bottom: 0, boxShadow: "0 0 0 5px var(--paper), 0 10px 0 5px var(--paper)" }}>
      WIKI
    </button>
  );
  return (
    <div
      ref={props.box}
      id={depth === 1 ? TIP_ID : `${TIP_ID}-${depth}`}
      role="tooltip"
      className="paper"
      data-explain={depth}
      data-tip-open={words.title}
      data-pinned={held ? "true" : undefined}
      data-explain-page={page ?? undefined}
      style={style}
      onPointerEnter={(e) => e.pointerType === "mouse" && tips.at(depth)}
      onPointerLeave={(e) => e.pointerType === "mouse" && tips.at(1)}
      onPointerDown={(e) => {
        by.current = e.pointerType;
      }}
      onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => {
        // A mouse's click anywhere in a held explanation but on a word or a control: the page of what it explains. The
        // owner, 2026-12-19: "a click once you're inside the menu takes you to the wiki".
        if (held && by.current === "mouse" && e.target instanceof Element && e.target.closest("button, a[href], [data-in-word]") === null) tips.wiki(page);
      }}
    >
      <ExplainContext.Provider value={{ depth, held }}>
        {held ? (
          <div style={{ display: "flex", alignItems: "flex-start", gap: 6 }}>
            {props.back && (
              <button type="button" data-tip-back="" aria-label="Back" onClick={() => tips.back()} style={{ ...button, margin: "-3px 0 0 -6px" }}>
                ‹
              </button>
            )}
            {title || <div style={{ flex: 1 }} />}
            <PinMark />
            {props.closes && (
              <button type="button" data-tip-close="" aria-label="Close" onClick={() => tips.clear()} style={{ ...button, margin: "-3px -6px 0 0" }}>
                ✕
              </button>
            )}
          </div>
        ) : (
          !brief && title
        )}
        {card !== undefined ? <CardPart face={card} mark={words.mark} marks={words.marks ?? []} only={words.only} held={held} anchor={anchor} phone={phone} room={props.height - 2 * GAP - PHONE.tap - 26} line={line} wiki={wiki} /> : line}
        {words.math != null && (
          <div style={{ fontSize: "var(--fs-xs)", lineHeight: "var(--lh-body)", fontStyle: "italic", marginTop: 2 }}>
            <Words text={words.math} />
          </div>
        )}
        {words.extra !== undefined && <div style={{ marginTop: 4 }}>{words.extra.node}</div>}
        {held && card === undefined && <MoreTerms from={depth === 1 ? anchor : undefined} said={`${words.story === true ? "" : words.line}\n${words.math ?? ""}`} own={page} finger={finger} />}
        {!held && o.by === "keys" && (
          <div data-tip-hold-key="" style={{ marginTop: 4, fontSize: "var(--fs-xs)" }}>
            Press{" "}
            <span className="keycap" style={{ verticalAlign: "middle" }}>
              {HOLD_KEY}
            </span>{" "}
            to hold it.
          </div>
        )}
        {card === undefined && wiki}
      </ExplainContext.Provider>
    </div>
  );
}

/** Draws what is open in its container's design pixels (the container is the screen's box, `height` tall, scaled as a whole). */
export function TipLayer(props: { readonly height: number }) {
  const chain = useSyncExternalStore(tips.subscribe, tips.chain, tips.chain);
  // Drawn again when the game's words come in: the way to a word's page appears.
  useTerms();
  const phone = useForm() === "phone";
  const input = useInputKind();
  const boxes = useRef<(HTMLDivElement | null)[]>([]);
  const [at, setAt] = useState<readonly (At & { readonly id: number })[]>([]);
  // One whose size changes after it is placed (a font come in, a face fitted) is placed again.
  const [, resized] = useState(0);
  const watched = useRef<{ readonly ro: ResizeObserver; readonly els: Set<Element> } | null>(null);
  useEffect(() => () => watched.current?.ro.disconnect(), []);
  // A scroll that moves the anchor from under its tooltip closes it (peek look: one stayed put over Study's grid after
  // the grid scrolled). A scroll elsewhere (a log running on, an explanation's own) leaves it, and a held one stays (the
  // owner, 2026-12-19: "hold that description static (until you click somewhere outside of it)"): a list still coming to
  // rest closed the words of the card just right-clicked in it.
  useEffect(() => {
    const scrolled = (e: Event) => {
      const o = tips.get();
      if (o === null || o.pinned) return;
      if (e.target === document || (e.target instanceof Node && e.target.contains(o.el))) tips.clear();
    };
    window.addEventListener("scroll", scrolled, { capture: true, passive: true });
    return () => window.removeEventListener("scroll", scrolled, { capture: true });
  }, []);
  // The words of a card of the hand may open before it stands up, or while it goes on under the pointer: placed again then.
  const first = chain[0]?.el;
  useLayoutEffect(() => {
    const card = first?.closest?.("[data-hand-uid]");
    if (card == null || typeof MutationObserver !== "function") return;
    const seen = new MutationObserver(() => resized((n) => n + 1));
    seen.observe(card, { attributes: true, attributeFilter: ["data-stands"] });
    return () => seen.disconnect();
  }, [first]);
  // On a phone three do not stand side by side: the deepest is drawn, in the first's place.
  const shown = phone ? chain.slice(-1) : chain;
  const larger = useTextFactor();
  useLayoutEffect(() => {
    const root = chain[0];
    if (root === undefined) return;
    if (!root.el.isConnected) {
      // Its anchor is gone (an enemy fell, the screen changed): so is its tooltip.
      tips.clear();
      return;
    }
    // A word that opened one has left the page (the one it stood in changed): that one closes, and those after it.
    const lost = phone ? -1 : chain.findIndex((o, i) => i > 0 && !o.el.isConnected);
    if (lost > 0) {
      tips.trim(lost);
      return;
    }
    const host = boxes.current[0]?.offsetParent as HTMLElement | null | undefined;
    if (host == null) return;
    const b = host.getBoundingClientRect();
    const scale = host.offsetWidth === 0 ? 1 : b.width / host.offsetWidth;
    const rel = (r: DOMRect): Box => ({ x: (r.left - b.left) / scale, y: (r.top - b.top) / scale, w: r.width / scale, h: r.height / scale });
    const room = { w: host.offsetWidth, h: host.offsetHeight, words: WIDTH * larger };
    const out: { readonly id: number; readonly box: Box }[] = [];
    for (let i = 0; i < shown.length; i++) {
      const o = shown[i]!;
      const el = boxes.current[i];
      if (el == null) return;
      const size = { w: el.offsetWidth, h: el.offsetHeight };
      if (i === 0) {
        // A word of the reason a card cannot be played is explained clear of the whole reason.
        const over = root.el.closest?.("[data-cannot-play]") ?? root.el;
        // A hand card's words, and those of a word on it, stand clear of the whole card.
        const held = phone || (root.words.card !== undefined && root.pinned) ? null : root.el.closest?.("[data-hand-uid]");
        const inRow = held?.parentElement ?? null;
        const sized = (w: number): Size => {
          el.style.maxWidth = `${Math.floor(w)}px`;
          return { w: el.offsetWidth, h: el.offsetHeight };
        };
        const by = (at: At): void => void out.push({ id: o.id, box: { ...at, w: el.offsetWidth, h: el.offsetHeight } });
        const all = (from: Element, what: string): Box[] => [...from.querySelectorAll(what)].map((f) => rel(f.getBoundingClientRect())).filter((f) => f.w > 0);
        if (root.el.closest?.("[data-region=end-turn]") != null) {
          by(placeUnderBars(rel(root.el.getBoundingClientRect()), all(host, BARS), sized, room));
          continue;
        }
        // Cards to choose from, and those a scry lays out.
        const offers = root.words.card !== undefined && root.pinned ? null : root.el.closest?.("[data-region=options], [data-region=scry-panel]");
        const offered = offers == null ? [] : offers.matches("[data-region=options]") ? [...offers.children] : [...offers.querySelectorAll("[data-scry-card], [data-scry-by]")];
        const one = offered.find((c) => c.contains(root.el));
        if (one !== undefined) {
          by(placeByOffers(rel(one.getBoundingClientRect()), offered.filter((c) => c !== one).map((c) => rel(c.getBoundingClientRect())), sized, room));
          continue;
        }
        if (held != null && inRow !== null) {
          const box = (el: Element | null): Box | null => (el === null ? null : rel(el.getBoundingClientRect()));
          const [from, to] = [box(inRow.querySelector("[data-region=left-column]")), box(inRow.querySelector("[data-region=clip]"))];
          const row: Row = { cards: [...inRow.querySelectorAll("[data-hand-uid], [data-ghost-uid]")].map((c) => rel(c.getBoundingClientRect())), from: from === null ? 0 : from.x + from.w, to: to?.x ?? room.w, foes: all(host, FOES) };
          by(placeByRow(standsAt(held) ?? rel((held.querySelector(".enc-lift") ?? held).getBoundingClientRect()), row, sized, room));
          continue;
        }
        const list = root.el.closest?.("[data-card-list]")?.parentElement;
        const beside = list?.querySelector("[data-region=beside]") ?? null;
        const large = beside?.querySelector("[data-shows]") ?? null;
        if (beside !== null && large !== null) {
          out.push({ id: o.id, box: { ...placeInRoom(rel(beside.getBoundingClientRect()), rel(large.getBoundingClientRect()), size, room), ...size } });
          continue;
        }
        const own = rel(over.getBoundingClientRect());
        const column = root.words.side === undefined ? [] : [...document.querySelectorAll(root.words.side)].map((el) => rel(el.getBoundingClientRect()));
        const anchor = { ...own, w: Math.max(own.w, ...column.map((c) => c.x + c.w - own.x)) };
        const lies = all(host, "[data-lying]")[0];
        out.push({ id: o.id, box: { ...placeTip(anchor, size, room, { beside: root.words.side !== undefined || (root.words.card !== undefined && root.el.closest?.(IN_HAND) != null), lies }), ...size } });
        continue;
      }
      // The word, inside the one before, where that one stands now.
      const prev = out[i - 1]!.box;
      const pr = rel(boxes.current[i - 1]!.getBoundingClientRect());
      const wr = rel(o.el.getBoundingClientRect());
      const word = { ...wr, x: wr.x - pr.x + prev.x, y: wr.y - pr.y + prev.y };
      out.push({ id: o.id, box: { ...placeBeside(prev, word, size, room, out.map((x) => x.box)), ...size } });
    }
    if (out.length !== at.length || out.some((p, i) => at[i]?.id !== p.id || Math.abs(at[i]!.x - p.box.x) > 0.5 || Math.abs(at[i]!.y - p.box.y) > 0.5)) setAt(out.map((p) => ({ id: p.id, x: p.box.x, y: p.box.y })));
    if (typeof ResizeObserver !== "function") return;
    watched.current ??= { ro: new ResizeObserver(() => resized((n) => n + 1)), els: new Set() };
    const { ro, els } = watched.current;
    for (const el of [...els].filter((x) => !x.isConnected)) {
      els.delete(el);
      ro.unobserve(el);
    }
    for (const el of boxes.current.slice(0, shown.length))
      if (el != null && !els.has(el)) {
        els.add(el);
        ro.observe(el);
      }
  });
  return (
    <>
      {shown.map((o, i) => (
        <Explanation
          key={o.depth}
          open={o}
          place={at[i]?.id === o.id ? at[i]! : null}
          box={(el) => void (boxes.current[i] = el)}
          phone={phone}
          height={props.height}
          input={input}
          back={phone && o.depth > 1}
          closes={i === 0}
        />
      ))}
    </>
  );
}
