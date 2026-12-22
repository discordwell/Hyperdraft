// The standing ink (the ink's designer, 2026-12-21; its form and its bill as the ink's check measured them, the join),
// from the owner's words of 2026-12-21: the game never uses a player's ability for her, so no ink is given; the first ink
// of a fight is free and the hunt's strikes in its next turn do nothing to Maren or her followers; each later one halves
// them, billed in health alone: the nth ink of a fight costs 2 x (n - 1). Each other form stays a switch
// (`tuning.mech.ink.form`, `.bill`, `.first`), and this file plays each where it says what an ink does.
//
// What it holds: the game never inks for her; an ink stops the strikes on her and on her followers (a guard takes
// nothing, a Through strike carries nothing, Away is kept); the bill as its words say it; the words of every form true
// of the engine; the preview before End turn equal to the fight, for every form; the searching player offered the ink
// from turn 1 and its leaf pricing it; the cards and keepsakes that read inks.

import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { EncSim, EventBlock, Game, GameEvent, GameState, IncomingHit, LogEntry } from "../../../packages/core/src/index.ts";
import { endTurnPlan, forecastTurn, observe, payloadsOf } from "../../../packages/core/src/index.ts";
import { makeBot } from "../../../packages/sim/src/index.ts";
import contractCheck from "../../../harness/checks/mechanic/contract.check.ts";
import { plan } from "../bible/plan.ts";
import { game as pack } from "../content/index.ts";
import { BASIC, STARTER } from "../content/keys.ts";
import { termsOf } from "../content/terms.ts";
import { fallBeforeBlock } from "../mechanics/fall/block.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { join, theHunter } from "../mechanics/fall/floor.ts";
import { fallEndTurn } from "../mechanics/fall/payload.ts";
import { billFor, cutFor, halvedShown } from "../mechanics/ink/bill.ts";
import type { InkView } from "../mechanics/ink/observe.ts";
import { inkCounts, inkRules } from "../mechanics/ink/observe.ts";
import { INK_AS_BUILT, INK_TUNING, inkTuning } from "../mechanics/ink/tuning.ts";
import { inkValue } from "../mechanics/ink/value.ts";
import { fallOf, inkOf } from "../mechanics/state.ts";
import type { FallState, InkTuning, PelagicTuning } from "../mechanics/types.ts";
import { FALL, FALL_EV, INK, INK_EV } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, inHand, inkIn, mechEvents, play, read } from "./helpers/fight.ts";
import { HUNT, deal, game as fixture } from "./helpers/fixture.ts";
import { testKey, withTestFoes } from "./helpers/foes.ts";
import { playFight } from "../players/record.ts";

const game = withTestFoes(fixture);

/** `g` with the ink's tuning moved by path (`tuning.mech.ink.<key>`), as a fork's arm moves it. */
function tuned(g: Game, t: Partial<InkTuning>): Game {
  const tuning = g.content.tuning as PelagicTuning;
  return { ...g, content: { ...g.content, tuning: { ...tuning, mech: { ...tuning.mech, [INK]: { ...inkTuning(g), ...t } } } as PelagicTuning } };
}

/** Every form of the switch, on the standing bill. */
const FORMS: readonly InkTuning["form"][] = ["me", "all", "stop", "firstStops"];

const hp = (g: Game, s: GameState): number => read(g, s).run.hp;
const inkEvents = (events: readonly EventBlock[]) => mechEvents(events).filter((e) => e.by === INK);
const viewOf = (g: Game, s: GameState): InkView => (observe(g, s).screen as { readonly mech?: Readonly<Record<string, unknown>> }).mech?.[INK] as InkView;

/**
 * The fight with these followers on her floor, ids from 1 in this order: joined this turn (they may guard and cannot
 * strike, so a turn of guards raises no Bold), or `ready` to strike.
 */
