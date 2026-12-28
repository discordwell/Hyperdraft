// What stands under END TURN and HOLD DOOR is what the press then takes and does (KEPT.md B1, R14): in every room of the pack, on
// Regular and on Hard, with nobody in the cage, some and all of them, and with a card in the air.

import { createElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { createLog, makeMap, observe, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { StoreContext, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { TIP_PRESS_MS, TipLayer, tips } from "../../../../packages/shell/src/ui/Tip.tsx";
import { cancelDrags, drags } from "../../../../packages/shell/src/ui/drag.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { GATES } from "../../content/act3/index.ts";
import { ONE_HAND, pieceCaseId } from "../../content/fights.ts";
import { game as pack } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { RUN_ENDS, endLine } from "../../mechanics/cage/end-words.ts";
import { act, cageIn, edit, flat, putIn, read, toHand } from "../../test/helpers/cage-fixture.ts";
import { BEARS_LET_OUT, foeFight, press as pressed } from "../../test/helpers/foe-fight.ts";
import { SHUT_DOOR_WORDS, WALK_ON_WORDS, endSays, endWords, signMarks } from "../cage.tsx";
import { DRESS } from "../dress.tsx";
import { Fight } from "../fight.tsx";
import { lastPresses } from "../last-press.ts";
import type { CageTurn, EndOffer, Model } from "../shape.tsx";
import { encounterOf, fightLayout } from "../table.tsx";
import { turnFrom, turnOf } from "../turn.tsx";
import type { Form } from "./page.tsx";
import { FORMS, boxAt, local, pageOf, plainly, storeAt, tagged, words } from "./page.tsx";
import { mouse, stand } from "./stand.tsx";

const plans = new Map<number, GameState["run"]["map"]>();
/** One plan for each act: a fight that is won draws up its own where the run has none, and most of the time went on that. */
const planned = (s: GameState): GameState => {
  const { act } = s.run;
  s.run.map = plans.get(act) ?? plans.set(act, makeMap(pack, s.run, act)).get(act)!;
  return s;
};
const DUCKS: readonly KindKey[] = Array.from({ length: 6 }, () => "duck" as const);
/** A room as dealt, with these cards. */
const room = (id: CaseId, difficulty: "regular" | "hard" = "hard", deck = DUCKS, n = 1): GameState =>
  planned(encounterState(pack, { caseId: id, difficulty, soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false, tier: 0 as const })), relics: [], flags: [], hp: 70 }, n));
type Setup = { readonly block?: number; readonly bars?: number; readonly hp?: number; /** The first so many of those who can be put in the cage. */ readonly caged?: number; readonly nerve?: number };
const given = (s: GameState, x: Setup): GameState => edit(s, (es, cage) => {
  es.run.hp = x.hp ?? 900;
  es.run.maxHp = 900;
  es.enc.player.block = x.block ?? 0;
  if (x.nerve !== undefined) es.enc.enemies[0]!.hp = x.nerve;
  for (const e of es.enc.enemies.slice(0, x.caged ?? 0)) if (!cage.inCage.includes(e.uid)) putIn(es, cage, e.uid);
  cage.bars = x.bars ?? 0;
}, pack);
const end = (s: GameState, payload = "press"): GameState => {
  const r = step(pack, s, { t: "endTurn", payload }, { events: false });
  if (!r.ok) throw new Error("refused");
  return r.state;
};
const turns = new WeakMap<GameState, CageTurn>();
/** The turn as the page has it, but for what each card would do. */
const turn = (s: GameState): CageTurn => turns.get(s) ?? turns.set(s, turnFrom(pack, s, observe(pack, s), false)!).get(s)!;
/** What stands under one end's key, in words. */
const under = (page: string, payload: string): string => {
  const from = page.indexOf(`<span data-end-under="${payload}"`);
  let depth = 0;
  for (const m of from < 0 ? [] : page.slice(from).matchAll(/<(\/?)span\b[^>]*>/g)) if ((depth += m[1] === "/" ? -1 : 1) === 0) return words(page.slice(from, from + m.index).replace(/<svg[\s\S]*?<\/svg>/g, "")).replace(/\s/g, "");
  return "";
};
const thing = (s: GameState, uid: number) => turn(s).cage.things.find((x) => x.uid === uid);
const inFight = (s: GameState): boolean => s.screen.screen === "encounter" && s.screen.enc.outcome === null;

