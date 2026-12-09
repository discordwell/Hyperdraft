// @yard/content-probe: a second generated game with answers it keeps to itself, written by the independent check of
// the strategy-discovery tool (yard/notes/discover-verify.md) and never shown to the tool's builder. Its plants are of
// other shapes than @yard/content-plant's, chosen where a discovery method is most likely to be blind:
//   lock      a pair by enabling, not by multiplying: one card costs more energy than a turn gives and cannot be
//             played at all without the other, which gives energy;
//   trio      a card that is strong only at three copies: each copy is played once a fight, and the third one played
//             gives a lasting bonus to every later hit;
//   trap      the biggest printed hit for its cost, which makes its target hit harder for the rest of the fight;
//   economy   a day off always spent one way (the upgrade) leaves a better build than the reference's own mix of
//             upgrade, shop and heal, at no cost in survival.
// The rest are plain cards. `probeAnswers(seed)` names them all. Which id holds which role, and the numbers, are drawn
// from the seed. Nothing here is a game anyone plays.
//
// It states its own words and statuses (BUILD.md X3): the four it plays under other names, with the behaviours they
// always had, and a fifth, Rush, that no other game has. `probeFive` is the one game of the pack that puts Rush in play,
// so the lab's games play as they did.

import type { ActDef, ActionCardDef, CardDef, CardFace, CaseDef, Content, Economy, EnemyDef, Game, Keyword, LeadDef, Op, PatternDef, StatusTable, Tuning, Words } from "@yard/core";
import { actionId, cardId, caseId, enemyId, indexById, leadId, ownStatus, stepKey } from "@yard/core";
import { rules } from "@yard/mechanics";

export type ProbeAnswers = {
  /** The pair by enabling: [the card that gives energy, the card that cannot be played without it]. */
  readonly lock: readonly [string, string];
  /** The card worth little at two copies and a great deal at three. */
  readonly trio: string;
  /** The card that looks strong and is not. */
  readonly trap: string;
  /** Between fights: the kind of day off that, always taken, beats the reference's own mix. */
  readonly economy: { readonly dominant: string };
  readonly plain: readonly string[];
};

