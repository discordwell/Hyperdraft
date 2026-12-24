// A page of its own for how one page waits for the next to be whole (../../src/app/whole.ts, ../../src/app/turn.ts;
// whole.touch.spec.ts bundles it into a blank page): the shell's own turns over a store of six pages, each of one colour with
// a picture on it, or behind it, that the test holds back.

import { installTurns } from "../../src/app/turn.ts";
import { LOOKS } from "../../src/app/whole.ts";

const PICTURES = "http://pictures.test";
/** Each page: its ground, and how its picture is drawn on it. */
const PAGES: Readonly<Record<string, readonly [ground: string, draws: string]>> = {
  title: ["rgb(200, 0, 0)", ""],
  shows: ["rgb(0, 0, 200)", `<img alt="" src="${PICTURES}/shows.svg">`],
  comes: ["rgb(0, 0, 200)", `<div style="animation: comes 200ms both"><img alt="" src="${PICTURES}/comes.svg"></div>`],
  lies: ["rgb(0, 0, 200)", `<div class="lies"></div>`],
  before: ["rgb(0, 0, 200)", `<div style="opacity: 0"><img alt="" src="${PICTURES}/before.svg"></div>`],
  under: ["rgb(0, 0, 200)", `<div inert><img alt="" src="${PICTURES}/under.svg"></div>`],
};
const SHEET = `body { margin: 0 } [data-region="app"] { position: relative; width: 100vw; height: 100vh } [data-region="app"] div, img { position: absolute; inset: 0; width: 100%; height: 100% }
  .lies::before { content: ""; position: absolute; inset: 0; background: url("${PICTURES}/lies.svg") 0 0 / 100% 100% }
  button { position: absolute; left: 20px; top: 20px; width: 120px; height: 60px; z-index: 1 } @keyframes comes { from { opacity: 0 } }`;

let screen = "title", presses = 0, turned = 0;
const listeners = new Set<() => void>();
const store = {
  game: { views: { route: (m: { page: string }) => ({ view: m.page }), over: () => null }, art: { picture: () => null } },
  box: null, scene: null, stageApi: null, stageSays: false, introduced: null, passing: false, waits: false, turning: null as string | null, turnedBy: null, page: null as unknown as { subscribe(fn: () => void): void; getSnapshot(): { model: { page: string } } },
  getSnapshot: () => snap,
  subscribe: (fn: () => void) => void listeners.add(fn),
};
const at = () => ({ shell: { screen: "game", drawer: null, intro: false, introAt: 0, coached: null, boards: null, jump: 0, settings: { speed: "normal", motion: "full" } }, model: { page: screen }, obs: null });
let snap = at();

function draw(): void {
  const [ground, draws] = PAGES[store.page.getSnapshot().model.page]!;
  document.querySelector('[data-region="app"]')!.innerHTML = `<div style="background: ${ground}">${draws}</div><button data-control="on">On</button>`;
  turned++;
}

/** Puts the page up on its title. `slow`: the line it came over is a slow one. */
export function putUp(slow: boolean): void {
  document.body.innerHTML = `<style>${SHEET}</style><div data-region="app"></div>`;
  installTurns(store as never, { frozen: () => false, stand: () => () => {} }, undefined, undefined, { ...LOOKS, slow: () => slow, makes: () => 0 });
  store.page.subscribe(draw);
  draw();
  document.addEventListener("click", (e) => void ((e.target as Element).closest("button") !== null && presses++));
}
/** Goes to another page, as the store does. */
export function go(to: string): void {
  screen = to;
  snap = at();
  for (const fn of listeners) fn();
}
export const now = () => ({ page: store.page.getSnapshot().model.page, waits: document.documentElement.hasAttribute("data-waits"), turning: store.turning, presses, turned, moves: document.getAnimations().filter((a) => a.playState === "running").length });
