// A lost dare's forfeit is never read as a foe's blow (his last fight, filmed whole, 2026-12-23: he lost 7 health just as
// SCP-3125 was shut in, and it looked as if SCP-3125 had struck him): the dare's sign breaks, and the loss goes from there to him.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/forfeit.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Laid } from "../../../../packages/shell/src/stage/timeline.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Delivered, GameShape, MotionLevel } from "../../../../packages/shell/src/game.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { GATE_DECKS } from "../../content/gate-decks.ts";
import { game } from "../../content/index.ts";
import { edit, putIn } from "../../test/helpers/cage-fixture.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { FORFEIT } from "../beats.tsx";
import { DareChips } from "../cage.tsx";
import { beforeGate } from "../gate.ts";
import client from "../index.tsx";
import type { BeastEvent, BeastState, DareView, Shape } from "../shape.tsx";
import { HERO } from "../shape.tsx";
import { toldAfter } from "../slice.tsx";

const e = client.engine;
function press(s: BeastState, start: string, level: MotionLevel = "light"): { readonly to: BeastState; readonly laid: readonly Laid<Shape>[] } {
  const r = e.step(s, e.legal(e.observe(s)).find((l) => (l.key as string).startsWith(start))!.key);
  if (!r.ok) throw new Error(r.reason);
  const [before, obs] = [e.observe(s), e.observe(r.state)];
  return { to: r.state, laid: layoutReplay<Shape>(e.present(s), { shown: e.shown(r.log, before, obs), panels: [] }, { engine: e, cues: client.cues, obs, before, timing: { level, reach: () => 0 } }, "normal").cues };
}
const caught = (s: BeastState, who: string | null = null): BeastState => edit(s, (es, c) => { for (const x of es.enc.enemies) if (who === null || (x.enemy as string) === who) putIn(es, c, x.uid); c.bars = 200; }, game) as BeastState;
/** A dare on nine heads is open, which the door that shuts on fewer loses for 7. */
const dared = (s: BeastState): BeastState => edit(s, (es) => { (es.enc.mech!["dare"] as unknown as { open: unknown[] }).open.push({ bet: 9, forfeit: 7, pays: 45, card: "beast_last_to_leave", from: 0 }); }, game) as BeastState;

const gate = press(beforeGate(11, GATE_DECKS[0]!) as BeastState, "travel:").to;
const yard = press(press(caught(gate), "endTurn:press").to, "endTurn:press").to;
const room = press(press(caught(yard, "beast_a3_gate_two"), "endTurn:press").to, "endTurn:enter").to;
const FIGHTS = {
  "SCP-3125's room": dared(caught(room, "beast_a3_scp_3125")),
  "an ordinary fight": dared(foeFight([{ key: "moth", in: true as const }, "guard"], ["duck"], { bars: 60 }).s as unknown as BeastState),
};

const eventOf = (c: Laid<Shape>): BeastEvent | null => (c.cue.t === "event" ? c.cue.event : null);
const isDare = (ev: string) => (c: Laid<Shape>): boolean => { const x = eventOf(c); return x?.e === "mech" && x.by === "dare" && x.ev === ev; };
const heard = (cs: readonly Laid<Shape>[]): readonly string[] => cs.flatMap((c) => c.beats.flatMap((b) => (b.beat === "sound" ? [b.sound as string] : [])));

describe("the forfeit of a lost dare", () => {
  it.each(Object.entries(FIGHTS))("waits until the caging is over, and is no blow: %s", (_, s) => {
    const { laid } = press(s, "endTurn:press");
    const at = laid.findIndex(isDare("forfeit")), forfeit = laid[at]!;
    const cell = laid.findIndex((c) => { const x = eventOf(c); return x?.e === "defeated" && x.caged === true; });
    expect(cell).toBeGreaterThan(-1);
    // All that is shown of the caging, and of who comes in after it, up to the dare's own word.
    const caging = laid.slice(cell, laid.findIndex(isDare("lost"))).filter((c) => c.beats.length > 0);
    expect(forfeit.at).toBeGreaterThanOrEqual(Math.max(...caging.map((c) => c.at + c.dur)));
    // Then nothing strikes him: his health falls once the loss has come to him from the dare's sign, to the dare's own sound.
    const lands = laid.slice(at + 1).find((c) => eventOf(c)?.e === "hit")!, falls = laid.slice(at + 1).find((c) => eventOf(c)?.e === "hp")!;
    expect(eventOf(lands)).toMatchObject({ amount: 7, attack: false });
    expect([lands.at - forfeit.at, falls.at - forfeit.at]).toEqual([540, 540]);
    expect(lands.beats.some((b) => b.beat === "hit")).toBe(false);
    expect(heard([lands])).toEqual(["dare.forfeit"]);
    // On its way it is the sign that is heard, as its halves part, and not the bonk twice over.
    expect(forfeit.beats.filter((b) => b.beat === "sound")).toEqual([{ beat: "sound", sound: "dare.snaps", after: FORFEIT.snaps, instead: true }]);
    // And the turn is hardly longer for it.
    expect(lands.at + lands.dur - forfeit.at).toBeLessThan(635 + 500);
  });

  it("with motion off still says its number on him, to the dare's sound", () => {
    const { laid } = press(FIGHTS["an ordinary fight"], "endTurn:press", "off");
    const lands = laid.slice(laid.findIndex(isDare("forfeit")) + 1).find((c) => eventOf(c)?.e === "hit")!;
    expect(lands.beats.filter((b) => b.beat === "hit")).toEqual([{ beat: "hit", who: HERO, amount: 7, blocked: false, by: null }]);
    expect(heard([lands])).toEqual(["dare.forfeit"]);
  });

  it("breaks the sign of the dare it is for, the ones due before it first", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.loadFixture(JSON.parse(JSON.stringify(gate)) as BeastState);
    const cue = (ev: string, n: number) => ({ cue: { t: "event", event: { e: "mech", by: "dare", ev, n } } }) as unknown as Delivered<BeastEvent>;
    // One due already, and of the two open the first is met.
    const dare = { open: [{ bet: 1, forfeit: 5, pays: 5, now: "open" }, { bet: 9, forfeit: 7, pays: 45, now: "open" }], due: [3], mat: false } as unknown as DareView;
    let told = toldAfter(toldAfter(null, cue("won", 5)), cue("lost", 7));
    const signs = (): readonly string[] => {
      const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(DareChips, { dare, things: [], owed: [], box: { x: 0, y: 0, w: 300, h: 30 }, told: told?.dares ?? [], landed: told?.forfeits?.length ?? 0 })));
      return [...page.matchAll(/data-dare-broken="(\w*)"|data-dare="(\d)"|data-forfeit="due"/g)].map((x) => x[1] ?? (x[2] === undefined ? "due" : `dare ${x[2]}`));
    };
    expect(signs()).toEqual(["dare 0", "dare 1", "due"]);
    told = toldAfter(told, cue("forfeit", 3));
    expect(signs()).toEqual(["dare 0", "dare 1", "now", "due", "due"]);
    told = toldAfter(told, cue("forfeit", 7));
    expect(told?.forfeits).toEqual([3, 7]);
    expect(signs()).toEqual(["dare 0", "now", "dare 1", "dare 1", "", "due"]);
  });
});
