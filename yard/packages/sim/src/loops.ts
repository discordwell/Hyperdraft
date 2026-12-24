// Turns without end: a few cards, relics and acts that give back what they cost, so that one turn can be gone on with for
// as long as the player likes (docs/yard/BRIEF.md 5.116). The search needs nothing from a game but its rules:
//
// 1. It finds the feeders, whatever gives energy, a card or an act back: a card by playing it, and what works from where
//    it lies by playing the same turns with it and without (`measure`).
// 2. It puts small decks together, each feeder alone, beside every other feeder, beside every other piece, and several
//    pieces at once, and plays one turn of each with the limit on cards a turn lifted (`search`, `walk`).
// 3. A turn counts if it still goes on after LONG moves, or until a rule of the game stops it after STOPPED rounds; if its
//    rounds cost no health or gold; and if it is worth more the later it is ended (`adds`). One that goes round and adds
//    nothing is counted and not told, for a player gets nothing by it.
// 4. Every piece it goes on without is taken out (`shrink`), and what is left is played once more by the public rules and
//    told in a line, with how many starting cards may lie beside it (`tell`, `room`).
//
// Cards that stay in play lie there from the start, as if played on an earlier turn, and the foes have health without end.

import type { Action, CardDef, CardUid, CaseId, EncSim, Game, GameState, RelicDef, RunState } from "@yard/core";
import { answersToTry, blockWord, cardId, cloneState, endTurn, endTurnThroughEnemyTurn, faceNow, isOffered, mechActName, mechActs, mechOfferCards, mechOffersRelic, mechState, mechValue, payloadsOf, playActionsOf, playCost, rngKeys, scryMenu, seed as seedOf, shuffled, statusTableOf, step, wordsOf } from "@yard/core";
import type { EncounterSetup, Rand } from "./bot.ts";
import { encounterState, rand } from "./bot.ts";
import { cardNamed } from "./kit-record.ts";
import { countRefs, readCount } from "./counts.ts";
import { applyInPlace, nodeKey, simIn } from "./model.ts";
import { canMake } from "./moves.ts";

/** One piece of a deck: a card by its id, with a + where it is upgraded, or "relic <id>", or "jar <id>" (core's favors). */
export type Piece = string;
/** What there is to show for a turn at one moment, by the words a player sees. */
type Numbers = Readonly<Record<string, number>>;
/**
 * How a turn went on: it was `over`; it went round and added nothing (`idle`); it still added at the last (`endless`); it
 * came round STOPPED times at no cost until a rule of the game's own stopped it (`stopped`: moult's 30 moults a turn); or
 * its last move sets off one play after another and never comes to an end (`chain`). Or each round costs health, and before
 * that is gone the foes have lost more than the first boss has, or than any has where a round costs more each time and so ends by itself (`bought`; Only Skating had three, 2026-12-23).
 */
type How = "over" | "idle" | "endless" | "stopped" | "chain" | "bought";
type Walk = { readonly start: GameState; readonly end: GameState; readonly moves: readonly Action[]; readonly kinds: readonly string[]; readonly how: How };
export type Endless = { readonly pieces: readonly Piece[]; readonly walk: Walk };
/** An endless turn as it is told: the pieces a run must find for it, all of them with where each is met and without (`short`), the moves of one round (null where they come in no order), what a round adds, how often it came round, and what a deck may hold beside the pieces. */
export type Told = { readonly how: How; readonly pieces: readonly Piece[]; readonly own: readonly string[]; readonly short: string; readonly names: string; readonly round: string | null; readonly adds: readonly string[]; readonly times: number; readonly beside: string };

/** A turn is looked at after so many moves, and goes on only while it is worth more at each. */
const MARKS: readonly number[] = [10, 20, 40, 80, 160, 240, 480, 720, 960];
/** How far a deck is asked, how far one that is told of (by then a card that does less each time it comes has nothing left to add), and how far one that is made of its pieces, with some taken out or other cards put in. */
const [LONG, SURE, WITH] = [240, 960, 80];
/** So many rounds alike are no lucky deal, and a rule that stops a turn only after so many holds nothing. */
const [ROUNDS, STOPPED] = [10, 20];
/** So many cards may be played in a turn here. One comes to that only where a play sets off the next by itself. */
const LIMIT = 5000;
/** So many times each card is played to see what it gives back, each time beside others. */
const TOURS = 6;
/** More health than any turn takes off a foe. */
const TALL = 1e7;
/** What the foes have lost if the turn is ended here, what she then loses, and what the game's own count says the turn is worth. */
const [ENDS, TOOK, WORTH] = ["damage once the turn ends", "damage to you once it ends", "worth by the game's own count"] as const;
/** A piece in so many of the turns found is left out of the decks of several, and there are so many of those. */
const [TOLD, SEVERAL] = [3, 8000];

