// T5 r3's findings (the three lookers, 2026-12-11; the run's results/T5/r3/p0/looker-*.md): one test for each defect
// the fixer took, each failing until the defect is fixed at its cause. A finding's id is its looker's (R for the rules
// looker's numbered findings, S for the screen's, N for the first-timer's).

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../packages/core/src/index.ts";
import { observe, relicDef, relicText } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import { mix, mixString, seedsOf } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { fightId, trophyId } from "../content/keys.ts";
import { TROPHIES } from "../content/relics.ts";
import { dareNarrate } from "../mechanics/dare/index.ts";
import type { KindKey } from "../mechanics/pen/cards.ts";
import { kindId } from "../mechanics/pen/cards.ts";
import { PEN_TUNING } from "../mechanics/pen/tuning.ts";
import { penValue } from "../mechanics/pen/value.ts";
import { penNarrate, penView } from "../mechanics/pen/words.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { NO_TROPHIES, TROPHY_KEYS } from "../mechanics/types.ts";
import { deckFor } from "../players/decks.ts";
import { botFor } from "../players/forks.ts";
import { fightStart, playFight } from "../players/record.ts";
import { sized } from "../players/sizes.ts";
import { CHASSIS_WORDS } from "../../../packages/core/src/index.ts";
import { deckOf, edit, holdIn, penEvents, penIn, play, press, read, toHand } from "./helpers/pen-fixture.ts";
import { caseId, relicId } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";

/** A fight of the real pack: the case by its key, the deck by kind, the run's trophies, on a seed (as probes-r2's). */
function packFight(key: string, deck: readonly KindKey[], trophies: readonly TrophyKey[] = [], seed = 1, hp = 70): GameState {
  return encounterState(
    pack,
    { caseId: caseId(`beast_${key}`), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false, tier: 0 })), relics: trophies.map((k) => relicId(trophyId(k))), flags: [], hp },
    seed,
  );
}

const value = (s: GameState): number => penValue(read(s, pack), penIn(s, pack));
const screen = (st: GameState): string[] => renderObservation(observe(pack, st)).split("\n");
const told = (before: GameState, r: { readonly state: GameState; readonly events: Parameters<typeof narrate>[0] }): string => narrate(r.events, observe(pack, before), observe(pack, r.state)).join("\n");

/** Five Put Up Bars and five Ducks: a deck whose bars are all in one half. */
const HALVES: readonly KindKey[] = ["put_up_bars", "put_up_bars", "put_up_bars", "put_up_bars", "put_up_bars", "duck", "duck", "duck", "duck", "duck"];

/** The hand put down, and the draw pile made of one kind's cards (the rest in the discard): what the next hand draws. */
function drawPileOf(s0: GameState, kind: KindKey): (es: Parameters<Parameters<typeof edit>[1]>[0]) => void {
  return (es) => {
    const p = es.enc.piles;
    const all = [...p.hand.map((h) => h.uid), ...p.unseen, ...p.discard, ...p.window];
    p.hand = [];
    p.window = [];
    p.unseen = all.filter((u) => deckOf(s0, kind).includes(u));
    p.discard = all.filter((u) => !deckOf(s0, kind).includes(u));
  };
}

