// A made-up game whose module says how each card is played and acts in the player's turn (core mechanic.ts Plays, Acts):
// a smithy. A Swing is played plain or `hot`, which spends the forge's heat; a Call brings a helper, `young` for one who
// comes tired; and in the turn the smith may stoke the forge, or send a helper who is not tired to blow on it or to hit
// a foe. A helper is kept by a number of its own, by the card that called it (its number in the deck) and by what that
// card is. `spare` adds ways that are listed last and only blunt the blow, for turns as wide as a real game's.

import type { ActionCardDef, CardDef, CardFace, CardUid, CaseDef, Content, EncSim, EnemyDef, EnemyUid, Game, GameState, Mechanic, Op, PlayWay } from "@yard/core";
import { actionId, addBlock, beginScry, cardId, caseId, dealHit, enemyId, indexById, stepKey } from "@yard/core";
import { game as stubMap } from "../../../games/stub-map/content/index.ts";
import { encounterState } from "../src/index.ts";

export type Helper = { readonly id: number; readonly card: number; readonly key: string; tired: boolean };
/** A blow leaves its mark, kept by the card's number in the deck alone. */
export type Mark = { readonly card: number; readonly hot: boolean };
export type Smithy = { heat: number; helpers: Helper[]; next: number; told?: string[]; marks?: Mark[]; banked?: number };

/** Its state in the run, with `counts`: how often each card was played, by its number. */
export type Counted = Record<string, number>;

export type SmithyOptions = {
  /** Ways listed after the others for each foe a Swing can aim at, each blunter than the last. */
  readonly spare?: number;
  /** One more way of a Swing, listed last of all, that hits for so much more. */
  readonly last?: number;
  /** The module writes down every move it saw, a list nothing reads. */
  readonly tells?: boolean;
  /** The module says what of its state decides the rest (core mechanic.ts `position`): the heat, who is there and tired, and the marks. */
  readonly says?: boolean;
  /** Each blow leaves a mark in the fight, and the run counts every card's plays, by the card's number in the deck. */
  readonly counts?: boolean;
  /** As the turn ends each helper who is not tired may be told to hit a foe or to shield the smith, so the turn's end grows by an order at a time. */
  readonly orders?: boolean;
  /** Every card but a Jab draws one as well, and costs 1 at the least, so a turn has as many draws as energy. */
  readonly draws?: boolean;
  /** Every Swing is played hot, whatever way is named: for a game that lists no ways. */
  readonly hot?: boolean;
  /** The helpers a fight starts with. */
  readonly helpers?: number;
  readonly over?: Partial<Mechanic<Smithy, Counted>>;
};

const ID = "smithy";
const id = (s: string) => cardId(`smithy_${s}`);
export const SWING = id("swing");
export const JAB = id("jab");
export const CALL = id("call");
export const GUARD = id("guard");
export const LOOK = id("look");
export const PEEK = id("peek");
export const PICK = id("pick");
/** Heat for the next turn, which no leaf prices. */
export const BANK = id("bank");

const op = (ev: string, n: number, aimed = false): Op => ({ op: "mech", id: ID, ev, n, ...(aimed ? { target: { sel: "chosen" } } : {}) });
const face = (cost: number, ...effect: Op[]): CardFace => ({ cost, keywords: [], effect });
const card = (key: ReturnType<typeof id>, name: string, type: "attack" | "skill", rarity: "starter" | "common", base: CardFace, upgraded: CardFace): ActionCardDef => ({ id: key, name, rarity, archetype: rarity === "starter" ? "starter" : "neutral", type, symbols: [], base, upgraded });

const CARDS: CardDef[] = [
  card(SWING, "Swing", "attack", "starter", face(1, op("swing", 5, true)), face(1, op("swing", 8, true))),
  card(JAB, "Jab", "attack", "common", face(0, op("swing", 2, true)), face(0, op("swing", 4, true))),
  card(CALL, "Call", "skill", "common", face(1, op("call", 1)), face(0, op("call", 1))),
  card(GUARD, "Guard", "skill", "starter", face(1, { op: "block", amount: 5 }), face(1, { op: "block", amount: 8 })),
  card(LOOK, "Look", "skill", "common", face(0, { op: "draw", n: 1 }), face(0, { op: "draw", n: 2 })),
  card(PEEK, "Swing and Look", "attack", "common", face(1, op("swing", 3, true), { op: "draw", n: 1 }), face(1, op("swing", 5, true), { op: "draw", n: 1 })),
  card(PICK, "Pick", "skill", "common", face(0, op("pick", 3), { op: "draw", n: 1 }), face(0, op("pick", 4), { op: "draw", n: 1 })),
  card(BANK, "Bank", "skill", "common", face(1, op("bank", 5)), face(1, op("bank", 7))),
  { type: "junk", id: id("junk"), name: "Slag", rarity: "special", leaves: "never" },
];