const plain = (p: Piece): string => p.replace(/\+$/, "");
const isCard = (p: Piece): boolean => !p.includes(" ");
/** Data without its numbers. */
const shape = (x: unknown): string => JSON.stringify(x, (_, v: unknown) => (typeof v === "number" ? 0 : v));
/** Whether the better face does all that the plain one does, its numbers aside, for as little, and is under no new keyword. */
function covers(better: object, plainly: object): boolean {
  const [b, p] = [better, plainly] as readonly { readonly cost: number; readonly keywords: readonly string[]; readonly effect?: readonly unknown[] }[];
  const [does, rest] = [(b!.effect ?? []).map(shape), (f: object): string => shape({ ...f, cost: 0, keywords: [], effect: [] })];
  return b!.cost <= p!.cost && b!.keywords.every((k) => p!.keywords.includes(k)) && (p!.effect ?? []).every((op) => does.includes(shape(op))) && rest(better) === rest(plainly);
}
/** The ids of a kind of piece in a deck. */
const those = (kind: "relic " | "jar ", ps: readonly Piece[]): readonly string[] => ps.filter((p) => p.startsWith(kind)).map((p) => p.slice(kind.length));
const encOf = (s: GameState) => (s.screen.screen === "encounter" && s.screen.enc.outcome === null ? s.screen.enc : null);
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
const times = <T,>(n: number, x: T): readonly T[] => Array.from({ length: n }, () => x);
const mixed = <T,>(xs: readonly T[], seed: number): readonly T[] => shuffled(seedOf(seed), rngKeys.firstDeck(), xs);
const costOf = (es: EncSim, a: Action): number => (a.t === "play" ? playCost(es, a.card, faceNow(es, a.card)!) : 0);
/** "2 Night Owl & Hip Flask": how many there are of each. A name may hold a comma. */
function counted(xs: readonly string[], name = (x: string): string => x): string {
  const n = new Map<string, number>();
  for (const x of xs) n.set(x, (n.get(x) ?? 0) + 1);
  return [...n].map(([x, m]) => (m > 1 ? `${m} ${name(x)}` : name(x))).join(" & ");
}
/** Whether `deck` holds every piece of `few`, upgraded or not. */
export function within(few: readonly Piece[], deck: readonly Piece[]): boolean {
  const left = deck.map(plain);
  return few.every((p) => left.includes(plain(p)) && left.splice(left.indexOf(plain(p)), 1).length > 0);
}

/** Everything that can be done in a turn, or the answers to a choice where one is open. */
function movesOf(es: EncSim): readonly Action[] {
  if (es.enc.pending !== null) return es.enc.pending.choice.choice === "scryPlace" ? scryMenu(es.enc).map((window) => ({ t: "scryPlace", window })) : answersToTry(es);
  const { menu, goesOn } = payloadsOf(es.game);
  return [...playActionsOf(es), ...mechActs(es, "rest"), ...(goesOn === undefined ? [] : menu(es).flatMap((payload): Action[] => (goesOn(es, payload) === null ? [] : [{ t: "endTurn", payload }])))];
}
const make = (es: EncSim, a: Action): void => (a.t === "endTurn" ? endTurn(es, a.payload) : applyInPlace(es, a));
/** Makes a move and answers what it asks. */
function makeAll(es: EncSim, a: Action): void {
  make(es, a);
  for (let k = 0; k < 40 && es.enc.pending !== null; k++) make(es, movesOf(es)[0]!);
}
const kindOf = (es: EncSim, a: Action): string => (a.t === "play" ? `${es.run.deck[a.card]!.card}${es.run.deck[a.card]!.tier > 0 ? "+" : ""}` : a.t === "mech" ? `act ${a.id} ${a.payload}` : a.t);

/** What a round of `n` moves costs, over the first fourth of them and over the last: it may grow, or fall due every third round only. `health`: hers before the first of them and after each move. */
function prices(health: readonly number[], n: number): readonly [number, number] {
  const laps = Math.floor((health.length - 1) / n), some = Math.ceil(laps / 4);
  const cost = (at: number): number => Math.max(1, Math.round((health[at]! - health[at + some * n]!) / some));
  return [cost(0), cost(health.length - 1 - some * n)];
}

/** After how many moves (`n`) the same moves come again, in any order, and from which move on; null where they never do. */
function lapOf(kinds: readonly string[]): { readonly n: number; readonly from: number } | null {
  const end = kinds.length;
  for (let n = 1; 5 * n <= end; n++) {
    const lap = (i: number): string => kinds.slice(end - (i + 1) * n, end - i * n).sort().join();
    let laps = 1;
    while ((laps + 1) * n <= end && lap(laps) === lap(0)) laps++;
    if (laps >= 5 && laps * n >= end / 2) return { n, from: end - laps * n };
  }
  return null;
}

/** The search on one game. Its seeds decide everything it rolls. */
export class LoopFinder {
  readonly game: Game;
  /** What each piece gives back, by its measure. */
  readonly feeds = new Map<string, number>();
  /** Whether a card or an act was ever done inside a turn. */
  moved = false;
  /** Whether the turn of the deck last asked about went on for some rounds and gave nothing more, or only what was paid for in health; and how many decks of the search did so. */
  private idle = false;
  idled = 0;
  /** Every piece a run can be offered: each card by its better face, and by its plain one too where that does something the better one does not. */
  private readonly pool: readonly Piece[];
  private readonly starters: readonly Piece[];
  private readonly caseId: CaseId;
  /** The cards that bring back what was spent last turn. */
  private readonly takers: ReadonlySet<string>;
  /** What the boss of each act has at the most, on Hard, the first act first. */
  readonly bosses: readonly { readonly act: number; readonly hp: number }[];

