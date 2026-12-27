// A save of a build the game no longer is (core tunings.ts `continueRetired`): it goes on where it can be played on, and is another build's,
// refused in words, where it cannot. The files players kept are the client's to try (shared/old-saves).

import { describe, expect, it } from "vitest";
import type { ActionId, CardId, Game, GameState, LeadId, RelicId, ShownIntent } from "@yard/core";
import { contentHash, continueRetired, gameForRun, newRun, observe, seed, withDeals } from "@yard/core";
import { noir } from "../src/index.ts";
import { enc, end } from "./verify/helpers.ts";

const now = newRun(noir, { seed: seed(8), difficulty: "hard" });
const old = (s: GameState = now, hash = "another-build", tuning?: string): GameState => {
  const { tuning: _t, ...run } = s.run;
  return { ...s, contentHash: hash, run: tuning === undefined ? run : { ...run, tuning } };
};
const withRun = (run: object): GameState => ({ ...old(), run: { ...old().run, ...run } });
/** The game with the module of its fights keeping something of its own. */
const keeping = (own: object, afterDraw: (kept: { bells?: readonly number[] }) => void): Game => {
  const { defining } = noir.rules.mechanics;
  return { ...noir, rules: { ...noir.rules, mechanics: { ...noir.rules.mechanics, defining: {
    ...defining,
    init: (es, run) => ({ ...(defining.init?.(es, run) as object | undefined), ...own }),
    hooks: { ...defining.hooks, afterDraw: (es, s) => { afterDraw(s as object); defining.hooks.afterDraw?.(es, s); } },
  } } } };
};

describe("a save of another build", () => {
  it("goes on, whichever it was, with the rest of it kept; one of this build comes back as it is", () => {
    for (const r of noir.retired!) expect(continueRetired(noir, old(now, r.contentHash, r.name ?? undefined)), r.contentHash).toEqual(now);
    expect([continueRetired(noir, old()), continueRetired(noir, now), now.contentHash]).toEqual([now, now, contentHash(noir.content)]);
  });

  // Regression (the one-tuning check, 2026-12-08): Her Mark renamed the relic four_dollars to float, so a loose save that
  // held it was continued and then threw "unknown relic four_dollars" when the title showed it.
  // And one (Mothlight's runs of 2026-12-22, 07:00): a run opened, and threw "unknown lead" as its fight was won.
  it("is refused when it names a card, a relic or a lead still to follow that is gone, and not for a lead behind it", () => {
    const [uid, card] = Object.entries(now.run.deck)[0]!, lead = "a_lead_gone" as LeadId;
    for (const run of [
      { relics: ["four_dollars" as RelicId] },
      { deck: { ...now.run.deck, [uid]: { ...card, card: "a_card_renamed" as CardId } } },
      { leads: [...now.run.leads, { lead, lastDay: 9, soured: false }] },
      { nextLead: lead },
    ]) expect(continueRetired(noir, withRun(run)), Object.keys(run)[0]).toBeNull();
    expect(continueRetired(noir, withRun({ offered: [...now.run.offered, lead] }))).not.toBeNull();
  });

  // Regression (the Beast's lead and yardkit, 2026-12-22): most runs of a game with deals are taken with one, and each was refused.
  it("goes on under the deal it was taken with, and is refused when the game no longer has that deal", () => {
    const tunings = withDeals({ base: noir.content, list: [{ name: "base", title: "Base", about: "As written.", sets: {} }] }, { "four-cards": { name: "Four Cards", face: "A shorter hand. A longer night.", sets: { "tuning.draw": 4 } } });
    const game: Game = { ...noir, tunings }, taken = newRun(game, { seed: seed(8), difficulty: "hard", tuning: "deal-four-cards" });
    expect(continueRetired(game, old(taken, "another-build", "deal-four-cards"))).toEqual(taken);
    // The Beast asks under the deal, with its name taken off: the deal stays.
    expect(continueRetired(gameForRun(game, taken.run), old(taken))).toEqual(taken);
    expect(continueRetired(game, old(taken, "another-build", "deal-gone"))).toBeNull();
  });

  // Regression (Last Train's lead, 2026-12-22): 130 of 158 of its runs of that morning lacked what a module keeps since.
  it("starts anew what a module did not keep yet, and gives back nothing where the run plays without it", () => {
    const bells = (needs: boolean): unknown => {
      const game = keeping({ bells: [3] }, (kept) => { if (needs && kept.bells!.length > 9) throw new Error("no"); });
      return (enc(continueRetired(game, old())!).mech?.[noir.rules.mechanics.defining.id] as { bells?: unknown } | undefined)?.bells;
    };
    expect([bells(true), bells(false)]).toEqual([[3], undefined]);
  });

  // Regression (Santa Claude, 2026-12-25): 29 of 32 of its runs of an hour before were refused, for one new field in a group of fields.
  it("starts anew what a group of a module's fields lacks, and keeps the rest of the group", () => {
    const id = noir.rules.mechanics.defining.id, e = enc(now);
    const game = keeping({ deeds: { sent: 0, bells: [3] } }, (kept) => { if ((kept as unknown as { deeds: { bells: readonly number[] } }).deeds.bells.length > 9) throw new Error("no"); });
    const was = old({ ...now, screen: { screen: "encounter", enc: { ...e, mech: { ...e.mech, [id]: { ...(e.mech?.[id] as object | undefined), deeds: { sent: 5 } } } } } } as GameState);
    expect((enc(continueRetired(game, was)!).mech?.[id] as { deeds?: unknown }).deeds).toEqual({ sent: 5, bells: [3] });
  });

  // Regression (Pelagic's lead, 2026-12-22): 13 of 82 old fights were refused, for a move renamed since they were saved.
  it("has a foe about to make a move that is gone make the one its pattern has there now", () => {
    const gone = <T extends { readonly intent: ShownIntent | null }>(x: T): T => (x.intent === null ? x : { ...x, intent: { ...x.intent, action: "a_move_renamed" as ActionId } });
    for (const s of [now, end(noir, now)]) {
      const e = enc(s);
      expect(e.enemies.some((x) => x.intent !== null)).toBe(true);
      expect(continueRetired(noir, old({ ...s, screen: { screen: "encounter", enc: { ...e, enemies: e.enemies.map(gone), scene: gone(e.scene) } } })), `turn ${e.turn}`).toEqual(s);
    }
  });

  it("is refused when it can be shown and not played on", () => {
    const broken = keeping({}, () => { throw new Error("a count this build keeps and that one did not"); });
    expect(() => observe(broken, old())).not.toThrow();
    expect(continueRetired(broken, old())).toBeNull();
  });
});
