// The hand in a fight (LN4015, the owner on this game, 2026-12-12: "sometimes I will click on a card and I don't actually
// want to play it ... I need to drag it fully to make it clear that I want to play"): a press on a card picks it up and
// shows where it goes, a press there plays it, and no press on the card does. Regression (2026-12-22): a card with one
// play (a card with no target, and any card against one foe) took no press at all, so it could only be dragged.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { cuesOf } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { Shape } from "../engine.tsx";
import { TABLE } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { waysOf } from "../fight.tsx";
import { playedBy, standsOf } from "../flight.tsx";
import client from "../index.tsx";
import { beakOf } from "../outcome.tsx";
import { say } from "../skin/light.ts";
import { playAt, playsOf } from "../phone/plays.tsx";
import { HERO, enemyId, presentedHand } from "../table.tsx";
import { enc, fight as room } from "../../test/table.ts";

const storeOf = (s: Shape["state"], aim: number | null = null): Store<Shape> => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  if (aim !== null) store.send({ kind: "local", msg: { t: "aim", card: aim } });
  return store;
};
const drawn = (store: Store<Shape>): string => {
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
};
/** The keys the page's controls of one name carry. */
const keysOf = (markup: string, control: string): string[] => [...markup.matchAll(/<button[^>]*>/g)].map((x) => x[0]).filter((t) => t.includes(` data-control="${control}"`)).map((t) => t.match(/ data-action-key="([^"]*)"/)?.[1] ?? "");

/** Every scripted fight's cards that can be played now, each with its plays. */
const hands = client.frames.scripted().flatMap((f) => {
  if (f.save === null || !f.tags.includes("page:fight")) return [];
  const s = f.save as Shape["state"];
  const legal = client.engine.legal(client.engine.observe(s));
  const uids = [...new Set(legal.flatMap((l) => (l.action.t === "play" ? [l.action.card as number] : [])))];
  return uids.map((uid) => ({ frame: f.id, s, uid, ways: waysOf(legal, uid) }));
});
const of = (what: string, pick: (h: (typeof hands)[number]) => boolean) => {
  const h = hands.find(pick);
  if (h === undefined) throw new Error(`no scripted fight has ${what}`);
  return h;
};

