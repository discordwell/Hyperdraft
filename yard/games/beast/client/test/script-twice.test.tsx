// The last room's script played through on the page, by the engine, the replay and the page's own clock together, and then
// once more without a reload: what the second play shows is what the first did.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/script-twice.test.tsx

import { act, createElement } from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import type { Delivered, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { FIGHT_TURNS, ON_ENTER, SCRIPT } from "../../content/act3/script.ts";
import { GATE_DECKS } from "../../content/gate-decks.ts";
import { game } from "../../content/index.ts";
import { edit, putIn } from "../../test/helpers/cage-fixture.ts";
import { audio } from "../audio.ts";
import { BOSSES_LATER } from "../acts.ts";
import { DRESS } from "../dress.tsx";
import { beforeGate } from "../gate.ts";
import client from "../index.tsx";
import { ScriptOver } from "../script-stage.tsx";
import { CLOSE, NOTHING, STANDS } from "../script-lines.ts";
import { cutOf } from "../script-shots.ts";
import type { BeastState, Model, Shape } from "../shape.tsx";
import { HERO } from "../shape.tsx";
import { stanced } from "../skin/foe-acts.ts";
import { lidNow, lidOf } from "../skin/lid.ts";
import { enterDown, mouthOf } from "../skin/saying.ts";
import { fightLayout, sceneWith, standing } from "../table.tsx";
import { openDocument } from "./small-dom.ts";

// `act` stands only in React's development half (vitest.config.ts draws with the other). Hoisted over the imports.
vi.hoisted(() => {
  process.env["NODE_ENV"] = "test";
});

const FRAME = 50;

const press = (s: BeastState, start: string): BeastState => {
  const e = client.engine;
  const r = e.step(s, e.legal(e.observe(s)).find((l) => (l.key as string).startsWith(start))!.key);
  if (!r.ok) throw new Error(r.reason);
  return r.state;
};

/** SCP-3125's part caught, the turn that shuts it in still to end, and he strong enough to stand through the script whatever hits him. */
function caughtPart(): BeastState {
  const caught = (s: BeastState): BeastState => edit(s, (es, c) => { es.run.hp = es.run.maxHp = 9999; for (const x of es.enc.enemies) putIn(es, c, x.uid); c.bars = 200; }, game) as BeastState;
  let s = press(caught(press(beforeGate(11, GATE_DECKS[0]!) as BeastState, "travel:")), "endTurn:press");
  s = press(caught(press(s, "endTurn:press")), "endTurn:press");
  return caught(press(s, "endTurn:enter"));
}

/** The script's seventh turn, with every spider in a cage that will not hold them. */
function cageBursts(from: BeastState): BeastState {
  let s = from;
  for (let turn = 1; turn < 8; turn++) s = press(s, "endTurn:press");
  return edit(s, (es, c) => { for (const x of es.enc.enemies) if (x.enemy === BOSSES_LATER.enemies.spider) putIn(es, c, x.uid); c.bars = 0; }, game) as BeastState;
}

/** What the script shows at a moment: its words, the lid, their mouths and the key, and the room as the stage is told to draw it. */
type Shown = { readonly turn: number; readonly at: number; readonly says: readonly string[]; readonly lid: string; readonly key: number; readonly mouths: number; readonly room: string; readonly sounds: readonly string[] };
type Heard = { readonly turn: number; readonly at: number; readonly event: GameEvent };

const box = boxFor({ w: 1728, h: 934 }, "desk");
if (!box.ok) throw new Error("no box");

describe("the last room's script, played through", () => {
  const from = caughtPart();
  let page!: { readonly play: (hurries?: boolean, start?: BeastState, first?: number) => Promise<{ readonly shown: readonly Shown[]; readonly heard: readonly Heard[] }> };
  let first!: Awaited<ReturnType<typeof page.play>>;

  beforeAll(async () => {
    const at = openDocument();
    const { createRoot } = await import("react-dom/client");
    const clock = new ManualClock();
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: createReplayer });
    const root = createRoot(at as never);
    const draw = (): Promise<void> =>
      act(async () => {
        const m = store.getSnapshot().model as Model, l = fightLayout(DRESS, m, box.box);
        if (l === null) return root.render(null);
        const cut = cutOf(m, l.stage, l.stands.get(HERO), undefined);
        const things = standing(m).map((x) => ({ uid: x.uid, enemy: x.enemy }));
        root.render(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(ScriptOver, { m, cut, l, things, room: l.window })));
      });
    const play = async (hurries = false, start = from, opens = 1) => {
      const shown: Shown[] = [], heard: Heard[] = [];
      let turn = 0, began = clock.now();
      const stop = store.replayer.subscribe((d: Delivered<Shape["event"]>) => {
        if (d.cue.t === "event") heard.push({ turn, at: clock.now() - began, event: d.cue.event as unknown as GameEvent });
      });
      /** The machine's own line is on the page and not whole yet. */
      const typing = (t: number): boolean => at.having("data-by").some((x) => x.attributes.get("data-by") === "terminal" && !x.textContent.includes(SCRIPT[t]!.at(-1)!.text));
      let last: Model | null = null;
      const look = (): void => {
        const m = store.getSnapshot().model as Model;
        const sounds = last === null ? [] : [audio.model!(last as never, m as never) ?? []].flat().map((x) => x.sound);
        last = m;
        shown.push({ sounds, turn, at: clock.now() - began, says: at.having("data-script-line").map((x) => x.textContent), lid: JSON.stringify(lidNow()), key: enterDown(), mouths: mouthOf("him", 1) + mouthOf("her", 1), room: JSON.stringify(sceneWith(DRESS)(m, box.box)) });
      };
      store.loadFixture(JSON.parse(JSON.stringify(start)) as BeastState);
      await draw();
      look();
      for (turn = opens; turn <= 8; turn++) {
        began = clock.now();
        store.send({ kind: "act", key: "endTurn:press" as never });
        // Its lines go on beside his cards once the replay is done, and are over in ten seconds.
        for (let rest = 0; store.replayer.busy() || rest < 10_000; rest += store.replayer.busy() ? 0 : FRAME) {
          await draw();
          look();
          if (hurries && typing(turn)) store.send({ kind: "skip" });
          await act(async () => clock.advance(FRAME));
        }
      }
      stop();
      return { shown, heard };
    };
    page = { play };
    first = await play();
  }, 300_000);

  /** When the first of a turn's events of a kind is told. */
  const when = (heard: readonly Heard[], turn: number, is: (e: GameEvent) => boolean): number => heard.find((x) => x.turn === turn && is(x.event))!.at;
  const line = (turn: number): string => SCRIPT[turn]!.at(-1)!.text;

  it("shows each line whole, and never what is only done", () => {
    const said = new Set(first.shown.flatMap((x) => x.says));
    for (const l of Object.values(SCRIPT).flat()) expect([...said], l.text).toContain(l.text);
    expect([...said].join("\n")).not.toContain(ON_ENTER);
  });

  // Regression (2026-12-23): the machine's lines stood whole for 0.8 s, while a spider landed and his cards were dealt.
  it("has the machine's line of each fight turn stand whole for two seconds before its spider comes in, and the cards after that", () => {
    for (const turn of FIGHT_TURNS) {
      const from = first.shown.find((x) => x.turn === turn && x.says.includes(line(turn)))!.at;
      const lands = when(first.heard, turn, (e) => e.e === "arrived");
      expect(lands - from, `T${turn}`).toBeGreaterThanOrEqual(STANDS);
      expect(first.heard.filter((x) => x.turn === turn && x.at > from && x.at < lands), `T${turn}`).toEqual([]);
      const dealt = first.heard.filter((x) => x.turn === turn && x.event.e === "cardMoved" && x.at > from);
      expect(dealt.length, `T${turn}`).toBeGreaterThan(0);
      expect(dealt[0]!.at, `T${turn}`).toBeGreaterThan(lands);
    }
  });

  // Regression (the last fight, filmed whole, 2026-12-23): they stood whole in the room it came back to, and were all half gone at
  // once, unheard, when his hand had been dealt; and still were where they had just burst out of the cage.
  it("has the spiders thin as the close is over, heard once, and before his hand is dealt, also where they have just burst out", async () => {
    const burst = await page.play(false, cageBursts(from), 8);
    expect(burst.heard.some((x) => x.event.e === "mech" && x.event.ev === "burst")).toBe(true);
    for (const { shown, heard } of [first, burst]) {
      const at8 = shown.filter((x) => x.turn === 8), thin = stanced("", "thins");
      const closes = when(heard, 8, (e) => e.e === "mech" && e.ev === "script");
      const begins = at8.find((x) => x.room.includes(thin))!.at;
      expect(begins).toBeGreaterThan(closes + CLOSE.down + NOTHING - FRAME);
      expect(begins).toBeLessThanOrEqual(when(heard, 8, (e) => e.e === "cardMoved" && e.to === "hand") + FRAME);
      expect(shown.filter((x) => x.sounds.includes("spider.gone")).map((x) => [x.turn, x.at])).toEqual([[8, begins]]);
    }
  });

  it("goes on at once where he presses while a line is typed, with the line whole", async () => {
    const { shown, heard } = await page.play(true);
    for (const turn of FIGHT_TURNS) {
      const lands = when(heard, turn, (e) => e.e === "arrived");
      expect(lands, `T${turn}`).toBeLessThan(when(first.heard, turn, (e) => e.e === "arrived") - STANDS);
      expect(shown.find((x) => x.turn === turn && x.at > lands)!.says, `T${turn}`).toContain(line(turn));
    }
  });

  // Regression (2026-12-23): played a second time without a reload, the laptop opened on the camera's dialog, the last page
  // of the script before.
  it("shows the same again when it is played a second time on the same page", async () => {
    expect(JSON.parse(first.shown[0]!.lid)).toEqual(lidOf(0));
    const again = await page.play();
    expect(again.shown).toEqual(first.shown);
  });
});
