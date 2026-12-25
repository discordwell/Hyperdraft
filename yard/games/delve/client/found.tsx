// The found cards' sign (rule course.found-draw: a card more each turn for every four different ones), beside the deck's
// own on her belt on every page where a card can be taken or given up.
//
// The coordinator, 2026-12-23, word for word: "beside the deck's own sign: four small cards, as many of them filled as she
// has different found ones since the last step, and the hand's size they lead to. Pointing at an offered card that is new
// fills the next one before the press; a second copy of one she has fills none. The fourth filled gives a card more to the
// hand, seen: the hand's number goes up by one there. ... Words only in the hover, one line, with the number. It says what
// is, never advice."
//
// What a card pointed at would change stands on the card itself (`changes`), so any page that draws one has only to say it.
// Every number is the module's own (mechanics/course/index.ts `handAhead`).

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { NIGHT_ACT } from "../mechanics/course/bunk.ts";
import { handAhead } from "../mechanics/course/index.ts";
import { numberWord } from "../mechanics/course/words.ts";
import type { Change } from "./event.ts";
import { useMoves } from "./refused.tsx";
import type { DelveObs } from "./shape.tsx";
import { playedGame } from "./table.tsx";

const ADDS = "data-adds";
const DROPS = "data-drops";
const STANDS = "data-change-stands";

/** The marks of a thing whose press would change the deck so. `stands`: a choice already made that waits on its button, which counts while nothing else is pointed at. */
export const changes = (c: Change, stands = false): Readonly<Record<string, string>> => ({
  ...((c.adds?.length ?? 0) > 0 ? { [ADDS]: c.adds!.join(" ") } : {}),
  ...((c.drops?.length ?? 0) > 0 ? { [DROPS]: c.drops!.join(" ") } : {}),
  ...(stands ? { [STANDS]: "" } : {}),
});

const words = (s: string | null): readonly string[] => (s === null || s === "" ? [] : s.split(" "));

/** The change marked round an element, as one string, or the one that stands, or none. */
function markedAt(t: EventTarget | null): string {
  const el = (t instanceof Element ? t.closest(`[${ADDS}], [${DROPS}]`) : null) ?? document.querySelector(`[${STANDS}]`);
  return el === null ? "" : `${el.getAttribute(ADDS) ?? ""}|${el.getAttribute(DROPS) ?? ""}`;
}

/** The change under the pointer or the keyboard's focus now, or null. */
function usePointed(o: DelveObs): Change | null {
  const [at, setAt] = useState("");
  useEffect(() => {
    const on = (e: Event) => setAt(markedAt(e.target));
    // The mouse has left the window; a finger's lift leaves what it touched pointed at.
    const off = (e: globalThis.PointerEvent) => {
      if (e.pointerType === "mouse" && e.relatedTarget === null) setAt(markedAt(null));
    };
    window.addEventListener("pointerover", on);
    window.addEventListener("pointerout", off);
    window.addEventListener("focusin", on);
    return () => {
      window.removeEventListener("pointerover", on);
      window.removeEventListener("pointerout", off);
      window.removeEventListener("focusin", on);
    };
  }, []);
  // What was pointed at is taken, or gone, with the page's step.
  useEffect(() => setAt(""), [o]);
  if (at === "") return null;
  const [adds, drops] = at.split("|");
  return { adds: words(adds ?? null), drops: words(drops ?? null).map(Number) };
}

/** The act of the next fight: the reward of an act's last fight leads to the next act. */
function actAhead(o: DelveObs): number {
  const { act, map } = o.inner.run;
  if (o.next?.act != null) return o.next.act;
  return o.inner.screen.view === "reward" && map?.stops.find((s) => s.id === map.at)?.kind === LAST_STOP ? act + 1 : act;
}

/** The found cards and the hand they lead to, with the deck as it is or as `change` would leave it. */
export function foundNow(o: DelveObs, change: Change | null = null): ReturnType<typeof handAhead> {
  const { deck, relics } = o.inner.run;
  const cards = [...deck.filter((c) => change?.drops?.includes(c.uid as unknown as number) !== true).map((c) => c.card as string), ...(change?.adds ?? [])];
  return handAhead(playedGame(o.inner), { deck: Object.fromEntries(cards.map((card, i) => [i, { card }])), relics: relics.map((r) => r.relic), act: actAhead(o) });
}

/** Whether a card can be taken or given up on this page: an offer of cards, a stall, an event that deals in cards, a fire to burn one in. */
export function dealsInCards(o: DelveObs): boolean {
  const s = o.inner.screen;
  if (s.view === "reward") return s.choice?.choice === "card" && s.choice.options.length > 0;
  if (s.view === "fence") return true;
  if (o.event !== undefined) return o.event.choices.some((c) => c.deck !== undefined);
  return o.legal.some((l) => l.action.t === "inner" && l.action.action.t === "mech" && NIGHT_ACT.exec(l.action.action.payload)?.[1] === "burn");
}