function withFloor(g: Game, s: GameState, kinds: readonly string[], ready = false, change: (es: EncSim, f: FallState) => void = () => {}): GameState {
  return edit(g, s, (es) => {
    const f = fallOf(es)!;
    for (const k of kinds) {
      const x = join(es, f, idOf(k), null, 0);
      if (x !== null) x.isNew = !ready;
    }
    change(es, f);
  });
}

/** What the hunt's turn of a step took from Maren, and her followers that died in it. */
function huntTurn(events: readonly EventBlock[]): { readonly dmg: number; readonly died: number[] } {
  let dmg = 0;
  const died: number[] = [];
  const walk = (xs: readonly LogEntry[], inHunt: boolean): void => {
    for (const x of xs) {
      if ("block" in x) walk(x.children, inHunt || x.block === "enemyTurn");
      else if (inHunt && x.e === "hp" && x.unit.unit === "player" && x.delta < 0) dmg -= x.delta;
      else if (inHunt && x.e === "mech" && x.by === FALL && x.ev === FALL_EV.sink && x.about?.block !== undefined) died.push(x.about.block);
    }
  };
  walk(events as unknown as LogEntry[], false);
  return { dmg, died: died.sort() };
}

// ---- the standing arm -------------------------------------------------------------------------------------------------

describe("the standing ink", () => {
  it("is the pack's: the first stops the strikes and is free, each later one halves them for 2 more health, none given", () => {
    expect(INK_TUNING).toEqual({ bill: "rising", step: 2, first: "chosen", form: "firstStops" });
    expect(inkTuning(pack)).toEqual(INK_TUNING);
    expect(inkTuning(fixture)).toEqual(INK_TUNING);
  });
});

// ---- the game never inks for her ----------------------------------------------------------------------------------------

describe("the game never inks for her (the owner, 2026-12-21)", () => {
  it("promise 15: turn 1 ends with no flag: no ink, the strike lands whole, and turn 2 draws", () => {
    const s0 = deal(game, testKey("alone"), STARTER);
    expect(viewOf(game, s0).given).toBe(false);
    const hand0 = read(game, s0).enc.piles.hand.length;
    const r = endTurn(game, s0, "");
    expect(inkEvents(r.events)).toEqual([]);
    expect(inkIn(game, r.state)).toEqual({ inks: 0, inked: false, owed: null });
    expect(hp(game, s0) - hp(game, r.state)).toBe(6);
    expect(read(game, r.state).enc.piles.hand.length).toBe(hand0 + 1);
  });

  it("a whole fight ended with no flag never inks, under every form and every first but the as-built `given`", () => {
    for (const form of FORMS)
      for (const first of ["chosen", "free"] as const) {
        const g = tuned(game, { form, first });
        let s = deal(g, HUNT.pack, STARTER, { hp: 80 });
        for (let turn = 1; turn <= 6 && s.screen.screen === "encounter"; turn++) {
          const r = endTurn(g, s, "");
          expect(inkEvents(r.events).filter((e) => e.ev === INK_EV.ink || e.ev === INK_EV.given), `${form} ${first} turn ${turn}`).toEqual([]);
          s = r.state;
        }
      }
    // The as-built arm is the one that inks for her, and only as turn 1 ends.
    const built = tuned(game, INK_AS_BUILT);
    expect(inkEvents(endTurn(built, deal(built, HUNT.pack, STARTER), "").events).map((e) => e.ev)).toContain(INK_EV.given);
  });

  it("her choice starts on turn 1: the ink is open, its toggle's payload is legal, and the search tries it", () => {
    const s0 = deal(game, testKey("alone"), STARTER);
    const es = read(game, s0);
    expect(payloadsOf(game).problem(es, ";ink")).toBeNull();
    expect(fallEndTurn.search!.seeds(es, true).some((p) => p.includes(";ink"))).toBe(true);
    expect(fallEndTurn.search!.seeds(es, true).some((p) => !p.includes(";ink"))).toBe(true);
  });
});

// ---- what an ink does -------------------------------------------------------------------------------------------------