const swings = (es: EncSim, uid: CardUid): boolean => {
  const c = es.run.deck[uid]!;
  return JSON.stringify(CARDS.find((d) => d.id === c.card)).includes('"swing"');
};
const deckKey = (es: EncSim, uid: CardUid): string => es.run.deck[uid]!.card;
const foes = (es: EncSim): EnemyUid[] => es.enc.enemies.map((e) => e.uid);
const foeName = (es: EncSim, uid: EnemyUid | null): string => (uid === null ? "" : ` on foe ${es.enc.enemies.findIndex((e) => e.uid === uid) + 1}`);

/** Who is told what as the turn ends: "1:shield,2:e4". */
const ordersOf = (payload: string): (readonly [number, string])[] => (payload === "" ? [] : payload.split(",").map((x) => [Number(x.split(":")[0]), x.slice(x.indexOf(":") + 1)] as const));
const rested = (es: EncSim): number[] => (es.enc.mech as unknown as Record<string, Smithy>)[ID]!.helpers.filter((h) => !h.tired).map((h) => h.id);

export const HOT = 3;

export function smithy(o: SmithyOptions = {}): Mechanic<Smithy, Counted> {
  const told = (s: Smithy, what: string): void => void s.told?.push(what);
  const blunt = (how: string): number => (how.startsWith("blunt") ? Number(how.slice(5)) : 0);
  const hit = (es: EncSim, card: CardUid, target: EnemyUid, n: number): void => void dealHit(es, { src: "card", card, attack: true }, { unit: "player" }, { unit: "enemy", uid: target }, n, true);
  const ways = (es: EncSim, uid: CardUid): PlayWay[] => {
    if (swings(es, uid)) {
      const at = foes(es);
      return ["", "hot", ...Array.from({ length: o.spare ?? 0 }, (_, i) => `blunt${i + 1}`), ...(o.last === undefined ? [] : ["true"])].flatMap((how) => at.map((target) => ({ target, how })));
    }
    return deckKey(es, uid) === CALL ? [{ target: null, how: "" }, { target: null, how: "young" }] : [{ target: null, how: "" }];
  };
  return {
    id: ID,
    role: "defining",
    secondWay: false,
    writes: [],
    tuning: {},
    rules: [],
    check: () => [],
    init: () => ({ heat: 0, helpers: Array.from({ length: o.helpers ?? 0 }, (_, i) => ({ id: i + 1, card: 900 + i, key: CALL, tired: false })), next: (o.helpers ?? 0) + 1, ...(o.tells === true ? { told: [] } : {}), ...(o.counts === true ? { marks: [] } : {}) }),
    ...(o.counts === true ? { run: { init: () => ({}), close: (_es: EncSim, _s: Smithy | null, r: Counted) => r } } : {}),
    hooks: {
      turnStart: (_es, s) => {
        for (const h of s.helpers) h.tired = false;
        s.heat += s.banked ?? 0;
        delete s.banked;
      },
      ...(o.orders === true ? { turnEnd: (es: EncSim, s: Smithy, end: { readonly payload: string }): void => {
        for (const [who, what] of ordersOf(end.payload)) {
          if (what === "shield") addBlock(es, { unit: "player" }, 2);
          else if (foes(es).includes(Number(what.slice(1)) as EnemyUid)) hit(es, s.helpers.find((h) => h.id === who)!.card as CardUid, Number(what.slice(1)) as EnemyUid, 2);
        }
      } } : {}),
    },
    plays: {
      menu: (es, _s, uid) => ways(es, uid),
      problem: (es, _s, uid, way) => (ways(es, uid).some((w) => w.target === way.target && w.how === way.how) ? null : `a card is not played ${way.how === "" ? "so" : way.how}`),
      name: (es, _s, _uid, way) => `${way.how}${foeName(es, way.target)}`.trim(),
    },
    acts: {
      menu: (es, s) => {
        const ready = s.helpers.filter((h) => !h.tired);
        return [...(es.enc.player.energy > 0 ? ["stoke"] : []), ...ready.flatMap((h) => [`blow:f${h.id}`, ...foes(es).map((e) => `hit:f${h.id}>e${e}`)])];
      },
      problem: (es, s, payload) => {
        if (payload === "stoke") return es.enc.player.energy > 0 ? null : "you have no energy to stoke with";
        const m = /^(?:blow:f(\d+)|hit:f(\d+)>e(\d+))$/.exec(payload);
        if (m === null) return `nothing here is called ${payload}`;
        const h = s.helpers.find((x) => x.id === Number(m[1] ?? m[2]));
        if (h === undefined) return "no helper has that number";
        if (h.tired) return "that helper is tired";
        return m[3] === undefined || foes(es).some((e) => e === Number(m[3])) ? null : "no such foe";
      },
      name: (es, _s, payload) => (payload === "stoke" ? "stoke the forge" : payload.startsWith("blow") ? `helper ${payload.slice(6)} blows on the forge` : `helper ${payload.slice(5, payload.indexOf(">"))} hits${foeName(es, Number(payload.slice(payload.indexOf(">e") + 2)) as EnemyUid)}`),
      apply: (es, s, payload) => {
        told(s, payload);
        if (payload === "stoke") {
          es.enc.player.energy--;
          es.log.emit({ e: "energy", delta: -1, after: es.enc.player.energy });
          s.heat++;
          return;
        }
        const h = s.helpers.find((x) => x.id === Number(/f(\d+)/.exec(payload)![1]))!;
        h.tired = true;
        if (payload.startsWith("blow")) s.heat += 2;
        else hit(es, h.card as CardUid, Number(/e(\d+)$/.exec(payload)![1]) as EnemyUid, 2);
      },
    },
    cardOp: {
      apply: (es, s, ev, n, at) => {
        told(s, `${ev} ${at.card}`);
        const how = o.hot === true ? "hot" : (at.how ?? "");
        if (o.counts === true) {
          const r = es.run.mech![ID] as Counted;
          es.run.mech = { ...es.run.mech, [ID]: { ...r, [at.card]: (r[at.card] ?? 0) + 1 } };
        }
        if (ev === "call") {
          s.helpers.push({ id: s.next++, card: at.card, key: deckKey(es, at.card), tired: how === "young" });
          return;
        }
        if (ev === "bank") {
          s.banked = (s.banked ?? 0) + n;
          return;
        }
        if (ev === "pick") {
          beginScry(es, n, 1);
          return;
        }
        const heat = how === "hot" ? s.heat : 0;
        if (how === "hot") s.heat = 0;
        s.marks?.push({ card: at.card, hot: how === "hot" });
        if (at.target !== null) hit(es, at.card, at.target, Math.max(0, n + HOT * heat - blunt(how) + (how === "true" ? o.last! : 0)));
      },
      text: (ev) => (ev === "call" ? "call a helper" : ev === "bank" ? "bank the fire" : ev === "pick" ? "look at some cards and take one" : "swing"),
    },
    ...(o.says === true ? { position: (_es: EncSim, s: Smithy) => [s.heat, s.helpers.map((h) => `${h.key}${h.tired ? " tired" : ""}`).sort(), s.marks?.map((m) => ({ ...m })) ?? null] } : {}),
    value: (es, s) => (es.enc.outcome === "victory" ? 0 : 2 * s.helpers.length + 0.5 * s.heat),
    wonValue: () => 0,
    endTurn: {
      none: () => "",
      menu: () => [""],
      problem: (es, payload) => {
        const told = ordersOf(payload);
        const can = o.orders === true && new Set(told.map(([who]) => who)).size === told.length && told.every(([who, what]) => rested(es).includes(who) && (what === "shield" || foes(es).some((e) => what === `e${e}`)));
        return payload === "" || can ? null : "the turn does not end so";
      },
      name: () => "end turn",
      cards: () => [],
      search: {
        seeds: () => [""],
        ...(o.orders === true ? { grow: (es: EncSim, payload: string): string[] => rested(es).filter((who) => ordersOf(payload).every(([had]) => had !== who)).flatMap((who) => ["shield", ...foes(es).map((e) => `e${e}`)].map((what) => [...(payload === "" ? [] : [payload]), `${who}:${what}`].join())) } : {}),
      },
    },
    ...o.over,
  };
}

