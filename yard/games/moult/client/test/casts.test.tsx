// A cast stood before her, and she sheds another: that one was nowhere on the page, no shell and no number, though the cards
// used it, and first (a player, 2026-12-23).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape, StageScene } from "../../../../packages/shell/src/game.ts";
import client from "../index.tsx";
import { CAST, Company } from "../stage/company.ts";
import { CastPlate } from "../stage/Moult.tsx";

const scene = (cast: number, stand: number): StageScene => ({ rect: { x: 0, y: 0, w: 1280, h: 720 }, backdrop: "ground/hanger-wood", figures: [{ id: "player", art: "hero", feet: { x: 400, y: 500 }, height: 400, faces: "right", mood: { full: 1, old: 1, moults: 1, cast, stand } }] }) as unknown as StageScene;

it("both are seen, the one she shed behind her and the other before her, and she whole between them", () => {
  const company = new Company();
  company.place(scene(20, 6), 0, false);
  const { looks } = company.at(1000), [lies, stands] = looks.filter((l) => l.who === CAST).map((l) => l.x), she = looks.find((l) => l.who === "player")!;
  expect(lies).toBeLessThan(she.x);
  expect(stands).toBeGreaterThan(she.x);
  expect(looks.at(-1)).toBe(she);
});

it("each has its number", () => {
  const r = { x: 0, y: 0, w: 116, h: 34 }, her = { feet: { x: 400, y: 500 }, height: 400 };
  const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: { game: client } as unknown as Store<GameShape> }, createElement(CastPlate, { v: { cast: 20, stand: { hp: 6, of: 15 } }, at: { lies: r, stands: r }, her, under: 0 } as never)));
  expect([...page.matchAll(/data-region="cast"[^>]*aria-label="([^"]*)"/g)].map((m) => m[1])).toEqual(["Your old shell, 20 Shell in it", "Your old shell, standing: 6 of 15 Shell"]);
});