describe("R1: the leaf prices a burst at the next press from the bars the next hand can put up", () => {
  it("a held moth beside two the scarecrow brings to their nerve: a draw pile of Ducks is a burst coming, a pile of Put Up Bars is not", () => {
    const s0 = packFight("moths", HALVES);
    const at = (kind: KindKey): GameState =>
      edit(s0, (es, p) => {
        const [a, b, c] = es.enc.enemies;
        holdIn(es, p, a!.uid);
        p.bars = 10;
        // Each one short of its nerve: the scarecrow (one held) brings both to it as the next turn starts.
        b!.hp = 1;
        c!.hp = 1;
        drawPileOf(s0, kind)(es);
      }, pack);
    // The push at the next press is 18 against the 9 bars the rattle leaves: five Put Up Bars put up 20 past the panic
    // their noise adds, five Ducks none. Before the fix both read the deck's half (15 bars), and were priced alike.
    expect(value(at("duck"))).toBeLessThan(value(at("put_up_bars")) - 8);
  });

  it("a moth the scarecrow brings within the pot's reach is coming: a pen with no bars for it is priced as a burst", () => {
    const s0 = packFight("moths", HALVES);
    const at = (pot: number): GameState =>
      edit(s0, (es, p) => {
        const [a, b, c] = es.enc.enemies;
        holdIn(es, p, a!.uid);
        holdIn(es, p, b!.uid);
        p.bars = 16;
        p.pot = pot;
        // Three short: the scarecrow (two held) gives 2, and a pot of 2 covers the last.
        c!.hp = 3;
        drawPileOf(s0, "duck")(es);
      }, pack);
    // Before the fix the moth was read as staying loose whatever the pot: the two values were a few points apart.
    expect(value(at(2))).toBeLessThan(value(at(0)) - 8);
  });

  it("the reference player no longer bursts at every press with the days deck of twenty-four against the Hall Moths at Act 3's size", () => {
    // Dev seed 1000017: it held three moths with a draw pile of loud bars to come, burst on turn 4 and at every press after.
    const game = sized(pack, { act: 3, bps: 10_000 });
    const keys = deckFor("days24", 0).map((c) => c.key);
    const deck = keys.map((k) => ({ card: kindId(k), tier: 0 }));
    const c = fightId("moths");
    const s = seedsOf("dev", 3, 0)[2]!;
    const seat = { game, bot: botFor(game, "reference"), probes: { tally: null, dry: false } };
    const r = playFight(seat as never, fightStart(game, { caseId: c, deck, hp: 70, maxHp: 70, mech: null, seed: mix(s, mixString(c), mixString(`cards-${keys.length}`)), difficulty: "hard" }), { size: 3, deck: "days24", player: "reference", seed: s }).record;
    expect(r.turns.filter((t) => t.burst).length).toBe(0);
    expect(r.won).toBe(true);
  });
});

describe("R2 (LN74): the Counting Man can be beaten at the forks' Act 2 size, and still threatens at Act 1's", () => {
  const boss = (act: 1 | 2, name: string, n: number): { won: number; hurt: number } => {
    const game = sized(pack, { act, bps: 10_000 });
    const keys = deckFor(name, 0).map((c) => c.key);
    const deck = keys.map((k) => ({ card: kindId(k), tier: 0 }));
    const c = fightId("boss");
    const seat = { game, bot: botFor(game, "reference"), probes: { tally: null, dry: false } };
    let won = 0;
    let hurt = 0;
    for (const s of seedsOf("dev", n, 0)) {
      const r = playFight(seat as never, fightStart(game, { caseId: c, deck, hp: 70, maxHp: 70, mech: null, seed: mix(s, mixString(c), mixString(`cards-${keys.length}`)), difficulty: "hard" }), { size: act, deck: name, player: "reference", seed: s }).record;
      if (r.won) won++;
      if (r.hpEnd < r.hpStart) hurt++;
    }
    return { won, hurt };
  };

  it("the pot and Hype decks of seventeen beat him at Act 2's size, on Hard; the starter alone does not at Act 1's", () => {
    // Before the fix (moves 18, 21, 12 twice and 16, counting on 3): no deck of seventeen but the pot's beat him, 0 of 20.
    expect(boss(2, "pot", 8).won + boss(2, "hype", 8).won).toBeGreaterThanOrEqual(4);
    const starter = boss(1, "starter", 8);
    expect(starter.hurt).toBe(8);
    expect(starter.won).toBeLessThan(4);
  });
});

describe("R4 (ask T4-relic-words): a trophy shows its words wherever a relic is shown", () => {
  it("each of the ten renders its words, as the shop and the reward screens show them", () => {
    // Before the fix every trophy rendered "" from its empty passives: "Stunt Mat, 30 gold: ".
    for (const k of TROPHY_KEYS) expect(relicText({ game: pack, combat: null }, relicDef(pack.content, trophyId(k)))).toBe(TROPHIES[k].says);
  });
});

describe("R8: under The One with the High Ceiling the screen says a short pen whose rattle takes its last bar walks out", () => {
  it("a moth held behind one bar it outpushes: the press line says everything in it walks out", () => {
    const s = edit(packFight("moths", ["duck", "duck", "duck", "duck", "duck"], ["ceiling"]), (es, p) => {
      holdIn(es, p, es.enc.enemies[0]!.uid);
      p.bars = 1;
    }, pack);
    const line = screen(s).find((l) => l.includes("At the press"))!;
    // Before the fix: "it is short, so the door cannot be shut, what is in it keeps its move, and it rattles twice as hard."
    expect(line).toMatch(/walks out/);
  });
});

