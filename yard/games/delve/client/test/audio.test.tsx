// Block world heard (asks G5-shell-plays, G5-shell-audio-shape; the join of block world's two lines, 2026-12-13): the
// client gives the shell its sound as a `GameAudio`, which the shell plays, where it gave the first shape of the table
// (`AudioTable`), which the shell reads as no table, so nothing played on either line. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/audio.test.tsx

import { describe, expect, it } from "vitest";
import type { GameAudio } from "../../../../packages/shell/src/game.ts";
import { playable } from "../../../../packages/shell/src/game.ts";
import { endMusic } from "../skin/quiet.ts";
import { installAudio } from "../../../../packages/shell/src/audio/install.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { RecordingWorld } from "../../../../packages/shell/node/audio-world.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { renderPatch } from "../../../../packages/client/tools/audio/render-sfx.ts";
import { BEDS } from "../../audio/beds.ts";
import { SOUNDS, busOf } from "../../audio/cues.ts";
import { PATCHES } from "../../audio/patches.ts";
import { audioOf, bedsOf, eventSound } from "../audio.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveEvent, DelveState, Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";
import { script } from "./scripted.ts";

const table = client.audio as GameAudio<Shape>;

describe("block world's sound", () => {
  it("is a table the shell plays", () => {
    expect(playable(client.audio)).toBe(true);
  });

  it("holds every sound of the cue table, on its bus, with its patch's takes, length and level", () => {
    expect(Object.keys(table.sounds).sort()).toEqual([...SOUNDS].sort());
    for (const id of SOUNDS) expect(table.sounds[id], id).toMatchObject({ bus: busOf(id), variants: PATCHES[id].variants, ms: PATCHES[id].ms, level: PATCHES[id].level });
  });

  // The page plays what the audio report measured: a take drawn by the table is the report's take of the same sound.
  it("draws each take as the audio report renders it", async () => {
    for (const id of ["hit.foe", "row.lay", "foe.fall"] as const) {
      const s = table.sounds[id]!;
      const peak = busOf(id) === "ui" ? -6 : -3;
      for (let v = 0; v < s.variants; v++) {
        const report = await renderPatch(id, PATCHES[id], v, peak);
        const page = await renderPatch(id, { ms: s.ms, level: s.level, draw: (synth) => s.draw(synth.ctx, v) }, v, peak);
        expect(Array.from(page), `${id}.${v}`).toEqual(Array.from(report));
      }
    }
  });

  it("answers every event of a fight's Works, its own row events among them, without throwing", () => {
    const frame = script(null).frames.find((f) => f.id === "fight")!;
    let s = frame.save as DelveState;
    const seen = new Set<string>();
    const walk = (xs: readonly unknown[]): void => {
      for (const x of xs as readonly ({ readonly children: readonly unknown[] } | DelveEvent)[]) {
        if ("children" in x) walk(x.children);
        else {
          seen.add(x.e);
          expect(() => table.event!(x), x.e).not.toThrow();
        }
      }
    };
    for (let i = 0; i < 4 && s.inner.screen.screen === "encounter"; i++) {
      const hand = engine.observe(s).legal.find((l) => l.action.t === "lay");
      if (hand !== undefined) {
        const laid = engine.step(s, hand.key);
        if (laid.ok) {
          walk(laid.log);
          s = laid.state;
        }
      }
      const r = engine.step(s, KEY.work);
      if (!r.ok) break;
      walk(r.log);
      s = r.state;
    }
    expect(seen.has("row")).toBe(true);
    expect(seen.size).toBeGreaterThan(5);
  });

  // The shell plays the sound an event names, and a cue's beats only where it names none: a lay and a lift are the
  // client's own row events. A lift is heard by its own, and a lay by its beat, as the card lands (beats.tsx).
  it("hears a card lifted back by its row event, and one laid on a block or the row a Work empties by none", () => {
    expect(eventSound({ e: "row", row: [], card: 3, from: "hand", to: "block:1" })).toBeNull();
    expect(eventSound({ e: "row", row: [], card: 3, from: "block:1", to: "hand" })).toBe("row.lift");
    expect(eventSound({ e: "row", row: [], card: null, from: null, to: null })).toBeNull();
  });

  it("names a page's bed only where it is built, by the page, the act and a boss's fight", () => {
    const beds = bedsOf({ "../audio/built/meadow.webm": "/m.webm", "../audio/built/meadow.m4a": "/m.m4a", "../audio/built/boss.m4a": "/b.m4a" });
    expect(beds).toEqual({ meadow: { files: ["/m.webm", "/m.m4a"] }, boss: { files: ["/b.m4a"] } });
    const a = audioOf(beds);
    expect(a.bed("run", { act: 1, boss: false })).toBe("meadow");
    // The King's miners are drawn in the page, so they are there with a fight's music or without it.
    expect(a.bed("fight", { act: 1, boss: false })).toEqual(["meadow", "miners.far"]);
    expect(a.bed("fight", { act: 3, boss: true })).toBe("boss");
    expect(a.bed("fight", { act: 2, boss: false })).toBe("miners.far");
    expect(a.bed("run", { act: 2, boss: false })).toBeNull();
    expect(a.bed("title", { act: null, boss: false })).toBeNull();
  });
});

