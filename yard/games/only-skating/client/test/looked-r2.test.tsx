// What the slice's round 2 lookers found, held (T7 r2 p0 fixer, 2026-12-16; runs/only-skating/results/T7/r2/p0/
// looker-rules.md, looker-screen.md, looker-first-timer.md). Each test names the finding it holds, and fails with its fix
// taken out:
//
// - the act seams drawn over the page, and the heal between acts shown in the run bar (rules 1);
// - a foe's traits said in its plate's tooltip and in its hits' (rules 2, first-timer 2); the Pay Wagon's call by its
//   own glyph (rules 3); a hit's glyph never its party's move's (rules 17);
// - the owner's line held long enough to read (rules 5); a card that gives no Block never wears the Block shield
//   (rules 6, first-timer 10); a Hold said to keep the line through their turn (rules 11);
// - the Stash's title with no cross (rules 15, screen 11); the stash's people named, the gods' line its speaker's
//   (first-timer 4); the gods' answer drawn in the band once the offer closes (rules 13, first-timer 9);
// - a Bailiff told on the bail while she owes, and a debt's line kept through their turn (first-timer 9);
// - the line drawn lost from the bail, and the coin as the replay folds it (screen 2); a foe that comes in laid out
//   from its arrival (screen 3); a line of five tricks with its numbers at 1024 by 768 (screen 4);
// - an end that loses the run says so (first-timer 8); with the sticker off, how the turn ends (first-timer 7).
//
// From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/looked-r2.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { EnemyView, GameEvent, GameState, Observation, View } from "../../../../packages/core/src/index.ts";
import type { GameShape, Log } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { seedsOf } from "../../../../packages/sim/src/seeds.ts";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import { FIGHTS, STARTER, fight } from "../../content/keys.ts";
import { OWNER_LINE } from "../../mechanics/debt/observe.ts";
import { cardLineOf } from "../../mechanics/line/data.ts";
import type { LineState } from "../../mechanics/types.ts";
import { DEBT, DEBT_EV, LINE } from "../../mechanics/types.ts";
import { edit, endTurn, fightOf } from "../../test/helpers/fight.ts";
import { tricksFor, unhurt } from "../../test/helpers/spots.ts";
import { lay as layIn } from "./pack.tsx";
import { CUT_OUTS, cutOut } from "../art.tsx";
import { HOLD } from "../beats.tsx";
import { script } from "../facts.tsx";
import { Fight, lineChips } from "../fight.tsx";
import { glyphs } from "../glyphs.tsx";
import client, { termsOf } from "../index.tsx";
import { LAND_TO_END, Sticker, afterLine, countsW, lotsIn, nextWide, offWords, rowIn } from "../line.tsx";
import type { End, Model, Shape } from "../shape.tsx";
import { ART, FIG, mechOf } from "../shape.tsx";
import { healedBefore, saidAt, seamFromContent, seamOf, slice } from "../slice.tsx";
import { besideBoard, boardAt, stands } from "../spot-board.tsx";
import { signOf, spotOfFight } from "../spots.ts";
import { turnOf } from "../turn.tsx";
import { cardGlyph, encounterOf, foePlate, foesLaid, intentOf, laidFoes, layoutFor, traitWords } from "../table.tsx";

const engine = client.engine;
const SEED = seedsOf("dev", 1)[0]!;
const boxOf = (w: number, h: number) => {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`${w}x${h} has no box`);
  return b.box;
};
const box1024 = boxOf(1024, 768);