describe("an ink stops the hunt's strikes on her and on her followers", () => {
  it("promise 15: a strike of 6 at her does nothing; the same strike at a 2/2 guard leaves it standing; with no ink it dies", () => {
    const s0 = deal(game, testKey("alone"), STARTER);
    const inked = endTurn(game, s0, ";ink");
    expect(hp(game, s0) - hp(game, inked.state)).toBe(0);
    expect(inkEvents(inked.events).filter((e) => e.ev === INK_EV.halved).map((e) => e.n)).toEqual([6]);
    const guarded = withFloor(game, s0, ["rockfish"]);
    const kept = endTurn(game, guarded, "1:g>h;ink");
    expect(huntTurn(kept.events).died).toEqual([]);
    expect(fallOf(read(game, kept.state))!.followers.map((f) => f.id)).toEqual([1]);
    expect(huntTurn(endTurn(game, guarded, "1:g>h").events).died).toEqual([1]);
  });

  it("a Through strike past a guard carries nothing; Away stays for the next hit; a guard still deals its power back to a kin", () => {
    const through = withFloor(game, deal(game, testKey("through"), STARTER), ["rockfish"]);
    expect(huntTurn(endTurn(game, through, "1:g>h").events).dmg).toBe(2);
    expect(huntTurn(endTurn(game, through, "1:g>h;ink").events).dmg).toBe(0);
    // Away is met only by what still reaches her: an inked round's stopped strike leaves it for the next hit.
    const es = read(game, edit(game, deal(game, testKey("alone"), STARTER), (x) => {
      inkOf(x)!.inks = 1;
      inkOf(x)!.inked = true;
    }));
    const f = fallOf(es)!;
    f.away = true;
    const hit = { amount: 6, attack: true, flags: [], source: { src: "enemy", enemy: theHunter(es)! } } as unknown as IncomingHit;
    expect(fallBeforeBlock(es, f, hit).pass).toBe(0);
    expect(f.away).toBe(true);
    // The fixture's kin strike 1 each turn; a Rockfish set against the first kin's strike deals it 2 though nothing lands.
    const pack0 = deal(game, HUNT.pack, STARTER);
    const kin = read(game, pack0).enc.enemies.filter((e) => e.uid !== theHunter(read(game, pack0)))[0]!.uid as number;
    const g0 = withFloor(game, pack0, ["rockfish"]);
    const after = endTurn(game, g0, `1:g>${kin};ink`).state;
    expect(read(game, after).enc.enemies.find((e) => e.uid === kin)).toBeUndefined();
  });
});

// ---- the bill ---------------------------------------------------------------------------------------------------------

