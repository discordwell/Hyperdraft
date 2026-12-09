// A save of either tuning the first game had before it had one (2026-12-08, BRIEF 5.19: loose, the default then, and
// extra loose) continues on the one tuning. The saves in old-saves/ were recorded on the build before the fold
// (notes/one-tuning-lab/old-saves.gen.ts): a fight, the board, and an elite's reward with its take still queued, of each.
// The game lists their content hashes as retired (Game.retired), and readSave moves such a save onto the content as it
// is (core continueRetired): its numbers in play stay, every card and enemy still to come is read as it is now, and the
// tuning it named goes.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { contentHash } from "@yard/core";
import { noir } from "@yard/content-noir";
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
    expect(noir.retired?.map((r) => r.contentHash).sort()).toEqual([hashes["loose"], hashes["extra-loose"]].sort());
    expect(Object.values(hashes)).not.toContain(now);
  });

  // The site's door read only the build's own hash from save-format.json, so it said Play over a run the title continues.
  it("is one the published save format tells the site this build continues", () => {
    const f = saveFormat(noir);
    expect([...f.retired].sort()).toEqual([hashes["loose"], hashes["extra-loose"]].sort());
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
        expect([saved.contentHash, saved.state.contentHash, saved.variant, "tuning" in saved.state.run]).toEqual([now, now, undefined, false]);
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
    const lines = s.recordLines();
    expect(lines).not.toBeNull();
    expect((lines![0] as { build: { contentHash: string } }).build.contentHash).toBe(now);
  });

  it("from another build altogether is still refused as another build's", () => {
    const storage = memoryStore();
    const env = JSON.parse(at("extra-loose.board")) as { contentHash: string; state: GameState };
    storage.setItem(SAVE_KEY, JSON.stringify({ ...env, contentHash: "0123456789abcdef", state: { ...env.state, contentHash: "0123456789abcdef" } }));
    expect(readSave(storage, noir).kind).toBe("stale");
  });
});
