// The player who fidgets: what a person does between two moves of a run played on the page (acts.spec.ts with YARD_FIDGET),
// for the page's dead ends were all met on pages somebody came to by another way than the straight one. Before about every
// third move he does one thing, chosen by chance from what the page offers there: opens what lies in the corner and shuts
// it some other way, points at a sign and goes, lifts a card and puts it back, puts a step first and thinks better of it,
// takes a move back and makes it again, loads the page anew, turns the phone, makes the words larger, presses twice,
// presses on while the last thing still moves.
//
// What he does before the run's action n hangs on the seed and on n alone, so it comes again with the same YARD_FIDGET, and
// from YARD_FROM on too. YARD_FIDGET_ONLY=undo,reload keeps him to some of them, before every move.
//
// After it the page must stand where the copy stands (an UNDO takes the copy back too), with nothing left open, and
// whatever could be pressed before must be to press still.

import type { Page } from "@playwright/test";
import type { Action, Observation } from "@yard/core";
import { rand } from "@yard/sim";
import type { Point } from "../gfx/input/finger.ts";
import { firstIn } from "../src/shared/session/first.ts";
import { openGround } from "./drag-play.ts";
import { fingerOf, goBack, putFirst, takenAt, waitIdle } from "./drive.ts";
import { hooks, screenKind } from "./helpers.ts";
import type { ByKeys } from "./legs.ts";
import { followOn, soundOn } from "./play.ts";

type Rand = ReturnType<typeof rand>;
/** One thing he does: what it was, or null where the page does not offer it. */
type Fidget = (at: Here) => Promise<string | null>;
type Here = { readonly page: Page; readonly copy: ByKeys; readonly r: Rand };

/** What went wrong with a fidget itself: the page did not take it, or was not as it had been. */
export class FidgetFault extends Error {}

const pick = <T>(r: Rand, xs: readonly T[]): T => xs[r.below(xs.length)]!;
const count = (page: Page, css: string): Promise<number> => page.locator(css).count();
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const observed = (page: Page): Promise<Observation> => hooks(page, (y) => y.observation());

// ---------------------------------------------------------------------------
// Where a thing on the page can be pressed

/** Every control a person could press now, by what it is, with what lies over it where it is quite covered. */
function reach(page: Page): Promise<Record<string, string | null>> {
  return page.evaluate(() => {
    const out: Record<string, string | null> = {};
    // By the first of these it has: END TURN is END TURN too while it asks for a second press, and UNDO with nothing to say.
    const NAMES = ["action-key", "select", "pick-up", "pile", "ask-off", "control", "thing", "region"];
    const name = (e: Element): string => {
      const by = NAMES.find((n) => e.hasAttribute(`data-${n}`));
      return by === undefined ? `${e.tagName.toLowerCase()}.${typeof e.className === "string" ? e.className : ""}` : `${by} ${e.getAttribute(`data-${by}`)}`;
    };
    for (const e of document.querySelectorAll<HTMLElement>("[data-action-key]:not([disabled]), [data-select], [data-control]:not([disabled]), [data-pick-up]:not([disabled]), [data-pile], [data-ask-off]")) {
      const b = e.getBoundingClientRect();
      if (b.width < 2 || b.height < 2 || e.closest("[inert]") !== null || getComputedStyle(e).visibility === "hidden") continue;
      let over: Element | null = null, free = false;
      for (const fx of [0.5, 0.2, 0.8, 0.05, 0.95])
        for (const fy of [0.5, 0.2, 0.8, 0.05, 0.95]) {
          const hit = document.elementFromPoint(b.left + b.width * fx, b.top + b.height * fy);
          if (hit !== null && (e.contains(hit) || hit.contains(e))) free = true;
          else over ??= hit;
        }
      const key = name(e);
      if (free) out[key] = null;
      else if (!(key in out)) out[key] = over === null ? "the window's edge" : name(over);
    }
    return out;
  });
}

/** What lies open over the page, the uppermost, or null: the wiki, a drawer by its name, somebody's page, the way back. */
const lies = (page: Page): Promise<string | null> =>
  page.evaluate(() => {
    if (document.querySelector("[data-region=wiki]") !== null) return "wiki";
    const drawer = document.querySelector("[data-drawer=open]");
    if (drawer !== null) return (drawer.getAttribute("data-region") ?? "drawer").replace("drawer-", "");
    if (document.querySelector("[data-region=way-back]") !== null) return "way-back";
    if (document.querySelector("[data-region=inspect]") !== null) return "inspect";
    if (document.body.dataset["hub"] === "map" && document.querySelector("[data-region=map]") !== null) return "map";
    return null;
  });

