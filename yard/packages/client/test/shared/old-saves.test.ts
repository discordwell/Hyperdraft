// A save of either tuning the first game had before it had one (2026-12-08, BRIEF 5.19: loose, the default then, and
// extra loose) continues on the one tuning. The saves in old-saves/ were recorded on the build before the fold
// (notes/one-tuning-lab/old-saves.gen.ts): a fight, the board, and an elite's reward with its take still queued, of each.
// The game lists their content hashes as retired (Game.retired), and readSave moves such a save onto the content as it
// is (core continueRetired): its numbers in play stay, every card and enemy still to come is read as it is now, and the
// tuning it named goes.
//
// The doubled pool (2026-12-19, the owner: "I'd like you to try doubling the number of cards!") moves the content hash
// again, so the build the site hosted before it is retired the same way and the owner's run goes on. The saves in
// old-saves/hosted.*.json were recorded on that build (the release pin of the day, 6add46fc) by a greedy player on
// Hard, seeds 41 and 46: a fight and the board of Act 1, and a fight and the board of Act 2 with a deck of 20 and two relics.
// hosted.pool.json lists that build's cards and relics. The trunk this pool is built on had also rewritten cases since
// that build (45 of its 65 cases have other steps here), so a save inside a fight of such a case is still another
// build's: the Act 2 fight is one, in Last Call at the Gilded Bell.
//
// The site serves another build now (f116bd26, the trunk where the doubled pool began), whose saves the pool's first
// branch refused (the doubled pool's review, 2026-12-20). It is retired too. (What recorded both is at the tag yard-before-out-1, in yard/notes/doubled-pool/.) The saves in old-saves/live.*.json were
// recorded on that content by a greedy player on Hard, seed 41: a fight of each
// act, the board of Act 2 and the Fence. Its cases are this build's, so a fight carries on as well as a board.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "@yard/core";
import { contentHash } from "@yard/core";
import { noir } from "@yard/content-noir";
import { SKILLS, greedyPolicy, makeBot, parseFlags, publicModel, rand, splitFlags } from "@yard/sim";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { SAVE_KEY, memoryStore, readSave } from "../../src/shared/session/save.ts";
import { RunLogBox } from "../../src/shared/session/runlog.ts";
import { saveFormat } from "../../src/shared/session/save-format.ts";

const at = (name: string): string => readFileSync(new URL(`./old-saves/${name}.json`, import.meta.url), "utf8").trim();
const hashes = JSON.parse(at("hashes")) as Record<string, string>;
const now = contentHash(noir.content);

function loaded(name: string): { readonly session: Session; readonly storage: ReturnType<typeof memoryStore> } {
  const storage = memoryStore();
  storage.setItem(SAVE_KEY, at(name));
  const l = readSave(storage, noir);
  if (l.kind !== "ok") throw new Error(`${name} read as ${l.kind}`);
  return { session: Session.resume(noir, l.envelope, storage), storage };
}

const stateOf = (s: Session): GameState => (s as unknown as { state: GameState }).state;

