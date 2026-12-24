// The hand afloat (skin/swell.ts says how it looks): each card's own beat on the swell, the order in which they sink as the
// energy that would pay for them goes, and that energy itself: as many small flames as there are, the last on the wick.
// The hand is the shell's (ui/hand/Hand.tsx) or the phone's (phone/hand.tsx); nothing here takes a press of theirs.

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef } from "react";
import { hashId, pick } from "../../../packages/shell/src/art/seed.ts";
import { HAND_KEYS } from "../../../packages/shell/src/ui/hand/now.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { EncounterView } from "../../../packages/core/src/index.ts";
import { wickOf } from "../mechanics/wick.ts";
import type { PlayedCard, Stand } from "./flight.tsx";
import { useDrop } from "./flight.tsx";
import { Sums } from "./token.tsx";

/** How far apart two cards begin to sink, or to come up again, in ms at the plain speed: the light goes from one to the next. */
export const APART_MS = 90;
/** How far a card that can't be paid for lies under the others, in px, on the desk and on a phone. */
export const SINKS = { desk: 40, phone: 9 } as const;

const OF_HAND = '[data-region="fight"] :is([data-hand-card], .ph-slot[data-uid])';
/** The card of the hand at an element: of its place, or of its picture raised over the row (ui/hand/Hand.tsx). */
const cardOf = (el: Element): Element | null => el.closest(OF_HAND) ?? document.querySelector(`[data-hand-card="${el.closest("[data-raised]")?.getAttribute("data-raised") ?? ""}"]`);

/** Pressed, or asked for by its key, a card that can't be played doesn't go: its light gutters and it dips a little farther into the dark. */
function gutters(card: Element | null | undefined, pace: number): void {
  if (card?.hasAttribute("data-cant") !== true || pace === 0) return;
  // One that is raised is seen over its row, and its place under it.
  const raised = document.querySelector(`[data-raised="${card.getAttribute("data-hand-card") ?? ""}"]`), seen = raised ?? card;
  const ms = 460 * pace, dips = [{ translate: "0 0" }, { translate: "0 9px", offset: 0.35 }, { translate: "0 7px", offset: 0.6 }, { translate: "0 0" }];
  for (const el of raised === null ? card.querySelectorAll(":scope > button, :scope > .ph-rest") : [raised]) el.animate?.(dips, { duration: ms, easing: "ease-in-out" });
  seen.querySelector(".card-window, .ph-art")?.animate?.([{}, { opacity: 0.86, offset: 0.35 }, { opacity: 0.8, offset: 0.6 }, {}], { duration: ms, easing: "ease-in-out", pseudoElement: "::after" });
  (seen.querySelector(".ph-cost") ?? seen.querySelector(".card-cost"))?.animate?.([1, 0.25, 0.8, 0.12, 0.6, 1].map((opacity) => ({ opacity })), { duration: ms });
}

