// What a fight is drawn with comes in its order (the site on a slow line, 2026-12-27: the first fight stood 4.5 s in a black room without the Beast).

import { Box3, type BufferGeometry, Mesh, MeshBasicMaterial, Vector3 } from "three";
import { afterEach, expect, it, vi } from "vitest";
import { game } from "../../content/index.ts";
import { oneHandOf } from "../../mechanics/cage/one-hand.ts";
import { storyOf } from "../../../../packages/shell/src/app/early-draw.tsx";
import type { Act } from "../../../../packages/shell/src/stage/director.ts";
import { BOSSES_LATER } from "../acts.ts";
import { look, paintingOf } from "../art.tsx";
import { engine, fightsNext } from "../engine.tsx";
import client from "../index.tsx";
import { INTRO } from "../intro.tsx";
import { nextPictures } from "../next.ts";
import type { BeastObs } from "../shape.tsx";
import { BAYS } from "../skin/back_in.ts";
import { photograph, photographsHere } from "../skin/body/film-files.ts";
import { fighting, fights, jumping, winding } from "../skin/body/film-figure.ts";
import { makeCast } from "../skin/cast.ts";
import { type Stance, stanced } from "../skin/foe-acts.ts";
import type { Mood } from "../skin/kit.ts";
import { ROOM_ACTS } from "../skin/room-acts.ts";
import { HIM, himself, personPhoto, photo, photosOf, roomPhoto, shotsOf } from "../skin/photo-files.ts";
import { WHOLE } from "../script-stage.tsx";
import { DAY_ONE } from "../whole.ts";
import { boxAt, plain } from "./page.tsx";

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
  const list = nextPictures(o, false), here = photosOf(look.backdrop(now!.fight), now!.fight, now!.stand.map(look.figureArt));
  expect(list.slice(0, 1 + here.first.length)).toEqual([HIM, ...here.first]);
  const at = (url: string): number => (expect(list).toContain(url), list.indexOf(url)), next = ahead.flatMap((f) => photosOf(look.backdrop(f.fight), f.fight, []).first);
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

// Regression (seen on the page, 2026-12-29): the gorilla on DUCK, a card of every deck, was the blur that stands in for him, for as long as the page was open.
it("has a picture that is taken once and kept wait until every photograph of whoever is on it has come, large", async () => {
  const coming: { readonly url: string; readonly done: () => void }[] = [];
  vi.stubGlobal("Image", class {
    onload = (): void => {};
    onerror = (): void => {};
    decode = (): Promise<void> => Promise.reject(new Error("the small copy is not wanted here"));
    set src(url: string) {
      if (!url.startsWith("data:")) coming.push({ url, done: () => this.onload() });
    }
  });
  vi.useFakeTimers();
  const { stands, strikes, frightened, more = [] } = shotsOf("", "gorilla", 0)!, his = new Set([stands, strikes, frightened, ...more].map(({ file }) => personPhoto(file)!.url));
  let taken = false;
  void photographsHere("gorilla").then(() => (taken = true));
  const last = [...his].at(-1)!;
  for (let n = 0; n < 40; n++) {
    await vi.advanceTimersByTimeAsync(500);
    for (const { url, done } of coming) if (url !== last) done();
  }
  expect([[...his].every((url) => coming.some((x) => x.url === url)), taken]).toEqual([true, false]);
  coming.find((x) => x.url === last)!.done();
  await vi.advanceTimersByTimeAsync(0);
  expect(taken).toBe(true);
  vi.useRealTimers();
});

// 2026-12-27: the houses on hen's legs had no size once they were photographs, and their small pictures (a lost run's card, his block, the wiki) were empty.
it("gives everybody who is photographed a size, by which his small picture is taken", () => {
  const arts = [...new Set(Object.keys(game.content.enemies).map(look.figureArt))].filter((art) => shotsOf("", art.replace(/^.*beast_/, ""), 0) !== null);
  expect(arts.length).toBeGreaterThan(0);
  for (const art of arts) {
    const { y } = new Box3().setFromObject(makeCast(art).root).getSize(new Vector3());
    expect(y, art).toBeGreaterThan(0.5);
    expect(y, art).toBeLessThan(1.6);
  }
});