function storeOf(state: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  return store;
}
const wrap = (store: Store<Shape>, el: ReturnType<typeof createElement>): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, el));
const page = (store: Store<Shape>): string => wrap(store, createElement(Page, { box: box1024 }));
const tagsWith = (markup: string, attr: string): { readonly tag: string; readonly value: string }[] => [...markup.matchAll(new RegExp(`<[a-zA-Z][^>]*\\s${attr}="([^"]*)"[^>]*>`, "g"))].map((m) => ({ tag: m[0], value: m[1]! }));
const unescape = (s: string): string => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const words = (m: string): string => unescape(m.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim());
const frame = (id: string): GameState => {
  const f = script().frames.find((x) => x.id === id);
  if (f === undefined) throw new Error(`no frame ${id}`);
  return f.save as GameState;
};
const troopers = (): GameState => fightOf(game, fight("a1-first-boots"), STARTER, { seed: SEED });
const ev = (e: Record<string, unknown>): GameEvent => e as unknown as GameEvent;
const mech = (by: string, name: string, n = 1): GameEvent => ev({ e: "mech", by, ev: name, n });
const at = (e: GameEvent, beats: readonly Record<string, unknown>[] = []) => ({ cue: { t: "event" as const, event: e, within: [] }, beats: beats as never });

// ---- the seams between acts ---------------------------------------------------------------------------------------------

describe("the seams between acts", () => {
  const panel = (key: string, says: string) => ({ panel: key, lines: [{ name: "Wheels", says }] });
  const log = [
    ev({ e: "actEnded", act: 1, panels: [panel("scene/a1-close", "Through the gate.")] }),
    ev({ e: "hp", unit: { unit: "player" }, delta: 21, cause: "heal" }),
    ev({ e: "actStarted", act: 2, name: "No Man's Land", panels: [panel("scene/a2-open", "Dinner.")] }),
    ev({ e: "encounterStarted" }),
  ] as unknown as Log<GameEvent>;

  // Rules 1: since T5 the acts place their seams; core played them and the client drew none.
  it("are read off the step: the closing and the opening, with the health the way gave back for the run bar", () => {
    expect(seamOf(log)).toEqual([
      { picture: "scene/a1-close", lines: [{ by: "Wheels", text: "Through the gate." }] },
      { picture: "scene/a2-open", lines: [{ by: "Wheels", text: "Dinner." }] },
    ]);
    expect(healedBefore(log)).toBe(21);
    expect(seamOf([ev({ e: "encounterStarted" })] as unknown as Log<GameEvent>)).toBeNull();
  });

  it("are drawn over the page the step came to, one picture at a time, and done once gone through", () => {
    const seam = seamFromContent(1)!;
    expect(seam.length).toBeGreaterThanOrEqual(2);
    expect(script().frames.some((f) => f.id === "seam-1")).toBe(true);
    const store = storeOf(frame("seam-1"));
    store.send({ kind: "local", msg: { t: "seamOf", act: 1 } });
    const first = seam[0]!.lines[0]!.text;
    const over = () => {
      const m = store.getSnapshot().model;
      const o = client.views.over(m);
      return o === null ? null : { name: o.name, words: words(wrap(store, createElement(o.view, { model: m, send: () => undefined, box: box1024 }))) };
    };
    expect(over()).toMatchObject({ name: "scene:1" });
    expect(over()!.words).toContain(first);
    for (let k = 0; k < seam.length; k++) store.send({ kind: "local", msg: { t: "scene" } });
    expect(store.getSnapshot().model.seam).toBeNull();
    expect(over()?.words ?? "").not.toContain(first);
  });

  // Seen on a desk, 2026-12-23: the shell had put a box round a scene's picture, the rule that kept the heads in found
  // no picture any more, and Wheels said her line with her head cut off.
  it("are cut on a desk from the ground, never from their heads", () => {
    const store = storeOf(frame("seam-1"));
    store.send({ kind: "local", msg: { t: "seamOf", act: 1 } });
    const o = client.views.over(store.getSnapshot().model)!;
    const markup = wrap(store, createElement(o.view, { model: store.getSnapshot().model, send: () => undefined, box: box1024 }));
    const picture = tagsWith(markup, "data-art").find((x) => x.value.startsWith("scene/"));
    expect(picture?.tag).toMatch(/object-position:50% 10%/);
  });
});

// ---- a foe's intent and plate -------------------------------------------------------------------------------------------

