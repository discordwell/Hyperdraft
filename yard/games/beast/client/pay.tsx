// What the cage pays, on his tag that hangs from it, and on the tag of each cell shut (the owner's page brief,
// 2026-12-22: heads squared, "two pay 4, three pay 9", was read on the reward page, after the choice). The tag is a row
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
import { stepSays } from "../mechanics/cage/words.ts";
import { look } from "./art.tsx";
import { run, useMoves } from "./door.tsx";
import type { CageView, Model, PlayPreview } from "./shape.tsx";
import { VALUE } from "./shape.tsx";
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

/** The tag's words: what each number of things pays while the cage is empty, then what one more would make it. */
export function payTip(pays: CageView["pays"]): TipWords & { readonly line: string } {
  const { at, rungs } = pays;
  if (at === 0) {
    const each = rungs.slice(0, 3).map((p, i) => (i === 0 ? `1 thing shut in it pays ${amount(p)} ${MONEY}` : i === 1 ? `2 together pay ${amount(p)}` : `${i + 1} pay ${amount(p)}`));
    return { title: "What the cage pays", line: `${each.join(", ")}. ${PAID}` };
  }
  const next = rungs[at];
  return { title: `This cage pays ${amount(rungs[at - 1]!)}`, line: `${next === undefined ? "" : `One more in it before the door shuts makes it ${amount(next)}. `}${PAID}` };
}

/** The same, what the cells shut so far pay, and the room's bonus while it can be had, as the rows a phone's cage lists under a tap. */
export function payRows(pays: CageView["pays"], step?: CageView["step"]): readonly { readonly title: string; readonly line: string }[] {
  const shut = pays.shut.reduce((n, x) => n + x, 0);
  return [...(pays.rungs.length === 0 ? [] : [payTip(pays)]), ...(shut === 0 ? [] : [{ title: `Your shut cells pay ${shut}`, line: PAID }]), ...(step === undefined || !bonusShown(step, false) ? [] : [bonusTip(step)])];
}

/** The prices a phone's short tag has room for: where the cage stands, and the next two. */
const PHONE_RUNGS = 3;

/** How a price that came off falls, in ms, and how long it lies there. */
const PRICE = { falls: 460, lies: 330 };

/**
 * The open cage's tag, on `rect`, the cage's own box. `tight`: the door would burst the cage, and it hangs by a corner;
 * `burst`: it has, and as the bars give, the price the tag stood at comes off it and falls to the floor (2026-12-22).
 */
export function CagePay(props: { readonly pays: CageView["pays"]; readonly preview: PlayPreview | null; readonly rect: Rect; readonly tight?: boolean; readonly burst?: boolean; /** A card is held: its prices are what he weighs, and every tooltip stands clear of them. */ readonly clear?: boolean; /** Somebody lies in the cage with nobody in front of him: a phone's tag stands on the rail, or it would hide him. */ readonly over?: boolean; /** SCP-2317's locks are on the rail (`tagAt`). */ readonly gate?: boolean }) {
  const { pays, rect, burst = false } = props;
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
      if (tag.current !== null) tag.current.style.transform = `translateX(-50%) rotate(${on < 0 ? TILT + 2 * Math.sin(ms / 9) : 17 * Math.exp(-on / 170) * Math.cos(on / 48)}deg)`;
      if (price.current !== null && on >= 0) {
        const v = Math.min(1, on / PRICE.falls), lies = on - PRICE.falls;
        const bounce = lies < 0 ? 0 : 0.09 * h * Math.max(0, Math.sin((Math.PI * lies) / 170)) * (lies < 170 ? 1 : 0);
        price.current.style.transform = `translate(-50%, -50%) translate(${-0.34 * w * v}px, ${h * ((phone ? 0.55 : 0.63) * v ** 2 - 0.55 * v * (1 - v)) - bounce}px) rotate(${-384 * v}deg) scale(${1 + (phone ? 0.5 : 0.9) * Math.min(1, v * 3)})`;
        price.current.style.opacity = String(Math.min(1, Math.max(0, (PRICE.lies - lies) / 120)));
      }
      if (on < PRICE.falls + PRICE.lies) return true;
      if (tag.current !== null) tag.current.style.transform = "translateX(-50%)";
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
  const shown = falls === "hangs" ? was : { pays, rect };
  return (
    <>
      <PayTag tag={tag} pays={shown.pays} rect={shown.rect} preview={falls === null ? props.preview : null} tight={props.tight === true || falls === "hangs"} clear={props.clear === true} over={phone && props.over === true} gate={props.gate === true} />
      {lost !== undefined && (
        <div ref={price} aria-hidden="true" data-price-lost="" className="display" style={{ position: "absolute", left: was.rect.x + was.rect.w * 0.52, top: was.rect.y + was.rect.h * 0.2, display: "inline-flex", alignItems: "center", gap: 2, padding: phone ? "1px 3px" : "2px 5px", ...SLIP_LIT, fontSize: phone ? 12 : 17, lineHeight: 1, whiteSpace: "nowrap", pointerEvents: "none", zIndex: 3 }}>
          <Glyph name="prize" size={phone ? 12 : 18} />
          {amount(lost)}
        </div>
      )}
    </>
  );
}