/** How one of the small cards stands: found, not yet, coming with what is pointed at, or going with it. */
export type Small = "found" | "not" | "comes" | "goes";

/**
 * The small cards of the step the change ends on, from the first: one more for every `per` found since the last step. A
 * change that fills the step shows it full, with the card more in the hand's number.
 */
export function smallCards(now: number, then: number, per: number): readonly Small[] {
  const from = Math.floor(Math.min(now, then) / per) * per;
  return Array.from({ length: per }, (_, i): Small => {
    const n = from + i;
    return n < Math.min(now, then) ? "found" : n < now ? "goes" : n < then ? "comes" : "not";
  });
}

/** The sign's words: the hand, and what it is made of. */
export const foundWords = (f: { readonly found: number; readonly per: number; readonly hand: number }): { readonly title: string; readonly line: string } => ({
  title: `You draw ${f.hand} cards a turn`,
  line: `You draw one more for every ${numberWord(f.per)} different cards you find. You've found ${f.found}.`,
});

/**
 * A small card has a picture in its upper half, as every card of hers has, so it reads as one at eight pixels; a place
 * with no card yet is a hollow in the belt and no outline: four empty outlines read as four letters the font lacks (a
 * stranger's word on the film of 2026-12-23).
 */
const face = (ink: string): CSSProperties => {
  const picture = `color-mix(in srgb, ${ink} 34%, black)`;
  return { background: `linear-gradient(${picture}, ${picture}) center 25% / calc(100% - 2px) 44% no-repeat, ${ink}`, borderColor: ink };
};
const LOOK: Readonly<Record<Small, CSSProperties>> = {
  found: face("var(--paper)"),
  not: { background: "color-mix(in srgb, black 46%, transparent)", borderColor: "transparent" },
  comes: { ...face("var(--game-ink-gold)"), boxShadow: "0 0 6px 2px var(--game-lit)" },
  goes: { borderColor: "var(--hot)", borderStyle: "dashed" },
};
/**
 * The card more of a hand larger than the last fight's (slice.ts `handOpened`) is dealt as the others are and lights as it
 * lies in its place. It never hides or moves itself: the deal flies to where it stands in every frame. Regression (every
 * fight's opening filmed, 2026-12-24): it hung unseen 90 px over the hand meanwhile, the flight came down there, and it was
 * gone and came a second time.
 */
export const MORE_CSS = "@keyframes delve-hand-more{0%,100%{filter:drop-shadow(0 0 0 var(--game-lit))}30%,65%{filter:drop-shadow(0 0 14px var(--game-lit))}}";
export const MORE_COMES = "delve-hand-more 900ms ease-out 200ms backwards";

const FOUND_CSS = "@keyframes delve-found-more{0%{transform:none}35%{transform:translateY(-3px) scale(1.5)}100%{transform:none}}";

/** The sign: the small cards, and the hand. On a phone the small cards stand two over two. */
export function FoundSign(props: { readonly o: DelveObs; readonly phone: boolean }) {
  const { o, phone } = props;
  const pointed = usePointed(o);
  const now = foundNow(o);
  const then = pointed === null ? now : foundNow(o, pointed);
  const moves = useMoves();
  const shown = useRef(then.hand);
  const more = then.hand > shown.current;
  useEffect(() => void (shown.current = then.hand), [then.hand]);
  const says = foundWords(now);
  const tip = useTip(says);
  if (now.per <= 0) return null;
  const small = { w: phone ? 7 : 10, h: phone ? 9 : 14 };
  const ink = then.hand > now.hand ? "var(--game-ink-gold)" : then.hand < now.hand ? "var(--hot)" : undefined;
  return (
    <span {...tip} role="img" aria-label={`${says.title}. ${says.line}`} data-found={now.found} data-found-then={then.found} data-found-hand={then.hand} style={{ display: "inline-flex", alignItems: "center", gap: phone ? 4 : 6, ...(phone ? { minHeight: PHONE.tap, minWidth: PHONE.tap, justifyContent: "center" } : {}) }}>
      <style>{FOUND_CSS}</style>
      <span aria-hidden="true" style={{ display: "grid", gridTemplateColumns: `repeat(${phone ? Math.ceil(now.per / 2) : now.per}, ${small.w}px)`, gap: 2 }}>
        {smallCards(now.found, then.found, now.per).map((as, i) => (
          <span key={i} data-small={as} style={{ width: small.w, height: small.h, boxSizing: "border-box", borderWidth: 1, borderStyle: "solid", borderRadius: 1.5, ...LOOK[as] }} />
        ))}
      </span>
      <span style={{ display: "inline-flex", alignItems: "center", gap: phone ? 1 : 3 }}>
        <Glyph name="hand" size={phone ? 16 : 18} />
        <span key={then.hand} style={{ display: "inline-block", color: ink, ...(more && moves ? { animation: "delve-found-more 420ms ease-out" } : {}) }}>
          {then.hand}
        </span>
      </span>
    </span>
  );
}
