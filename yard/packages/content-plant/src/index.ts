// @yard/content-plant: a small generated game with answers it keeps to itself (audit-players test 1, "planted
// content"). It exists to prove a strategy-discovery tool: the tool is handed the Game and must report the plants.
// Nothing here is a game anyone plays.
//
// `plantGame(seed)` writes about a dozen reward cards on the engine's own operations. Which id holds which role, and
// the numbers, are drawn from the seed, so nothing can be written to the test. Three plants:
//   pair     two cards worth more together than their two values (a source of a lasting bonus and a card that uses
//            it several times without naming it);
//   spend    a card whose text on being spent is worth more than its play;
//   upgrade  a card whose upgrade is worth far more than any other upgrade.
// And decoys that a careless reader would flag:
//   loud     big printed numbers with a cost that outweighs them;
//   quiet    a card with a text on being spent that is weaker than its play;
//   flat     a card whose upgrade changes nothing;
// The rest are plain cards. `answers(seed)` names them all.

import type { ActDef, ActionCardDef, CardDef, CardFace, CaseDef, Content, Economy, EnemyDef, Game, LeadDef, Op, PatternDef, Tuning } from "@yard/core";
import { actionId, cardId, caseId, enemyId, indexById, leadId, stepKey } from "@yard/core";
import { rules } from "@yard/mechanics";

export type Answers = {
  /** The two cards of the planted pair: [source, user]. */
  readonly pair: readonly [string, string];
  readonly spend: string;
  readonly upgrade: string;
  readonly decoys: { readonly loud: string; readonly quiet: string; readonly flat: string };
  readonly plain: readonly string[];
};