describe("S15 and N4: the scarecrow is told before it lands, and as it lands", () => {
  it("with a moth held: the screen says every loose thing takes 1 Fright at the next turn's start, and the turn's start names it", () => {
    const s = edit(packFight("moths", ["duck", "duck", "duck", "duck", "duck"]), (es, p) => {
      holdIn(es, p, es.enc.enemies[0]!.uid);
      p.bars = 20;
    }, pack);
    expect(screen(s)).toContain("  At the start of next turn, if the door is held, every loose thing takes 1 Fright from what is in the pen.");
    const r = press(s, "hold", pack);
    expect(penEvents(r.events)).toContain("scared:1");
    // Before the fix the Fright landed as "Hall Moth 2 loses 1 to Bleeding." with no cause.
    expect(told(s, r)).toMatch(/What is in the pen scares the rest: every loose thing takes 1 Fright\./);
  });
});

describe("N2: Indoor Voice's quiet first card is told, and shown before it is played", () => {
  it("allows Shut when the last point of Indoor Voice alone brings in a moth", () => {
    const ready = edit(packFight("moths", ["duck"], ["indoor"]), (es, pen) => {
      es.enc.enemies[0]!.hp = 1;
      es.enc.turnState.played = 1;
      pen.bars = 6;
    }, pack);
    expect(penEvents(press(ready, "shut", pack).events)).toContain("shut:1");
    const short = edit(ready, (_, pen) => { pen.bars = 5; }, pack);
    expect(observe(pack, short).legal.map(entry => entry.key)).not.toContain("endTurn:shut");
  });

  it("Hello, Everybody! first under Indoor Voice: the turn's screen says the first card is quiet, and playing it says so", () => {
    const s0 = packFight("moths", ["hello", "duck", "duck", "duck", "duck"], ["indoor"]);
    const s = edit(s0, (es) => toHand(es, deckOf(s0, "hello")[0]!), pack);
    expect(screen(s).some((l) => l.includes("Indoor Voice makes your first card quiet"))).toBe(true);
    const r = play(s, deckOf(s, "hello")[0]! as CardUid, null, pack);
    expect(penEvents(r.events)).toContain("hushed:4");
    // Before the fix its line in the log was empty.
    expect(told(s, r)).toMatch(/Indoor Voice: the first card this turn is quiet, so its Loud 4 frightens nothing\./);
  });
});

describe("N6: a hider's hidden intent is explained, and finding it is told", () => {
  it("the Coat Rack's chair: a note says how to find it, and a Surprise! aimed at it says it is found", () => {
    const s0 = packFight("coat_rack", ["surprise", "duck", "duck", "duck", "duck"]);
    const s = edit(s0, (es) => toHand(es, deckOf(s0, "surprise")[0]!), pack);
    expect(screen(s)).toContain("  Note: a hidden intent shows once you aim a card at its thing.");
    const chair = read(s, pack).enc.enemies.find((e) => e.enemy === "beast_chair")!.uid;
    const r = play(s, deckOf(s, "surprise")[0]! as CardUid, chair, pack);
    expect(penEvents(r.events)).toContain("found:0");
    expect(told(s, r)).toMatch(/Office Chair is found, and its intent shows\./);
  });
});

describe("N1 and N8: a burst says what it costs, and why the door cannot be shut", () => {
  it("a moth held in a pen of no bars: the press line says the door cannot be shut, and a note says what a burst leaves", () => {
    const s = edit(packFight("moths", ["duck", "duck", "duck", "duck", "duck"]), (es, p) => holdIn(es, p, es.enc.enemies[0]!.uid), pack);
    const lines = screen(s);
    expect(lines.find((l) => l.includes("At the press"))).toMatch(/it bursts, so the door cannot be shut\.$/);
    expect(lines).toContain("  Note: a burst takes every bar and lets out everything in the pen, back down to half its nerve with its panic gone, so it must be frightened again before it runs back in. It comes out riled, and each burst of a fight riles harder than the last.");
  });
});

