// What a fight is drawn with comes in its order (the site on a slow line, 2026-12-27: the first fight stood 4.5 s in a black room without the Beast).

import { afterEach, expect, it, vi } from "vitest";
import { look } from "../art.tsx";
import { engine, fightsNext } from "../engine.tsx";
import { nextPictures } from "../next.ts";
import type { BeastObs } from "../shape.tsx";
import { HIM, himself, personPhoto, photo, photosOf, roomPhoto } from "../skin/photo-files.ts";

const names = (glob: Readonly<Record<string, unknown>>): readonly string[] => Object.keys(glob).map((file) => file.replace(/^.*\/|\.webp$/g, ""));
const ROOMS = names(import.meta.glob("../skin/rooms/film/*.webp", { query: "?url" })), PEOPLE = names(import.meta.glob("../skin/figures/film/*.webp", { query: "?url" }));

it("has a small copy of the Beast, of every room and of everybody photographed in the page's code, so that nothing on the stage is ever black or missing", () => {
  expect(ROOMS.length * PEOPLE.length).toBeGreaterThan(0);
  const photos = [himself(HIM!), ...ROOMS.map(roomPhoto), ...PEOPLE.map(personPhoto)];
  for (const p of photos) expect(p?.small, `${p?.url} has no small copy: yard/games/beast/art/film-small.py makes it`).toMatch(/^data:image\/webp;base64,/);
  expect(Math.max(...photos.map((p) => p!.small!.length))).toBeLessThan(1500);
});

it("fetches him first, then the room and who stands in it, then what they turn into, then the rooms he can go to next, and no place this run may not meet", () => {
  const o = engine.observe(engine.newRun({ seed: 3, difficulty: "regular", variant: null }, engine.profiles.fresh)) as BeastObs, { now, ahead } = fightsNext(o);
  expect(now).not.toBeNull();
  const list = nextPictures(o, false), here = photosOf(look.backdrop(now!.fight), now!.stand.map(look.figureArt));
  expect(list.slice(0, 1 + here.first.length)).toEqual([HIM, ...here.first]);
  const at = (url: string): number => (expect(list).toContain(url), list.indexOf(url)), next = ahead.flatMap((f) => photosOf(look.backdrop(f.fight), []).first);
  if (here.then.length > 0) for (const url of next.filter((u) => !here.first.includes(u))) expect(at(url)).toBeGreaterThan(Math.max(...here.then.map(at)));
  const met = new Set([...here.first, ...next]), places = ROOMS.map((room) => roomPhoto(room)!.url);
  expect(places.filter((url) => list.includes(url) && !met.has(url))).toEqual([]);
});

afterEach(() => vi.unstubAllGlobals());
it("lets him have the line to himself, and asks again for a picture that did not come", async () => {
  const asked: string[] = [], waits: { url: string; done: () => void; fails: () => void }[] = [];
  vi.stubGlobal("Image", class {
    onload = (): void => {};
    onerror = (): void => {};
    set src(url: string) {
      asked.push(url);
      waits.push({ url, done: () => this.onload(), fails: () => this.onerror() });
    }
  });
  vi.useFakeTimers();
  const room = photo("room.webp");
  await vi.advanceTimersByTimeAsync(0);
  expect(asked).toEqual([HIM]);
  waits[0]!.done();
  await vi.advanceTimersByTimeAsync(0);
  expect(asked).toEqual([HIM, "room.webp"]);
  waits[1]!.fails();
  await vi.advanceTimersByTimeAsync(1000);
  expect(asked).toEqual([HIM, "room.webp", "room.webp"]);
  waits[2]!.done();
  await room;
  vi.useRealTimers();
});