/** A point of an element that is its own, uncovered: where a person would press it. Null where it has none. */
const pointOn = (page: Page, css: string, nth = 0): Promise<Point | null> =>
  page.evaluate(
    ([s, n]) => {
      const e = document.querySelectorAll(s as string)[n as number];
      if (e === undefined) return null;
      const b = e.getBoundingClientRect();
      for (const fx of [0.5, 0.3, 0.7, 0.1, 0.9, 0.02, 0.98])
        for (const fy of [0.5, 0.3, 0.7, 0.1, 0.9, 0.02, 0.98]) {
          const x = b.left + b.width * fx, y = b.top + b.height * fy;
          const hit = x < 0 || y < 0 || x >= innerWidth || y >= innerHeight ? null : document.elementFromPoint(x, y);
          if (hit !== null && (hit === e || (e.contains(hit) && !hit.hasAttribute("data-beside")))) return { x, y };
        }
      return null;
    },
    [css, nth] as const,
  );

/** A press where a person would make it, by the mouse or by a finger. False where there is nothing to press. */
async function pressAt(page: Page, css: string, nth = 0): Promise<boolean> {
  const p = await pointOn(page, css, nth);
  if (p === null) return false;
  if (fingerOf(page) === undefined) await page.mouse.click(p.x, p.y);
  else await page.touchscreen.tap(p.x, p.y);
  return true;
}

/** The pointer goes off the page's things, so that nothing stands up under it. */
const away = async (page: Page): Promise<void> => (fingerOf(page) === undefined ? page.mouse.move(0, 0) : undefined);

// ---------------------------------------------------------------------------
// What lies over the page: opened by its sign or its key, one over another, shut by its sign, its ✕, Esc or beside it

/** What can be opened, the sign that opens it, its key, and what `lies` calls it. */
const LAYERS = {
  deck: { sign: "[data-region=corner] [data-control=deck]", key: "k" },
  map: { sign: "[data-region=corner] [data-control=map]", key: "m" },
  casebook: { sign: "[data-region=corner] [data-control=casebook]", key: "c" },
  wiki: { sign: "[data-region=corner] [data-control=rules]", key: "w" },
  settings: { sign: "[data-region=corner] [data-control=settings]", key: null },
  draw: { sign: "[data-pile=draw]", key: "d" },
  discard: { sign: "[data-pile=discard]", key: "x" },
  log: { sign: null, key: "l" },
} as const;
type LayerName = keyof typeof LAYERS;
const CORNER: readonly LayerName[] = ["deck", "map", "casebook", "wiki", "settings"];

/** Opens one of them; false where the page has no way to it. */
async function opens(page: Page, r: Rand, name: LayerName, byKey: boolean): Promise<string | null> {
  const { sign, key } = LAYERS[name];
  const mouse = fingerOf(page) === undefined;
  if (byKey && mouse && key !== null && (sign === null || (await count(page, sign)) > 0)) {
    await page.keyboard.press(key);
    return `${name} by ${key.toUpperCase()}`;
  }
  void r;
  return sign !== null && (await pressAt(page, sign)) ? `${name} by its sign` : null;
}

const settles = async (page: Page): Promise<void> => {
  await waitIdle(page);
  await page.waitForTimeout(60);
};

/** What he does with what lies open, now and then: looks at a card of it, scrolls, follows a link of the wiki. */
async function browses(page: Page, r: Rand, what: string): Promise<string> {
  if (what === "wiki") {
    const links = "[data-region=wiki] a[href], [data-region=wiki] [data-thing]";
    const n = await count(page, links);
    if (n > 0 && (await pressAt(page, links, r.below(Math.min(n, 40))))) return ", a link of it followed";
    return "";
  }
  const cards = "[data-drawer=open] [data-card-uid]";
  const n = await count(page, cards);
  if (n === 0) return "";
  const p = await pointOn(page, cards, r.below(Math.min(n, 12)));
  if (p === null) return "";
  if (fingerOf(page) === undefined) {
    await page.mouse.move(p.x, p.y);
    await page.mouse.wheel(0, 200);
    if (r.chance(0.5)) await page.mouse.click(p.x, p.y);
  } else await page.touchscreen.tap(p.x, p.y);
  await page.waitForTimeout(80);
  return ", a card of it looked at";
}

