// The player with all of a strong person's habits (`--habits full`; src/habits.ts, src/first-meeting.ts), each habit held
// on small made-up cases, and whole runs of the fixtures. A share is asked of enough made-up screens that a player at
// another share would fail it.

import { describe, expect, it } from "vitest";
import type { CardId, EnemyDef, Game, GameState, HubOffer, MapRules, Mechanic, RngKey, RunState, Sim } from "@yard/core";
import { cardId, choosingAt, cloneState, enemyDef, legalAction, newRun, observe, relicId, rollCardOffer, seed, step } from "@yard/core";
import type { Bot, Decision } from "../src/index.ts";
import { HabitBot, describeSpec, makeBot, parseFlags, publicModel, splitFlags } from "../src/index.ts";
import { playerOf } from "../src/kit-play.ts";
import { game as stub } from "../../../harness/scaffold/content/index.ts";
import { eitherRest, onMap, pick, player, stubMap, withGift, withModule } from "./habits-cases.ts";

const N = 300;
/** Whether a count of N is one a chance of `p` gives, but for one time in some ten thousand. */
const near = (count: number, p: number, n = N): boolean => Math.abs(count - p * n) <= 4 * Math.sqrt(n * p * (1 - p)) + 1e-9;

/** The map fixture with its one act three times over. */
const threeActs = { ...stubMap, content: { ...stubMap.content, acts: [1, 2, 3].map((act) => ({ ...stubMap.content.acts[0], act })) } } as unknown as Game;

/** The same state with other gold, so that each is a screen of its own. */
const withGold = (s: GameState, gold: number): GameState => ({ ...s, run: { ...s.run, gold } });
const decide = (bot: Bot, game: Game, s: GameState): string => bot.decide(observe(game, s), publicModel(game, s)).key;

/** Plays whole runs, one a seed, and gives each decision to `at`. */
function play(game: Game, bot: Bot, seeds: number, at: (s: GameState, key: string) => void = () => {}): GameState[] {
  return Array.from({ length: seeds }, (_, i) => {
    let s = newRun(game, { seed: seed(i + 1), difficulty: "hard" });
    bot.reset();
    for (let n = 0; n < 3000 && s.screen.screen !== "over"; n++) {
      const key = decide(bot, game, s);
      at(s, key);
      const r = step(game, s, legalAction(game, s, key)!.action, { events: false });
      if (!r.ok) throw new Error(`refused ${key}`);
      s = r.state;
    }
    return s;
  });
}

