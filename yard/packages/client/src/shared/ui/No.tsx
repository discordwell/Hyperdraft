// The clerk's no, the one refusal of this game: a price too high, a card he cannot pay for or play, a symbol that does not
// fit, a button that is shut. What he pressed is pushed back at him over the counter, and the stamp comes down dry: it
// leaves its frame and no word. It stands where he pressed, and over a finger. Heard with it: `ui.no` (audio/pages.ts,
// audio/hand.ts). With motion off nothing moves: the frame is there, and then it is not.

import { useEffect, useRef, useState } from "react";
import { usePace } from "../app/pace.ts";
import { useStore } from "../app/context.tsx";
import { STAMP_DOWN, pressedOn, shut } from "./pressed.ts";

/** At Normal, ms: the stamp's way down, how far into it the paper goes back, and how long the whole of it takes. */
const NO = { down: STAMP_DOWN, back: 280, all: 620, still: 500 } as const;
/** A step a card does not fit, or the slots, shake their head: how far to each side, design px, and for how long, ms at Normal. */
const HEAD = { by: 9, all: 360 } as const;
/** How far the paper is pushed, and how far over a finger the stamp comes down, design px. */
const PUSH = 11, OVER_A_FINGER = 64;
/** A press that has gone further than this is a card carried, px: it goes back to the hand by itself. */
const CARRIED = 8;

type Press = { readonly x: number; readonly y: number; readonly el: HTMLElement | null; readonly touch: boolean };

/** The step of the case under the pointer, a card in the air over it or not. */
const stepAt = (e: PointerEvent): HTMLElement | null => document.elementsFromPoint(e.clientX, e.clientY).map((x) => x.closest<HTMLElement>("[data-step-key]")).find((x) => x !== null) ?? null;
/** And the slots of the clip, for a card let go. */
const clipAt = (e: PointerEvent): HTMLElement | null => document.elementsFromPoint(e.clientX, e.clientY).map((x) => x.closest<HTMLElement>("[data-region=clip]")).find((x) => x !== null) ?? null;

export function No() {
  const store = useStore(), pace = usePace();
  const layer = useRef<HTMLDivElement>(null);
  const [no, say] = useState<{ readonly n: number; readonly x: number; readonly y: number } | null>(null);
  useEffect(() => {
    let last: Press | null = null, said = store.getSnapshot().noes;
    const refuse = (p: Press) => {
      const box = layer.current?.getBoundingClientRect();
      if (box === undefined) return;
      const k = box.width / layer.current!.offsetWidth || 1;
      say((was) => ({ n: (was?.n ?? 0) + 1, x: (p.x - box.left) / k, y: (p.y - box.top) / k - (p.touch ? OVER_A_FINGER : 0) }));
      if (pace > 0 && p.el !== null && (p.el.dataset["stepKey"] !== undefined || p.el.dataset["region"] === "clip")) {
        const to = (x: number) => ({ translate: `${x}px 0` });
        p.el.animate([to(0), to(-HEAD.by), to(HEAD.by), to(-HEAD.by), to(HEAD.by / 2), to(0)], { duration: HEAD.all * pace, delay: NO.down * pace, composite: "add" });
      } else if (pace > 0) p.el?.animate([{ translate: "0 0" }, { translate: `0 ${PUSH}px`, offset: 0.3, easing: "ease-out" }, { translate: "0 0" }], { duration: NO.back * pace, delay: NO.down * pace, composite: "add" });
    };
    const down = (e: PointerEvent) => {
      const el = stepAt(e) ?? pressedOn(e);
      last = { x: e.clientX, y: e.clientY, el, touch: e.pointerType !== "mouse" };
      if (e.button === 0 && el !== null && shut(el)) refuse(last);
    };
    const up = (e: PointerEvent) => {
      if (last === null || Math.hypot(e.clientX - last.x, e.clientY - last.y) < CARRIED) return;
      last = { ...last, x: e.clientX, y: e.clientY, el: stepAt(e) ?? clipAt(e) };
    };
    const key = () => (last = null);
    // Before a card's own (encounter/drag.ts), which listens from its press on: where it is let go is known when it is refused.
    window.addEventListener("pointerdown", down, { capture: true });
    window.addEventListener("pointerup", up, { capture: true });
    window.addEventListener("keydown", key, { capture: true });
    const off = store.subscribe(() => {
      const { noes } = store.getSnapshot();
      if (noes === said) return;
      said = noes;
      if (last !== null) return refuse(last);
      // Asked with a key: at the card he has raised, or what has the keys.
      const el = document.querySelector<HTMLElement>("[data-select][data-selected=true], [data-selected=true] [data-select]") ?? (document.activeElement as HTMLElement | null);
      const r = el?.getBoundingClientRect();
      if (el && r) refuse({ x: r.left + r.width / 2, y: r.top + r.height / 3, el, touch: false });
    });
    return () => {
      off();
      window.removeEventListener("pointerdown", down, { capture: true });
      window.removeEventListener("pointerup", up, { capture: true });
      window.removeEventListener("keydown", key, { capture: true });
    };
  }, [store, pace]);
  return (
    <div ref={layer} className="no-layer" aria-hidden="true" style={{ ["--no" as string]: `${pace === 0 ? NO.still : NO.all * pace}ms` }}>
      {no !== null && (
        <div key={no.n} className="no" data-no={no.n} data-still={pace === 0 ? "true" : undefined} style={{ left: no.x, top: no.y }} onAnimationEnd={(e) => (e.target as HTMLElement).className === "no-frame" && say((now) => (now?.n === no.n ? null : now))}>
          <span className="no-frame" />
          {pace > 0 && <span className="no-stamp" />}
        </div>
      )}
    </div>
  );
}
