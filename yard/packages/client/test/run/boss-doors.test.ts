// The doors to the bosses (src/run/boss-doors.ts; the owner, 2026-12-24): each case of a boss the acts list has one by
// its name, which opens on the morning of his day with what a run brings there on Hard, and the office's door goes to
// him; his first turn can be played; and whatever is done there, to its end, the browser keeps what it kept, and the
// saved run goes on.

import { describe, expect, it } from "vitest";
import type { CardId, Condition, GameState } from "@yard/core";
import { bossesOf, casesOfBoss, runCondition } from "@yard/core";
import { noir } from "@yard/content-noir";
import { bossDoors, openAt, openDoor } from "../../src/run/boss-doors.ts";
import { BROUGHT } from "../../src/run/brought.ts";
import { INERT_MS, Store } from "../../src/shared/app/store.ts";
import { memoryStore } from "../../src/shared/session/save.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";

const doors = bossDoors(noir);
const caseOf = (s: GameState): string | null => (s.screen.screen === "encounter" ? s.screen.enc.caseId : null);

/** A page with a run in its slot, and what its browser keeps. */
function page(): { readonly store: Store; readonly clock: ManualClock; readonly kept: () => string; readonly named: (string | null)[]; readonly deal: (of: number) => void } {
  const clock = new ManualClock();
  const storage = memoryStore();
  let of = 1;
  const named: (string | null)[] = [];
  const store = new Store({ game: noir, clock, storage, strict: true, randomSeed: () => of, onStart: (name) => named.push(name) });
  store.setSettings({ speed: "instant" });
  store.newRun("hard");
  store.toTitle();
  return { store, clock, kept: () => JSON.stringify([...storage.data]), named, deal: (n) => void (of = n) };
}

/** What an end's page offers to go on with. */
const waysOn = (store: Store): string[] => ["again", "regular", "hard", "witness", "title"].filter((c) => tagsWith(render(store), { "data-control": c }).length > 0);

describe("the doors to the bosses", () => {
  it("are one for every case a boss is played as, each by a name of its own", () => {
    const all = noir.content.acts.flatMap((a) => bossesOf(a).flatMap(casesOfBoss));
    expect(new Set(doors.flatMap((d) => d.cases))).toEqual(new Set(all));
    expect(new Set(doors.map((d) => d.name)).size).toBe(doors.length);
    for (const d of doors) expect(d.name).toMatch(/^[a-z0-9]+$/);
  });

  it("lead to that case with whatever a run brings, by the flags and the kit that send a run there", () => {
    for (const d of doors)
      for (const [of, b] of BROUGHT[d.act]!.entries()) {
        const { state } = openDoor(noir, d, of);
        const at = `${d.name} with run ${of}`;
        expect(d.cases, at).toContain(caseOf(state));
        expect([state.run.difficulty, state.run.act, state.run.day, state.run.maxHp, Object.values(state.run.deck).filter((c) => c.lifetime !== "encounter" && c.lifetime !== "favor").length >= b.cards.split(" ").length], at).toEqual(["hard", d.act, noir.content.economy.daysPerAct, b.maxHp, true]);
        const when: readonly Condition[] = d.boss.variants.find((v) => v.case === caseOf(state))?.when ?? [];
        for (const c of when) expect(runCondition(noir, state.run, c), at).toBe(true);
        for (const id of b.cards.replaceAll("+", "").split(" ")) expect(noir.content.cards[id as CardId], `${at}: ${id}`).toBeDefined();
        for (const id of state.run.relics) expect(noir.content.relics[id], `${at}: ${id}`).toBeDefined();
        for (const id of state.run.flags) expect(noir.content.flags[id], `${at}: ${id}`).toBeDefined();
        for (const id of state.run.closed) expect(noir.content.cases[id], `${at}: ${id}`).toBeDefined();
      }
  });

  it("open in the office, whose door goes to him; his first turn is played; and lost or left, the browser keeps what it kept", async () => {
    await assets();
    const { store, clock, kept, named, deal } = page();
    const was = kept();
    const press = (key: string): string | null => {
      clock.advance(INERT_MS + 1);
      return store.press(key);
    };
    for (const [i, d] of doors.entries()) {
      deal(i);
      expect(openAt(store, d.name)).toBe(true);
      const s = store.getSnapshot();
      expect([s.screen, s.hub.at, s.mode, s.dayCase !== null], d.name).toEqual(["board", "office", "fixture", true]);
      expect(tagsWith(render(store), { "data-control": "day-case" }), d.name).toHaveLength(1);
      store.toDayCase();
      const fight = store.getSnapshot();
      expect([fight.screen, fight.encounter?.turn], d.name).toEqual(["encounter", 1]);
      expect(d.cases).toContain(fight.encounter!.case.id);
      expect(tagsWith(render(store), { "data-region": "end-turn" }), d.name).toHaveLength(1);
      const card = fight.obs!.legal.find((l) => l.action.t === "play");
      if (card !== undefined) expect(press(card.key), d.name).toBeNull();
      for (let k = 0; k < 9 && store.endTurnKey() === null; k++) expect(press(store.getSnapshot().obs!.legal[0]!.key), d.name).toBeNull();
      expect(press(store.endTurnKey()!), d.name).toBeNull();
      expect(kept(), d.name).toBe(was);
    }
    expect(named.filter((n) => n !== null)).toEqual(doors.map((d) => d.name));
    // Lost, it ends where a run does, on a page with its way back to the title, and is kept and counted nowhere.
    for (let k = 0; k < 400 && store.getSnapshot().screen === "encounter"; k++) expect(press(store.endTurnKey() ?? store.getSnapshot().obs!.legal[0]!.key)).toBeNull();
    expect(store.getSnapshot().screen).toBe("room9");
    expect(waysOn(store)).toEqual(["again", "title"]);
    expect(kept()).toBe(was);
    // From its end he goes to the door again, and no run begins over the one in the slot.
    store.again();
    expect([store.getSnapshot().mode, store.getSnapshot().screen]).toEqual(["fixture", "board"]);
    store.toTitle();
    expect([kept(), named.at(-1)]).toEqual([was, null]);
    expect(store.continueRun()).toBe(true);
    expect([store.getSnapshot().mode, store.getSnapshot().obs!.run.act, store.getSnapshot().obs!.run.day]).toEqual(["run", 1, 1]);
  });

  // REGULAR stood on the end's page, and opened the same boss on Hard again (looked at in the browser, 2026-12-24).
  it("end, won, on a page that offers what it does: the door again, or the title", async () => {
    await assets();
    const { store } = page();
    const door = doors.find((d) => d.act === noir.content.acts.length)!;
    const at = openDoor(noir, door, 0);
    const won: GameState = { ...at.state, screen: { screen: "over", result: "won" } };
    store.openStart({ name: door.name, open: () => ({ from: won, state: won, events: [] }) });
    expect(waysOn(store)).toEqual(["again", "title"]);
  });

  it("are not opened by a name that is none of theirs", () => {
    const { store } = page();
    expect(openAt(store, "nobody")).toBe(false);
    expect(store.getSnapshot().screen).toBe("title");
  });
});
