// A page of its own for the reading of what on a page has an entry in the wiki (../../src/wiki/lit.ts; lit.touch.spec.ts
// bundles it into a blank page): a phone's fight, in which two foes of a kind stand beside each other and their plates in a
// row apart from them, and a hand of tickets that hold their cards' faces undrawn.

import { setCardFace } from "../../src/ui/card/faces.ts";
import { cardsIn, readLit } from "../../src/wiki/lit.ts";

export type Read = { readonly to: string; readonly kind: string; readonly who: string | null; readonly parts: number; readonly wears: string };

type At = readonly [x: number, y: number, w: number, h: number];
const at = ([x, y, w, h]: At): string => `style="left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px"`;

/** A foe: its figure, what it means to do over that, and its plate with a sign on the plate's corner, which says nothing of whose it is. `sight`: a button lies over the figure and says nothing of it either. */
const foe = (id: string, figure: At, plate: At, says: string, sight = false): string => `
  <span data-tip="Model" data-thing="e:model" data-figure-said="${id}" ${at(figure)}></span>
  ${sight ? `<button data-tip="Model" data-thing="e:model" ${at(figure)}></button>` : ""}
  <div data-tip="Model" data-thing="e:model" data-intent-of="${id}" ${at([figure[0] - 3, figure[1] - 30, figure[2] + 6, 36])}>12</div>
  <div data-tip="Model" data-thing="e:model" data-plate-of="${id}" ${at(plate)}>${says}</div>
  <span data-tip="In the way" data-thing="e:model" ${at([plate[0] - 2, plate[1] - 28, 38, 38])}></span>`;

/** Puts the page up. `named`: the plates say their foe's name beside its health. */
export function putUp(named: boolean): void {
  const says = (n: number): string => (named ? `<b>Model</b><i>${n}/${n}</i>` : `<i>${n}/${n}</i>`);
  document.body.innerHTML = `<style>body { margin: 0 } #app { position: relative; width: 750px; height: 340px } #app > *, [data-region="under"] > * { position: absolute } b, i { display: inline-block } .undrawn { display: none }</style>
    <div id="app" data-region="app">
      ${foe("e3", [300, 150, 50, 50], [160, 204, 136, 22], says(39), true)}
      ${foe("e2", [400, 150, 50, 50], [300, 204, 136, 22], says(35))}
      <div data-hand-card="9" ${at([20, 280, 100, 44])}><button data-tip="Brace" style="width: 100px; height: 44px"><span data-card-uid="9" data-card-zone="hand">Brace<span class="undrawn"><span data-card="Brace">Gain 5 Block.</span></span></span></button></div>
      <div data-hand-card="10" data-flies="" ${at([130, 280, 100, 44])}><button data-tip="Graze" style="width: 100px; height: 44px"><span data-card-uid="10" data-card-zone="hand">Graze</span></button></div>
    </div>`;
  setCardFace(document.querySelector("[data-card]")!, { uid: 9, title: "Brace", text: "Gain 5 Block.", kind: "skill", rarity: "common", art: "", glyph: "", cost: 1, upgraded: false });
}

/**
 * The same page with the wiki open over it: its box has stepped back and takes no press, and the wiki's own places lie over
 * all of it. `k`: how large it is drawn there.
 */
export function stepBack(k: number): void {
  const app = document.getElementById("app")!, under = document.createElement("div");
  under.dataset["region"] = "under";
  under.dataset["away"] = "table";
  under.setAttribute("inert", "");
  under.style.cssText = `inset: 0; width: 750px; height: 340px; transform-origin: 0 0; transform: translate(80px, 50px) scale(${k})`;
  under.append(...app.childNodes);
  const over = document.createElement("div");
  over.dataset["region"] = "wiki";
  over.style.cssText = "inset: 0; background: rgb(0 0 0 / .4)";
  over.innerHTML = `<button data-tip="Else" data-thing="t:else" ${at([0, 0, 750, 340])}></button>`;
  app.append(under, over);
}
/** Whether it still takes no press. */
export const inert = (): boolean => document.querySelector('[data-region="under"]')!.hasAttribute("inert");

export function read(): readonly Read[] {
  const cards = cardsIn({ hand: [{ uid: 9, card: "brace", name: "Brace" }, { uid: 10, card: "graze", name: "Graze" }] });
  return readLit(document.getElementById("app")!, "phone", cards).map((t) => ({ to: t.to, kind: t.kind, who: t.who ?? null, parts: t.parts.length, wears: t.wears }));
}

/** A foe whose plate holds its health and a sign with a number of its own. */
export function putUpSign(): void {
  document.body.innerHTML = `<style>body { margin: 0 } #app { position: relative; width: 750px; height: 340px } #app > * { position: absolute } i, b { display: inline-block; width: 60px }</style><div id="app" data-region="app">${foe("e2", [100, 100, 90, 80], [80, 204, 136, 40], '<i>35/35</i><b data-tip="Strength" data-thing="t:strength" data-status-of="e2">+3</b>')}</div>`;
}

/** A map in the same place: two stops of one kind close under each other, the lower one with the mark on its corner that says the same. */
export function putUpMap(): void {
  const stop = (id: string, y: number, in_ = ""): string => `<button data-stop="${id}" data-tip="Fight" data-thing="s:fight" ${at([300, y, 48, 48])}>${in_}</button>`;
  document.body.innerHTML = `<style>body { margin: 0 } #app { position: relative; width: 750px; height: 340px } #app > *, [data-region="under"] > * { position: absolute }</style><div id="app" data-region="app">${stop("a", 40)}${stop("b", 100, '<i data-tip="Fight" data-thing="s:fight" style="display: block; width: 14px; height: 14px"></i>')}</div>`;
}