// 2026-12-28, filmed: whoever strikes from where it stands goes a seventh of the way, and SCP-3092 shot without ever being seen to.
it("shows somebody in his blow however little he leans into it, and as he stands on his way home", () => {
  const calm = { eyes: 1, down: 0, flees: 0, pale: 0, goes: 0 } as Mood;
  expect([fights(calm, 0), fights(calm, 0.14), fights({ ...calm, goes: 1 }, 0.14), fights({ ...calm, down: 1 }, 0.14)]).toEqual([0, 1, 0, 2]);
});

// 2026-12-28, filmed: on his way home he was seen to strike again for a moment, between two strides.
it("shows somebody who goes over to him in one blow, and standing from the moment he turns home", () => {
  // How far he leans into it and how fast he goes, every 33 ms, as the stage had the D-Class.
  const way = [[0, 0], [0.96, -10], [1, -9.1], [1, -3.7], [1, -11.2], [1, -17.2], [1, 0], [1, 0.03], [1, -1], [1, 1.1], [1, 1], [1, 0.9], [1, 0.4], [1, 0.08], [1, 0.24], [1, 2.7], [1, 4.1], [1, 4.2], [1, 3], [1, 0.6], [1, 0.1], [1, 2.3], [1, 3.9], [1, 4.2], [0.83, 3.3], [0.73, 0.2], [0.69, 1.8], [0.52, 3.7], [0.26, 4.3], [0.13, 3.7], [0.01, 1.8], [0, 0]] as const;
  const sees = fighting(false), seen = way.map(([leans, goes], k) => sees({ eyes: 1, down: 0, flees: 0, pale: 0, goes } as Mood, leans, 1 + k / 30));
  expect(seen.filter((x, k) => x !== seen[k - 1])).toEqual([0, 1, 0]);
  // And at once in the next one.
  expect(sees({ eyes: 1, down: 0, flees: 0, pale: 0, goes: -10 } as Mood, 1, 3)).toBe(1);
});

// 2026-12-28: a photograph went for him with no weight in it. And as that was tried, whoever shoots from his place was held through all of his blow, and never seen to fire.
it("holds whoever goes over to him for a moment where he stands, drawn back, and has him there as soon as the stage; and holds nobody who strikes from his place", () => {
  const seenOf = (way: readonly number[]) => {
    const winds = winding();
    winds.goes([way[0]!, 0], 1 / 60, 0);
    return way.map((x) => ({ x: x + winds.goes([x, 0], 1 / 60, 1)[0], holds: winds.holds(), much: winds.much() }));
  };
  // Where the stage had the D-Class every 60th of a second, in his heights, from his first step to the blow a quarter of a second later; and one who shoots.
  const over = seenOf([1.39, 1.36, 1.2, 0.9, 0.6, 0.3, 0, -0.3, -0.6, -0.61, -0.8, -1.2, -1.57, -2, -2.4, -3.4, -3.4]), held = over.filter((x) => x.holds);
  expect([held.length, Math.min(...held.map((x) => x.x)), Math.max(...held.map((x) => x.much)), over.at(-1)!.x]).toEqual([8, 1.39, 1, expect.closeTo(-3.4)]);
  const shot = seenOf([1.39, 1.38, 1.36, 1.35, 1.35, 1.36, 1.38, 1.39]);
  expect([shot.filter((x) => x.holds).length < 4, shot.at(-1)!.x, shot.at(-1)!.much]).toEqual([true, 1.39, 0]);
});

// 2026-12-28, filmed: SCP-303 slid over the floor to him with its steel doorway, and SCP-738's man with his desk; and what the stage throws a striker back made it flicker between two places.
it("has one that nobody sees go stand at home, then beside whom it strikes as the blow lands, then at home, and nowhere between", () => {
  // Where the stage had it, every 33 ms and halfway between, in its heights: over to him, drawn back there, its lunge, a moment, and home; at a desk and on a phone.
  const seenOf = (way: readonly number[]): readonly number[] => {
    const jumps = jumping(), all = way.flatMap((x, k) => [x, x + ((way[k + 1] ?? x) - x) / 2]).map((x) => Number((x + jumps.goes([x, 0], 0.0165, x === way[0] ? 0 : 1)[0]).toFixed(1)));
    expect(all.filter((x) => x < -0.9).length, "long enough there to be seen").toBeGreaterThan(9);
    return all.filter((x, k) => k === 0 || Math.abs(x - all[k - 1]!) > 0.15);
  };
  expect(seenOf([0.91, 0.91, 0.75, 0.42, 0.12, 0, -0.35, -0.65, -0.64, -0.62, -0.68, -1.046, -1.04, -1.037, -1.06, -1.02, -0.96, -0.93, -0.91, -0.91, -0.84, -0.72, -0.58, -0.48, -0.38, -0.11, 0.09, 0.36, 0.69, 0.9, 0.91, 0.91])).toEqual([0.9, -1, 0.9]);
  expect(seenOf([1.31, 1.31, 1.04, 0.45, -0.02, -0.17, -0.68, -1.25, -1.46, -1.36, -1.34, -2.01, -1.99, -1.985, -2.01, -2.005, -1.91, -1.14, -1.12, -1.11, -1.11, -1.08, -0.97, -0.83, -0.73, -0.5, 0.1, 0.7, 1.2, 1.31, 1.31])).toEqual([1.3, -2, 1.3]);
});