describe("a save of an old tuning", () => {
  it("was written under a hash the game lists as retired, and the content as it is has another", () => {
    expect(noir.retired?.map((r) => r.contentHash)).toEqual(expect.arrayContaining([hashes["loose"], hashes["extra-loose"], hashes["hosted"], hashes["live"]]));
    expect(Object.values(hashes)).not.toContain(now);
  });

  // The site's door read only the build's own hash from save-format.json, so it said Play over a run the title continues.
  it("is one the published save format tells the site this build continues", () => {
    const f = saveFormat(noir);
    expect(f.retired).toEqual(expect.arrayContaining([hashes["loose"], hashes["extra-loose"], hashes["hosted"], hashes["live"]]));
    expect(f.anyBuild).toBe(true);
    expect(f.retired).not.toContain(f.contentHash);
  });

  for (const tuning of ["loose", "extra-loose"]) {
    for (const where of ["fight", "board", "elite-reward"]) {
      it(`of ${tuning}, at ${where === "elite-reward" ? "an elite's reward" : `the ${where}`}, loads on the one tuning and plays on, and its next save is the one tuning's`, () => {
        const old = JSON.parse(at(`${tuning}.${where}`)) as { contentHash: string; variant?: string; state: GameState };
        expect(old.contentHash).toBe(hashes[tuning]);
        const { session, storage } = loaded(`${tuning}.${where}`);
        const s = stateOf(session);
        expect(s.contentHash).toBe(now);
        expect("tuning" in s.run).toBe(false);
        expect(session.game).toBe(noir);
        // Its run is the run it was: the same seed, day, deck and screen.
        expect([s.run.seed, s.run.act, s.run.day, Object.keys(s.run.deck).length, s.screen.screen]).toEqual([old.state.run.seed, old.state.run.act, old.state.run.day, Object.keys(old.state.run.deck).length, old.state.screen.screen]);
        for (let i = 0; i < 6 && session.obs().screen.view !== "over"; i++) {
          const r = session.act(session.obs().legal[0]!.key);
          expect(r.ok).toBe(true);
        }
        const saved = JSON.parse(storage.getItem(SAVE_KEY)!) as { contentHash: string; variant?: string; state: GameState };
        expect([saved.contentHash, saved.state.contentHash, saved.variant, "tuning" in saved.state.run]).toEqual([now, now, "as-told", false]);
        expect(readSave(storage, noir).kind).toBe("ok");
      });
    }
  }

  // An elite closed under two card screens keeps them for that elite: the take still queued rolls as it was named.
  it("at an elite's reward keeps that elite's two card screens: its own card, then its take, a power first on extra loose", () => {
    for (const [tuning, first] of [["loose", "rare"], ["extra-loose", "power"]] as const) {
      const { session } = loaded(`${tuning}.elite-reward`);
      const v = session.obs().screen;
      if (v.view !== "reward" || v.choice.choice !== "card") throw new Error("not a card choice");
      expect(v.choice.options).toHaveLength(3);
      expect(v.choice.take).toBeNull();
      expect(session.act(session.obs().legal[0]!.key).ok).toBe(true);
      const take = session.obs().screen;
      if (take.view !== "reward" || take.choice.choice !== "card") throw new Error("the take did not follow");
      expect(take.choice.take).toBe("Big Sal's take");
      const powers = new Set<string>(noir.content.economy.powers ?? []);
      expect(take.choice.options.map((o) => (powers.has(o.card) ? "power" : o.rarity))).toEqual([first, "rare", "rare"]);
    }
  });

  // A save from the site carries its run's record, kept on the old content: it is not carried on. The session rebuilds a
  // record from the journal only when the journal replays to the saved state on the one tuning (session.ts
  // recorderFromJournal): this board's cold open did (no number it met moved), so its record goes on, on the new hash.
  it("with its run's record loads with the record left behind, and records only what replays on the one tuning", () => {
    const storage = memoryStore();
    const env = JSON.parse(at("extra-loose.board")) as Record<string, unknown>;
    storage.setItem(SAVE_KEY, JSON.stringify({ ...env, rec: { lines: [{ t: "header" }], tentative: [] } }));
    const l = readSave(storage, noir);
    if (l.kind !== "ok") throw new Error(l.kind);
    expect(l.envelope.rec).toBeUndefined();
    let t = 1_700_000_000_000;
    const box = new RunLogBox({ storage, url: null, transport: null, commit: "test0001", now: () => (t += 1000), randomId: () => "0000-test-oldsave", enabled: true });
    const s = Session.resume(noir, l.envelope, storage, box);
    expect(s.act(s.obs().legal[0]!.key).ok).toBe(true);
    // Its journal starts the record again where it still replays on the rules as they are; where it does not, none is kept.
    const lines = s.recordLines();
    if (lines !== null) expect((lines[0] as { build: { contentHash: string } }).build.contentHash).toBe(now);
  });

  it("from another build altogether is still refused as another build's", () => {
    const storage = memoryStore();
    const env = JSON.parse(at("extra-loose.board")) as { contentHash: string; state: GameState };
    storage.setItem(SAVE_KEY, JSON.stringify({ ...env, contentHash: "0123456789abcdef", state: { ...env.state, contentHash: "0123456789abcdef" } }));
    expect(readSave(storage, noir).kind).toBe("stale");
  });
});

