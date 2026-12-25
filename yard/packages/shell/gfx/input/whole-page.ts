// A page of its own for how one page waits for the next to be whole (../../src/app/whole.ts, ../../src/app/turn.ts;
// whole.touch.spec.ts bundles it into a blank page): the shell's own turns over a store of six pages, each of one colour with
// a picture on it, or behind it, that the test holds back; and before them, where a test asks for it, the title as the build
// writes it into a page before its script (../../src/app/early.ts).

import type { EarlyTitles } from "../../src/app/early.ts";
import { giveOver, standEarly, takeEarly } from "../../src/app/early.ts";
import { HIS_PRESS_CSS } from "../../src/app/his-press.ts";
import { installTurns } from "../../src/app/turn.ts";
import { LOOKS } from "../../src/app/whole.ts";
import { watchPressed } from "../../src/ui/pressed.ts";

const PICTURES = "http://pictures.test";
/** Each page: its ground, and how its picture is drawn on it. */
const PAGES: Readonly<Record<string, readonly [ground: string, draws: string]>> = {
  title: ["rgb(200, 0, 0)", ""],
  shows: ["rgb(0, 0, 200)", `<img alt="" src="${PICTURES}/shows.svg">`],
  comes: ["rgb(0, 0, 200)", `<div style="animation: comes 200ms both"><img alt="" src="${PICTURES}/comes.svg"></div>`],
  lies: ["rgb(0, 0, 200)", `<div class="lies"></div>`],
  before: ["rgb(0, 0, 200)", `<div style="opacity: 0"><img alt="" src="${PICTURES}/before.svg"></div>`],
  under: ["rgb(0, 0, 200)", `<div inert><img alt="" src="${PICTURES}/under.svg"></div>`],
  story: ["rgb(0, 0, 200)", `<section data-region="intro"><img alt="" src="${PICTURES}/story.svg"></section>`],
  needs: ["rgb(0, 0, 200)", `<img alt="" src="${PICTURES}/needs.svg">`],
};
const SHEET = `body { margin: 0 } [data-region="app"] { position: relative; width: 100vw; height: 100vh } [data-region="app"] div, img { position: absolute; inset: 0; width: 100%; height: 100% }
  .lies::before { content: ""; position: absolute; inset: 0; background: url("${PICTURES}/lies.svg") 0 0 / 100% 100% }
  button { position: absolute; left: 20px; top: 20px; width: 400px; height: 60px; border: 0; background: rgb(250, 250, 250); z-index: 1 } @keyframes comes { from { opacity: 0 } }
  button[data-control="other"] { left: 460px; width: 200px } ${HIS_PRESS_CSS}
  html { background: rgb(20, 20, 20) } body .shore { position: absolute; inset: 0; background: rgb(200, 0, 0) }
  body:has([data-region="intro"]) .shore { visibility: hidden }`;
/** The title before the script. Its shore is a thing the game's sheet hides on the page of its story. */
const TITLE = {
  ns: "whole", schema: 1, contentHash: {}, carries: false, skin: "plain", forms: ["phone"], fills: false, grid: { phone: { w: [750], h: [340] } }, runs: { phone: [0] }, device: [], starts: true, deals: false, records: false,
  at: { "phone 0": 0 }, pages: [{ texts: [`<div class="shore"></div><button data-control="new-regular">Regular</button>`], text: [0], rows: [[]] }], rows: { phone: [] }, drawings: [], drawn: { phone: [] }, upright: null, stills: {}, weighs: {}, busy: `<p data-loading="">Loading</p>`,
} as unknown as EarlyTitles;

let screen = "title", presses = 0, turned = 0;
const listeners = new Set<() => void>();
const store = {
  // One page cannot be drawn without its picture (game.ts `GameClient.needs`).
  game: { views: { route: (m: { page: string }) => ({ view: m.page }), over: () => null }, art: { picture: () => null }, needs: (page: string) => (page === "needs" ? [`${PICTURES}/needs.svg`] : null) },
  box: null, scene: null, stageApi: null, stageSays: false, introduced: null, passing: false, waits: false, turning: null as string | null, turnedBy: null, page: null as unknown as { subscribe(fn: () => void): void; getSnapshot(): { model: { page: string } } },
  getSnapshot: () => snap,
  subscribe: (fn: () => void) => void listeners.add(fn),
};
const at = () => ({ shell: { screen: "game", drawer: null, intro: false, introAt: 0, coached: null, boards: null, jump: 0, settings: { speed: "normal", motion: "full" } }, model: { page: screen }, obs: null });
let snap = at();

function draw(): void {
  const [ground, draws] = PAGES[store.page.getSnapshot().model.page]!;
  document.querySelector('[data-region="app"]')!.innerHTML = `<div style="background: ${ground}">${draws}</div><button data-control="on">On</button><button data-control="other">Other</button>`;
  turned++;
}

const turns = (slow: boolean) => installTurns(store as never, { frozen: () => false, stand: () => () => {} }, undefined, undefined, { ...LOOKS, slow: () => slow, makes: () => 0 });

/** Where the page's button leads, or null where a press is only counted. */
let leads: string | null = null;
export const leadsTo = (to: string): void => void (leads = to);

/** Puts the page up on its title. `slow`: the line it came over is a slow one. */
export function putUp(slow: boolean): void {
  document.body.innerHTML = `<style>${SHEET}</style><div data-region="app"></div>`;
  turns(slow);
  store.page.subscribe(draw);
  draw();
  watchPressed(() => store.waits || store.turning !== null);
  document.addEventListener("click", (e) => {
    if ((e.target as Element).closest("button") === null) return;
    presses++;
    if (leads !== null) go(leads);
    leads = null;
  });
}
const root = () => document.getElementById("root")!;
/** Puts the title up as the page has it before its script. */
export function putUpEarly(): void {
  document.body.innerHTML = `<style>${SHEET}</style><div id="root"><p data-loading="">Loading</p></div>`;
  standEarly(TITLE, root());
}
/** The script stands, and takes the page over as the shell does (../../src/main.tsx): what was pressed there leads to `to`. */
export function takesOver(to: string): void {
  const atOnce = turns(true);
  void giveOver(root(), atOnce.first, () => false, (page) => {
    const { presses: left } = takeEarly(root(), page);
    root().innerHTML = `<div data-region="app"></div>`;
    root().addEventListener("click", () => void presses++);
    store.page.subscribe(draw);
    draw();
    if (left.length > 0) atOnce(() => go(to));
  });
}
/** Goes to another page, as the store does. */
export function go(to: string): void {
  screen = to;
  snap = at();
  for (const fn of listeners) fn();
}
export const now = () => ({ page: store.page.getSnapshot().model.page, waits: document.documentElement.hasAttribute("data-waits"), turning: store.turning, presses, turned, moves: document.getAnimations().filter((a) => a.playState === "running").length });
