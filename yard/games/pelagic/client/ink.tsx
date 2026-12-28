// The ink by hand (the contract's 3.4): Maren herself takes cards. With a card held she is a place of the hand's to let it
// go (hand.tsx `placesOf`); what stands in her arms waits there until the last she needs, and comes back by a press or a
// drag. A card of no colour is let go on one of three, what each colour does, out in the water; let go on her it stands in her
// arm and the three stay there, till one is pressed, and until the ink is made another may be. Her arms, and what an ink would
// do and does, are painted by the stage (board/ink/painter.ts); here are where she takes cards, those in her arms, and what is told of them.

import type { PointerEvent } from "react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { sayTouch } from "../../../packages/shell/src/audio/touch.ts";
import type { CardFace, Point, Rect } from "../../../packages/shell/src/game.ts";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import { designPoint, designRect, drags, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { TERM } from "../content/term-ids.ts";
import type { FallView, HandView } from "../mechanics/fall/observe.ts";
import { numberWord } from "../mechanics/fall/words.ts";
import { COLOUR_WORD } from "../mechanics/types.ts";
import type { Colour } from "../mechanics/types.ts";
import type { Given } from "./board/ink/painter.ts";
import { COLOURS, InkPainter, armSlot, orbsAt, overlaid, signsAt } from "./board/ink/painter.ts";
import { slotsAt, slotsBox } from "./board/ink/skin-arms.ts";
import type { Wrung } from "./board/live.ts";
import { capital } from "./board/said.ts";
import { live } from "./board/live.ts";
import type { Measure } from "./board/measure.ts";
import { letter } from "./board/measure.ts";
import { termShort } from "./foes.ts";
import { armsOut, colourAt, colourInk, inkOf, inkSoFar } from "./play.ts";
import { pointing } from "./pointing.ts";
import type { InkCard, TurnView } from "./shape.tsx";
import { DROP, THING, ZONE } from "./shape.tsx";
import { idleInk } from "./turn.tsx";

export const inkPainter = new InkPainter();

const scaled = (u: Measure, stage: Rect, r: Rect): Rect => ({ x: stage.x + r.x * u.k, y: stage.y + r.y * u.k, w: r.w * u.k, h: r.h * u.k });

/** The arms she holds up, in the stage's units: above her, as wide as the cards they take. */
function armsRect(u: Measure, takes: number): Rect {
  const all = slotsAt(takes, u);
  const [a, z] = [all[0]!, all[all.length - 1]!];
  const top = Math.max(0, Math.min(...all.map((s) => s.y - s.h / 2)) - 14);
  const l = a.x - a.w * 0.62;
  return { x: l, y: top, w: z.x + z.w * 0.62 - l, h: u.maren.y - 140 - top };
}

/** Her body, in the stage's units. */
const bodyRect = (u: Measure): Rect => ({ x: u.maren.x - 158, y: u.maren.y - 150, w: 330, h: 278 });

/** Where one of the three is hit: all of its drop and half way to the next. */
const orbRect = (o: { readonly x: number; readonly y: number; readonly r: number }): Rect => ({ x: o.x - o.r * 1.15, y: o.y - o.r * 1.2, w: o.r * 2.3, h: o.r * 2.4 });

/** Where a card is let go to be ink, in the stage's units: her body and all she holds up; for a card of no colour, each of the three things it would do, out in the water. */
export function inkPlaces(u: Measure, takes: number, wild: boolean, takesNone = false): readonly { readonly drop: string; readonly rect: Rect }[] {
  const body = bodyRect(u);
  // Once she takes none, only what is let go on herself, or on the sign over her that says what the next one takes, is told so: the water over her is water.
  if (takesNone) return [{ drop: DROP.maren, rect: { x: body.x + 24, y: body.y - 34, w: body.w - 48, h: body.h + 10 } }];
  const [arms, first] = [armsRect(u, takes), slotsAt(takes, u)[0]!];
  // From her body and the first card she holds up, and not from the tips of her arms: they reach over the floor's nearest places, and a card meant for one
  // of those, held by its left edge, has its middle there (a stranger, 2026-12-24: "fourth time something goes into the ink").
  const [l, r, foot] = [Math.min(first.x - first.w / 2, u.maren.x - 84), Math.max(arms.x + arms.w, body.x + body.w), body.y + body.h];
  const her = { drop: DROP.maren, rect: { x: l, y: arms.y, w: r - l, h: foot - arms.y } };
  if (!wild) return [her];
  return [her, ...orbsAt(takes, u, inkPainter.row).map((o) => ({ drop: DROP.pearl(o.c), rect: orbRect(o) }))];
}

type Props = {
  readonly fall: FallView;
  readonly t: TurnView | null;
  readonly stage: Rect;
  readonly u: Measure;
  readonly phone: boolean;
  /** It is her turn, and nothing plays. */
  readonly planning: boolean;
  readonly arms: readonly InkCard[];
  readonly faceOf: (uid: number) => CardFace | null;
  readonly held: { readonly view: HandView; readonly over: string | null; /** The three it may do stand open in the water (hand.tsx `opensInk`). */ readonly opens: boolean } | null;
  /** A card in an arm goes back to the hand. */
  readonly onBack: (uid: number) => void;
  /** What the card in arm `i`, which has no colour of its own, does in the ink, picked or picked again. */
  readonly onColour: (i: number, colour: Colour) => void;
  /** Whether her ink is pointed at. */
  readonly onLook: (on: boolean) => void;
  /** By how much every time here is multiplied (offered.tsx `paceOf`). */
  readonly pace: number;
  /** MOTION is off: a card is home at once. */
  readonly still: boolean;
};

/** From her ink to the spent pile, in ms at Normal. */
const SPENT_MS = 230;
/**
 * A card her ink is made of: its arm draws it in, it is wrung dark on the way, and what is left of it goes from her to the
 * spent pile. Regression (the film of 2026-12-23): it was gone as it was let go, and flew to the pile from its old place
 * in the hand a moment later.
 */
function InkCardGoes(props: { readonly it: Wrung; readonly face: CardFace; readonly stage: Rect; readonly u: Measure; readonly phone: boolean; readonly pace: number }) {
  const { it, stage, u, pace } = props;
  const el = useRef<HTMLDivElement>(null);
  const s = armSlot(it.of, u, it.i);
  const slot = scaled(u, stage, { x: s.x - s.w / 2, y: s.y - s.h / 2, w: s.w, h: s.h });
  useLayoutEffect(() => {
    if (el.current === null) return;
    const pile = designRect(document.querySelector(`[data-zone="${ZONE.discard}"]`));
    const mid = { x: slot.x + slot.w / 2, y: slot.y + slot.h / 2 };
    const by = (p: Point, turn: number, size: number): string => `translate(${p.x - mid.x}px, ${p.y - mid.y}px) rotate(${turn}rad) scale(${size})`;
    const her = { x: stage.x + u.maren.x * u.k, y: stage.y + (u.maren.y - 78) * u.k };
    // The last of them is as large as it was held.
    const last = it.from === null ? null : drags.letGo(it.card);
    const from = last === null ? it.from : { x: last.x + last.w / 2, y: last.y + last.h / 2 };
    const out = SPENT_MS * pace;
    const all = it.ms + out;
    const [held, clear, dark, grey] = [by(mid, s.rot, 1), "brightness(1)", "brightness(.28) saturate(.5)", "brightness(.8) saturate(.25)"];
    const goes = el.current.animate([
      { offset: 0, transform: from === null ? held : by(from, 0, (last?.w ?? slot.w) / slot.w), filter: clear, easing: "ease-out" },
      { offset: (0.3 * it.ms) / all, transform: held, filter: clear, easing: "cubic-bezier(.5, 0, .9, .6)" },
      { offset: it.ms / all, transform: by(her, s.rot + s.side * 0.9, 0.3), filter: dark, easing: "ease-in-out" },
      { offset: 1, transform: by(pile === null ? her : { x: pile.x + pile.w / 2, y: pile.y + pile.h / 2 }, 0, 0.2), filter: grey, opacity: pile === null ? 0 : 1 },
    ], { duration: all, fill: "both" });
    goes.onfinish = () => el.current?.style.setProperty("visibility", "hidden");
    return () => goes.cancel();
  }, []);
  return (
    <div ref={el} aria-hidden="true" data-ink-card={it.card} style={{ position: "absolute", left: slot.x, top: slot.y, width: slot.w, height: slot.h, zIndex: "var(--z-flight)", pointerEvents: "none" }}>
      <Card face={props.face} w={slot.w} h={slot.h} playable kindWord={false} brief />
    </div>
  );
}

/** An ink and its price in cards: "0/3" of the one she takes now, "4" of the one after it, which is smaller, faint and dotted as whatever is not yet there. */
function Price(props: { readonly says: string; readonly size: number; readonly later: boolean; readonly begun: boolean }) {
  const { size, later } = props;
  const px = (k: number): number => Math.round(size * k);
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: px(0.26), height: px(1.42), padding: `0 ${px(0.46)}px`, boxSizing: "border-box", borderRadius: size, border: `2px ${later ? "dashed" : "solid"} ${props.begun ? "var(--game-hers)" : "var(--foam, #fcfff5)"}`, background: "var(--ink)", fontSize: size, opacity: later ? 0.86 : 1 }}>
      <Glyph name="ink" size={px(1.05)} />
      <span style={{ display: "inline-flex", alignItems: "center", gap: px(0.2) }}>
        {/* Whole and leaning: upright and empty it was read as a 0 before the number. */}
        <span style={{ width: px(0.56), height: px(0.78), borderRadius: px(0.1), background: "var(--foam, #fcfff5)", rotate: "9deg" }} />
        {props.says}
      </span>
    </span>
  );
}
/**
 * What this ink takes and what the next one will, in the crook of her arms under the places its cards go to. The lead,
 * 2026-12-24, of a newcomer who took one card, then two, then three for growing power: "It is a price", "something to be
 * FILLED, not something she has", "at a glance on turn 3 one must know what turn 4 will ask". Once she has inked, only the next one's stands there.
 */
