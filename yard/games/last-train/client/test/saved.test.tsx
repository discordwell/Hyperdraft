// A run saved by one build and opened by the next (packages/shell/src/game.ts `openEnvelope`). Regression (the lead of
// the harness, 2026-12-22): Last Train had no `migrateSave`, so every new build refused the run its player was in the
// middle of, several times a day. The runs in saves/ are ones the build of 22 December 2026 (f66d3a9a5) wrote in a
// browser, played by mouse: a later build must go on with them, so they stay as they were written. The older ones are of
// that day's 18:00 (the trunk at 4ceb03594), whose engine played runs by random steps, its player's health kept full; the
// grown ones are written the same way by the build of that night (15a980d6e), before its cards and foes had the numbers
// they have now: they stand in Act 2, on the map, in a fight and at the Cash Cow's.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Envelope } from "../../../../packages/shell/src/game.ts";
import { openEnvelope } from "../../../../packages/shell/src/game.ts";
import { memoryStore, readSlot, writeSlot } from "../../../../packages/shell/src/session/save.ts";
import { expectOf } from "../../../../packages/shell/src/session/session.ts";
import type { Lay, TrainRun, TrainState } from "../../mechanics/types.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { client } from "../index.tsx";
import type { LtState, Shape } from "../shape.tsx";

const { engine } = client;
const now = expectOf(client);

type Saved = Envelope<Shape>;
/** The run as that build left it, under a content hash no build has. */
function left(name: string, change: (s: LtState) => LtState = (s) => s): string {
  const e = JSON.parse(readFileSync(new URL(`saves/${name}.json`, import.meta.url), "utf8")) as Saved;
  const old = (s: LtState): LtState => change({ ...s, inner: { ...s.inner, contentHash: "an-earlier-build" } });
  return JSON.stringify({ ...e, contentHash: "an-earlier-build", state: old(e.state), undo: e.undo === null ? null : { ...e.undo, base: old(e.undo.base) } });
}

/** The cards laid in the fight a state stands in, as the page of that day kept them. */
const laidOn = ({ inner: { screen } }: LtState): Lay[] => (screen.screen === "encounter" ? (screen.enc.mech![TRAIN] as unknown as TrainState).laid.map(({ card, flatcar }) => ({ card, flatcar })) : []);

/** Plays a fight on to its end as a quick hand does: every card that can be laid is laid, else played, and the turn ended; and the screen it comes to. */
function foughtOut(state: LtState): string {
  let s = state;
  for (let n = 0; n < 600; n++) {
    if (s.inner.screen.screen !== "encounter") return s.inner.screen.screen;
    const keys = engine.legal(engine.observe(s)).map((l) => String(l.key));
    const key = ["lay:", "play:", "choose", "done", "endTurn:"].map((k) => keys.find((x) => x.startsWith(k) && !/:(hb|wo)$/.test(x))).find((k) => k !== undefined) ?? keys[0]!;
    const r = engine.step(s, key as never);
    if (!r.ok) throw new Error(`${key}: ${r.reason}`);
    s = r.state;
  }
  throw new Error("the fight did not end");
}