const foe = (key: string, hp: number, hits: number): EnemyDef => ({
  id: enemyId(`smithy_${key}`), name: key, acts: [1], role: "regular", hp,
  pattern: { actions: [{ id: actionId("swing"), name: "Swing", effect: [{ op: "attack", amount: hits, times: 1 }], how: "fist" }], opener: [], then: { kind: "cycle", order: [actionId("swing")] }, swaps: [] },
  triggers: [],
});
const RAT = foe("rat", 16, 5);
const OGRE = foe("ogre", 60, 9);

const fight = (key: string, tier: CaseDef["tier"], ...who: EnemyDef[]): CaseDef => ({
  ...Object.values(stubMap.content.cases)[0]!,
  id: caseId(key), name: key, tier, enemies: who.map((e) => ({ enemy: e.id, cast: null, ownStep: null })),
  beats: [{ steps: [{ key: stepKey("end"), name: "End", goals: [{ goal: "defeat", enemy: who[0]!.id }], onFill: [], startProgress: [], at: 0.2, pose: "boot" }] }],
});
const passed: CaseDef = { ...fight("smithy_passed", "normal", RAT), beats: [{ steps: [{ key: stepKey("end"), name: "End", goals: [{ goal: "symbols", accepts: ["boot"], count: 9 }], onFill: [], startProgress: [], at: 0.2, pose: "boot" }] }] };
/** The made-up fights: one rat, two rats, an ogre with a rat, and a rat whose fall passes a case that asks for something else (rule 181). */
export const ONE = caseId("smithy_one");
export const TWO = caseId("smithy_two");
export const BIG = caseId("smithy_big");
export const PASSED = caseId("smithy_passed");

