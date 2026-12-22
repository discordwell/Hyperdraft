// The hunts (T4 unit hunts, 2026-12-19): the 26 foes, the 20 fights and the seven kit pieces of content/keys.ts, as
// content/{foes,fights,kit}.ts write them, joined to the fixture's game (test/helpers/fixture.ts) until the pack lands.
// Each fight opens through the engine as its data says; the shark is section 9's; Carmine's fight opens on the whale
// with his ring round him and the kit on Maren's side.

import { describe, expect, it } from "vitest";
import type { EncSim, EnemyState, Game, GameState } from "../../../packages/core/src/index.ts";
import { cardId, indexById, rewardCards } from "../../../packages/core/src/index.ts";
import { story } from "../bible/story.ts";
import { FAMILY_MARK, FIGHT_DEFS, FIGHT_SPECS, WHALE, fightId } from "../content/fights.ts";
import { FOE_DEFS, HUNTER_SPECS, KIN_SPECS, foeId, strikePowerOf } from "../content/foes.ts";
import { KIT_BODIES, KIT_CARDS, KIT_DEFS } from "../content/kit.ts";
import { FIGHTS, FOES, KIN, KIT, STARTER, STATUS, hunterOf } from "../content/keys.ts";
import { caseOf, cardOf, foeOf, idOf } from "../mechanics/fall/data.ts";
import { fall } from "../mechanics/fall/index.ts";
import { KIT_KIND, kitName } from "../mechanics/fall/run.ts";
import { fallCardText } from "../mechanics/fall/words.ts";
import { endTurn, fallIn, read } from "./helpers/fight.ts";
import { deal, game as fixture } from "./helpers/fixture.ts";

/** The fixture's game with the hunts' foes, fights and kit pieces beside its own. */
function withHunts(base: Game): Game {
  const c = base.content;
  return { ...base, content: { ...c, enemies: { ...c.enemies, ...indexById(FOE_DEFS) }, cases: { ...c.cases, ...indexById(FIGHT_DEFS) }, cards: { ...c.cards, ...indexById(KIT_DEFS) } } };
}

const game = withHunts(fixture);

const open = (key: string, kit?: readonly string[]): GameState => deal(game, idOf(key), STARTER, kit === undefined ? {} : { kit });
const enemiesOf = (s: GameState): readonly EnemyState[] => read(game, s).enc.enemies;
const shown = (e: EnemyState): string | null => e.intent?.action ?? null;
const standing = (es: EncSim) => es.enc.enemies.filter((e) => e.hp > 0);
const defOf = (key: string) => game.content.enemies[foeId(key)]!;
const order = (key: string): readonly string[] => {
  const then = defOf(key).pattern.then;
  if (then.kind !== "cycle") throw new Error(`${key} has no cycle`);
  return then.order;
};

/** The first move a foe makes in a fight: the one it opens on, else its round's first. */
const firstOf = (key: string): string => defOf(key).pattern.opener[0] ?? order(key)[0]!;

describe("the hunts' content", () => {
  it("holds the 26 foes and the 20 fights of keys.ts, in its order, each fight led by its own hunter", () => {
    expect(FOE_DEFS.map((e) => e.id)).toEqual(FOES.map(idOf));
    expect(FIGHT_DEFS.map((c) => c.id)).toEqual(FIGHTS.map((f) => idOf(f.key)));
    expect(Object.keys(HUNTER_SPECS).sort()).toEqual(FIGHTS.map((f) => f.key).sort());
    expect(Object.keys(FIGHT_SPECS).sort()).toEqual(FIGHTS.map((f) => f.key).sort());
    for (const f of FIGHTS) {
      const c = FIGHT_DEFS.find((x) => x.id === fightId(f.key))!;
      expect([c.act, c.tier]).toEqual([f.act, f.tier]);
      expect(c.enemies[0]?.enemy).toBe(foeId(hunterOf(f.key)));
      expect(c.enemies.slice(1).every((slot) => foeOf(game, slot.enemy)?.role === "kin")).toBe(true);
      const hunter = foeOf(game, foeId(hunterOf(f.key)))!;
      expect([hunter.role, hunter.family]).toEqual(["hunter", f.family]);
      expect(defOf(hunterOf(f.key)).acts).toEqual([f.act]);
      // A fight shows its family's mark on the map; a boss stands alone as the act's last stop.
      expect(c.marks).toEqual(f.tier === "boss" ? undefined : [FAMILY_MARK[f.family]]);
    }
  });

  it("passes the fall's check: one hunter a hunt, a kin strikes for its power, a Call brings a kin up to six", () => {
    expect(fall.check!(game)).toEqual([]);
  });

  it("gives each hunter its strikes' mean as its power, and is dark for the lure's hunters and the eye alone", () => {
    for (const f of FIGHTS) {
      const key = hunterOf(f.key);
      expect(foeOf(game, foeId(key))!.power).toBe(strikePowerOf(defOf(key).pattern.actions.filter((a) => order(key).includes(a.id))));
    }
    const dark = FIGHTS.filter((f) => foeOf(game, foeId(hunterOf(f.key)))!.dark === true).map((f) => f.key);
    expect(dark).toEqual(["a2-first-lamp", "a2-red", "a2-giant"]);
  });

  it("stands every kind of kin in a fight or behind a Call", () => {
    const called = FOE_DEFS.flatMap((e) => e.pattern.actions.flatMap((a) => a.effect.flatMap((op) => (op.op === "summon" ? [op.enemy as string] : []))));
    const placed = FIGHT_DEFS.flatMap((c) => c.enemies.map((slot) => slot.enemy as string));
    for (const k of KIN) expect([...called, ...placed]).toContain(idOf(k));
    expect(defOf("kin-thread").mech).toMatchObject({ fall: { stings: true } });
  });

  it("reads the deeds the story places: together and untouched in each fight, a crowd at the shark's, none at the whale", () => {
    for (const f of FIGHTS) {
      const deeds = caseOf(game, fightId(f.key)).deeds ?? [];
      const want = f.key === "a1-shark" ? ["together", "untouched", "crowd"] : f.key === "boss-2" ? ["untouched"] : f.key === "boss-3" ? [] : ["together", "untouched"];
      expect([f.key, deeds]).toEqual([f.key, want]);
    }
  });
});