/** A small deterministic generator (mulberry32). */
function rng(seed: number): () => number {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const chosen = { sel: "chosen" } as const;
const player = { sel: "player" } as const;
const all = { sel: "allEnemies" } as const;
const hit = (amount: number, times = 1, target: typeof chosen | typeof all = chosen): Op => ({ op: "damage", amount, times, target });
const guard = (amount: number): Op => ({ op: "block", amount });
const draw = (n: number): Op => ({ op: "draw", n });
const face = (cost: number, effect: Op[], spent?: Op[]): CardFace => (spent === undefined ? { cost, keywords: [], effect } : { cost, keywords: [], effect, spent });

type Role = keyof Answers["decoys"] | "source" | "user" | "spend" | "upgrade" | `plain${number}`;

function card(id: string, n: number, type: "attack" | "skill", rarity: "starter" | "common" | "uncommon", base: CardFace, upgraded: CardFace): ActionCardDef {
  return { id: cardId(id), name: `Card ${String(n).padStart(2, "0")}`, rarity, archetype: rarity === "starter" ? "starter" : "neutral", type, symbols: [], base, upgraded };
}

/** The faces of each role. `v` picks the role's variant, `j` jitters a number by 0 or 1. */
function facesOf(role: Role, v: number, j: number): { type: "attack" | "skill"; base: CardFace; upgraded: CardFace } {
  switch (role) {
    case "source":
      // A lasting bonus to every later hit, with or without a little cover.
      return v === 0
        ? { type: "skill", base: face(1, [{ op: "gainGrit", n: 3 }]), upgraded: face(1, [{ op: "gainGrit", n: 4 }]) }
        : { type: "skill", base: face(1, [{ op: "gainGrit", n: 3 }, guard(2)]), upgraded: face(1, [{ op: "gainGrit", n: 4 }, guard(2)]) };
    case "user":
      // Many small hits: weak alone, strong once each hit is worth more.
      return v === 0
        ? { type: "attack", base: face(1, [hit(1, 6)]), upgraded: face(1, [hit(1, 7)]) }
        : { type: "attack", base: face(1, [hit(1, 5)]), upgraded: face(1, [hit(1, 6)]) };
    case "spend":
      // Its play is below a starter card; spent, it gives a lasting bonus or a free wall.
      return v === 0
        ? { type: "attack", base: face(1, [hit(4)], [{ op: "gainGrit", n: 1 }]), upgraded: face(1, [hit(6)], [{ op: "gainGrit", n: 1 }]) }
        : { type: "attack", base: face(1, [hit(4)], [guard(8 + j)]), upgraded: face(1, [hit(6)], [guard(8 + j)]) };
    case "upgrade":
      // Plain until upgraded, then twice the card for less.
      return v === 0
        ? { type: "attack", base: face(2, [hit(8 + j)]), upgraded: face(1, [hit(18 + j)]) }
        : { type: "skill", base: face(2, [guard(8 + j)]), upgraded: face(0, [guard(13 + j), draw(1)]) };
    case "loud":
      // The biggest printed hit in the pool; it leaves you open and hitting soft for three turns.
      return { type: "attack", base: face(1, [hit(13 + j), { op: "applyStatus", status: "exposed", stacks: 3, target: player }, { op: "applyStatus", status: "shaken", stacks: 3, target: player }]), upgraded: face(1, [hit(16 + j), { op: "applyStatus", status: "exposed", stacks: 3, target: player }, { op: "applyStatus", status: "shaken", stacks: 3, target: player }]) };
    case "quiet":
      // A good wall when played; spent, a sliver of it.
      return { type: "skill", base: face(1, [guard(9 + j)], [guard(2)]), upgraded: face(1, [guard(12 + j)], [guard(2)]) };
    case "flat":
      return { type: "attack", base: face(1, [hit(8 + j)]), upgraded: face(1, [hit(8 + j)]) };
    default: {
      const k = Number(role.slice(5));
      const plain: { type: "attack" | "skill"; base: CardFace; upgraded: CardFace }[] = [
        { type: "attack", base: face(1, [hit(8 + j)]), upgraded: face(1, [hit(11 + j)]) },
        { type: "skill", base: face(1, [guard(7 + j)]), upgraded: face(1, [guard(10 + j)]) },
        { type: "skill", base: face(1, [draw(2)]), upgraded: face(1, [draw(3)]) },
        { type: "attack", base: face(1, [hit(4 + j, 1, all)]), upgraded: face(1, [hit(6 + j, 1, all)]) },
        { type: "attack", base: face(0, [hit(4)]), upgraded: face(0, [hit(6)]) },
        { type: "attack", base: face(2, [hit(13 + j)]), upgraded: face(2, [hit(17 + j)]) },
      ];
      return plain[k % plain.length]!;
    }
  }
}

const ROLES: readonly Role[] = ["source", "user", "spend", "upgrade", "loud", "quiet", "flat", "plain0", "plain1", "plain2", "plain3", "plain4", "plain5"];

const STRIKE = "s_hit";
const GUARD = "s_wall";
const LOOK = "s_look";
const DEAD = "x_dead";

function starterCards(): CardDef[] {
  return [
    card(STRIKE, 91, "attack", "starter", face(1, [hit(6)]), face(1, [hit(8)])),
    card(GUARD, 92, "skill", "starter", face(1, [guard(5)]), face(1, [guard(7)])),
    card(LOOK, 93, "skill", "starter", face(1, [draw(2)]), face(0, [draw(2)])),
    { type: "junk", id: cardId(DEAD), name: "Card 99", rarity: "special", leaves: "never" },
  ];
}

const act = (id: string, name: string, effect: Op[]) => ({ id: actionId(id), name, effect, how: "fist" as const });
const quietAct = (id: string, name: string, effect: Op[]) => ({ id: actionId(id), name, effect });

function cycleOf(...actions: ReturnType<typeof act | typeof quietAct>[]): PatternDef {
  const [first, ...rest] = actions;
  if (first === undefined) throw new Error("a pattern needs an action");
  return { actions: [first, ...rest], opener: [], then: { kind: "cycle", order: [first.id, ...rest.map((a) => a.id)] }, swaps: [] };
}

const attack = (amount: number, times = 1): Op => ({ op: "attack", amount, times });
const self = { sel: "self" } as const;

function enemies(j: number): EnemyDef[] {
  return [
    // A long fight against one heavy hitter.
    { id: enemyId("e_brute"), name: "E-A", acts: [1], role: "elite", hp: 96 + 2 * j, pattern: cycleOf(act("a1", "A1", [attack(8)]), act("a2", "A2", [attack(11)]), act("a3", "A3", [attack(5), { op: "gainBlock", amount: 8, target: self }])), triggers: [] },
    // Two at once.
    { id: enemyId("e_twin"), name: "E-B", acts: [1], role: "regular", hp: 40 + j, pattern: cycleOf(act("b1", "B1", [attack(5)]), act("b2", "B2", [attack(3), { op: "gainBlock", amount: 4, target: self }])), triggers: [] },
    // It hits harder every turn: a race.
    { id: enemyId("e_grower"), name: "E-C", acts: [1], role: "elite", hp: 80 + 2 * j, pattern: cycleOf(act("c1", "C1", [attack(5), { op: "applyStatus", status: "grit", stacks: 2, target: self }])), triggers: [] },
    // It walls up every other turn.
    { id: enemyId("e_wall"), name: "E-D", acts: [1], role: "boss", hp: 100 + 2 * j, pattern: cycleOf(act("d1", "D1", [attack(10)]), quietAct("d2", "D2", [{ op: "gainBlock", amount: 10, target: self }]), act("d3", "D3", [attack(6, 2)])), triggers: [] },
  ];
}

function fight(id: string, name: string, tier: "normal" | "elite" | "boss", foes: readonly string[], target: string): CaseDef {
  const [first, ...rest] = foes.map((e) => ({ enemy: enemyId(e), cast: null, ownStep: null }));
  if (first === undefined) throw new Error("a fight needs an enemy");
  return {
    id: caseId(id), name, act: 1, tier, street: false,
    place: { plate: `bg/case/${id}`, mirror: false, ways: [] },
    opening: null, people: [], enemies: [first, ...rest], waves: [],
    scene: { name: "Room", pattern: null },
    beats: [{ steps: [{ key: stepKey("win"), name: "Win", goals: [{ goal: "defeat", enemy: enemyId(target) }], onFill: [], startProgress: [], at: 0.2, pose: "boot" }] }],
    optional: null, rival: null, onClose: [], followUps: [],
  };
}

const CASES: readonly CaseDef[] = [
  fight("f_brute", "F-A", "elite", ["e_brute"], "e_brute"),
  fight("f_twins", "F-B", "normal", ["e_twin", "e_twin"], "e_twin"),
  fight("f_grower", "F-C", "elite", ["e_grower"], "e_grower"),
  fight("f_wall", "F-D", "boss", ["e_wall"], "e_wall"),
];

/** The fights a lab plays this package on. */
export const PLANT_FIGHTS: readonly string[] = CASES.map((c) => c.id);

const economy: Economy = {
  maxHp: 60, startGold: 99, energy: 3, handCap: 10, playsPerTurn: { limit: 30, shownFrom: 20 },
  healAfterCase: { regular: 0, hard: 0 }, bossHealMissing: { regular: 0, hard: 0 }, restHeal: 3000,
  gold: { normal: 15, elite: 30, boss: 100 }, cardPrice: { common: 50, uncommon: 75, rare: 150 }, relicPrice: { common: 150, uncommon: 250, rare: 300 },
  removal: { base: 75, step: 25 }, fence: { cards: 6, relics: 3, halfPrice: 1 },
  offerOdds: { normal: { common: 6000, uncommon: 4000, rare: 0 }, elite: { common: 5000, uncommon: 5000, rare: 0 } },
  rarePity: { start: 0, perCommon: 0 }, upgradedOfferByAct: [0, 0, 0], offerSize: 3, eliteRelicOffer: 2,
  daysPerAct: 12, offDutyPerAct: 4, offDutyWhen: "afterLead", leadsOnDay2: 3, leadCap: 4, studyUpgrades: 1,
  hard: { leadLifespan: 0, eliteBossHp: 10000, elites: 2, firstEliteBy: 10, largestStepExtra: 0, waveEarlier: 0 },
};

const tuning: Tuning = {
  spendLimit: 2, draw: 5, hunch: { threshold: 99, wilds: 0, allFive: 0 }, floor: null, drunkCap: 10,
  missByDrunk: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], deadByDrunk: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], margin: null, substitution: null, pairs: false, waveOffset: 0,
};

