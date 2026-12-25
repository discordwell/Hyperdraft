// Whatever takes something away can be left (the owner, 2026-12-22, of another game of his: "Also because a lot of people
// have drawbacks it would be nice to be able to avoid taking them if we desire."): no relic with a price, no dead card
// that stays and no caller's bargain comes into a run but as an answer with a plain "no" beside it.

import { describe, expect, it } from "vitest";
import type { CallerGift, CallerWay, GameState, Op, RelicDef, RewardChoice, StaticMod } from "@yard/core";
import { SCHEMA, contentHash, observe, initialRun, isThroughBlock, legalActions, relicText, seed } from "@yard/core";
import { noir } from "../src/index.ts";
import { edit, enc, end, start } from "./verify/helpers.ts";

const { content } = noir;
const relics: readonly RelicDef[] = Object.values(content.relics);

/** Every object in a piece of the content, at any depth. */
function* within(x: unknown): Generator<Record<string, unknown>> {
  if (typeof x !== "object" || x === null) return;
  if (!Array.isArray(x)) yield x as Record<string, unknown>;
  for (const y of Object.values(x)) yield* within(y);
}

/** What asks something of him. Keeping the whole hand does: Junk stays in it, and a full hand draws nothing. */
const costs = (m: StaticMod): boolean => (m.mod === "endOfTurnKeep" && m.which === "all") ||
  ("delta" in m && m.delta < 0) || ("set" in m && m.set === 0) || m.mod === "hideIntents" || m.mod === "missPaid" || m.mod === "endOfTurnExhaust" || (m.mod === "hunchThreshold" && m.n > content.tuning.hunch.threshold);
/** What it does as a case goes on that is against you: a drink, a man more, Grit on them. */
const against = (o: Op): boolean => (o.op === "setDrunk" && o.n > 0) || o.op === "summon" || o.op === "addJunk" || (o.op === "applyStatus" && o.status === "grit" && o.target.sel === "allEnemies");
const priced = (r: RelicDef): boolean => (r.maxHp ?? 0) < 0 || r.passives.statics.some(costs) || r.passives.triggers.some((t) => t.effect.some(against));

/** A dead card that is still in the deck when the case is over. */
const stays = (id: unknown): boolean => {
  const def = content.cards[id as keyof typeof content.cards];
  return def?.type === "junk" && def.leaves !== "encounter";
};
/** The same content with every part of a move that Block keeps out left out. */
const unblockable = (x: unknown): unknown =>
  Array.isArray(x) ? x.filter((o) => !(o?.op === "if" && isThroughBlock(o.cond))).map(unblockable) : typeof x === "object" && x !== null ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, unblockable(v)])) : x;

const reward = (choice: RewardChoice): GameState => {
  const run = initialRun(noir, { seed: seed(4), difficulty: "regular", forced: {}, flags: [] } as never);
  return { schema: SCHEMA, contentHash: contentHash(content), run, screen: { screen: "reward", queue: [choice], later: [], followUps: [], bossClosed: false } };
};

const enemiesOf = (s: GameState) => {
  const o = observe(noir, s).screen;
  if (o.view !== "encounter") throw new Error("not in a fight");
  return o.enemies;
};

const free = (w: CallerWay): boolean => (w.pays ?? []).length === 0;
/** A gift with a price of its own: a relic that has one, a man sent to the act's boss, something you did, a card he picks. */
const bargain = (g: CallerGift): boolean => ("relic" in g && priced(content.relics[g.relic]!)) || "sends" in g || "cuts" in g || "tonight" in g || ("sets" in g && (g.worth ?? -48) < 0);
const gives = (x: unknown, op: string): Record<string, unknown>[] => [...within(x)].filter((o) => o["grant"] === op);