describe("a card of the hand", () => {
  const free = of("a card with no target", (h) => h.ways.some((w) => w.at === TABLE));
  const sole = of("a card with one foe to be for", (h) => h.ways.length === 1 && h.ways[0]!.at !== TABLE);
  const several = of("a card with several foes to be for", (h) => h.ways.length > 1 && h.ways.every((w) => w.at !== TABLE));

  it("with no target is picked up by a press and played by a press on the stage, there only while it is held", () => {
    expect(keysOf(drawn(storeOf(free.s)), "play-here")).toEqual([]);
    expect(keysOf(drawn(storeOf(free.s, free.uid)), "play-here")).toEqual([free.ways[0]!.key]);
    expect(keysOf(drawn(storeOf(several.s, several.uid)), "play-here")).toEqual([]);
  });

  it("with a target is played by a press on any foe it can be for, however many stand", () => {
    for (const h of [sole, several]) {
      const m = drawn(storeOf(h.s, h.uid));
      expect(keysOf(m, "aim-at").sort(), h.frame).toEqual(h.ways.map((w) => w.key as string).sort());
      expect(keysOf(drawn(storeOf(h.s)), "aim-at"), h.frame).toEqual([]);
    }
  });

  it("says what to do next once it is picked, by name where it has one place, and nothing at rest", () => {
    const next = (m: string): string | null => m.match(/data-where-it-goes=""[^>]*><span[^>]*>([^<]*)</)?.[1] ?? null;
    expect(next(drawn(storeOf(free.s, free.uid)))).toBe("Click the sea.");
    expect(next(drawn(storeOf(several.s, several.uid)))).toBe("Click where it goes.");
    const foe = (client.engine.observe(sole.s).screen as { readonly enemies: readonly { readonly name: string }[] }).enemies[0]!.name;
    expect(next(drawn(storeOf(sole.s, sole.uid)))).toBe(`Click ${foe}.`);
    for (const h of [free, sole, several]) expect(next(drawn(storeOf(h.s))), h.frame).toBeNull();
  });

  // The owner, 2026-12-24: a card that needs a foe stays in the hand, one arrow goes from it to the pointer, and let go
  // anywhere but on a foe it "lies as before". A foe alone took it from all over the water.
  it("for a foe is let go on that foe alone, on a phone as well, and its arrow lies under every number of the page", () => {
    for (const h of [sole, several]) {
      const plays = playsOf(client.engine.legal(client.engine.observe(h.s)), h.uid);
      expect(plays.map((x) => playAt(plays, enemyId(x.target!)))).toEqual(plays.map((x) => x.key));
      for (const at of ["stage", HERO, null]) expect(playAt(plays, at), `${h.frame}: ${at}`).toBeNull();
    }
    const plays = playsOf(client.engine.legal(client.engine.observe(free.s)), free.uid);
    for (const at of ["stage", HERO]) expect(playAt(plays, at)).toBe(free.ways[0]!.key);
    const m = drawn(storeOf(several.s, several.uid)), arrow = m.indexOf("data-arrow-in=");
    expect(arrow).toBeGreaterThan(0);
    expect(m.slice(0, arrow)).not.toMatch(/data-(plate-of|intent-of|status)=/);
  });

  it("names every card of a hand of ten, and shows the whole face of one with its rules", () => {
    const big = client.frames.scripted().find((f) => f.id === "fight-hand-15")!.save as Shape["state"];
    const m = drawn(storeOf(big));
    const names = [...m.matchAll(/data-card-name="true"[^>]*>([^<]+)</g)].map((x) => x[1]);
    expect(names).toHaveLength(15);
    expect(m).not.toContain('data-words="rules"');
    const uid = Number(m.match(/data-hand-card="(\d+)"(?![^>]*data-cant)/)![1]);
    expect(drawn(storeOf(big, uid)).match(/data-peek=""[\s\S]*data-words="rules"/)).not.toBeNull();
  });

  // Filmed 2026-12-23: "Deal 20 damage." in the hand flew off as "Deal 4 damage, 3 more for each energy left."
  it("flies off, once played, with the words it had in the hand", () => {
    const h = of("a card whose number the fight changes", ({ s, uid }) => ((o) => o.screen.view === "encounter" && o.screen.hand.find((c) => c.uid === uid)?.text !== o.run.deck.find((c) => c.uid === uid)?.text)(client.engine.observe(s)));
    const obs = client.engine.observe(h.s), hand = presentedHand({ obs, shown: obs, view: client.engine.present(h.s) })!.hand;
    const places = hand.map((_, i) => ({ x: 10 * i, y: 0, w: 9, h: 12 }));
    const stand = standsOf(hand, places, { x: 100, y: 200 }).get(h.uid)!, i = hand.findIndex((c) => c.uid === h.uid);
    expect([stand.held.text, stand.at]).toEqual([hand[i]!.text, { x: 100 + 10 * i, y: 200, w: 9, h: 12 }]);
    expect(stand.held.text).not.toBe(obs.run.deck.find((c) => c.uid === h.uid)!.text);
  });

  // Filmed 2026-12-23: the blow that won a fight struck out the cost of every card left in the hand, and so did End turn
  // with energy left: the page asked the next screen, or the next turn, what could be played in this one.
  it("stands as it stood while the page shows a turn the game has left", () => {
    const h = of("a foe alone and a card for it, with another to spare", ({ s, uid, ways }) => ((o) => o.screen.view === "encounter" && o.screen.enemies.length === 1 && ways.some((w) => w.at !== TABLE) && o.screen.hand.some((c) => c.uid !== uid && c.playable))(client.engine.observe(s)));
    const state = structuredClone(h.s) as Shape["state"];
    if (state.screen.screen !== "encounter") throw new Error("no fight");
    state.screen.enc.enemies[0]!.hp = 1;
    const shown = client.engine.observe(state), start = presentedHand({ obs: shown, shown, view: client.engine.present(state) })!.hand;
    const end = client.engine.legal(shown).find((l) => l.action.t === "endTurn")!.key;
    for (const key of [h.ways.find((w) => w.at !== TABLE)!.key, end]) {
      const r = client.engine.step(state, key);
      if (!r.ok) throw new Error(r.reason);
      const obs = client.engine.observe(r.state), left = presentedHand({ obs, shown, view: client.engine.present(state) })!.hand;
      expect(left.map((c) => [c.uid, c.playable, c.waits]), key).toEqual(start.map((c) => [c.uid, c.playable, true]));
    }
  });
});

