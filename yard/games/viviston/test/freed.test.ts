// Two of three winners did not know that they had won: the ships were gone from one picture to the next, and a page about earlier days opened (readers, 2026-12-27). Whoever wins the battle over the city sees it on its page, and is told so.
import { beforeEach, expect, test, vi } from "vitest";
import { FREED } from "../client/fight/ends.ts";
import { comes, lasts } from "../client/fight/play.ts";
import type { Ev } from "../client/fight/seam.ts";
import type { State } from "../fight/types.ts";
import { board, events } from "./board.ts";
import { browser, draw, page, seen } from "./page.ts";

vi.mock("../client/art.ts", () => ({ painted: () => null }));
vi.mock("../client/her-layer.tsx", () => ({ under: () => ({ hold: { append: () => undefined } }) }));
vi.mock("../look/art.ts", async (original) => (await import("./page.ts")).pictures(await original<object>()));
browser();
beforeEach(() => { vi.stubGlobal("getComputedStyle", () => ({ opacity: "1", getPropertyValue: () => "" })); vi.stubGlobal("removeEventListener", () => undefined); });

/** Won as the turn ends by the fortieth light, and by the last of his hull. */
const battle = (lights: number, hull?: number): State => { const s = board({ hand: ["palm"], foes: ["talok", "ram", "lighter"], battle: true, lights, turn: 2 }); return { ...s, blood: 900, max: 900, foes: s.foes.map((f) => (f.kind === "talok" && hull !== undefined ? { ...f, hull } : f)) }; };
const WAYS = { lit: () => battle(39), broken: () => battle(26, 1) } as const;

test.each(["lit", "broken"] as const)("won with %s, the page is there for it, for as long as it takes, and nothing that is told after it holds it up", (why) => {
  const told = events(WAYS[why](), "end") as readonly Ev[], at = told.findIndex((e) => e.t === "flees"); expect(told[at]).toMatchObject({ t: "flees", why });
  expect(comes(told, told.length) - comes(told, at)).toBeGreaterThanOrEqual(FREED[why]); for (let i = at + 1; i < told.length; i++) expect(comes(told, i) - comes(told, at)).toBeLessThanOrEqual(FREED[why] + 1);
  // Whoever has turns played at once has the end of it as long as one needs to read.
  expect(lasts(told, true)).toBeGreaterThanOrEqual(FREED.still);
});

test.each(["lit", "broken"] as const)("won with %s, the ships are taken over by it, every hand lets go, and taking the act back brings the fight back", async (why) => {
  const s = WAYS[why](), { stage, plays, shows } = await page(s), it = stage as unknown as { readonly victory: object | null; readonly view: { readonly foes: readonly { readonly kind: string }[]; readonly arms: readonly { readonly on: string | null }[] } }; let ms = 0;
  const { state, played } = plays(s, "end"); shows(s, { next: seen(state), played, clock: () => ms, legal: new Set() }); expect(it.victory).toBeNull();
  for (let i = 0; i < 400 && it.victory === null; i++) { ms += 40; draw(); } expect(it.victory).not.toBeNull(); expect(document.body.dataset["freed"]).toBe(why); expect([it.view.foes.filter((f) => f.kind === "talok").length, it.view.arms.filter((a) => a.on !== null)]).toEqual([0, []]); draw(100);
  shows(s); draw(3); expect([it.victory, document.body.dataset["freed"], it.view.foes.length]).toEqual([null, undefined, s.foes.length]); stage.dispose();
});
