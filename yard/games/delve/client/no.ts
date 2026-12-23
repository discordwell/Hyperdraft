// Her own No (2026-12-23, as asked of every game: "Find your own length and your own refusal", and no price shakes): what the
// stone won't take, her pick bounces off, and one chip flies; what her purse can't pay, the purse is turned out, and one coin
// rolls out of it. Each is over in `NO_MS`, one at a time, over the page and under no press. Why is said where it always was.

import { INK } from "./skin.tsx";

export type No = "stone" | "purse";
export const NO_MS = 340;

/** What a control that is refused says: a price too high turns the purse out, anything else is stone. */
export const DEAR = `[data-stock="short"], [data-removal="short"], [data-dear]`;
export const noOf = (el: Element | null): No => (el?.closest(DEAR) != null ? "purse" : "stone");
/** A choice whose price in gold she hasn't got (event.ts `shortOf`). */
export const dearAttrs = (short: string | null): Readonly<Record<string, string>> => (short !== null && /\bgold\.$/.test(short) ? { "data-dear": "" } : {});

const INKS: Readonly<Record<string, string>> = { k: INK.coal, s: INK.rime, l: INK.stone, w: INK.oak, b: INK.wood, d: INK.oak, y: INK.gold, g: INK.brass };
const PICK = ["..kkkkkk..", ".ksssslok.", "kslkkkwwk.", "ksk.kwwwk.", "kk.kwwkkk.", "..kwwk....", ".kwwk.....", "kwwk......", "kwk.......", ".k........"];
const PURSE = ["..kkkkkk..", ".kbbbbbbk.", "kbdbbbbbbk", "kbbbbbbdbk", "kbbbbbbbbk", ".kbbbbbbk.", "..kgyygk..", ".kbbkkbbk.", ".kbk..kbk.", "..k....k.."];
const COIN = [".kkk.", "kyyyk", "kygyk", "kyyyk", ".kkk."];
const CHIP = ["ll", "ls"];

function drawn(rows: readonly string[], cell: number): string {
  const w = rows[0]!.length, h = rows.length;
  const boxes = rows.flatMap((row, y) => [...row].flatMap((c, x) => (INKS[c] === undefined ? [] : [`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${INKS[c]}"/>`])));
  return `<svg width="${w * cell}" height="${h * cell}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${boxes.join("")}</svg>`;
}

/** The head of the shell's sheet shakes what refuses (theme/css.ts `yard-refused`): here it only marks when. */
export const NO_CSS = `
@keyframes yard-refused { from, to { translate: 0 0; } }
[data-no] { position: fixed; z-index: 2147483000; pointer-events: none; width: 0; height: 0; }
[data-no] > span { position: absolute; display: block; opacity: 0; animation: ${NO_MS}ms linear both; }
[data-no] svg { display: block; }
[data-no-part="pick"] { transform-origin: 100% 100%; animation-name: delve-no-pick !important; }
[data-no-part="chip"] { animation-name: delve-no-chip !important; }
[data-no-part="purse"] { transform-origin: 50% 40%; animation-name: delve-no-purse !important; }
[data-no-part="coin"] { animation-name: delve-no-coin !important; }
@keyframes delve-no-pick { 0% { opacity: 1; rotate: 42deg; } 24% { opacity: 1; rotate: -6deg; } 30% { opacity: 1; rotate: -4deg; } 58% { opacity: 1; rotate: 34deg; } 80% { opacity: 1; rotate: 26deg; } 100% { opacity: 0; rotate: 24deg; } }
@keyframes delve-no-chip { 0%, 23% { opacity: 0; transform: none; } 24% { opacity: 1; transform: none; } 55% { opacity: 1; transform: translate(-18px, -22px) rotate(90deg); } 90% { opacity: 1; transform: translate(-30px, 4px) rotate(180deg); } 100% { opacity: 0; transform: translate(-31px, 6px) rotate(180deg); } }
@keyframes delve-no-purse { 0% { opacity: 1; rotate: -120deg; } 26% { opacity: 1; rotate: 8deg; } 36%, 82% { opacity: 1; rotate: 0deg; } 100% { opacity: 0; rotate: 0deg; } }
@keyframes delve-no-coin { 0%, 25% { opacity: 0; transform: none; } 26% { opacity: 1; transform: none; } 48% { opacity: 1; transform: translate(3px, 17px) rotate(60deg); } 92% { opacity: 1; transform: translate(34px, 17px) rotate(400deg); } 100% { opacity: 0; transform: translate(37px, 17px) rotate(430deg); } }
`;

let up: HTMLElement | null = null;
let last: { readonly no: No; readonly at: number } | null = null;
/** The No said just now, or about to be seen: what is heard with it (audio.ts). */
export const saidNow = (): No => (last !== null && performance.now() - last.at < 400 ? last.no : "stone");

/** Says No over the top of `el`, and on a tall one in its upper half: where a finger on it leaves it to be seen. `seen`: whether things may move. */
export function sayNo(no: No, el: Element | null, seen = true): void {
  last = { no, at: performance.now() };
  up?.remove();
  up = null;
  if (el === null || !seen) return;
  const r = el.getBoundingClientRect(), box = document.createElement("div"), cell = window.innerHeight < 500 ? 3 : 4, side = 10 * cell;
  box.dataset["no"] = no;
  box.style.left = `${Math.round(Math.max(side, Math.min(window.innerWidth - side - 40, r.left + r.width / 2)))}px`;
  box.style.top = `${Math.round(Math.max(side + 4, r.top + (r.height > 100 ? r.height * 0.4 : 4)))}px`;
  const part = (name: string, art: readonly string[], left: number, top: number): string => `<span data-no-part="${name}" style="left:${left}px;top:${top}px">${drawn(art, cell)}</span>`;
  box.innerHTML = no === "stone" ? part("pick", PICK, 0, -side) + part("chip", CHIP, 0, -side * 0.7) : part("coin", COIN, -2.5 * cell, -side * 0.55) + part("purse", PURSE, -side / 2, -side * 1.1);
  document.body.append(box);
  up = box;
  setTimeout(() => {
    box.remove();
    if (up === box) up = null;
  }, NO_MS);
}

/** Every control that takes no press now says No, as the shell marks it (ui/refused.ts). Which one is known as the pointer comes down, before it is heard. */
export function watchNo(): void {
  window.addEventListener("pointerdown", (e) => {
    const control = document.elementFromPoint(e.clientX, e.clientY)?.closest("button:disabled, [aria-disabled=true]") ?? null;
    if (control !== null) last = { no: noOf(control), at: performance.now() };
  }, { capture: true, passive: true });
  document.addEventListener("animationstart", (e) => {
    // A press while a replay plays goes on to its end: nothing was refused.
    if (e.animationName === "yard-refused" && document.querySelector("[data-busy=\"true\"]") === null) sayNo(noOf(e.target as Element), e.target as Element);
  }, { capture: true });
}
