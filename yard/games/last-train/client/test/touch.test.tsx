// What a player's own hand is heard by on the page (client/touch.ts): each control that makes a move answers its press once
// and at once; a page gone on from, shut or taken back with no control pressed is answered too; and the pointer going by is
// heard by the mouse alone. The touches are the shell's to tell (packages/shell/gfx/input/touch-sounds.spec.ts), so these
// say them as it does, and hear what the page then plays. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/touch.test.tsx --maxWorkers 2

import { afterEach, describe, expect, it, vi } from "vitest";
import { RecordingWorld } from "../../../../packages/shell/node/audio-world.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { installAudio } from "../../../../packages/shell/src/audio/install.ts";
import type { ActionKey, AudioSound, Size, Touch, Touched } from "../../../../packages/shell/src/game.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { audio } from "../audio.ts";
import { LAYS_MS } from "../blow.ts";
import { client } from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { OPEN_REMOVAL } from "../pages.tsx";
import { ZONE } from "../shape.tsx";
import { hand } from "../touch.ts";
import { drawnAt, frameOf, scripted } from "./page-at.tsx";

const nameOf = new Map<AudioSound, string>(Object.entries(audio.sounds).map(([id, s]) => [s as AudioSound, id]));

/** What a press makes heard is heard within two frames of it, this many ms. */
const AT_ONCE = 34;

let opened = 0;
/** The page on a frame of the game's facts, its sound on: `touch` tells it a touch, `hears` lets a moment pass and gives what began in it. */
async function pageOn(id: string, set: { readonly effects?: number; readonly speed?: "normal" | "fast"; readonly motion?: "lively" | "reduced" } = {}) {
  const [world, clock] = [new RecordingWorld(), new ManualClock()];
  // One page after another, on one clock, as the browser's is.
  world.now = opened += 100;
  vi.spyOn(performance, "now").mockImplementation(() => world.now * 1000);
  const store = new Store<Shape>({ game: client, clock, storage: null, strict: false, randomSeed: () => 1, replayer: createReplayer });
  store.setSettings({ speed: set.speed ?? "normal", motion: set.motion ?? "lively", effects: set.effects ?? 1 });
  const f = frameOf(id);
  if (f.save === null) store.toTitle();
  else store.loadFixture(f.save);
  store.settleNow();
  let [unlock, say] = [(): void => undefined, (_: Touch, _on: Touched): void => undefined];
  installAudio(store, world, (fn) => ((unlock = fn), () => undefined), undefined, (fn) => void (say = fn));
  unlock();
  const settled = async (): Promise<void> => {
    for (let i = 0; i < 40; i++) await Promise.resolve();
  };
  await settled();
  const hears = async (does: () => void, within = AT_ONCE): Promise<readonly string[]> => {
    // Presses stand seconds apart, as a player's do.
    world.now += 3;
    const [from, at] = [world.started.length, world.now];
    does();
    await settled();
    clock.advance(20);
    await settled();
    return world.started.slice(from).flatMap((s) => (s.heard && s.drawn !== null && "sound" in s.drawn && (s.at - at) * 1000 <= within ? [nameOf.get(s.drawn.sound) ?? "?"] : []));
  };
  return { store, hears, touch: (what: Touch, on: Touched) => say(what, on) };
}
afterEach(() => void vi.restoreAllMocks());

const control = (id: string): Touched => ({ kind: "control", id });

const FORMS: readonly (readonly [Form, Size])[] = [
  ["desk", { w: 1728, h: 934 }],
  ["phone", { w: 844, h: 390 }],
];
type Control = { readonly frame: string; readonly key: string; readonly on: Touched };
let every: readonly Control[] | null = null;
/** Every control that makes a move, one of each sort, as the pages of the game draw them: by its key, or as each card it holds. */
function controls(): readonly Control[] {
  if (every !== null) return every;
  const found = new Map<string, Control>();
  for (const { id, save } of scripted)
    for (const [form, size] of save === null ? [] : FORMS)
      for (const [, attrs, inside] of drawnAt(id, size, form).markup.matchAll(/<button([^>]* data-action-key="[^>]*)>(.*?)<\/button>/gs)) {
        const key = / data-action-key="([^"]*)"/.exec(attrs!)![1]!.replaceAll("&amp;", "&");
        const cards = [...inside!.matchAll(/ data-card-uid="([^"]*)" data-card-zone="([^"]*)"/g)].map(([, uid, zone]): Touched => ({ kind: "card", id: uid!, zone: zone! }));
        for (const on of cards.length === 0 ? [control(key)] : cards) {
          const sort = `${key.replace(/\d+/g, "#").replace(/^(\w+:(?:train:\w+)?).*$/, "$1")} ${on.kind} ${on.zone ?? ""}`;
          if (!found.has(sort)) found.set(sort, { frame: id, key, on });
        }
      }
  return (every = [...found.values()]);
}

