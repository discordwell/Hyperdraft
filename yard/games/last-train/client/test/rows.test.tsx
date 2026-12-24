// The settings, the credits and the rules on the station board (rows.tsx): everything the shell has to set, to press and to
// say stands on it, on a desk and on a phone; nothing on it is smaller than is read and pressed with ease; and a flap turns
// only where the board comes to say something else.

import type { ReactNode } from "react";
import { createElement, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { sendOf } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape, Size } from "../../../../packages/shell/src/game.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import { PANEL, WikiLayer } from "../../../../packages/shell/src/wiki/Layer.tsx";
import { PLAN_PAGE, wiki } from "../../../../packages/shell/src/wiki/store.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { CREDITS } from "../credits.ts";
import { Flaps } from "../board.tsx";
import client from "../index.tsx";
import { ROWS_CSS } from "../rows-css.ts";
import { boardAt } from "../rows.tsx";
import type { Shape } from "../shape.tsx";
import { nightLine } from "../skin.tsx";
import { turn } from "../turn.tsx";
import { PHONES, boxAt, drawnAt } from "./page-at.tsx";

const DESKS: readonly Size[] = [{ w: 1728, h: 934 }, { w: 1440, h: 900 }, { w: 1024, h: 768 }];
const PAGES: readonly (readonly [Form, Size])[] = [...DESKS.map((w) => ["desk", w] as const), ...PHONES.map((w) => ["phone", w] as const)];

/** The settings or the credits as the shell opens them over the title, on a box of `form`, on a page whose clock goes and which plays at Normal. */
function board(of: "settings" | "credits", form: Form, size: Size, then?: (store: Store<Shape>) => void): string {
  const { store, box } = drawnAt("title", size, form, form === "phone" ? "touch" : "mouse");
  Object.assign(store.clock, { frozen: () => false });
  store.setSettings({ speed: "normal" });
  then?.(store);
  return inPage(store, box, createElement(client.views[of]!, { box, model: store.getSnapshot().model, send: sendOf(store) }));
}
const inPage = (store: Store<Shape>, box: ReturnType<typeof boxAt>, node: ReactNode): string =>
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, node)));

/** Every selector of a sheet, cut where `of` says at its top level alone. */
function cutAt(text: string, of: RegExp): readonly string[] {
  const out = [""];
  let depth = 0;
  for (const c of text) {
    if ("([".includes(c)) depth++;
    else if (")]".includes(c)) depth--;
    if (depth === 0 && of.test(c)) out.push("");
    else out[out.length - 1] += c;
  }
  return out.map((x) => x.trim()).filter((x) => x !== "");
}
const selectorsOf = (sheet: string): readonly string[] => [...sheet.replaceAll(/\/\*.*?\*\//gs, "").matchAll(/([^{}]+)\{/g)].map((m) => m[1]!.trim()).filter((s) => !s.startsWith("@")).flatMap((s) => cutAt(s, /,/));

const all = (html: string, name: string): readonly string[] => [...html.matchAll(new RegExp(` ${name}="([^"]*)"`, "g"))].map((x) => x[1]!);

afterEach(() => wiki.close());

describe("the settings on the board", () => {
  it.each(PAGES)("have each thing there is to set and each way out once, by its name: %s %o", (form, size) => {
    const html = board("settings", form, size);
    expect(all(html, "data-setting")).toEqual(expect.arrayContaining(["sound-on", "sound-off", "music", "effects", "speed-normal", "speed-fast", "speed-instant", "motion-reduced", "labels-on", "labels-off", "record-on", "record-off"]));
    expect(new Set(all(html, "data-setting")).size).toBe(all(html, "data-setting").length);
    for (const way of ["rules", "credits", "drawer-close"]) expect(all(html, "data-control").filter((c) => c === way), way).toHaveLength(1);
    for (const group of html.split('role="radiogroup"').slice(1)) expect(group.split("</div>")[0]!.match(/aria-checked="true"/g)).toHaveLength(1);
    // Each name is said once to a screen reader, and its flaps are not read out letter by letter.
    for (const name of ["Settings", "Sound", "Music", "Sound effects", "Replay speed", "Motion", "Names", "Record runs"]) expect(html.includes(`<span class="sr-only">${name}</span>`), name).toBe(true);
    expect(html.match(/class="lt-flaps"/g)!.length).toBe(html.match(/aria-hidden="true" class="lt-flaps"/g)!.length);
  });

  it("has a volume bone as far as it is loud, its grip there, and the shell's own slider over it", () => {
    for (const [music, lit] of [[0, 0], [0.3, 6], [1, 20]] as const) {
      const volume = board("settings", "desk", DESKS[0]!, (store) => store.setSettings({ music })).split('class="lt-volume"')[1]!;
      expect(volume.match(/<i data-on="true"/g)?.length ?? 0).toBe(lit);
      expect(volume).toContain(`left:${music * 100}%`);
      expect(volume).toMatch(/<input[^>]*type="range"[^>]*data-setting="music"|<input[^>]*data-setting="music"[^>]*type="range"/);
    }
  });

  it("turns nothing where nothing is to move", () => {
    const off = board("settings", "desk", DESKS[0]!, (store) => store.setSettings({ motion: "reduced" }));
    expect(off.match(/style="[^"]*animation:/g)).toBeNull();
    expect(off.match(/ data-turns=/g)).toBeNull();
  });
});

describe("the board", () => {
  it("is never seen through: it stands from its first frame, whatever page it comes over, and is gone at once", () => {
    for (const [from, to] of [["drawer:settings", "drawer:credits"], ["fight", "drawer:settings"], ["drawer:settings", "fight"], ["title", "drawer:credits"]] as const) expect(turn(from, to), `${from} ${to}`).toBeNull();
    // What else is laid over a page comes and goes as in any game.
    expect(turn("fight", "drawer:deck")).toBeUndefined();
  });

  it("comes up on its posts, and not where nothing is to move", () => {
    expect(board("settings", "desk", DESKS[0]!)).toMatch(/class="lt-rows"[^>]*animation:lt-comes/);
    expect(board("settings", "desk", DESKS[0]!, (store) => store.setSettings({ motion: "reduced" }))).not.toContain("animation:lt-comes");
  });
});

it("says every line of the credits, with the page it stands on", () => {
  const html = board("credits", "desk", DESKS[0]!);
  const written = (text: string) => renderToStaticMarkup(createElement("p", null, text)).slice(3, -4);
  for (const { lines } of CREDITS) for (const l of lines) {
    expect(html.includes(written(l.line)), l.line).toBe(true);
    if (l.page !== null) expect(html.includes(`href="${written(l.page)}"`), l.page).toBe(true);
  }
});

describe("the rules on the board", () => {
  const read = (form: Form, size: Size): string => {
    const { store, box } = drawnAt("title", size, form);
    return inPage(store, box, createElement(WikiLayer, { box }));
  };

  it.each(PAGES)("keep the search, the way to a run's odds, the way back and the close: %s %o", async (form, size) => {
    await PANEL.want();
    wiki.open();
    const front = read(form, size);
    for (const name of ["data-wiki-head", "data-wiki-close", "data-wiki-scrim"]) expect(all(front, name), name).toHaveLength(1);
    expect(front).not.toContain("data-wiki-back");
    expect(front).toContain('data-wiki-page="index"');
    const terms = all(front, "data-wiki-link").filter((id) => id.startsWith("t:"));
    expect(terms.length).toBeGreaterThan(20);
    wiki.open(terms[0]!);
    const page = read(form, size);
    expect(all(page, "data-wiki-back")).toHaveLength(1);
    expect(page).toContain(`data-wiki-page="${terms[0]}"`);
    wiki.open(PLAN_PAGE);
    expect(read(form, size)).toMatch(/<iframe[^>]*data-wiki-page="plan"/);
  });
});

/** The least a word is and the least a press is high, in the page's px: 16 and 40 in the window of 1728 by 934, whose page is drawn 1.0378 times as large, and a phone's. */
const LEAST = { desk: { word: 15.4, press: 38.5 }, phone: { word: 11.5, press: 44 } } as const;
/** A flap's letter, as a share of the flap's width (board.tsx). */
const LETTER = 1.12;

/** Every size the sheet gives on a page of `form`, in px: what a `calc` of a share of the board's width comes to there. */
function sizes(form: Form, size: Size): readonly { readonly rule: string; readonly name: string; readonly px: number }[] {
  const s = boardAt(boxAt(size, form)).s;
  return [...ROWS_CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, rule, body]) => {
    const phone = rule!.includes('[data-form="phone"]');
    if (phone && form !== "phone") return [];
    return [...body!.matchAll(/(?<![\w-])(--says|--u|--press|font-size|height|min-height): ([^;]+)/g)].flatMap(([, name, value]) => {
      const sum = value!.replaceAll("!important", "").replaceAll("var(--s)", String(s)).replaceAll("calc", "").replaceAll("px", "").trim();
      return /^[\d.+*() -]+$/.test(sum) ? [{ rule: rule!.trim(), name: name!, px: Number(new Function(`return ${sum}`)()) }] : [];
    });
  });
}