/** Gives each card of the hand on the page its beat, once, and its turn in going under or coming up. Draws nothing; it stands before the hand on the page. */
export function Swell({ pace }: { readonly pace: number }) {
  const low = useRef(new Map<string, boolean>());
  useLayoutEffect(() => {
    const press = (e: PointerEvent) => gutters(e.target instanceof Element ? cardOf(e.target) : null, pace);
    const key = (e: KeyboardEvent) => {
      const n = e.repeat ? -1 : HAND_KEYS.indexOf(e.key);
      if (n >= 0) gutters(document.querySelectorAll(OF_HAND)[n], pace);
    };
    window.addEventListener("pointerdown", press, { capture: true, passive: true });
    window.addEventListener("keydown", key, { capture: true, passive: true });
    return () => {
      window.removeEventListener("pointerdown", press, true);
      window.removeEventListener("keydown", key, true);
    };
  }, [pace]);
  useLayoutEffect(() => {
    const cards = [...document.querySelectorAll<HTMLElement>(OF_HAND)];
    const now = new Map<string, boolean>();
    let turn = 0;
    for (const [i, el] of cards.entries()) {
      const uid = el.dataset["handCard"] ?? el.dataset["uid"]!, sunk = el.hasAttribute("data-cant"), was = low.current.get(uid), set = (name: string, to: string) => el.style.setProperty(name, to);
      if (el.style.getPropertyValue("--beat") === "") {
        const own = hashId(`swell${uid}`), beat = pick(own, 1, 2.6, 3.9);
        set("--beat", `${beat}s`);
        set("--phase", `${-pick(own, 2, 0, 2 * beat)}s`);
        set("--lean", `${pick(own, 3, 0, 1) < 0.5 ? "-" : ""}${pick(own, 4, 3, 5) / 10}deg`);
      }
      // The lantern hangs over the hand's left end: its light lies thinner on every card after the first.
      set("--warm", `${Math.round(120 - (70 * i) / Math.max(4, cards.length - 1)) / 100}`);
      set("--late", `${was === undefined || was === sunk ? 0 : turn++ * APART_MS * pace}ms`);
      now.set(uid, sunk);
    }
    low.current = now;
  });
  return null;
}

/** Where the flames float, from the first, which stands on the wick, to the last, which goes first: aside, down, and how near; and the room of them all. */
const SEATS = {
  desk: { w: 176, h: 176, at: [[116, 132, 1.25], [66, 150, 1.12], [160, 126, 0.98], [84, 112, 0.92], [24, 142, 1], [140, 96, 0.8], [104, 88, 0.72], [54, 122, 0.8]] },
  phone: { w: 62, h: 56, at: [[41, 41, 0.62], [15, 47, 0.58], [57, 32, 0.46], [27, 36, 0.44], [5, 38, 0.46], [48, 24, 0.4], [34, 26, 0.38], [16, 34, 0.4]] },
} as const;

const FLIES_MS = 260;

/** Over the energy, what of it comes along to the next fight if this one is won now (Leave a Light On): so one sees what the next card costs. */
function Comes({ n, small }: { readonly n: number; readonly small: boolean }) {
  const tip = useTip({ title: `${n} Flame for the next fight`, line: "Win with the energy you have now and it comes along. Each card you play first costs you some of it." });
  return <span {...tip} role="img" aria-label={`${n} Flame for the next fight`} data-region="comes-along" className="lights-comes display"><Sums of={[["win"], ["flame", `+${n}`]]} size={small ? 13 : 22} /></span>;
}
/** Over the energy, what the next turn starts with while Owe the Ferryman is held: a single light. */
function Owed({ n, small }: { readonly n: number; readonly small: boolean }) {
  const said = `Your next turn starts with ${n} energy`, tip = useTip({ title: said, line: "You owe the rest of it." });
  return <span {...tip} role="img" aria-label={said} data-region="owed" className="lights-comes display"><Sums of={[["later"], ["energy", `${n}`]]} size={small ? 13 : 22} /></span>;
}
/** The Flame the energy left would be, as things stand or as the card held would leave them. */
export function comesAlong(enc: EncounterView, energy: number, then: { readonly enc: EncounterView } | null, will: number | null): number {
  if (then !== null) return (wickOf(then.enc)?.each ?? 0) * then.enc.energy;
  return (wickOf(enc)?.each ?? 0) * (will ?? energy);
}

/**
 * The energy left. `catches`: ending the turn now would light the wick. `played`, `stands`, `pace`: as flight.tsx has them:
 * what a card costs flies to it from here.
 */