/** All the health a press takes, whatever then heals him. */
const hurt = (s: GameState, payload: string): number => flat(act(s, `endTurn:${payload}`, pack).events).reduce((n, e) => n + (e.e === "hp" && e.unit.unit === "player" ? Math.max(0, -e.delta) : 0), 0);

/** What the step did, in the words of what stood under the key. */
function did(s: GameState, payload: string) {
  const then = end(s, payload), was = cageIn(s, pack), fight = then.screen.screen === "encounter" && then.screen.enc.key === read(s, pack).enc.key;
  return { costs: s.run.hp - then.run.hp, endsRun: then.run.hp <= 0, bars: fight ? cageIn(then, pack).bars : null, inside: new Set(was.inCage.map(Number)), then: fight ? then : null };
}

describe("what stands under END TURN and HOLD DOOR", () => {
  // Bugs of 2026-12-15 (three), 12-21 (LN704, LN717, LN719), 12-22 (four), 12-23, 12-24 (seven).
  it("is the health the press takes, the bars it leaves and whom it lets out, in every room", () => {
    const wrong: string[] = [], met = new Set<string>();
    let n = 0;
    for (const [i, c] of Object.values(pack.content.cases).entries()) for (const difficulty of ["regular", "hard"] as const) {
      let s = room(c.id, difficulty, DUCKS.slice(0, 2));
      for (let t = 1; t <= 2 && inFight(s); t++) {
        const all = read(s, pack).enc.enemies.length, ways: readonly Setup[] = [{}, { caged: 1, bars: 2, block: 300 }, { caged: Math.ceil(all / 2), bars: 200 }, { block: 3 }, { caged: 1, bars: 4 }, { caged: all, bars: 3, block: 2 }];
        // One of the six at a time, another in the next room, on Hard and a turn later.
        for (const x of [ways[(i + 2 * t + 3 * Number(difficulty === "hard")) % 6]!]) {
          const at = given(s, x);
          if (!inFight(at)) continue;
          for (const o of turn(at).ends) {
            const is = did(at, o.payload), say = `${c.id}, ${difficulty}, turn ${t}, ${JSON.stringify(x)}, ${o.payload}: `;
            n++;
            met.add(`${o.payload} ${o.does} ${o.costs > 0 ? "costs" : "free"}`);
            // The bonus of a room he clears by it may heal him at once.
            const costs = o.clears ? hurt(at, o.payload) : is.costs;
            if (o.hits.unknown > 0 ? costs < o.costs : costs !== o.costs) wrong.push(`${say}says ${o.costs}, takes ${costs}`);
            if (is.then !== null && o.does !== "shut" && o.hits.unknown === 0 && is.bars !== o.barsLeft) wrong.push(`${say}${o.barsLeft} bars stay, and ${is.bars} do`);
            if (is.then !== null && o.does === "burst") for (const uid of o.out) {
              // One that is sorry for its hit has walked in again by then.
              const now = thing(is.then, uid);
              if (now?.inCage === true && now.out === thing(at, uid)!.out) wrong.push(`${say}${uid} gets out, and never did`);
            }
            if (is.then !== null && o.does === "burst") for (const uid of is.inside) if (thing(is.then, uid)?.inCage === false && !o.out.includes(uid)) wrong.push(`${say}${uid} gets out, and that is not said`);
          }
        }
        s = end(given(s, { block: 900 }));
      }
    }
    expect(wrong.slice(0, 20), `${wrong.length} of ${n}`).toEqual([]);
    expect([...met]).toEqual(expect.arrayContaining(["press none costs", "press none free", "press burst costs", "press burst free", "press shut costs", "press shut free", "hold shut costs"]));
  });

  // 2026-12-15 (the boss's last END TURN at 2 health said only what gets past his Block), 12-22 (one number and no other), 12-23.
  it.each(FORMS)("is one number of health on a %s, and where it is his last it says that the run ends", (form) => {
    let died = 0;
    for (const id of ["beast_moths", "beast_a2_boss", "beast_a3_gate", "beast_guards"] as CaseId[]) {
      const second = end(given(room(id), { block: 300 }));
      for (const x of [{}, { block: 3 }, { block: 300 }, { caged: 1, bars: 2 }, { caged: 9, bars: 300 }]) {
        const s = given(second, x), page = pageOf(storeAt(s, plainly), form);
        for (const o of turn(s).ends) {
          const says = under(page, o.payload);
          expect([id, x, o.payload, /−(\d+)HEALTH$/.exec(says)?.[1] ?? "0", says.split("HEALTH").length <= 2]).toEqual([id, x, o.payload, `${o.costs}`, true]);
          if (o.costs === 0) continue;
          for (const left of [0, 1]) {
            const last = given(second, { ...x, hp: o.costs + left }), offer = turn(last).ends.find((e) => e.payload === o.payload);
            if (offer === undefined) continue;
            const over = did(last, o.payload).endsRun;
            if (over) died++;
            expect([id, x, o.payload, left, offer.endsRun, endLine(offer).includes(RUN_ENDS)]).toEqual([id, x, o.payload, left, over, over]);
          }
        }
      }
    }
    expect(died).toBeGreaterThan(5);
  });

  // 2026-12-15 (a cell under The Perfect Lock was said to take every bar), 12-22 (the ram as the door shuts was in no sum), 12-25
  // (SCP-106 cut the bars that were said to stay after the burst), and what holding the door takes.
  it("counts what the cell leaves, who rams him as the door shuts, what is cut after a burst and what a held door takes", () => {
    const at = (row: Parameters<typeof foeFight>[0], trophies: readonly "padlock"[] = []) => foeFight(row, ["duck"], { bars: 12, trophies }).s, press = (s: GameState) => turn(s).ends.find((o) => o.payload === "press")!;
    const locked = at([{ key: "moth", in: true }, "moth"], ["padlock"]), left = did(locked, "press").bars!;
    expect([press(locked).barsLeft, left > 0, endLine(press(locked), { padlock: true } as never).includes(`so ${left} bars stay up`)]).toEqual([left, true, true]);
    // Where anybody hits after the ram it is in their one sum, and where nobody does it is all that hits.
    for (const [move, more] of [["Elbow, Elbow", true], ["Take a Run-up", false]] as const) {
      const rammed = at([{ key: "moth", in: true }, { key: "third_chair", move }]), says = endLine(press(rammed));
      const [ram, all] = [/rams you for (\d+)/, /With that, the rest hit you for (\d+)/].map((is) => is.exec(says)?.[1]);
      expect([press(rammed).does, all !== undefined, Number(all ?? ram), says.includes("hit you for")]).toEqual(["shut", more, did(rammed, "press").costs, more]);
    }
    const cut = given(room("beast_a2_out_106" as CaseId, "regular"), { caged: 1, bars: 4 });
    expect([press(cut).does, press(cut).barsLeft < 4, press(cut).barsLeft]).toEqual(["burst", true, did(cut, "press").bars]);
    const held = given(room("beast_moths" as CaseId), { caged: 1, bars: 2, block: 300 }), takes = flat(act(held, "endTurn:hold", pack).events).reduce((n, e) => n + (e.e === "mech" && e.by === "cage" && e.ev === "held" ? e.n : 0), 0);
    expect([takes > 0, endLine(turn(held).ends.find((o) => o.payload === "hold")!).startsWith(`You lose ${takes} health, `)]).toEqual([true, true]);
  });

  // Regression (a player, 2026-12-28): "-2 HEALTH" stood under HOLD DOOR, its words said "You lose 4 health", and that Catch and Release healed 2 of it stood nowhere.
  it("says what a door heals, which its number has taken off", () => {
    const at = (bars: number, inside: number) => foeFight(["moth", "moth", "moth"].map((key, i) => (i < inside ? { key, in: true as const } : key)), ["duck"], { bars, trophies: ["catch_release"], hp: 50, before: (es) => void (es.enc.player.block = 300) }).s;
    for (const [s, payload] of [[at(6, 2), "hold"], [at(99, 2), "press"]] as const) {
      const o = turn(s).ends.find((e) => e.payload === payload)!, says = endLine(o), [lose, heal] = [/You lose (\d+) health/, /\bheal (\d+)/].map((is) => Number(is.exec(says)?.[1] ?? 0));
      expect([payload, o.does, heal, Math.max(0, lose! - heal!), o.costs]).toEqual([payload, "shut", 2, o.costs, Math.max(0, did(s, payload).costs)]);
      expect(lose! > 0).toBe(payload === "hold");
      expect(/That is (\d+) health in all/.exec(says)?.[1]).toBe(o.costs > 0 ? `${o.costs}` : undefined);
    }
  });

  // A reader, 2026-12-26: under "As your turn ends" stood what comes of a cage that bursts, over a door he could hold, behind which nobody shoots; and
  // that he is rammed as a held door shuts, or that a bear lets one out behind it, was said nowhere.
  it("says at the things what comes whichever end he takes and, by another name, what only the burst brings, and at HOLD DOOR what only that door does", () => {
    const names = { burst: new Set<string>(), both: new Set<string>() }, doors = new Set<string>();
    const bear = foeFight([{ key: "scp_1048", in: true }, { key: "monitor", in: true }, "bear"], ["duck"], { room: BEARS_LET_OUT }).s;
    for (const id of ["beast_fire_door", "beast_small_arms", "beast_good_time", "beast_a2_mid", null] as (CaseId | null)[]) {
      let s = id === null ? bear : room(id, "regular");
      for (let t = 1; t <= 3 && inFight(s); t++, s = end(given(s, { block: 900 }))) {
        const at = given(s, { caged: 1, bars: 2 }), now = turn(at), hold = now.ends.find((o) => o.payload === "hold");
        if (hold === undefined) continue;
        const [burst, held] = [pressed({ game: pack, s: at, things: [], hand: [] }), pressed({ game: pack, s: at, things: [], hand: [] }, "hold")];
        const has = (log: typeof burst, x: object): boolean => log.signs.some((y) => JSON.stringify(y) === JSON.stringify(x));
        for (const sign of now.signs) {
          const { burst: only, ...x } = sign;
          expect([id, t, x, has(burst, x), has(held, x)]).toEqual([id, t, x, true, only !== true]);
          for (const m of signMarks({ ...now, signs: [sign] }, null, x.foe, () => "a card")) names[only === true ? "burst" : "both"].add(m.tip.title);
        }
        for (const [i, x] of held.signs.entries()) if (["rams", "letOut"].includes(x.kind) && !has(burst, x)) {
          doors.add(x.kind);
          expect(endSays(hold)).toContain(x.kind === "rams" ? `rams you for ${x.n}` : held.said[i]);
        }
      }
    }
    expect([names.burst.size > 0, names.both.size > 0, [...names.burst].filter((x) => names.both.has(x)), doors.size]).toEqual([true, true, [], 2]);
  });

  // 2026-12-22: Act 2, the room with two Left Hands: each card said 2, END TURN showed the shut door and no hit, and 4 health went. A reader, 2026-12-26: it said that one hides its move.
  it("says that a hidden move may add to it, and is lit only where nothing better is left to press", () => {
    const hidden = given(room("beast_crates" as CaseId, "regular"), {}), [o] = turn(hidden).ends;
    expect(o!.hits.unknown).toBe(2);
    // 2026-12-24: the hand played out and the cage four bars short, END TURN was lit, which would have let the cage burst.
    const spent = (x: Setup): GameState => edit(given(room("beast_moths" as CaseId), x), (es) => void es.enc.piles.discard.push(...es.enc.piles.hand.splice(0).map((h) => h.uid)), pack);
    for (const form of FORMS) {
      expect(under(pageOf(storeAt(hidden), form), "press")).toBe(o!.costs === 0 ? "−?HEALTH" : `−${o!.costs}+?HEALTH`);
      expect([given(room("beast_moths" as CaseId), { caged: 1, bars: 100 }), spent({ caged: 1, bars: 100 }), spent({ caged: 1, bars: 2 })].map((s) => pageOf(storeAt(s), form).includes("data-nothing-left"))).toEqual([false, true, false]);
    }
  });

  // As asked, 2026-12-24: "58 → 4" on his battery, and the cells hollow for what goes.
  it.each(FORMS)("stands on his battery as the health the press leaves him, from half of it on, and on a desk for any price while its key is pointed at (%s)", async (form) => {
    const moths = room("beast_moths" as CaseId), n = turn(given(moths, {})).ends[0]!.costs;
    const battery = (says: string, lost: readonly (string | undefined)[]) => [/(\d+)\s*→\s*(\d+)/.exec(says)?.slice(1).map(Number) ?? null, lost.map(Number)];
    const still = (s: GameState) => { const page = pageOf(storeAt(s), form); return battery(words(page), tagged(page, "data-hp-lost").map((t) => t.v)); };
    const leaves = (s: GameState) => [[s.run.hp, end(s).run.hp], [did(s, "press").costs]];
    const [half, less] = [given(moths, { hp: 2 * n }), given(moths, { hp: 2 * n + 1 })];
    expect(still(half)).toEqual(leaves(half));
    expect(still(less)).toEqual([null, []]);
    if (form === "phone") return;
    const page = await stand(storeAt(less), boxAt(form));
    await page.point("data-control", "end-turn");
    expect(battery(page.says(), page.having("data-hp-lost").map((k) => k.attrs.get("data-hp-lost")))).toEqual(leaves(less));
  });

  // BRIEF 5.99 (2026-12-22): every card is free, and "a short reminder stays by the button".
  it("has by it on a desk and a phone how many cards he can still play, and nothing once there are none", () => {
    for (const keeps of [5, 1, 0]) {
      const s = edit(given(room("beast_moths" as CaseId), {}), (es) => void es.enc.piles.discard.push(...es.enc.piles.hand.splice(keeps).map((h) => h.uid)), pack);
      const plays = new Set(observe(pack, s).legal.flatMap((l) => (l.action.t === "play" ? [l.action.card] : []))).size;
      expect(plays).toBe(keeps);
      for (const form of FORMS) expect(tagged(pageOf(storeAt(s), form), "data-free-cards").map((t) => Number(t.v)), form).toEqual(plays === 0 ? [] : [plays]);
    }
  });

  // 2026-12-22: blocking his whole hit gave the Doorman 65 Fright and ended his first form, and END TURN said only what Block stopped.
  it("says what it does to the Doorman by his own doors, and at the Chains which chain comes off", () => {
    const one = room("beast_a3_gate" as CaseId);
    let two = end(given(one, { caged: 1, bars: 200 }));
    for (let i = 0; i < 8 && !(cageIn(two, pack).gate?.hits === true && read(two, pack).enc.enemies.length > 1); i++) two = end(given(two, { block: 300 }));
    let swung = 0;
    for (const s of [one, two]) for (const x of [{ block: 300 }, {}, { block: 300, nerve: 200 }, { block: 300, nerve: 1 }, { block: 1, nerve: 1 }]) {
      const before = given(s, x), him = read(before, pack).enc.enemies[0]!, o = turn(before).ends.find((e) => e.payload === "press")!, after = end(before);
      const now = after.screen.screen === "encounter" ? read(after, pack).enc.enemies.find((e) => e.uid === him.uid) : undefined, back = cageIn(before, pack).gate!.stage === "one" && now === undefined && after.screen.screen === "encounter";
      expect([x, o.doors?.gives ?? 0, o.doors?.shuts ?? false, o.doors?.back ?? false]).toEqual([x, him.hp - (now?.hp ?? 0), now === undefined, back]);
      expect(endLine(o).includes("comes back changed")).toBe(back);
      if (o.doors !== null) swung++;
    }
    expect(swung).toBeGreaterThan(3);
    const chains = end(given(room(GATES.chains), { caged: 1, bars: 200 })), off = (s: GameState): number => cageIn(s, pack).foes![String(read(s, pack).enc.enemies[1]!.uid)]!.chains!.off;
    for (const s of [chains, end(given(chains, { block: 300, bars: 60 }))]) for (const bars of [14, 9, 5, 0]) for (const o of turn(given(s, { bars })).ends) {
      const is = did(given(s, { bars }), o.payload);
      expect([bars, o.payload, o.costs, o.barsLeft, off(is.then!)]).toEqual([bars, o.payload, is.costs, is.bars, off(s) + 1 + Number(o.stays!.loosens)]);
    }
  });
});

