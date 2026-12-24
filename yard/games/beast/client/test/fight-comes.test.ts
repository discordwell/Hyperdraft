// What a fight of the Beast's waits for before the page gives way to it (the shell's `GameClient.needs`): the Site, a part
// of the script of its own.

import { afterEach, expect, it, vi } from "vitest";
import client from "../index.tsx";

const site = vi.hoisted(() => ({ comes: () => {}, here: null as Promise<void> | null }));
site.here = new Promise((comes) => (site.comes = comes));
vi.mock("../skin/theatre.tsx", async () => (await site.here, {}));
afterEach(() => vi.unstubAllGlobals());

it("comes with the Site it is drawn in, and no other page waits for that", async () => {
  // Where there is no 3D to be had the shell draws the fight itself.
  expect(client.needs!("fight", null)).toBeNull();
  vi.stubGlobal("location", { search: "" });
  vi.stubGlobal("WebGL2RenderingContext", class {});
  for (const page of ["intro 0", "run", "reward:card", "over:scene"]) expect(client.needs!(page, null), page).toBeNull();
  const waits = client.needs!("fight", null);
  expect(waits).toBeInstanceOf(Promise);
  site.comes();
  await waits;
  expect(client.needs!("fight", null)).toBeNull();
});