/** Shuts what lies uppermost, in one of the ways a person would; says how. */
async function shuts(page: Page, r: Rand, what: string): Promise<string> {
  const mouse = fingerOf(page) === undefined;
  const sign = what in LAYERS ? LAYERS[what as LayerName].sign : null;
  const ways: readonly (() => Promise<string | null>)[] = [
    ...(mouse ? [async () => (await page.keyboard.press("Escape"), "Esc")] : []),
    ...(mouse && what !== "map" && what !== "wiki" && ((await page.locator("[data-drawer=open]").count()) > 0) ? [async () => (await page.keyboard.press("z"), "Z")] : []),
    async () => ((await pressAt(page, what === "wiki" ? "[data-wiki-ground]" : "[data-beside]")) ? "a press beside it" : null),
    ...(what === "inspect" || what === "wiki" ? [] : [async () => ((await pressAt(page, "[data-drawer=open] [aria-label=Close]")) ? "its ✕" : null)]),
    ...(what === "inspect" ? [async () => ((await pressAt(page, "[data-region=inspect] [aria-label=Close]")) ? "its ✕" : null)] : []),
    ...(sign !== null && CORNER.includes(what as LayerName) ? [async () => ((await pressAt(page, sign)) ? "its sign" : null)] : []),
  ];
  const from = r.below(ways.length);
  for (let i = 0; i < ways.length; i++) {
    const how = await ways[(from + i) % ways.length]!();
    if (how === null) continue;
    for (let k = 0; k < 12 && (await lies(page)) === what; k++) await page.waitForTimeout(50);
    // What has only just come up takes no press yet (shared/ui/aim.ts), and Esc puts down first what was picked up in it: a person presses again.
    if ((await lies(page)) === what) {
      await settles(page);
      // On a phone what lay beside it while it came up lies under it now, and he goes another way.
      if ((await ways[(from + i) % ways.length]!()) === null) continue;
      await page.waitForTimeout(300);
    }
    await settles(page);
    if ((await lies(page)) !== what) return how;
    throw new FidgetFault(`${what} does not go by ${how}`);
  }
  throw new FidgetFault(`nothing on the page shuts ${what}`);
}

const layers: Fidget = async ({ page, r }) => {
  const names = Object.keys(LAYERS) as LayerName[];
  const said: string[] = [];
  const first = pick(r, names);
  const how = await opens(page, r, first, r.chance(0.5));
  if (how === null) return null;
  said.push(`opened ${how}`);
  if (r.chance(0.7)) await settles(page);
  const open = await lies(page);
  if (open === null) {
    await settles(page);
    if ((await lies(page)) === null) {
      // On a day between cases a fight's piles have no key; the log has none in a fight.
      if (how.includes(" by ") && !how.includes("sign")) return null;
      throw new FidgetFault(`${how}: nothing opened`);
    }
  }
  if (r.chance(0.5)) said[0] += await browses(page, r, (await lies(page)) ?? "");
  if (r.chance(0.5)) {
    const second = pick(r, CORNER.filter((n) => n !== first));
    const over = await opens(page, r, second, r.chance(0.3));
    if (over !== null) said.push(`${over} over it`);
    await settles(page);
  }
  for (let i = 0; i < 4; i++) {
    const what = await lies(page);
    if (what === null) break;
    said.push(`${what} shut by ${await shuts(page, r, what)}`);
  }
  return said.join(", ");
};

/** A character's own page, by a press on him, and away again. */
const who: Fidget = async ({ page, r }) => {
  const css = "[data-enemy-uid]";
  const n = await count(page, css);
  if (n === 0) return null;
  const i = r.below(n);
  if (fingerOf(page) === undefined) {
    const p = await pointOn(page, css, i);
    if (p === null) return null;
    await page.mouse.click(p.x, p.y, { button: r.chance(0.5) ? "right" : "left" });
  } else if (!(await pressAt(page, css, i))) return null;
  await settles(page);
  const said = [`a press on foe ${i + 1}`];
  for (let k = 0; k < 3; k++) {
    const what = await lies(page);
    if (what === null) break;
    said.push(`${what} shut by ${await shuts(page, r, what)}`);
  }
  await reads(page);
  return said.join(", ");
};

/** Whatever words hang over the page are put away, as a person does who has read them. */
async function reads(page: Page): Promise<void> {
  await away(page);
  if ((await count(page, "[data-tip-open]")) === 0) return;
  if (fingerOf(page) === undefined) {
    await page.waitForTimeout(400);
    if ((await count(page, "[data-tip-open]")) > 0) await page.keyboard.press("Escape");
  } else if (!(await pressAt(page, "[data-tip-close]"))) {
    const p = (await screenKind(page)) === "encounter" ? await openGround(page) : { x: 3, y: 3 };
    await page.touchscreen.tap(p.x, p.y);
  }
  await page.waitForTimeout(250);
  if ((await count(page, "[data-tip-open]")) > 0) throw new FidgetFault("the words under the pointer stay when it has gone");
}

// ---------------------------------------------------------------------------
// Pointed at, held, lifted

const SIGNS = "[data-intent-of] [data-chip-sym], [data-ahead] [data-chip-sym], [data-answer-of], [data-enemy-uid], [data-select], [data-step-key], [data-relic-id], [data-pile], [data-energy], [data-heart-tag], [data-slot], [data-region=corner] [data-control], [data-coin-of], [data-lead-id], [data-offer], .fact, [data-pick-up], [data-day], [data-region=end-turn] button, [data-control=undo]";

