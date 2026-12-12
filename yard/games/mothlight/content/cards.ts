import type { ActionCardDef, Amount, CardDef, CardFace, Op, RelicDef } from "../../../packages/core/src/index.ts";
import { cardId, relicId } from "../../../packages/core/src/index.ts";

export const cardKey = (key: string) => cardId(`moth_${key}`);
const hit = (amount: Amount, times = 1): Op => ({ op: "damage", amount, times, target: { sel: "chosen" } });
const sweep = (amount: Amount): Op => ({ op: "damage", amount, times: 1, target: { sel: "allEnemies" } });
const block = (amount: Amount): Op => ({ op: "block", amount });
const draw = (count: number): Op => ({ op: "draw", n: count });
const oil = (count: number): Op => ({ op: "gainEnergy", n: count });
const status = (status: "shaken" | "exposed" | "bleeding", stacks: number): Op => ({ op: "applyStatus", status, stacks, target: { sel: "chosen" } });
const glow = (base: number, per: number): Amount => ({ base, per, of: { count: "energy" } });
const trail = (base: number, per: number): Amount => ({ base, per, of: { count: "playedThisTurn" } });
const ash = (base: number, per: number): Amount => ({ base, per, of: { count: "exhausted" } });

function card(key: string, name: string, rarity: ActionCardDef["rarity"], cost: number, effects: (upgrade: number) => Op[], exhaust = false): ActionCardDef {
  const face = (upgrade: number): CardFace => ({ cost, keywords: exhaust ? ["exhaust"] : [], effect: effects(upgrade) });
  const base = face(0);
  return { id: cardKey(key), name, rarity, archetype: rarity === "starter" ? "starter" : "neutral", symbols: [],
    type: base.effect.some(effect => effect.op === "damage" || (effect.op === "applyStatus" && effect.target.sel === "chosen")) ? "attack" : "skill",
    base, upgraded: face(1) };
}

export const cards: CardDef[] = [
  card("beam", "First Light", "starter", 1, up => [hit(glow(4, 3 + up * 2))]),
  card("wake", "Afterglow", "starter", 1, up => [hit(trail(4, 4 + up * 2))]),
  card("fold", "Cocoon", "starter", 1, up => [block(6 + 3 * up)]),
  card("dust", "Wing Dust", "starter", 0, up => [block(2 + 2 * up), draw(1)], true),
  card("flash", "Flashbulb", "common", 0, up => [hit(5 + up * 3)], true),
  card("mist", "Mist Veil", "common", 1, up => [block(glow(4, 3 + up))]),
  card("foam", "Sea Foam", "common", 1, up => [block(trail(4, 3 + up))]),
  card("skim", "Skim", "common", 1, up => [hit(7 + up * 3), draw(1)]),
  card("wisp", "Marsh Wisp", "common", 0, up => [oil(1 + up)], true),
  card("fan", "Fan the Wick", "common", 1, up => [draw(2 + up), oil(1)], true),
  card("fog", "Fog Horn", "common", 1, up => [status("shaken", 1 + up), hit(7)]),
  card("sweep", "Searchlight", "common", 2, up => [sweep(13 + up * 5)]),
  card("prism", "Prism", "uncommon", 1, up => [status("exposed", 2), hit(6 + up * 3)]),
  card("sun", "Sun Fleck", "uncommon", 0, up => [hit(glow(1, 2 + up))], true),
  card("arc", "Arc Lamp", "uncommon", 1, up => [sweep(trail(4, 4 + 2 * up))]),
  card("ember", "Live Ember", "uncommon", 1, up => [hit(ash(6, 5 + 2 * up))]),
  card("cinder", "Cinder Coat", "uncommon", 1, up => [block(ash(6, 3 + up))]),
  card("spark", "Spark Shower", "uncommon", 1, up => [hit(3 + up, 3)]),
  card("salt", "Salt Spray", "uncommon", 1, up => [status("bleeding", 5 + up * 2), block(5)]),
  card("sunrise", "Daybreak", "rare", 2, up => [sweep(ash(16, 7 + up * 3))]),
  card("bell", "Bell Buoy", "rare", 0, up => [draw(3 + up), oil(1)], true),
  card("echo", "Echo Chamber", "rare", 1, up => [hit(trail(2, 2 + up), 3)]),
  card("lens", "Fresnel Lens", "rare", 1, up => [hit(glow(3, 7 + up * 2)), block(6)]),
  { type: "junk", id: cardKey("soot"), name: "Soot", rarity: "special", leaves: "never" },
];

function relic(key: string, name: string, rarity: RelicDef["rarity"], passives: RelicDef["passives"]): RelicDef {
  return { id: relicId(`moth_${key}`), name, rarity, passives };
}
const first = (...effect: Op[]): RelicDef["passives"] => ({ statics: [], triggers: [{ on: "turnStart", when: { cond: "turnIs", turn: 1 }, effect }] });
export const lanterns = [
  relic("jar", "Oil Jar", "rare", { statics: [{ mod: "energyCarry", cap: 10 }], triggers: [] }),
  relic("flint", "Twin Flint", "rare", first(oil(1), draw(2))),
  relic("coal", "Hot Coals", "rare", { statics: [], triggers: [{ on: "turnStart", when: { cond: "compare", of: { count: "exhausted" }, atLeast: 2 }, effect: [oil(1)] }] }),
];
export const relics = [
  ...lanterns,
  relic("shell", "Limpet", "common", first(block(10))),
  relic("kite", "Paper Kite", "common", first(draw(2))),
  relic("wick", "Dry Wick", "common", first(oil(1))),
  relic("flame", "Blue Flame", "uncommon", first({ op: "gainGrit", n: 2 })),
  relic("tide", "Rip Tide", "uncommon", first(sweep(9))),
  relic("star", "North Star", "boss", { statics: [{ mod: "energyPerTurn", delta: 1 }], triggers: [] }),
  relic("crown", "Coral Crown", "boss", first({ op: "gainGrit", n: 4 })),
  relic("coat", "Storm Glass", "boss", { statics: [], triggers: [{ on: "turnStart", when: null, effect: [block(5)] }] }),
  relic("chart", "Star Chart", "boss", { statics: [], triggers: [{ on: "turnStart", when: null, effect: [draw(2)] }] }),
];
