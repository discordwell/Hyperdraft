// What a player's own hand is heard by on the page (client/touch.ts): each control that makes a move answers its press once
// and at once; a page gone on from, shut or taken back with no control pressed is answered too; and the pointer going by is
// heard by the mouse alone. The touches are the shell's to tell (packages/shell/gfx/input/touch-sounds.spec.ts), so these
// say them as it does, and hear what the page then plays. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/touch.test.tsx --maxWorkers 2

import { afterEach, describe, expect, it, vi } from "vitest";
import { RecordingWorld } from "../../../../packages/shell/node/audio-world.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { installAudio } from "../../../../packages/shell/src/audio/install.ts";
import type { ActionKey, AudioSound, Size, Touch, Touched } from "../../../../packages/shell/src/game.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { refusals } from "../../../../packages/shell/src/ui/refused.ts";
import { tips } from "../../../../packages/shell/src/ui/Tip.tsx";
import { openWiki, wiki } from "../../../../packages/shell/src/wiki/store.ts";
import { audio } from "../audio.ts";
import { LAYS_MS } from "../blow.ts";
import { PAID_HEARD } from "../going.ts";
import { sounds } from "../heard-now.ts";
import { client } from "../index.tsx";
import { MEETS } from "../leaf.ts";
import type { Shape } from "../shape.tsx";
import { Tab } from "../phone/band.tsx";
import { OPEN_REMOVAL } from "../shop.tsx";
import { ZONE } from "../shape.tsx";
import { hand } from "../touch.ts";
import { TURNS } from "../turn.tsx";
import { drawnAt, frameOf, scripted } from "./page-at.tsx";

/** What the game says of its own hand goes to the page that hears (packages/shell/src/audio/touch.ts `sayTouch`, which hears where there is a browser). */
const own = vi.hoisted(() => ({ to: (_what: string, _on: object): void => undefined }));
vi.mock("../../../../packages/shell/src/audio/touch.ts", async (real) => ({ ...(await real<object>()), sayTouch: (what: string, on: object) => own.to(what, on) }));

const nameOf = new Map<AudioSound, string>(Object.entries(audio.sounds).map(([id, s]) => [s as AudioSound, id]));

/** What a press makes heard is heard within two frames of it, this many ms. */
const AT_ONCE = 34;