/** Into what the words held open lead to: a word or two of theirs, one inside another, and the wiki's page of them. */
async function goesIn(page: Page, r: Rand): Promise<string[]> {
  const said: string[] = [];
  const inside = "[data-pinned=true] [data-in-word]";
  for (let k = r.below(3); k > 0; k--) {
    const n = await count(page, inside);
    if (n === 0 || !(await pressAt(page, inside, r.below(n)))) break;
    await page.waitForTimeout(150);
    said.push("a word in them");
  }
  if (r.chance(0.5) && (await pressAt(page, "[data-pinned=true] [data-tip-wiki]"))) {
    await settles(page);
    if ((await lies(page)) !== "wiki") throw new FidgetFault("the words' own way to the wiki opens none");
    said.push("their page");
  }
  return said;
}

const points: Fidget = async ({ page, r }) => {
  const n = await count(page, SIGNS);
  if (n === 0) return null;
  const finger = fingerOf(page);
  const said: string[] = [];
  for (let k = 1 + r.below(3); k > 0; k--) {
    const i = r.below(n);
    const p = await pointOn(page, SIGNS, i);
    if (p === null || (await lies(page)) !== null) continue;
    said.push(await page.evaluate(([css, i, p]) => {
      const e = document.elementFromPoint(p.x, p.y)?.closest(css) ?? document.querySelectorAll(css)[i];
      const a = e === undefined || e === null ? undefined : [...e.attributes].find((x) => x.name.startsWith("data-") && x.name !== "data-chip");
      return a === undefined ? "a fact" : `${a.name.slice(5)} ${a.value}`;
    }, [SIGNS, i, p] as const));
    if (finger !== undefined) {
      await finger.down(p);
      await page.waitForTimeout(550);
      await finger.up();
      await page.waitForTimeout(120);
      if (r.chance(0.3)) said.push(...(await goesIn(page, r)));
      if (r.chance(0.5) && (await lies(page)) === null) await reads(page);
    } else {
      await page.mouse.move(p.x, p.y, { steps: 3 });
      await page.waitForTimeout(pick(r, [40, 250, 700]));
      // A right click holds the words; on a card taken up it opens nothing else.
      if (!r.chance(0.35)) continue;
      await page.mouse.click(p.x, p.y, { button: "right" });
      await page.waitForTimeout(150);
      if (r.chance(0.5)) said.push(...(await goesIn(page, r)));
    }
  }
  if (said.length === 0) return null;
  for (let i = 0; i < 3; i++) {
    const what = await lies(page);
    if (what === null) break;
    said.push(`${what} shut by ${await shuts(page, r, what)}`);
  }
  await reads(page);
  return `${finger === undefined ? "pointed at" : "held"} ${said.join(", ")}`;
};

/** A step marked to go first, and the mark taken off again or set back where it was. */
const marksStep: Fidget = async ({ page, copy, r }) => {
  const { screen } = copy.obs();
  if (screen.view !== "encounter" || screen.pending !== null) return null;
  const steps = copy.obs().legal.flatMap((l) => firstIn(l.key) || []).filter((k) => k !== screen.first);
  if (steps.length === 0) return null;
  const step = pick(r, steps);
  await putFirst(page, step);
  await settles(page);
  const now = (await observed(page)).screen;
  if (now.view !== "encounter" || now.first !== step) throw new FidgetFault(`a press on ${step} does not put it first`);
  await marks(page, copy);
  return `put ${step} first and ${screen.first === undefined ? "no more" : `${screen.first} again`}`;
};

/** The words another size in Settings, for as long as he does not think better of it. */
const words: Fidget = async ({ page, r }) => {
  if (!(await pressAt(page, LAYERS.settings.sign))) return null;
  await settles(page);
  const size = page.locator("[data-drawer=open] [role=radiogroup][aria-label=text] [role=radio][aria-checked=false]").nth(r.below(2));
  await size.scrollIntoViewIfNeeded();
  const said = (await size.textContent()) ?? "";
  if (fingerOf(page) === undefined) await size.click();
  else await size.tap();
  await settles(page);
  return `made the words ${said}, settings shut by ${await shuts(page, r, "settings")}`;
};

/** The cards of the hand he can take up now, and whether each needs somebody to be played on. */
function inHand(o: Observation): readonly { readonly uid: number; readonly play: "none" | "open" | "aimed" }[] {
  if (o.screen.view !== "encounter" || o.screen.pending !== null) return [];
  const plays = new Map<number, boolean>();
  for (const { action: a } of o.legal) if (a.t === "play") plays.set(a.card, a.target !== null);
  return o.screen.hand.map((h) => ({ uid: h.uid, play: !plays.has(h.uid) ? "none" : plays.get(h.uid) === true ? "aimed" : "open" }));
}