describe("with a card in the air", () => {
  /** His health once all is taken that an end costs him: as he may play again, in this fight or, where the end wins it, in the next. */
  const healthThen = (s: GameState, payload: string): number => {
    const after = structuredClone(end(s, payload));
    if (after.screen.screen !== "encounter") startEncounter({ game: pack, state: after, log: createLog(false) }, { caseId: "beast_moths" as CaseId, soured: false, street: null });
    return after.run.hp;
  };

  // As asked, 2026-12-24: a dare the turn's end would lose said its 7 health once it lay there, and nothing while it was still in the air.
  it("a dare costs what it costs once it lies there, and what the press then takes", () => {
    let lost = 0, later = 0;
    // Null: somebody alone, whom the door shuts in, so the room is cleared and the forfeit comes with the next fight.
    for (const x of [{ caged: 1, bars: 60, block: 99 }, { caged: 1, bars: 1, block: 99 }, null, { block: 99 }])
      for (const k of ["bet_i_can", "winner_takes", "last_to_leave", "bet_cant"] as const satisfies readonly KindKey[]) {
        const alone = x === null ? foeFight([{ key: "moth", in: true }], [k], { bars: 60 }) : null, s0 = alone?.s ?? room("beast_moths" as CaseId, "regular", [...DUCKS, k]);
        const uid = Number(alone?.hand[0] ?? Object.entries(s0.run.deck).find(([, c]) => c.card === kindId(k))![0]), s = x === null ? s0 : edit(given(s0, x), (es) => void toHand(es, uid as never), pack);
        const l = observe(pack, s).legal.find((y) => y.action.t === "play" && Number(y.action.card) === uid), r = l === undefined ? null : step(pack, s, l.action, { events: false });
        if (l === undefined || r?.ok !== true) continue;
        const says = (ends: readonly EndOffer[]) => ends.filter((o) => o.dare.lost.length > 0).map((o) => [o.payload, o.costs]), air = turnOf(pack, s)!.previews[l.key as string]!.ends ?? [];
        expect([x, k, says(air)]).toEqual([x, k, says(turn(r.state).ends)]);
        for (const o of air) expect([x, k, o.payload, o.costs]).toEqual([x, k, o.payload, r.state.run.hp - healthThen(r.state, o.payload)]);
        lost += air.length;
        later += air.filter((o) => o.clears && o.costs > 0).length;
      }
    expect([lost > 3, later > 0]).toEqual([true, true]);
  });

  // The fight with Stampede in his hand. 2026-12-24: carried onto END TURN the key said 11 and the press took 18, for it plays no card.
  describe("the key itself", () => {
    beforeEach(() => {
      vi.stubGlobal("requestAnimationFrame", () => 0);
      vi.stubGlobal("cancelAnimationFrame", () => undefined);
      setInputKind("mouse");
      cancelDrags();
    });
    async function fight(form: Form) {
      const box = boxAt(form), store = storeAt(foeFight([{ key: "grey", in: true }, "moth", "moth"], ["duck", "stampede", "surprise"]).s), Drawn = () => createElement(Fight, { model: useSnap().model as unknown as Model, box, send: (i) => void store.send(i), dress: DRESS });
      const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Drawn), createElement(TipLayer))), model = (): Model => store.getSnapshot().model as Model;
      const hand = encounterOf(model().obs!)!.hand, at = hand.findIndex((h) => h.name === "Stampede");
      return { box, store, page, model, hand, at, uid: hand[at]!.uid, hp: (): number => model().obs!.run.hp };
    }

    it("says what the turn costs as it is once the mouse is on it, read through the card, and that is what the press takes", async () => {
      const { box, page, model, hand, at, uid: card, hp } = await fight("desk"), uid = String(card), l = fightLayout(DRESS, model(), box)!;
      const costs = () => page.of("span").filter((a) => a["data-costs"] === "press").map((a) => /takes (\d+)/.exec(a["aria-label"] ?? "")?.[1]);
      const mouse = (x: number, y: number, more: object = {}) => ({ pointerId: 1, isPrimary: true, pointerType: "mouse", button: 0, buttons: 0, clientX: x, clientY: y, movementX: 9, movementY: 0, timeStamp: 1000, detail: 1, ...more });
      const [asItIs, whole] = [costs(), hp()], inHand = mouse(l.hand.x + l.slots(hand.length)[at]!.x + 30, l.hand.y + 40), onEnd = mouse(l.ends.x + l.ends.w - 40, l.ends.y + 40);
      await page.move("data-card-uid", uid, inHand);
      await page.press("data-card-uid", uid, { ...inHand, buttons: 1 });
      await page.tells("pointerup", { ...inHand, timeStamp: 1080 });
      await page.point("data-card-uid", uid, inHand);
      await page.click(inHand);
      await page.tells("pointermove", mouse(l.stage.x + l.stage.w / 2, l.stage.y + 60));
      expect([drags.get()?.carried, costs()], "over the room, what it would be with the card played").not.toEqual([true, asItIs]);
      const seen = (): number => Number(page.styles("data-drag-ghost")[0]!["opacity"]);
      expect(seen(), "whole over the room").toBe(1);
      await page.tells("pointermove", onEnd);
      // Off the card's place first, as the mouse goes: this page tells of one it comes onto from nowhere alone.
      await page.point("data-none");
      await page.point("data-control", "end-turn", onEnd);
      expect([drags.get()?.carried, costs(), page.styles("data-preview-of").length]).toEqual([true, asItIs, 0]);
      expect(seen(), "the key and its price are read through the card").toBeLessThan(0.5);
      await page.press("data-control", "end-turn", { ...onEnd, buttons: 1 });
      await page.click({ ...onEnd, timeStamp: performance.now() });
      expect([whole - hp(), drags.get()]).toEqual([Number(asItIs[0]), null]);
    });

    // 2026-12-24: on a phone the card stays up as the finger goes to END TURN, which said 11 with it, and the tap took 18.
    it("lays the card back at a finger's first tap on a price that counts it, and ends the turn at the next for the price it says", async () => {
      setInputKind("touch");
      const { store, page, model, uid, hp } = await fight("phone"), whole = hp(), says = () => /END TURN\D*(\d+)\s*HEALTH/.exec(page.says())?.[1];
      const tap = async () => {
        const how = { pointerId: 2, isPrimary: true, pointerType: "touch", button: 0, clientX: 0, clientY: 0, detail: 1 };
        await page.point("data-control", "end-turn", how);
        await page.press("data-control", "end-turn", { ...how, buttons: 1, timeStamp: performance.now() });
        await page.tells("pointerup", { ...how, buttons: 0, timeStamp: performance.now() });
        await page.click({ ...how, timeStamp: performance.now() });
        await page.point("data-none");
      };
      const now = says();
      await page.after(() => local(store, { t: "aim", card: uid }));
      expect(says()).not.toBe(now);
      await tap();
      expect([model().aim, hp(), says()], "the card is laid back, and nothing is spent").toEqual([null, whole, now]);
      await tap();
      expect(whole - hp()).toBe(Number(now));
    });

    // Regression (2026-12-27): END TURN stands where the story's CONTINUE did, and one tap too many there ended the first turn with every card unplayed.
    it.each(FORMS)("takes no press on a %s that goes on from the page before, while the whole hand lies there, and takes the next", async (form) => {
      const { page, hp } = await fight(form), whole = hp(), at = { x: 700, y: 300 };
      const press = async () => {
        lastPresses.pressed({ ...at, fight: true });
        await page.point("data-control", "end-turn", mouse(at));
        await page.click(mouse(at));
      };
      lastPresses.pressed({ ...at, fight: false });
      await press();
      expect(hp()).toBe(whole);
      await press();
      expect(hp()).toBeLessThan(whole);
    });

    // 2026-12-26: on every phone a finger held on either key showed what the turn leaves him, and shut the key's own words as they opened.
    it.each(["end-turn", "hold-door"])("held by a finger says what it does, also once the finger is up (%s)", async (key) => {
      setInputKind("touch");
      vi.useFakeTimers();
      // Words that open ask for the wiki's file, once for every page of this process: on a held clock that never ends.
      vi.stubGlobal("fetch", undefined);
      try {
        const { page } = await fight("phone"), line = page.of("button").find((b) => b["data-control"] === key)!["data-tip-line"]!;
        const how = { pointerId: 2, isPrimary: true, pointerType: "touch", button: 0, buttons: 1, clientX: 0, clientY: 0, timeStamp: performance.now() };
        expect(page.says()).not.toContain(line);
        await page.press("data-control", key, how);
        await page.after(() => vi.advanceTimersByTime(2 * TIP_PRESS_MS));
        expect(page.says()).toContain(line);
        await page.tells("pointerup", { ...how, buttons: 0, timeStamp: performance.now() });
        expect(page.says()).toContain(line);
      } finally {
        tips.clear();
        vi.useRealTimers();
      }
    });
  });
});