describe("the fights, through the engine", () => {
  it("opens each fight with its hunter at its health, its kin as listed and its fall", () => {
    for (const f of FIGHTS) {
      const s = open(f.key);
      const es = read(game, s);
      expect([f.key, es.enc.caseId]).toEqual([f.key, fightId(f.key)]);
      expect(es.enc.enemies.map((e) => e.enemy)).toEqual([foeId(hunterOf(f.key)), ...FIGHT_SPECS[f.key]!.kin.map(foeId)]);
      for (const e of es.enc.enemies) expect([f.key, e.hp]).toEqual([f.key, game.content.enemies[e.enemy]!.hp]);
      expect([f.key, fallIn(game, s).fall]).toEqual([f.key, f.key === "boss-3" ? WHALE : 0]);
      for (const e of es.enc.enemies) expect([f.key, shown(e)]).toEqual([f.key, firstOf(FOES.find((k) => foeId(k) === e.enemy)!)]);
    }
  });

  // The owner, 2026-12-22: "on your first turn they're already eating ... you're not getting that food". Regression: a
  // squid's round began with Eat 2, so Carmine's ring ate 8 of the whale's 20 before a follower of hers could eat, and a
  // squid Called over food ate before it did anything else.
  it("no foe's first move in a fight is an Eat, food on the floor or not, a Called kin's included", () => {
    const eats = (key: string, id: string) => defOf(key).pattern.actions.find((a) => a.id === id)!.effect.some((op) => op.op === "mech" && op.ev === "eat");
    for (const key of FOES) expect([key, eats(key, firstOf(key))]).toEqual([key, false]);
    const s = open("boss-3");
    expect(fallIn(game, s).fall).toBe(WHALE);
    expect(enemiesOf(s).map(shown)).toEqual(["call", "strike_2", "strike_2", "strike_2", "strike_2"]);
    // Carmine's Call comes over the whale's 20 as well: the squid it brings strikes first.
    const next = endTurn(game, s).state;
    expect(fallIn(game, next).fall).toBe(WHALE);
    expect(shown(enemiesOf(next).at(-1)!)).toBe("strike_2");
  });

  // The owner, 2026-12-21: "taking unavoidable T1 damage feels bad"; the first ink is worth holding for a strike seen coming.
  it("no hunter strikes on turn one, and each has one strike bigger than its others, Through, once in its round of moves", () => {
    for (const f of FIGHTS) {
      const hunter = read(game, open(f.key)).enc.enemies[0]!;
      const moves = defOf(hunterOf(f.key)).pattern;
      const strikes = (id: string) => moves.actions.find((a) => a.id === id)!.effect.flatMap((op) => (op.op === "attack" ? [{ n: (op.amount as number) * (op.times as number), through: op.flags?.includes("through") === true }] : []));
      expect([f.key, strikes(shown(hunter)!)]).toEqual([f.key, []]);
      const round = order(hunterOf(f.key)).flatMap(strikes).sort((a, b) => b.n - a.n);
      expect([f.key, round[0]!.through, round[0]!.n > (round[1]?.n ?? 0)]).toEqual([f.key, true, true]);
    }
  });

  it("plays three turns of each fight with no orders given, the hunt's moves coming round as its data writes them", () => {
    for (const f of FIGHTS) {
      let s = open(f.key);
      for (let turn = 0; turn < 3; turn++) {
        const before = standing(read(game, s)).length;
        const callers = standing(read(game, s)).filter((e) => shown(e) === "call").length;
        s = endTurn(game, s).state;
        if (s.screen.screen !== "encounter" || s.screen.enc.outcome !== null) break;
        // A Call brings one kin while fewer than six stand; nothing of the hunt dies, as no follower struck.
        expect([f.key, turn, standing(read(game, s)).length]).toEqual([f.key, turn, Math.min(before + callers, 1 + 6)]);
      }
    }
  });

  it("opens the shark's fight on a Grow, then goes round its strikes, its Eat skipped over an empty floor", () => {
    let s = open("a1-shark");
    const [shark, ...kin] = enemiesOf(s);
    expect([shark!.hp, kin.length]).toEqual([24, 0]);
    expect(order(hunterOf("a1-shark"))).toEqual(["strike_7_through", "eat_3", "strike_13_through"]);
    const seen: (string | null)[] = [shown(shark!)];
    for (let turn = 0; turn < 3; turn++) {
      s = endTurn(game, s).state;
      seen.push(shown(enemiesOf(s)[0]!));
    }
    // Nothing died, so the fall stays empty and the Eat is never shown.
    expect(seen).toEqual(["grow_1", "strike_7_through", "strike_13_through", "strike_7_through"]);
  });

  it("opens Carmine's fight on the whale's 20 with his ring of four striking, his Call first, and the kit on her side", () => {
    const kit = ["kit-first", "kit-freed", "kit-sparks", "kit-deserter", "kit-unfed", "kit-pigs"];
    const s = open("boss-3", kit);
    const [carmine, ...ring] = enemiesOf(s);
    expect([carmine!.hp, shown(carmine!)]).toEqual([72, "call"]);
    expect(ring.map(shown)).toEqual(["strike_2", "strike_2", "strike_2", "strike_2"]);
    expect(fallIn(game, s).fall).toBe(WHALE);
    // The floor's six: the first ones there's three bodies, then the pieces in the run's order; the rest wait.
    const f = fallIn(game, s);
    expect(f.followers.map((x) => x.kind)).toEqual(["kit-first", "kit-first", "kit-first", "kit-freed", "kit-sparks", "kit-deserter"]);
    expect(f.followers.every((x) => !x.isNew)).toBe(true);
  });

  // Regression (the integrator, T4 round 1): initFall joined one body a piece, so a full kit stood as seven, and no
  // kit body fired its `joins` triggers, so the firefly squid dazzled nothing.
  it("stands a full kit as nine bodies, the three past the floor waiting, and the firefly squid's flash dazzles the biggest kin", () => {
    const s = open("boss-3", ["kit-first", "kit-freed", "kit-sparks", "kit-deserter", "kit-unfed", "kit-pigs"]);
    const f = fallIn(game, s);
    expect([...f.followers.map((x) => x.kind), ...f.kitWaiting].length).toBe(9);
    expect(f.kitWaiting).toEqual(["kit-unfed", "kit-pigs", "kit-pigs"]);
    const [, ...ring] = enemiesOf(s);
    const dazzled = (e: EnemyState): boolean => ((e.statuses as Readonly<Record<string, number>>)[STATUS.dazzled] ?? 0) > 0;
    expect(ring.filter(dazzled)).toHaveLength(1);
    const dark = open("boss-3", ["kit-first", "kit-freed", "kit-deserter"]);
    expect(enemiesOf(dark).some(dazzled)).toBe(false);
  });

  it("stands no kit in any other fight, though the run holds one", () => {
    const s = open("a3-spider", ["kit-first"]);
    expect(fallIn(game, s).followers).toEqual([]);
  });
});