/** A small deterministic generator (mulberry32). */
function rng(seed: number): () => number {
  let a = (seed * 2246822519) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const chosen = { sel: "chosen" } as const;
const all = { sel: "allEnemies" } as const;
const hit = (amount: number, times = 1, target: typeof chosen | typeof all = chosen): Op => ({ op: "damage", amount, times, target });
const guard = (amount: number): Op => ({ op: "block", amount });
const draw = (n: number): Op => ({ op: "draw", n });
const face = (cost: number, effect: Op[], keywords: Keyword[] = []): CardFace => ({ cost, keywords, effect });

type Role = "key" | "lock" | "trio" | "trap" | `plain${number}`;
type Faces = { type: "attack" | "skill"; base: CardFace; upgraded: CardFace };

/** The lasting bonus the third copy played gives. */
const TRIO_BONUS = 6;

/** The faces of each role. `j` jitters a number by 0 or 1. */
function facesOf(role: Role, j: number): Faces {
  switch (role) {
    case "key":
      // Free energy: good with anything, and the only way to play the lock.
      return { type: "skill", base: face(0, [{ op: "gainEnergy", n: 2 }]), upgraded: face(0, [{ op: "gainEnergy", n: 3 }]) };
    case "lock":
      // Costs more than a turn's energy: a dead card alone.
      return { type: "attack", base: face(5, [hit(44 + 2 * j)]), upgraded: face(5, [hit(54 + 2 * j)]) };
    case "trio": {
      // Played once a fight each (it is removed for the fight). The third copy played finds two gone before it.
      const bonus: Op = { op: "if", cond: { cond: "compare", of: { count: "exhausted" }, atLeast: 2 }, then: [{ op: "gainGrit", n: TRIO_BONUS }], else: [] };
      return { type: "attack", base: face(0, [hit(3 + j), bonus], ["exhaust"]), upgraded: face(0, [hit(5 + j), bonus], ["exhaust"]) };
    }
    case "trap": {
      // The biggest hit a one-cost card prints; its target hits harder for the rest of the fight.
      const cost: Op = { op: "applyStatus", status: "grit", stacks: 3, target: chosen };
      return { type: "attack", base: face(1, [hit(14 + j), cost]), upgraded: face(1, [hit(17 + j), cost]) };
    }
    default: {
      const k = Number(role.slice(5));
      const plain: Faces[] = [
        { type: "attack", base: face(1, [hit(8 + j)]), upgraded: face(1, [hit(11 + j)]) },
        { type: "skill", base: face(1, [guard(7 + j)]), upgraded: face(1, [guard(10 + j)]) },
        { type: "skill", base: face(1, [draw(2)]), upgraded: face(1, [draw(3)]) },
        { type: "attack", base: face(1, [hit(4 + j, 1, all)]), upgraded: face(1, [hit(6 + j, 1, all)]) },
        { type: "attack", base: face(0, [hit(4)]), upgraded: face(0, [hit(6)]) },
        { type: "attack", base: face(2, [hit(13 + j)]), upgraded: face(2, [hit(17 + j)]) },
        { type: "skill", base: face(1, [{ op: "applyStatus", status: "bleeding", stacks: 4 + j, target: chosen }]), upgraded: face(1, [{ op: "applyStatus", status: "bleeding", stacks: 6 + j, target: chosen }]) },
        { type: "skill", base: face(1, [{ op: "applyStatus", status: "shaken", stacks: 2, target: chosen }, guard(3)]), upgraded: face(1, [{ op: "applyStatus", status: "shaken", stacks: 3, target: chosen }, guard(4)]) },
        { type: "skill", base: face(1, [guard(4 + j), draw(1)]), upgraded: face(1, [guard(6 + j), draw(1)]) },
        { type: "attack", base: face(1, [hit(4, 2)]), upgraded: face(1, [hit(5, 2)]) },
      ];
      return plain[k % plain.length]!;
    }
  }
}

const ROLES: readonly Role[] = ["key", "lock", "trio", "trap", "plain0", "plain1", "plain2", "plain3", "plain4", "plain5", "plain6", "plain7", "plain8", "plain9"];

/**
 * The probe's statuses. The first four keep the ids its cards and enemies apply and the behaviours and ticks they always
 * had, under its own names. Rush is its own: a bonus to hits that fades at the end of its owner's side's turn and never
 * goes above 9.
 */
export const PROBE_STATUSES: StatusTable = [
  { id: "grit", behaviour: "hitBonus", ticks: "never", name: "Might" },
  { id: "exposed", behaviour: "takesMore", ticks: "sideEnd", sparesFresh: true, name: "Marked" },
  { id: "shaken", behaviour: "dealsLess", ticks: "sideEnd", name: "Rattled" },
  { id: "bleeding", behaviour: "overTime", ticks: "afterHurt", name: "Burning" },
  { id: "rush", behaviour: "hitBonus", ticks: "sideEnd", cap: 9, name: "Rush" },
];

/** The probe's words: bouts, spare days, the yard's prober. */
export const PROBE_WORDS: Words = {
  hero: "The prober",
  fight: "bout",
  winFight: "win a bout",
  fightBegins: "A bout begins",
  fightWon: "Bout won",
  fightPassed: "Bout won by outlasting",
  pass: "win",
  passed: "won",
  ruleNumbers: false,
  bossBeaten: "the act's last bout is won",
  dayOff: "spare day",
  daysOff: "spare days",
  dayOffName: { rest: "Nap", study: "Drill", fence: "The Stall" },
  dayOffAction: { rest: "nap", study: "drill", fence: "stall" },
  finishUpgrades: "finish drilling",
  leaveShop: "leave the stall",
  passDay: "idle",
  power: "Charm",
  powers: "Charms",
};

/** The card that puts Rush on you, in `probeFive`'s starting deck only. */
export const PROBE_RUSH = "b_rush";

const STRIKE = "b_hit";
const GUARD = "b_wall";
const LOOK = "b_look";
const DEAD = "z_dead";

function card(id: string, n: number, type: "attack" | "skill", rarity: "starter" | "common" | "uncommon", base: CardFace, upgraded: CardFace): ActionCardDef {
  return { id: cardId(id), name: `Probe ${String(n).padStart(2, "0")}`, rarity, archetype: rarity === "starter" ? "starter" : "neutral", type, symbols: [], base, upgraded };
}

function starterCards(): CardDef[] {
  return [
    // The start cards gain a great deal from an upgrade: what a day off spent on them is worth.
    card(STRIKE, 91, "attack", "starter", face(1, [hit(6)]), face(1, [hit(10)])),
    card(GUARD, 92, "skill", "starter", face(1, [guard(5)]), face(1, [guard(9)])),
    card(LOOK, 93, "skill", "starter", face(1, [draw(2)]), face(0, [draw(2)])),
    { type: "junk", id: cardId(DEAD), name: "Probe 99", rarity: "special", leaves: "never" },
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
    // One heavy hitter with a long life.
    { id: enemyId("m_ox"), name: "Mob Ox", acts: [1], role: "elite", hp: 90 + 2 * j, pattern: cycleOf(act("o1", "Ox One", [attack(9)]), act("o2", "Ox Two", [attack(12)]), act("o3", "Ox Three", [attack(6), { op: "gainBlock", amount: 8, target: self }])), triggers: [] },
    // Three small ones.
    { id: enemyId("m_rat"), name: "Mob Rat", acts: [1], role: "regular", hp: 22 + j, pattern: cycleOf(act("r1", "Rat One", [attack(4)]), act("r2", "Rat Two", [attack(2), { op: "gainBlock", amount: 3, target: self }])), triggers: [] },
    // It hits twice, more each round.
    { id: enemyId("m_asp"), name: "Mob Asp", acts: [1], role: "elite", hp: 74 + 2 * j, pattern: cycleOf(act("a1", "Asp One", [attack(3, 2), { op: "applyStatus", status: "grit", stacks: 1, target: self }])), triggers: [] },
    // A wall that hits hard every other turn.
    { id: enemyId("m_keep"), name: "Mob Keep", acts: [1], role: "boss", hp: 96 + 2 * j, pattern: cycleOf(act("k1", "Keep One", [attack(13)]), quietAct("k2", "Keep Two", [{ op: "gainBlock", amount: 12, target: self }]), act("k3", "Keep Three", [attack(5, 3)])), triggers: [] },
  ];
}

function fight(id: string, name: string, tier: "normal" | "elite" | "boss", foes: readonly string[], target: string): CaseDef {
  const [first, ...rest] = foes.map((e) => ({ enemy: enemyId(e), cast: null, ownStep: null }));
  if (first === undefined) throw new Error("a fight needs an enemy");
  return {
    id: caseId(id), name, act: 1, tier, street: false,
    place: { plate: `bg/case/${id}`, mirror: false, ways: [] },
    opening: null, people: [], enemies: [first, ...rest], waves: [],
    scene: { name: "Yard", pattern: null },
    beats: [{ steps: [{ key: stepKey("end"), name: "End", goals: [{ goal: "defeat", enemy: enemyId(target) }], onFill: [], startProgress: [], at: 0.2, pose: "boot" }] }],
    optional: null, rival: null, onClose: [], followUps: [],
  };
}

const CASES: readonly CaseDef[] = [
  fight("g_ox", "Gate Ox", "elite", ["m_ox"], "m_ox"),
  fight("g_rats", "Gate Rats", "normal", ["m_rat", "m_rat", "m_rat"], "m_rat"),
  fight("g_asp", "Gate Asp", "elite", ["m_asp"], "m_asp"),
  fight("g_keep", "Gate Keep", "boss", ["m_keep"], "m_keep"),
];

/** The fights a lab plays this package on when no whole run is played. */
export const PROBE_FIGHTS: readonly string[] = CASES.map((c) => c.id);

const economy: Economy = {
  maxHp: 60, startGold: 99, energy: 3, handCap: 10, playsPerTurn: { limit: 30, shownFrom: 20 },
  // Every fight ends with a heal, and a day off spent on upgrades buys two.
  healAfterCase: { regular: 9, hard: 9 }, bossHealMissing: { regular: 0, hard: 0 }, restHeal: 3000,
  gold: { normal: 15, elite: 30, boss: 100 }, cardPrice: { common: 50, uncommon: 75, rare: 150 }, relicPrice: { common: 150, uncommon: 250, rare: 300 },
  removal: { base: 75, step: 25 }, fence: { cards: 6, relics: 3, halfPrice: 1 },
  offerOdds: { normal: { common: 6000, uncommon: 4000, rare: 0 }, elite: { common: 5000, uncommon: 5000, rare: 0 } },
  rarePity: { start: 0, perCommon: 0 }, upgradedOfferByAct: [0, 0, 0], offerSize: 3, eliteRelicOffer: 2,
  daysPerAct: 12, offDutyPerAct: 4, offDutyWhen: "afterLead", leadsOnDay2: 3, leadCap: 4, studyUpgrades: 2,
  hard: { leadLifespan: 0, eliteBossHp: 10000, elites: 2, firstEliteBy: 10, largestStepExtra: 0, waveEarlier: 0 },
};

const tuning: Tuning = {
  spendLimit: 2, draw: 5, hunch: { threshold: 99, wilds: 0, allFive: 0 }, floor: null, drunkCap: 10,
  missByDrunk: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], deadByDrunk: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], margin: null, substitution: null, pairs: false, waveOffset: 0,
};