describe("the player's hand", () => {
  it("is answered once, at once, by every control that makes a move", async () => {
    const all = controls();
    expect(all.length).toBeGreaterThan(12);
    const wrong: string[] = [];
    for (const c of all) {
      const page = await pageOn(c.frame);
      const sounds = await page.hears(() => {
        // A card of the hand is lifted and let go, and not pressed.
        if (c.on.zone !== ZONE.hand) page.touch("press", c.on);
        page.store.press(c.key as ActionKey);
        // A card laid is heard as it is down on its flatcar.
      }, c.key.startsWith("lay:") ? AT_ONCE + LAYS_MS : AT_ONCE);
      // The chart that opens after some of them is heard for itself, as it is seen.
      const heard = sounds.filter((sound) => sound !== "chart.open");
      if (heard.length !== 1) wrong.push(`${c.frame} ${c.key} (${c.on.kind} ${c.on.zone ?? ""}): ${heard.join(", ") || "nothing"}`);
    }
    expect(wrong).toEqual([]);
  });

  it("hears what is done for good as itself: a card taken, paid for, given up, made better, a fitting put on, a drink", async () => {
    const [found, wrong] = [controls(), [] as string[]];
    for (const [does, sound] of [["takeCard:", "hand.card"], ["buyCard:", "hand.pay"], ["buyRelic:", "hand.pay"], ["removeCard:", "hand.gone"], ["upgrade:", "hand.better"], ["takeRelic:", "hand.fitting"], ["offDuty:rest", "hand.water"]] as const) {
      // A card of the shop's opened deck goes by the button that takes it, which a page drawn with none picked has not.
      const its = does === "removeCard:" ? [{ on: control("removeCard:1") }] : found.filter((c) => c.key.startsWith(does));
      if (its.length === 0) wrong.push(`no control of any page does ${does}`);
      const h = hand(() => 0, () => "mouse");
      for (const c of its) if (h.touch("press", c.on)?.sound !== sound) wrong.push(`${does} (${c.on.kind} ${c.on.zone ?? ""})`);
    }
    expect(wrong).toEqual([]);
  });

  it("hears the sight shut on another foe once it is there: at Normal, at Fast, and at once with Motion off", async () => {
    const sight = controls().find((c) => c.key.startsWith("mech:train:aim"))!;
    for (const [set, by, notBy] of [[{}, 134, 80], [{ speed: "fast" }, 96, 40], [{ motion: "reduced" }, 34, 0]] as const) {
      const shuts = async (within: number) => {
        const page = await pageOn(sight.frame, set);
        return (await page.hears(() => page.store.press(sight.key as ActionKey), within)).filter((s) => s === "lever.notch").length;
      };
      expect([await shuts(by), notBy === 0 ? 0 : await shuts(notBy)], JSON.stringify(set)).toEqual([1, 0]);
    }
  });

  it("is answered once however a page is opened, shut, gone on from or taken back", async () => {
    const title = await pageOn("title");
    const drawer = (open: string | null) => () => title.store.openDrawer(open);
    // By its control, and by a key or a press beside it, which press none.
    expect(await title.hears(() => (title.touch("press", control("settings")), drawer("settings")()))).toEqual(["hand.book"]);
    expect(await title.hears(drawer(null))).toEqual(["hand.book"]);
    const shop = await pageOn("shop");
    expect(await shop.hears(() => shop.store.send(OPEN_REMOVAL))).toEqual(["hand.book"]);
    expect(await shop.hears(() => (shop.touch("press", control("back")), shop.store.send({ kind: "local", msg: { t: "removing", open: false } })))).toHaveLength(1);

    const story = await pageOn("intro");
    story.store.openIntro(0);
    expect(await story.hears(() => story.store.introOn())).toEqual(["hand.slide"]);
    expect(await story.hears(() => story.store.closeIntro())).toEqual(["hand.skip"]);
  });

  it("is answered once where the page a press opens is drawn a moment after it, and hears what is done next", async () => {
    const { store } = await pageOn("title");
    const shut = store.getSnapshot().model;
    store.openDrawer("settings");
    const open = store.getSnapshot().model;
    let now = 0;
    const h = hand(() => now, () => "mouse");
    expect(h.touch("press", control("settings"))?.sound).toBe("hand.book");
    now += 400;
    expect(h.model(shut, open)).toBeNull();
    now += 200;
    expect(h.model(open, shut)?.sound).toBe("hand.book");
    // A run begun, and its story skipped by a key as it comes.
    h.touch("press", control("start"));
    now += 300;
    expect(h.page()).toBeNull();
    now += 200;
    expect(h.over("intro:0", null)?.sound).toBe("hand.skip");
  });

  it("hears the sound turned on by the press that does it", async () => {
    const page = await pageOn("title-settings");
    page.store.setSettings({ sound: false });
    expect(await page.hears(() => (page.touch("press", control("sound-on")), page.store.setSettings({ sound: true })))).toEqual(["hand.press"]);
  });

  it("takes a card back with one sound, by UNDO or by its keys", async () => {
    for (const by of ["control", "keys"] as const) {
      const page = await pageOn("fight");
      const lay = page.store.getSnapshot().legal.find((l) => l.key.startsWith("lay:"))!;
      page.store.press(lay.key);
      page.store.settleNow();
      expect(await page.hears(() => (by === "control" && page.touch("press", control("undo")), page.store.undo())), by).toEqual(["hand.undo"]);
    }
  });

  it("is heard the same with the motion off and at Fast, and not at all with the effects at nothing", async () => {
    const pays = (set: Parameters<typeof pageOn>[1]) =>
      pageOn("shop", set).then((page) => page.hears(() => {
        const { key } = page.store.getSnapshot().legal.find((l) => l.key.startsWith("buyCard:"))!;
        page.touch("press", control(key));
        page.store.press(key);
      }));
    for (const set of [{}, { motion: "reduced" }, { speed: "fast" }] as const) expect(await pays(set)).toEqual(["hand.pay"]);
    expect(await pays({ effects: 0 })).toEqual([]);
  });

  it("never sounds the same twice running: a press, a card lifted, a card put back", () => {
    const h = hand(() => 0, () => "mouse");
    for (const [what, on] of [["press", control("details")], ["lift", { kind: "card", id: "1", zone: ZONE.hand }], ["back", { kind: "card", id: "1", zone: ZONE.hand }]] as const) {
      const rates = Array.from({ length: 10 }, () => h.touch(what, on)!.rate);
      expect(rates.every((r, i) => i === 0 || r !== rates[i - 1]), what).toBe(true);
    }
  });
});

describe("the pointer going by", () => {
  const over = (kind: "mouse" | "touch" | "keys", on: Touched, gap: number): number => {
    let now = 0;
    const h = hand(() => now, () => kind);
    return Array.from({ length: 8 }, () => ((now += gap), h.touch("over", on))).filter((a) => a !== null).length;
  };
  it("is heard by the mouse alone, and never twice within 60 ms", () => {
    expect(over("mouse", control("deck"), 200)).toBe(8);
    expect(over("mouse", control("deck"), 30)).toBe(4);
    expect(over("touch", control("deck"), 200)).toBe(0);
    expect(over("keys", control("deck"), 200)).toBe(0);
  });
  it("is not heard along a whole deck of cards, nor over what a press has just been heard on", () => {
    expect(over("mouse", { kind: "card", id: "7", zone: ZONE.remove }, 200)).toBe(0);
    let now = 0;
    const h = hand(() => now, () => "mouse");
    h.touch("press", control("deck"));
    now += 100;
    expect(h.touch("over", control("drawer-close"))).toBeNull();
  });
});