/** How the tag hangs on a cage about to burst, in degrees. */
const TILT = -7;

/** How far over the cage's top a phone's tag starts where it stands on the rail: its own height, less what it lays over the rail. */
const OVER = 17;

/**
 * The middle of the tag's upper edge on the cage. `gate`: it hangs on the open gate, for the rail has SCP-2317's locks on it
 * (asked for so, 2026-12-24).
 */
const tagAt = (r: Rect, phone: boolean, over: boolean, gate: boolean): { readonly left: number; readonly top: number } =>
  gate ? { left: r.x + r.w * 0.92, top: r.y + r.h * 0.05 } : { left: r.x + r.w * 0.42, top: over ? r.y - OVER : r.y + Math.max(5, r.h * 0.07) + r.h * (phone ? 0.03 : 0.1) };
/** The tag's height, as its letters, its rungs' frames and its paper make it. */
const TAG_H = { phone: 23, desk: 35 };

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
 * The room's bonus as one sign under the cage's price tag (as asked, 2026-12-23: an icon and its number on the page, no
 * sentence beside it; the words under the pointer): the thumb, and what it pays. Lit once it is won, gone once it can no
 * longer be had. `won`: the fight is won and has paid it. `then`: the card held loses it, so it is struck, or has it back;
 * either dashed, as all that will be is (2026-12-24).
 */
export function BonusSign(props: { readonly step: Step; readonly won: boolean; readonly then?: PlayPreview["bonus"] | undefined; readonly rect: Rect; readonly tight?: boolean; readonly over?: boolean; readonly gate?: boolean; readonly clear?: boolean }) {
  const phone = useForm() === "phone";
  const { then } = props;
  const step: Step = props.won ? { ...props.step, now: "met" } : then === "back" ? { ...props.step, now: "open" } : props.step;
  const words = then === "lost" ? { title: `Bonus: ${step.name}`, line: "This card loses it." } : bonusTip(step);
  const tip = useTip(words, { focusable: false });
  if (!bonusShown(step, props.won)) return null;
  const { left, top } = tagAt(props.rect, phone, phone && props.over === true, props.gate === true), under = (phone ? TAG_H.phone : TAG_H.desk) + 1;
  const lit = step.now !== "open", size = phone ? 12 : 17;
  return (
    <div {...tip} {...thingAttr("t:bonus")} role="img" aria-label={`${words.title}. ${words.line}`} data-step={step.now} {...(then === undefined ? {} : { "data-preview": "", "data-step-then": then })} {...(lit ? { "data-lit": "" } : {})} {...(props.clear === true ? { "data-tip-clear": "" } : { [TIP_SPARE]: "" })} className="display" style={{ ...SLIP, position: "absolute", left, top: top + under, transform: `translateX(-50%)${props.tight === true ? ` rotate(${TILT}deg)` : ""}`, transformOrigin: `50% ${-under}px`, gap: phone ? 2 : 4, padding: phone ? "3px 5px" : "5px 9px", fontSize: size, zIndex: 2, ...(lit ? SLIP_LIT : {}), ...(then === undefined ? {} : { outline: `1.5px dashed ${PALETTE.ink}`, outlineOffset: -1.5 }) }}>
      <Glyph name="liked" size={size + 1} />
      <Glyph name={PAID_IN[step.gives.kind]} size={size} />
      {step.gives.n > 0 && <span>{step.gives.kind === "card" ? `+${step.gives.n}` : step.gives.n}</span>}
      {then === "lost" && <span style={{ position: "absolute", left: 6, right: 6, top: 0, bottom: 0 }}><GoneStroke phone={phone} /></span>}
    </div>
  );
}

