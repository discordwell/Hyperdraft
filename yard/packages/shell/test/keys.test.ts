// Where a key goes (app/keys.ts). Regression (ask T7-intro-keys, the second game's slice, 2026-12-09): with the run's
// introduction drawn over the fight, W worked the first turn the player had not seen (70 to 54 health) and Ctrl+Z took
// a play back behind it; under a drawer Ctrl+Z took one back too. Nothing reaches the game, and nothing is undone, while
// a layer takes the page: the introduction, a drawer, a panel over the page.
// Then undo's own keys on every machine, and the number keys, which pick the hand's cards (ui/hand-keys.ts).

import { describe, expect, it } from "vitest";
import type { KeyPress } from "../src/app/keys.ts";
import { pageTakenBy, routeKey } from "../src/app/keys.ts";
import { undoKey } from "../src/app/machine.ts";
import type { HandCardOnPage } from "../src/ui/hand-keys.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const withIntro = { ...tiny, words: { ...tiny.words, intro: { lines: ["You are the courier."], who: "the courier", doing: "carrying the letter" } } };

/** A key press as the router reads it; `prevented` says whether the page took its default. */
function press(key: string, o: { readonly ctrl?: boolean; readonly meta?: boolean; readonly shift?: boolean; readonly alt?: boolean } = {}): KeyPress & { prevented: boolean } {
  const e = { key, repeat: false, metaKey: o.meta === true, altKey: o.alt === true, ctrlKey: o.ctrl === true, shiftKey: o.shift === true, target: null, prevented: false, preventDefault: () => void (e.prevented = true) };
  return e;
}

/** A run of the fixture with one play taken, so there is something to undo. */
function played(game = withIntro) {
  const t = testStore({ game });
  t.store.newRun("regular", { seed: 1, mode: "fixture" });
  const play = t.store.getSnapshot().legal.find((l) => l.key.startsWith("play:"));
  expect(play).toBeDefined();
  expect(t.store.press(play!.key)).toBeNull();
  return t;
}

const rev = (t: ReturnType<typeof played>) => t.store.currentSession()!.revision;

describe("a key under a layer that takes the page", () => {
  it("reaches the game, and undoes, with nothing over the page", () => {
    const t = played();
    const r = rev(t);
    expect(routeKey(t.store, press("z", { ctrl: true }))).toBe(true);
    expect(rev(t)).toBe(r + 1);
    expect(routeKey(t.store, press("e"))).toBe(true);
    expect(rev(t)).toBe(r + 2);
  });

  it("changes nothing under the run's introduction: no game key, no undo", () => {
    const t = played();
    t.store.openIntro();
    expect(pageTakenBy(t.store)).toBe("intro");
    const r = rev(t);
    const obs = t.store.getSnapshot().obs;
    for (const k of ["e", "w", "1", "Enter"]) expect(routeKey(t.store, press(k))).toBe(false);
    expect(routeKey(t.store, press("z", { ctrl: true }))).toBe(false);
    expect(rev(t)).toBe(r);
    expect(t.store.getSnapshot().obs).toBe(obs);
    // Pressed on, the introduction goes and the keys are the game's again.
    t.store.closeIntro();
    expect(routeKey(t.store, press("e"))).toBe(true);
    expect(rev(t)).toBe(r + 1);
  });

  it("changes nothing under a drawer, and Escape still closes it", () => {
    const t = played();
    t.store.openDrawer("deck");
    const r = rev(t);
    expect(routeKey(t.store, press("e"))).toBe(false);
    expect(routeKey(t.store, press("z", { ctrl: true }))).toBe(false);
    expect(rev(t)).toBe(r);
    routeKey(t.store, press("Escape"));
    expect(t.store.getSnapshot().shell.drawer).toBeNull();
    expect(routeKey(t.store, press("z", { ctrl: true }))).toBe(true);
    expect(rev(t)).toBe(r + 1);
  });

  it("changes nothing under a panel over the page", () => {
    const panel = { ...withIntro, views: { ...withIntro.views, over: () => ({ name: "act-card", view: () => null }) } };
    const t = played(panel);
    expect(pageTakenBy(t.store)).toBe("act-card");
    const r = rev(t);
    expect(routeKey(t.store, press("e"))).toBe(false);
    expect(routeKey(t.store, press("z", { ctrl: true }))).toBe(false);
    expect(rev(t)).toBe(r);
  });
});