function InkPrice(props: { readonly has: number; readonly takes: number; readonly next: number; readonly done: boolean; readonly asleep: boolean; readonly u: Measure; readonly stage: Rect }) {
  const { has, takes, next, done, u, stage } = props;
  const box = slotsBox(takes, u);
  const size = Math.round(letter(u, 24, 15));
  return (
    <span {...(done ? {} : { "data-ink-count": `${has}/${takes}` })} data-ink-next={next} aria-hidden="true" className="display" style={{ position: "absolute", left: stage.x + ((box.l + box.r) / 2) * u.k, top: stage.y + (box.b - 4) * u.k, translate: "-50% 0", display: "inline-flex", alignItems: "center", gap: Math.round(size * 0.18), color: "var(--foam, #fcfff5)", fontWeight: 800, lineHeight: 1, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", opacity: props.asleep ? 0.55 : 1, zIndex: 5, pointerEvents: "none" }}>
      {!done && <Price says={has > 0 && takes > 1 ? `${has}/${takes}` : `${takes}`} size={size} later={false} begun={has > 0} />}
      <Price says={`${next}`} size={u.phone ? size : Math.round(size * 0.84)} later begun={false} />
    </span>
  );
}

/** From her arm home to the hand, in ms at Normal. */
const HOME_MS = 240;
type Home = { readonly id: number; readonly card: number; readonly face: CardFace; readonly from: Rect };
/** A card her arm lets go of, on its way to its place in the hand: the hand shows it once it is there. */
function CardGoesHome(props: { readonly it: Home; readonly phone: boolean; readonly pace: number; readonly onHome: () => void }) {
  const { it, phone, pace, onHome } = props;
  const el = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const place = document.querySelector(`[data-hand-card="${it.card}"]`);
    if (el.current === null || place === null) return onHome();
    const { from } = it;
    const to = designRect(place);
    const ms = HOME_MS * pace;
    const by = `translate(${to.x + to.w / 2 - from.x - from.w / 2}px, ${to.y + to.h / 2 - from.y - from.h / 2}px) scale(${to.w / from.w})`;
    const unseen = place.animate({ opacity: [0, 0] }, { duration: ms });
    const goes = el.current.animate([{ transform: "none", easing: "cubic-bezier(.4, 0, .5, 1)" }, { transform: by }], { duration: ms, fill: "both" });
    goes.onfinish = onHome;
    return () => (unseen.cancel(), goes.cancel());
  }, []);
  return (
    <div ref={el} aria-hidden="true" data-goes-home={it.card} style={{ position: "absolute", left: it.from.x, top: it.from.y, width: it.from.w, height: it.from.h, zIndex: "var(--z-flight)", pointerEvents: "none" }}>
      <Card face={it.face} w={it.from.w} h={it.from.h} playable kindWord={false} brief />
    </div>
  );
}