/**
 * The tag itself. With a card held that leaves something in the cage, its prices are the ones after the play, the one the
 * cage then comes to dashed. Regression (a first-time player, 2026-12-22): Knitted
 * for You held over the last thing loose dashed the 1 of one thing, and its Special Guest, who counts for two, lit 4.
 */
function PayTag(props: { readonly tag: RefObject<HTMLDivElement | null>; readonly pays: CageView["pays"]; readonly preview: PlayPreview | null; readonly rect: Rect; readonly tight: boolean; readonly clear: boolean; readonly over: boolean; readonly gate: boolean }) {
  const phone = useForm() === "phone";
  const { at, rungs: now } = props.pays;
  const words = payTip(props.pays);
  const tip = useTip(words, { focusable: false });
  const after = props.preview?.pays;
  const then = after?.at ?? at;
  const same = (k: number, p: Pay): boolean => p.least === now[k - 1]?.least && p.most === now[k - 1]?.most;
  // More of them can be in it than now: what steps back out of the cells has its price on the tag too (Group Photo, 2026-12-24).
  const rungs = after === undefined || then === 0 ? now : [...after.rungs, ...now.slice(after.rungs.length)];
  if (rungs.length === 0) return null;
  const from = phone ? Math.max(0, then - PHONE_RUNGS, Math.min(at === 0 ? 0 : at - 1, rungs.length - PHONE_RUNGS)) : 0;
  const shown = rungs.slice(from, phone ? from + PHONE_RUNGS : undefined);
  const r = props.rect;
  // Where the drawing hangs it (skin/cage.ts `openCage`): from the middle of the cage's top rail.
  const place: CSSProperties = { ...tagAt(r, phone, props.over, props.gate), transform: `translateX(-50%)${props.tight ? ` rotate(${TILT}deg)` : ""}`, transformOrigin: "50% 0" };
  return (
    <div {...tip} ref={props.tag} role="img" aria-label={`${words.title}. ${words.line}`} data-cage-pays={String(at)} {...(props.clear ? { "data-tip-clear": "" } : { [TIP_SPARE]: "" })} className="display" style={{ ...SLIP, position: "absolute", ...place, gap: phone ? 1 : 3, padding: phone ? "4px 4px 2px" : "6px 8px 4px", fontSize: phone ? 12 : 17, zIndex: 2 }}>
      <Strip small={phone} />
      <Glyph name="prize" size={phone ? 12 : 18} />
      {shown.map((p, i) => {
        const k = from + i + 1;
        const held = k === then && (then !== at || !same(k, p));
        const lit = k === at && !held;
        return (
          <span key={k} data-rung={k} {...(lit ? { "data-lit": "" } : {})} {...(held ? { "data-preview": "" } : {})} style={{ padding: phone ? "1px 3px" : "2px 5px", borderRadius: 4, border: held ? `1.5px dashed ${PALETTE.ink}` : "1.5px solid transparent", ...(lit ? { background: PALETTE.ink, color: PALETTE.paper } : {}) }}>
            <span {...(same(k, p) ? { "data-value-of": VALUE.pays(k) } : {})}>{p.least}</span>
            {p.most !== p.least && (
              <>
                –<span {...(same(k, p) ? { "data-value-of": VALUE.paysMost(k) } : {})}>{p.most}</span>
              </>
            )}
          </span>
        );
      })}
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
function GoneStroke({ phone }: { readonly phone: boolean }) {
  return <span aria-hidden="true" data-gone-stroke="" style={{ position: "absolute", left: -1, right: -1, top: "50%", height: phone ? 2 : 3, borderRadius: 2, background: PALETTE.pink, transform: "translateY(-50%) rotate(-16deg)", pointerEvents: "none" }} />;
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
        {drops && <GoneStroke phone={phone} />}
      </span>
      {drops && then > 0 && <span>{then}</span>}
    </div>
  );
}