describe("the bill: 2 health for each ink before it this fight, and no draw", () => {
  it("promise 16: the first ink costs nothing; the second 2, the third 4, each as her next turn starts; she draws every turn", () => {
    expect([1, 2, 3, 4].map((n) => billFor(INK_TUNING, n, false))).toEqual([0, 2, 4, 6].map((health) => ({ draw: false, health })));
    expect([1, 2, 3, 4].map((n) => billFor(INK_TUNING, n, true).health)).toEqual([0, 1, 2, 3]);
    const g = game;
    let s = deal(g, testKey("plain"), STARTER, { hp: 60 });
    const landed: number[] = [];
    const drew: number[] = [];
    for (let turn = 1; turn <= 3; turn++) {
      const before = read(g, s);
      // The button says the bill before she chooses.
      expect(viewOf(g, s).next).toEqual(billFor(INK_TUNING, turn, false));
      const r = endTurn(g, s, ";ink");
      landed.push(inkEvents(r.events).filter((e) => e.ev === INK_EV.bill).reduce((n, e) => n + e.n, 0));
      // The cards new to her hand: the next turn's draw (a card spent at the hand's limit leaves, and is not new).
      const had = new Set(before.enc.piles.hand.map((h) => h.uid));
      drew.push(read(g, r.state).enc.piles.hand.filter((h) => !had.has(h.uid)).length);
      // The first ink's strikes did nothing; a later ink's landed halved, and the bill came after them.
      expect(before.run.hp - hp(g, r.state)).toBe(landed[landed.length - 1]! + huntTurn(r.events).dmg);
      if (turn === 1) expect(huntTurn(r.events).dmg).toBe(0);
      s = r.state;
    }
    expect(landed).toEqual([0, 2, 4]);
    expect(drew).toEqual([1, 1, 1]);
  });

  it("promise 16: Old Shell takes half the health, rounded down; a bill never takes her below 1; an ink is refused at a bill she cannot stay above", () => {
    let shell = deal(game, testKey("plain"), STARTER, { hp: 60, keepsakes: [idOf("old-shell")] });
    for (const _ of [1, 2]) shell = endTurn(game, shell, ";ink").state;
    const r = endTurn(game, shell, ";ink");
    expect(inkEvents(r.events).filter((e) => e.ev === INK_EV.bill).map((e) => e.n)).toEqual([2]);
    // Two inks made, the third's bill is 4: she is refused where her health less the halved strike shown would not stay above it.
    let s = deal(game, testKey("plain"), STARTER, { hp: 60 });
    for (const _ of [1, 2]) s = endTurn(game, s, ";ink").state;
    const at = (n: number) => edit(game, s, (es) => void (es.run.hp = n));
    const halved = halvedShown(read(game, s), { side: true, stop: false });
    expect(halved).toBeGreaterThan(0);
    const why = `No ink: its bill is 4 health, and after the halved strikes (${halved}) you would have 4.`;
    expect(payloadsOf(game).problem(read(game, at(4 + halved)), ";ink")).toBe(why);
    expect(viewOf(game, at(4 + halved)).refused).toBe(why);
    expect(payloadsOf(game).problem(read(game, at(5 + halved)), ";ink")).toBeNull();
    const low = endTurn(game, at(5 + halved), ";ink");
    expect(hp(game, low.state)).toBe(1);
  });

  it("the count's claims are the moves play shows: the bill costs health as the turn ends, and takes no draw", () => {
    expect(inkCounts()[0]!.claims.does).toEqual([{ move: "costs", when: "turn-end" }]);
    expect(inkCounts(INK_AS_BUILT)[0]!.claims.does).toEqual([
      { move: "costs", when: "turn-end" },
      { move: "hand", when: "turn-start" },
    ]);
  });
});

// ---- the words are true of the engine ---------------------------------------------------------------------------------

/** One hunt's turn under a form, with a 2/2 guard set against a strike of 6 and her ink: what reached her, whether the guard died. */
function underForm(form: InkTuning["form"], inksBefore: number): { readonly dmg: number; readonly guardDied: boolean; readonly bare: number } {
  const g = tuned(game, { form });
  let s = deal(g, testKey("alone"), STARTER, { hp: 80 });
  for (let i = 0; i < inksBefore; i++) s = endTurn(g, s, ";ink").state;
  const guarded = endTurn(g, withFloor(g, s, ["rockfish"]), "1:g>h;ink");
  const bare = endTurn(g, s, ";ink");
  return { dmg: huntTurn(guarded.events).dmg, guardDied: huntTurn(guarded.events).died.length > 0, bare: huntTurn(bare.events).dmg };
}

