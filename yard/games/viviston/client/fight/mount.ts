// The board on a page: its canvases over her, what is touched, its keys, and the small card. The game's page and the
// bench both put it up through this.

import { boardGoes, pictureOf } from "../move/leave.ts";
import { CSS } from "./board.css.ts";
import { cloth } from "../ink/cloth.ts";
import { touches } from "../move/answer.ts";
import type { Moment } from "../steps/moment.ts";
import { bits } from "../steps/said.tsx";
import { lastBy } from "../steps/by.ts";
import { during, means, wordsOn } from "../steps/open.ts";
import { Shelf } from "../steps/put.ts";
import { signed } from "../../rules/plus.ts";
import type { Spot } from "./arms-types.ts";
import type { Line } from "../../look/note.ts";
import type { Told } from "./seam.ts";
import type { Edges, Falls, Options, Shown } from "./stage.ts";
import type { Says } from "../../look/stand.ts";
import { Stage } from "./stage.ts";

/** Where a line of teaching is put: a note that a press takes away. */
export type Mounted = { show(s: Shown): void; size(w: number, h: number, bar: number, phone: boolean): void; dispose(): void; /** The next fight begins while this one still falls: puts this board away, and gives what the next one goes on with. */ handsOver(): Falls; readonly stage: Stage };

/** Milliseconds a card stays when the pointer has left what it is about (asked for so, 2026-12-23: within 100 all is back). While the pointer comes nearer to a card with a word on it that opens, they begin anew. */
const LEAVES = 50;