// Filmed 2026-12-23: a card the Bread Thief took lay in its beak only once your next turn was dealt, and stood in the hand
// from one frame to the next as the bird fell.
it("a card a thief takes flies to that thief's beak, and back from there as it falls", () => {
  const does = (s: Shape["state"], t: "endTurn" | "play", at = 0) => {
    const before = client.engine.observe(s), key = client.engine.legal(before).find((l) => l.action.t === t && (l.action.t !== "play" || l.action.target === at))!.key, r = client.engine.step(s, key);
    if (!r.ok) throw new Error(r.reason);
    const obs = client.engine.observe(r.state), cues = cuesOf(client.engine.shown(r.log, before, obs)), view = client.engine.present(s);
    return { state: r.state, cues, beats: cues.flatMap((cue) => client.cues.beats(cue, { view, obs, before, level: "lively" })) };
  };
  let turn = does(room(["beam", "beam", "beam", "beam", "beam", "beam", "beam", "beam", "beam", "beam"], { room: "1_roost" }), "endTurn");
  const robbed = () => turn.cues.flatMap((cue) => playedBy(cue, null) ?? []).filter((c) => c.to === "taken");
  for (let i = 0; i < 4 && robbed().length === 0; i++) turn = does(turn.state, "endTurn");
  const foes = enc(turn.state).enemies, taken = robbed();
  expect(taken.length).toBeGreaterThan(0);
  expect(turn.beats.flatMap((b) => (b.beat === "own" && b.move === say.takes ? [beakOf(b.who)] : []))).toEqual(taken.map((c) => c.by));
  for (const card of taken) {
    const thief = foes.find((e) => beakOf(enemyId(e.uid)) === card.by)!;
    const weak = structuredClone(turn.state);
    enc(weak).enemies.find((e) => e.uid === thief.uid)!.hp = 1;
    expect(does(weak, "play", thief.uid).beats).toContainEqual({ beat: "card", uid: card.uid, from: card.by, to: "hand" });
  }
});

it("the last card played flies to the Sexton as the turn ends, goes under his spade and not down a throat, and comes back as he falls", () => {
  const does = (s: Shape["state"], wants: string) => {
    const before = client.engine.observe(s), key = client.engine.legal(before).find((l) => l.key === wants)!.key, r = client.engine.step(s, key);
    if (!r.ok) throw new Error(r.reason);
    const obs = client.engine.observe(r.state), cues = cuesOf(client.engine.shown(r.log, before, obs)), at = { view: client.engine.present(s), obs, before, level: "lively" } as const;
    return { state: r.state, cues, beats: cues.flatMap((cue) => client.cues.beats(cue, at)) };
  };
  const cards = Array.from({ length: 10 }, () => "beam"), first = room(cards, { room: "2_under" }), sexton = enc(first).enemies[0]!.uid;
  const turn = does(does(first, `play:1:${enemyId(sexton)}`).state, "endTurn:");
  expect(turn.cues.flatMap((cue) => playedBy(cue, null) ?? [])).toContainEqual({ uid: 1, to: "taken" });
  expect(turn.beats).toContainEqual({ beat: "own", move: say.takes, who: enemyId(sexton), ms: 0 });
  expect(turn.beats.filter((b) => b.beat === "pose" && b.pose.startsWith("gulp"))).toEqual([]);
  const weak = structuredClone(turn.state);
  enc(weak).enemies.find((e) => e.uid === sexton)!.hp = 1;
  const blow = client.engine.legal(client.engine.observe(weak)).find((l) => l.action.t === "play" && l.action.target === sexton)!.key;
  expect(does(weak, blow).beats).toContainEqual({ beat: "card", uid: 1, from: "taken", to: "hand" });
});
