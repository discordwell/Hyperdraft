// Who puts a card's picture together (skin/compose-away.ts, skin/compose-worker.ts): a worker beside the page, and the page
// itself where there is none to be had. Regression (2026-12-23): written out by a busy page, a picture waited for up to two
// seconds, so a lesson and a reward opened before theirs had come.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Take } from "../skin/compose.ts";

const made = vi.hoisted(() => ({ at: [] as string[] }));
vi.mock("../skin/compose.ts", async (real) => ({
  ...(await real<typeof import("../skin/compose.ts")>()),
  sheets: (canvas: () => { readonly where: string }) => ({ pen: { canvas: canvas() } }),
  compose: (on: { readonly pen: { readonly canvas: { readonly where: string } } }, { card }: Take) => {
    if (card === "torn") throw new Error("no such ground");
    made.at.push(`${card} ${on.pen.canvas.where}`);
  },
}));

let worker: { onmessage: (e: { data: unknown }) => void; onerror: () => void } | null = null;
beforeEach(() => {
  vi.resetModules();
  made.at.length = 0;
  worker = null;
  vi.stubGlobal("document", { createElement: () => ({ where: "page", toBlob: (then: (blob: Blob) => void) => then(new Blob(["page"])) }) });
  vi.stubGlobal("OffscreenCanvas", class { where = "worker"; convertToBlob = async () => new Blob(["worker"]); });
});
afterEach(() => vi.unstubAllGlobals());

/** A worker of the page's, which is the real one's script once `up` is called. */
function hired() {
  const sent: unknown[] = [];
  let script: { onmessage?: (e: { data: unknown }) => void } | null = null;
  vi.stubGlobal("Worker", class {
    onmessage = (_: { data: unknown }) => {};
    onerror = () => {};
    constructor() { worker = this; }
    postMessage(data: unknown) { script === null ? sent.push(data) : script.onmessage?.({ data }); }
    terminate() {}
  });
  return async () => {
    const it = { postMessage: (data: unknown) => worker!.onmessage({ data }) } as { onmessage?: (e: { data: unknown }) => void };
    vi.stubGlobal("self", it);
    await import("../skin/compose-worker.ts");
    script = it;
    for (const data of sent.splice(0)) it.onmessage?.({ data });
  };
}
const composed = async (card: string) => (await import("../skin/compose-away.ts")).composed({ card } as Take, async () => {}).then((blob) => blob.text());

it("has the worker do it, also what was asked for before it was up", async () => {
  const up = hired(), first = composed("first");
  await vi.waitFor(() => expect(worker).not.toBeNull());
  await up();
  expect(await Promise.all([first, composed("second")])).toEqual(["worker", "worker"]);
  expect(made.at).toEqual(["first worker", "second worker"]);
});

it("does it on the page where no worker is to be had", async () => {
  expect(await composed("one")).toBe("page");
});

it("does on the page what a worker that could not be fetched had in hand, and all that comes after", async () => {
  hired();
  const first = composed("first");
  await vi.waitFor(() => expect(worker).not.toBeNull());
  worker!.onerror();
  expect([await first, await composed("second")]).toEqual(["page", "page"]);
});

it("goes on past one that cannot be put together", async () => {
  const up = hired(), warn = vi.spyOn(console, "warn").mockImplementation(() => {}), torn = composed("torn").catch(String);
  await vi.waitFor(() => expect(worker).not.toBeNull());
  await up();
  expect(await torn).toContain("no such ground");
  expect(await composed("whole")).toBe("worker");
  expect(warn).toHaveBeenCalledOnce();
});