describe("the ink's words say what the engine does, under every form", () => {
  it("the rule lines and the term's page say the standing ink: the first stops the strikes, free; each later one halves them for more", () => {
    const rules = inkRules(INK_TUNING);
    expect(rules.map((r) => r.id)).toEqual(["ink", "later-inks", "bill", "bill-floor", "bill-no-hit", "refused", "inked"]);
    const rule = (id: string) => rules.find((r) => r.id === id)!.text;
    expect(rule("ink")).toBe("Once a turn, as she ends it, Maren may ink: the hunt's strikes in its next turn do nothing to her or her followers.");
    expect(rule("later-inks")).toBe("After the first ink of a fight, each ink does less: the hunt's strikes in its next turn are halved, rounded down, on her and her followers.");
    expect(rule("bill")).toBe("An ink's bill comes as Maren's next turn starts: nothing for the first ink of a fight, 2 health for the second, 4 for the third, and 2 more each time after.");
    const term = (id: string) => termsOf(pack).terms.find((t) => t.id === id)!;
    expect(term("ink").page).toContain("After the first ink of a fight, the hunt's strikes in its next turn do nothing to Maren or her followers.");
    expect(term("ink").page).toContain("After each later ink, the hunt's strikes in its next turn are halved, rounded down, on Maren and her followers.");
    expect(term("ink").page.join(" ")).not.toMatch(/given/);
  });

  it("each form's rule says what a strike of 6 does to her and to a 2/2 guard, first ink and later", () => {
    for (const form of FORMS) {
      const t = { ...INK_TUNING, form };
      const text = inkRules(t).map((r) => r.text).join(" ");
      for (const inksBefore of [0, 1]) {
        const cut = cutFor(t, inksBefore + 1);
        const got = underForm(form, inksBefore);
        const at = `${form}, ink ${inksBefore + 1}`;
        // Stopped: nothing reaches her, the guard lives. Halved on her side: the strike is 3, the guard (2/2) dies, no
        // Through, so nothing reaches her. Halved on her alone: the guard meets 6 and dies.
        expect(got.bare, at).toBe(cut.stop ? 0 : 3);
        expect(got.guardDied, at).toBe(!cut.stop);
        expect(got.dmg, at).toBe(0);
        if (cut.stop) expect(text, at).toMatch(/do nothing to her or her followers/);
        else expect(text, at).toMatch(cut.side ? /halved, rounded down, on her and her followers/ : /every strike that reaches her .* is halved/);
      }
    }
  });
});

// ---- the preview equals the fight -------------------------------------------------------------------------------------

/** Planted turns: a hunt's turn of strikes at her, at guards, past them, with and without the ink. */
const PREVIEWS: readonly { readonly fight: string; readonly floor: readonly string[]; readonly payloads: readonly string[] }[] = [
  { fight: testKey("alone"), floor: [], payloads: ["", ";ink"] },
  { fight: testKey("alone"), floor: ["rockfish", "rockfish"], payloads: ["1:g>h", "1:g>h;ink", "1:g>h,2:g>h;ink"] },
  { fight: testKey("through"), floor: ["rockfish"], payloads: ["1:g>h", "1:g>h;ink"] },
  { fight: testKey("beckon"), floor: ["rockfish"], payloads: ["", ";ink"] },
  { fight: testKey("gape"), floor: ["rockfish"], payloads: ["1:g>h", "1:g>h;ink"] },
  { fight: HUNT.pack, floor: ["rockfish", "grouper"], payloads: ["1:g>h", "1:g>h;ink", "1:g>h,2:g>h;ink"] },
];