describe("a save of the build hosted before the doubled pool", () => {
  type Saved = { contentHash: string; variant?: string; state: GameState; rec?: unknown };
  const pool = JSON.parse(at("hosted.pool")) as { contentHash: string; cards: string[]; relics: string[] };
  const WHERE: Readonly<Record<string, string>> = { fight: "a fight of Act 1", board: "the board of Act 1", "act2-board": "the board of Act 2" };
  const deckOf = (s: GameState): string[] => Object.values(s.run.deck).map((c) => `${c.card}:${c.tier}`);

  it("was written under the hash the game retires for it, by a build whose every card and relic the doubled pool still has", () => {
    expect(pool.contentHash).toBe(hashes["hosted"]);
    expect(noir.retired).toContainEqual({ name: null, contentHash: hashes["hosted"] });
    expect(pool.cards.filter((id) => !Object.hasOwn(noir.content.cards, id))).toEqual([]);
    expect(pool.relics.filter((id) => !Object.hasOwn(noir.content.relics, id))).toEqual([]);
    // The pool it is carried onto holds 100 cards and 23 relics that build did not, and what the acts have added since.
    expect(Object.keys(noir.content.cards).filter((id) => !pool.cards.includes(id)).length).toBeGreaterThanOrEqual(100);
    expect(Object.keys(noir.content.relics).filter((id) => !pool.relics.includes(id)).length).toBeGreaterThanOrEqual(23);
  });

  for (const where of Object.keys(WHERE)) {
    it(`at ${WHERE[where]} loads on the doubled pool as the run it was, plays on, and its next save is this build's`, () => {
      const old = JSON.parse(at(`hosted.${where}`)) as Saved;
      expect([old.contentHash, old.state.contentHash, "tuning" in old.state.run]).toEqual([hashes["hosted"], hashes["hosted"], false]);
      const { session, storage } = loaded(`hosted.${where}`);
      const s = stateOf(session);
      expect(s.contentHash).toBe(now);
      expect(session.game).toBe(noir);
      // Its run is the run it was: the same seed, day, health, gold, deck, relics and screen.
      const run = (x: GameState) => [x.run.seed, x.run.act, x.run.day, x.run.hp, x.run.gold, deckOf(x), x.run.relics, x.screen.screen];
      expect(run(s)).toEqual(run(old.state));
      for (let i = 0; i < 12 && session.obs().screen.view !== "over"; i++) {
        const r = session.act(session.obs().legal[0]!.key);
        expect(r.ok).toBe(true);
      }
      const saved = JSON.parse(storage.getItem(SAVE_KEY)!) as Saved;
      expect([saved.contentHash, saved.state.contentHash, saved.variant]).toEqual([now, now, "as-told"]);
      expect(readSave(storage, noir).kind).toBe("ok");
    });
  }

  // Found by this test (2026-12-20): the pool keeps every card, but the trunk under it had rewritten cases since the
  // hosted build. A fight saved in one cannot be shown here (its step is gone), so the save is refused as another
  // build's and nothing throws: the title says so and keeps the profile (core continueRetired's guard).
  it("inside a fight of a case rewritten since is refused as another build's, not shown broken", () => {
    const old = JSON.parse(at("hosted.act2-fight")) as Saved;
    expect([old.contentHash, old.state.screen.screen]).toEqual([hashes["hosted"], "encounter"]);
    const enc = old.state.screen.screen === "encounter" ? old.state.screen.enc : null;
    expect(enc?.caseId).toBe("last_call_at_the_gilded_bell");
    const storage = memoryStore();
    storage.setItem(SAVE_KEY, at("hosted.act2-fight"));
    expect(readSave(storage, noir).kind).toBe("stale");
  });

  // The run goes on as a run of this build: played on from Act 2's board, its rewards and shops offer the doubled pool.
  it("continued from Act 2's board is offered the doubled pool's cards and relics, and every step of it is taken", () => {
    const { session, storage } = loaded("hosted.act2-board");
    const bot = makeBot(session.game, parseFlags(splitFlags(SKILLS.greedy.flags)).spec);
    bot.reset();
    const added = { cards: new Set(Object.keys(noir.content.cards).filter((id) => !pool.cards.includes(id))), relics: new Set(Object.keys(noir.content.relics).filter((id) => !pool.relics.includes(id))) };
    const offered = { cards: new Set<string>(), relics: new Set<string>() };
    const day0 = stateOf(session).run.day;
    let steps = 0;
    for (; steps < 4000 && session.obs().screen.view !== "over"; steps++) {
      const state = stateOf(session);
      const sc = state.screen;
      if (sc.screen === "reward") {
        const q = sc.queue[0];
        if (q?.choice === "card") for (const o of q.options) offered.cards.add(o.card);
        if (q?.choice === "eliteRelic" || q?.choice === "bossRelic") for (const r of q.options) offered.relics.add(r);
      }
      const r = session.act(bot.decide(session.obs(), publicModel(session.game, state)).key);
      expect(r.ok).toBe(true);
    }
    expect(steps).toBeGreaterThan(30);
    const end = stateOf(session);
    expect(end.run.act > 2 || end.run.day > day0 || end.screen.screen === "over").toBe(true);
    expect([...offered.cards].filter((id) => added.cards.has(id)).length).toBeGreaterThan(0);
    expect(readSave(storage, noir).kind === "ok" || end.screen.screen === "over").toBe(true);
  });

  // The save's replay record was made on the hosted content and does not replay here: it is left behind.
  it("with its run's record loads with the record left behind", () => {
    const storage = memoryStore();
    const env = JSON.parse(at("hosted.act2-board")) as Record<string, unknown>;
    storage.setItem(SAVE_KEY, JSON.stringify({ ...env, rec: { lines: [{ t: "header" }], tentative: [] } }));
    const l = readSave(storage, noir);
    if (l.kind !== "ok") throw new Error(l.kind);
    expect(l.envelope.rec).toBeUndefined();
    expect(l.envelope.state.contentHash).toBe(now);
  });

  it("under a tuning's name is still refused; of a build nobody listed it goes on, while the content still has its cards", () => {
    const env = JSON.parse(at("hosted.board")) as { contentHash: string; state: GameState };
    const named = memoryStore();
    named.setItem(SAVE_KEY, JSON.stringify({ ...env, state: { ...env.state, run: { ...env.state.run, tuning: "extra-loose" } } }));
    expect(readSave(named, noir).kind).not.toBe("ok");
    const other = memoryStore();
    other.setItem(SAVE_KEY, JSON.stringify({ ...env, contentHash: "0123456789abcdef", state: { ...env.state, contentHash: "0123456789abcdef" } }));
    expect(readSave(other, noir).kind).toBe("ok");
    const held = { ...env.state, contentHash: "0123456789abcdef", run: { ...env.state.run, relics: ["a_relic_long_gone"] } };
    other.setItem(SAVE_KEY, JSON.stringify({ ...env, contentHash: "0123456789abcdef", state: held }));
    expect(readSave(other, noir).kind).toBe("stale");
  });
});