  constructor(game: Game, caseId?: CaseId) {
    const { cards, cases, economy, favors, relics, starterDeck } = game.content;
    this.game = { ...game, content: { ...game.content, economy: { ...economy, playsPerTurn: { ...economy.playsPerTurn, limit: LIMIT } } } };
    this.starters = [...new Set(starterDeck)];
    this.takers = new Set(Object.values(cards).filter((c) => JSON.stringify(c).includes('"op":"takeBack"')).map((c) => c.id));
    this.pool = [
      // No reward and no shop has a "special" card: a foe or another card gives it (rule 144). Nor has either what a deal leaves out.
      ...Object.values(cards).flatMap((c) => (c.type === "junk" || c.rarity === "special" || "favor" in c || !isOffered(game, c.id) ? [] : [`${c.id}+`, ...(covers(c.upgraded, c.base) ? [] : [c.id])])),
      ...Object.values(relics).flatMap((x) => (x.place?.at === "none" || !isOffered(game, x.id) ? [] : [`relic ${x.id}`])),
      ...Object.keys(favors ?? {}).map((id) => `jar ${id}`),
    ];
    // An ordinary fight of the first act, with as many foes as one has.
    const fights = Object.values(cases).filter((c) => c.enemies.length > 0).sort((a, b) => Number(b.tier === "normal") - Number(a.tier === "normal") || a.act - b.act || b.enemies.length - a.enemies.length);
    this.caseId = caseId ?? fights[0]!.id;
    const boss = Object.values(cases).filter((c) => c.tier === "boss").map((c) => ({ act: c.act, hp: sum(encOf(this.fight(c.id, "hard", 1, { act: c.act }))?.enemies.map((e) => e.maxHp) ?? []) }));
    this.bosses = boss.filter((b) => b.hp > 0 && boss.every((o) => o.act !== b.act || o.hp <= b.hp)).sort((a, b) => a.act - b.act);
  }
  /** The start of a fight, as a run at its full health comes to it. */
  private fight(caseId: CaseId, difficulty: "regular" | "hard", seed: number, with_: Partial<EncounterSetup>): GameState {
    return encounterState(this.game, { caseId, difficulty, soured: false, deck: [], relics: [], flags: [], hp: this.game.content.economy.maxHp, ...with_ }, seed);
  }

  private def = (p: Piece): CardDef | RelicDef => {
    const { cards, relics, favors } = this.game.content as unknown as { readonly [k in "cards" | "relics" | "favors"]: Readonly<Record<string, CardDef | RelicDef>> };
    return isCard(p) ? cards[plain(p)]! : relics[those("relic ", [p])[0]!] ?? favors[those("jar ", [p])[0]!]!;
  };
  /** Whether it lies in play from the start, and works from there. */
  private stays = (p: Piece): boolean => !isCard(p) || (this.def(p) as CardDef).type === "habit";

  /** The game's own counts that pay for a card and are gone as the turn ends, as energy is (pelagic's mana). */
  private purses = (es: EncSim) => countRefs(this.game).flatMap(({ def, module }) => (def.empties === "turn-end" && def.claims.does.some((d) => d.move === "play") ? [{ def, s: mechState(es, module) as never }] : []));
  private fuel(es: EncSim, n: number): void {
    es.enc.player.energy = n;
    for (const { def, s } of this.purses(es)) def.set(es, s, n);
  }
  /** Energy, cards in hand and acts to be done. */
  private have = (es: EncSim): readonly [number, number, number] => [es.enc.player.energy + sum(this.purses(es).map(({ def, s }) => Number(def.read(es, s)))), es.enc.piles.hand.length, mechActs(es).length];

  /** Puts the first `n` of these cards in hand and the rest on the draw pile: only those a turn could deal, for a card may have gone elsewhere as the fight began. */
  private deal(es: EncSim, uids: readonly CardUid[], n: number): void {
    const { hand, window, unseen, discard } = es.enc.piles;
    const here = new Set([...hand.map((h) => h.uid), ...window, ...unseen, ...discard]);
    const all = uids.filter((u) => here.has(u));
    Object.assign(es.enc.piles, { hand: all.slice(0, n).map((uid) => ({ uid, paired: false })), unseen: all.slice(n), window: [], discard: [] });
  }