/** A card taken into the air and put back, or let go where it can do nothing. */
const lifts: Fidget = async ({ page, copy, r }) => {
  const cards = inHand(copy.obs());
  if (cards.length === 0) return null;
  const c = pick(r, cards);
  const finger = fingerOf(page);
  await away(page);
  const from = await pointOn(page, takenAt(page, c.uid));
  if (from === null) return null;
  const ground = await openGround(page);
  const foes = await count(page, "[data-enemy-uid]");
  const over = foes > 0 && r.chance(0.5) ? await pointOn(page, "[data-enemy-uid]", r.below(foes)) : null;
  const to = over ?? ground;
  // A card that needs nobody is played wherever it is let go on the stage: it goes back. One that needs somebody does nothing on the open ground.
  const lets = c.play === "open" ? "back" : pick(r, ["back", "ground"] as const);
  const esc = finger === undefined && r.chance(0.3);
  const move = async (a: Point, b: Point): Promise<void> => {
    for (let i = 1; i <= 8; i++) {
      const p = { x: a.x + ((b.x - a.x) * i) / 8, y: a.y + ((b.y - a.y) * i) / 8 };
      if (finger === undefined) await page.mouse.move(p.x, p.y);
      else await finger.move(p);
    }
  };
  if (finger === undefined) {
    await page.mouse.move(from.x, from.y);
    await page.waitForTimeout(150);
    await page.mouse.down();
  } else await finger.down(from);
  await move(from, to);
  await page.waitForTimeout(pick(r, [0, 120]));
  if (esc) {
    await page.keyboard.press("Escape");
    await page.mouse.up();
  } else {
    if (lets === "back") await move(to, from);
    else if (over !== null) await move(to, ground);
    if (finger === undefined) await page.mouse.up();
    else if (r.chance(0.15)) await finger.cancel();
    else await finger.up();
  }
  await settles(page);
  // It flies home for a moment (encounter/drag.ts BACK_MS), a longer one on a slow page, and is not to be taken until it lies there.
  await away(page);
  for (let i = 0; i < 40 && (await pointOn(page, takenAt(page, c.uid))) === null; i++) await page.waitForTimeout(50);
  await putDown(page, r, cards);
  return `lifted card ${c.uid} ${over === null ? "over the open ground" : "over a foe"} and ${esc ? "Esc" : lets === "back" ? "put it back" : "let it go on nothing"}`;
};

/** A card raised by a press, then another, then as it was; or one laid on the case and taken off again. */
const raises: Fidget = async ({ page, copy, r }) => {
  const cards = inHand(copy.obs());
  if (cards.length < 2) return null;
  const finger = fingerOf(page);
  const said: string[] = [];
  for (let k = 1 + r.below(3); k > 0; k--) {
    const c = pick(r, cards);
    if (finger === undefined && r.chance(0.3)) {
      const n = cards.indexOf(c) + 1;
      if (n > 9) continue;
      await page.keyboard.press(String(n));
    } else if (!(await pressAt(page, takenAt(page, c.uid)))) continue;
    said.push(String(c.uid));
    await page.waitForTimeout(pick(r, [0, 90, 300]));
  }
  if (said.length === 0) return null;
  await settles(page);
  let staged = "";
  const spends = page.locator("[data-spend-selected]").first();
  if (r.chance(0.4) && (await spends.count()) > 0 && (await spends.isVisible())) {
    await pressAt(page, "[data-spend-selected]");
    await settles(page);
    staged = ", laid one on the case and took it off";
  }
  await putDown(page, r, cards);
  return `raised ${said.join(", then ")}${staged}`;
};

/** Whatever is raised or lies on the case is put back, by Esc, its own button, or a press on the open ground, which plays a card that needs nobody (encounter/RoomTake.tsx). */
async function putDown(page: Page, r: Rand, cards: ReturnType<typeof inHand>): Promise<void> {
  const mouse = fingerOf(page) === undefined;
  for (let i = 0; i < 8; i++) {
    const on = "[data-staged=true][data-card-uid]";
    if ((await count(page, on)) > 0) {
      if (!(await pressAt(page, on)) && !(await pressAt(page, "[data-ghost-uid]"))) throw new FidgetFault("a card laid on the case does not come off");
    } else if ((await count(page, "[data-hand-uid][data-selected=true]")) > 0) {
      const up = Number(await page.locator("[data-hand-uid][data-selected=true]").first().getAttribute("data-hand-uid"));
      const plays = cards.find((c) => c.uid === up)?.play === "open";
      if (mouse && (plays || r.chance(0.6))) await page.keyboard.press("Escape");
      else if (mouse || !(await pressAt(page, "[data-control=put-back]"))) {
        const g = await openGround(page);
        if (mouse) await page.mouse.click(g.x, g.y);
        else await page.touchscreen.tap(g.x, g.y);
      }
    } else {
      await reads(page);
      return;
    }
    await settles(page);
  }
  throw new FidgetFault("what was raised does not go back to the hand");
}