// The doubled pool's review (2026-12-20): the site serves f116bd26, whose content is this branch's before the pool
// (20155c758bc85603), not the release pin's, and every save of it read as another build's.
describe("a save of the build the site serves, the content where the doubled pool began", () => {
  type Saved = { contentHash: string; variant?: string; state: GameState };
  const pool = JSON.parse(at("live.pool")) as { contentHash: string; cards: string[]; relics: string[] };
  const WHERE: Readonly<Record<string, string>> = { fight: "a fight of Act 1", fence: "the Fence", "act2-fight": "a fight of Act 2", "act2-board": "the board of Act 2", "act3-fight": "a fight of Act 3" };
  const deckOf = (s: GameState): string[] => Object.values(s.run.deck).map((c) => `${c.card}:${c.tier}`);

  it("was written under the hash the game retires for it, by a build whose every card and relic the doubled pool still has", () => {
    expect(pool.contentHash).toBe(hashes["live"]);
    expect(noir.retired).toContainEqual({ name: null, contentHash: hashes["live"] });
    expect(pool.cards.filter((id) => !Object.hasOwn(noir.content.cards, id))).toEqual([]);
    expect(pool.relics.filter((id) => !Object.hasOwn(noir.content.relics, id))).toEqual([]);
  });

  for (const where of Object.keys(WHERE)) {
    it(`at ${WHERE[where]} loads on the doubled pool as the run it was, plays on, and its next save is this build's`, () => {
      const old = JSON.parse(at(`live.${where}`)) as Saved;
      expect([old.contentHash, old.state.contentHash, "tuning" in old.state.run]).toEqual([hashes["live"], hashes["live"], false]);
      const { session, storage } = loaded(`live.${where}`);
      const s = stateOf(session);
      expect(s.contentHash).toBe(now);
      const run = (x: GameState) => [x.run.seed, x.run.act, x.run.day, x.run.hp, x.run.gold, deckOf(x), x.run.relics, x.screen.screen];
      expect(run(s)).toEqual(run(old.state));
      for (let i = 0; i < 12 && session.obs().screen.view !== "over"; i++) {
        const r = session.act(session.obs().legal[0]!.key);
        expect(r.ok).toBe(true);
      }
      const saved = JSON.parse(storage.getItem(SAVE_KEY)!) as Saved;
      expect([saved.contentHash, saved.state.contentHash, saved.variant]).toEqual([now, now, "as-told"]);
      expect(readSave(storage, noir).kind).toBe("ok");
    });
  }
});