/** One of the three things a card of no colour that stands in her arm may do, out in the water: pressed, it is that. */
function Gem(props: { readonly card: number; readonly colour: Colour; readonly does: string; /** It would do nothing now. */ readonly idle: boolean; readonly on: boolean; readonly rect: Rect; readonly onLook: (on: boolean) => void; readonly onPick: () => void }) {
  const { colour, does, idle } = props;
  const tip = useTip({ title: COLOUR_WORD[colour], line: `${capital(does)}.${idle ? " It would do nothing now." : ""}` }, { page: THING.term(TERM[colour]) });
  return (
    <span data-tip-clear="" data-idle={idle ? "" : undefined} {...pointing(props.onLook, true)} style={{ ...at(props.rect), zIndex: 7 }}>
      <UiButton tip={tip} control={`${DROP.pearl(colour)}:${props.card}`} label={`${COLOUR_WORD[colour]}: ${does}`} attrs={{ "aria-pressed": `${props.on}` }} onClick={props.onPick} style={{ width: "100%", height: "100%", padding: 0, border: "none", borderRadius: 99, background: "transparent", minWidth: 0, minHeight: 0 }}>{null}</UiButton>
    </span>
  );
}

/** What a card in her arm gives, on its face: pointed at it says so. Pressed, one of no colour is asked again; any other goes back to the hand, as by its card. */
function Gives(props: { readonly card: number; readonly colour: Colour; readonly does: string; readonly wild: boolean; readonly rect: Rect; readonly onDown: (e: PointerEvent<HTMLDivElement>) => void; readonly onPress: () => void }) {
  const { colour, does, wild } = props;
  const tip = useTip({ title: COLOUR_WORD[colour], line: `${capital(does)}.${wild ? " Press to pick another colour." : ""}` }, { page: THING.term(TERM[colour]) });
  return (
    <div data-tip-clear="" data-gives={`${props.card}:${colour}`} onPointerDown={props.onDown} style={{ ...at(props.rect), zIndex: 6 }}>
      <UiButton tip={tip} control={`gives:${props.card}:${colour}`} label={`${COLOUR_WORD[colour]}: ${does}`} onClick={props.onPress} style={{ width: "100%", height: "100%", padding: 0, border: "none", borderRadius: 99, background: "transparent", minWidth: 0, minHeight: 0 }}>{null}</UiButton>
    </div>
  );
}