  /** The start of a turn with these: what stays is in play, and the rest is dealt as a turn deals it. */
  begin(pieces: readonly Piece[], seed: number): GameState | null {
    const { game, caseId } = this;
    const jars = those("jar ", pieces) as never[];
    const deck = pieces.filter(isCard).map((p) => cardNamed(game, p));
    const state = this.fight(caseId, "regular", seed, { deck, relics: [...new Set(those("relic ", pieces))] as never[], ...(jars.length === 0 ? {} : { favors: jars }) });
    const enc = encOf(state);
    if (enc === null) return null;
    const es = simIn(game, state);
    const stay = Object.values(state.run.deck).filter((c) => game.content.cards[c.card]?.type === "habit").map((c) => c.uid);
    if (stay.length > 0) {
      const { piles, player } = enc;
      const { energy } = player;
      const rest = [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen].filter((u) => !stay.includes(u));
      this.deal(es, [...stay, ...rest], stay.length);
      for (const uid of stay) {
        this.fuel(es, 99);
        const play = playActionsOf(es).find((a) => a.t === "play" && a.card === uid);
        if (play === undefined) return null;
        makeAll(es, play);
        if (es.enc.outcome !== null) return null;
      }
      this.deal(es, rest, game.content.tuning.draw);
      player.energy = energy;
    }
    // A card that brings back what was spent last turn finds two there: another two each time, of a deck that holds more.
    if (pieces.some((p) => this.takers.has(plain(p)))) {
      const { piles } = enc;
      const spent = [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen].filter((u) => !this.takers.has(state.run.deck[u]!.card)).slice(0, 2);
      const left = (us: readonly CardUid[]): CardUid[] => us.filter((u) => !spent.includes(u));
      Object.assign(piles, { hand: piles.hand.filter((h) => !spent.includes(h.uid)), window: left(piles.window), unseen: left(piles.unseen), discard: [...piles.discard, ...spent] });
      enc.spentLast = spent;
    }
    for (const e of enc.enemies) Object.assign(e, { hp: TALL, maxHp: TALL });
    return state;
  }

  /**
   * Finds the feeders. Every card is played in TOURS turns, beside ten others each time, with energy to spare and with
   * little, the acts done between, and a move feeds by what it gives over what it takes. What works from where it lies, in
   * play or in the hand for a card that cannot be played, feeds by what the first two turns of every card give more with it
   * than without, for it may answer only one of them; of those this one takes every `of`th from `at` on.
   */
  measure(seed: number, at = 0, of = 1): void {
    const { game, feeds, starters, pool } = this;
    const gave = (kind: string, n: number): void => void (n > 0 && feeds.set(kind, Math.max(n, feeds.get(kind) ?? 0)));
    const r = rand(seed);
    const played = pool.filter((p) => !this.stays(p));
    const works = new Set(pool);
    type Done = { readonly a: Action; readonly has: readonly [number, number, number] };
    const turns: { readonly begin: (more: readonly Piece[]) => EncSim | null; readonly energy: number; readonly done: readonly Done[] }[] = [];
    for (let tour = 0; tour < TOURS; tour++) for (let from = 0; from < played.length; from += 10) {
      const [cards, energy] = [mixed(played, seed + tour), tour % 2 === 0 ? 9 : 3];
      const begin = (more: readonly Piece[]): EncSim | null => {
        const s = this.begin([...cards.slice(from, from + 10), ...starters.slice(0, 2), ...more], seed);
        if (s === null) return null;
        const [es, uids] = [simIn(game, s), Object.values(s.run.deck).map((c) => c.uid)];
        const held = more.some((p) => !this.stays(p)) ? [uids.pop()!] : [];
        this.deal(es, [...held, ...uids], 9 + held.length);
        return es;
      };
      const es = begin([]);
      const [done, fresh]: [Done[], Set<string>] = [[], new Set(played)];
      while (es !== null && done.length < 14 && es.enc.outcome === null) {
        this.fuel(es, energy);
        const [plays, acts] = [playActionsOf(es), movesOf(es).filter((a) => a.t !== "play")];
        const first = plays.filter((a) => fresh.has(kindOf(es, a)));
        const from = acts.length > 0 && (plays.length === 0 || r.chance(0.3)) ? acts : first.length > 0 ? first : plays;
        if (from.length === 0) break;
        const a = from[r.below(from.length)]!;
        const [was, kind, spent] = [this.have(es), kindOf(es, a), a.t === "play" ? [costOf(es, a), 1, 0] : [0, 0, 0]];
        makeAll(es, a);
        const has = this.have(es);
        done.push({ a, has });
        fresh.delete(kind);
        works.delete(kind);
        gave(kind, sum(has.map((n, i) => Math.max(0, n - was[i]! + spent[i]!))));
      }
      if (tour < 2) turns.push({ begin, energy, done });
    }
    this.moved = turns.some((t) => t.done.length > 0);
    const mine = [...works].filter((_, i) => i % of === at);
    for (const { begin, energy, done } of turns) for (const p of done.length === 0 ? [] : mine) {
      const es = begin([p]);
      let [ahead, n] = [this.stays(p) ? 0 : 1, 0];
      for (const { a, has } of es === null ? [] : done) {
        this.fuel(es!, energy);
        if (es!.enc.outcome !== null || (a.t !== "endTurn" && !canMake(es!, a))) break;
        makeAll(es!, a);
        const [energyNow, hand, acts] = this.have(es!);
        const more = hand - has[1] + acts - has[2];
        n += Math.max(0, energyNow - has[0]) + Math.max(0, more - ahead);
        ahead = Math.max(0, more);
      }
      gave(p, n);
    }
  }