// Regression (somebody who tried to break UNDO, 2026-12-24): every new build took the way back from the run he had open.
describe("the way back of a run that goes on on a new build", () => {
  const opened = (played: Session, storage: ReturnType<typeof memoryStore>): Session => {
    const env = JSON.parse(storage.getItem(SAVE_KEY)!) as { state: GameState };
    storage.setItem(SAVE_KEY, JSON.stringify({ ...env, contentHash: "0123456789abcdef", state: { ...env.state, contentHash: "0123456789abcdef" } }));
    const l = readSave(storage, noir);
    if (l.kind !== "ok") throw new Error(`read as ${l.kind}`);
    const s = Session.resume(noir, l.envelope, storage);
    expect(s.obs()).toEqual(played.obs());
    return s;
  };

  for (const difficulty of ["hard", "regular"] as const)
    it(`is there again on ${difficulty}, where the run done over comes out as saved`, () => {
      const storage = memoryStore();
      const s = Session.newRun(noir, { seed: 1, difficulty }, { mode: "run", store: storage, profile: NEW_CLIENT_PROFILE });
      const r = rand(20);
      let before = s.obs();
      // On HARD to a card taken, on REGULAR to the end of a run lost.
      for (let i = 0; i < 3000 && s.obs().screen.view !== "over"; i++) {
        before = s.obs();
        const card = before.legal.find((l) => l.action.t === "takeCard");
        const c = s.act((card ?? greedyPolicy(r, before.legal, stateOf(s), noir)).key);
        if (!c.ok) throw new Error("refused");
        if (difficulty === "hard" && card !== undefined && s.undoDepth() > 0) break;
      }
      expect(s.undoDepth()).toBeGreaterThan(0);
      const again = opened(s, storage);
      expect(again.undo()).not.toBe(false);
      expect(again.obs()).toEqual(before);
    });
});