describe("N3 and S17: what frightens a thing at the press is named", () => {
  it("under Indoor Voice with no chain down, a moth one short of its nerve runs in once Indoor Voice's last card has frightened it", () => {
    const things = [{ uid: 1, enemy: "moth", nerve: 8, fright: 7, strain: 6, cls: "safe" as const, porter: false }];
    const pen = { ...penIn(packFight("moths", ["duck"]), pack), bars: 20 };
    const v = penView(things, new Map([[1, "Hall Moth"]]), pen, PEN_TUNING, { ...NO_TROPHIES, louder: 1 });
    const line = penNarrate(v as never, CHASSIS_WORDS).find((l) => l.startsWith("  Hall Moth"))!;
    // Before the fix: "runs in at the press, at Fright 8 once the chain has frightened it" with no chain down.
    expect(line).toMatch(/runs in at the press at Fright 8, once Indoor Voice's last card has frightened it, pushing 6\./);
    expect(line).not.toMatch(/chain/);
  });
});

describe("N5: the pot and Hype are shown at 0 once the deck holds a card that names them", () => {
  it("a deck with A Prize Nobody Wanted shows the pot, and what it does, before a prize is put in", () => {
    const lines = screen(packFight("moths", ["prize", "duck", "duck", "duck", "duck"]));
    // Before the fix the pot showed only above 0, so a card that named it was weighed with no word of what it is.
    expect(lines.some((l) => l.startsWith("  Pot: 0. At the press it pays"))).toBe(true);
    expect(screen(packFight("moths", ["duck", "duck", "duck", "duck", "duck"])).some((l) => l.startsWith("  Pot:"))).toBe(false);
  });
});

describe("S19: a lock is told once, and the door line past a hundred says what the press does", () => {
  it("a moth held behind a door of 120 days: the screen says it locks at the press, and the narration tells the lock alone", () => {
    const s = edit(packFight("moths", ["duck", "duck", "duck", "duck", "duck"]), (es, p) => {
      holdIn(es, p, es.enc.enemies[0]!.uid);
      p.bars = 20;
      p.days = 120;
    }, pack);
    expect(screen(s)).toContain("  Door: 120 days chalked: at the press it locks by itself on whatever is in the pen.");
    const r = press(s, "hold", pack);
    const text = told(s, r);
    expect(text).toMatch(/The door locks by itself on/);
    // Before the fix: "The door locks by itself on Hall Moth 1." and then "The door shuts on one: Hall Moth 1."
    expect(text).not.toMatch(/The door shuts on/);
  });
});

describe("S18: under the hundred days' variant the door says the bars its days make", () => {
  it("the Door line with no days says every ten days make a bar, and with 25 says the two they make", () => {
    const view = (days: number) => penView([], new Map(), { ...penIn(packFight("moths", ["duck"]), pack), days }, { ...PEN_TUNING, hundredDays: "count-up" }, NO_TROPHIES);
    expect(penNarrate(view(0) as never, CHASSIS_WORDS)).toContain("  Door: 0 days chalked; every 10 days make a bar the rattle cannot take.");
    // Before the fix: "Door: 25 days chalked." beside a pen line counting two bars no line explained.
    expect(penNarrate(view(25) as never, CHASSIS_WORDS)).toContain("  Door: 25 days chalked, which make 2 bars the rattle cannot take.");
  });
});

describe("S20: the Stunt Mat's line stands only while a dare is open or a forfeit is due", () => {
  it("a fight with the mat and no dare says nothing of it", () => {
    const none = { open: [], due: [], pays: "gold", mat: true, cheer: 0 };
    // Before the fix: "The Stunt Mat takes the first forfeit this fight." on every screen of a deck with no dare card.
    expect(dareNarrate(none as never)).toEqual([]);
    const open = { ...none, open: [{ bet: 2, forfeit: 7, pays: 10, turns: 1, met: false }] };
    expect(dareNarrate(open as never)).toContain("The Stunt Mat takes the first forfeit this fight.");
  });
});

describe("S13 and N10: Riled is a count that holds through the things' turn, and goes as the next turn starts", () => {
  it("a moth burst out of a pen of no bars keeps its Riled through its move, and has none as the next turn starts", () => {
    const s = edit(packFight("moths", ["duck", "duck", "duck", "duck", "duck"]), (es, p) => holdIn(es, p, es.enc.enemies[0]!.uid), pack);
    const r = press(s, "hold", pack);
    // Before the fix Riled ticked at its side's end: "has 3 Riled", then "has 2 Riled" after the hit, then none.
    expect(told(s, r).split("\n").filter((l) => /has \d+ Riled/.test(l))).toEqual([expect.stringMatching(/has 3 Riled\.$/)]);
    const after = read(r.state, pack).enc.enemies.find((e) => e.uid === read(s, pack).enc.enemies[0]!.uid)!;
    expect((after.statuses as Record<string, number | undefined>)["riled"] ?? 0).toBe(0);
  });
});

describe("S7: a card typed by its name is played, or refused with a true reason", () => {
  it("one Duck in hand: 'play Duck' plays it; two Surprise! are named by their numbers; an aimed card asks for its target; a target on Lean on It is refused", () => {
    const s0 = packFight("guards", ["duck", "surprise", "surprise", "lean", "put_up_bars"]);
    const s = edit(s0, (es) => {
      for (const k of ["duck", "surprise", "lean"] as const) for (const uid of deckOf(s0, k)) toHand(es, uid);
    }, pack);
    const obs = observe(pack, s);
    const named = actionNames(obs);
    const typed = (t: string) => parseCommand(t, named, obs, pack);
    const duck = deckOf(s, "duck")[0]!;
    // Before the fix: "Duck is not a card in your hand".
    const played = typed("play Duck");
    expect(played.ok && played.legal.action.t === "play" && played.legal.action.card === duck).toBe(true);
    const two = typed("play Surprise!");
    expect(two.ok).toBe(false);
    expect(!two.ok && two.error).toMatch(/you hold 2 of Surprise!: type one by its number, Surprise! #\d+ or Surprise! #\d+/);
    const [first] = deckOf(s, "surprise");
    // Before the fix: "unknown command".
    expect(!typed(`play Surprise! #${first}`).ok && (typed(`play Surprise! #${first}`) as { error: string }).error).toMatch(/is aimed: type it with its target, -> Night Guard \d+ or -> Night Guard \d+/);
    const lean = deckOf(s, "lean")[0]!;
    const guard = read(s, pack).enc.enemies[0]!.uid;
    expect((typed(`play Lean on It #${lean} -> Night Guard ${guard}`) as { error: string }).error).toMatch(/takes no target/);
  });
});

describe("S13: a drawn card whose name holds a comma is told apart from the others", () => {
  it("a turn that draws Hello, Everybody! beside Ducks says them with semicolons", () => {
    const s = packFight("moths", ["hello", "duck", "duck", "duck", "duck"]);
    const r = press(s, "hold", pack);
    const line = told(s, r).split("\n").find((l) => l.startsWith("You draw"))!;
    // Before the fix: "You draw Duck, Hello, Everybody!, Duck." read as cards called Hello and Everybody!.
    expect(line).toMatch(/; Hello, Everybody!(;|\.)/);
    expect(line.split("; ")).toHaveLength(5);
  });
});

describe("R3 (LN37, LN90): a door held beside a thing far from its nerve is a whole catch, so the days deck banks its days", () => {
  it("the days deck of seventeen against the Counting Man at Act 2's size holds its moths and chalks the door toward a hundred", () => {
    // Dev seed 1000003: before the fix every moth was a fifth less than caught while he stood loose, the player shut each
    // at once, the door never held a day, and Jump Cut and Day One Hundred did nothing all fight.
    const game = sized(pack, { act: 2, bps: 10_000 });
    const keys = deckFor("days", 0).map((c) => c.key);
    const deck = keys.map((k) => ({ card: kindId(k), tier: 0 }));
    const c = fightId("boss");
    const s = seedsOf("dev", 1, 0)[0]!;
    const seat = { game, bot: botFor(game, "reference"), probes: { tally: null, dry: false } };
    const r = playFight(seat as never, fightStart(game, { caseId: c, deck, hp: 70, maxHp: 70, mech: null, seed: mix(s, mixString(c), mixString(`cards-${keys.length}`)), difficulty: "hard" }), { size: 2, deck: "days", player: "reference", seed: s }).record;
    expect(r.turns.filter((t) => t.held).length).toBeGreaterThanOrEqual(3);
    expect(r.turns.reduce((n, t) => n + t.rattleDays, 0)).toBeGreaterThanOrEqual(4);
  });
});