describe("what is read and pressed on the board", () => {
  it.each(PAGES)("is large enough: %s %o", (form, size) => {
    const { word, press } = LEAST[form];
    const of = sizes(form, size);
    // On a phone a rule of its own stands for the one before it of the same thing.
    const own = new Set(of.filter((x) => x.rule.includes("phone")).map((x) => `${x.rule.replace('[data-form="phone"] ', "")} ${x.name}`));
    const now = of.filter((x) => x.rule.includes("phone") || !own.has(`${x.rule} ${x.name}`));
    expect(now.length).toBeGreaterThan(20);
    const small = now.filter(({ rule, name, px }) => {
      if (name === "--says" || name === "font-size") return px < word;
      if (name === "--u") return px * LETTER < word;
      if (name === "--press") return px < press;
      return /lt-shut$|"scroll-more"\]$/.test(rule) && px > 0 && px < press;
    });
    expect(small).toEqual([]);
  });
});

// Regression (2026-12-23): UNDO's word was found through a button's `:has(...)`, so whatever came onto a page had the browser
// style every `span` on it again: the rules, whose names are some hundreds of them, three times over as they opened.
it("has the browser style, as something comes onto a page, no more than that can change", () => {
  const selectors = selectorsOf(nightLine.sheet! + ROWS_CSS);
  expect(selectors.length).toBeGreaterThan(100);
  expect(selectors.filter((s) => cutAt(s, /[\s>+~]/).slice(0, -1).some((x) => x.includes(":has(")) && /^[a-z*][a-z0-9]*(?:::?(?:before|after))?$/.test(cutAt(s, /[\s>+~]/).at(-1)!))).toEqual([]);
});

it("turns, in a row of flaps that comes to say something else, the ones that differ, from what they said, and leaves the others", async () => {
  let say = (_: string): void => undefined;
  const Row = () => {
    const [text, set] = useState("Rules");
    say = set;
    return createElement(Flaps, { text, u: 20, turns: 0 });
  };
  const page = await mounted(createElement(Row));
  // Drawn first, every one of them turns, out of blank ones.
  expect(page.of("i").map((l) => l["data-c"])).toEqual([..."RULES"]);
  await page.after(() => say("Ruled X"));
  expect(page.of("i").map((l) => l["data-c"])).toEqual(["S", "D", "X"]);
});