describe("who comes to the whale", () => {
  it("makes each piece a follower the floor can stand, named as the story names it", () => {
    const named = (piece: (typeof KIT)[number]): string | undefined => {
      const c = story.collectible!;
      const kind = KIT_KIND[piece];
      return c.fixed.kind === kind ? c.fixed.name : [...c.carried, ...c.finds].find((p) => p.kind === kind)?.name;
    };
    expect(Object.keys(KIT_CARDS)).toEqual([...KIT]);
    for (const piece of KIT) {
      const fc = cardOf(game, cardId(idOf(piece)));
      expect([piece, fc?.kind]).toEqual([piece, "follower"]);
      expect(kitName(game, piece).toLowerCase()).toBe(named(piece));
      const def = game.content.cards[cardId(idOf(piece))]!;
      // Its words render as a card's, and the firefly squid's say what its flash does.
      expect(fallCardText(game, def, 0)).toMatch(piece === "kit-sparks" ? /Dazzled/ : /\S/);
    }
  });

  it("deals no piece in an offer: a piece is the case's, never the deck's", () => {
    const offered = new Set(rewardCards(game).map((c) => c.id as string));
    for (const piece of KIT) expect(offered.has(idOf(piece))).toBe(false);
  });

  it("comes to nine bodies with one squid left behind: the first ones there three, the sea pigs two", () => {
    const full = KIT.filter((k) => k !== "kit-deserter-late");
    expect(full.reduce((n, k) => n + KIT_BODIES[k], 0)).toBe(9);
    expect(KIT_CARDS["kit-deserter"].data.faces[0].body).toEqual({ power: 3, toughness: 3 });
    expect(KIT_CARDS["kit-deserter-late"].data.faces[0].body).toEqual({ power: 1, toughness: 1 });
  });

  it("sizes the kin as their kind's numbers", () => {
    for (const k of KIN) {
      const spec = KIN_SPECS[k];
      expect([k, defOf(k).hp, foeOf(game, foeId(k))!.power]).toEqual([k, spec.toughness, spec.power]);
    }
  });
});