  /** All there is to show for the turn as it stands. */
  numbers(state: GameState): Numbers {
    const { game } = this;
    const copy = (): EncSim => simIn(game, cloneState(state));
    const lost = (es: EncSim): number => sum(es.enc.enemies.map((e) => (e.maxHp === TALL ? TALL - e.hp : 0)));
    const es = copy();
    const { player, enemies } = es.enc;
    const stacks = (s: object, id: string): number => (s as Readonly<Record<string, number>>)[id] ?? 0;
    const out: Record<string, number> = { damage: lost(es), [blockWord(wordsOf(game))]: player.block, health: state.run.hp, gold: state.run.gold, energy: player.energy, [WORTH]: mechValue(es) };
    for (const d of statusTableOf(game)) Object.assign(out, { [d.name]: stacks(player.statuses, d.id), [`${d.name} on foes`]: sum(enemies.map((e) => stacks(e.statuses, d.id))) });
    for (const c of countRefs(game)) {
      const v = readCount(game, state, c);
      if (v !== null) out[c.def.name] = typeof v === "number" ? v : sum(Object.values(v));
    }
    const { menu, goesOn } = payloadsOf(game);
    for (const payload of menu(es).filter((p) => (goesOn?.(es, p) ?? null) === null).slice(0, 6)) {
      const then = copy();
      then.run.hp = TALL;
      let did = 0;
      endTurnThroughEnemyTurn(then, payload, undefined, (x) => void (did = lost(x)));
      if (did >= (out[ENDS] ?? 0)) Object.assign(out, { [ENDS]: did, [TOOK]: TALL - then.run.hp });
    }
    return out;
  }

  /** In what the turn is worth more at `b` than at `a`: in nothing where it was paid for with health or gold, or where the foes have lost no more and she loses more as it ends. */
  private more(a: Numbers, b: Numbers): readonly string[] {
    const up = (k: string): boolean => b[k]! - a[k]! > 1e-6;
    if (b["health"]! < a["health"]! || b["gold"]! < a["gold"]!) return [];
    if (up(ENDS)) return [ENDS];
    if (up(TOOK) || b[TOOK]! >= TALL) return [];
    return [blockWord(wordsOf(this.game)), "health", "gold", "energy", WORTH, ...statusTableOf(this.game).map((d) => (d.behaviour === "hitBonus" ? d.name : `${d.name} on foes`))].filter(up);
  }
  /** The same over three moments. Where what she loses as the turn ends grows from each to the next, a round is paid for with health, and only damage counts: foes that fall hit nobody. */
  private adds([x, y, z]: readonly Numbers[]): boolean {
    const late = this.more(y!, z!);
    const both = this.more(x!, y!).filter((k) => late.includes(k));
    return both.includes(ENDS) || (both.length > 0 && !(z![TOOK]! > y![TOOK]! && y![TOOK]! > x![TOOK]!));
  }

