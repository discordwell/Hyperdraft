// Whatever takes something away can be left (the owner, 2026-12-22, of another game of his: "Also because a lot of people
// have drawbacks it would be nice to be able to avoid taking them if we desire."): no relic with a price, no dead card
// that stays and no caller's bargain comes into a run but as an answer with a plain "no" beside it.

import { expect, it } from "vitest";
import type { CallerGift, CallerWay, GameState, Op, RelicDef, RewardChoice, StaticMod } from "@yard/core";
import { SCHEMA, contentHash, initialRun, isThroughBlock, legalActions, seed } from "@yard/core";
import { noir } from "../src/index.ts";
import { edit, enc, end, see, start } from "./verify/helpers.ts";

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
const inside = (x: unknown, key: "grant" | "op", is: string) => [...within(x)].filter((o) => o[key] === is);
/** A dead card that is still in the deck when the case is over. */
const stays = (o: Record<string, unknown>): boolean => { const def = content.cards[o["card"] as keyof typeof content.cards]; return def?.type === "junk" && def.leaves !== "encounter"; };
/** The same content with every part of a move that Block keeps out left out. */
const unblockable = (x: unknown): unknown =>
  Array.isArray(x) ? x.filter((o) => !(o?.op === "if" && isThroughBlock(o.cond))).map(unblockable) : typeof x === "object" && x !== null ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, unblockable(v)])) : x;
/** A gift with a price of its own: a relic that has one, a man sent to the act's boss, something you did, a card he picks. */
const bargain = (g: CallerGift): boolean => ("relic" in g && priced(content.relics[g.relic]!)) || "sends" in g || "cuts" in g || "tonight" in g || ("sets" in g && (g.worth ?? -48) < 0);

it("every choice of relics has a way out, and every caller takes a plain no, but one who comes to collect what was agreed", () => {
  const options = relics.filter((r) => r.rarity === "boss").slice(0, 3).map((r) => r.id);
  const run = initialRun(noir, { seed: seed(4), difficulty: "regular", forced: {}, flags: [] } as never);
  const reward = (choice: RewardChoice): GameState => ({ schema: SCHEMA, contentHash: contentHash(content), run, screen: { screen: "reward", queue: [choice], later: [], followUps: [], bossClosed: false } });
  for (const choice of ["bossRelic", "eliteRelic", "prizeRelic"] as const) expect(legalActions(noir, reward({ choice, options })).map((l) => l.action.t), choice).toContain("leaveRelic");
  const free = (w: CallerWay): boolean => (w.pays ?? []).length === 0 && !w.gets.some(bargain);
  expect(content.callers!.list.filter((c) => c.on?.answered === undefined && !c.ways.some(free)).map((c) => c.name)).toEqual([]);
});

it("no case hands over a relic with a price, or leaves a dead card in the deck, unasked", () => {
  const { cards, ...rest } = content;
  // Named outright, or drawn from the pool of commons (`PayWay` relic, `grant` relic "common") or of every ordinary rarity ("normal").
  expect(inside(rest, "grant", "namedRelic").filter((g) => priced(content.relics[g["relic"] as RelicDef["id"]]!))).toEqual([]);
  expect(relics.filter((r) => r.rarity === "common" && r.place === undefined && priced(r)).map((r) => r.id)).toEqual([]);
  expect(inside(rest, "grant", "relic").filter((g) => g["tier"] === "normal")).toEqual([]);
  expect(inside(unblockable(rest), "op", "addJunk").filter(stays)).toEqual([]);
  // A card that does is one he plays himself.
  expect(Object.values(cards).filter((c) => inside(c, "op", "addJunk").some(stays)).map((c) => c.id)).toEqual(["sign_it"]);
});

// Enter It in the Book is his second move and Chalk Your Palm the Lamplighter's, and nobody swings on turn 1: turn 3 of Every Death.
it("a Chalked Palm comes only with a blow that gets through your Block, and the moves show which it will be", () => {
  const at = end(noir, end(noir, start(noir, { case: "every_death_in_harrow", deck: Array<string>(12).fill("duck") })));
  const first = see(at).enemies[0]!.intent!.parts.find((x) => x.part === "hit")! as { readonly perHit: number };
  // None, enough for the first blow and not for the second, and enough for both.
  for (const [block, palms] of [[0, [true, true]], [first.perHit, [false, true]], [99, [false, false]]] as const) {
    const s = edit(at, (x) => { enc(x).player.block = block; x.run.hp = x.run.maxHp = 200; });
    const shown = see(s).enemies.flatMap((e) => (e.intent === null ? [] : [[e.intent.parts.some((x) => x.part === "junk"), (e.intent.stopped?.length ?? 0) > 0]]));
    expect(shown, `${block} Block`).toEqual(palms.map((x) => [x, !x]));
    expect(Object.values(end(noir, s).run.deck).filter((c) => c.card === "chalked_palm"), `${block} Block`).toHaveLength(palms.filter(Boolean).length);
  }
});