/** Something on a counter or a desk picked up, another, and put down. */
const picksUp: Fidget = async ({ page, r }) => {
  const n = await count(page, "[data-pick-up]");
  if (n === 0) return null;
  let taken = 0;
  for (let k = 1 + r.below(2); k > 0; k--) {
    if (await pressAt(page, "[data-pick-up]", r.below(n))) taken++;
    await page.waitForTimeout(150);
  }
  if (taken === 0) return null;
  await settles(page);
  if (fingerOf(page) === undefined) await page.keyboard.press("Escape");
  else await goBack(page);
  await settles(page);
  return `picked up ${taken} of ${n} and put it down`;
};

// ---------------------------------------------------------------------------
// Back and forth in the run

/** The step he had marked to go first by then, marked again: a way back leaves the mark as it is. */
async function marks(page: Page, copy: ByKeys): Promise<void> {
  const { screen } = copy.obs();
  if (screen.view === "encounter") await putFirst(page, screen.first ?? null);
}

/** Takes the copy to the last moment before now that is the page's: how many moves it went back, or a fault. */
async function follows(page: Page, copy: ByKeys, said: string): Promise<number> {
  const o = await observed(page);
  const was = copy.at;
  if (!copy.backTo(o)) throw new FidgetFault(`${said}: the page stands where the run never stood before`);
  await marks(page, copy);
  return was - copy.at;
}

const undoes: Fidget = async ({ page, copy, r }) => {
  const css = "[data-control=undo]:not([aria-disabled])";
  const mouse = fingerOf(page) === undefined;
  const most = r.chance(0.25) ? 12 : 1 + r.below(3);
  let pressed = 0, moves = 0;
  while (pressed < most && copy.at > 0 && (await count(page, css)) > 0) {
    if (mouse && r.chance(0.3)) await page.keyboard.press("z");
    else if (!(await pressAt(page, css))) {
      if (pressed === 0) return null;
      break;
    }
    pressed++;
    if (r.chance(0.7)) await waitIdle(page);
    const back = await follows(page, copy, `UNDO ${pressed}`);
    if (back === 0) throw new FidgetFault(`UNDO ${pressed} took nothing back`);
    moves += back;
  }
  return pressed === 0 ? null : `UNDO ${pressed} times, ${moves} moves back`;
};

/** The whole way back of a run on Regular, the newest line first: held open, one of its lines, and now and then all the way on again. */
const wayBack: Fidget = async ({ page, copy, r }) => {
  const css = "[data-control=undo]:not([aria-disabled])";
  if (copy.obs().run.difficulty !== "regular") return null;
  const p = await pointOn(page, css);
  if (p === null) return null;
  const finger = fingerOf(page);
  if (finger !== undefined) await finger.down(p);
  else {
    await page.mouse.move(p.x, p.y);
    await page.mouse.down();
  }
  await page.waitForTimeout(600);
  if (finger !== undefined) await finger.up();
  else await page.mouse.up();
  await settles(page);
  if ((await lies(page)) !== "way-back") return null;
  const top = (await page.locator("[data-region=way-back] [data-way]").first().textContent()) ?? "";
  if (!top.startsWith(`Day ${copy.obs().run.day}Now`)) throw new FidgetFault(`the way back's newest line says "${top}" on day ${copy.obs().run.day}`);
  const lines = "[data-region=way-back] [data-way]:not([data-where=here])";
  const n = await count(page, lines);
  if (n === 0) return `the way back held open, with nowhere to go, shut by ${await shuts(page, r, "way-back")}`;
  const here = copy.state;
  const at = copy.at;
  const row = page.locator(lines).nth(r.below(Math.min(n, 9)));
  await row.scrollIntoViewIfNeeded();
  if (finger !== undefined) await row.tap();
  else await row.click();
  await settles(page);
  let said = `the way back held open, a line of it pressed: ${await follows(page, copy, "the way back")} moves back`;
  if (r.chance(0.5) && (await lies(page)) === "way-back") {
    const newest = page.locator(lines).first();
    await newest.scrollIntoViewIfNeeded();
    if (finger !== undefined) await newest.tap();
    else await newest.click();
    await settles(page);
    copy.standAt(at, here);
    await marks(page, copy);
    if (!same(await observed(page), copy.obs())) throw new FidgetFault("the way back's newest line does not lead to where he was");
    said += ", and on again to the newest";
  }
  if ((await lies(page)) === "way-back") said += `, shut by ${await shuts(page, r, "way-back")}`;
  return said;
};