// Ask G5-shell-credits (harness HV-c): the shell draws a game's `words.credits` on its credits page, reached from the
// title, and the client gave none, so CREDITS was on no page of block world.
describe("block world's credits", () => {
  it("credit every bed on the shell's credits page, its title, author and licence, linked to its page", () => {
    const lines = (client.words.credits ?? []).flatMap((p) => p.lines);
    for (const b of BEDS) {
      const line = lines.find((l) => l.line.includes(`"${b.title}"`) && l.line.includes(b.author));
      expect(line, b.id).toBeDefined();
      expect(line!.page, b.id).toBe(b.evidence);
    }
  });
});

// ADDENDUM-15 item 2 (2026-12-20): the Mac's browser check of the hosted b5251c643 found the title fetching all six
// beds (about 8.6 MB) on its first press, and dropping most once a run started; the build before fetched the one that
// played. The shell made every file bed's element on the press that unlocks sound (1cea6218f, for iOS), and a browser
// fetches a bed's file as its element is made (`new Audio(url)`, preload "auto"). Each bed's file is asked for here as
// the shell's recording world makes its element.
describe("the beds block world asks the browser for", () => {
  const BUILT = Object.fromEntries(BEDS.flatMap((b) => [`../audio/built/${b.id}.webm`, `../audio/built/${b.id}.m4a`].map((p) => [p, `/assets/${p.slice(p.lastIndexOf("/") + 1)}`])));
  const heard = { ...client, audio: audioOf(bedsOf(BUILT)) };

  const flush = async () => {
    for (let i = 0; i < 20; i++) await Promise.resolve();
  };

  function title() {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: heard, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    const world = new RecordingWorld();
    let press: (() => void) | null = null;
    installAudio(store, world, (fn) => ((press = fn), () => undefined));
    const asked = () => world.elements.map((e) => e.src.slice(e.src.lastIndexOf("/") + 1, e.src.lastIndexOf(".")));
    return { store, world, press: () => press!(), asked };
  }

  it("hears a harder fight's room off the observation, and an event apart from the stall", () => {
    const frames = script(null).frames, at = (o: unknown) => heard.audio.at!(o as Parameters<NonNullable<typeof heard.audio.at>>[0]);
    const fight = engine.observe(frames.find((f) => f.id === "fight")!.save as DelveState), harder = Object.values(game.content.cases).find((c) => c.tier === "elite")!;
    const screen = fight.inner.screen as Extract<typeof fight.inner.screen, { readonly view: "encounter" }>;
    expect(at(fight)).toMatchObject({ boss: false, hard: false, event: false });
    expect(at({ ...fight, inner: { ...fight.inner, screen: { ...screen, case: { id: harder.id, name: harder.name } } } })).toMatchObject({ hard: true });
    expect(at({ ...fight, event: {} })).toMatchObject({ event: true });
  });

  it("asks for no bed before the first press, the title's alone on it, and the run's when a run starts", async () => {
    const p = title();
    expect(p.store.getSnapshot().shell.screen).toBe("title");
    expect(p.asked()).toEqual([]);
    p.press();
    await flush();
    expect(p.asked()).toEqual(["home"]);
    expect(p.world.bedsHeard()).toEqual(["/assets/home.webm"]);
    // The run starts: its first page plays its act's bed, which is asked for then, and no other.
    p.store.newRun("regular", { seed: 1 });
    p.store.settleNow();
    for (let i = 0; i < 6 && !p.asked().includes("meadow"); i++) {
      p.store.send({ kind: "continue" });
      p.store.settleNow();
    }
    await flush();
    expect(p.asked()).toEqual(["home", "meadow"]);
    expect(p.world.bedsHeard()).toEqual(["/assets/meadow.webm"]);
  });

  it("plays the same element again when a bed comes back, and asks for no file twice", async () => {
    const p = title();
    p.press();
    p.store.newRun("regular", { seed: 1 });
    p.store.settleNow();
    for (let i = 0; i < 6 && !p.asked().includes("meadow"); i++) {
      p.store.send({ kind: "continue" });
      p.store.settleNow();
    }
    // A bed's file is asked for once the line before it is empty: nobody's track asks for none. One nobody has heard yet is let go with its page (packages/shell/src/audio/player.ts).
    await flush();
    p.store.toTitle();
    p.store.settleNow();
    await flush();
    expect(p.asked()).toEqual(["home", "meadow"]);
    expect(p.world.bedsHeard()).toEqual(["/assets/home.webm"]);
  });

  // A fight's last blow ends its music, and the page after it asks for the same bed: what is over stays over while it is asked for, so the act would have gone on in silence.
  it("begins the act's music again on the page after a fight, whose last blow ended it", async () => {
    const p = title();
    p.press();
    p.store.newRun("regular", { seed: 1 });
    p.store.settleNow();
    for (let i = 0; i < 6 && !p.asked().includes("meadow"); i++) {
      p.store.send({ kind: "continue" });
      p.store.settleNow();
    }
    await flush();
    endMusic();
    expect(p.world.bedsHeard()).toEqual([]);
    heard.audio.page!("fight", "reward", null, null);
    await flush();
    expect(p.world.bedsHeard()).toEqual(["/assets/meadow.webm"]);
  });
});