describe("undo's keys", () => {
  // Regression (BRIEF 5.95's list, R14 item 6): a press with Command held reached nothing, so a Mac's own undo did nothing.
  it("are Ctrl+Z and Command+Z, with Caps Lock on too", () => {
    for (const p of [press("z", { ctrl: true }), press("z", { meta: true }), press("Z", { meta: true })]) {
      const t = played();
      const r = rev(t);
      expect(routeKey(t.store, p)).toBe(true);
      expect(p.prevented).toBe(true);
      expect(rev(t)).toBe(r + 1);
      expect(t.store.getSnapshot().shell.undoDepth).toBe(0);
    }
  });

  it("do nothing with Shift, with Alt or with both held, and Z alone does nothing", () => {
    const t = played();
    const r = rev(t);
    const all = [press("Z", { ctrl: true, shift: true }), press("z", { meta: true, shift: true }), press("z", { ctrl: true, alt: true }), press("z", { ctrl: true, meta: true }), press("z")];
    for (const p of all) expect(routeKey(t.store, p)).toBe(false);
    expect(all.some((p) => p.prevented)).toBe(false);
    expect(rev(t)).toBe(r);
  });

  it("leave every other key with Command held to the browser", () => {
    const t = played();
    const r = rev(t);
    for (const k of ["e", "r", "1", " ", "Escape"]) expect(routeKey(t.store, press(k, { meta: true }))).toBe(false);
    expect(rev(t)).toBe(r);
  });

  it("are said as the machine has them", () => {
    expect(undoKey({ platform: "MacIntel" })).toBe("\u2318Z");
    expect(undoKey({ platform: "iPad" })).toBe("\u2318Z");
    expect(undoKey({ platform: "Win32" })).toBe("Ctrl+Z");
    expect(undoKey({ platform: "Linux x86_64" })).toBe("Ctrl+Z");
  });
});

/** A hand of `n` cards on a page whose click does what `click` says, as the fixture's table is told of a pick. */
function handOf(t: ReturnType<typeof played>, n: number, click: (i: number) => void): { readonly hand: () => readonly HandCardOnPage[]; readonly did: string[] } {
  const did: string[] = [];
  const hand = () =>
    Array.from({ length: n }, (_, i): HandCardOnPage => ({
      picked: t.store.getSnapshot().model.picked === i,
      press: () => {
        did.push(`press ${i}`);
        click(i);
      },
      focus: () => void did.push(`focus ${i}`),
      blur: () => void did.push(`blur ${i}`),
    }));
  return { hand, did };
}

describe("a number key", () => {
  const picks = (t: ReturnType<typeof played>) => (i: number) => void t.store.send({ kind: "local", msg: { t: "pick", uid: i } });

  it("picks the card it stands for as a click does, 0 the tenth, and the same number again puts it back", () => {
    const t = played();
    const { hand, did } = handOf(t, 12, picks(t));
    const r = rev(t);
    const p = press("3");
    expect(routeKey(t.store, p, hand)).toBe(true);
    expect(p.prevented).toBe(true);
    expect(t.store.getSnapshot().model.picked).toBe(2);
    // Another card's number picks that one.
    expect(routeKey(t.store, press("0"), hand)).toBe(true);
    expect(t.store.getSnapshot().model.picked).toBe(9);
    expect(routeKey(t.store, press("0"), hand)).toBe(true);
    expect(t.store.getSnapshot().model.picked).toBeNull();
    // It is put back by letting go of it, never by a second press on the card.
    expect(did).toEqual(["focus 2", "press 2", "focus 9", "press 9", "blur 9"]);
    expect(rev(t)).toBe(r);
  });

  it("never spends a card, though a click on one would play it", () => {
    const t = played();
    const play = t.store.getSnapshot().legal[0]!.key;
    const { hand, did } = handOf(t, 2, () => void t.store.send({ kind: "act", key: play }));
    const r = rev(t);
    expect(routeKey(t.store, press("1"), hand)).toBe(true);
    expect(did).toEqual(["focus 0", "press 0"]);
    expect(rev(t)).toBe(r);
    // The key's press over, an action is taken again.
    expect(t.store.send({ kind: "act", key: play })).toBeNull();
    expect(rev(t)).toBe(r + 1);
  });

  it("is the game's first where the game has a use for it, and nothing past the hand's last card", () => {
    const took: string[] = [];
    const own = { ...withIntro, views: { ...withIntro.views, keys: (e: KeyboardEvent) => (e.key === "1" ? (took.push(e.key), true) : false) } };
    const t = played(own);
    const { hand, did } = handOf(t, 2, () => {});
    expect(routeKey(t.store, press("1"), hand)).toBe(true);
    expect(took).toEqual(["1"]);
    expect(routeKey(t.store, press("3"), hand)).toBe(false);
    expect(did).toEqual([]);
  });

  it("reaches no card under a layer that takes the page, nor with Ctrl, Command or Alt held", () => {
    const t = played();
    const { hand, did } = handOf(t, 5, picks(t));
    for (const p of [press("2", { ctrl: true }), press("2", { meta: true }), press("2", { alt: true })]) expect(routeKey(t.store, p, hand)).toBe(false);
    t.store.openDrawer("deck");
    expect(routeKey(t.store, press("2"), hand)).toBe(false);
    t.store.openIntro();
    expect(routeKey(t.store, press("2"), hand)).toBe(false);
    expect(did).toEqual([]);
  });
});