describe("the preview before End turn is the fight, under every form", () => {
  it("promise 15: what reaches her and the followers that die, as the forecast and End turn's plan say them, are what End turn does", () => {
    let checked = 0;
    for (const form of FORMS)
      for (const inksBefore of [0, 1])
        for (const c of PREVIEWS) {
          const g = tuned(game, { form });
          let s = deal(g, c.fight, STARTER, { hp: 80 });
          for (let i = 0; i < inksBefore; i++) s = endTurn(g, s, ";ink").state;
          s = withFloor(g, s, c.floor);
          for (const p of c.payloads) {
            const at = `${form}, ${inksBefore} inks before, ${c.fight} [${c.floor.join(",")}] "${p}"`;
            const plan = endTurnPlan(g, s, p);
            // A guard set against a strike the hunt does not show this turn is refused (the fixture's hunter Eats on its
            // second turn); every other planted end is a turn.
            if (plan === null) {
              expect(payloadsOf(g).problem(read(g, s), p), at).not.toBeNull();
              continue;
            }
            checked++;
            const died: number[] = [];
            forecastTurn(read(g, s), {
              payload: p,
              listen: (e: GameEvent, enemyTurn: boolean) => {
                if (enemyTurn && e.e === "mech" && e.by === FALL && e.ev === FALL_EV.sink && e.about?.block !== undefined) died.push(e.about.block);
              },
            });
            const real = huntTurn(endTurn(g, s, p).events);
            expect({ reaches: plan.afterBlock, died: died.sort() }, at).toEqual({ reaches: real.dmg, died: real.died });
          }
        }
    expect(checked).toBeGreaterThan(80);
  });

  it("promise 16: the button shows the cut and the bill the ink then makes", () => {
    for (const form of FORMS) {
      const g = tuned(game, { form });
      let s = deal(g, testKey("plain"), STARTER, { hp: 80 });
      for (let n = 1; n <= 3; n++) {
        const v = viewOf(g, s);
        expect(v.cut, `${form} ink ${n}`).toEqual(cutFor(inkTuning(g), n));
        expect(v.next, `${form} ink ${n}`).toEqual(billFor(inkTuning(g), n, false));
        s = endTurn(g, s, ";ink").state;
      }
    }
  });
});

// ---- the searching player ---------------------------------------------------------------------------------------------

describe("the searching player prices the ink and chooses it", () => {
  it("its leaf charges an ink the health it owes, the rise it makes in the next, and the stop once spent", () => {
    const s0 = deal(game, testKey("plain"), STARTER, { hp: 60 });
    const leaf = (s: GameState) => {
      const es = read(game, s);
      return inkValue(es, inkOf(es)!);
    };
    expect(leaf(s0)).toBe(0);
    const one = edit(game, s0, (es) => {
      const i = inkOf(es)!;
      i.inks = 1;
      i.inked = true;
    });
    // The next ink costs 2 more than the first did, and the spent stop half the hunter's printed strike (the fixture's 2).
    expect(leaf(one)).toBe(-(2 + 1));
    const two = edit(game, s0, (es) => {
      const i = inkOf(es)!;
      i.inks = 2;
      i.inked = true;
      i.owed = billFor(INK_TUNING, 2, false);
    });
    expect(leaf(two)).toBe(-(2 + 4 + 1));
    // An ink that always stops them spends no stop: the bill alone.
    const every = tuned(game, { form: "stop", step: 3 });
    const spent = edit(every, deal(every, testKey("plain"), STARTER, { hp: 60 }), (es) => {
      inkOf(es)!.inks = 1;
    });
    const es = read(every, spent);
    expect(inkValue(es, inkOf(es)!)).toBe(-3);
  });

  it("plays a fight with the reference player: no ink given, and the inks it makes are its own", () => {
    const seat = { game, bot: makeBot(game, { bot: "t2" }), name: "reference" };
    const start = deal(game, testKey("alone"), STARTER, { hp: 80 });
    const { record } = playFight(seat, start, { tag: "run", seed: 3 });
    expect(record.given).toBe(0);
    expect(record.won).toBe(true);
    expect(record.inks).toBeGreaterThan(0);
  });
});

// ---- the ink meets the tap (the join, 2026-12-21) ------------------------------------------------------------------------

