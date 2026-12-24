// The client's sound as the shell plays it (audio.ts; L47, LN202): a table the shell can play, every sound of the cue
// table drawn, and the beds chosen where the run stands on the client's own frames, the later acts among them.
// The table's own rules are audio/audio.test.ts's; the page heard is the gate's `audio.heard`. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/audio.test.tsx

import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import { playable } from "../../../../packages/shell/src/game.ts";
import { encounterTag } from "../../../../packages/shell/src/page.ts";
import { installAudio } from "../../../../packages/shell/src/audio/install.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { RecordingWorld } from "../../../../packages/shell/node/audio-world.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { BEDS } from "../../audio/beds.ts";
import { SOUNDS, bedFor } from "../../audio/cues.ts";
import { game } from "../../content/index.ts";
import { audio, audioOf, bedAt, bedsOf } from "../audio.ts";
import { BOSSES_LATER } from "../acts.ts";
import client from "../index.tsx";
import type { BeastObs, Model, Shape } from "../shape.tsx";
import { script } from "./scripted.ts";

const arrived = (def: string): GameEvent => ({ e: "arrived", enemy: 7, def, hp: 30, cast: null, from: null }) as unknown as GameEvent;

/** The observation of each scripted frame tagged as the fight of `caseId`. */
const fightsOf = (caseId: string): readonly BeastObs[] =>
  script().frames
    .filter((f) => f.tags.includes(encounterTag(caseId)))
    .map((f) => client.engine.observe(f.save as never))
    .filter((o) => o.screen.view === "encounter");

describe("the client's sound", () => {
  it("is a table the shell plays, drawing every sound of the cue table", () => {
    expect(playable(client.audio)).toBe(true);
    expect(client.audio).toBe(audio);
    expect(Object.keys(audio.sounds).sort()).toEqual([...SOUNDS].sort());
  });

  it("hears the later acts' bosses come in as bosses", () => {
    expect(audio.event!(arrived(BOSSES_LATER.enemies.director))).toBe("thing.arrive.boss");
    // It does not come in: he goes into its room, which is what its arrival is heard as, and a boss's sound is on the beat it unfolds on (beats.tsx; beats.test.tsx).
    expect(audio.event!(arrived(BOSSES_LATER.enemies.scp3125))).toBe("room.takes");
  });

  it("lays the bosses' bed under Act 1's and Act 2's boss fights and the gate's under the last, read off the client's own frames", () => {
    const at = (caseId: string) => fightsOf(caseId).map((o) => { const { act, boss } = bedAt(o); return { act, boss, bed: bedFor("fight", bedAt(o)) }; });
    const counting = at(game.content.acts[0].boss.fallback);
    const director = at(BOSSES_LATER.cases.director);
    const gate = at(BOSSES_LATER.cases.gate);
    for (const [name, got] of [["the Counting Man", counting], ["the Director", director], ["the gate", gate]] as const) expect(got.length, name).toBeGreaterThan(0);
    expect(new Set(counting.map((x) => JSON.stringify(x)))).toEqual(new Set([JSON.stringify({ act: 1, boss: true, bed: "boss" })]));
    expect(new Set(director.map((x) => JSON.stringify(x)))).toEqual(new Set([JSON.stringify({ act: 2, boss: true, bed: "boss" })]));
    expect(new Set(gate.map((x) => JSON.stringify(x)))).toEqual(new Set([JSON.stringify({ act: 3, boss: true, bed: "gate" })]));
  });

  // Regression (2026-12-24): the Yard's bed played already under the picture that closes the Offices.
  it("keeps an act's bed under its closing, and has the next act's from that act's own first page", () => {
    const o = fightsOf(BOSSES_LATER.cases.gate)[0]!, picture = { picture: "scene/a2-close", lines: [] };
    const seam = { ended: 2, began: 3, name: "The Yard", closing: 2, pictures: [picture, picture, picture] };
    expect([0, 1, 2, 3].map((scene) => audio.at!(o, { seam, scene } as never).act)).toEqual([2, 2, 3, 3]);
  });

  // The quiet after a boss, as Delve!'s has it (2026-12-24, as asked): the fight's music ends with the door that shuts on him and is
  // not back while his fight stands there. After any other fight the hall's hum comes back, low, as he turns to the lens.
  it("ends a boss's music with the door that wins, and has none of it back while his fight stands there", () => {
    const hushed = (before: BeastObs, won: boolean) => {
      const m = { shell: { settings: { speed: "normal" } }, told: won ? { won } : null, obs: null, shown: null, won: { shown: before }, view: { encounter: { caged: [{ uid: 1 }] } } } as unknown as Model;
      return audio.hush!("fight", null, m);
    };
    const inCase = (caseId: string) => fightsOf(caseId).filter((o) => o.screen.view === "encounter" && (o.screen.caged ?? []).length === 0);
    const of = [game.content.acts[0].boss.fallback as string, BOSSES_LATER.cases.director as string].flatMap(inCase);
    expect(of.length).toBeGreaterThan(1);
    for (const o of of) expect([hushed(o, false), hushed(o, true)]).toEqual([80, 80]);
    const [moths] = inCase("beast_moths");
    expect([hushed(moths!, false), hushed(moths!, true)]).toEqual([20, 6]);
  });
});

