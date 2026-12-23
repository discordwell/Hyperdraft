// The machine at work (2026-12-23): his coin goes in at the slot, the coils of the tray he paid for turn, what stood on them
// tips over the edge and drops to the mouth at its foot, and goes from there to the bar; or the chute takes a card, and its
// flap falls. By the times of the step that tells it (stops.ts), so what is heard is heard as it is seen.

import type { CSSProperties, ReactNode } from "react";
import { useRef } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import type { Plan } from "./machine.tsx";
import { COILS, COIL_R, chuteFlap } from "./machine.tsx";
import { ease, leap, swell } from "./skin/foe-pose.ts";
import { Painted } from "./skin/painted.tsx";
import type { Hands, Spot } from "./stop-moves.ts";
import { jumps, kept, useStop } from "./stop-moves.ts";
import { STOPS } from "./stops.ts";

/** A card on its way down the chute: as it was drawn beside his deck, and where that was on the glass. */
export type Dropped = { readonly face: ReactNode; readonly w: number; readonly h: number; readonly from: DOMRect | null };
/** What the machine does: sells the tray in a hatch, or takes a card. */
export type Does = { readonly on: "buys"; readonly tray: string; readonly hatch: number } | { readonly on: "takesOut"; readonly card: Dropped | null };

const mix = (a: number, b: number, u: number): number => a + (b - a) * u;
const share = (t: number, from: number, to: number): number => Math.min(1, Math.max(0, (t - from) / (to - from)));
const box = (r: Rect): CSSProperties => ({ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, pointerEvents: "none" });
const middle = (r: Rect): Spot => ({ x: r.x + r.w / 2, y: r.y + r.h / 2, w: r.w, h: r.h });

/** Stands a thing with its middle at (x, y), `k` as large as it stood at `from`; what is under `foot` is behind the front. */
function stands(el: HTMLElement, from: Spot, x: number, y: number, k: number, foot: number | null = null): void {
  el.style.transform = `translate(${x - from.x}px, ${y - from.y}px) scale(${k})`;
  el.style.clipPath = foot === null ? "" : `inset(-30px -30px ${Math.max(-30, (y + (from.h * k) / 2 - foot) / k)}px -30px)`;
}

/** The coin: up from the plate his money is read on, and down into the slit. */
function coinIn(el: HTMLElement, p: Plan, d: number, t: number): void {
  const from = middle(p.slot), x = p.slit.x + p.slit.w / 2, y = p.slit.y + p.slit.h / 2, up = y - d * 0.85, { coin } = STOPS.pays;
  const at = t < coin * 0.5 ? mix(from.y, up, ease(t, 0, coin * 0.5)) : mix(up, y + d / 2, share(t, coin * 0.5, coin) ** 2);
  el.style.opacity = t <= 0 || t >= coin ? "0" : "1";
  el.style.transform = `translate(${x - d / 2}px, ${at - d / 2}px)`;
  el.style.clipPath = `inset(-2px -2px ${Math.max(-2, at + d / 2 - y)}px -2px)`;
}

/** The mouth's flap: knocked as things hit the tray behind it, up as they come out, and down again in two swings. */
const flapAt = (t: number): number => {
  const { drops, opens } = STOPS.buys, on = t - opens - 60;
  return -9 * swell(t, drops, drops + 20, drops + 50) - 64 * swell(t, opens - 10, opens + 60, opens + 200) + (on < 140 ? 0 : 9 * Math.exp(-(on - 140) / 70) * Math.sin((on - 140) / 28));
};