  /**
   * One turn gone on with for as long as it lasts, `most` moves at most. An act that brings the turn back to where it
   * stood is not done again. `way` 0 plays the cheapest first, 1 what was played least, whether or not it costs health,
   * and the others roll between the two; but for 1, what costs health is left for last. `held` are cards it never plays.
   */
  private walk(start: GameState, most: number, way: number, r: Rand, held: ReadonlySet<number>): Walk {
    const { game, feeds } = this;
    const state = cloneState(start);
    const es = simIn(game, state);
    const { turn, player } = es.enc;
    const [moves, kinds]: [Action[], string[]] = [[], []];
    const [often, dear, idle, seen] = [new Map<string, number>(), new Set<string>(), new Set<string>(), new Set<string>()];
    const told = (how: How, n = moves.length): Walk => ({ start, end: state, moves: moves.slice(0, n), kinds: kinds.slice(0, n), how });
    // What the turn had to show at each mark, read only when asked: most turns are over before the third.
    const stood: (() => Numbers)[] = [];
    const mark = (): void => {
      const then = cloneState(state);
      let has: Numbers | null = null;
      stood.push(() => (has ??= this.numbers(then)));
    };
    const adds = (): boolean => this.adds(stood.slice(-3).map((has) => has()));
    /** The turn as it stood before the last move that cost health, and after how many moves; whether the rounds are paid for so, and do damage each time; and her health after each move. */
    let [before, paid]: [{ readonly state: GameState; readonly n: number } | null, boolean] = [null, false];
    const health = [state.run.hp];
    const buys = (): boolean => before !== null && stood.slice(-3).every((has, i, all) => i === 0 || (has()[ENDS] ?? 0) > (all[i - 1]!()[ENDS] ?? 0));
    const bought = (how: How): Walk => {
      const lap = before === null ? null : lapOf(kinds.slice(0, before.n));
      if (before === null || lap === null) return told(how);
      const [first, last] = prices(health.slice(lap.from, before.n + 1), lap.n);
      const need = last > first ? Math.max(...this.bosses.map((b) => b.hp)) : (this.bosses[0]?.hp ?? Infinity);
      if ((this.numbers(before.state)[ENDS] ?? 0) <= need) return told(how);
      return { ...told("bought", before.n), end: before.state };
    };
    /** What each move left her with: energy, cards, and what is on her. */
    const left: (readonly number[])[] = [];
    /** Whether the first `n` moves lived on something that would run out: each round leaves less of it, or, where no round comes again, the last fourth of them took more than is still there. */
    const wanes = (n: number): boolean => {
      const lap = lapOf(kinds.slice(0, n));
      if (lap !== null) return left[n - 1]!.some((x, i) => x < left[n - 1 - 4 * lap.n]![i]!);
      const least = (from: number, to: number, i: number): number => Math.min(...left.slice(n * from, n * to).map((xs) => xs[i]!));
      return left[n - 1]!.some((_, i) => i !== 1 && least(0.5, 0.75, i) - least(0.75, 1, i) > Math.max(4, least(0.75, 1, i)));
    };
    while (moves.length < most || es.enc.pending !== null) {
      const all = movesOf(es).filter((a) => a.t !== "play" || !held.has(a.card));
      let best: { readonly a: Action; readonly kind: string; readonly v: number } | null = null;
      if (es.enc.pending !== null) {
        // A choice from the hand gives a card up, so it is left as soon as it may be; off a list a card is taken, and another.
        const a = all.find((x) => x.t === "chooseCard" && held.has(x.card)) ?? (es.enc.pending.choice.choice === "fromList" ? undefined : all.find((x) => x.t === "doneChoosing")) ?? all[way < 2 ? 0 : r.below(all.length)];
        if (a !== undefined) best = { a, kind: "", v: 0 };
      } else {
        const wild = way > 1 && r.chance(0.25);
        for (const a of all) {
          const kind = kindOf(es, a);
          if (idle.has(kind)) continue;
          const [price, n] = [costOf(es, a) - (feeds.get(kind) ?? 0), often.get(kind) ?? 0];
          const v = wild ? r.next() : (dear.has(kind) && way !== 1 ? 1000 : 0) + (way % 2 === 0 ? 10 * price + n / 10 : 10 * n + price) + r.next() / 20;
          if (best === null || v < best.v) best = { a, kind, v };
        }
      }
      if (best === null) {
        // Nothing is left to do. What was done most is the round, and what came after its last time are leftovers.
        if (paid) return bought("idle");
        const n = kinds.lastIndexOf([...often].reduce((x, y) => (y[1] > x[1] ? y : x), ["", 0])[0]) + 1;
        const lap = stood.length < 2 ? null : lapOf(kinds.slice(0, n));
        if (lap === null || n - lap.from < STOPPED * lap.n || wanes(n)) return told("over");
        mark();
        return adds() ? told("stopped", n) : told("idle");
      }
      const { a, kind } = best;
      const hp = state.run.hp;
      if (a.t === "mech") seen.add(nodeKey(es));
      const stand = dear.has(kind) ? { state: cloneState(state), n: moves.length } : null;
      moves.push(a);
      kinds.push(kind);
      try {
        make(es, a);
      } catch (x) {
        if (x instanceof RangeError) return told("chain");
        throw x;
      }
      if (es.enc.turnState.played >= LIMIT) return told("chain");
      health.push(state.run.hp);
      if (state.run.hp < hp && stand !== null) before = stand;
      if (es.enc.outcome !== null || state.run.hp <= 0 || es.enc.turn !== turn) return bought("over");
      if (a.t === "mech" && seen.has(nodeKey(es))) idle.add(kind);
      if (state.run.hp < hp) dear.add(kind);
      often.set(kind, (often.get(kind) ?? 0) + 1);
      left.push([...this.have(es).slice(0, 2), player.block, ...Object.values(player.statuses).map(Number)]);
      if (es.enc.pending !== null || moves.length < MARKS[stood.length]!) continue;
      mark();
      paid = stood.length >= 3 && !adds();
      if (paid && !buys()) return told("idle");
    }
    return paid ? bought("idle") : told(wanes(moves.length) ? "over" : "endless");
  }

  /** A turn of this deck that goes on for ever and keeps adding, or null: `tries` turns are played, each another way. */
  endless(pieces: readonly Piece[], tries = 6, seed = 7, most = LONG): Endless | null {
    this.idle = false;
    for (let t = 0; t < tries; t++) {
      const r = rand(seed * 100 + t);
      const start = this.begin(pieces, seed * 100 + t);
      if (start === null) return null;
      const held = new Set(t === 0 || this.idle ? [] : pieces.filter(isCard).flatMap((c, i) => (!this.feeds.has(c) && (t === 1 ? this.starters.includes(c) : r.chance(0.5)) ? [i + 1] : [])));
      const walk = this.walk(start, most, t, r, held);
      if (walk.how !== "over" && walk.how !== "idle") return { pieces, walk };
      // It went on and added nothing: one more way, with every card played, and no third.
      if (walk.how === "idle" && this.idle) break;
      this.idle ||= walk.how === "idle";
    }
    return null;
  }

