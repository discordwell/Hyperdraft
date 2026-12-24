// What the page shows is what happens, also while a card is in the air (a player's five cases on Hard, 2026-12-24): over
// the box that stops a man only the stop is shown, over the man himself only the blow. And what somebody does who comes
// in as the turn ends stands over his own shadow, not over the men at the door, and is said of as many as come.

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { GameState } from "@yard/core";
import { noir } from "@yard/content-noir";
import { dragOf } from "../../src/encounter/drag.ts";
import { encounterModel } from "../../src/encounter/model.ts";
import type { Zone } from "../../src/encounter/places.ts";
import { arriving, figuresFor, waysAt } from "../../src/encounter/ways.ts";
import { NOTES, comeNext } from "../../src/run/hub/notes.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { edit, enc as stateOf, end } from "../../../protocol/test/truth/helpers.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, enc, frameAt, phoneFrame, render, tagsWith } from "./helpers.ts";

function on(state: GameState): Store {
  const { store, clock } = testStore();
  store.load(new Session(noir, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
  clock.advance(400);
  return store;
}

/** Two fights whose man a card stops that is aimed at him when it is played: the sergeant's move is told a turn early, the bouncer's is this turn's, his second. */
const FIGHTS = {
  ahead: { fight: "the_raid_wagon_act2", card: "sweet_talk", who: "The Dry Squad Sergeant", when: "next" },
  answer: { fight: "last_call_at_the_gilded_bell", card: "rough_up", who: "Bouncer", when: "this" },
} as const;

const HAND = { x: 700, y: 700, w: 150, h: 210 };

/** The fight of `box` with that card held over `zone` of him. */
async function held(box: keyof typeof FIGHTS, zone: Zone): Promise<{ readonly markup: string; readonly uid: number }> {
  await assets();
  const { fight, card, who } = FIGHTS[box];
  const first = firstTurnState(noir, fight, { hard: true, day: 14, cards: Array<string>(12).fill(card) });
  const store = on(box === "ahead" ? first : end(noir, first));
  const { uid } = enc(store).enemies.find((e) => e.name === who)!;
  dragOf(store).set({ uid: enc(store).hand.find((h) => h.card === card)!.uid, from: "hand", x: 900, y: 300, took: HAND, home: HAND, zone, target: uid });
  return { markup: render(store), uid };
}

/** The chips of what he will do, from his row to the box behind them. */
const chipsOf = (markup: string, uid: number): string => ((row) => row.slice(0, row.indexOf("data-answer-of")))(markup.slice(markup.indexOf(`data-intent-of="${uid}"`)));

// The line from a card to the box reads where the box stands on the page.
beforeAll(() => void vi.stubGlobal("document", { querySelector: () => null, querySelectorAll: () => [] }));
afterAll(() => void vi.unstubAllGlobals());

describe("a card in the air that is aimed at a man and whose symbol stops him", () => {
  for (const box of ["ahead", "answer"] as const) {
    const { who, when } = FIGHTS[box];
    it(`over the box of ${when} turn's move shows the stop and nothing of the play: no status, no health falling, his ring open`, async () => {
      const { markup, uid } = await held(box, box);
      expect(tagsWith(markup, { "data-preview": "true" })).toEqual([]);
      expect(tagsWith(markup, { "data-aim-ring": String(uid) })).toHaveLength(1);
      expect(markup).not.toContain('data-aim-solid="true"');
      // His move is struck, and the words under the pointer say that he is stopped, not what he would have done. One who does
      // nothing this turn has the pause before it, which says that.
      const said = [...chipsOf(markup, uid).matchAll(/data-chip=/g)].length;
      expect(said).toBeGreaterThan(0);
      expect(chipsOf(markup, uid)).toContain("data-struck");
      expect(chipsOf(markup, uid).split(`aria-label="Stopped. ${who} does nothing ${when} turn."`).length - 1).toBe(said - (when === "next" ? 1 : 0));
    });

    it(`over the man himself shows the play on him, his move whole and his box not lit (${when} turn's move)`, async () => {
      const { markup, uid } = await held(box, "play");
      expect(tagsWith(markup, { "data-preview": "true" }).length).toBeGreaterThan(0);
      expect(tagsWith(markup, { "data-aim-ring": String(uid) })).toHaveLength(1);
      expect(tagsWith(markup, { "data-answer-of": String(uid) })[0]).toMatch(/dashed/);
      expect(markup).not.toContain('aria-label="Stopped.');
    });
  }
});

// Regression (played on Hard, 2026-12-24): the glass in Stumpy Regan's hand keeps him from nothing, and the page struck out his swing.
describe("a card in the air over the box of a man who makes his move all the same", () => {
  it("leaves his move whole, and says the doorman beside him is stopped, whose pause is not struck out", async () => {
    await assets();
    const store = on(end(noir, firstTurnState(noir, "mrs_abernathy_goes_in", { hard: true, day: 2, cards: Array<string>(12).fill("duck") })));
    const over = (who: string): string => {
      const { uid } = enc(store).enemies.find((e) => e.name === who)!;
      dragOf(store).set({ uid: enc(store).hand[0]!.uid, from: "hand", x: 900, y: 300, took: HAND, home: HAND, zone: "answer", target: uid });
      return render(store);
    };
    const regan = over("Stumpy Regan");
    expect(regan).not.toContain('aria-label="Stopped.');
    expect(chipsOf(regan, enc(store).enemies.find((e) => e.name === "Stumpy Regan")!.uid)).toContain('aria-label="Swings Wide');
    // Mrs. Abernathy's hatchet goes with the glass, and her own sign says so while the card is over his box.
    const hers = enc(store).enemies.find((e) => e.name === "Mrs. Abernathy")!.uid;
    dragOf(store).set(null);
    expect(chipsOf(render(store), hers)).toContain("14 damage to you");
    expect(chipsOf(regan, hers)).not.toContain("damage to you");
    const doorman = over("The Doorman");
    expect(doorman).toContain('aria-label="Stopped. The Doorman does nothing this turn."');
    expect(chipsOf(doorman, enc(store).enemies.find((e) => e.name === "The Doorman")!.uid)).not.toContain("data-struck");
  });
});

// Regression (played on Hard, 2026-12-24): at Dutch Albrecht's Funeral a sign said "Comes for You 4x3" and the chip in it "3×4".
it("says the hits of a move he may make instead as its chip has them, how many first", async () => {
  await assets();
  const markup = render(on(end(noir, firstTurnState(noir, "dutch_albrechts_funeral", { hard: true, day: 14 }))));
  const said = [...markup.matchAll(/data-second-of="\d+"[^>]*aria-label="([^"]*)"/g)].map((m) => m[1]!);
  expect(said.join("\n")).toMatch(/Comes for You 3×\d/);
  expect(said.join("\n")).not.toMatch(/\d+x\d+/);
});

// Regression (played on Hard, 2026-12-24): a card over the whole room showed the Exposed it leaves and no health falling,
// and a kick whose third blow went on to the next man said nothing of him.
describe("a card in the air shows the health it leaves everybody it hits", () => {
  for (const [what, card, least] of [["that names nobody", "roundhouse", 5], ["whose last blow goes on to the next man", "kick_him_when_down", 2]] as const) {
    it(`one ${what}`, async () => {
      await assets();
      const state = edit(end(noir, firstTurnState(noir, "dutch_albrechts_funeral", { hard: true, day: 14, cards: Array<string>(12).fill(card) })), (x) => void (stateOf(x).enemies[0]!.hp = 7));
      const store = on(state);
      const before = new Map(enc(store).enemies.map((e) => [e.uid as number, e.hp]));
      const { uid } = enc(store).hand.find((h) => h.card === card)!;
      const target = card === "roundhouse" ? null : enc(store).enemies[0]!.uid;
      dragOf(store).set({ uid, from: "hand", x: 900, y: 300, took: HAND, home: HAND, zone: "play", target });
      const said = new Map([...render(store).matchAll(/data-enemy-uid="(\d+)"(?:(?!data-enemy-uid).)*?data-hp-cut="(\d+)"/gs)].map((m) => [Number(m[1]), Number(m[2])]));
      const session = store.currentSession()!;
      session.act(`play:${uid}${target === null ? "" : `:e${target}`}`);
      const o = session.obs().screen;
      if (o.view !== "encounter") throw new Error("the case is over");
      const left = new Map([...before].map(([u]) => [u, o.enemies.find((e) => e.uid === u)?.hp ?? 0] as const).filter(([u, hp]) => hp !== before.get(u)));
      expect(left.size).toBe(least);
      expect(said).toEqual(left);
    });
  }
});

// Regression (a phone at the Molly B., 2026-12-24): with a card for one man raised, both men's health fell at once until one was
// picked, as if it hit both.
for (const [where, frame] of [["a desk", frameAt(1728, 934)], ["a phone", phoneFrame()]] as const)
  it(`leaves everybody's health standing under a raised card for one man on ${where}, with what it would do to each, and lets it fall on the one picked`, async () => {
    await assets();
    const store = on(firstTurnState(noir, "crates_off_the_molly_b", { day: 14, cards: Array<string>(12).fill("haymaker") }));
    const { uid } = enc(store).hand.find((h) => h.card === "haymaker")!;
    const plates = () => render(store, frame).split(/(?=data-enemy-uid=")/).slice(1);
    const bars = () => plates().map((x) => /role="img" aria-label="[^"]* HP [^"]*"[^>]*>.*?<\/span><\/span>/s.exec(x)![0].replace(/aria-label="[^"]*"/, ""));
    const said = (what: string) => plates().map((x) => new RegExp(`data-hp-${what}="(\\w+)"`).exec(x)?.[1] ?? null);
    // The crate that hangs over the first of them, until he is asked about.
    const ends = said("cut");
    expect(ends[0]).not.toBeNull();
    expect(said("could")).toEqual(enc(store).enemies.map(() => null));
    store.select(uid);
    expect(bars().filter((b) => b.includes("data-preview"))).toEqual([]);
    expect(said("cut")).toEqual([null, null]);
    const each = said("could").map(Number);
    expect(each).toHaveLength(2);
    enc(store).enemies.forEach((e, i) => expect(each[i]).toBeLessThan(e.hp));
    const him = enc(store).enemies[1]!.uid;
    store.aim(uid);
    store.setAimAt(him);
    expect(said("could")).toEqual([null, null]);
    expect(said("cut")).toEqual([ends[0], String(each[1])]);
  });

// Regression (Crates Off the Molly B., 2026-12-24): a blow held over the man under the hook showed the health the blow leaves
// him where the crate's had stood, and what the crate takes as the turn ends was gone until the card was let go.
it("shows over the man under the hook what the blow leaves him and what the crate does then, as it stands once it is let go", async () => {
  await assets();
  const store = on(firstTurnState(noir, "crates_off_the_molly_b", { day: 14, cards: Array<string>(12).fill("jab") }));
  const said = () => /data-enemy-hp="(\d+)"(?:(?!data-enemy-hp).)*?data-hp-cut="(\d+)"(?: data-hp-then="(\d+)")?/s.exec(render(store))!.slice(1, 4).map((n) => (n === undefined ? null : Number(n)));
  const [hp, crate] = said() as [number, number];
  const he = enc(store).enemies[0]!.uid;
  const { uid } = enc(store).hand.find((h) => h.card === "jab")!;
  dragOf(store).set({ uid, from: "hand", x: 900, y: 300, took: HAND, home: HAND, zone: "play", target: he });
  const [, left, then] = said() as [number, number, number];
  dragOf(store).set(null);
  expect(left).toBeLessThan(hp);
  expect(then).toBe(left - (hp - crate));
  expect(store.press(`play:${uid}:e${he}`)).toBeNull();
  store.timeline.finish();
  expect(said()).toEqual([left, then, null]);
});

// Regression (Coffee in the Jungle, 2026-12-24): a card held out to a man's box showed nothing at him of his going home with it.
it("says at a man that he goes, over the box of one who goes with what he is given, and of nobody else", async () => {
  await assets();
  const open = (turn: number) => {
    let state = firstTurnState(noir, "coffee_in_the_jungle_act1", { day: 8, cards: Array<string>(12).fill("shot_of_rye") });
    for (let t = 1; t < turn; t++) state = end(noir, state);
    return on(state);
  };
  const said = { goes: 0, stays: 0 };
  for (const turn of [1, 2, 3]) {
    const first = open(turn);
    const { uid } = enc(first).hand.find((h) => h.card === "shot_of_rye")!;
    for (const { uid: he } of enc(first).enemies) {
      const key = `answer:e${he}:${uid}`;
      if (!first.currentSession()!.isLegal(key)) continue;
      const store = open(turn);
      dragOf(store).set({ uid, from: "hand", x: 900, y: 300, took: HAND, home: HAND, zone: "answer", target: he });
      const off = new RegExp(`data-enemy-uid="${he}"(?:(?!data-enemy-uid).)*?data-hp-cut="flees"`, "s").test(render(store));
      dragOf(store).set(null);
      expect(store.press(key)).toBeNull();
      store.timeline.finish();
      const gone = !enc(store).enemies.some((e) => e.uid === he);
      expect(off, `${he} on turn ${turn}`).toBe(gone);
      said[gone ? "goes" : "stays"]++;
    }
  }
  expect(said.goes).toBeGreaterThan(0);
});

describe("who comes in next", () => {
  const two = { upTo: null, arrivals: [{ count: 1 }, { count: 1 }] } as unknown as Parameters<typeof comeNext>[0];
  it("is said as many as the sign has", () => {
    expect(comeNext({ ...two!, arrivals: two!.arrivals.slice(1) })).toBe("Another one comes in next turn.");
    expect(comeNext(two)).toBe("Two more come in next turn.");
    expect(comeNext({ ...two!, upTo: 2 as never })).toBe("Up to two more come in next turn.");
  });

  // Glass Plates: everybody at the door falls as the turn ends (Last Man Standing), and the two told for the next turn are in at once.
  it("does what he will do over his own shadow, not over the men who stand at the door", async () => {
    await assets();
    const s = edit(end(noir, firstTurnState(noir, "glass_plates", { hard: true, day: 14, cards: ["last_man_standing"] })), (x) => {
      const e = stateOf(x);
      e.player.block = 99;
      e.piles.habits = [Object.values(x.run.deck).find((c) => c.card === "last_man_standing")!.uid];
    });
    const store = on(s);
    const m = encounterModel(store.getSnapshot(), frameAt(1728, 934), noir.content)!;
    const plan = { plan: store.currentSession()!.plan([], false, {})!, staged: false };
    const comes = arriving(plan);
    expect(comes.map((a) => [a.arrival.name, a.arrival.wave])).toEqual([["Bootlegger", 1], ["Torpedo", 1]]);
    const figures = figuresFor(m, comes);
    expect(figures.map((f) => f?.kind)).toEqual(["waiting", "waiting"]);
    expect(new Set(figures).size).toBe(2);
    // The sign at the door is gone with them, so the rows left are theirs, each nearer to its own shadow than to any fighter.
    const rows = waysAt(m, noir.content, plan, []);
    expect(rows).toHaveLength(2);
    for (const [i, r] of rows.entries()) {
      const off = (x: number) => Math.abs(r.x + r.w / 2 - x);
      for (const foot of m.layout.enemyFeet) expect(off(figures[i]!.feet.x)).toBeLessThan(off(foot.x));
    }
    expect(NOTES.find((n) => n.id === "wave")!.on(store.getSnapshot())).toBe(true);
  });

  it("is said by no note while no sign stands at the door", () => {
    expect(NOTES.find((n) => n.id === "wave")!.on(on(firstTurnState(noir, "the_raid_wagon_act2")).getSnapshot())).toBe(false);
  });
});