describe("a foe's intent and plate", () => {
  // Rules 2, first-timer 2: the Troopers' Bayonet dropped from 7 to 5 as a Trooper fell, and The Levy was said nowhere.
  it("say its traits in its plate's tooltip and in each of its hits'", () => {
    const o = engine.observe(troopers());
    const enc = encounterOf(o)!;
    const e = enc.enemies[0]!;
    expect(traitWords(e)).toContain("The Levy");
    expect(foePlate(e, enc, null, null, o.gods).tip).toContain("The Levy");
    const hits = intentOf(e, enc)!.chips.filter((c) => c.n !== null && c.glyph !== "waits");
    expect(hits.length).toBeGreaterThan(0);
    for (const c of hits) expect(c.tip).toContain("The Levy");
  });

  // Rules 17: a Sister's hit and her penance were two like bells; a hit and its party's move one picture.
  it("draw a party's hit apart from its own move", () => {
    expect(glyphs["bell_hit"]!.svg).not.toBe(glyphs["bell"]!.svg);
    expect(glyphs["bayonet_coin"]!.svg).not.toBe(glyphs["bayonet"]!.svg);
    expect(glyphs["broom_hit"]!.svg).not.toBe(glyphs["broom"]!.svg);
  });
});

// ---- the cards ----------------------------------------------------------------------------------------------------------

describe("a card's glyph", () => {
  // Rules 6, first-timer 10: Wind Up, Ask Them, Scout the Spot and Sign Here wore the Block shield; Sign Here, which
  // leaves the deck once played, looked like Brace, which stays. LN617: a trick wears its kind's one symbol.
  it("is its kind's symbol on a trick, and the Block shield only on a card of no kind that gives Block", () => {
    for (const def of Object.values(game.content.cards)) {
      if (def.type === "junk") continue;
      const line = cardLineOf(game, def);
      const glyph = cardGlyph({ type: def.type, card: def.id });
      if (line !== null && line.kind !== null) {
        expect(glyph, def.name).toBe(line.kind);
        continue;
      }
      const ops = [...def.base.effect, ...def.upgraded.effect];
      const debt = ops.some((o) => o.op === "mech" && (o as { readonly id?: string }).id === DEBT);
      const block = !debt && ops.some((o) => o.op === "block");
      expect(glyph === "guard", def.name).toBe(block);
    }
  });
});

// ---- words ----------------------------------------------------------------------------------------------------------------