/** How far a card of the hand rises that her ink may take, for how long, and how long after the one before it, in px and ms at Normal. */
const CALL = { up: 34, ms: 460, each: 85 } as const;
/** How high it is by then, `u` of the way through: up at once, a moment there, and down. */
const risen = (u: number): number => (u <= 0 || u >= 1 ? 0 : CALL.up * (u < 0.36 ? 1 - (1 - u / 0.36) ** 3 : 0.5 + 0.5 * Math.cos(((u - 0.36) / 0.64) * Math.PI)));
/**
 * Every card of the hand that may go into the ink that waits rises once, one after another: what a press on the empty
 * place, on what the ink would do or on Maren answers (a third stranger, 2026-12-23: "I pressed again, pressed the empty
 * place, pressed Maren (the rules opened). It wanted exactly two cards."). With MOTION off each lights up where it stands.
 */
function callCards(cards: readonly number[], pace: number, still: boolean): void {
  const all = cards.flatMap((uid) => { const el = document.querySelector<HTMLElement>(`[data-hand-card="${uid}"]`); return el === null ? [] : [{ el, x: el.getBoundingClientRect().x }]; }).sort((a, b) => a.x - b.x);
  if (still) return all.forEach(({ el }) => el.animate({ filter: ["brightness(1)", "brightness(1.18)", "brightness(1)"] }, CALL.ms));
  const way = Array.from({ length: 25 }, (_, i) => risen(i / 24));
  // It comes out of its sand, which stays where it lies (ground.tsx `Sand`).
  all.forEach(({ el }, i) => el.animate({ translate: way.map((y) => `0 ${-y}px`), "--dug": way.map((y) => `calc(var(--out, 0px) + ${y}px)`) }, { duration: CALL.ms * pace, delay: i * CALL.each * pace }));
}

