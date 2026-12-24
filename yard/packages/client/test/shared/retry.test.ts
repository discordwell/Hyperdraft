// What a page asks for while the site answers with errors (assets/retry.ts). Regression (a stranger on the web, 2026-12-23:
// "the site also answered many pictures with errors"): the server says no for some seconds while a new version is put up,
// and a page that asked in that moment never asked again. Here the server fails twice.

import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { again, bytes, cameLate, picture, watchPictures } from "../../src/shared/assets/retry.ts";

const asked: string[] = [];
const server = createServer((q, r) => {
  asked.push(q.url!);
  const good = asked.filter((u) => u === q.url).length > 2 && !q.url!.startsWith("/never");
  r.writeHead(good ? 200 : 503).end(good ? "it" : "");
});
const at = (path: string): string => `http://127.0.0.1:${(server.address() as AddressInfo).port}${path}`;
const times = (path: string): number => asked.filter((u) => u === path).length;
const until = async (is: () => boolean): Promise<void> => {
  while (!is()) await new Promise((r) => setImmediate(r));
};
/** Time passes, and what was asked for in it is answered. */
const pass = async (ms: number, path: string, then: number): Promise<void> => {
  // The last answer is read before its wait begins.
  for (let i = 0; i < 50; i++) await new Promise((r) => setImmediate(r));
  await vi.advanceTimersByTimeAsync(ms - 1);
  expect(times(path)).toBe(then - 1);
  await vi.advanceTimersByTimeAsync(1);
  await until(() => times(path) === then);
};

/** An image as a browser has it: it asks for its address each time it is given one. */
class Img {
  onload = (): void => {};
  onerror = (): void => {};
  here = false;
  readonly dataset: { lost?: string } = {};
  private url = "";
  get src(): string {
    return this.url;
  }
  set src(url: string) {
    this.url = url;
    void fetch(url).then((r) => ((this.here = r.ok) ? this.onload() : this.onerror()));
  }
}

beforeAll(() => new Promise<void>((r) => server.listen(0, "127.0.0.1", r)));
afterAll(() => void server.close());
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  vi.stubGlobal("Image", Img);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("asks for a body or a sound again after 1 and 3 seconds, and has it", async () => {
  const got = bytes(at("/body.bin"));
  await until(() => times("/body.bin") === 1);
  await pass(1000, "/body.bin", 2);
  await pass(3000, "/body.bin", 3);
  expect(new TextDecoder().decode(await got)).toBe("it");
});

it("asks for a picture again, whoever shows it", async () => {
  const fetched = picture(at("/ahead.webp"));
  const laid = cameLate(at("/laid.webp"));
  const heard = new Map<string, (e: { readonly target: unknown }) => void>();
  watchPictures({ addEventListener: (what, fn) => void heard.set(what, fn) }, (x): x is Img => x instanceof Img);
  const shown = new Img();
  shown.onerror = () => heard.get("error")!({ target: shown });
  shown.onload = () => heard.get("load")!({ target: shown });
  shown.src = at("/shown.webp");
  for (const f of ["/ahead.webp", "/laid.webp", "/shown.webp"]) await until(() => times(f) === 1);
  await pass(1000, "/shown.webp", 2);
  expect(shown.dataset.lost).toBe("true");
  await until(() => times("/ahead.webp") === 2 && times("/laid.webp") === 2);
  await pass(3000, "/shown.webp", 3);
  await until(() => shown.here);
  expect(shown.dataset.lost).toBeUndefined();
  expect((await fetched).src).toBe(at("/ahead.webp"));
  expect(await laid).toBe(true);
});

it("asks for a script again, and gives up after the fourth no", async () => {
  let n = 0;
  const part = again(() => (++n < 3 ? Promise.reject(new Error("no")) : Promise.resolve("here")));
  await vi.advanceTimersByTimeAsync(4000);
  expect(await part).toBe("here");
  const lost = bytes(at("/never")).catch(() => "lost");
  await until(() => times("/never") === 1);
  await pass(1000, "/never", 2);
  await pass(3000, "/never", 3);
  await pass(9000, "/never", 4);
  expect(await lost).toBe("lost");
});