  /** The same with every piece taken out that it goes on without, and every upgrade; null for one that came only of a lucky deal, or that ends after all. It is shrunk by short turns, and by long ones where what is left then ends. */
  shrink(found: Endless, far = WITH): Endless | null {
    const { pieces, walk } = found;
    const goes = (ps: readonly Piece[], most = far): Endless | null => this.endless(ps, 6, 7, most) ?? this.endless(ps, 6, 8, most);
    const used = new Set(walk.kinds.slice(-LONG / 2));
    let least = goes(pieces.filter((p) => this.stays(p) || used.has(p))) ?? goes(pieces);
    for (let i = 0, kept = 0; least !== null && kept < least.pieces.length; i++) {
      const at = i % least.pieces.length;
      const p = least.pieces[at]!;
      const fewer = goes(least.pieces.toSpliced(at, 1)) ?? (p.endsWith("+") ? goes(least.pieces.with(at, plain(p))) : null);
      kept = fewer === null ? kept + 1 : 0;
      least = fewer ?? least;
    }
    const last = least === null ? null : goes(least.pieces, LONG);
    if (last === null) return far < LONG ? this.shrink(found, LONG) : null;
    if (this.room(last.pieces, 0, last.walk.how) === null) return null;
    // Rounds that came often enough are no lucky deal; cards in no order may each have a last time to come.
    const lap = lapOf(last.walk.kinds);
    return last.walk.how !== "endless" || (lap !== null && LONG - lap.from >= ROUNDS * lap.n) ? last : goes(last.pieces, SURE);
  }

  /** With how many cards of the starting deck beside these the turn still goes on, up to `most`, by three deals of each, with others of them each time; null where not even alone. */
  private room(pieces: readonly Piece[], most: number, how: How): number | null {
    const { starterDeck } = this.game.content;
    const goes = (n: number): boolean => [1, 2, 3].some((seed) => this.endless([...pieces, ...mixed(starterDeck, seed).slice(0, n)], 6, seed, how === "bought" ? LONG : WITH) !== null);
    let n = -1;
    while (n < Math.min(most, starterDeck.length) && goes(n + 1)) n++;
    return n < 0 ? null : n;
  }

  /** The pieces a run must find: all but those of the starting deck as it starts, each once. */
  private own(pieces: readonly Piece[]): readonly Piece[] {
    const own = pieces.filter((p) => !this.starters.includes(p));
    return [...new Set((own.length > 0 ? own : pieces).map(plain))];
  }

  /**
   * Every deck there is to try (`all`), and what each gave: each feeder alone, then beside every other feeder, then beside
   * every other piece, with decks of several pieces between, of which this one takes every `of`th from `at` on. A piece
   * that needs no other is left out of what follows, and one that is in TOLD of the turns found is left out of the decks
   * of several.
   */
  search(seed: number, at: number, of: number): { readonly all: number; readonly decks: Iterable<Endless | null> } {
    const { feeds, starters } = this;
    const few = (p: Piece, n: number): readonly Piece[] => times(isCard(p) && !this.stays(p) ? n : 1, p);
    const feed = (p: Piece): number => Math.max(feeds.get(p) ?? 0, feeds.get(plain(p)) ?? 0);
    // The plain face of a card that gives nothing back is no other to go round with than its better one.
    const pool = this.pool.filter((p) => feed(p) > 0 || !isCard(p) || p.endsWith("+"));
    const feeders = pool.filter((p) => feed(p) > 0);
    const rest = pool.filter((p) => feed(p) === 0);
    const beside = (f: Piece, ps: readonly Piece[]): readonly (readonly Piece[])[] => ps.map((p) => [...few(f, 2), ...few(p, 2), ...starters.slice(0, 3)]);
    // Null is a deck of several, rolled when it is its turn: a feeder is the better of two four times in five.
    const plan: readonly (readonly Piece[] | null)[] = [
      ...feeders.map((f) => [...few(f, 3), ...starters.slice(0, 2)]),
      ...mixed(feeders.flatMap((f, i) => beside(f, feeders.slice(i + 1))), seed),
      ...mixed([...feeders.flatMap((f) => beside(f, rest)), ...times(SEVERAL, null)], seed),
    ];
    const several = (r: Rand): readonly Piece[] => {
      const one = (stays: boolean): readonly Piece[] => {
        const like = (p: Piece): boolean => this.stays(p) === stays;
        const fed = r.chance(0.8) && feeders.some(like);
        const from = (fed ? feeders : pool).filter(like);
        if (from.length === 0) return [];
        const [p, q] = [from[r.below(from.length)]!, from[r.below(from.length)]!];
        return few(fed && feed(q) > feed(p) ? q : p, 1 + r.below(2));
      };
      return [...times(r.below(4), true), ...times(1 + r.below(5), false)].flatMap(one).concat(starters.slice(0, r.below(3)));
    };
    const decks = (function* (this: LoopFinder): Generator<Endless | null> {
      const [found, told]: [Endless[], Map<string, number>] = [[], new Map()];
      const known = (d: readonly Piece[]): boolean => found.some((f) => within(f.pieces, d));
      for (let i = 0; i < plan.length; i += i < feeders.length ? 1 : of) {
        if (i === feeders.length) i += at;
        const d = plan[i] ?? several(rand(seed * 100_003 + i));
        const past = d.some((p) => (told.get(plain(p)) ?? 0) >= (plan[i] ? Infinity : TOLD)) || known(d);
        const got = past ? null : this.endless(d, 3, seed + i);
        if (!past && got === null && this.idle) this.idled++;
        const least = got === null ? null : this.shrink(got);
        if (least !== null && !known(least.pieces)) {
          found.push(least);
          const own = this.own(least.pieces);
          for (const p of own) told.set(p, own.length === 1 ? Infinity : (told.get(p) ?? 0) + 1);
          yield least;
        } else if (i >= feeders.length || at === 0) yield null;
      }
    }).call(this);
    return { all: plan.length, decks };
  }