// 2026-12-28, seen before it went out: as photographs both SCP-966 stood there whole, and which of them the next card misses was to be seen nowhere.
it("shows in a photograph too what a rule has a thing be: gone for the next card, a puddle, its air out, fuller by what it ate, a lever down by every hit that got through", () => {
  const seen = (art: string, ...so: Stance[]): { readonly alpha: number; readonly sheet: number; readonly high: number; readonly drops: number } => {
    const { root, animate } = makeCast(stanced(`enemy/beast_${art}`, ...so)), sheets: Mesh<BufferGeometry, MeshBasicMaterial>[] = [];
    for (const time of [0, 0.02, 1, 1.02, 2, 2.02]) animate(time, 0, 0);
    root.updateMatrixWorld(true);
    root.traverse((o) => { if (o instanceof Mesh && o.material instanceof MeshBasicMaterial && o.geometry.type === "PlaneGeometry") sheets.push(o as (typeof sheets)[number]); });
    const sheet = sheets.findIndex((s) => s.visible);
    return { alpha: sheets[sheet]!.material.opacity, sheet, high: sheets[sheet]!.getWorldScale(new Vector3()).y, drops: (sheets[sheet]!.userData as { uniforms: { drops: { value: number } } }).uniforms.drops.value };
  };
  // Off a page no picture comes, and until one is here the first stands in for it.
  for (const kind of ["squonk", "balloons"]) photograph(shotsOf("", kind, 0)!.frightened.file, false).here = true;
  expect([seen("shoes").alpha > 0.9, seen("shoes", "unseen").alpha < 0.3]).toEqual([true, true]);
  expect([seen("squonk").sheet, seen("squonk", "puddle").sheet, seen("balloons").sheet, seen("balloons", "popped").sheet]).toEqual([0, 2, 0, 2]);
  expect([seen("director").drops, seen("director", "tooth_1", "tooth_2", "tooth_3").drops / seen("director", "tooth_1").drops]).toEqual([0, expect.closeTo(3)]);
  expect(seen("lizard", "fed_1", "fed_2").high).toBeGreaterThan(seen("lizard").high * 1.1);
});

// 2026-12-28: for a day after she became a photograph Ruth stood at the machine from the first moment of SCP-3125's second fight. She did not come out of the hatch, and nobody sat down.
it("has Ruth, photographed, come out of the hatch small, stop beside the machine, and sit down at it", () => {
  const { stands, more } = shotsOf("", "ruth", 0)!;
  for (const { file } of [stands, ...(more ?? [])]) photograph(file, false).here = true;
  const { root, animate } = makeCast("enemy/beast_a3_ruth"), seen = (name: string, at: number) => {
    // Every 40 ms of it, as the stage has it, and then what is there.
    for (let k = 0; k <= 25; k++) animate(clock += 0.04, 0, 0, { name, at, to: null } as unknown as Act);
    root.updateMatrixWorld(true);
    const sheets: Mesh[] = [];
    root.traverse((o) => { if (o instanceof Mesh && o.material instanceof MeshBasicMaterial && o.geometry.type === "PlaneGeometry") sheets.push(o); });
    const sheet = sheets.findIndex((s) => s.visible), { x, y } = sheets[sheet]!.getWorldPosition(new Vector3());
    return { sheet, x, y, size: sheets[sheet]!.getWorldScale(new Vector3()).y };
  };
  let clock = 1;
  animate(0, 0, 0);
  const { comesIn, sitsDown } = ROOM_ACTS, hatch = seen("comesIn", 1000 / comesIn.ms), stops = seen("comesIn", 1), sits = seen("sitsDown", 1);
  expect(hatch.size).toBeLessThan(stops.size * 0.8);
  expect(hatch.y).toBeGreaterThan(stops.y + 0.1);
  expect(sits.x).toBeGreaterThan(stops.x + 0.5);
  expect([hatch.sheet, stops.sheet, sits.sheet].map((k) => [stands, stands, stands, ...(more ?? [])][k]!.file)).toEqual(["ruth-1", "ruth-3", "ruth-sits"]);
});