describe("whatever has a price can be left", () => {
  it("the reading finds a price where a relic's words say one", () => {
    const worded = relics.filter((r) => /\b(fewer(?! different)|no HP|can't|cannot|one more man|cost 1 more)\b|\d Drunk\b|Hunch never|Grit (to all|as you)/.test(relicText({ game: noir, combat: null }, r)));
    expect(relics.filter(priced).map((r) => r.id)).toEqual(expect.arrayContaining(worded.filter((r) => !["typewriter"].includes(r.id)).map((r) => r.id)));
    expect(relics.filter((r) => r.rarity === "boss" && !priced(r))).toEqual([]);
  });

  it("every choice of relics has a way out, a boss's and an elite's as a caller's", () => {
    const options = relics.filter((r) => r.rarity === "boss").slice(0, 3).map((r) => r.id);
    for (const choice of ["bossRelic", "eliteRelic", "prizeRelic"] as const) {
      expect(legalActions(noir, reward({ choice, options })).map((l) => l.action.t), choice).toContain("leaveRelic");
    }
  });

  it("no case hands over a relic with a price, or leaves a dead card in the deck, unasked", () => {
    const { cards, ...rest } = content;
    // Named outright, or drawn from the pool of commons (`PayWay` relic, `grant` relic "common") or of every ordinary rarity ("normal").
    for (const g of gives(rest, "namedRelic")) expect(priced(content.relics[g["relic"] as RelicDef["id"]]!), String(g["relic"])).toBe(false);
    expect(relics.filter((r) => r.rarity === "common" && r.place === undefined && priced(r)).map((r) => r.id)).toEqual([]);
    expect(gives(rest, "relic").filter((g) => g["tier"] === "normal")).toEqual([]);
    expect([...within(unblockable(rest))].filter((o) => o["op"] === "addJunk" && stays(o["card"]))).toEqual([]);
    // A card that does is one he plays himself.
    expect(Object.values(cards).filter((c) => [...within(c)].some((o) => o["op"] === "addJunk" && stays(o["card"]))).map((c) => c.id)).toEqual(["sign_it"]);
  });

  // Enter It in the Book is his second move and Chalk Your Palm the Lamplighter's, and nobody swings on turn 1: turn 3 of Every Death.
  it("a Chalked Palm comes only with a blow that gets through your Block, and the moves show which it will be", () => {
    const at = end(noir, end(noir, start(noir, { case: "every_death_in_harrow", deck: Array<string>(12).fill("duck") })));
    const palms = (block: number) => {
      const s = edit(at, (x) => { enc(x).player.block = block; x.run.hp = x.run.maxHp = 200; });
      const shown = enemiesOf(s).flatMap((e) => e.intent === null ? [] : [{ lands: e.intent.parts.filter((x) => x.part === "junk").length, stopped: e.intent.stopped?.length ?? 0 }]);
      const after = end(noir, s);
      return { shown, deck: Object.values(after.run.deck).filter((c) => c.card === "chalked_palm").length };
    };
    expect(palms(0)).toEqual({ shown: [{ lands: 1, stopped: 0 }, { lands: 1, stopped: 0 }], deck: 2 });
    expect(palms(99)).toEqual({ shown: [{ lands: 0, stopped: 1 }, { lands: 0, stopped: 1 }], deck: 0 });
    // Enough for the first blow and not for the second.
    const first = enemiesOf(at)[0]!.intent!.parts.find((x) => x.part === "hit")!;
    expect(palms(first.part === "hit" ? first.perHit : 0)).toEqual({ shown: [{ lands: 0, stopped: 1 }, { lands: 1, stopped: 0 }], deck: 1 });
    expect(enemiesOf(at).map((e) => e.intent!.text)).toEqual([expect.stringContaining("puts a Chalked Palm on top of your draw pile (if it gets through your Block) and gains 1 Grit"), expect.stringContaining("adds a Chalked Palm to your discard pile (if it gets through your Block)")]);
  });

  it("every caller takes a plain no, but one who comes to collect what was agreed", () => {
    for (const c of content.callers!.list.filter((x) => x.on?.answered === undefined)) {
      expect(c.ways.some((w) => free(w) && !w.gets.some(bargain)), c.name).toBe(true);
    }
  });
});