/** A tray's things from its hatch to the bar. */
function sells(host: HTMLElement, hands: Hands, p: Plan, tray: string, hatch: number): (t: number) => void {
  const { turns, tips, drops, opens, lands, next } = STOPS.buys;
  const r = p.hatches[hatch]!, foot = r.y + r.h, mouth = middle(p.mouth ?? { x: r.x, y: Math.min(foot, p.body.h) - 14, w: r.w, h: 28 });
  const stand = [...host.querySelectorAll<HTMLElement>("[data-tray]")].find((x) => x.getAttribute("data-tray") === tray)?.closest<HTMLElement>("[data-in-hatch]") ?? null;
  const things = [...(stand?.querySelectorAll<HTMLElement>("[data-moved]") ?? [])].map((el, i, all) => {
    const from = hands.at(el);
    const trophy = el.getAttribute("data-moved") === "trophy";
    return { el: hands.takes(el), from, trophy, to: kept(hands, trophy ? "trophies" : "deck"), beside: i - (all.length - 1) / 2, lands: lands + i * next, out: opens + i * next * 0.6 };
  });
  if (stand !== null) hands.takes(stand).style.zIndex = "5";
  const flap = host.querySelector<HTMLElement>("[data-flap]"), deck = document.querySelector<HTMLElement>('[data-region="run-bar"] [data-value-of="deck"]')?.parentElement ?? null;
  for (const el of [host, flap, deck]) if (el !== null) hands.takes(el);
  return (t) => {
    if (flap !== null) flap.style.transform = `perspective(600px) rotateX(${flapAt(t)}deg)`;
    host.style.transform = `translateY(${2.4 * swell(t, drops, drops + 16, drops + 80)}px)`;
    for (const { el, from, trophy, to, beside, lands: there, out } of things) {
      const shoved = 0.5 * ease(t, turns, turns + 80) + 0.5 * ease(t, turns + 110, tips), fell = share(t, tips, drops) ** 2;
      if (t < out) {
        // On a phone the front ends at the hatch: what falls out of it lies there.
        el.style.visibility = t >= drops && p.mouth !== null ? "hidden" : "visible";
        const far = foot - (from.y - from.h / 2) + 4;
        stands(el, from, from.x, from.y + 5 * shoved + fell * (p.mouth === null ? far * 0.4 : far), 1 + 0.07 * shoved - (p.mouth === null ? 0.4 * fell : 0), p.mouth === null ? null : foot);
        continue;
      }
      const u = ease(t, out, there), small = 0.46, end = to ?? mouth;
      // A card is in his deck then; a trophy stands where the bar will show it.
      el.style.visibility = t < there || trophy ? "visible" : "hidden";
      stands(el, from, mix(mouth.x + beside * from.w * small * 1.1, end.x, u), mix(mouth.y, end.y, u) - leap(t, out, there, 46), mix(small * mix(0.6, 1, share(t, out, out + 60)), 26 / from.h, u * u));
    }
    if (deck !== null) deck.style.transform = things.map((x) => jumps((t - x.lands) / 110)).find((x) => x !== "") ?? "";
  };
}

/** A card down the chute, and the flap after it. */
function swallows(hands: Hands, host: HTMLElement, p: Plan, card: HTMLElement | null, flap: HTMLElement, from: DOMRect | null): (t: number) => void {
  const { mouth, in: gone, shuts } = STOPS.takesOut, c = p.chute, hole = middle(c), words = host.querySelector<HTMLElement>("[data-chute]");
  const was = card === null ? hole : hands.at(card), stood = from === null ? { ...hole, h: was.h } : hands.at(from), k = (c.w * 0.4) / was.w;
  if (words !== null) hands.takes(words);
  hands.takes(host);
  return (t) => {
    if (words !== null) words.style.opacity = String(1 - ease(t, 0, 120));
    if (card !== null) {
      const u = ease(t, 0, mouth), v = share(t, mouth, gone) ** 2, over = c.y + c.h * 0.3;
      card.style.visibility = t < gone ? "visible" : "hidden";
      stands(card, was, mix(stood.x, hole.x, u), mix(stood.y, over, u) - leap(t, 0, mouth, 30) + v * (c.y + c.h - over + (was.h * k) / 2 + 4), mix(stood.h / was.h, k, u), t < mouth ? null : c.y + c.h);
    }
    const falls = share(t, gone - 60, shuts) ** 2, on = t - shuts;
    flap.style.visibility = t < gone - 60 ? "hidden" : "visible";
    flap.style.transform = `perspective(700px) rotateX(${on < 0 ? 84 * (1 - falls) : 11 * Math.exp(-on / 45) * Math.abs(Math.sin(on / 30))}deg)`;
    host.style.transform = `translateY(${2 * swell(t, shuts, shuts + 16, shuts + 80)}px)`;
  };
}