// 2026-12-28: in rooms one hand long the photographed gorilla sat up with its arms before its face under its "z z z", and the balloon beast balanced its ball.
it("has a photograph of its own for whatever is asleep in a room one hand long", () => {
  const awake = Object.values(game.content.cases).flatMap((c) => (oneHandOf(game, c.id) === null ? [] : c.enemies.slice(oneHandOf(game, c.id)!.inside ?? 0).map(({ enemy }) => ({ room: c.id, kind: look.figureArt(enemy).replace(/^.*beast_/, "") }))))
    .filter(({ kind }) => shotsOf("", kind, 0) !== null && !LIES_DOWN.includes(kind) && shotsOf("", kind, 0)!.more?.some(({ file }) => file.endsWith("_sleeps")) !== true);
  expect(awake).toEqual([]);
});
/** Whose third photograph has it curled up on the floor with its eyes shut. */
const LIES_DOWN = ["lizard", "tapper"];

// 2026-12-28: the front Site Security's line to the cage's door went to where his drawn pole had its hook, and hung in the air before four of his photographs.
it("knows in each photograph of Site Security where the line to the cage's door is in his hand", () => {
  const fights = Object.keys(game.content.cases), at = fights.map((f) => shotsOf(f, "guard", 0)!.stands);
  expect(new Set(at.map((s) => s.file)).size).toBeGreaterThan(5);
  expect(at.filter((s) => s.holds === undefined).map((s) => s.file)).toEqual([]);
});

// 2026-12-28: for the same day the last scene's close-up of ENTER had the whole of her photograph standing over the keys. "Ruth's finger on enter" is the owner's line.
it("shows Ruth's hand over ENTER, and no photograph of all of her", () => {
  const { root, animate } = makeCast("enemy/beast_a3_enter"), hers: string[] = [];
  animate(0, 0, 0);
  animate(0.1, 0, 0);
  root.updateMatrixWorld(true);
  root.traverse((o) => { if (o instanceof Mesh && (o.userData as { uniforms?: { drops?: unknown } }).uniforms?.drops !== undefined) hers.push(o.name); });
  expect(hers, "a photograph of her stands in the close-up").toEqual([]);
});

// 2026-12-27: his cell and the doors round it were asked for only as the page stood, and for five seconds a won run ended on a black wall.
it("has SCP-3125 whole, which is seen for one second, and all that the last picture of a won run is drawn of on their way before they are seen", () => {
  const o = engine.observe(engine.newRun({ seed: 3, difficulty: "regular", variant: null }, engine.profiles.fresh)) as BeastObs;
  const list = nextPictures({ ...o, run: { ...o.run, act: 3, onward: BOSSES_LATER.cases.last[0] } } as BeastObs, false);
  for (const url of [paintingOf(WHOLE), paintingOf(DAY_ONE), ...BAYS]) expect(list).toContain(url);
});

it("says the opening's words and shows its painting before the script is here", () => {
  const story = storyOf(client as unknown as Parameters<typeof storyOf>[0], { still: false, text: "normal" }, { seed: 3, difficulty: "regular" });
  if (story === null || typeof story === "string") throw new Error(String(story));
  const box = boxAt("desk"), pages = INTRO.screens!.map((_, n) => story.page(n, box, { w: 1440, h: 900 }, (url) => url));
  for (const [n, { lines }] of INTRO.screens!.entries()) {
    const page = pages[n]!, words = /<div data-scene-lines="" style="([^"]*)"/.exec(page)![1]!, painting = /<div style="([^"]*)"><img[^>]*data-art=/.exec(page)![1]!;
    expect(words).not.toContain("opacity:0");
    expect(painting).toContain("opacity:1");
    for (const line of lines) expect(plain(page.replace(/<[^>]*>/g, ""))).toContain(plain(typeof line === "string" ? line : line.text));
  }
});