/** How large the drop is that says what a card of the hand goes into the ink as, how far over the card it stands, and how far over the row a card comes up, in px. */
const BEAD = { desk: { r: 15, over: 7, up: 120 }, phone: { r: 11, over: 4, up: CALL.up } } as const;
/**
 * What each card of the hand would do in the ink, over it, while her ink wants one or is pointed at: the picture her arm shows once
 * the card is held, of all three where it has no colour (a stranger's run, 2026-12-23: "How do I tell the ink colour of a card in my hand?").
 */
export function InkBeads(props: { readonly cards: readonly { readonly uid: number; readonly clouds: readonly Colour[] }[]; readonly hand: Rect; readonly phone: boolean }) {
  const { cards, hand, phone } = props;
  const { r, over, up } = BEAD[phone ? "phone" : "desk"];
  const el = useRef<HTMLCanvasElement>(null);
  // Over the whole hand, and as high as a card of it comes up.
  const t = hand.y - up - over - r * 2, [w, h] = [hand.w, up + over + r * 4];
  const latest = useRef(cards);
  latest.current = cards;
  useEffect(() => {
    const c = el.current;
    const g = c?.getContext("2d") ?? null;
    if (c === null || g === null) return;
    const ratio = Math.min(2, devicePixelRatio || 1);
    c.width = Math.round(w * ratio);
    c.height = Math.round(h * ratio);
    let on = 0;
    const draw = (): void => {
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.clearRect(0, 0, w, h);
      for (const { uid, clouds } of latest.current) {
        // Where the card is seen now: come up, or gone aside for one that has.
        const card = document.querySelector(`[data-raised="${uid}"]:not([data-fx])`) ?? document.querySelector(`[data-hand-card="${uid}"] [data-aside]`);
        if (card === null) continue;
        const rect = designRect(card);
        const all = clouds.length === 0 ? COLOURS : clouds;
        const q = all.length === 1 ? r : r * 0.86;
        all.forEach((x, i) => inkPainter.bead(g, x, { x: rect.x + rect.w / 2 - hand.x + (i - (all.length - 1) / 2) * q * 1.8, y: rect.y - over - t }, q));
      }
      on = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(on);
  }, [w, h, hand.x, t, r, over]);
  return <canvas ref={el} data-ink-beads={cards.length} aria-hidden="true" style={{ position: "absolute", left: hand.x, top: t, width: w, height: h, zIndex: "calc(var(--z-live) + 1)", pointerEvents: "none" }} />;
}

const ASKED = { outline: "3px solid var(--foam, #fcfff5)", outlineOffset: 2, borderRadius: 8 } as const;
const WAITS = { filter: "brightness(.5)" } as const;

export function Ink(props: Props) {
  const { fall, stage, u, phone, arms, held } = props;
  const out = armsOut(fall, arms.length);
  const { takes, next, done } = fall.ink;
  const cards = `${numberWord(takes)} ${takes === 1 ? "card" : "cards"}`;
  const few = !done && out === 0 && arms.length === 0;
  /** An ink begun that wants more: it makes nothing yet, and says so (the lead, 2026-12-23: "the ink says its number"). */
  const waits = !done && arms.length > 0 && arms.length < takes;
  /** How many it has, the one that is held over her among them. */
  const has = arms.length + (held !== null && colourAt(held.over) !== undefined ? (held.view.fills > 0 ? out : Math.min(1, out)) : 0);
  const call = (): void => {
    sayTouch("lift", { kind: "control", id: "ink:waits" });
    callCards(fall.hand.flatMap((h) => (arms.some((c) => c.card === h.card) ? [] : [h.card])), props.pace, props.still);
  };
  const tip = useTip({ title: "Ink", line: done ? `She has inked this turn. Her next ink takes ${cards}.` : few ? `This ink takes ${cards}, more than you hold.` : waits ? `This ink takes ${cards} and waits for ${numberWord(takes - arms.length)} more. Two of one colour do it twice.` : `${termShort(TERM.ink)} Now ${cards}, next time ${numberWord(next)}.` }, { page: THING.term(TERM.ink), ...(waits ? { acts: true } : {}) });
  const given = arms.map((c): Given => {
    const own = fall.hand.find((h) => h.card === c.card)?.clouds ?? [];
    return { card: c.card, wild: own.length === 0, picked: c.colour ?? null, as: own.length > 0 ? own : c.colour === undefined ? COLOURS : [c.colour] };
  });
  /** The arm whose card's sign was pressed, to give another colour: it is asked again. */
  const [again, setAgain] = useState<number | null>(null);
  const asked = given.findIndex((c) => c.wild && c.picked === null);
  const open = again !== null && given[again]?.wild === true ? again : asked < 0 ? null : asked;
  /** Whether one card stands in several arms: the arm that is asked now is seen, and those asked after it wait. */
  const alikes = (c: InkCard): boolean => arms.filter((x) => x.card === c.card).length > 1;
  /** The choice the pointer is on: the numbers on the water say what the ink would do with it. */
  const [look, setLook] = useState<{ readonly arm: number; readonly colour: Colour } | null>(null);
  // With every arm full and a colour still to say, what is said so far stays on the board, as with a card held up that has marked something.
  const looksAt = held !== null || !props.planning ? null : look !== null && arms[look.arm] !== undefined ? colourInk(fall, arms, look.arm, look.colour) : open !== null && arms.length >= takes ? arms : null;
  const whole = looksAt === null ? null : inkOf(fall, looksAt);
  // Played, 2026-12-24: "nothing on the board tells what a colour will do", for only the last of three arms made an ink to ask about.
  const looks = whole ?? (looksAt === null ? null : inkSoFar(fall, looksAt));
  useLayoutEffect(() => {
    if (looks === null) return;
    live.hold({ t: "key", key: looks, ...(whole === null ? { soFar: true } : {}) });
    return () => live.hold(null);
  }, [looks, whole]);
  /** The colours that would do nothing now, of the card that is asked for one: with what the other arms have been told. */
  const asking = props.t === null || !props.planning ? null : held === null ? (open === null ? null : arms[open]!) : held.view.clouds.length === 0 && colourAt(held.over) !== undefined ? { card: held.view.card } : null;
  const others = asking === null ? [] : arms.filter((c, i) => (held === null ? i !== open : true) && (c.card !== asking.card || fall.hand.find((h) => h.card === c.card)?.fills === 2));
  // A Drift always brings a body, and the first card of an ink finds the small ones that stand: only else is the engine asked.
  const idle: readonly Colour[] = asking === null || (others.length === 0 && fall.kin.length > 0) ? [] : (["glow", "heat"] as const).filter((colour) => idleInk(props.t!, inkSoFar(fall, [...others, { card: asking.card, colour }])!));
  const front = useRef<HTMLCanvasElement>(null);
  const wrung = useSyncExternalStore(live.subscribe, live.wrung, live.wrung);
  /** What each card looked like while it was in her arms or held over her: it has left the hand by the time it goes into the ink. */
  const faces = useRef(new Map<number, CardFace>());
  for (const uid of [...arms.map((c) => c.card), ...(held === null ? [] : [held.view.card])]) {
    const face = props.faceOf(uid);
    if (face !== null) faces.current.set(uid, face);
  }

  /** Those on their way home; what stood in her arms until now; and where one that was carried out of them was let go. */
  const [homes, setHomes] = useState<readonly Home[]>([]);
  const stood = useRef({ arms, takes });
  const carried = useRef<{ readonly card: number; readonly rect: Rect } | null>(null);
  useLayoutEffect(() => {
    const was = stood.current;
    stood.current = { arms, takes };
    const gone = was.arms.flatMap((c, i): readonly Home[] => {
      // An ink's cards are not in the hand any more, and go on from her by themselves.
      const face = arms.some((x) => x.card === c.card) ? null : props.faceOf(c.card);
      if (face === null) return [];
      const s = armSlot(was.takes, u, i);
      const from = carried.current?.card === c.card ? carried.current.rect : scaled(u, stage, { x: s.x - s.w / 2, y: s.y - s.h / 2, w: s.w, h: s.h });
      return [{ id: performance.now() + i, card: c.card, face, from }];
    });
    carried.current = null;
    if (gone.length > 0 && !props.still) setHomes((all) => [...all, ...gone]);
  }, [arms]);

  useLayoutEffect(() => {
    live.painter = inkPainter;
    return () => {
      if (live.painter === inkPainter) live.painter = null;
    };
  }, []);
  useLayoutEffect(() => {
    const over = held === null ? undefined : colourAt(held.over);
    const as = held === null || over === undefined ? [] : held.view.clouds.length > 0 ? held.view.clouds : over === null ? COLOURS : [over];
    inkPainter.told = {
      takes,
      asleep: done || (out === 0 && arms.length === 0) || !props.planning,
      done,
      arms: given,
      open,
      gives: fall.ink.gives,
      parts: fall.ink.parts,
      idle,
      look,
      held: held === null ? null : { card: held.view.card, clouds: held.view.clouds, over: over !== undefined, opens: held.opens, as, fills: held.view.fills },
    };
  });
  // Where the held card is: the arms lean to it.
  useEffect(() => {
    if (held === null) {
      inkPainter.at = null;
      return;
    }
    const put = (p: { readonly x: number; readonly y: number }): void => void (inkPainter.at = { x: (p.x - stage.x) / u.k, y: (p.y - stage.y) / u.k });
    const move = (e: globalThis.PointerEvent): void => put(designPoint(e.clientX, e.clientY));
    window.addEventListener("pointermove", move, true);
    const d = drags.get();
    if (d !== null) put(d);
    return () => window.removeEventListener("pointermove", move, true);
  }, [held === null, stage.x, stage.y, u.k]);
  // The ends of the arms go round their cards, so they are drawn over them; and what a card of no colour may do over all that swims there.
  const fronts = arms.length > 0 || held?.view.clouds.length === 0;
  useEffect(() => {
    const c = front.current;
    const g = c?.getContext("2d") ?? null;
    if (c === null || g === null) return;
    let on = 0;
    const ratio = Math.min(2, devicePixelRatio || 1);
    c.width = Math.round(stage.w * ratio);
    c.height = Math.round(stage.h * ratio);
    const draw = (): void => {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, c.width, c.height);
      g.setTransform(u.k * ratio, 0, 0, u.k * ratio, 0, 0);
      inkPainter.front(g, u);
      on = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(on);
  }, [fronts, stage.w, stage.h, u.k]);

  /** A card comes out of an arm and back to the hand. */
  const takeBack = (uid: number): void => {
    sayTouch("back", { kind: "card", id: `${uid}`, zone: "arms" });
    props.onBack(uid);
  };
  const drag = (uid: number) => (e: PointerEvent<HTMLDivElement>): void => {
    startDrag({
      uid,
      from: "arms",
      event: e.nativeEvent,
      card: designRect(e.currentTarget),
      blocked: () => false,
      away: true,
      onDrop: (card, over) => {
        if (over !== null && colourAt(over) !== undefined) return "none";
        const rect = drags.letGo(card);
        carried.current = rect === null ? null : { card, rect };
        takeBack(card);
        return "taken";
      },
    });
  };
  return (
    <>
      {props.planning && <div {...tip} data-region="ink" data-ink={done ? "done" : few ? "few" : waits ? "waits" : "open"} role={waits ? "button" : "img"} aria-label={done ? "Ink: she has inked this turn" : waits ? `Ink: ${arms.length} of ${takes} cards` : `Ink: Maren takes ${takes} ${takes === 1 ? "card" : "cards"}`} {...(waits ? { onClick: call } : {})} onPointerMove={(e) => (tip.onPointerMove(e), props.onLook(true))} onPointerLeave={(e) => (tip.onPointerLeave(e), e.pointerType === "mouse" && props.onLook(false))} style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, pointerEvents: held === null ? "auto" : "none" }}>
        {/* All of her: her arms and what they hold up, and her body, where a card is let go too. Regression (a stranger, 2026-12-23): pointed at herself she said nothing of ink. */}
        {[armsRect(u, takes), bodyRect(u)].map((r, i) => <span key={i} style={at(scaled(u, stage, r))} />)}
      </div>}
      {props.planning && <InkPrice has={has} takes={takes} next={done ? takes : next} done={done} asleep={few} u={u} stage={stage} />}
      {/* The last of the three lay on the first letters of the hunter's rule there (a player, 2026-12-28): its words give way, its signs stay. */}
      {phone && props.planning && (held === null ? open !== null : held.opens) && <style>{`[data-region="own-rule"][data-words] > .display { opacity: 0 !important; }`}</style>}
      {/* A card in her arm costs nothing and joins nobody: its price and its numbers lay there under what it does in the ink, "2" and "3/4" side by side. */}
      {arms.length > 0 && <style>{`[data-in-arm] :is([data-cost], [data-body], [data-pearls]) { display: none !important; } [data-in-arm] .card-band:has([data-body]) { display: none; } [data-in-arm] div:has(> .card-window):has(~ .card-band [data-body]) { bottom: 4px !important; } [data-in-arm][data-overlaid] [data-card-name] { display: none !important; }`}</style>}
      {props.planning && arms.map((c, i) => {
        const s = armSlot(takes, u, i);
        const face = props.faceOf(c.card);
        const [w, h] = [s.w * u.k, s.h * u.k];
        return face === null ? null : (
          <div key={`${c.card} ${i}`} data-in-arm={c.card} data-overlaid={overlaid(takes, u) ? "" : undefined} style={{ position: "absolute", left: stage.x + s.x * u.k - w / 2, top: stage.y + s.y * u.k - h / 2, width: w, height: h, transform: `rotate(${s.rot}rad)`, zIndex: 4, ...(open === null || !alikes(c) ? {} : i === open ? ASKED : given[i]!.picked === null ? WAITS : {}) }}>
            <UiButton control={`arm:${c.card}`} label={`${face.title}, in her arm. Press to take it back.`} onClick={() => takeBack(c.card)} style={{ position: "absolute", inset: 0, padding: 0, border: "none", background: "transparent", minWidth: 0, minHeight: 0, textTransform: "none" }}>
              <Card face={face} w={w} h={h} zone="arms" playable kindWord={false} brief onPointerDown={drag(c.card)} />
            </UiButton>
          </div>
        );
      })}
      {props.planning && held === null && given.flatMap((c, i) => {
        if (i === open) return orbsAt(takes, u, inkPainter.row).map((o) => ({ c: o.c, rect: scaled(u, stage, orbRect(o)) })).map((q) => <Gem key={`${c.card}:${q.c}`} card={c.card} colour={q.c} does={fall.ink.does[q.c]} idle={idle.includes(q.c)} on={c.picked === q.c} rect={q.rect} onLook={(on) => setLook((was) => (!on ? null : was?.arm === i && was.colour === q.c ? was : { arm: i, colour: q.c }))} onPick={() => { setLook(null); setAgain(null); props.onColour(i, q.c); if (waits) call(); }} />);
        return c.wild && c.picked === null ? [] : signsAt(takes, u, i, c.as).map((q) => ({ c: q.c, rect: scaled(u, stage, { x: q.x - q.r * (q.bare ? 1.1 : 1.9), y: q.y - q.r * (q.bare ? 1.1 : 0.9), w: q.r * (q.bare ? 2.2 : 3.8), h: q.r * (q.bare ? 2.2 : 1.8) }) })).map((q) => <Gives key={`${c.card}:${i}:${q.c}`} card={c.card} colour={q.c} does={fall.ink.does[q.c]} wild={c.wild} rect={q.rect} onDown={drag(c.card)} onPress={() => (c.wild ? setAgain(i) : takeBack(c.card))} />);
      })}
      {wrung.map((it) => {
        const face = faces.current.get(it.card);
        return face === undefined ? null : <InkCardGoes key={it.id} it={it} face={face} stage={stage} u={u} phone={phone} pace={props.pace} />;
      })}
      {homes.map((it) => <CardGoesHome key={it.id} it={it} phone={phone} pace={props.pace} onHome={() => setHomes((all) => all.filter((x) => x.id !== it.id))} />)}
      {fronts && props.planning && <canvas ref={front} aria-hidden="true" style={{ ...at(stage), zIndex: 5, pointerEvents: "none", width: stage.w, height: stage.h }} />}
      <DragLayer faceOf={(uid) => (arms.some((c) => c.card === uid) ? props.faceOf(uid) : null)} brief={phone} />
    </>
  );
}