describe("the words of the line and the turn", () => {
  // LN501: riding on keeps every trick; the page said a hit past her Block lost the line.
  it("say a ride keeps the line, and Grip saves her from a wipe-out", () => {
    expect(termsOf(game)["ride"]).toContain("you keep every trick");
    expect(termsOf(game)["ride"]).not.toMatch(/\bbail|loses? (it|the line)/);
    expect(termsOf(game)["Grip"]).toContain("wipe out");
  });

  // Rules 5: at 1400 ms the owner's line stood about 1.5 s, 54 letters, too short to read.
  it("hold the gods' line long enough to read it", () => {
    expect(HOLD.letGo).toBeGreaterThanOrEqual(1000 + 50 * OWNER_LINE.length);
  });

  // First-timer 8: at 8 health the landing and the ride said "Their turn takes 8 of your health", and not that she goes down.
  it("say an end that takes all her health ends the run", () => {
    const end = { key: "endTurn:ride", kind: "ride", foe: null, name: "Ride on", words: "", deals: null, ultimates: [], took: [], letsGo: 0, after: { takes: 8, coin: 0, grip: 0, wipeOut: true, held: 0 } } as unknown as End;
    expect(afterLine(end, 8)).toContain("you go down");
    expect(afterLine(end, 9)).not.toContain("you go down");
    expect(afterLine(end, 9)).toContain("wipe out");
  });

  // 2026-12-23, a fresh player on Hard: with Bail Money the sticker said "−0" of a ride whose hover said "you take 209".
  it("say a ride that takes all her health and her coin, where Bail Money stands her up", () => {
    const s = edit(game, fightOf(game, fight("a1-example"), ["ollie", "ollie", "ollie", "ollie", "ollie"], { parts: ["bail_money"], gold: 60, hp: 1 }), (es) => {
      es.enc.player.block = 0;
      (es.enc.mech![LINE] as unknown as LineState).closing = 40;
    });
    const turn = turnOf(s)!;
    const ride = turn.ends.find((e) => e.kind === "ride")!;
    const after = endTurn(game, s, "ride").state;
    expect(after.run.gold).toBe(0);
    expect(ride.after).toMatchObject({ coin: 60, bail: after.run.hp });
    expect(afterLine(ride, 1)).toContain(`stand up at ${after.run.hp}`);
    const m = unescape(wrap(storeOf(s), createElement(Sticker, { turn, open: true, hp: 1 })));
    expect(m).toContain(`0 → ${after.run.hp}`);
  });
  // The Mac, 2026-12-23, from a still: three soldiers show 6 each, two of them fall down the stairs, and RIDE ON said 8.
  it("RIDE ON says why its number is more than the hits they show: what they close in with has a line of its own under the pointer", () => {
    const s = troopers();
    const turn = turnOf(s)!;
    const ride = turn.ends.find((e) => e.kind === "ride")!;
    expect(ride.made!.find((x) => x.why === "closes")).toEqual({ why: "closes", n: 2 });
    const m = unescape(wrap(storeOf(s), createElement(Sticker, { turn, open: true, hp: 70 })));
    expect(m).toContain(`−${ride.after!.takes}`);
    expect(m).toContain(`Hits take ${ride.after!.takes - 2}`);
    expect(m).toContain("They close in for 2");
  });

  // First-timer 7: Whistled with a line open, END TURN went grey and nothing said how to end the turn.
  it("say how the turn ends while she cannot ride", () => {
    const marks = { grabbedBy: null, roped: false, whistled: true, sand: 0, marked: false, heckled: false, lifted: [] };
    expect(offWords({ marks })).toBe("Whistled: land the line");
    const turn = { sticker: null, noRide: "You are Whistled: you can't ride on this turn.", ends: [] };
    const m = wrap(storeOf(troopers()), createElement(Sticker, { turn: turn as never, open: true, offWords: offWords({ marks }) }));
    expect(unescape(m)).toContain(LAND_TO_END);
  });
});

// ---- the pages between fights ---------------------------------------------------------------------------------------------

describe("the pages between fights", () => {
  // Rules 15, screen 11, first-timer 12: "✕ STASH", the map key's cross at a page's head, read as a close.
  it("draw no cross on a Stash, whose one way on is a word", () => {
    const m = page(storeOf(frame("stash-stop")));
    const at = m.indexOf('data-region="reward"');
    expect(at).toBeGreaterThan(0);
    expect(m.slice(at)).not.toContain('data-glyph="stash"');
    expect(m.slice(at)).toContain("Leave");
  });

  // First-timer 4: at the first offer nobody on the screen was named, and the gods' line had no speaker.
  it("name whose cart the first parts lie on when pointed at, and say who makes the offer where it is made", () => {
    const people = tagsWith(unescape(page(storeOf(frame("stash")))), "data-person");
    expect(people.map((p) => p.value)).toEqual(["mentor"]);
    // A picture, never a control: no tab stop.
    for (const p of people) expect(p.tag).not.toContain(`tabindex="0"`);
    expect(tagsWith(unescape(page(storeOf(frame("run-offer")))), "data-gods")).toHaveLength(1);
  });

  // First-timer 12: the card reward had no title, and the fight's coin came with no word.
  it("say a fight won and the coin it paid on its reward", () => {
    const store = storeOf(frame("reward"));
    const m = store.getSnapshot().model;
    const draw = (model: Model) => words(wrap(store, createElement(client.views.reward, { model, send: () => undefined, box: box1024 })));
    expect(draw({ ...m, won: 15 })).toContain("Fight won +15");
    expect(draw({ ...m, won: null })).not.toContain("Fight won");
  });
});

// ---- the replay -----------------------------------------------------------------------------------------------------------

