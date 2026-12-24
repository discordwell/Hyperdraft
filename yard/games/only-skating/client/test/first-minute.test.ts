// What a first minute asks the line for, in which order (first.ts). Regression (a first visit on a line of 130 KB a
// second, 2026-12-24): the fight opened on a kerb with holes in it, and a foe only the tutorial has came before her first
// hand. That the story's pictures come before all of this is the shell's (packages/shell/src/main.tsx).

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { KERB_PIECES } from "../kerb.tsx";

let asked: string[] = [], heard = (_: string): void => {};
const ask = (what: string): void => void (asked.push(what), heard(what));
beforeEach(() => {
  vi.resetModules();
  asked = [];
  heard = () => {};
  vi.stubGlobal("Image", class { onload = () => {}; decode = () => Promise.resolve(); complete = false; set src(url: string) { ask(url); setTimeout(() => this.onload(), 0); } });
  vi.doMock("../../../../packages/shell/src/cinema/available.ts", async (real) => ({ ...(await real<object>()), ownStage: () => true, unavailable: () => false }));
  vi.doMock("../../../../packages/shell/src/art/line.ts", () => ({ slowLine: () => true }));
  vi.doMock("../skin/city.ts", () => {
    ask("the city");
    const file = (kind: string) => async (id: string) => (ask(`${kind}${id}`), {});
    return { drawn: () => true, fetchSet: file("set "), fetchBody: file("all of "), fetchFirstCopy: file(""), Theatre: () => null };
  });
});
afterEach(() => void vi.unstubAllGlobals());

/** What the store tells of the page of somebody new (newcomer.ts `storyFrom`). */
const somebodyNew = (shell: object) => ({ story: false, inTutorial: () => null, getSnapshot: () => ({ shell }) }) as unknown as Parameters<typeof import("../newcomer.ts").storyFrom>[0];

/** Somebody new presses REGULAR as `press` is asked for ("": before the script is here, so no title gave its store): everything the page asked for, in its order. */
async function firstVisit(press: string): Promise<readonly string[]> {
  const { storyFrom } = await import("../newcomer.ts");
  await import("../first.ts");
  const { Theatre } = await import("../skin/site.tsx");
  const inRun = { screen: "game", intro: true, introAt: 0 }, shell = press === "" ? inRun : { screen: "title", intro: false, introAt: 0 };
  storyFrom(somebodyNew(shell), press === "" ? undefined : true);
  if (press !== "") heard = (what) => void (what.includes(press) && Object.assign(shell, inRun));
  void Theatre.part.want();
  await vi.waitFor(() => expect(asked).toContain("the city"));
  for (let n = -1; n !== asked.length; ) (n = asked.length), await new Promise((r) => setTimeout(r, 60));
  return asked;
}
const at = (list: readonly string[], name: string): number => { const i = list.findIndex((a) => a.includes(name.replace("/", "."))); return i < 0 ? Infinity : i; };

it.each([["on the page before the script", ""], ["on the title, as the tutorial's things come", "scuff"]])("a run begun %s: the whole kerb before a foe, those before her cards, and then the line is free for what comes after the fight", async (_, press) => {
  const list = await firstVisit(press);
  for (const piece of KERB_PIECES) expect(at(list, piece), piece).toBeLessThan(at(list, "trooper"));
  expect(at(list, "trooper")).toBeLessThan(at(list, "card."));
  // The tutorial's foe and the title's whole copy of her were 1270 KB before the reward's own pictures.
  for (const later of ["attendant", "all of "]) expect(at(list, later), later).toBe(Infinity);
});

it("a won fight stays until the cards its page offers are here", async () => {
  vi.doMock("../laid.tsx", () => ({ pageNeeds: () => null }));
  const { needs } = await import("../first.ts"), { picturesOf } = await import("../next.ts");
  const options = ["hang_on", "mixtape"].map((card) => ({ card }));
  await needs("reward", { run: { act: 1 }, screen: { view: "reward", choice: { choice: "card", options } } } as unknown as Parameters<typeof needs>[1]);
  expect(asked).toEqual(picturesOf(options));
  vi.doUnmock("../laid.tsx");
});

it("under the story the fight is not drawn, whose page asks for its cards, before the bodies in it are here", async () => {
  const seen: [string, boolean][] = [];
  const { Theatre } = await import("../skin/site.tsx");
  heard = (what) => void seen.push([what, Theatre.part.now().it !== null]);
  const { storyFrom } = await import("../newcomer.ts");
  await import("../first.ts");
  const shell = { screen: "game", intro: true, introAt: 2 };
  storyFrom(somebodyNew(shell));
  void Theatre.part.want();
  await vi.waitFor(() => expect(Theatre.part.now().it).not.toBeNull());
  expect(seen.slice(0, at(asked, "trooper") + 1).filter(([, stands]) => stands)).toEqual([]);
  expect(at(asked, "trooper")).toBeLessThan(at(asked, "card."));
});

it("somebody new who stays on the title: the tutorial, which is lit there, before a run's fight", async () => {
  const { storyFrom } = await import("../newcomer.ts");
  await import("../first.ts");
  const { Theatre } = await import("../skin/site.tsx");
  storyFrom(somebodyNew({ screen: "title", intro: false, introAt: 0 }), true);
  void Theatre.part.want();
  await vi.waitFor(() => expect(at(asked, "trooper")).toBeLessThan(Infinity));
  expect(at(asked, "attendant")).toBeLessThan(at(asked, "card."));
});
