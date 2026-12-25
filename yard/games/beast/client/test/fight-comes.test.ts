// As asked, 2026-12-25 (ADDENDUM-566): on a slow line a fight comes with the room it is drawn in, a part of the script of its
// own. Until then the page before it stands (the shell's `GameClient.needs`), and no other page waits for that room.

import { afterEach, expect, it, vi } from "vitest";
import client from "../index.tsx";

const room = vi.hoisted(() => ({ comes: () => {}, here: null as Promise<void> | null }));
room.here = new Promise((comes) => (room.comes = comes));
vi.mock("../skin/theatre.tsx", async () => (await room.here, {}));
afterEach(() => vi.unstubAllGlobals());
const needs = (page: string) => client.needs!(page, null, { model: null as never, box: null });

it("comes with the room it is drawn in, and no other page waits for that", async () => {
  // Where there is no 3D to be had the shell draws the fight itself.
  expect(needs("fight")).toBeNull();
  vi.stubGlobal("location", { search: "" });
  vi.stubGlobal("WebGL2RenderingContext", class {});
  for (const page of ["intro 0", "run", "reward:card", "over:scene"]) expect(needs(page), page).toBeNull();
  const waits = needs("fight");
  expect(waits).toBeInstanceOf(Promise);
  room.comes();
  await waits;
  expect(needs("fight")).toBeNull();
});