/** Words with the sign of a part that was made better in its own colour, as `<Signed>` has them on a page (`client/signed.tsx`). */
const plussed = (text: string): readonly (string | HTMLElement)[] => signed(text).map((q) => { if (q.plus === "") return q.text; const el = Object.assign(document.createElement("span"), { className: "hf-signed" }); el.append(q.text, Object.assign(document.createElement("span"), { className: "hf-plus", textContent: q.plus })); return el; });
/** `layers`: where the canvases go, over her and under the page. `page`: where the touch and the small card go. */
export function mount(layers: HTMLElement, page: HTMLElement, o: Omit<Options, "tell" | "note">): Mounted {
  if (document.getElementById("hff-css") === null) document.head.append(Object.assign(document.createElement("style"), { id: "hff-css", textContent: cloth(CSS) }));
  const host = Object.assign(document.createElement("div"), { id: "hff" }), touch = Object.assign(document.createElement("div"), { className: "hff-touch" }), card = Object.assign(document.createElement("div"), { className: "hff-tell" }), note = Object.assign(document.createElement("button"), { className: "hff-note", type: "button" }), thread = document.createElement("i");
  touch.dataset["solid"] = ""; if (o.falls !== undefined) host.dataset["after"] = "";
  layers.append(host); page.append(touch); document.body.append(note); document.body.append(card);
  let phone = false, said: Told | null = null, moment: Moment | null = null, by = lastBy(), left: { readonly at: number; readonly far: number } | null = null, pointer = { x: -1, y: -1 };
  const shelf = new Shelf();
  /** A line of the card, its words that open marked. */
  const line = (name: string, text: string | undefined): readonly HTMLElement[] => {
    if (text === undefined || text === "") return [];
    const p = Object.assign(document.createElement("p"), { className: name });
    p.append(...bits(text).flatMap((b): readonly (string | HTMLElement)[] => { if (b.word === null) return plussed(b.text); const el = document.createElement("span"); el.dataset["word"] = b.word; el.textContent = b.text; return [el]; }));
    return [p];
  };
  /** The card lies beside the hand: it stays while the pointer goes over to it, and as long as it is there, so that a word on it can be pointed at (asked for so by the lead, 2026-12-23). */
  const over = (): boolean => said !== null && !stage.holding && toCard() < 6;
  /** How far the pointer is from it. Where it stands over what can be pointed at too, only its words that open keep the pointer (asked for so, 2026-12-23). */
  const toCard = (): number => Math.min(...("stands" in card.dataset ? [...card.querySelectorAll("[data-word]")].flatMap((el) => [...el.getClientRects()]) : [card.getBoundingClientRect()]).map((r) => Math.hypot(Math.max(r.left - pointer.x, 0, pointer.x - r.right), Math.max(r.top - pointer.y, 0, pointer.y - r.bottom))));
  const reached = (): boolean => {
    if (stage.holding || stage.busy || card.querySelector("[data-word]") === null) return false;
    if (over()) { left = null; return true; }
    const far = toCard(), now = performance.now();
    if (left === null || far < left.far - 1) left = { at: now, far };
    return now - left.at < LEAVES;
  };
  /** What stands by a thing and is read stays where it is while the thing is about there, however it sways. */
  type Lay = Spot & { readonly by: Spot };
  const still = (it: Lay | null, at: Spot): Lay | null => (it !== null && Math.hypot(it.by.x - at.x, it.by.y - at.y) < 60 ? it : null);
  let lay: Lay | null = null;
  /** The one place for what is said in the new look: the words from its top on, whole (asked for so, 2026-12-23). */
  let edges: Edges | null = null, stood_ = "";
  const stands_ = ({ x, top, foot, wide, px, from, to }: Says, fresh: boolean): Edges => {
    const as = `${Math.round(from)} ${Math.round(to)} ${top} ${foot}`; if (!fresh && as === stood_ && edges !== null) return edges; stood_ = as;
    const { style } = card; card.dataset["stands"] = ""; style.left = `${x}px`; style.top = `${top}px`; style.maxWidth = `${Math.min(wide, to - from)}px`; style.fontSize = `${px}px`;
    if (card.offsetHeight > foot - top) for (const el of card.querySelectorAll(":scope > .hs-means")) el.remove();
    let left_ = from; /* the plate of the Absolute ran out of a phone at its foot: such a one is broader, and stands higher (a player, 2026-12-28) */ if (top + card.offsetHeight > innerHeight - 8) { left_ = Math.max(8, Math.min(from, to - 370)); style.maxWidth = `${to - left_}px`; style.top = `${Math.max(stage.bar + 6, Math.min(top, innerHeight - 8 - card.offsetHeight))}px`; }
    const half = card.offsetWidth / 2; style.left = `${Math.max(left_ + half, Math.min(to - half, x))}px`; const r = card.getBoundingClientRect(); return (edges = { left: r.left, top: r.top, right: r.right, bottom: r.bottom });
  };
  const tell: Options["tell"] = (what) => {
    if (what === null) { if (said !== null && !reached()) { card.style.visibility = "hidden"; said = null; edges = null; stage.cardLies = null; } return edges; }
    /* on its way to a word that opens the pointer passes over other things of hers */ if (what.stands !== undefined && said !== null && edges !== null && said.title !== what.told.title && reached()) return edges;
    left = null;
    const { told, at, clear, now, steps, stands } = what, /* the old picture of a part is nowhere else any more (asked for so, 2026-12-23) */ art = stands === undefined ? what.art : null, fresh = said === null || said.title !== told.title || said.words !== told.words || said.now !== told.now || moment !== now || by !== lastBy();
    if (said?.title !== told.title) lay = null;
    if (fresh) {
      by = lastBy(); moment = now;
      const face = art === null ? [] : [Object.assign(document.createElement("img"), { src: art, alt: "" })];
      const title = document.createElement("b"); title.append(...plussed(told.title));
      card.replaceChildren(...face, title, ...line("words", told.words), ...line("now", told.now), ...line("next", told.next), shelf.put(steps) ?? "");
      during(card, now);
      // Neither the keys nor a finger rest on a word: what the words mean stands under them.
      if (by !== "mouse") card.append(...wordsOn(card).flatMap((w) => means(w, now) ?? []));
      // On a phone many of them are taller than the window: then the card is broader.
      delete card.dataset["tall"];
      if (card.offsetHeight > innerHeight - 56) card.dataset["tall"] = "";
    }
    said = told;
    if (stands !== undefined) { const at = stands_(stands, fresh); card.style.visibility = "visible"; stage.cardLies = at; return at; }
    delete card.dataset["stands"]; card.style.maxWidth = card.style.fontSize = ""; edges = null;
    const p = stage.beside(at, card.offsetWidth, card.offsetHeight, clear, still(lay, at), true);
    lay = { x: p.x, y: p.y, by: { x: at.x, y: at.y } };
    card.style.left = `${p.x}px`; card.style.top = `${p.y}px`; stage.cardLies = { left: p.x, top: p.y, right: p.x + card.offsetWidth, bottom: p.y + card.offsetHeight };
    card.style.visibility = "visible"; return null;
  };
  let read = false;
  /** Where the line stands. There it stays while it says the same in the same turn, whatever moves a little beside it (asked for so by the lead, 2026-12-23). Only another act may bring something under it. */
  let stood: (Lay & { readonly says: string; readonly acts: number }) | null = null;
  /** The widths a note may have, the best one first: there is so much room beside her. The last ones are for small windows (asked for so, 2026-12-24). */
  const WIDE = [250, 196, 174, 150, 128, 112] as const;
  let shapes: { readonly says: string; readonly all: readonly { readonly w: number; readonly h: number }[] } | null = null, shape = 0, leads: Line | null = null;
  /** Where it lies on nothing, in the shape that has room there. None: it waits. */
  const clear = (at: Parameters<Stage["notes"]>[0], had: Spot | null): (Spot & { readonly clear: boolean }) | null => {
    const says = `${innerWidth} ${innerHeight} ${note.textContent}`; if (shapes?.says !== says) shapes = { says, all: WIDE.map((w) => { note.style.width = ""; note.style.maxWidth = `${w}px`; /* a box whose lines have broken is as wide as it may be, and its words often are not */ const r = document.createRange(); r.selectNodeContents(note); if (thread.parentNode === note) r.setEndBefore(thread); const its = getComputedStyle(note), sides = parseFloat(its.paddingLeft) + parseFloat(its.paddingRight) + parseFloat(its.borderLeftWidth) + parseFloat(its.borderRightWidth), wide = Math.min(note.offsetWidth, Math.ceil(r.getBoundingClientRect().width + sides) + 2); return { w: wide, h: note.offsetHeight }; }) };
    const p = stage.notes(at, shapes.all, had === null ? null : { x: had.x, y: had.y, nth: shape, line: leads }); leads = p?.line ?? null; if (p === null) return null; shape = p.nth; note.style.maxWidth = `${WIDE[shape]}px`; note.style.width = `${shapes.all[shape]!.w}px`; return { x: p.x, y: p.y, clear: true };
  };
  const stage = new Stage(host, { ...o, tell, note(what) {
    note.style.visibility = what === null ? "hidden" : "visible";
    if (what === null) { stage.onNote = false; return false; }
    if (note.textContent !== what.text) note.replaceChildren(...plussed(what.text), thread);
    const says = `${what.turn} ${innerWidth} ${innerHeight} ${what.text}`, had = stood?.says === says ? still(stood, what.at) : null;
    if (had === null || (!what.moving && stood?.acts !== what.acts)) {
      const p = what.shy && what.moving ? null : (stage.clears ? clear(what.at, had) : null) ?? (stage.clears && what.shy ? null : stage.beside(what.at, note.offsetWidth, note.offsetHeight, stage.readable, had));
      // A lesson never lies on a number: it waits until there is room.
      if (p === null || (what.shy && !p.clear)) { stood = null; note.style.visibility = "hidden"; return false; }
      stood = { x: p.x, y: p.y, by: { x: what.at.x, y: what.at.y }, says, acts: what.moving ? NaN : what.acts };
      note.style.left = `${p.x}px`; note.style.top = `${p.y}px`;
      thread.hidden = !stage.clears || leads === null; if (leads !== null) { const { from, to } = leads, x = to.x - from.x, y = to.y - from.y; thread.style.width = `${Math.hypot(x, y)}px`; thread.style.transform = `translate(${from.x - p.x}px, ${from.y - p.y}px) rotate(${Math.atan2(y, x)}rad)`; const cuts = stage.behind(leads).map(([a, b]) => `#000 ${100 * a}%, transparent ${100 * a}% ${100 * b}%, #000 ${100 * b}%`); thread.style.maskImage = cuts.length === 0 ? "" : `linear-gradient(90deg, ${cuts.join(", ")})`; }
    }
    // The first line of a fight comes with what is written on the ships, and as softly.
    if (!read) { read = true; if (!o.calm) note.animate([{ opacity: 0 }, { opacity: 1 }], 220); }
    return true;
  } });
  note.addEventListener("pointermove", (e) => { stage.onNote = e.pointerType === "mouse"; }); note.addEventListener("pointerleave", () => { stage.onNote = false; });
  // The press says what pressed, and never the click of it: Safari calls a finger's a mouse's, and one the page makes itself says nothing (2026-12-24).
  note.addEventListener("pointerdown", (e) => { stage.finger = e.pointerType === "touch"; }); note.addEventListener("click", () => stage.heard());
  const spot = (e: PointerEvent | MouseEvent) => ({ x: e.clientX, y: e.clientY });
  const cursor = (): void => { touch.dataset["hand"] = stage.holding ? "shut" : stage.canTake ? "open" : ""; };
  let from = { x: 0, y: 0 };
  // A browser gives a finger to the nearest thing in its reach that takes a click, and the board took none: what stands close under the bar could not be held, for the city of the bar had every finger there (2026-12-24).
  touch.addEventListener("click", () => undefined);
  touch.addEventListener("pointerdown", (e) => { stage.finger = e.pointerType === "touch"; from = spot(e); if (e.button !== 0) return; touch.setPointerCapture(e.pointerId); stage.down(spot(e)); cursor(); });
  // What lies behind the card is not pointed at through it. A press goes through.
  touch.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" && over()) stage.leave(); else stage.move(spot(e)); cursor(); if (e.pointerType === "mouse") { const id = stage.meets; touches(id, true, () => { if (id !== null) o.say({ t: "over", id }); }); } });
  touch.addEventListener("pointerup", (e) => { if (e.button !== 0) return; stage.up(spot(e)); const far = Math.hypot(e.clientX - from.x, e.clientY - from.y) > 9; if (e.pointerType === "touch" && far) stage.leave(); cursor(); });
  touch.addEventListener("pointercancel", () => stage.cancel());
  touch.addEventListener("pointerleave", (e) => { if (e.pointerType !== "touch") stage.leave(); touches(null, true, () => undefined); });
  touch.addEventListener("contextmenu", (e) => { e.preventDefault(); stage.other(spot(e)); });
  const key = (e: KeyboardEvent): void => {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target instanceof HTMLElement && ["INPUT", "SELECT", "TEXTAREA"].includes(e.target.tagName))) return;
    // Something is open over the page: its keys are its own.
    if (document.querySelector("[role=dialog]") !== null) return;
    // While a turn plays the keys are the page's: they hurry it on.
    if (stage.busy) return stage.hastens();
    if (/^[0-9]$/.test(e.key)) stage.point(+e.key || 10);
    else if (e.key.toLowerCase() === "e" && !e.repeat && stage.bringsIn()) { /* it is on its way in */ }
    else if (e.key === "ArrowRight" || e.key === "ArrowLeft") stage.step(e.key === "ArrowRight" ? 1 : -1);
    else if (e.key === "Enter" && stage.holding) stage.confirm();
    else if (e.key === "Escape" && stage.holding) stage.cancel();
    else if (e.key === " ") stage.end();
    else return;
    e.preventDefault(); e.stopImmediatePropagation();
  };
  // Whoever does anything while a boss comes waits for nothing more, wherever it is pressed.
  const hurry = (): void => stage.hurry();
  addEventListener("pointerdown", hurry, true); addEventListener("keydown", hurry, true);
  addEventListener("keydown", key, true);
  const where = (e: PointerEvent): void => { pointer = { x: e.clientX, y: e.clientY }; };
  addEventListener("pointermove", where, true);
  const goes = (): void => { removeEventListener("pointerdown", hurry, true); removeEventListener("keydown", hurry, true); removeEventListener("keydown", key, true); removeEventListener("pointermove", where, true); touch.remove(); card.remove(); note.remove(); };
  return {
    stage,
    show: (s) => stage.show(s),
    size(w, h, bar, isPhone) { phone = isPhone; note.dataset["form"] = card.dataset["form"] = phone ? "phone" : "desk"; stage.size(w, h, bar, phone); },
    dispose() { goes(); boardGoes(host); stage.dispose(); host.remove(); },
    // Until the other board has drawn its first picture the last one of this stands there.
    handsOver() { const falls = stage.handsOver(), last = pictureOf(host); goes(); stage.dispose(); if (last !== null) host.append(last); return { ...falls, taken: () => host.remove() }; },
  };
}