describe("--habits full: rests and hard fights", () => {
  it("heals more often the more it is hurt, seldom over half its health, and never at full health", () => {
    for (const p of ["--bot greedy", "--bot random"]) {
      const bot = player(eitherRest, `${p} --habits full`);
      const heals = (share: number): number => Array.from({ length: N }, (_, i) => decide(bot, eitherRest, withGold(onMap(eitherRest, "rest", ["fight"], share), i))).filter((k) => k === "offDuty:rest").length;
      const [low, hurt, well, full] = [heals(0.15), heals(0.4), heals(0.7), heals(1)];
      expect([p, near(low!, 0.7), near(hurt!, 0.25), near(well!, 0.14), full]).toEqual([p, true, true, true, 0]);
    }
  });

  it("heals as often where a module's act stands in the rest's place, and takes that act for no gift", () => {
    // The act says what it gives and may be left, as a gift does; the stop has no Study.
    const map = stubMap.content.map!;
    const rules: MapRules = { ...map, kinds: { ...map.kinds, rest: { ...map.kinds["rest"]!, does: { does: "either", of: ["rest"], acts: "work the night" } } } };
    const game = withModule({ ...stubMap, content: { ...stubMap.content, map: rules } }, {
      id: "night",
      hub: {
        menu: (g: Game, run: RunState): HubOffer[] => (choosingAt(g, run) === null ? [] : [{ payload: "work", name: "Work the night", price: "no sleep", gives: "a better card", instead: true }]),
        apply: () => null,
        leave: { worth: () => 0 },
      },
    } as unknown as Partial<Mechanic> & { readonly id: string });
    const bot = player(game, "--bot greedy --habits full");
    const heals = (share: number): number => {
      const keys = Array.from({ length: N }, (_, i) => decide(bot, game, withGold(onMap(game, "rest", ["fight"], share), i)));
      expect(keys.filter((k) => k !== "offDuty:rest" && k !== "mech:night:work")).toEqual([]);
      return keys.filter((k) => k === "offDuty:rest").length;
    };
    const [low, hurt, full] = [heals(0.15), heals(0.4), heals(1)];
    expect([low, near(low!, 0.7), hurt, near(hurt!, 0.25), full]).toEqual([low, true, hurt, true, 0]);
  });

  it("takes what is for sale beside a rest for no gift, though an act in the rest's place gives nothing", () => {
    const game = withModule(eitherRest, {
      id: "forge",
      hub: {
        menu: (g: Game, run: RunState): HubOffer[] => [
          { payload: "raise", name: "Raise a card", price: "2 ore", gives: "a better card" },
          ...(choosingAt(g, run) === null ? [] : [{ payload: "burn", name: "Burn a card", price: "nothing", instead: true as const }]),
        ],
        apply: () => null,
      },
    } as unknown as Partial<Mechanic> & { readonly id: string });
    const never: Bot = { name: "never buys", reset: () => {}, decide: (obs) => ({ key: (obs.legal.find((l) => l.key !== "mech:forge:raise") ?? obs.legal[0]!).key, steps: 0, search: null }) };
    const bot = new HabitBot(game, never, "full", { make: () => never });
    expect(observe(game, onMap(game, "rest", ["fight"], 1)).legal.map((l) => l.key)).toEqual(expect.arrayContaining(["mech:forge:raise", "mech:forge:burn"]));
    expect(decide(bot, game, onMap(game, "rest", ["fight"], 1))).not.toBe("mech:forge:raise");
  });

  it("takes the hard fight at 86 of 100 forks, however hurt, and has no say where every way is hard", () => {
    const bot = player(stubMap, "--bot greedy --habits full");
    for (const share of [0.1, 1]) {
      const hard = Array.from({ length: N }, (_, i) => decide(bot, stubMap, withGold(onMap(stubMap, "fight", ["rest", "elite"], share), i))).filter((k) => k === "travel:2b").length;
      expect([share, hard, near(hard, 0.86)]).toEqual([share, hard, true]);
    }
    expect(pick(stubMap, onMap(stubMap, "fight", ["elite", "elite"], 0.1), "--bot greedy --habits full")).toMatch(/^travel:/);
  });

  it("on a board of leads, takes a hard lead on the last day it is open, and heals or studies on the days off the player under it takes", () => {
    let board: GameState | null = null;
    play(stub, player(stub, "--bot greedy"), 1, (s) => {
      const keys: string[] = observe(stub, s).legal.map((l) => l.key);
      if (keys.includes("follow:scaffold_elite") && keys.includes("offDuty:rest")) board ??= s;
    });
    /** The board with its hard lead open for so many days after today. On Hard the act's first never goes: the board makes the player follow it in the end. */
    const open = (s: GameState, days: number, difficulty: GameState["run"]["difficulty"] = "regular"): GameState => ({ ...s, run: { ...s.run, difficulty, leads: s.run.leads.map((l) => (l.lead === "scaffold_elite" ? { ...l, lastDay: s.run.day + days } : l)) } });
    /** Takes the first of `wants` that is legal. */
    const wants = (...keys: string[]): Bot => ({ name: "wants", reset: () => {}, decide: (obs) => ({ key: (keys.flatMap((k) => obs.legal.filter((l) => l.key === k))[0] ?? obs.legal[0]!).key, steps: 0, search: null }) });
    const days = (under: Bot, left = 0, difficulty?: "hard"): Record<string, number> => {
      const bot = new HabitBot(stub, under, "full", { make: () => under });
      const count: Record<string, number> = {};
      for (let i = 0; i < 4 * N; i++) {
        const s = open(withGold(board!, i), left, difficulty);
        const key = decide(bot, stub, { ...s, run: { ...s.run, hp: Math.floor(0.4 * s.run.maxHp) } });
        count[key] = (count[key] ?? 0) + 1;
      }
      return count;
    };
    const { "follow:scaffold_elite": hard = 0, "offDuty:rest": heal = 0, "offDuty:study": study = 0, ...others } = days(wants("offDuty:rest"));
    expect([hard, near(hard, 0.86, 4 * N), heal, near(heal, 0.25, heal + study), others]).toEqual([hard, true, heal, true, {}]);
    // A lead that is there again tomorrow is no fork: the player under it goes in when it likes, or not today.
    expect(days(wants("follow:scaffold_elite"), 1)).toEqual({ "follow:scaffold_elite": 4 * N });
    expect(Object.keys(days(wants("follow:scaffold_second", "follow:scaffold_third"), 1))).not.toContain("follow:scaffold_elite");
    expect(Object.keys(days(wants("follow:scaffold_second", "follow:scaffold_third"), 0, "hard"))).not.toContain("follow:scaffold_elite");
    // The same on a build from before a lead said it is harder: the act's list of them says it there.
    const silent = (under: Bot): Bot => ({ ...under, name: under.name, reset: () => {}, decide: (obs, model) => under.decide({ ...obs, screen: obs.screen.view === "board" ? { ...obs.screen, leads: obs.screen.leads.map(({ harder: _, ...l }) => l) } : obs.screen }, model) });
    const old = Array.from({ length: N }, (_, i) => {
      const s = open(withGold(board!, i), 0);
      return decide(silent(new HabitBot(stub, wants("offDuty:rest"), "full", { make: () => wants("offDuty:rest") })), stub, s);
    }).filter((k) => k === "follow:scaffold_elite").length;
    expect([old, near(old, 0.86)]).toEqual([old, true]);
    // One that takes no day off is given none.
    expect(Object.keys(days(wants("follow:scaffold_second", "follow:scaffold_third"))).filter((k) => k.startsWith("offDuty"))).toEqual([]);
  });
});