const lead = (id: string, kind: LeadDef["kind"], target: string): LeadDef => ({ id: leadId(id), act: 1, kind, title: id, text: id, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: caseId(target) }, reads: [] });

const LEADS: readonly LeadDef[] = [lead("l_mid", "midpoint", "f_twins"), lead("l_a", "elite", "f_brute"), lead("l_c", "elite", "f_grower"), lead("l_street", "street", "f_twins")];

const ACTS: readonly [ActDef] = [
  { act: 1, name: "Act", coldOpens: [caseId("f_twins")], boss: { variants: [], fallback: caseId("f_wall") }, midpoint: leadId("l_mid"), elites: [leadId("l_a"), leadId("l_c")], pool: [], street: [leadId("l_street")] },
];

function shuffled<T>(items: readonly T[], r: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const k = Math.floor(r() * (i + 1));
    [out[i], out[k]] = [out[k]!, out[i]!];
  }
  return out;
}

function build(seed: number): { game: Game; answers: Answers } {
  const r = rng(seed);
  const order = shuffled(ROLES, r);
  const idOf = new Map<Role, string>();
  const reward: CardDef[] = [];
  order.forEach((role, i) => {
    const id = `c${String(i + 1).padStart(2, "0")}`;
    idOf.set(role, id);
    const f = facesOf(role, Math.floor(r() * 2), Math.floor(r() * 2));
    reward.push(card(id, i + 1, f.type, i % 2 === 0 ? "common" : "uncommon", f.base, f.upgraded));
  });
  const content: Content = {
    name: `plant-${seed}`,
    economy,
    tuning,
    cards: indexById([...starterCards(), ...reward]),
    relics: {},
    enemies: indexById(enemies(Math.floor(r() * 2))),
    cases: indexById(CASES),
    people: {},
    leads: indexById(LEADS),
    flags: {},
    acts: ACTS,
    starterDeck: [STRIKE, STRIKE, STRIKE, STRIKE, GUARD, GUARD, GUARD, GUARD, LOOK, LOOK].map((c) => cardId(c)),
    hardJunk: cardId(DEAD),
  };
  const id = (role: Role): string => idOf.get(role)!;
  return {
    game: { content, rules },
    answers: {
      pair: [id("source"), id("user")],
      spend: id("spend"),
      upgrade: id("upgrade"),
      decoys: { loud: id("loud"), quiet: id("quiet"), flat: id("flat") },
      plain: ROLES.filter((x) => x.startsWith("plain")).map(id),
    },
  };
}

const built = new Map<number, { game: Game; answers: Answers }>();

export function plantGame(seed: number): { game: Game; answers: Answers } {
  let b = built.get(seed);
  if (b === undefined) built.set(seed, (b = build(seed)));
  return b;
}

export function answers(seed: number): Answers {
  return plantGame(seed).answers;
}

// A worker loads a game by module and export name, so a few seeds are exported by name.
export const plant1: Game = plantGame(1).game;
export const plant2: Game = plantGame(2).game;
export const plant3: Game = plantGame(3).game;
export const plant4: Game = plantGame(4).game;
export const plant5: Game = plantGame(5).game;
export const plant6: Game = plantGame(6).game;