// LN673 (the Mac's browser check of the hosted build, 2026-12-20): the first press downloaded all seven beds, about
// 15 MB. The shell makes every file bed's element on the press that unlocks sound unless the game's beds load as they
// are wanted (`GameAudio.loads`, block world's since ADDENDUM-15 item 2), and a browser fetches a bed's file as its
// element is made. Each bed's file is asked for here as the shell's recording world makes its element.
describe("the beds the Beast asks the browser for", () => {
  const BUILT = Object.fromEntries(BEDS.flatMap((b) => [`../audio/built/${b.file}.webm`, `../audio/built/${b.file}.m4a`].map((p) => [p, `/assets/${p.slice(p.lastIndexOf("/") + 1)}`])));
  const heard = { ...client, audio: audioOf(bedsOf(BUILT)) };
  const DEEP = BEDS.find((b) => b.id === "deep-cells")!.file;

  // A machine that built a bed before its recipe changed has the old file still: it plays the new one or none.
  it("are those built as they are made now, and never an older build's file", () => {
    expect(bedsOf({ "../audio/built/deep-cells.webm": "/assets/old.webm" })).toEqual({});
    expect(Object.keys(bedsOf(BUILT)).sort()).toEqual(BEDS.map((b) => b.id).sort());
  });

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

  /** A run started and gone on through its first pages until its act's bed is asked for. */
  function intoRun(p: ReturnType<typeof title>) {
    p.store.newRun("regular", { seed: 1 });
    p.store.settleNow();
    for (let i = 0; i < 12 && !p.asked().includes(DEEP); i++) {
      p.store.send({ kind: "continue" });
      p.store.settleNow();
    }
  }

  // Asked for so (2026-12-23): on a first visit the first fight had no music for 4.5 s. The title begins the runs (2026-12-24).
  it("asks for no bed before the first press, then for the title's and after it for the first fight's, and for no other", async () => {
    const p = title();
    expect(p.store.getSnapshot().shell.screen).toBe("title");
    expect(p.asked()).toEqual([]);
    p.press();
    await flush();
    expect(p.asked()).toEqual(["cell", DEEP]);
    expect(p.world.bedsHeard()).toEqual(["/assets/cell.webm"]);
    intoRun(p);
    await flush();
    expect(p.asked()).toEqual(["cell", DEEP]);
    expect(p.world.bedsHeard()).toEqual([`/assets/${DEEP}.webm`]);
  });

  it("plays the same element again when a bed comes back, and asks for no file twice", async () => {
    const p = title();
    p.press();
    intoRun(p);
    p.store.toTitle();
    p.store.settleNow();
    await flush();
    expect(p.asked()).toEqual(["cell", DEEP]);
    expect(p.world.bedsHeard()).toEqual(["/assets/cell.webm"]);
  });
});