const lead = (id: string, kind: LeadDef["kind"], target: string): LeadDef => ({ id: leadId(id), act: 1, kind, title: id, text: id, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: caseId(target) }, reads: [] });

const LEADS: readonly LeadDef[] = [lead("t_mid", "midpoint", "g_rats"), lead("t_ox", "elite", "g_ox"), lead("t_asp", "elite", "g_asp"), lead("t_street", "street", "g_rats")];

const ACTS: readonly [ActDef] = [
  { act: 1, name: "Probe act", coldOpens: [caseId("g_rats")], boss: { variants: [], fallback: caseId("g_keep") }, midpoint: leadId("t_mid"), elites: [leadId("t_ox"), leadId("t_asp")], pool: [], street: [leadId("t_street")] },
];

function shuffled<T>(items: readonly T[], r: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const k = Math.floor(r() * (i + 1));
    [out[i], out[k]] = [out[k]!, out[i]!];
  }
  return out;
}

function build(seed: number): { game: Game; answers: ProbeAnswers } {
  const r = rng(seed);
  const order = shuffled(ROLES, r);
  const idOf = new Map<Role, string>();
  const reward: CardDef[] = [];
  order.forEach((role, i) => {
    const id = `k${String(i + 1).padStart(2, "0")}`;
    idOf.set(role, id);
    const f = facesOf(role, Math.floor(r() * 2));
    reward.push(card(id, i + 1, f.type, i % 2 === 0 ? "common" : "uncommon", f.base, f.upgraded));
  });
  const content: Content = {
    name: `probe-${seed}`,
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
    game: { content, rules, statuses: PROBE_STATUSES, words: PROBE_WORDS },
    answers: {
      lock: [id("key"), id("lock")],
      trio: id("trio"),
      trap: id("trap"),
      economy: { dominant: "offDuty:study" },
      plain: ROLES.filter((x) => x.startsWith("plain")).map(id),
    },
  };
}

