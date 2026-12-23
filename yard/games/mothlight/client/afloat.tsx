// The hand afloat (skin/swell.ts says how it looks): each card's own beat on the swell, the order in which they sink as the
// energy that would pay for them goes, and that energy itself: as many small flames as there are, the last on the wick.
// The hand is the shell's (ui/hand/Hand.tsx) or the phone's (phone/hand.tsx); nothing here takes a press of theirs.

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef } from "react";
import { hashId, pick } from "../../../packages/shell/src/art/seed.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { PlayedCard, Stand } from "./flight.tsx";
import { useDrop } from "./flight.tsx";

/** How far apart two cards begin to sink, or to come up again, in ms at the plain speed: the light goes from one to the next. */
export const APART_MS = 70;
/** How far a card that can't be paid for lies under the others, in px, on the desk and on a phone. */
export const SINKS = { desk: 40, phone: 14 } as const;

/** Gives each card of the hand on the page its beat, once, and its turn in going under or coming up. Draws nothing. */
export function Swell({ pace }: { readonly pace: number }) {
  const low = useRef(new Map<string, boolean>());
  useLayoutEffect(() => {
    const cards = [...document.querySelectorAll<HTMLElement>('[data-region="fight"] :is([data-hand-card], .ph-slot[data-uid])')];
    const now = new Map<string, boolean>();
    let turn = 0;
    for (const el of cards) {
      const uid = el.dataset["handCard"] ?? el.dataset["uid"]!, sunk = el.hasAttribute("data-cant"), was = low.current.get(uid), set = (name: string, to: string) => el.style.setProperty(name, to);
      if (el.style.getPropertyValue("--beat") === "") {
        const own = hashId(`swell${uid}`), beat = pick(own, 1, 2.6, 3.9);
        set("--beat", `${beat}s`);
        set("--phase", `${-pick(own, 2, 0, 2 * beat)}s`);
        set("--lean", `${pick(own, 3, 0, 1) < 0.5 ? "-" : ""}${pick(own, 4, 3, 5) / 10}deg`);
      }
      set("--late", `${was === undefined || was === sunk ? 0 : turn++ * APART_MS * pace}ms`);
      now.set(uid, sunk);
    }
    low.current = now;
  });
  return null;
}

/** Where the flames float, from the first, which stands on the wick, to the last, which goes first: aside, down, and how near. */
const SEATS = [[116, 128, 1], [80, 142, 0.98], [150, 140, 0.96], [92, 104, 0.8], [138, 100, 0.78], [60, 118, 0.84], [164, 112, 0.76], [116, 86, 0.68]] as const;
export const LIGHTS = { w: 176, h: 172 } as const;

const FLIES_MS = 260;

/**
 * The energy left. `catches`: ending the turn now would light the wick. `played`, `stands`, `pace`: as flight.tsx has them:
 * what a card costs flies to it from here.
 */
export function Lights(props: { readonly n: number | null; readonly turn: number; readonly catches: boolean; readonly at: { readonly x: number; readonly y: number; readonly k?: number }; readonly played: PlayedCard | null; readonly stands: ReadonlyMap<number, Stand>; readonly pace: number; readonly line: string }) {
  const { n, turn, catches, at, pace } = props, k = at.k ?? 1;
  const tip = useTip({ title: n === null ? "Energy" : `${n} energy`, line: props.line });
  const was = useRef<{ n: number | null; turn: number; most: number }>({ n: null, turn, most: 0 }), stood = useRef(new Map<number, Stand>()), layer = useRef<HTMLDivElement>(null), dropped = useDrop();
  // A light spent this turn leaves the cork it stood on.
  const most = Math.min(SEATS.length, Math.max(n ?? 0, was.current.turn === turn ? was.current.most : 0));
  const seen = Math.min(SEATS.length, n ?? 0);
  useLayoutEffect(() => {
    const before = was.current, fell = before.turn === turn && before.n !== null && n !== null ? Math.min(SEATS.length, before.n) - seen : 0;
    const stand = props.played === null ? undefined : stood.current.get(props.played.uid)?.at, to = dropped() ?? (stand === undefined ? null : { x: stand.x + stand.w / 2, y: stand.y + stand.h * 0.4 });
    was.current = { n, turn, most };
    for (const [uid, s] of props.stands) stood.current.set(uid, s);
    if (fell <= 0 || to === null || pace === 0 || layer.current === null) return;
    for (let i = 0; i < fell; i++) {
      const seat = SEATS[seen + i]!, from = { x: at.x + seat[0] * k, y: at.y + seat[1] * k }, el = document.createElement("i");
      el.className = "spent-light";
      Object.assign(el.style, { left: `${from.x}px`, top: `${from.y}px` });
      layer.current.append(el);
      if (typeof el.animate !== "function") { el.remove(); continue; }
      const x = to.x - from.x, y = to.y - from.y, up = -30 - 0.12 * Math.abs(x);
      el.animate([0, 0.25, 0.5, 0.75, 1].map((u): Keyframe => ({ translate: `${x * u}px ${y * u + up * 4 * u * (1 - u)}px`, scale: k * seat[2] * (1 + 0.35 * u), opacity: u === 1 ? 0.2 : 1 })), { duration: FLIES_MS * pace, delay: i * 50 * pace, easing: "cubic-bezier(0.4, 0, 0.8, 0.7)", fill: "both" }).onfinish = () => el.remove();
    }
  });
  return (
    <>
      <div {...tip} role="img" aria-label={`Energy ${n ?? ""}`} className="lights" data-catches={catches ? "" : undefined} data-none={n === 0 ? "" : undefined} style={{ left: at.x, top: at.y, width: LIGHTS.w * k, height: LIGHTS.h * k }}>
        {SEATS.slice(0, Math.max(1, most)).map(([x, y, near], i) => (
          <span key={i} className="light" data-lit={i < seen || (i === 0 && catches) ? "" : undefined} data-wick={i === 0 ? "" : undefined} style={{ left: x * k, top: y * k, zIndex: Math.round(y), "--k": near * k, "--beat": `${1.1 + ((i * 0.37) % 0.7)}s`, "--phase": `${-0.6 * i}s` } as CSSProperties}>
            <i className={i === 0 ? "light-dish" : "light-cork"} />
            <i className="light-streak" />
            <i className="light-halo" />
            <i className="light-flame" />
          </span>
        ))}
        <span className="lights-n display" style={{ zIndex: 200 }}><span data-value-of="energy">{n ?? ""}</span></span>
      </div>
      <div ref={layer} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "var(--z-flight)" }} />
    </>
  );
}