export function Lights(props: { readonly n: number | null; /** The Flame it would be in the next fight, won with what the hand holds (`comesAlong`). */ readonly comes?: number; /** The energy the next turn would start with, where the card held sets it. */ readonly owed?: number | null; /** What the card held would leave of it: the flames it takes burn low, and the number says what is left. */ readonly will?: number | null; readonly turn: number; readonly catches: boolean; readonly at: { readonly x: number; readonly y: number }; readonly small?: boolean; readonly played: PlayedCard | null; readonly stands: ReadonlyMap<number, Stand>; readonly pace: number; readonly line: string }) {
  const { n, turn, catches, at, pace, will = null, comes = 0, owed = null } = props, { w, h, at: seats } = SEATS[props.small === true ? "phone" : "desk"];
  const tip = useTip({ title: n === null ? "Energy" : `${n} energy`, line: props.line });
  const was = useRef<{ n: number | null; turn: number; most: number }>({ n: null, turn, most: 0 }), stood = useRef(new Map<number, Stand>()), layer = useRef<HTMLDivElement>(null), dropped = useDrop();
  // A light spent this turn leaves the cork it stood on.
  const most = Math.min(seats.length, Math.max(n ?? 0, was.current.turn === turn ? was.current.most : 0));
  const seen = Math.min(seats.length, n ?? 0);
  useLayoutEffect(() => {
    const before = was.current, fell = before.turn === turn && before.n !== null && n !== null ? Math.min(seats.length, before.n) - seen : 0;
    const stand = props.played === null ? undefined : stood.current.get(props.played.uid)?.at, to = dropped() ?? (stand === undefined ? null : { x: stand.x + stand.w / 2, y: stand.y + stand.h * 0.4 });
    was.current = { n, turn, most };
    for (const [uid, s] of props.stands) stood.current.set(uid, s);
    if (fell <= 0 || to === null || pace === 0 || layer.current === null) return;
    for (let i = 0; i < fell; i++) {
      const seat = seats[seen + i]!, from = { x: at.x + seat[0], y: at.y + seat[1] }, el = document.createElement("i");
      el.className = "spent-light";
      Object.assign(el.style, { left: `${from.x}px`, top: `${from.y}px` });
      layer.current.append(el);
      if (typeof el.animate !== "function") { el.remove(); continue; }
      const x = to.x - from.x, y = to.y - from.y, up = -30 - 0.12 * Math.abs(x);
      el.animate([0, 0.25, 0.5, 0.75, 1].map((u): Keyframe => ({ translate: `${x * u}px ${y * u + up * 4 * u * (1 - u)}px`, scale: seat[2] * (1 + 0.35 * u), opacity: u === 1 ? 0.2 : 1 })), { duration: FLIES_MS * pace, delay: i * 50 * pace, easing: "cubic-bezier(0.4, 0, 0.8, 0.7)", fill: "both" }).onfinish = () => el.remove();
    }
  });
  return (
    <>
      <div {...tip} role="img" aria-label={`Energy ${n ?? ""}`} className="lights" data-catches={catches ? "" : undefined} data-comes={comes > 0 ? "" : undefined} data-none={n === 0 ? "" : undefined} data-would={will === null ? undefined : ""} style={{ left: at.x, top: at.y, width: w, height: h }}>
        {seats.slice(0, Math.max(1, most)).map(([x, y, near], i) => (
          <span key={i} className="light" data-lit={i < seen || (i === 0 && catches) ? "" : undefined} data-wick={i === 0 ? "" : undefined} data-goes={will !== null && i >= will && i < seen ? "" : undefined} style={{ left: x, top: y, zIndex: Math.round(y), "--k": near, "--beat": `${1.1 + ((i * 0.37) % 0.7)}s`, "--phase": `${-0.6 * i}s` } as CSSProperties}>
            <i className={i === 0 ? "light-dish" : "light-cork"} />
            <i className="light-streak" />
            <i className="light-halo" />
            <i className="light-flame" />
          </span>
        ))}
        <span className="lights-n display" style={{ zIndex: 200 }}><span data-value-of="energy">{will ?? n ?? ""}</span></span>
        {owed !== null ? <Owed n={owed} small={props.small === true} /> : comes > 0 && <Comes n={comes} small={props.small === true} />}
      </div>
      <div ref={layer} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "var(--z-flight)" }} />
    </>
  );
}
