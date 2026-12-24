// A finger on what is pressed and has words. Reported from a film by finger on a slow machine (2026-12-23): a tap on "Regular" opened its explanation instead of beginning
// the run, and the next tap only closed it.
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { loadClientWith } from "../../../packages/shell/node/load.ts";
import type { DesignBox, GameClient, GameShape } from "../../../packages/shell/src/game.ts";
import { boxOf } from "../../../packages/shell/src/layout/screens.ts";
import { Finger } from "../client/steps/finger.ts";

/** What of the shell's drawing is used here: these types are read without JSX. */
const SHELL = join(import.meta.dirname, "../../../packages/shell/src");
type Early = { titleOf(game: GameClient<GameShape>, kept: { save: boolean; runs: number; streak: boolean; device: null }): (box: DesignBox) => string };
type Tips = { id(): number; get(): unknown; show(id: number, words: { title: string; line: string }, el: HTMLElement, pinned: boolean): void };

describe("a finger on a card", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const on = () => { const did: string[] = []; return { did, words: { open: () => void did.push("open"), shut: () => void did.push("shut") } }; };

  it("tapped it though the lift was heard long after the timer ran: the words shut again and the tap presses", () => {
    const f = new Finger(400), { did, words } = on();
    f.lands(1000, 1000, words); vi.advanceTimersByTime(900);
    f.lifts(1060);
    expect([did, f.read()]).toEqual([["open", "shut"], false]);
  });
  it("tapped it: nothing opens, then or later", () => {
    const f = new Finger(400), { did, words } = on();
    f.lands(1000, 1000, words); vi.advanceTimersByTime(60); f.lifts(1060); vi.advanceTimersByTime(1000);
    expect([did, f.read()]).toEqual([[], false]);
  });
  it("stayed: the words open, whichever is heard first, and the click after it presses nothing, once", () => {
    for (const heard of [400, 100]) {
      const f = new Finger(400), { did, words } = on();
      f.lands(1000, 1000, words); vi.advanceTimersByTime(heard); f.lifts(1450); vi.advanceTimersByTime(1000);
      expect([did, f.read(), f.read()]).toEqual([["open"], true, false]);
    }
  });
  it("moved away: neither", () => {
    const f = new Finger(400), { did, words } = on();
    f.lands(1000, 1000, words); vi.advanceTimersByTime(60); f.leaves(); vi.advanceTimersByTime(1000); f.lifts(1500);
    expect([did, f.read()]).toEqual([[], false]);
  });
});

describe("the title's buttons with an explanation open", () => {
  it("begin their run at the next tap, which is not only the end of the explanation", async () => {
    const { client, other } = await loadClientWith<Early, GameClient<GameShape>>(readManifest("viviston"), join(SHELL, "app/early-draw.tsx"));
    const { Tips } = (await import(join(SHELL, "ui/Tip.tsx"))) as { Tips: new (on: { win: EventTarget; doc: EventTarget }) => Tips };
    const fit = boxOf({ w: 844, h: 390 }, client.forms ?? [], undefined, client.fillsWindow === true);
    if (!fit.ok) throw new Error("no phone");
    const html = other.titleOf(client, { save: false, runs: 0, streak: false, device: null })(fit.box);
    const marks = (control: string): string => new RegExp(`<button[^>]*data-control="${control}"[^>]*>`).exec(html)?.[0] ?? "";
    for (const control of ["new-hard", "new-regular"]) {
      const win = new EventTarget(), doc = new EventTarget(), tips = new Tips({ win, doc }), el = { isConnected: true } as HTMLElement;
      tips.show(tips.id(), { title: "Regular", line: "" }, el, true);
      const tap = Object.assign(new Event("pointerdown", { cancelable: true }), { pointerType: "touch" });
      Object.defineProperty(tap, "target", { value: { closest: (css: string) => (css.startsWith("[") && marks(control).includes(css.slice(1, -1)) ? { matches: () => true, getAttribute: () => null, closest: () => null } : null) } });
      doc.dispatchEvent(tap);
      const click = new Event("click", { cancelable: true }); win.dispatchEvent(click);
      expect([control, tips.get(), tap.defaultPrevented, click.defaultPrevented]).toEqual([control, null, false, false]);
    }
  });

  // The page that the build writes knows no more of this browser than whether a run lies in it: Tutorial was lit there for everybody, and jumped to Regular as the script came (2026-12-24).
  it("are not lit before the script has come, but for Continue", async () => {
    const { client, other } = await loadClientWith<Early, GameClient<GameShape>>(readManifest("viviston"), join(SHELL, "app/early-draw.tsx"));
    for (const size of [{ w: 1728, h: 934 }, { w: 844, h: 390 }]) {
      const fit = boxOf(size, client.forms ?? [], undefined, client.fillsWindow === true);
      if (!fit.ok) throw new Error("no page");
      const lit = (save: boolean, runs: number): (string | undefined)[] => [...other.titleOf(client, { save, runs, streak: false, device: null })(fit.box).matchAll(/<button[^>]*class="hf-go[^>]*data-control="([^"]+)"/g)].map((m) => m[1]);
      expect([lit(false, 0), lit(false, 5), lit(true, 0), lit(true, 5)]).toEqual([[], [], ["continue"], ["continue"]]);
    }
  });
});