describe("a run an earlier build saved", () => {
  it.each([["map", "board"], ["cards", "reward"], ["fight", "encounter"], ["burnt", "encounter"], ["older-fight-1", "encounter"], ["older-fight-2", "encounter"], ["older-fight-3", "encounter"], ["older-off-duty", "study"], ["grown-map", "board"], ["grown-fight", "encounter"], ["grown-shop", "fence"]])("is opened where it stands: %s", (name, screen) => {
    const o = openEnvelope<Shape>(left(name), now);
    expect(o.kind).toBe("ok");
    if (o.kind !== "ok") return;
    const { state, undo } = o.envelope;
    const was = JSON.parse(left(name)) as Saved;
    expect(state.inner.screen.screen).toBe(screen);
    expect(state.inner.run.deck).toEqual(was.state.inner.run.deck);
    // A build before the fight held them kept the cards laid beside it.
    expect(laidOn(state)).toEqual((was.state as unknown as { readonly lays?: readonly Lay[] }).lays ?? laidOn(was.state));
    expect(undo?.keys).toEqual(was.undo?.keys);
    // It is played on, and is this build's own from then on.
    const next = engine.legal(engine.observe(state))[0]!;
    expect(engine.step(state, next.key).ok).toBe(true);
    const store = memoryStore();
    writeSlot(store, o.envelope);
    expect(readSlot(store, { ...now, migrateSave: () => null }).kind).toBe("ok");
  });

  // The grown game keeps more of a fight (2026-12-22): a fight begun before it is fought to its end in it.
  it.each(["fight", "burnt", "older-fight-1", "older-fight-2", "older-fight-3", "grown-fight"])("is fought to the end of the fight it stands in: %s", (name) => {
    const o = openEnvelope<Shape>(left(name), now);
    if (o.kind !== "ok") throw new Error(o.kind);
    expect(["reward", "ended", "board", "over"]).toContain(foughtOut(o.envelope.state));
  });

  // Three Berths are one fitting now, and a rider does what the Headlamp did; the Devil's offer is an Unknown stop.
  it("takes the fittings and the stops that have another name by the one they have now", () => {
    const old = left("older-fight-2", (s) => {
      const { run } = s.inner;
      const uid = Number(Object.keys(run.deck)[0]);
      return { ...s, inner: { ...s.inner, run: { ...run, relics: ["berth_2", "headlamp", ...run.relics] as never, mech: { ...run.mech, [TRAIN]: { ...(run.mech as Record<string, object>)[TRAIN], berths: { berth_2: uid } } as never } } } };
    });
    const o = openEnvelope<Shape>(old, now);
    if (o.kind !== "ok") throw new Error(o.kind);
    const { run } = o.envelope.state.inner;
    const train = (run.mech as unknown as Record<string, TrainRun>)[TRAIN]!;
    expect(run.relics).toEqual(["first_class_berth", "spark_arrestor", "asbestos_gloves"]);
    expect(Object.keys(train.berths)).toEqual(["berth_2"]);
    expect(train.riders).toEqual(["lamplighter"]);
    expect(run.map!.stops.map((x) => x.kind)).not.toContain("deal");
    expect(run.map!.stops.filter((x) => x.kind === "unknown").length).toBe(1);
  });

  it("opens at a shop and at a choice of fittings that held one there is no more: another stands there at its price", () => {
    const shelf = (relic: string, price: number): object => ({ relic, price, sold: false });
    const at = (screen: object): LtState["inner"]["screen"] => {
      const o = openEnvelope<Shape>(left("map", (s) => ({ ...s, inner: { ...s.inner, screen: screen as never } })), now);
      if (o.kind !== "ok") throw new Error(o.kind);
      return o.envelope.state.inner.screen;
    };
    expect(at({ screen: "fence", stock: { cards: [], relics: [shelf("flying_switch", 220), shelf("headlamp", 150)], removalPrice: 75, removalUsed: false } })).toMatchObject({
      stock: { relics: [shelf("flying_switch", 220), shelf("big_stack", 150)] },
    });
    expect(at({ screen: "reward", queue: [{ choice: "prizeRelic", options: ["ash_pan", "headlamp"] }], later: [], followUps: [], bossClosed: false })).toMatchObject({ queue: [{ options: ["ash_pan", "big_stack"] }] });
  });

  // 2026-12-23: the act's own card is gone. A run saved while one stood opens on what comes after it, and not on a page with no picture.
  it("opens without the card an act had of its own", () => {
    const talk = { panel: "a1-close/1", lines: [{ who: "devil", says: "Evening." }] };
    const o = openEnvelope<Shape>(left("map", (s) => ({ ...s, seam: [{ panel: "act/2", lines: [] }, talk] as unknown as LtState["seam"] })), now);
    expect(o.kind).toBe("ok");
    if (o.kind === "ok") expect(o.envelope.state.seam).toEqual([talk]);
  });

  it("is refused, and not half opened, when it holds a card this build has not", () => {
    const gone = left("map", (s) => ({ ...s, inner: { ...s.inner, run: { ...s.inner.run, deck: Object.fromEntries(Object.entries(s.inner.run.deck).map(([k, c]) => [k, { ...c, card: "gone" }])) as never } } }));
    expect(openEnvelope(gone, now).kind).toBe("stale");
  });
});