let opened = 0;
/** The page on a frame of the game's facts, its sound on: `touch` tells it a touch, `hears` lets a moment pass and gives what began in it. */
async function pageOn(id: string, set: { readonly effects?: number; readonly speed?: "normal" | "fast" | "instant"; readonly motion?: "lively" | "reduced" } = {}) {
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
  own.to = (what, on) => say(what as Touch, on as Touched);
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
    // What is told once the browser is done with a press.
    await new Promise((done) => setTimeout(done, 0));
    await settled();
    clock.advance(20);
    await settled();
    return world.started.slice(from).flatMap((s) => (s.heard && s.drawn !== null && "sound" in s.drawn && (s.at - at) * 1000 <= within ? [nameOf.get(s.drawn.sound) ?? "?"] : []));
  };
  const touch = (what: Touch, on: Touched): void => say(what, on);
  /** Pressed, as a finger or a key does it: a control goes down as its press is made. */
  const press = (on: Touched): void => (on.kind === "control" && touch("down", on), touch("press", on));
  return { store, hears, touch, press };
}
afterEach(() => (vi.restoreAllMocks(), void vi.unstubAllGlobals()));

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
        if (c.on.zone !== ZONE.hand) page.press(c.on);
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
      const h = hand(() => 0);
      for (const c of its) if (h.touch("press", c.on)?.sound !== sound) wrong.push(`${does} (${c.on.kind} ${c.on.zone ?? ""})`);
    }
    expect(wrong).toEqual([]);
  });

  // Regression (a player's look, 2026-12-23): the fight as it is after the step clicked for the sight, and as a foe fell that
  // was 700 ms before it was drawn on the next. The sight itself clicks, as it is seen to shut (ahead.tsx `sightWay`).
  it("hears the sight shut from where it is drawn, and not from the fight's having changed", async () => {
    const sight = controls().find((c) => c.key.startsWith("mech:train:aim"))!;
    const page = await pageOn(sight.frame);
    expect((await page.hears(() => page.store.press(sight.key as ActionKey), 1000)).filter((s) => s === "lever.notch")).toEqual([]);
    expect(await page.hears(() => sounds({ sound: "lever.notch", after: 100, real: true }), 134)).toEqual(["lever.notch"]);
  });

  it("is answered once however a page is opened, shut, gone on from or taken back", async () => {
    const title = await pageOn("title");
    const drawer = (open: string | null) => () => title.store.openDrawer(open);
    // By its control, and by a key or a press beside it, which press none.
    expect(await title.hears(() => (title.press(control("settings")), drawer("settings")()))).toEqual(["board.flap"]);
    expect(await title.hears(() => (title.press(control("speed-fast")), title.store.setSettings({ speed: "fast" })))).toEqual(["board.row"]);
    expect(await title.hears(drawer(null))).toEqual(["board.row"]);
    await title.hears(drawer("credits"));
    expect(await title.hears(() => (title.press(control("drawer-close")), drawer(null)()))).toEqual(["board.row"]);
    const deck = await pageOn("fight");
    expect(await deck.hears(() => deck.store.openDrawer("deck"))).toEqual(["hand.book"]);
    expect(await deck.hears(() => (deck.press(control("drawer-close")), deck.store.openDrawer(null)))).toEqual(["hand.book"]);
    const shop = await pageOn("shop");
    expect(await shop.hears(() => shop.store.send(OPEN_REMOVAL))).toEqual(["hand.book"]);
    expect(await shop.hears(() => (shop.press(control("back")), shop.store.send({ kind: "local", msg: { t: "removing", open: false } })))).toHaveLength(1);

    const story = await pageOn("intro");
    story.store.openIntro(0);
    expect(await story.hears(() => story.store.introOn(), TURNS.leaves)).toEqual(["hand.slide", "hand.home"]);
    expect(await story.hears(() => story.store.closeIntro())).toEqual(["hand.skip"]);
  });

  it("hears a picture of the story run in and meet its post as it is seen to, and only be there where it does not run", async () => {
    for (const [speed, motion, k] of [["normal", "lively", 1], ["fast", "lively", 0.5], ["instant", "lively", null], ["normal", "reduced", null]] as const) {
      const story = await pageOn("intro", { speed, motion });
      story.store.openIntro(0);
      const on = (): void => void story.store.introOn();
      if (k === null) expect(await story.hears(on), `${speed} ${motion}`).toEqual(["hand.home"]);
      else {
        const meets = TURNS.leaves * MEETS * k;
        expect(await story.hears(on, meets - 1), `${speed} ${motion}`).toEqual(["hand.slide"]);
        expect(await story.hears(on, meets + 1 + AT_ONCE), `${speed} ${motion}`).toEqual(["hand.slide", "hand.home"]);
      }
    }
  });

  it("is answered once where the page a press opens is drawn a moment after it, and hears what is done next", async () => {
    const { store } = await pageOn("title");
    const shut = store.getSnapshot().model;
    store.openDrawer("settings");
    const open = store.getSnapshot().model;
    let now = 0;
    const h = hand(() => now);
    expect(h.touch("press", control("settings"))?.sound).toBe("board.flap");
    now += 400;
    expect(h.model(shut, open)).toBeNull();
    now += 200;
    expect(h.model(open, shut)?.sound).toBe("board.row");
    // A run begun, and its story skipped by a key as it comes.
    h.touch("press", control("start"));
    now += 300;
    expect(h.page(null)).toBeNull();
    now += 200;
    expect(h.over("intro:0", null)).toMatchObject({ sound: "hand.skip" });
  });

  it("hears the sound turned on by the press that does it", async () => {
    const page = await pageOn("title-settings");
    page.store.setSettings({ sound: false });
    expect(await page.hears(() => (page.press(control("sound-on")), page.store.setSettings({ sound: true })))).toEqual(["board.row"]);
  });

  // Regression (2026-12-23): the card flies home, which the shell tells as one put back, so that UNDO was heard as two sounds.
  it("takes a card back with one sound, by UNDO or by its keys, while the card flies home", async () => {
    for (const by of ["control", "keys"] as const) {
      const page = await pageOn("fight");
      const { key } = page.store.getSnapshot().legal.find((l) => l.key.startsWith("lay:"))!;
      const its: Touched = { kind: "card", id: "1", zone: ZONE.hand };
      await page.hears(() => page.touch("lift", its));
      await page.hears(() => (page.store.press(key), page.store.settleNow()));
      expect(await page.hears(() => (by === "control" && page.press(control("undo")), page.store.undo(), page.touch("back", its))), by).toEqual(["hand.undo"]);
      // One lifted is put back all the same.
      expect(await page.hears(() => page.touch("lift", its))).toEqual(["hand.lift"]);
      expect(await page.hears(() => page.touch("back", its))).toEqual(["hand.back"]);
    }
  });

  // Regression (2026-12-23): every press was heard only as the button came up.
  it("hears a control that only presses, and the lever's grip, as the button goes down, and once", async () => {
    const page = await pageOn("fight");
    for (const [id, sound] of [["details", "hand.press"], ["endTurn:", "hand.grip"]] as const) {
      expect(await page.hears(() => page.touch("down", control(id))), id).toEqual([sound]);
      expect(await page.hears(() => page.touch("press", control(id))), id).toEqual([]);
    }
    expect(await page.hears(() => page.touch("down", control("deck")))).toEqual([]);
    expect(await page.hears(() => page.touch("press", control("deck")))).toEqual(["hand.book"]);
  });

  // Regression (2026-12-23): at Instant no cue is heard, so a card played, one laid and a stop gone to were silent.
  it("hears a card played, one laid and a stop gone to at Instant, where no cue is heard", async () => {
    for (const [frame, does, sound] of [["fight", "play:", "card.play"], ["fight", "lay:", "train.lay"], ["run-ways", "travel:", "lever.notch"]] as const) {
      const page = await pageOn(frame, { speed: "instant" });
      const { key } = page.store.getSnapshot().legal.find((l) => l.key.startsWith(does))!;
      const heard = await page.hears(() => (page.press(control(key)), page.store.press(key)));
      expect(heard.filter((s) => s !== "chart.open"), does).toEqual([sound]);
    }
  });

  it("hears what a fight paid as the page says it is in the bar", async () => {
    const page = await pageOn("reward");
    expect(await page.hears(() => page.touch("back", control(PAID_HEARD)))).toEqual(["scrip.in"]);
  });

  it("hears a volume by the blow it is tried on alone", async () => {
    const page = await pageOn("title-settings", { effects: 0 });
    expect(await page.hears(() => (page.press(control("effects")), page.store.setSettings({ effects: 0.6 })))).toEqual([]);
  });

  // Regression (2026-12-23): what opens or shuts by a finger's tap, a word, Escape or a press beside it was silent.
  it("hears a thing's words held open and shut, and the rules, where no control is pressed", async () => {
    const page = await pageOn("fight");
    const by = (type: string, defaultPrevented = false) => vi.stubGlobal("event", { type, defaultPrevented });
    const opens = (id: number) => () => tips.show(id, { title: "Block", line: "Stops a hit." }, {} as HTMLElement, true);
    by("pointerup");
    expect(await page.hears(opens(1))).toEqual(["hand.press"]);
    by("pointerdown", true);
    expect(await page.hears(() => tips.hide(1))).toEqual(["hand.press"]);
    // One on what takes no press opens why, and is refused; one that goes on to do something is heard for that.
    by("pointerup");
    expect(await page.hears(() => (opens(2)(), page.touch("refused", control("highball"))))).toEqual(["hand.no"]);
    by("pointerdown");
    expect(await page.hears(() => tips.hide(2))).toEqual([]);
    by("keydown");
    expect(await page.hears(() => openWiki(null))).toEqual(["board.flap"]);
    expect(await page.hears(() => wiki.close())).toEqual(["board.row"]);
    expect(await page.hears(() => (page.press(control("rules")), openWiki(null)))).toEqual(["board.flap"]);
    expect(await page.hears(() => (page.press(control("")), wiki.close()))).toEqual(["hand.press"]);
  });

  // Regression (2026-12-23): on a phone a card there is no energy for, tapped or dragged at a foe, was silent.
  it("knocks once for a card that can go nowhere, however it is told of it", async () => {
    const page = await pageOn("fight");
    const card: Touched = { kind: "card", id: "1", zone: ZONE.hand };
    expect(await page.hears(() => (refusals.say("No energy left.", { x: 0, y: 0 }), page.touch("refused", card)))).toEqual(["hand.no"]);
    expect(await page.hears(() => (page.touch("refused", card), page.touch("back", card)))).toEqual(["hand.no"]);
    expect(await page.hears(() => refusals.clear())).toEqual([]);
    const face = { uid: 1, title: "Brace", cost: 1, text: "", rarity: "common" } as never;
    const tab = (playable: boolean) => Tab({ card: { uid: 1, face } as never, spot: { x: 0, y: 0, w: 150, h: 60 } as never, written: { px: 12, lines: 1, over: false }, playable, up: false, picked: false });
    expect(await page.hears(() => (tab(false).props as { readonly onClick: () => void }).onClick())).toEqual(["hand.no"]);
    expect((tab(true).props as { readonly onClick?: unknown }).onClick).toBeUndefined();
  });

  it("is heard the same with the motion off and at Fast, and not at all with the effects at nothing", async () => {
    const pays = (set: Parameters<typeof pageOn>[1]) =>
      pageOn("shop", set).then((page) => page.hears(() => {
        const { key } = page.store.getSnapshot().legal.find((l) => l.key.startsWith("buyCard:"))!;
        page.press(control(key));
        page.store.press(key);
      }));
    for (const set of [{}, { motion: "reduced" }, { speed: "fast" }] as const) expect(await pays(set)).toEqual(["hand.pay"]);
    expect(await pays({ effects: 0 })).toEqual([]);
  });

  it("never sounds the same twice running: a press, a card lifted, a card put back", () => {
    const h = hand(() => 0);
    for (const [what, on] of [["down", control("details")], ["lift", { kind: "card", id: "1", zone: ZONE.hand }], ["back", { kind: "card", id: "1", zone: ZONE.hand }]] as const) {
      const rates = Array.from({ length: 10 }, () => (what === "back" && h.touch("lift", on), h.touch(what, on)!.rate));
      expect(rates.every((r, i) => i === 0 || r !== rates[i - 1]), what).toBe(true);
    }
  });
});