describe("--habits full: gifts", () => {
  /** Two gifts with a debt each, a way out, and an act that hands a taken one back, listed as `order` has them. */
  const debts = (order: "gifts first" | "way out first", how: "may be left" | "lists a way out" | "both" = "both", forced = false): Game =>
    withModule(stubMap, {
      id: "gods",
      run: { init: () => ({ held: [], done: false }), close: (_es: unknown, _s: unknown, r: unknown) => r },
      hub: {
        menu: (_g: Game, _run: RunState, r: { held: string[]; done: boolean } | null): HubOffer[] => {
          if (r === null || r.done) return [];
          const more = forced ? { forced: true as const } : {};
          const gifts = ["Luck", "Speed"].filter((n) => !r.held.includes(n)).map((name) => ({ payload: `take:${name}`, name, price: "a debt", gives: `more ${name}`, ...more }));
          const backs = r.held.map((name) => ({ payload: `back:${name}`, name: `Hand back ${name}`, price: `you lose ${name}`, gives: "The debt goes with it.", ...more }));
          const walk = how === "may be left" ? [] : [{ payload: "walk", name: "Walk on", price: "nothing owed", ...more }];
          return order === "gifts first" ? [...gifts, ...walk, ...backs] : [...walk, ...backs, ...gifts];
        },
        apply: (_sim: Sim, r: { held: string[]; done: boolean } | null, payload: string) => {
          const [verb, name = ""] = payload.split(":");
          const held = r?.held ?? [];
          return verb === "walk" ? { held, done: true } : { held: verb === "take" ? [...held, name] : held.filter((n) => n !== name), done: false };
        },
        ...(how === "lists a way out" ? {} : { leave: { worth: () => -5 } }),
      },
    } as unknown as Partial<Mechanic> & { readonly id: string });

  /** The acts of the module the player takes at a stop, until it goes on. */
  const taken = (game: Game, flags: string): string[] => {
    const bot = player(game, flags);
    let s = onMap(game, "fight", ["fight", "rest"], 0.3);
    s = { ...s, run: { ...s.run, mech: { ...s.run.mech, gods: { held: [], done: false } } } };
    const out: string[] = [];
    for (let i = 0; i < 6; i++) {
      const key = decide(bot, game, s);
      if (!key.startsWith("mech:")) break;
      out.push(key);
      const r = step(game, s, legalAction(game, s, key)!.action, { events: false });
      if (!r.ok) throw new Error("refused");
      s = r.state;
    }
    return out;
  };

  it("takes every gift that may be left, wherever the module lists it, and hands none back", () => {
    const cases = [["both", false], ["both", true], ["may be left", false], ["lists a way out", true]] as const;
    for (const flags of ["--bot greedy", "--bot random", "--bot p4 --la-samples 1 --la-horizon 0"])
      for (const order of ["gifts first", "way out first"] as const)
        for (const [how, forced] of cases) {
          const acts = taken(debts(order, how, forced), `${flags} --habits full`);
          expect([flags, order, how, acts.slice(0, 2).sort()]).toEqual([flags, order, how, ["mech:gods:take:Luck", "mech:gods:take:Speed"]]);
          expect(acts.filter((a) => a.includes("back"))).toEqual([]);
        }
    // The player under it leaves them all: its module prices them under nothing.
    expect(taken(debts("gifts first"), "--bot greedy").filter((a) => a.includes("take"))).toEqual([]);
  });

  it("takes what is offered at every stop once an act, and there after that as the player under it does", () => {
    /** One more dig, offered wherever the run stands: its module says its offers may be left, or names this one a gift with a catch. */
    const digs = (how: "may be left" | "a catch"): Game =>
      withModule(threeActs, {
        id: "seam",
        hub: {
          menu: (): HubOffer[] => [{ payload: "dig", name: "Dig on", price: "noise", gives: "1 ore" }],
          apply: () => null,
          ...(how === "a catch" ? { trap: () => true } : { leave: { worth: () => -1 } }),
        },
      } as unknown as Partial<Mechanic> & { readonly id: string });
    const under = (eager: boolean): Bot => ({ name: "under", reset: () => {}, decide: (obs) => ({ key: (obs.legal.find((l) => (l.key === "mech:seam:dig") === eager) ?? obs.legal[0]!).key, steps: 0, search: null }) });
    for (const how of ["may be left", "a catch"] as const) {
      const game = digs(how);
      const s = onMap(game, "fight", ["fight", "rest"], 1);
      const dug = (eager: boolean): boolean[] => {
        const bot = new HabitBot(game, under(eager), "full", { make: () => under(eager) });
        return [1, 1, 1, 2, 2, 1].map((act, i) => {
          if (i === 5) bot.reset();
          return decide(bot, game, { ...s, run: { ...s.run, act: act as RunState["act"], gold: i } }) === "mech:seam:dig";
        });
      };
      expect([how, dug(false), dug(true)]).toEqual([how, [true, false, false, true, false, true], [true, true, true, true, true, true]]);
    }
  });

  // Last Train's auctions (2026-12-23): each "Sell" gave money and could be left, so it was taken as a gift, card after card.
  // Stays: Last Train: card after card was sold as a gift, 23 December 2026.
  it("takes no trade for a gift: a card or a trophy goes only if the player under it lets it go, a gift beside it or not", () => {
    const cup = { id: relicId("cup"), name: "Cup", rarity: "common", passives: { triggers: [], statics: [] } };
    const holdsCup = { ...threeActs, content: { ...threeActs.content, relics: { [cup.id]: cup } } } as unknown as Game;
    const sale = (purse: boolean): Game =>
      withModule(holdsCup, {
        id: "sale",
        hub: {
          menu: (_g: Game, run: RunState): HubOffer[] => [
            ...Object.keys(run.deck).map((uid) => ({ payload: `card:${uid}`, name: `Sell card ${uid}`, price: "20 gold", gives: "20 gold" })),
            ...run.relics.map((id) => ({ payload: `relic:${id}`, name: `Sell ${id}`, price: "50 gold", gives: "50 gold" })),
            ...(purse && run.gold < 1000 ? [{ payload: "purse", name: "A Purse", price: "all but 1 health", gives: "1000 gold" }] : []),
          ],
          apply: (sim: Sim, _r: unknown, payload: string) => {
            const { run } = sim.state;
            const [what, id] = payload.split(":");
            if (what === "card") delete run.deck[Number(id) as keyof typeof run.deck];
            if (what === "relic") run.relics = run.relics.filter((r) => r !== id);
            run.gold += what === "purse" ? 1000 : 20;
            return null;
          },
          leave: { worth: () => -1 },
        },
      } as unknown as Partial<Mechanic> & { readonly id: string });
    /** What a player that begins with `first` wherever it can does with the habits on: its acts until it goes on, three at most. */
    const acts = (purse: boolean, first: string): string[] => {
      const game = sale(purse);
      const under = (): Bot => ({ name: "under", reset: () => {}, decide: (obs) => ({ key: (obs.legal.find((l) => l.key.startsWith(first)) ?? obs.legal[0]!).key, steps: 0, search: null }) });
      const bot = new HabitBot(game, under(), "full", { make: under });
      const at = onMap(game, "fight", ["fight", "rest"], 1);
      let s: GameState = { ...at, run: { ...at.run, gold: 0, relics: [cup.id] } };
      const out: string[] = [];
      while (out.length < 3) {
        const key = decide(bot, game, s);
        out.push(key.startsWith("mech:") ? key.split(":")[2]! : "goes on");
        if (!key.startsWith("mech:")) break;
        const r = step(game, s, legalAction(game, s, key)!.action, { events: false });
        if (!r.ok) throw new Error("refused");
        s = r.state;
      }
      return out;
    };
    expect([acts(false, "travel"), acts(true, "travel")]).toEqual([["goes on"], ["purse", "goes on"]]);
    expect([acts(false, "mech:sale:card"), acts(true, "mech:sale:relic")[0]]).toEqual([["card", "card", "card"], "relic"]);
  });

  it("takes a gift no module calls a trap, however hurt, where bold does not", () => {
    const game = withGift(false);
    const s = onMap(game, "fight", ["fight", "rest"], 0.1);
    expect(pick(game, s, "--bot greedy --habits full")).toBe("mech:gift:purse");
    expect(pick(game, s, "--bot greedy --habits bold")).not.toBe("mech:gift:purse");
  });
});

