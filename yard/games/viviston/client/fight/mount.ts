// The board on a page: its canvases over her, what is touched, its keys, and the small card. The game's page and the
// bench both put it up through this.

import { CSS } from "./board.css.ts";
import type { Told } from "./seam.ts";
import type { Options, Shown } from "./stage.ts";
import { Stage } from "./stage.ts";

/** Where a line of teaching is put: a note that a press takes away. */
export type Mounted = { show(s: Shown): void; size(w: number, h: number, bar: number, phone: boolean): void; dispose(): void; readonly stage: Stage };

/** `layers`: where the canvases go, over her and under the page. `page`: where the touch and the small card go. */
export function mount(layers: HTMLElement, page: HTMLElement, o: Omit<Options, "tell" | "note">): Mounted {
  if (document.getElementById("hff-css") === null) document.head.append(Object.assign(document.createElement("style"), { id: "hff-css", textContent: CSS }));
  const host = Object.assign(document.createElement("div"), { id: "hff" }), touch = Object.assign(document.createElement("div"), { className: "hff-touch" }), card = Object.assign(document.createElement("div"), { className: "hff-tell" }), note = Object.assign(document.createElement("button"), { className: "hff-note", type: "button" });
  touch.dataset["solid"] = "";
  layers.append(host); page.append(touch); document.body.append(note); document.body.append(card);
  let phone = false, said: Told | null = null;
  const tell: Options["tell"] = (what) => {
    if (what === null) { if (said !== null) card.style.visibility = "hidden"; said = null; return; }
    const { told, at, art } = what;
    if (said === null || said.title !== told.title || said.words !== told.words || said.now !== told.now) {
      const face = art === null ? [] : [Object.assign(document.createElement("img"), { src: art, alt: "" })];
      const line = (name: string, text: string | undefined): readonly HTMLElement[] => (text === undefined || text === "" ? [] : [Object.assign(document.createElement("p"), { className: name, textContent: text })]);
      card.replaceChildren(...face, Object.assign(document.createElement("b"), { textContent: told.title }), ...line("words", told.words), ...line("now", told.now), ...line("next", told.next));
    }
    said = told;
    const p = stage.beside(at, card.offsetWidth, card.offsetHeight);
    card.style.left = `${p.x}px`; card.style.top = `${p.y}px`;
    card.style.visibility = "visible";
  };
  const stage = new Stage(host, { ...o, tell, note(what) {
    note.style.visibility = what === null ? "hidden" : "visible";
    if (what === null) return false;
    if (note.textContent !== what.text) note.textContent = what.text;
    const p = stage.beside(what.at, note.offsetWidth, note.offsetHeight);
    note.style.left = `${p.x}px`; note.style.top = `${p.y}px`;
    // A lesson never lies on a number: it waits until there is room.
    if (what.shy && !p.clear) note.style.visibility = "hidden";
    return p.clear || !what.shy;
  } });
  note.addEventListener("click", () => stage.heard());
  const spot = (e: PointerEvent | MouseEvent) => ({ x: e.clientX, y: e.clientY });
  const cursor = (): void => { touch.dataset["hand"] = stage.holding ? "shut" : stage.canTake ? "open" : ""; };
  let from = { x: 0, y: 0 };
  touch.addEventListener("pointerdown", (e) => { stage.finger = e.pointerType === "touch"; from = spot(e); if (e.button !== 0) return; touch.setPointerCapture(e.pointerId); stage.down(spot(e)); cursor(); });
  touch.addEventListener("pointermove", (e) => { stage.move(spot(e)); cursor(); });
  touch.addEventListener("pointerup", (e) => { if (e.button !== 0) return; stage.up(spot(e)); const far = Math.hypot(e.clientX - from.x, e.clientY - from.y) > 9; if (e.pointerType === "touch" && far) stage.leave(); cursor(); });
  touch.addEventListener("pointercancel", () => stage.cancel());
  touch.addEventListener("pointerleave", (e) => { if (e.pointerType !== "touch") stage.leave(); });
  touch.addEventListener("contextmenu", (e) => { e.preventDefault(); stage.other(spot(e)); });
  const key = (e: KeyboardEvent): void => {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target instanceof HTMLElement && ["INPUT", "SELECT", "TEXTAREA"].includes(e.target.tagName))) return;
    // Something is open over the page: its keys are its own.
    if (document.querySelector("[role=dialog]") !== null) return;
    // While a turn plays the keys are the page's: they hurry it on.
    if (stage.busy) return;
    if (/^[1-9]$/.test(e.key)) stage.pick(+e.key);
    else if (e.key === "ArrowRight" || e.key === "ArrowLeft") stage.step(e.key === "ArrowRight" ? 1 : -1);
    else if (e.key === "Enter" && stage.holding) stage.confirm();
    else if (e.key === "Escape" && stage.holding) stage.cancel();
    else if (e.key === " ") stage.end();
    else return;
    e.preventDefault(); e.stopImmediatePropagation();
  };
  addEventListener("keydown", key, true);
  return {
    stage,
    show: (s) => stage.show(s),
    size(w, h, bar, isPhone) { phone = isPhone; note.dataset["form"] = card.dataset["form"] = phone ? "phone" : "desk"; stage.size(w, h, bar, phone); },
    dispose() { removeEventListener("keydown", key, true); stage.dispose(); host.remove(); touch.remove(); card.remove(); note.remove(); },
  };
}