describe("the pointer going by", () => {
  const over = (by: "mouse" | "keys", on: Touched, gap: number): number => {
    let now = 0;
    const h = hand(() => now, () => by === "keys");
    return Array.from({ length: 8 }, () => ((now += gap), h.touch("over", on))).filter((a) => a !== null).length;
  };
  it("is heard by the mouse alone, and never twice within 60 ms", () => {
    expect(over("mouse", control("deck"), 200)).toBe(8);
    expect(over("mouse", control("deck"), 30)).toBe(4);
    expect(over("keys", control("deck"), 200)).toBe(0);
  });
  // Regression (2026-12-23): after any key the pointer was silent until the next press, for the player was still taken to be at the keys.
  it("is heard again as soon as the mouse moves, whatever was done last by a key", () => {
    setInputKind("keys", undefined);
    const h = hand(() => 0);
    vi.stubGlobal("event", { type: "focusin" });
    expect(h.touch("over", control("deck"))).toBeNull();
    vi.stubGlobal("event", { type: "pointerover" });
    expect(h.touch("over", control("deck"))?.sound).toBe("hand.over");
  });
  it("is not heard along a whole deck of cards or a chart's stops, nor over what a press has just been heard on", () => {
    expect(over("mouse", { kind: "card", id: "7", zone: ZONE.remove }, 200)).toBe(0);
    expect(over("mouse", control("plot-12"), 200)).toBe(0);
    let now = 0;
    const h = hand(() => now);
    h.touch("press", control("deck"));
    now += 100;
    expect(h.touch("over", control("drawer-close"))).toBeNull();
  });
});