describe("--habits full: cards passed", () => {
  /** Twenty commons beside the fixture's own, the pool an offer is drawn from. */
  const pool: Game = (() => {
    const heavy = Object.values(stubMap.content.cards).find((c) => c.id.endsWith("heavy"))!;
    const cards = Array.from({ length: 20 }, (_, i) => ({ ...heavy, id: cardId(`scaffold_c${String(i).padStart(2, "0")}`), name: `Card ${i}` }));
    return { ...threeActs, content: { ...threeActs.content, cards: { ...stubMap.content.cards, ...Object.fromEntries(cards.map((c) => [c.id, c])) } } } as unknown as Game;
  })();
  const rank = (id: string): number => (/c\d\d$/.test(id) ? Number(id.slice(-2)) : -1);
  /** A player that takes the card of the highest number, or, liking all alike, the first; it never skips. */
  const taker = (likes: boolean): Bot => ({
    name: "taker",
    reset: () => {},
    decide: (obs): Decision => {
      const takes = obs.legal.filter((l) => l.action.t === "takeCard");
      const best = likes ? takes.reduce((a, b) => (rank(b.key) > rank(a.key) ? b : a), takes[0]!) : takes[0];
      return { key: (best ?? obs.legal[0]!).key, steps: 0, search: null };
    },
  });
  const offers = (act: number): GameState[] =>
    Array.from({ length: N }, (_, i) => {
      const base = onMap(pool, "fight", ["fight"], 1);
      const run = { ...cloneState(base).run, act: act as RunState["act"], gold: i };
      return { ...base, run, screen: { screen: "reward", queue: [{ choice: "card", options: rollCardOffer(pool, { ...run, seed: seed(9000 + i) }, `test/${i}` as RngKey, "normal") }], later: [], followUps: [], bossClosed: false } } as GameState;
    });
  const best = (s: GameState): number => (s.screen.screen === "reward" && s.screen.queue[0]?.choice === "card" ? Math.max(...s.screen.queue[0].options.map((o) => rank(o.card))) : -1);
  const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;

  it("passes 15, 29 and 47 of 100 rewards by act, the offers it likes least, and takes its best card of the others", () => {
    const bot = new HabitBot(pool, taker(true), "full", { make: () => taker(true) });
    for (const [act, share] of [[1, 0.15], [2, 0.29], [3, 0.47]] as const) {
      const all = offers(act).map((s) => ({ s, key: decide(bot, pool, s) }));
      const passed = all.filter((x) => x.key === "skipCard");
      expect([act, passed.length, near(passed.length, share)]).toEqual([act, passed.length, true]);
      const kept = all.filter((x) => x.key !== "skipCard");
      expect(kept.every((x) => rank(x.key) === best(x.s))).toBe(true);
      expect(mean(kept.map((x) => best(x.s))) - mean(passed.map((x) => best(x.s)))).toBeGreaterThan(3);
      // An offer that holds the best card of all is never passed.
      expect(passed.filter((x) => best(x.s) === 19)).toEqual([]);
    }
  });

  it("passes the same share where the player under it likes all cards alike", () => {
    const bot = new HabitBot(pool, taker(false), "full", { make: () => taker(false) });
    for (const [act, share] of [[1, 0.15], [3, 0.47]] as const) {
      const passed = offers(act).filter((s) => decide(bot, pool, s) === "skipCard").length;
      expect([act, passed, near(passed, share)]).toEqual([act, passed, true]);
    }
  });

  it("has no say in the run's own first choice", () => {
    const bot = new HabitBot(pool, taker(true), "full", { make: () => taker(true) });
    for (const s of offers(3).slice(0, 40)) {
      if (s.screen.screen !== "reward") throw new Error("no reward");
      const opening = { ...s, screen: { ...s.screen, queue: s.screen.queue.map((q) => ({ ...q, opening: true as const })) } } as GameState;
      expect(rank(decide(bot, pool, opening))).toBe(best(s));
    }
  });
});

