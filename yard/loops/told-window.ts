// The page of a game that runs in a window of its own inside the shell's page (PONDEROUS), read for `told.ts` as
// `told-page.ts` reads the shell's. Its words are read by the same reader (touch-page.ts), in that window. What explains
// itself there is a sign (`data-icon`), and one box (`.ic-box`) opens for the sign the pointer is on.

import type { Said, TouchPage } from "../packages/shell/gfx/touch-page.ts";
import type { Box, PageRead, Part, Seen, Shut } from "./told-page.ts";
import { loadSave } from "./touch-state.ts";
import type { Page } from "./whole.ts";

type Frame = ReturnType<Page["mainFrame"]>;
type W = Window & { __touch: TouchPage };

/** What lays a part of the game over its page, in how many states each is opened. Its menu, its sound and its way to the wiki are the frame's. */
const OPENS = ["deck", "him", "map", "piles", "how", "voyage"] as const, TIMES = 3;
/** Read in every state: each captain has rules and a deck of his own. */
const ALWAYS: ReadonlySet<string> = new Set(["him"]);
/** How long the window is waited for: it draws its own ships, on a processor. */
const UP_MS = 90_000;

async function windowOf(page: Page): Promise<Frame> {
  for (const until = Date.now() + UP_MS; Date.now() < until; await page.waitForTimeout(300)) {
    const f = page.frames().find((x) => x !== page.mainFrame());
    if (f !== undefined && (await f.evaluate(() => [...document.querySelectorAll("[data-icon]")].some((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }))).catch(() => false))) return f;
  }
  throw new Error("the window of the game shows none of its signs");
}

const said = (f: Frame): Promise<readonly Said[]> => f.evaluate(() => (window as unknown as W).__touch.said());

/** What it says once nothing of it changes any more. */
async function still(page: Page, f: Frame): Promise<readonly Said[]> {
  let is = await said(f);
  for (let [n, same] = [0, 0]; n < 40 && same < 3; n++) {
    await page.waitForTimeout(250);
    const now = await said(f);
    same = now.map((s) => s.text).join("\n") === is.map((s) => s.text).join("\n") ? same + 1 : 0;
    is = now;
  }
  return is;
}

/** Every sign that is drawn, pointed at one after the other: the same sign with the same words is one. */
async function signs(f: Frame): Promise<{ readonly boxes: readonly Box[]; readonly shut: readonly Shut[] }> {
  const all = await f.evaluate(async () => {
    const touch = (window as unknown as W).__touch;
    const frame = (): Promise<unknown> => new Promise((r) => requestAnimationFrame(r));
    const out: { title: string; text: string | null; on: string }[] = [];
    const had = new Set<string>();
    const to = (el: Element, x: number, y: number): boolean => el.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: x, clientY: y, pointerType: "mouse" }));
    for (const el of document.querySelectorAll<HTMLElement>("[data-icon]")) {
      const r = el.getBoundingClientRect(), key = JSON.stringify({ ...el.dataset });
      if (r.width < 2 || r.height < 2 || had.has(key) || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      had.add(key);
      to(document.body, 1, 1);
      to(el, r.left + r.width / 2, r.top + r.height / 2);
      await frame();
      const box = [...document.querySelectorAll<HTMLElement>(".ic-box")].find((b) => !b.hidden);
      const lines = box === undefined ? null : touch.runs(box, true).map((l) => l.replace(/\s+/g, " ").trim()).filter((l) => l !== "");
      out.push({ title: lines?.[0] ?? el.dataset["name"] ?? el.dataset["icon"]!, text: lines?.join("\n") ?? null, on: (el.textContent ?? "").trim() });
    }
    to(document.body, 1, 1);
    return out;
  });
  const stands = (tip: string) => ({ region: "fight", figure: null, tip });
  return {
    boxes: all.flatMap((s): Box[] => (s.text === null ? [] : [{ title: s.title, text: s.text, on: s.on, opens: false, stands: stands(s.title), how: "mouse", thing: null }])),
    shut: all.flatMap((s): Shut[] => (s.text === null ? [{ title: s.title, line: "", stands: stands(s.title) }] : [])),
  };
}

/** Reads the window opened on `save`: what it shows, what its signs say, and the same of each part behind a press. */
export async function readWindow(page: Page, save: unknown, seen: Seen): Promise<PageRead> {
  await loadSave(page, save);
  const f = await windowOf(page);
  const drawn = await still(page, f), first = await signs(f);
  // The shell's page knows no more than that a run goes on. In a fight there is a turn to end.
  const kind = await f.evaluate(() => ([...document.querySelectorAll('[data-do="end"]')].some((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) ? "fight" : "run"));
  const parts: Part[] = [];
  const was = new Set(drawn.map((s) => s.text));
  for (const id of OPENS) {
    const times = seen.parts.get(`${kind}/${id}`) ?? 0;
    const at = await f.evaluate((id) => {
      const el = [...document.querySelectorAll(`[data-do="${id}"]`)].find((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
      const r = el?.getBoundingClientRect();
      return r === undefined || r.width < 2 ? null : { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }, id);
    if (at === null || (times >= TIMES && !ALWAYS.has(id))) continue;
    await page.mouse.click(at.x, at.y);
    const news = (await still(page, f)).filter((s) => !was.has(s.text));
    if (news.length > 0) seen.parts.set(`${kind}/${id}`, times + 1), parts.push({ id, name: id, said: news, ...(await signs(f)) });
    await page.keyboard.press("Escape");
    await still(page, f);
  }
  return { kind, said: drawn, ...first, openers: [], parts, foretold: [], ends: [], wiki: [] };
}