describe("the replay of their turn", () => {
  // First-timer 9: each debt line went as the next foe acted. A Bailiff come in stays said through their turn.
  it("keeps a Bailiff's coming said through their turn, to her own", () => {
    const came = at(mech(DEBT, DEBT_EV.bailiff), [{ beat: "hold" }]);
    const said = saidAt(came, null);
    expect(said).toEqual({ ev: "bailiff", n: 1 });
    expect(saidAt(at(ev({ e: "hit" }), [{ beat: "turn", who: FIG.foe(2) }]), said)).toBe(said);
    expect(saidAt(at(ev({ e: "turnStarted" }), [{ beat: "turn", who: FIG.hero }]), said)).toBeNull();
  });

  // LN501: the line is never lost, so the slice draws nothing of it lost; the coin is drawn as the replay folds it.
  it("keeps the line through a ride, and draws the coin as the replay folds it", () => {
    const local = slice.init();
    expect(slice.onCue!({ cue: at(mech(LINE, "rode")).cue, beats: [] } as never, local)).toBe(local);
    const s = frame("line-ridden");
    const line = mechOf(engine.observe(s))!.line;
    expect(line.cards.length).toBeGreaterThan(0);
    const store = storeOf(s);
    const m = store.getSnapshot().model;
    const drawn = (model: Model) => {
      const markup = wrap(store, createElement(client.views.fight, { model, send: () => undefined, box: box1024 }));
      const t = tagsWith(markup, "data-value-of").find((x) => x.value === "gold")!;
      const at = markup.indexOf(t.tag) + t.tag.length;
      return Number(markup.slice(at, markup.indexOf("<", at)));
    };
    expect(drawn(m)).toBe(m.obs!.run.gold);
    expect(drawn({ ...m, view: { ...(m.view as View), gold: m.obs!.run.gold - 7 } })).toBe(m.obs!.run.gold - 7);
  });

  // Screen 3: the Bailiff came in drawn by no place until the replay ended, then every figure shrank in one frame.
  it("lays out a foe that comes in from its arrival", () => {
    const shown = engine.observe(troopers());
    const enc = encounterOf(shown)!;
    const come = { ...enc.enemies[0]!, uid: 99 };
    const newest = { ...shown, screen: { ...enc, enemies: [...enc.enemies, come] } } as unknown as Observation;
    const v = (uids: readonly number[]) => ({ encounter: { enemies: uids.map((uid) => ({ uid, hp: 1, block: 0, statuses: {} })) } }) as unknown as View;
    const uids = enc.enemies.map((e) => e.uid as number);
    expect(laidFoes({ obs: newest, shown, view: v([...uids, 99]) })!.enemies.map((e) => e.uid)).toEqual([...uids, 99]);
    expect(laidFoes({ obs: newest, shown, view: v(uids) })!.enemies.map((e) => e.uid)).toEqual(uids);
    // The Pay Wagon's men are called to stand before it, and came in behind it till the turn was over (2026-12-23).
    const before = [...uids.slice(0, -1), 99, uids.at(-1)!];
    expect(laidFoes({ obs: newest, shown, view: v(before) })!.enemies.map((e) => e.uid)).toEqual(before);
  });

  // The Bell Tower's bells hang over the places the three came in at: with the first man down the Sergeant was drawn in
  // the middle, under the first bell, and the second one fell on him (2026-12-23).
  it("leaves whoever is left under his own bell when another goes", () => {
    const enc = encounterOf(engine.observe(fightOf(game, fight("a1-bells"), STARTER, { seed: SEED })))!;
    const all = layoutFor(box1024, enc);
    const [, ...left] = enc.enemies;
    const now = layoutFor(box1024, { ...enc, enemies: left });
    expect(now.foes).toEqual(all.foes.slice(1));
    const came = layoutFor(box1024, { ...enc, enemies: [...left, { ...left[0]!, uid: 99 as never }] });
    expect(came.foes.map((f) => f.uid)).toEqual([2, 3, 99]);
  });

  // Regression (2026-12-23): the click that lands the line spends it on the page at once, and the chalk went plain for the
  // second between that click and the trick being struck.
  it("keeps the thing's chalk awake from the click until the trick is struck", () => {
    const open = { state: "open", on: [], things: { pots: 0 } } as const, done = { state: "done", on: [], things: { pots: 1 } } as const;
    const ready = { trick: open, next: open, lit: true, was: true, struck: false } as const;
    expect(stands(ready)).toBe("lit");
    // Her landing is being shown: her line is empty by then, and the page's trick is still to come.
    expect(stands({ ...ready, next: done, lit: false })).toBe("lit");
    expect(stands({ ...ready, next: null, lit: false })).toBe("lit");
    expect(stands({ ...ready, trick: done, next: done, lit: false, struck: true })).toBe("done");
    // One that is done again and again is open afterwards too.
    expect(stands({ ...ready, next: { ...open, on: [2] }, lit: false })).toBe("lit");
    expect(stands({ ...ready, next: { ...open, on: [2] }, lit: false, struck: true })).toBe("plain");
    // A line that would not have done it wakes nothing, nor one that was landed where it does not.
    expect(stands({ ...ready, next: done, lit: false, was: false })).toBe("plain");
    expect(stands({ ...ready, lit: false })).toBe("plain");
    expect(stands({ ...ready, next: { ...open, state: "gone" }, lit: false })).toBe("plain");
  });

  // Regression (2026-12-23, a player on Hard): on the white floor that every trick marks, the ring is black, and stood there
  // before any trick as if it were the first mark.
  it("rings nothing on the floor that every trick marks", () => {
    for (const wide of [2.4, 4]) expect([signOf(spotOfFight("a3-boss")!, wide), signOf(spotOfFight("a3-seen")!, wide) === null]).toEqual([null, false]);
  });

  /** The Receiver just out of Velvet. */
  const lastBoss = (() => {
    const at = edit(game, unhurt(fightOf(game, fight("a4-park"), STARTER, { seed: SEED, act: 4 })), (es) => {
      es.enc.enemies.splice(1);
      es.enc.enemies[0]!.hp = 1;
    });
    return endTurn(game, tricksFor(at, [[5, "flip"]]), `land:${encounterOf(engine.observe(at))!.enemies[0]!.uid}`).state;
  })();
  // A knight reaches the top of the stage, and the place's sentence hung over the move he shows (2026-12-23).
  it("hangs the place's sentence clear of a move that stands at the top of the stage", () => {
    for (const box of [boxOf(1728, 934), box1024]) {
      const foesOf = (key: string) => layoutFor(box, encounterOf(engine.observe(fightOf(game, fight(key), STARTER, { seed: SEED })))!).foes;
      const middle = boardAt(box.size.w, false);
      expect(boardAt(box.size.w, false, foesOf("a1-bells"))).toEqual(middle);
      for (const key of ["a1-statue", "a1-bridge"]) {
        const foes = foesOf(key);
        const at = boardAt(box.size.w, false, foes);
        for (const f of foes.filter((x) => x.intent.y < 118)) expect(at.x + at.w, key).toBeLessThan(f.intent.x - 60);
        expect(at.x, key).toBeGreaterThan(0);
      }
      // On a narrow page the last boss stands near her, with no room for it between him and the page's edge: it hung over his head and his move (2026-12-23).
      const boss = layoutFor(box, encounterOf(engine.observe(lastBoss))!).foes;
      const by = boardAt(box.size.w, false, boss);
      // His row is four signs wide, near 200 px: the first of them lay under the sentence at 1728 (2026-12-23, a player on Hard).
      for (const f of boss) expect(by.x + by.w < f.intent.x - 100 || by.x > f.intent.x + 100, `${f.uid} at ${box.size.w}`).toBe(true);
      expect(by.x).toBeGreaterThan(0);
      expect(by.x + by.w).toBeLessThanOrEqual(box.size.w);
    }
  });

  // Regression (2026-12-23, a player on Hard): there the place's sentence hangs left of him, and his words were said on it.
  it("says nothing over the place's sentence where that hangs left of the last boss", () => {
    for (const box of [boxOf(1728, 934), box1024]) {
      const boss = layoutFor(box, encounterOf(engine.observe(lastBoss))!), store = storeOf(lastBoss);
      const markup = wrap(store, createElement(Fight, { model: { ...store.getSnapshot().model, said: { ev: "letGo", n: 1 } }, send: () => undefined, box } as never));
      const [, left, top, wide] = /left:(-?[\d.]+)px;top:([\d.]+)px;width:([\d.]+)px/.exec(tagsWith(markup, "data-said")[0]!.tag)!.map(Number) as [number, number, number, number];
      expect(wide).toBeGreaterThan(300);
      // Left of it, or under the two lines or three that it has.
      const board = boardAt(box.size.w, false, boss.foes);
      expect(left + wide < board.x || top > 90, `at ${box.size.w}`).toBe(true);
    }
  });

  // Regression (2026-12-23, a fresh player on Hard): The Field Kitchen's sentence took a second line, over what the
  // Greedygut left there alone was about to do.
  it("hangs a sentence of two lines clear of a move that stands under one line's foot", () => {
    const s = fightOf(game, fight("a2-pots"), STARTER, { seed: SEED, act: 2 } as never);
    const alone = edit(game, s, (es) => void es.enc.enemies.splice(0, es.enc.enemies.length - 1));
    const o = engine.observe(alone);
    const says = mechOf(o)!.line!.spot.trick!.says;
    for (const box of [boxOf(1728, 934), box1024]) {
      const foes = layoutFor(box, encounterOf(o)!).foes;
      const at = boardAt(box.size.w, false, foes, says);
      const foot = 46 + 24 * Math.ceil((says.length * 9.7) / (at.w - 34));
      for (const f of foes.filter((x) => x.intent.y < foot)) expect(at.x + at.w).toBeLessThan(f.intent.x - 60);
    }
  });

  // Regression (2026-12-23, a stranger at 1024 by 768): who is next in lay over the end of the sign, and hid what the trick pays.
  // And (the same day, at Next in Line): who comes and who comes after him was "1+1".
  it("shows who is next in and who comes after them, each by his picture, with room for all of them beside the place's sign", () => {
    for (const [key, act] of Object.entries(FIGHTS).map(([k, f]) => [k, f.act] as const)) {
      const o = engine.observe(fightOf(game, fight(key), STARTER, { seed: SEED, act } as never)), enc = encounterOf(o), line = mechOf(o)?.line;
      if (enc === null || line === undefined || line.next.length === 0) continue;
      const box = boxOf(1728, 934);
      expect([key, lotsIn(line, besideBoard(box.size.w, layoutFor(box, enc).foes, line.spot.trick, line).room, false)]).toEqual([key, line.nextThen.length]);
      for (const lot of [line.next, ...line.nextThen]) for (const x of lot) expect(CUT_OUTS, `${key}: ${x.name}`).toContain(cutOut(x.foe));
    }
  });

  // Regression (2026-12-23, seen on the live page at 1024 by 768): a Bailiff had walked in at the right, and who is next in lay
  // over what he was about to do and over what his debt asks.
  it("stands who is next in clear of every foe's signs and of the place's sentence, with a Bailiff in the row too", () => {
    const looked: string[] = [];
    for (const [key, act] of Object.entries(FIGHTS).map(([k, f]) => [k, f.act] as const)) {
      const o = engine.observe(fightOf(game, fight(key), STARTER, { seed: SEED, act } as never)), enc = encounterOf(o), mech = mechOf(o);
      if (enc === null || mech === null || mech.line.next.length === 0) continue;
      const line = mech.line, owed = [{ stands: 90, ways: [] }], bailiff = { ...enc.enemies[0]!, uid: 90, enemy: "bailiff_hands", statuses: [], traits: [] };
      for (const enemies of [enc.enemies, [...enc.enemies, bailiff], [enc.enemies.at(-1)!, bailiff]])
        for (const box of [box1024, boxOf(1280, 720), boxOf(1728, 934)]) {
          const w = box.size.w, foes = layoutFor(box, { ...enc, enemies, mech: { ...enc.mech, debt: { ...mech.debt, owed } } } as never).foes;
          const { right, room } = besideBoard(w, foes, line.spot.trick, line), wide = nextWide(line, lotsIn(line, room, false), false);
          const sign = [w - right - wide, w - right] as const, at = `${key}, ${enemies.length} of them, ${w} wide`;
          // It reaches 52 px down; a foe's signs stand 27 high, up to 100 to a side, and what his debt asks 24 over them.
          for (const f of foes) if (f.intent.y - 27 - (f.uid === 90 ? 24 : 0) < 52) expect(sign[1] <= f.intent.x - 100 || sign[0] >= f.intent.x + 100, `${at}: over ${f.uid}`).toBe(true);
          expect(sign[0], at).toBeGreaterThan(0);
          const trick = line.spot.trick;
          if (trick === null || trick.here === "foes") continue;
          const board = boardAt(w, false, foes, trick.says, line);
          expect(board.x + board.w <= sign[0] && board.w >= 400, `${at}: the sentence at ${board.x}, ${board.w} wide`).toBe(true);
          looked.push(at);
        }
    }
    expect(looked.length).toBeGreaterThan(200);
  });

  // The Flyover's far man could not be told from the two on this side (2026-12-23, the same player).
  it("stands who is across a gap apart from the others, with the rope's sign on him", () => {
    const o = engine.observe(fightOf(game, fight("a2-gap"), STARTER, { seed: SEED, act: 2 } as never));
    const enc = encounterOf(o)!;
    const laid = foesLaid(enc);
    expect(laid.map((f) => f.apart === true)).toEqual([false, false, true]);
    expect(enc.enemies.map((e) => intentOf(e, enc)!.chips.some((c) => c.glyph === "roped"))).toEqual([false, false, true]);
    for (const box of [boxOf(1728, 934), box1024]) {
      const [a, b, c] = layoutFor(box, enc).foes.map((f) => f.feet.x);
      expect(c! - b!).toBeGreaterThan((b! - a!) * 1.2);
    }
  });

  // Screen 7: the next turn's landing marks stood at a foe's place while he lunged at her in their turn.
  it("draws no landing mark while their turn replays", () => {
    const store = storeOf(frame("fight-line"));
    const m = store.getSnapshot().model;
    const marks = (model: Model) => tagsWith(wrap(store, createElement(client.views.fight, { model, send: () => undefined, box: box1024 })), "data-land").length;
    expect(marks(m)).toBeGreaterThan(0);
    expect(marks({ ...m, shell: { ...m.shell, replayKind: "other" } })).toBe(0);
  });

  // Screen 4: at 1024 by 768 a line of five tricks drew every chip too narrow for its number.
  it("draws a long line's chips with their numbers at 1024 by 768", () => {
    const s = layIn(troopers(), ["ollie", "ollie", "ollie", "ollie", "ollie"], ["ollie", "ollie", "ollie", "ollie", "ollie"]);
    const o = engine.observe(s);
    const line = mechOf(o)!.line;
    expect(line.cards.length).toBe(5);
    const l = layoutFor(box1024, encounterOf(o)!);
    const { shown, more } = rowIn({ from: l.line.x, to: l.hero.plate.w, most: l.line.x + l.line.w }, countsW(line, true), 0, lineChips(line, o));
    expect(more).toEqual([]);
    expect(shown.w).toBeGreaterThanOrEqual(34);
  });
});

// ---- a story's words --------------------------------------------------------------------------------------------------------

describe("the story's people in scenes", () => {
  // Screen 5: Nibs said eight lines and was never drawn.
  it("draw every speaker of a scene that has a figure, Nibs among them", async () => {
    const { sceneSpeakers } = await import("../standins.tsx");
    const withNibs = story.scenes.filter((x) => (x.lines ?? []).some((l) => l.by === "tagalong"));
    expect(withNibs.length).toBeGreaterThan(0);
    for (const x of withNibs) expect(sceneSpeakers(x.key), x.key).toContain("brute");
  });
});