describe("--habits full: a foe never met", () => {
  /**
   * The fixture with a foe whose hits go past Block: by a mark on the hit, worded or only named, or by a switch in its
   * data, with or without a trait that says so. Guard is worth nothing against it, to a player who knows.
   */
  const past = (how: "named mark" | "ruled mark" | "worded mark" | "switch" | "switch with a trait" | "nothing", sea = "sea"): Game => {
    const [id, dummy] = Object.entries(stubMap.content.enemies)[0]! as [string, EnemyDef];
    const marked = how.endsWith("mark");
    const swing = { ...dummy.pattern.actions[0], effect: [{ op: "attack" as const, amount: 9, times: 1, ...(marked ? { flags: ["sly"] } : {}) }] };
    const foe: EnemyDef = {
      ...dummy,
      pattern: { ...dummy.pattern, actions: [swing], then: { kind: "cycle", order: [swing.id] } },
      ...(how.startsWith("switch") ? { mech: { [sea]: { sly: true } } } : how === "ruled mark" ? { mech: { [sea]: { own: { word: "sly" } } } } : {}),
      ...(how === "switch with a trait" ? { traits: [{ id: "sly", name: "Sly", says: "Its hits go past Block." }] } : {}),
    };
    const other: EnemyDef = { ...dummy, id: "scaffold_other" as EnemyDef["id"], mech: { [sea]: {} } };
    const game = { ...stubMap, content: { ...stubMap.content, enemies: { [id]: foe, [other.id]: other } } } as Game;
    return withModule(game, {
      id: sea,
      hitWords: (_g, flag) => (flag !== "sly" ? null : how === "worded mark" ? "goes past your Block" : "Sly"),
      beforeBlock: (es, _s, hit) => {
        const from = hit.source.src === "enemy" ? hit.source.enemy : null;
        const e = es.enc.enemies.find((x) => x.uid === from);
        const data = e === undefined ? undefined : (enemyDef(es.game.content, e.enemy).mech?.[sea] as { sly?: true } | undefined);
        return { pass: hit.amount, block: !(hit.flags.includes("sly") || data?.sly === true) };
      },
    });
  };

  /** Guards played on the first turn and after it, in a run's first fight and in its later ones. */
  const guards = (game: Game, flags: string) => {
    const n = { first: 0, rest: 0, later: 0 };
    let fight = 0;
    let was = "board";
    play(game, player(game, flags), 3, (s, key) => {
      if (s.run.closed.length === 0 && s.screen.screen !== "encounter") fight = 0;
      if (s.screen.screen === "encounter" && was !== "encounter") fight++;
      was = s.screen.screen;
      if (s.screen.screen !== "encounter" || !key.startsWith("play:")) return;
      const card = s.run.deck[Number(key.split(":")[1]) as keyof typeof s.run.deck]?.card as CardId | undefined;
      if (card === undefined || !card.endsWith("guard")) return;
      if (fight > 1) n.later++;
      else if (s.screen.enc.turn === 1) n.first++;
      else n.rest++;
    });
    return n;
  };

  it("does not know what a mark means that the screen only names, until a hit with it has landed", () => {
    const n = guards(past("named mark"), "--bot t2 --habits full");
    expect([n.first > 0, n.rest, n.later]).toEqual([true, 0, 0]);
  });

  // Stays: the promise that a player goes by what the page shows, 23 December 2026.
  it("does not know a rule the screen never says, until the first fight is over", () => {
    const n = guards(past("switch"), "--bot t2 --habits full");
    expect([n.first > 0, n.rest > 0, n.later]).toEqual([true, true, 0]);
  });

  // Stays: Last Train: what its badges say was not known, 24 December 2026.
  it("knows a switch from the start in a game whose page writes it on the foe", () => {
    // 2026-12-24: Last Train's badges said what a Highball brings, and the player walked into it for a whole fight.
    expect(guards(past("switch", "train"), "--bot t2 --habits full")).toEqual({ first: 0, rest: 0, later: 0 });
  });

  it("knows from the start what the screen says in words, on the move or as a trait", () => {
    for (const how of ["worded mark", "switch with a trait"] as const) expect([how, guards(past(how), "--bot t2 --habits full")]).toEqual([how, { first: 0, rest: 0, later: 0 }]);
    // The player under it knows every one of them, and the case is one where a plain hit is worth a Guard.
    for (const how of ["named mark", "switch"] as const) expect([how, guards(past(how), "--bot t2")]).toEqual([how, { first: 0, rest: 0, later: 0 }]);
    expect(guards(past("nothing"), "--bot t2").first).toBeGreaterThan(0);
  });

  it("knows a mark that the foe's own rule is about, so a rule that looks for it in his moves finds it", () => {
    expect(guards(past("ruled mark"), "--bot t2 --habits full")).toEqual({ first: 0, rest: 0, later: 0 });
  });

  it("finds out from a play the game refuses, and plays on", () => {
    // Every fight has a weak second foe whose hits are worth stopping, and which no card can be aimed at.
    const [id, dummy] = Object.entries(stubMap.content.enemies)[0]! as [string, EnemyDef];
    const shy: EnemyDef = { ...dummy, id: "scaffold_shy" as EnemyDef["id"], hp: 6, mech: { sea: { shy: true } } };
    const cases = Object.fromEntries(Object.entries(stubMap.content.cases).map(([k, c]) => [k, { ...c, enemies: [{ ...c.enemies[0]!, enemy: shy.id }, ...c.enemies] }]));
    const { mechanics } = stubMap.rules;
    const aimable: Mechanic["aimable"] = (es, _s, uid) => (enemyDef(es.game.content, es.enc.enemies.find((e) => e.uid === uid)!.enemy).mech?.["sea"] as { shy?: true } | undefined)?.shy !== true;
    const game = {
      ...stubMap,
      content: { ...stubMap.content, cases, enemies: { [id]: dummy, [shy.id]: shy } },
      rules: { ...stubMap.rules, mechanics: { ...mechanics, defining: { ...mechanics.defining, aimable } } },
    } as Game;
    const hoped = { n: 0 };
    const flags = splitFlags("--bot t2");
    const make = (g: Game): Bot => {
      const bot = makeBot(g, parseFlags(flags).spec);
      return { name: bot.name, reset: () => bot.reset(), decide: (obs, model) => {
        const d = bot.decide(obs, model);
        if (obs.screen.view === "encounter" && obs.screen.enemies.some((e) => e.enemy === shy.id && d.key.endsWith(`:e${e.uid}`))) hoped.n++;
        return d;
      } };
    };
    const ends = play(game, new HabitBot(game, make(game), "full", { make }), 3);
    expect(ends.map((s) => s.screen.screen)).toEqual(["over", "over", "over"]);
    // One such play a run: the first fight tells it.
    expect(hoped.n).toBe(3);
  });

  it("plays a fight with nothing hidden as the player under it does", () => {
    const under = player(stubMap, "--bot t2");
    let same = 0;
    play(stubMap, player(stubMap, "--bot t2 --habits full"), 2, (s, key) => {
      if (s.screen.screen !== "encounter") return;
      expect(key).toBe(decide(under, stubMap, s));
      same++;
    });
    expect(same).toBeGreaterThan(50);
  });
});