// For part of 2026-12-24 the last card played before a case closed came along to the next case, for nothing until it was
// used; then the rule went out again. Both saves are of one run on Regular, recorded on that build: at the board with a Sweet
// Talk on its way to the next case, and one card into that case with it in the hand for nothing.
describe("a run saved while the last card played came along", () => {
  const came = 7 as CardUid;
  const pilesOf = (s: GameState) => {
    if (s.screen.screen !== "encounter") throw new Error("no case");
    return s.screen.enc.piles;
  };
  const cardsOf = (s: GameState): CardUid[] => {
    const { window, unseen, hand, discard, exhausted, habits } = pilesOf(s);
    return [...window, ...unseen, ...hand.map((h) => h.uid), ...discard, ...exhausted, ...habits].sort((a, b) => a - b);
  };
  const deckOf = (s: GameState): CardUid[] => (Object.keys(s.run.deck).map(Number) as CardUid[]).sort((a, b) => a - b);
  const fightOf = (s: Session) => {
    const v = s.obs().screen;
    if (v.view !== "encounter") throw new Error("no case");
    return v;
  };
  const plain = (s: Session): void => {
    const { run, screen } = stateOf(s);
    expect("along" in run || (screen.screen === "encounter" && ("along" in screen.enc || "lastPlayed" in screen.enc))).toBe(false);
  };
  const goOut = (s: Session): void => expect(s.act(s.obs().legal.find((l) => l.action.t === "follow")!.key).ok).toBe(true);

  it("goes on between two cases: the card is in the deck, the next case deals the draw alone, and UNDO goes back over its start and to the run's own", () => {
    const old = JSON.parse(at("along.board")) as { state: GameState & { run: { along?: number } } };
    expect(old.state.run.along).toBe(came);
    const { session } = loaded("along.board");
    plain(session);
    expect(deckOf(stateOf(session))).toEqual(deckOf(old.state));
    const board = session.obs();
    goOut(session);
    expect(fightOf(session).hand).toHaveLength(5);
    expect(pilesOf(stateOf(session)).hand.filter((h) => h.free === true)).toEqual([]);
    expect(cardsOf(stateOf(session))).toEqual(deckOf(old.state));
    expect(session.undo()).not.toBe(false);
    expect(session.obs()).toEqual(board);
    // The rule moved nothing before the first case closed, so the way back is whole.
    let back = 0;
    while (session.undo() !== false) back++;
    expect(back).toBeGreaterThan(3);
    expect(session.obs().screen.view).toBe("encounter");
    expect(stateOf(session).run.closed).toEqual([]);
  });

  it("goes on inside a case: the card lies in the hand for what it costs, goes with the hand, and UNDO goes back to where the run was opened", () => {
    const old = JSON.parse(at("along.fight")) as { state: GameState };
    expect(pilesOf(old.state).hand.find((h) => h.uid === came)?.free).toBe(true);
    const { session, storage } = loaded("along.fight");
    plain(session);
    expect(cardsOf(stateOf(session))).toEqual(deckOf(old.state));
    expect(fightOf(session).hand.find((c) => c.uid === came)?.cost).toBe(1);
    const opened = session.obs();
    const energy = (): number => fightOf(session).energy;
    const before = energy();
    expect(session.act(session.obs().legal.find((l) => l.action.t === "play" && l.action.card === came)!.key).ok).toBe(true);
    expect(energy()).toBe(before - 1);
    expect(session.undo()).not.toBe(false);
    expect(session.obs()).toEqual(opened);
    expect(session.act(session.obs().legal.find((l) => l.action.t === "endTurn")!.key).ok).toBe(true);
    expect(cardsOf(stateOf(session))).toEqual(deckOf(old.state));
    expect(fightOf(session).hand).toHaveLength(5);
    expect(session.undo()).not.toBe(false);
    expect(session.obs()).toEqual(opened);
    // What it writes now is this build's, and opens again as it stands.
    const again = readSave(storage, noir);
    expect(again.kind === "ok" && again.envelope.state).toEqual(stateOf(session));
  });
});