describe("an ink and a creature that acts", () => {
  /** Whether the forecast's blocks and the round's agree for a lone striker next turn. */
  const kinOf = (s: GameState) => read(game, s).enc.enemies.filter((e) => e.uid !== theHunter(read(game, s))).map((e) => e.uid as number);

  it("a kin whose strike the ink stops has still struck: it is tapped in her next turn and blocks nothing, as the page says", () => {
    const s0 = withFloor(game, deal(game, HUNT.pack, STARTER, { hp: 80 }), ["rockfish"]);
    const inked = endTurn(game, s0, ";ink");
    expect(huntTurn(inked.events).dmg).toBe(0);
    const f = fallOf(read(game, inked.state))!;
    expect([...f.tapped].sort()).toEqual(kinOf(inked.state).sort());
    const view = (observe(game, inked.state).screen as unknown as { readonly mech: { readonly fall: { readonly kin: readonly { readonly uid: number; readonly tapped: boolean; readonly canBlock: boolean }[] } } }).mech.fall;
    for (const k of view.kin) expect([k.tapped, k.canBlock]).toEqual([true, false]);
    // Her Rockfish strikes past both of them, and the hunter takes its 2.
    const hunterHp = (s: GameState) => read(game, s).enc.enemies.find((e) => e.uid === theHunter(read(game, s)))!.hp;
    expect(hunterHp(inked.state) - hunterHp(endTurn(game, inked.state, "1:s").state)).toBe(2);
  });

  it("a later ink halves a strike before the guard meets it: a guard that would die lives, and what a Through strike carries is the half's", () => {
    // The fixture's Through hunter strikes for 4: halved it is 2, all of it a Grouper's (2/3), none past it.
    const once = endTurn(game, deal(game, testKey("through"), STARTER, { hp: 80 }), ";ink").state;
    const s = withFloor(game, once, ["grouper"]);
    const whole = huntTurn(endTurn(game, s, "1:g>h").events);
    const half = huntTurn(endTurn(game, s, "1:g>h;ink").events);
    expect(whole).toEqual({ dmg: 1, died: [1] });
    expect(half).toEqual({ dmg: 0, died: [] });
  });
});

// ---- the contract ------------------------------------------------------------------------------------------------------

const ctx = { gameId: "pelagic", plan, root: fileURLToPath(new URL("../../../", import.meta.url)), stamp: {} as never, workers: 1, plant: null };

describe("mechanic.contract on the standing ink", () => {
  it("promise 17: its probe's walks under the engine's L62 guard find no fault of the ink's, the fall reading the ink's cut", { timeout: 120_000 }, async () => {
    const v = await contractCheck.run(fixture, ctx);
    expect((v.faults ?? []).filter((f) => f.code.startsWith(`mechanic.${INK}`) || f.code.startsWith("mechanic.risk"))).toEqual([]);
  });
});

// ---- what reads inks --------------------------------------------------------------------------------------------------

describe("the cards and keepsakes that read inks", () => {
  it("Black Water deals 3 for each ink this fight, her chosen inks counted", () => {
    let s = deal(game, testKey("plain"), [BASIC.drift, "black-water", "nip", "nip", "rockfish", "rockfish", "grouper"], { hp: 60 });
    for (const _ of [1, 2]) s = endTurn(game, s, ";ink").state;
    s = edit(game, s, (es) => {
      fallOf(es)!.mana = { glow: 0, drift: 4, heat: 0, any: 0 };
    });
    const uid = inHand(game, s, idOf("black-water"))[0];
    expect(uid).toBeDefined();
    const hunterHp = (x: GameState): number => {
      const es = read(game, x);
      return es.enc.enemies.find((e) => e.uid === theHunter(es))!.hp;
    };
    expect(hunterHp(s) - hunterHp(play(game, s, uid!).state)).toBe(6);
  });

  it("Squirt: each kin takes 1 on her first ink, 2 on her second", () => {
    let s = deal(game, HUNT.pack, STARTER, { hp: 80, keepsakes: [idOf("squirt")] });
    const r1 = endTurn(game, s, ";ink");
    expect(inkEvents(r1.events).filter((e) => e.ev === INK_EV.squirt).map((e) => e.n)).toEqual([1]);
    s = r1.state;
    const r2 = endTurn(game, s, ";ink");
    expect(inkEvents(r2.events).filter((e) => e.ev === INK_EV.squirt).map((e) => e.n)).toEqual([2]);
  });

  it("Blot: the hunt does not eat on the round she inks", () => {
    const s0 = fightOf(game, testKey("eats"), [...STARTER.map(idOf)], { hp: 60, keepsakes: ["blot"] });
    expect(fallOf(read(game, endTurn(game, s0, ";ink").state))!.fall).toBe(6);
  });
});