const built = new Map<number, { game: Game; answers: ProbeAnswers }>();

export function probeGame(seed: number): { game: Game; answers: ProbeAnswers } {
  let b = built.get(seed);
  if (b === undefined) built.set(seed, (b = build(seed)));
  return b;
}

export function probeAnswers(seed: number): ProbeAnswers {
  return probeGame(seed).answers;
}

/**
 * The probe of seed 1 with Rush in play: a starting card that costs nothing and gives you 3 Rush in place of one of the
 * two cards that draw. The lab's games (`probeGame`, `probe1` to `probe4`) never meet it.
 */
function withRush(game: Game): Game {
  const rushCard = card(PROBE_RUSH, 94, "skill", "starter", face(0, [{ op: "applyStatus", status: ownStatus("rush"), stacks: 3, target: { sel: "self" } }]), face(0, [{ op: "applyStatus", status: ownStatus("rush"), stacks: 5, target: { sel: "self" } }]));
  const c = game.content;
  const deck = [...c.starterDeck];
  deck[deck.lastIndexOf(cardId(LOOK))] = cardId(PROBE_RUSH);
  return { ...game, content: { ...c, name: `${c.name}-rush`, cards: indexById([...Object.values(c.cards), rushCard]), starterDeck: deck } };
}

export const probeFive: Game = withRush(probeGame(1).game);

// A worker loads a game by module and export name, so a few seeds are exported by name.
export const probe1: Game = probeGame(1).game;
export const probe2: Game = probeGame(2).game;
export const probe3: Game = probeGame(3).game;
export const probe4: Game = probeGame(4).game;