/** The game: the map's fixture pack with these cards, foes and this module. */
export function smithyGame(o: SmithyOptions = {}): Game {
  const cases = Object.fromEntries(Object.entries(stubMap.content.cases).map(([k, c]) => [k, { ...c, enemies: c.enemies.map(() => ({ enemy: RAT.id, cast: null, ownStep: null })), beats: fight(k, c.tier, RAT).beats }])) as Content["cases"];
  const drawing = (f: CardFace): CardFace => ({ ...f, cost: Math.max(1, f.cost ?? 1), effect: [...f.effect.filter((x) => x.op !== "draw"), { op: "draw", n: 1 }] });
  const content: Content = {
    ...stubMap.content,
    cards: indexById(o.draws === true ? CARDS.map((c): CardDef => (c.type === "junk" || c.type === "habit" || c.id === JAB ? c : { ...c, base: drawing(c.base), upgraded: drawing(c.upgraded) })) : CARDS),
    enemies: indexById([RAT, OGRE]),
    cases: { ...cases, ...indexById([fight(ONE, "normal", RAT), fight(TWO, "normal", RAT, RAT), fight(BIG, "normal", OGRE, RAT), passed]) },
    starterDeck: [SWING, SWING, SWING, SWING, GUARD, GUARD, GUARD, CALL, CALL, JAB],
    hardJunk: id("junk"),
  };
  return { ...stubMap, content, rules: { ...stubMap.rules, mechanics: { defining: smithy(o) as unknown as Mechanic } } };
}

/** A fight's first turn, with `hand` as the whole hand (the deck's other cards undrawn, in the order given). */
export function smithyTurn(game: Game, hand: readonly ReturnType<typeof id>[], o: { readonly at?: CaseDef["id"]; readonly rest?: readonly ReturnType<typeof id>[]; readonly seed?: number; readonly hp?: number; readonly edit?: (s: GameState, smithy: Smithy) => void } = {}): GameState {
  const deck = [...hand, ...(o.rest ?? [])];
  const s = encounterState(game, { caseId: o.at ?? ONE, difficulty: "regular", soured: false, deck: deck.map((c) => ({ card: c, upgraded: false })), relics: [], flags: [], hp: o.hp ?? 40 }, o.seed ?? 1);
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  const { piles } = s.screen.enc;
  // The deck is made in order, so its first cards are the hand.
  const uids = Object.values(s.run.deck).map((c) => c.uid).sort((a, b) => a - b);
  piles.window = [];
  piles.hand = uids.slice(0, hand.length).map((uid) => ({ uid, paired: false }));
  piles.unseen = uids.slice(hand.length);
  o.edit?.(s, (s.screen.enc.mech as unknown as Record<string, Smithy>)[ID]!);
  return s;
}

export const smithyOf = (s: GameState): Smithy => {
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  return (s.screen.enc.mech as unknown as Record<string, Smithy>)[ID]!;
};
