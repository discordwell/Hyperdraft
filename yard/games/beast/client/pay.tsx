// What the cage pays, on a slip on its foot rail, and on the tag of each cell shut (the owner's page brief,
// 2026-12-22: heads squared, "two pay 4, three pay 9", was read on the reward page, after the choice). The slip is a row
// of prices, one for each thing that could be in the cage: the one it stands at now is lit, the light moves along it as
// things run in, and a card held that sends one in rings the price it would come to.

import type { CSSProperties, RefObject } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { TIP_SPARE, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { givesBack } from "../mechanics/cage/foes/lizard.ts";
import { stepSays } from "../mechanics/cage/words.ts";
import { look } from "./art.tsx";
import { run, useMoves } from "./door.tsx";
import { SPARE, widthOf } from "./letters.ts";
import type { CageView, Model, PlayPreview } from "./shape.tsx";
import { VALUE } from "./shape.tsx";
import { CAGE_BODY } from "./shares.ts";
import { PALETTE } from "./skin.tsx";
import { GIVES } from "./skin/foe-bodies.ts";
import { ease } from "./skin/foe-pose.ts";
import { SLIP, SLIP_LIT, Strip } from "./taped.tsx";
import { thingAttr } from "./wiki.tsx";

type Pay = CageView["pays"]["rungs"][number];

const MONEY = game.words?.money ?? "prize money";
const PAID = "You get it when you win the fight.";
const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const amount = (p: Pay): string => (p.least === p.most ? String(p.least) : `${p.least} to ${p.most}`);

/** Those a card of his lets in (FREE PIZZA!): as asked, 2026-12-24, they bring no prize money, and the pay says so. */
const UNPAID = `Whoever comes for the pizza brings no ${MONEY}.`;

/** What a door on the cage gives at once beside what the heads pay: what each SCP-1779 in it has eaten, twice over (2026-12-24); with a card held, as the cage stands after it. */
export const backIn = (cage: Partial<Pick<CageView, "things">>, pv: Pick<PlayPreview, "things"> | null = null): number => (cage.things ?? []).reduce((n, x) => n + (x.foe !== undefined && (pv?.things[String(x.uid)]?.inCage ?? x.inCage) ? givesBack(x.foe) : 0), 0);

/**
 * The tag's words: what each number of things pays while the cage is empty, then what one more would make it. `back`: what a door
 * gives at once beside that (`backIn`). `free`: how many of those here bring nothing.
 */
export function payTip(pays: CageView["pays"], back = 0, free = pays.free ?? 0): TipWords & { readonly line: string } {
  if (free > 0) {
    const { free: _, ...paid } = pays, words = payTip(paid, back, 0);
    return pays.rungs.length === 0 ? { title: "What the cage pays", line: UNPAID } : { ...words, line: `${words.line} ${UNPAID}` };
  }
  const { at, rungs } = pays;
  if (at === 0) {
    const each = rungs.slice(0, 3).map((p, i) => (i === 0 ? `1 thing shut in it pays ${amount(p)} ${MONEY}` : i === 1 ? `2 together pay ${amount(p)}` : `${i + 1} pay ${amount(p)}`));
    return { title: "What the cage pays", line: `${each.join(", ")}. ${PAID}` };
  }
  const next = rungs[at], p = rungs[at - 1]!;
  if (back > 0) return { title: `This cage pays ${amount({ least: p.least + back, most: p.most + back })}`, line: `${back} at once, as the door shuts: twice what was eaten. ${amount(p)} for how many are in it, when you win the fight${next === undefined ? "" : `, or ${amount(next)} with one more`}.` };
  return { title: `This cage pays ${amount(rungs[at - 1]!)}`, line: `${next === undefined ? "" : `One more in it before the door shuts makes it ${amount(next)}. `}${PAID}` };
}

/** The same, what the cells shut so far pay, and the room's bonus while it can be had, as the rows a phone's cage lists under a tap. */
export function payRows(pays: CageView["pays"], step?: CageView["step"], back = 0): readonly { readonly title: string; readonly line: string }[] {
  const shut = pays.shut.reduce((n, x) => n + x, 0);
  return [...(pays.rungs.length === 0 && pays.free === undefined ? [] : [payTip(pays, back)]), ...(shut === 0 ? [] : [{ title: `Your shut cells pay ${shut}`, line: PAID }]), ...(step === undefined || !bonusShown(step, false) ? [] : [bonusTip(step)])];
}

/** The prices a phone's short tag has room for: where the cage stands, and the next two. */
const PHONE_RUNGS = 3;

/** How a price that came off falls, in ms, and how long it lies there. */
const PRICE = { falls: 460, lies: 330 };

/** How a slip hangs on a cage about to burst, in degrees. */
const TILT = -7;

// ---- the slips on the cage's foot rail -----------------------------------------------------------------------------------

/** How a slip is set: its letters, its picture, what lies between its parts, its paper round them, and the paper round a price. */
type Set = { readonly px: number; readonly glyph: number; readonly gap: number; readonly pad: number; readonly rung: number };
type Sets = { readonly pays: Set; readonly bonus: Set };
/** The slips as they hang where there is room for both, and closer set where there is not: on a desk no number is under 16 px at 1728 (asked for so, 2026-12-24). */
const SETS: Readonly<Record<"desk" | "phone", { readonly wide: Sets; readonly close: Sets }>> = {
  desk: { wide: { pays: { px: 17, glyph: 18, gap: 3, pad: 8, rung: 5 }, bonus: { px: 17, glyph: 17, gap: 4, pad: 9, rung: 0 } }, close: { pays: { px: 16, glyph: 16, gap: 0, pad: 5, rung: 2 }, bonus: { px: 16, glyph: 16, gap: 2, pad: 5, rung: 0 } } },
  phone: { wide: { pays: { px: 12, glyph: 12, gap: 1, pad: 4, rung: 3 }, bonus: { px: 12, glyph: 12, gap: 2, pad: 5, rung: 0 } }, close: { pays: { px: 12, glyph: 11, gap: 0, pad: 3, rung: 1 }, bonus: { px: 12, glyph: 11, gap: 1, pad: 3, rung: 0 } } },
};
/** Between the two, and the line round a price. */
const APART = { desk: 5, phone: 2 }, EDGE = 1.5;

/** The prices a slip shows, with the number of things of the first: on a phone where the cage stands, and the next two. */
function pricesOf(pays: CageView["pays"], preview: PlayPreview | null, phone: boolean): { readonly from: number; readonly shown: readonly Pay[] } {
  const after = preview?.pays, now = pays.rungs;
  // More of them can be in it than now: what steps back out of the cells has its price there too (Group Photo, 2026-12-24).
  const rungs = after === undefined || after.at === 0 ? now : [...after.rungs, ...now.slice(after.rungs.length)];
  const from = phone ? Math.max(0, (after?.at ?? 0) - PHONE_RUNGS, Math.min(pays.at === 0 ? 0 : pays.at - 1, rungs.length - PHONE_RUNGS)) : 0;
  return { from, shown: rungs.slice(from, phone ? from + PHONE_RUNGS : undefined) };
}
/** How many in the room bring nothing (FREE PIZZA!), and whether it is the card held that would let some of them in (`held`). */
type Unpaid = { readonly n: number; readonly held: boolean };
/** They have a price of their own, after all the others: 0 (asked for so, 2026-12-24: the page says it while the card is held). */
function unpaidOf(pays: CageView["pays"], preview: PlayPreview | null): Unpaid | null {
  const now = pays.free ?? 0, then = preview?.pays.free ?? now;
  return now === 0 && then === 0 ? null : { n: Math.max(now, then), held: then > now };
}
const priceSays = (p: Pay): string => (p.most === p.least ? String(p.least) : `${p.least}–${p.most}`);
const bonusSays = (step: Step): string => (step.gives.n > 0 ? `${step.gives.kind === "card" ? "+" : ""}${step.gives.n}` : "");
const wideOf = (text: string, px: number): number => widthOf(text, px, "loud") * SPARE;
const chipWide = (says: string, s: Set): number => s.gap + 2 * (s.rung + EDGE) + wideOf(says, s.px);
const paysWide = (shown: readonly Pay[], unpaid: boolean, back: number, s: Set): number =>
  shown.length === 0 && !unpaid ? 0 : 2 * s.pad + s.glyph + shown.reduce((w, p) => w + chipWide(priceSays(p), s), 0) + (unpaid ? chipWide("0", s) + s.glyph + 1 : 0) + (back > 0 ? chipWide(`+${back}`, s) : 0);
const bonusWide = (step: Step, s: Set): number => 2 * s.pad + 2 * s.glyph + 1 + s.gap + (step.gives.n > 0 ? s.gap + wideOf(bonusSays(step), s.px) : 0);

/**
 * How the two hang in one line across `room` px: closer set where they are too wide, and where there is no room for both
 * even so, the bonus's is not there and the price's stays (asked for so, 2026-12-24). `unpaid`: the price has the 0 of
 * those who bring nothing beside it. `back`: what a door gives back at once, told beside the prices.
 */
export function slipsIn(room: number, shown: readonly Pay[], step: Step | null, on: "desk" | "phone", unpaid = false, back = 0): { readonly set: Sets; readonly bonus: boolean; readonly wide: number } {
  const priced = shown.length > 0 || unpaid;
  const wide = (set: Sets): number => paysWide(shown, unpaid, back, set.pays) + (step === null ? 0 : (priced ? APART[on] : 0) + bonusWide(step, set.bonus));
  const set = wide(SETS[on].wide) <= room ? SETS[on].wide : SETS[on].close;
  return wide(set) <= room || step === null || !priced ? { set, bonus: step !== null, wide: wide(set) } : slipsIn(room, shown, null, on, unpaid, back);
}

/** How far under the cage's foot a slip hangs at the most, the plate's own edge, and what is between the two at the least. */
const FOOT = { desk: { under: 12, edge: 3, clear: 4 }, phone: { under: 2, edge: 1.5, clear: 2.5 } };

/**
 * Where a line of slips `wide` across hangs: low, on the cage's foot rail, across the legs of whoever is in it and in front
 * of no face (asked for so, 2026-12-24; over the top rail are the fists and the locks). In the middle of the bars, or as far
 * to the gate as it takes to begin at the cage's edge. It is a part of the cage's `plate`, and stands on it as that grows a
 * second row (cage.tsx `CagePlate`), or on the page where there is none. `line`: the slips themselves, from there.
 */
export function onFootRail(cage: Rect, plate: Rect | null, wide: number, phone: boolean): { readonly at: CSSProperties; readonly line: CSSProperties } {
  const { under, edge, clear } = FOOT[phone ? "phone" : "desk"];
  const x = Math.max(cage.x + (cage.w * CAGE_BODY) / 2, cage.x + Math.min(cage.w, wide) / 2), foot = cage.y + cage.h + under;
  return {
    at: { position: "absolute", zIndex: 2, ...(plate === null ? { left: x, top: foot } : { left: x - plate.x - edge, bottom: `calc(100% + ${edge + Math.max(clear, plate.y - foot)}px)` }) },
    line: { position: "absolute", left: 0, bottom: 0, transform: "translateX(-50%)", display: "flex", alignItems: "flex-end", gap: APART[phone ? "phone" : "desk"] },
  };
}

/**
 * What hangs on the open cage, `rect` its own box and `plate` its plate's, which it is a part of (`onFootRail`): what the
 * cage pays while it is `open`, and beside that the room's bonus, which is told once the fight is `won` too. `tight`: the door would burst the cage, and they
 * hang askew; `burst`: it has, and as the bars give, the price the cage stood at comes off and falls to the floor
 * (2026-12-22). Beside its prices stands what a door gives back at once (`backIn`), now or with the card held. `clear`: a card is held, its prices are what he weighs, and every tooltip stands clear of them.
 */
export function CageSlips(props: { readonly cage: Pick<CageView, "pays" | "step"> & Partial<Pick<CageView, "things">>; readonly rect: Rect; readonly plate: Rect | null; readonly preview: PlayPreview | null; readonly open?: boolean; readonly won?: boolean; readonly tight?: boolean; readonly burst?: boolean; readonly clear?: boolean }) {
  const { rect, burst = false, open = true, won = false, clear = false } = props;
  const { pays } = props.cage;
  const store = useStore();
  const moves = useMoves();
  const phone = useForm() === "phone";
  const tag = useRef<HTMLDivElement>(null);
  const price = useRef<HTMLDivElement>(null);
  // The tag as it stood at the turn's end: its prices are gone as the burst is told, and it hangs there till the bars give.
  const stood = useRef({ pays, rect });
  const [falls, setFalls] = useState<"hangs" | "off" | null>(null);
  useLayoutEffect(() => {
    if (!burst || !moves || stood.current.pays.at === 0) return;
    setFalls("hangs");
    let hangs = true;
    const { h, w } = stood.current.rect;
    const stop = run(store.clock, (ms) => {
      const on = ms - GIVES;
      if (hangs && on >= 0) {
        hangs = false;
        setFalls("off");
      }
      if (tag.current !== null) tag.current.style.transform = `rotate(${on < 0 ? TILT + 2 * Math.sin(ms / 9) : 17 * Math.exp(-on / 170) * Math.cos(on / 48)}deg)`;
      if (price.current !== null && on >= 0) {
        // Thrown up off the rail, and down before the cage.
        const v = Math.min(1, on / PRICE.falls), lies = on - PRICE.falls;
        const bounce = lies < 0 ? 0 : 0.09 * h * Math.max(0, Math.sin((Math.PI * lies) / 170)) * (lies < 170 ? 1 : 0);
        price.current.style.transform = `translate(-50%, -50%) translate(${-0.34 * w * v}px, ${h * (0.04 * v - 1.5 * v * (1 - v)) - bounce}px) rotate(${-384 * v}deg) scale(${1 + (phone ? 0.5 : 0.9) * Math.min(1, v * 3)})`;
        price.current.style.opacity = String(Math.min(1, Math.max(0, (PRICE.lies - lies) / 120)));
      }
      if (on < PRICE.falls + PRICE.lies) return true;
      if (tag.current !== null) tag.current.style.transform = "";
      setFalls(null);
      return false;
    });
    return () => {
      stop();
      setFalls(null);
    };
  }, [store, moves, burst, phone]);
  useLayoutEffect(() => {
    if (!burst) stood.current = { pays, rect };
  });
  const was = stood.current;
  const lost = falls === "off" ? was.pays.rungs[was.pays.at - 1] : undefined;
  const now = falls === "hangs" ? was : { pays, rect };
  const preview = falls === null ? props.preview : null;
  // A card held has it back that was lost (2026-12-24), so its sign is there again.
  const then = won ? undefined : preview?.bonus, asks: Step | undefined = then === "back" && props.cage.step !== undefined ? { ...props.cage.step, now: "open" } : props.cage.step;
  const step: Step | null = asks === undefined || !(open || won) || !bonusShown(asks, won) ? null : won ? { ...asks, now: "met" } : asks;
  const { from, shown } = pricesOf(now.pays, preview, phone);
  const unpaid = open ? unpaidOf(now.pays, preview) : null;
  const [back, backThen] = falls === null ? [backIn(props.cage), backIn(props.cage, preview)] : [0, 0];
  const { set, bonus, wide } = slipsIn(now.rect.w, open ? shown : [], step, phone ? "phone" : "desk", unpaid !== null, backThen);
  const askew = props.tight === true || falls === "hangs";
  const { at, line } = onFootRail(now.rect, props.plate, wide, phone);
  return (
    <div data-cage-slips="" style={at}>
      <div style={line}>
        {open && (shown.length > 0 || unpaid !== null) && <PayTag tag={tag} pays={now.pays} from={from} shown={shown} unpaid={unpaid} back={back} backThen={backThen} preview={preview} set={set.pays} askew={askew} clear={clear} phone={phone} />}
        {step !== null && bonus && <BonusSign step={step} then={then} set={set.bonus} askew={askew} clear={clear} />}
      </div>
      {lost !== undefined && (
        <div ref={price} aria-hidden="true" data-price-lost="" className="display" style={{ position: "absolute", left: was.rect.w * 0.1, top: phone ? -12 : -17, display: "inline-flex", alignItems: "center", gap: 2, padding: phone ? "1px 3px" : "2px 5px", ...SLIP_LIT, fontSize: phone ? 12 : 17, lineHeight: 1, whiteSpace: "nowrap", pointerEvents: "none", zIndex: 3 }}>
          <Glyph name="prize" size={phone ? 12 : 18} />
          {amount(lost)}
        </div>
      )}
    </div>
  );
}

const hangs = (askew: boolean): CSSProperties => (askew ? { transform: `rotate(${TILT}deg)` } : {});

// ---- the room's bonus ---------------------------------------------------------------------------------------------------

type Step = NonNullable<CageView["step"]>;
/** The picture of what a bonus pays: health, prize money, a card, a fight named on the map. */
const PAID_IN = { heal: "health", gold: "prize", card: "deck", tip: "map" } as const;
/** The fight just won has paid its bonus, and is told so (slice.tsx `wonAfter`). */
export const bonusWon = (m: Pick<Model, "told" | "won">): boolean => m.told?.won === true && m.won?.bonus === true;
/** Whether a bonus has a sign in the fight: not one taken on the prize page, which has a button for it, and not one that can no longer be had. */
const bonusShown = (step: Step, won: boolean): boolean => !step.instead && (won || step.now !== "lost");
const bonusTip = (step: Step): { readonly title: string; readonly line: string } => ({ title: `Bonus: ${step.name}`, line: cap(stepSays(step)) });

/**
 * The room's bonus as one sign beside the cage's price (as asked, 2026-12-23: an icon and its number on the page, no
 * sentence beside it; the words under the pointer): the thumb, and what it pays. Lit once it is won. `then`: the card held
 * loses it, so it is struck, or has it back; either dashed, as all that will be is (2026-12-24).
 */
function BonusSign(props: { readonly step: Step; readonly then: PlayPreview["bonus"]; readonly set: Set; readonly askew: boolean; readonly clear: boolean }) {
  const { step, then, set } = props;
  const words = then === "lost" ? { title: `Bonus: ${step.name}`, line: "This card loses it." } : bonusTip(step);
  const tip = useTip(words, { focusable: false });
  const lit = step.now !== "open";
  return (
    <div {...tip} {...thingAttr("t:bonus")} role="img" aria-label={`${words.title}. ${words.line}`} data-step={step.now} {...(then === undefined ? {} : { "data-preview": "", "data-step-then": then })} {...(lit ? { "data-lit": "" } : {})} {...(props.clear ? { "data-tip-clear": "" } : { [TIP_SPARE]: "" })} className="display" style={{ ...SLIP, ...hangs(props.askew), position: "relative", gap: set.gap, padding: `4px ${set.pad}px`, fontSize: set.px, ...(lit ? SLIP_LIT : {}), ...(then === undefined ? {} : { outline: `${EDGE}px dashed ${PALETTE.ink}`, outlineOffset: -EDGE }) }}>
      <Glyph name="liked" size={set.glyph + 1} />
      <Glyph name={PAID_IN[step.gives.kind]} size={set.glyph} />
      {step.gives.n > 0 && <span>{bonusSays(step)}</span>}
      {then === "lost" && <GoneStroke in={set.pad - 2} />}
    </div>
  );
}

/**
 * What the cage pays. With a card held that leaves something in the cage, its prices are the ones after the play, the one
 * the cage then comes to dashed. Regression (a first-time player, 2026-12-22): Knitted for You held over the last thing
 * loose dashed the 1 of one thing, and its Special Guest, who counts for two, lit 4.
 */
function PayTag(props: { readonly tag: RefObject<HTMLDivElement | null>; readonly pays: CageView["pays"]; readonly from: number; readonly shown: readonly Pay[]; readonly unpaid: Unpaid | null; readonly back: number; readonly backThen: number; readonly preview: PlayPreview | null; readonly set: Set; readonly askew: boolean; readonly clear: boolean; readonly phone: boolean }) {
  const { set, phone } = props;
  const { at, rungs: now } = props.pays;
  const words = payTip(props.pays, props.back, props.unpaid?.n ?? 0);
  const tip = useTip(words, { focusable: false });
  const then = props.preview?.pays.at ?? at;
  const same = (k: number, p: Pay): boolean => p.least === now[k - 1]?.least && p.most === now[k - 1]?.most;
  return (
    <div {...tip} ref={props.tag} role="img" aria-label={`${words.title}. ${words.line}`} data-cage-pays={String(at)} {...(props.clear ? { "data-tip-clear": "" } : { [TIP_SPARE]: "" })} className="display" style={{ ...SLIP, ...hangs(props.askew), gap: set.gap, padding: `${phone ? 2 : 3}px ${set.pad}px`, fontSize: set.px }}>
      <Glyph name="prize" size={set.glyph} />
      {props.shown.map((p, i) => {
        const k = props.from + i + 1;
        const held = k === then && (then !== at || !same(k, p));
        const lit = k === at && !held;
        return (
          <span key={k} data-rung={k} {...(lit ? { "data-lit": "" } : {})} {...(held ? { "data-preview": "" } : {})} style={{ padding: `${phone ? 1 : 2}px ${set.rung}px`, borderRadius: 4, border: held ? `${EDGE}px dashed ${PALETTE.ink}` : `${EDGE}px solid transparent`, ...(lit ? { background: PALETTE.ink, color: PALETTE.paper } : {}) }}>
            <span {...(same(k, p) ? { "data-value-of": VALUE.pays(k) } : {})}>{p.least}</span>
            {p.most !== p.least && (
              <>
                –<span {...(same(k, p) ? { "data-value-of": VALUE.paysMost(k) } : {})}>{p.most}</span>
              </>
            )}
          </span>
        );
      })}
      {props.unpaid !== null && (
        <span data-pays-none={props.unpaid.n} {...(props.unpaid.held ? { "data-preview": "" } : {})} style={{ display: "inline-flex", alignItems: "center", gap: 1, padding: `${phone ? 1 : 2}px ${set.rung}px`, borderRadius: 4, border: `${EDGE}px ${props.unpaid.held ? `dashed ${PALETTE.ink}` : "solid transparent"}` }}>
          <Glyph name="loose" size={set.glyph} />0
        </span>
      )}
      {props.backThen > 0 && <span data-gives-back-in={String(props.backThen)} {...(props.backThen === props.back ? {} : { "data-preview": "" })} style={{ padding: `${phone ? 1 : 2}px ${set.rung}px`, borderRadius: 4, border: `${EDGE}px ${props.backThen === props.back ? "solid transparent" : `dashed ${PALETTE.ink}`}`, background: "var(--game-ink-teal)", color: PALETTE.paper }}>+{props.backThen}</span>}
    </div>
  );
}

/** The counting of what the cell just shut pays: the prices up to it, one for each thing in it, how many of them are counted, and how big its slam was (door.tsx). */
export type Tally = { readonly prices: readonly number[]; readonly counted: number; readonly big: number };

/** How long each price counted jumps, and the star behind the last of a full cage's, in ms. */
const POPS = { ms: 130, star: 420 };

/** The tag of the cell just shut, as it counts up to what it pays: 1, 4, 9, 16. */
export function CountPay(props: { readonly tally: Tally; readonly at: { readonly x: number; readonly y: number } }) {
  const { prices, counted, big } = props.tally;
  const phone = useForm() === "phone";
  const store = useStore();
  const moves = useMoves();
  const tag = useRef<HTMLDivElement>(null);
  const star = useRef<HTMLDivElement>(null);
  const last = counted >= prices.length;
  useLayoutEffect(() => {
    if (!moves || counted === 0) return;
    return run(store.clock, (ms) => {
      const left = Math.max(0, 1 - ms / POPS.ms) ** 2, v = Math.min(1, ms / POPS.star);
      // Each price larger than the one before, and the last, on its star, larger still before it is a tag like any other.
      const stands = big * (last ? 1.3 * (1 - ease(v, 0.55, 1)) : 0.6 * (counted / prices.length));
      if (tag.current !== null) tag.current.style.transform = `translate(-50%, -50%) rotate(${(counted % 2 === 0 ? 5 : -5) * left}deg) scale(${1 + stands + 0.45 * left})`;
      if (star.current !== null) {
        star.current.style.transform = `translate(-50%, -50%) rotate(${40 * v}deg) scale(${(0.7 + 0.5 * (1 - (1 - v) ** 3)) * (0.5 + 0.7 * big)})`;
        star.current.style.opacity = String(1 - ease(v, 0.6, 1));
      }
      return ms < (last ? POPS.star : POPS.ms);
    });
  }, [store, moves, counted]);
  if (counted === 0) return null;
  const size = phone ? 92 : 170;
  return (
    <>
      {last && big > 0 && moves && <div ref={star} aria-hidden="true" style={{ position: "absolute", left: props.at.x, top: props.at.y, lineHeight: 0, pointerEvents: "none", zIndex: 1 }} dangerouslySetInnerHTML={{ __html: look.star({ w: size, h: size }) }} />}
      <div ref={tag} aria-hidden="true" data-cell-counts={prices[counted - 1]} className="display" style={{ ...SLIP, position: "absolute", left: props.at.x, top: props.at.y, transform: "translate(-50%, -50%)", gap: 2, padding: phone ? "4px 5px 2px" : "6px 8px 4px", fontSize: phone ? 12 : 17, zIndex: 2 }}>
        <Strip small />
        <Glyph name="prize" size={phone ? 12 : 18} />
        <span>{prices[counted - 1]}</span>
      </div>
    </>
  );
}

/**
 * What a slip pays is gone with the card held: one stroke from edge to edge over the sign and its number. Regression (seen
 * on a still, 2026-12-24): a stroke through the number alone made a 1 a plus sign.
 */
function GoneStroke(props: { /** How far inside its box it begins and ends. */ readonly in: number }) {
  const phone = useForm() === "phone";
  return <span aria-hidden="true" data-gone-stroke="" style={{ position: "absolute", left: props.in, right: props.in, top: "50%", height: phone ? 2 : 3, borderRadius: 2, background: PALETTE.pink, transform: "translateY(-50%) rotate(-16deg)", pointerEvents: "none" }} />;
}

/**
 * A shut cell's tag: what it pays. `i`: its place among the fight's cells; `at`: the tag's middle. `then`: what it pays with
 * the card held played, where that is not the same: dashed, and what is gone struck through, so nobody counts a head there
 * and in the cage too (Group Photo; as asked, 2026-12-24).
 */
export function CellPay(props: { readonly i: number; readonly pays: number; readonly then?: number | undefined; readonly at: { readonly x: number; readonly y: number } }) {
  const phone = useForm() === "phone";
  const { pays, then = pays } = props, drops = then !== pays;
  const tip = useTip({ title: `This cell pays ${pays}`, line: drops ? "This card empties it. The next door pays for whoever was in it." : PAID }, { focusable: false });
  return (
    <div {...tip} role="img" aria-label={`This cell pays ${props.pays}. ${PAID}`} data-cell-pays={String(props.i)} {...(drops ? { "data-preview": "", "data-cell-then": String(then) } : {})} className="display" style={{ ...SLIP, position: "absolute", left: props.at.x, top: props.at.y, transform: "translate(-50%, -50%)", gap: 2, padding: phone ? "4px 5px 2px" : "6px 8px 4px", fontSize: phone ? 12 : 17, zIndex: 2, ...(drops ? { outline: `1.5px dashed ${PALETTE.ink}`, outlineOffset: -1.5 } : {}) }}>
      <Strip small />
      <span style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 2 }}>
        <Glyph name="prize" size={phone ? 12 : 18} />
        <span data-value-of={VALUE.cellPays(props.i)}>{pays}</span>
        {drops && <GoneStroke in={-1} />}
      </span>
      {drops && then > 0 && <span>{then}</span>}
    </div>
  );
}