// R14 (BRIEF 5.154): the button says what the turn's end is there, and he takes home what stands under it.
describe("in a room one hand long", () => {
  const DECK = ["surprise", "surprise", "put_up_bars", "hello", "duck", "surprise", "put_up_bars", "surprise"] as const;
  /** Every such room, as dealt and after each card of a hand played through, a different play first in each. */
  const states = (): readonly (readonly [string, GameState])[] => ONE_HAND.flat().flatMap((id, i) => [1 + (i % 2)].flatMap((n) => {
    const out: (readonly [string, GameState])[] = [];
    let s = room(id, "regular", DECK, n);
    // Not the run's first fight, which opens the lockers after it.
    s.run.closed.push(pieceCaseId({ key: "lockers" }));
    for (let i = 0; s.screen.screen === "encounter"; i++) {
      out.push([`${id} ${n}.${i}`, s]);
      const plays = observe(pack, s).legal.filter((l) => l.action.t === "play"), r = plays.length === 0 ? null : step(pack, s, plays[(i * 5 + n) % plays.length]!.action);
      if (r?.ok !== true) break;
      s = r.state;
    }
    return out;
  }));

  it("END TURN walks on only while nobody is awake or in the cage, takes home what stands under it, and says so before the card is let go", () => {
    let paid = 0, turned = 0;
    for (const [nth, [at, s]] of states().entries()) {
      // What each card in the air would make of it costs the most time: of every third state.
      const held = nth % 3 === 1, now = held ? turnOf(pack, s)! : turn(s), inside = now.cage.door.then?.inside ?? now.cage.things.filter((x) => x.inCage).map((x) => x.uid);
      const still = inside.length === 0 && now.cage.things.every((x) => now.cage.oneHand!.asleep.includes(x.uid));
      for (const o of now.ends) {
        if (o.payload === "press") expect([at, endWords(o)]).toEqual([at, still ? WALK_ON_WORDS : SHUT_DOOR_WORDS]);
        const then = end(s, o.payload), { screen } = then, pays = o.oneHand!.pays, rewards = screen.screen === "reward" ? screen : screen.screen === "study" ? screen.then : undefined;
        const choices = (screen.screen === "study" ? 1 : 0) + (rewards?.queue ?? []).length + (rewards?.later ?? []).length;
        expect([at, o.payload, o.costs, pays.reduce((n, r) => n + (r.pays === "money" ? r.n! : 0), 0), pays.filter((r) => r.pays !== "money").length]).toEqual([at, o.payload, s.run.hp - then.run.hp, then.run.gold - s.run.gold, choices]);
        paid += pays.length;
      }
      const says = (o: EndOffer) => [o.payload, endWords(o), o.does, o.costs, o.oneHand!.pays.map((r) => r.pays)];
      for (const l of held ? observe(pack, s).legal : []) {
        const r = l.action.t === "play" ? step(pack, s, l.action) : null;
        if (r?.ok !== true || r.state.screen.screen !== "encounter" || r.state.screen.enc.pending !== null) continue;
        const air = now.previews[l.key as string]?.ends?.map(says);
        expect([at, l.key, air]).toEqual([at, l.key, turn(r.state).ends.map(says)]);
        if (JSON.stringify(air) !== JSON.stringify(now.ends.map(says))) turned++;
      }
    }
    expect([paid > 5, turned > 5], `${paid} paid, ${turned} turned`).toEqual([true, true]);
  });
});
