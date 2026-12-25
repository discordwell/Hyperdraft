// The hand on the page: what a pointer, a finger or a key touches, and what it does with a card. None of it is an event of
// the game, so it is heard from the page itself, the same for every button, pin and card there is or will be; a card being
// carried asks for its own (encounter/drag.ts).

import type { Snapshot, Store } from "../shared/app/store.ts";
import { paced } from "../shared/app/pace.ts";
import { STAMP_DOWN, pressedOn, shut } from "../shared/ui/pressed.ts";
import { CLIP_MS } from "../shared/timeline/durations.ts";
import type { Heard, SoundId } from "./cues.ts";

const CARD = "[data-card-uid]";
const PIN = "[data-pin]";
const SLIDER = "input[type=range]";

/** A pointer run along a row of things ticks at most this often, and a slider sounds at most this often, ms. */
const OVER_GAP = 60, SLIDE_GAP = 130;

type Ask = (h: Heard) => void;

const at = (e: Event, what: string): HTMLElement | null => (e.target instanceof Element ? e.target.closest<HTMLElement>(what) : null);

/** What lies under a pointer that has a sound: a card before the button it is in, or the button it is. */
function thing(e: Event): { readonly el: HTMLElement; readonly over: SoundId } | null {
  const pin = at(e, PIN);
  if (pin !== null) return { el: pin, over: "map.pin" };
  const card = at(e, CARD);
  if (card !== null) return { el: card, over: "card.over" };
  const button = pressedOn(e);
  return button === null || shut(button) ? null : { el: button, over: "ui.over" };
}

/** What a volume's slider plays to be judged by: a card laid down, at that volume. The tune and the air are heard as they are. */
function sample(bus: string | undefined): SoundId | null {
  return bus === "master" || bus === "effects" ? "card.play" : bus === "ui" ? "ui.press" : null;
}

/** Hears the page's presses, and follows the store for what they do to the hand. Returns what takes the ears off again. */
export function installHand(store: Store, doc: Document, ask: Ask): () => void {
  let keyed = false, was: Hands = store.getSnapshot();
  let over: HTMLElement | null = null, overAt = Number.NEGATIVE_INFINITY, slidAt = Number.NEGATIVE_INFINITY, down: HTMLElement | null = null;
  let pointer = { x: Number.NaN, y: Number.NaN };
  const on = <K extends keyof DocumentEventMap>(type: K, fn: (e: DocumentEventMap[K]) => void) => {
    doc.addEventListener(type, fn, { capture: true, passive: true });
    return () => doc.removeEventListener(type, fn, { capture: true });
  };
  const offs = [
    on("keydown", () => {
      keyed = true;
    }),
    on("pointermove", (e) => {
      pointer = { x: e.clientX, y: e.clientY };
    }),
    on("pointerover", (e) => {
      if (e.pointerType !== "mouse" || e.buttons !== 0) return;
      const t = thing(e);
      if (t?.el === over) return;
      over = t?.el ?? null;
      // What has come under a pointer that lies still, a page's as it opens, he has not gone over.
      if (e.clientX === pointer.x && e.clientY === pointer.y) return;
      // Nor while a fight plays itself out: then it is the fight's turn to speak.
      if (t === null || e.timeStamp - overAt < OVER_GAP || store.timeline.busy()) return;
      overAt = e.timeStamp;
      // A finger drawn along a hand of cards: each a little higher than the one to its left.
      ask({ sound: t.over, ...(t.over === "card.over" ? { detune: Math.round(240 * (e.clientX / Math.max(1, doc.documentElement.clientWidth) - 0.5)) } : {}) });
    }),
    on("pointerdown", (e) => {
      keyed = false;
      if (e.button !== 0 || at(e, SLIDER) !== null) return;
      const card = at(e, CARD), button = pressedOn(e);
      down = null;
      if (card !== null) return ask({ sound: "card.lift" });
      if (button === null) return;
      if (shut(button)) return ask({ sound: "ui.no", inMs: paced(STAMP_DOWN) });
      down = button;
      ask({ sound: "ui.press" });
    }),
    on("pointerup", () => {
      if (down !== null) ask({ sound: "ui.release" });
      down = null;
    }),
    on("pointercancel", () => {
      down = null;
    }),
    // A key on a button is a press with no pointer in it.
    on("click", (e) => {
      if (e.detail === 0 && at(e, CARD) === null && pressedOn(e) !== null) ask({ sound: "ui.press" });
    }),
    on("input", (e) => {
      const slider = at(e, SLIDER), what = sample(slider?.dataset["volume"]);
      if (what === null || e.timeStamp - slidAt < SLIDE_GAP) return;
      slidAt = e.timeStamp;
      ask({ sound: what });
    }),
    store.subscribe(() => {
      const now = store.getSnapshot();
      for (const h of handSounds(was, now, keyed)) ask(h);
      was = now;
    }),
  ];
  return () => offs.forEach((off) => off());
}

type Hands = Pick<Snapshot, "staging" | "revision" | "status" | "selected">;

/** What was done to the hand between two snapshots: a card picked with a key (`keyed`; a pointer is heard as it presses), clipped in, taken back out, sent back. */
export function handSounds(was: Hands, now: Hands, keyed: boolean): readonly Heard[] {
  const out: Heard[] = [], more = now.staging.spend.length - was.staging.spend.length;
  if (keyed && now.selected !== null && now.selected !== was.selected) out.push({ sound: "card.lift" });
  // Staging is the client's own (SPEC §6.3): a card clipped in snaps under a paper clip as it lands, one taken out slides from it, one
  // the spend limit sends back is refused. A new step's staging change is the game's, and its own cues sound it.
  // Regression (2026-12-03, VERIFY-client defect 14): staging and unstaging made no sound.
  if (now.staging.spend === was.staging.spend || more === 0) return out;
  if (now.revision === was.revision) out.push(more > 0 ? { sound: "card.clip", inMs: paced(CLIP_MS), detune: 90 * Math.min(5, now.staging.spend.length - 1) } : { sound: "card.unclip" });
  else if (more < 0 && /a spend slot closed/.test(now.status ?? "")) out.push({ sound: "ui.lock" });
  return out;
}
