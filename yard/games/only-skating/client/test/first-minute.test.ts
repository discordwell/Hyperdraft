// What a first minute asks the line for, in which order (first.ts). Regression (a first visit on a line of 130 KB a
// second, 2026-12-24): the story's first picture shared the line with 340 KB of the city's script and stood blurred for
// four seconds, the fight opened on a kerb with holes in it, and a foe only the tutorial has came before her first hand.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { KERB_PIECES } from "../kerb.tsx";
import { INTRO } from "../intro.ts";

const line = { slow: true };
let asked: string[] = [], heard = (_: string): void => {};
const ask = (what: string): void => void (asked.push(what), heard(what));
beforeEach(() => {
  vi.resetModules();
  asked = [];
  heard = () => {};
  vi.stubGlobal("Image", class { onload = () => {}; decode = () => Promise.resolve(); complete = false; set src(url: string) { ask(url); setTimeout(() => this.onload(), 0); } });
  vi.doMock("../../../../packages/shell/src/cinema/available.ts", async (real) => ({ ...(await real<object>()), ownStage: () => true, unavailable: () => false }));
  vi.doMock("../../../../packages/shell/src/art/line.ts", () => ({ slowLine: () => line.slow }));
  vi.doMock("../skin/city.ts", () => {
    ask("the city");
    const body = async (id: string) => (ask(id), {});
    return { drawn: () => true, fetchSet: async (id: string) => (ask(`set ${id}`), {}), fetchBody: body, fetchFirstCopy: body, Theatre: () => null };
  });
});
afterEach(() => void vi.unstubAllGlobals());

/** The page of somebody new, who presses REGULAR as `press` is asked for ("": before the script is here; "at once": as the title stands): everything it asked for, in its order. */
async function firstVisit(press: string): Promise<readonly string[]> {
  const { storyFrom } = await import("../next.ts");
  await import("../first.ts");
  const { Theatre } = await import("../skin/site.tsx");
  const shell = { screen: "title", intro: false, introAt: 0 };
  let asks = press === "at once";
  const store = { story: false, inTutorial: () => null, atWork: () => asks, getSnapshot: () => ({ shell }) } as unknown as Parameters<typeof storyFrom>[0];
  if (press !== "") storyFrom(store, true);
  const pressed = () => void (Object.assign(shell, { screen: "game", intro: true }), (asks = false), press === "" && storyFrom(store));
  if (press !== "") heard = (what) => { if (what.includes(press)) pressed(); };
  void Theatre.part.want();
  if (press === "" || asks) setTimeout(pressed, 120);
  await vi.waitFor(() => expect(asked).toContain("the city"));
  for (let n = -1; n !== asked.length; ) (n = asked.length), await new Promise((r) => setTimeout(r, 60));
  return asked;
}
const at = (list: readonly string[], name: string): number => { const i = list.findIndex((a) => a.includes(name.replace("/", "."))); return i < 0 ? Infinity : i; };
const pictures = INTRO.screens!.map((s) => s.picture!);

it.each(["", "at once"])("the picture of the story she looks at and the next one, then the city beside the last of them, then all else (pressed: '%s')", async (press) => {
  const list = await firstVisit(press);
  expect([at(list, pictures[0]!), at(list, pictures[1]!)]).toEqual([0, 1]);
  expect([at(list, pictures[2]!), at(list, "the city")].toSorted()).toEqual([2, 3]);
});

it.each([["on the page before the script", ""], ["on the title, as the tutorial's things come", "scuff"]])("a run begun %s: the whole kerb before a foe, and nothing of the tutorial before her fight's", async (_, press) => {
  const list = await firstVisit(press);
  for (const piece of KERB_PIECES) expect(at(list, piece), piece).toBeLessThan(at(list, "trooper"));
  expect(at(list, "card.")).toBeLessThan(at(list, "attendant"));
  expect(at(list, "attendant")).toBeLessThan(Infinity);
});

it("somebody new who stays on the title: the tutorial, which is lit there, before a run's fight", async () => {
  const { storyFrom } = await import("../next.ts");
  await import("../first.ts");
  const { Theatre } = await import("../skin/site.tsx");
  storyFrom({ story: false, inTutorial: () => null, atWork: () => false, getSnapshot: () => ({ shell: { screen: "title", intro: false, introAt: 0 } }) } as unknown as Parameters<typeof storyFrom>[0], true);
  void Theatre.part.want();
  await vi.waitFor(() => expect(at(asked, "trooper")).toBeLessThan(Infinity));
  expect(at(asked, "attendant")).toBeLessThan(at(asked, "card."));
});