  /** What it is and in which act a run first meets it. */
  private met(p: Piece, run: RunState): string {
    if (p.startsWith("jar ")) return "used up";
    const { game } = this;
    const [d, is] = [this.def(p), isCard(p) ? "card" : "relic"];
    if (d.rarity === "starter") return is === "card" ? "starting deck" : "relic from the start";
    const like = Object.values(game.content.cards).filter((c) => c.rarity === d.rarity && c.type !== "junk");
    const act = game.content.acts.map((a) => a.act).find((n) => (is === "card" ? mechOfferCards(game, { ...run, act: n }, like).includes(d as CardDef) : ((d as RelicDef).acts?.includes(n) ?? true) && mechOffersRelic(game, { ...run, act: n }, (d as RelicDef).id)));
    const shop = d.rarity === "fence" || "shopOnly" in d || "fenceOnly" in d;
    return `${d.rarity === "fence" ? "" : `${d.rarity} `}${is}${act === undefined ? "" : `, act ${act}`}${shop ? ", shop only" : ""}`;
  }

  /** The turn played once more by the public rules, and what a lead wants to know of it; null if the rules refuse a move of it. */
  tell({ pieces, walk: { start, moves, kinds, how } }: Endless): Told | null {
    const { game } = this;
    const named = (p: Piece): string => `${this.def(p).name}${p.endsWith("+") ? "+" : ""}`;
    const [room, whole] = [this.room(pieces, Infinity, how) ?? 0, game.content.starterDeck.length];
    const told = { how, pieces, beside: `${room === whole ? "with the whole starting deck beside them" : room === 0 ? "in a deck of these alone" : `in a deck of these and at most ${room} other card${room === 1 ? "" : "s"}`}${encOf(start)?.spentLast === undefined ? "" : ", two cards spent the turn before"}`, own: this.own(pieces).map(named), short: counted(pieces, named), names: counted(pieces, (p) => `${named(p)} (${this.met(p, start.run)})`) };
    if (how === "chain") return { ...told, round: counted(kinds.filter((k) => k !== "" && !k.startsWith("act ")), named), adds: [], times: 0 };
    const lap = lapOf(kinds);
    const { n, from } = lap ?? { n: 10, from: LONG / 4 };
    const [names, stood]: [string[], GameState[]] = [[], [start]];
    for (const a of moves) {
      const es = simIn(game, stood.at(-1)!);
      names.push(a.t === "play" ? named(kindOf(es, a)) : a.t === "mech" ? mechActName(es, a.id, a.payload) : "");
      const r = step(game, es.state, a, { events: false });
      if (!r.ok) return null;
      stood.push(r.state);
    }
    const [x, y, last, end] = [from + n, from + 3 * n, moves.length - 4 * n, moves.length].map((i) => this.numbers(stood[i]!)) as [Numbers, Numbers, Numbers, Numbers];
    if (how === "bought") {
      const did = end[ENDS]!;
      const beats = this.bosses.filter((b) => b.hp < did).reduce((a, b) => (b.hp > a.hp ? b : a));
      const pays = [...new Set(prices(stood.slice(from).map((x) => x.run.hp), n))].join(" to ");
      return { ...told, round: counted(names.slice(-n).filter((x) => x !== "")), adds: [`${pays} health`, `${Math.round(did)} damage`, `the boss of act ${beats.act} on Hard (${beats.hp})`], times: Math.floor((moves.length - from) / n) };
    }
    if (!this.adds([y, last, end])) return null;
    const adds = [...new Set([ENDS, TOOK, ...Object.keys(end)])].flatMap((k) => {
      if (k === TOOK && end[k]! >= TALL) return [{ k, says: `${TOOK}, soon more than any health` }];
      const [was, late] = [Math.max(0, y[k]! - x[k]!) / 2, (end[k]! - last[k]!) / 4];
      if (late < 0.05 || (k === "damage" && Math.abs(end[k]! - last[k]! - end[ENDS]! + last[ENDS]!) < 1)) return [];
      return [{ k, says: `${Math.round((was || late) * 10) / 10} ${k}${late > was * 1.1 ? " (more each time)" : late < was * 0.9 ? " (less each time)" : ""}` }];
    });
    const shown = adds.filter(({ k }) => k !== WORTH);
    return { ...told, round: lap === null ? null : counted(names.slice(-n).filter((x) => x !== "")), adds: (shown.length > 0 ? shown : adds).slice(0, 5).map(({ says }) => says), times: Math.floor((moves.length - from) / n) };
  }
}