/** From the title into the run again, as a player does who comes back to it. */
async function goesOn(page: Page): Promise<void> {
  const go = page.locator("[data-control=continue]");
  await go.waitFor({ timeout: 15_000 });
  await waitIdle(page);
  await page.waitForTimeout(150);
  for (let i = 0; i < 4 && (await screenKind(page)) === "title"; i++) {
    await pressAt(page, "[data-control=continue]");
    await page.waitForFunction(() => document.body.dataset["screen"] !== "title", undefined, { timeout: 3000 }).catch(() => undefined);
  }
  if ((await screenKind(page)) === "title") throw new FidgetFault("CONTINUE does not go on");
  await waitIdle(page);
}

/** Loads the page anew and goes on with the run in its slot by CONTINUE. */
export async function comesBack(page: Page): Promise<void> {
  await page.reload();
  await hooks(page, (y) => y.ready());
  await soundOn(page);
  await goesOn(page);
}

const reloads: Fidget = async ({ page }) => {
  await comesBack(page);
  return "loaded the page again and went on by CONTINUE";
};

const toTitle: Fidget = async ({ page, r }) => {
  if (!(await pressAt(page, LAYERS.settings.sign))) return null;
  await settles(page);
  const title = page.locator("[data-drawer=open] [data-control=to-title]");
  if ((await title.count()) === 0) {
    while ((await lies(page)) !== null) await shuts(page, r, (await lies(page))!);
    return null;
  }
  await title.scrollIntoViewIfNeeded();
  if (fingerOf(page) === undefined) await title.click();
  else await title.tap();
  await page.waitForFunction(() => document.body.dataset["screen"] === "title", undefined, { timeout: 5000 });
  await waitIdle(page);
  await goesOn(page);
  return "went to the title and in again";
};

// ---------------------------------------------------------------------------
// The window

const resizes: Fidget = async ({ page, r }) => {
  const own = page.viewportSize()!;
  const phone = fingerOf(page) !== undefined;
  const sizes = phone ? [{ width: own.height, height: own.width }] : [{ width: 1024, height: 640 }, { width: 1728, height: 934 }, { width: 1280, height: 560 }, { width: 700, height: 900 }, { width: 2200, height: 1200 }];
  const said: string[] = [];
  for (let k = phone ? 1 : 1 + r.below(2); k > 0; k--) {
    const size = pick(r, sizes);
    await page.setViewportSize(size);
    await page.waitForTimeout(pick(r, [30, 200, 500]));
    said.push(`${size.width}x${size.height}`);
  }
  await page.setViewportSize(own);
  await page.waitForTimeout(250);
  await settles(page);
  return `made the window ${said.join(", ")} and ${own.width}x${own.height} again`;
};

// ---------------------------------------------------------------------------

/** What he does before a move, and how often each is tried for first. */
const BEFORE: readonly (readonly [string, number, Fidget])[] = [
  ["layers", 5, layers],
  ["points", 3, points],
  ["who", 1, who],
  ["lifts", 3, lifts],
  ["raises", 3, raises],
  ["marks", 2, marksStep],
  ["picks", 1, picksUp],
  ["undo", 3, undoes],
  ["way", 1, wayBack],
  ["reload", 1, reloads],
  ["title", 1, toTitle],
  ["window", 2, resizes],
  ["words", 1, words],
];
/** What he does with the move itself. */
const WITH = [["twice", 2], ["hasty", 3]] as const;
const ALWAYS = new Set((process.env["YARD_FIDGET_ONLY"] ?? "").split(",").filter((s) => s !== ""));

/** What a fidget came to: what he did, and whether the page was loaded anew by it. */
export type Fidgeted = { readonly did: string; readonly anew: boolean };

export class Fidgets {
  readonly seed: number;
  /** The first action nothing has been done before yet: moves made again after an UNDO are made straight on. */
  private fresh = 0;
  constructor(seed: number) {
    this.seed = seed;
  }

  /** What he does before the copy's next action, or null: nothing this time. `with`: something done with the move itself. */
  plan(copy: ByKeys): { readonly names: readonly string[]; readonly r: Rand } | null {
    if (copy.at < this.fresh) return null;
    this.fresh = copy.at + 1;
    const r = rand(this.seed * 100_003 + copy.at);
    const all = [...BEFORE.map(([n, w]) => [n, w] as const), ...WITH].filter(([n]) => ALWAYS.size === 0 || ALWAYS.has(n));
    if (ALWAYS.size === 0 && !r.chance(0.36)) return null;
    const names: string[] = [];
    // In the order chance gives: the first that the page offers is done.
    const left = [...all];
    while (left.length > 0) {
      let k = r.below(left.reduce((s, [, w]) => s + w, 0));
      const i = left.findIndex(([, w]) => (k -= w) < 0);
      names.push(left.splice(i, 1)[0]![0]);
    }
    return { names, r };
  }