describe("--habits full without a habit", () => {
  it("leaves that decision to the player under it, and every other to the habits", () => {
    const gift = withGift(false);
    // Hurt, greedy heals, goes round the hard fight and leaves the gift; so each habit shows.
    const screens = { rest: { game: eitherRest, at: onMap(eitherRest, "rest", ["fight"], 0.4) }, hard: { game: stubMap, at: onMap(stubMap, "fight", ["rest", "elite"], 0.4) }, gift: { game: gift, at: onMap(gift, "fight", ["fight", "rest"], 0.4) } };
    for (const [habit, { game, at }] of Object.entries(screens)) {
      const chosen = (flags: string): string[] => {
        const bot = player(game, `--bot greedy${flags}`);
        return Array.from({ length: 60 }, (_, i) => decide(bot, game, withGold(at, i)));
      };
      const [own, full] = [chosen(""), chosen(" --habits full")];
      expect([habit, full]).not.toEqual([habit, own]);
      for (const out of Object.keys(screens)) expect([habit, out, chosen(` --habits full-${out}`)]).toEqual([habit, out, out === habit ? own : full]);
    }
  });
});

describe("--habits full: a run", () => {
  const keys = (game: Game, flags: string, seeds = 3): string[] => {
    const out: string[] = [];
    play(game, player(game, flags), seeds, (_s, key) => out.push(key));
    return out;
  };

  it("ends, on every fixture, and plays the same way twice; another salt plays another way", () => {
    for (const game of [stub, stubMap, eitherRest]) {
      const once = keys(game, "--bot greedy --habits full");
      expect(keys(game, "--bot greedy --habits full")).toEqual(once);
      expect(keys(game, "--bot greedy --habits full --salt 18")).not.toEqual(once);
      expect(play(game, player(game, "--bot greedy --habits full"), 4).every((s) => s.screen.screen === "over")).toBe(true);
    }
  });

  // Pelagic, 23 December 2026: its cards got other words and no other rules, and the twenty starts of the player with
  // habits went another way from Act 1 on, 3 won where 9 were.
  // Stays: Pelagic: other words gave other runs, 23 December 2026.
  it("decides the same where a card or a trophy is told in other words", () => {
    const bot = player(eitherRest, "--bot greedy --habits full");
    const other = player(eitherRest, "--bot greedy --habits full");
    const again = <T extends { readonly text: string }>(things: readonly T[]): T[] => things.map((t) => ({ ...t, text: `In other words: ${t.text}` }));
    let checked = 0;
    play(eitherRest, bot, 6, (s, key) => {
      if (s.screen.screen === "encounter") return;
      const obs = observe(eitherRest, s);
      expect(other.decide({ ...obs, run: { ...obs.run, deck: again(obs.run.deck), relics: again(obs.run.relics) } }, publicModel(eitherRest, s)).key).toBe(key);
      checked++;
    });
    expect(checked).toBeGreaterThan(60);
  });

  it("decides the same on states that differ only in what a player cannot see", () => {
    const bot = player(eitherRest, "--bot greedy --habits full");
    const other = player(eitherRest, "--bot greedy --habits full");
    let checked = 0;
    play(eitherRest, bot, 6, (s, key) => {
      if (s.screen.screen === "encounter") return;
      expect(decide(other, eitherRest, { ...s, run: { ...s.run, seed: seed(777 + checked) } })).toBe(key);
      checked++;
    });
    expect(checked).toBeGreaterThan(60);
  });

  // Stays: the same start gives the same run, by either command, 22 December 2026.
  it("plays the same run through the kit as by the sim's own flags, salt for salt", async () => {
    const kit = await playerOf({ game: "stub-map", pack: { module: "yard/games/stub-map/content/index.ts", export: "game" }, player: "--bot greedy", laid: { habits: "full" } });
    for (const [salt, flags] of [[0, ""], [1, " --salt 18"]] as const) {
      const rows = await Promise.all([1, 2, 3].map((n) => kit.play({ seed: n, difficulty: "hard", salt })));
      const own = play(stubMap, player(stubMap, `--bot greedy --habits full${flags}`), 3);
      const deckOf = (s: GameState): string[] => observe(stubMap, s).run.deck.map((c) => `${c.card}${c.upgraded ? "+" : ""}`);
      expect(rows.map((r) => [r.act, r.day, [...r.deck].sort()])).toEqual(own.map((s) => [s.run.act, s.run.day, deckOf(s).sort()]));
    }
  });

  it("is a flag of every run command, its salt in the run's record only where it is not the usual one", () => {
    const none = parseFlags(splitFlags("--game stub --bot t2"));
    const full = parseFlags(splitFlags("--game stub --bot t2 --habits full"));
    expect(describeSpec(full)).toBe(`${describeSpec(none)} habits=full`);
    expect(describeSpec(parseFlags(splitFlags("--game stub --bot t2 --habits full --salt 3")))).toBe(`${describeSpec(none)} habits=full salt=3`);
    expect(makeBot(stub, full.spec)).toBeInstanceOf(HabitBot);
    expect(() => new HabitBot(stub, player(stub, "--bot greedy"), "full")).toThrow(/make/);
  });
});