/** Three quarters of a turn of wire, which comes round before what stands on the coil. */
function Loop(props: { readonly r: Rect; readonly x: number; readonly u: number }) {
  const { r, x, u } = props, wide = r.w * COIL_R, side = 2 * wide + 8 * u, all = 2 * Math.PI * wide;
  const ring = { cx: side / 2, cy: side / 2, r: wide, fill: "none", strokeDasharray: `${all * 0.72} ${all}`, strokeLinecap: "round" } as const;
  return (
    <svg data-loop="" aria-hidden="true" width={side} height={side} style={{ position: "absolute", left: r.w * x - side / 2, top: r.h - 9 * u - wide - side / 2, opacity: 0 }}>
      <circle {...ring} stroke="#05070bcc" strokeWidth={7 * u} />
      <circle {...ring} stroke="#ead7ac" strokeWidth={4 * u} />
    </svg>
  );
}

/** What moves on the machine's front as it works, over the page's own things. */
export function Working(props: { readonly p: Plan; readonly does: Does }) {
  const { p, does } = props;
  const all = useRef<HTMLDivElement>(null), d = Math.max(14, 30 * p.u);
  const buys = does.on === "buys", card = buys ? null : does.card;
  useStop(all, does.on, (el, hands) => {
    const host = el.parentElement!, coin = el.querySelector<HTMLElement>("[data-coin]")!, loops = [...el.querySelectorAll<SVGElement>("[data-loop]")];
    const { turns, tips } = STOPS.buys;
    const rest = buys ? sells(host, hands, p, does.tray, does.hatch) : swallows(hands, host, p, el.querySelector<HTMLElement>("[data-dropped]"), el.querySelector<HTMLElement>("[data-chute-flap]")!, card?.from ?? null);
    return (t) => {
      coinIn(coin, p, d, t);
      for (const [i, loop] of loops.entries()) {
        loop.style.opacity = String(ease(t, turns - 30, turns + 30) * (1 - ease(t, tips + 40, tips + 100)));
        loop.style.transform = `rotate(${(i === 0 ? 1 : -1) * mix(-200, 340, ease(t, turns - 20, tips + 60))}deg)`;
      }
      rest(t);
    };
  });
  const r = buys ? p.hatches[does.hatch] : undefined;
  return (
    <div ref={all} data-working={does.on} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 6 }}>
      <span data-coin="" style={{ position: "absolute", left: 0, top: 0, width: d, height: d, boxSizing: "border-box", borderRadius: "50%", border: `${Math.max(1, 1.6 * p.u)}px solid #3a2812`, background: "radial-gradient(circle at 34% 28%, #fff3cc 0 12%, #e9c064 34%, #a9782a 100%)", boxShadow: `inset 0 0 0 ${3 * p.u}px #c9973f, inset 0 0 0 ${4 * p.u}px #7a5418`, opacity: 0 }} />
      {r !== undefined && (
        <div style={{ ...box(r), overflow: "hidden" }}>
          {COILS.map((x) => (
            <Loop key={x} r={r} x={x} u={p.u} />
          ))}
        </div>
      )}
      {card !== null && (
        <div data-dropped="" style={{ position: "absolute", left: 0, top: 0, width: card.w, height: card.h, visibility: "hidden" }}>
          {card.face}
        </div>
      )}
      {!buys && (
        <div data-chute-flap="" style={{ ...box(p.chute), transformOrigin: "50% 0", visibility: "hidden" }}>
          <Painted w={p.chute.w} h={p.chute.h} of={`chute's flap ${p.u}`} draw={(b) => chuteFlap(b, { x: 0, y: 0, w: p.chute.w, h: p.chute.h }, p.u)} />
        </div>
      )}
    </div>
  );
}