  /**
   * What he does in the middle of what plays between two moves, the pictures between two acts or the morning of a day with a
   * case of its own: a press or two on, then the page loaded anew, the title and in again, or another window. Null: nothing.
   */
  async between(page: Page, copy: ByKeys): Promise<Fidgeted | null> {
    const r = rand(this.seed * 100_003 + 50_021 + copy.at);
    const here = { page, copy, r };
    if (ALWAYS.size > 0 ? !ALWAYS.has("between") : !r.chance(0.6)) return null;
    let on = 0;
    for (let k = r.below(4); k > 0 && (await count(page, "body[data-seam]")) > 0; k--, on++) {
      await goBack(page);
      if (r.chance(0.6)) await waitIdle(page);
    }
    const [what, name] = pick(r, [[reloads, "reload"], [reloads, "reload"], [toTitle, "title"], [resizes, "window"]] as const);
    const did = await what(here);
    return did === null ? null : { did: `${on === 0 ? "" : `went ${on} presses on, `}${did}`, anew: name === "reload" };
  }

  /** Does one of the planned: what he did, or the name of what is to be done with the move. */
  async before(page: Page, copy: ByKeys, plan: { readonly names: readonly string[]; readonly r: Rand }, doing: (name: string) => void): Promise<Fidgeted | "twice" | "hasty" | null> {
    const was = copy.state;
    await away(page);
    const free = await reach(page);
    for (const name of plan.names) {
      if (name === "twice" || name === "hasty") {
        const { t } = copy.next().action;
        // A card is dragged and not pressed; and what follows a move of a fight stands on the same page as it.
        if (name === "twice" ? t !== "play" && t !== "offDuty" : copy.obs().screen.view === "encounter" && ["play", "endTurn", "chooseCard", "doneChoosing"].includes(t)) return name;
        continue;
      }
      doing(name);
      const did = await BEFORE.find(([n]) => n === name)![2]({ page, copy, r: plan.r });
      await away(page);
      if (did === null) continue;
      doing(`${name}: ${did}`);
      await waitIdle(page);
      await followOn(page, copy, async () => undefined);
      if (copy.state === was) {
        await waitIdle(page);
        const now = await reach(page);
        const lost = Object.entries(free).flatMap(([k, over]) => (over !== null || now[k] === null ? [] : [`${k}: ${now[k] === undefined ? "gone" : `under ${now[k]}`}`]));
        if (lost.length > 0) throw new FidgetFault(`what could be pressed before it cannot be now:\n${lost.join("\n")}`);
      }
      return { did, anew: name === "reload" };
    }
    return null;
  }
}

/** What a press made at once came to: nothing to press yet, the thing meant, or the card of the hand that had moved under it by then. */
export type Soon = "nothing" | "meant" | { readonly card: number; /** How long the hand had lain still. */ readonly ms: number };

/** Notes on the page what card a press comes down on, and how long the hand has lain still by then. */
const watchHand = (page: Page): Promise<void> =>
  page.evaluate(() => {
    const w = window as unknown as { __hand?: { card: number | null; ms: number } };
    if (w.__hand !== undefined) return void Object.assign(w.__hand, { card: null, ms: 0 });
    const seen = (w.__hand = { card: null as number | null, ms: 0 });
    let still = 0;
    window.addEventListener("transitionend", (e) => e.propertyName === "left" && (still = performance.now()), true);
    window.addEventListener("pointerdown", (e) => {
      const card = e.target instanceof Element ? e.target.closest("[data-hand-uid]") : null;
      Object.assign(seen, { card: card === null ? null : Number(card.getAttribute("data-hand-uid")), ms: Math.round(performance.now() - still) });
    }, true);
  });

/** The page's own word for the copy's next action, pressed at once, whatever still moves. */
export async function pressSoon(page: Page, key: string, action: Action): Promise<Soon> {
  if (action.t !== "play") return (await pressAt(page, `[data-action-key="${key.replace(/["\\]/g, "\\$&")}"]:not([disabled])`)) ? "meant" : "nothing";
  const finger = fingerOf(page);
  await watchHand(page);
  const to = action.target === null ? await openGround(page).catch(() => null) : await pointOn(page, `[data-enemy-uid="${action.target}"]`);
  const from = await pointOn(page, takenAt(page, action.card));
  if (from === null || to === null) return "nothing";
  const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
  if (finger === undefined) {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(mid.x, mid.y, { steps: 3 });
    await page.mouse.move(to.x, to.y, { steps: 3 });
    await page.mouse.up();
  } else {
    await finger.down(from);
    await finger.move(mid);
    await finger.move(to);
    await finger.up();
  }
  const { card, ms } = await page.evaluate(() => (window as unknown as { __hand: { card: number | null; ms: number } }).__hand);
  return card === null || card === action.card ? "meant" : { card, ms };
}

/** Takes back the last thing done, as somebody does who sees that it was the wrong card. False with nothing to take back. */
export const takesBack = (page: Page): Promise<boolean> => pressAt(page, "[data-control=undo]:not([aria-disabled])");
