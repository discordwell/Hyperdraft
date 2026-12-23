// T5 r7 p0 (beast's probes, round 7, a look-fix round): one test for each defect this round's lookers found on the
// screen the text game draws (results/T5/r7/p0/looker-screen.md S1 to S11, looker-first-timer.md F1 to F15), played on
// the pack through the engine and read as the text game narrates it. Each fails on the lane's head a56ded4aa for the
// reason its name gives.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { caseId, createLog, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { relicFeatures } from "../../../packages/sim/src/policy.ts";
import { PRIOR_RATES } from "../../../packages/sim/src/run-policy.ts";
import { REFERENCE } from "../players/forks.ts";
import { game as pack } from "../content/index.ts";
import { PREFIX, trophyId } from "../content/keys.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";
import { CAGE_TUNING } from "../mechanics/cage/tuning.ts";
import type { CageView } from "../mechanics/cage/words.ts";
import { cageNarrate, cageObserve } from "../mechanics/cage/words.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { CAGE, TROPHY_KEYS } from "../mechanics/types.ts";
import { cageIn, edit, flat, putIn, read, tire } from "./helpers/cage-fixture.ts";

/** A fight of the pack: the case by its key (content/fights.ts), the deck these kinds in order, trophies, at full health; its start's log kept. */
function packFight(deck: readonly KindKey[], o: { readonly fight?: string; readonly relics?: readonly TrophyKey[]; readonly hp?: number; readonly log?: ReturnType<typeof createLog> } = {}): GameState {
  return encounterState(
    pack,
    { caseId: caseId(`${PREFIX}${o.fight ?? "moths"}`), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false })), relics: (o.relics ?? []).map(trophyId), flags: [], hp: o.hp ?? pack.content.economy.maxHp },
    1,
    o.log,
  );
}

const ed = (s: GameState, f: Parameters<typeof edit>[1]): GameState => edit(s, f, pack);
const uidOf = (s: GameState, i: number): number => read(s, pack).enc.enemies[i]!.uid;

/** The hand made of these kinds' first copies, every other card in the draw pile. */
const handOf = (s: GameState, kinds: readonly KindKey[]): GameState =>
  ed(s, (es) => {
    const p = es.enc.piles;
    const all = [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard];
    const want: number[] = [];
    for (const k of kinds) want.push(all.find((u) => s.run.deck[u]!.card === kindId(k) && !want.includes(u))!);
    p.hand = want.map((uid) => ({ uid: uid as never, paired: false }));
    p.unseen = all.filter((u) => !want.includes(u));
    p.window = [];
    p.discard = [];
  });

/** The legal action whose key `pick` takes, stepped: its state and the text game's lines for it. */
function told(s: GameState, pick: (key: string) => boolean): { readonly state: GameState; readonly lines: readonly string[] } {
  const obs = observe(pack, s);
  const l = legalActions(pack, s).find((x) => pick(x.key));
  if (l === undefined) throw new Error(`no such action among ${legalActions(pack, s).map((x) => x.key).join(", ")}`);
  const r = step(pack, s, l.action, { events: true });
  if (!r.ok) throw new Error(`refused: ${l.key}`);
  return { state: r.state, lines: narrate(r.events, obs, observe(pack, r.state)) };
}

/** The first card of a kind in his hand, played (on the first loose thing where it is aimed). */
const playKind = (s: GameState, k: KindKey) => {
  const uid = read(s, pack).enc.piles.hand.find((h) => s.run.deck[h.uid]!.card === kindId(k))!.uid;
  return told(s, (key) => key === `play:${uid}` || key.startsWith(`play:${uid}:`));
};

/** The cage's view and its lines in the text game. */
const viewOf = (s: GameState): CageView => cageObserve(read(s, pack), cageIn(s, pack)) as unknown as CageView;
const cageLines = (s: GameState): readonly string[] => cageNarrate(viewOf(s) as never, pack.words as never);

/** The first moth in the cage on `bars` bars, too worn out to slip out of a held door. */
const mothIn = (bars: number, deck: readonly KindKey[] = STARTER, relics: readonly TrophyKey[] = []): GameState =>
  ed(packFight(deck, { relics }), (es, c) => {
    putIn(es, c, es.enc.enemies[0]!.uid);
    tire(c, es.enc.enemies[0]!.uid);
    c.bars = bars;
  });

describe("T5 r7: the screen's defects the lookers found", () => {
  // S1: "End turn" typed alone played the burst on a short cage whose control offered a hold too.
  it("S1: a typed bare End turn is refused where the control offers a burst and a hold, naming both; where it offers one end, it ends the turn", () => {
    const short = mothIn(1);
    const obs = observe(pack, short);
    const parsed = parseCommand("End turn", actionNames(obs), obs, pack);
    expect(parsed.ok).toBe(true);
    const r = step(pack, short, parsed.ok ? parsed.legal.action : (undefined as never));
    expect(r.ok).toBe(false);
    const why = r.ok ? "" : JSON.stringify(r);
    const price = 6 * CAGE_TUNING.doorPrice / 2;
    expect(why).toContain("End turn: the cage bursts (1 gets out)");
    expect(why).toContain(`End turn: hold the door (take ${price})`);
    // Bars that hold: one end, and End turn shuts the door.
    const holds = mothIn(20);
    const o2 = observe(pack, holds);
    const p2 = parseCommand("End turn", actionNames(o2), o2, pack);
    const r2 = p2.ok ? step(pack, holds, p2.legal.action) : null;
    expect(r2?.ok).toBe(true);
    expect(r2?.ok === true ? read(r2.state, pack).enc.defeated.length : 0).toBe(1);
  });

  // S2, F3: Hype made with no reader in the deck was told with its total and shown on no screen; the Tin's start Hype
  // was never told.
  it("S2: a Hype total is told only where a screen shows Hype; with no reader the line says none reads it; the Tin's Hype is told as the fight starts", () => {
    const alone = playKind(handOf(packFight([...STARTER, "reaction_shot"]), ["reaction_shot"]), "reaction_shot");
    expect(alone.lines).toContain("You gain 2 Hype. No card in your deck reads Hype yet.");
    expect(renderObservation(observe(pack, alone.state))).not.toMatch(/Hype: \d/);
    const read_ = playKind(handOf(packFight([...STARTER, "reaction_shot", "unboxing"]), ["reaction_shot"]), "reaction_shot");
    expect(read_.lines).toContain("You gain 2 Hype, to 2.");
    expect(cageLines(read_.state)).toContain("  Hype: 2.");
    // Teleprompter reads it with no card that does.
    expect(playKind(handOf(packFight([...STARTER, "reaction_shot"], { relics: ["teleprompter"] }), ["reaction_shot"]), "reaction_shot").lines).toContain("You gain 2 Hype, to 2.");
    const log = createLog(true);
    packFight(STARTER, { relics: ["biscuit"], log });
    expect(flat(log.take()).flatMap((e) => (e.e === "mech" && e.by === CAGE ? [`${e.ev}:${e.n}`] : []))).toContain(`tinHype:${CAGE_TUNING.tin}`);
  });

  // S3: a trophy changed a number and no line named it.
  it("S3: each trophy that changes a number names itself where it changes it", () => {
    // T5 r9: The Bullhorn lifts a big card (looker-rules finding 3): Jump Scare's 3. A3 r1 (B14): every big card.
    expect(playKind(handOf(packFight([...STARTER, "jump_scare"], { relics: ["bullhorn"] }), ["jump_scare"]), "jump_scare").lines).toContain(`The Bullhorn: this card is Loud ${3 + CAGE_TUNING.bullhorn}.`);
    expect(playKind(handOf(packFight(STARTER, { relics: ["indoor"] }), ["surprise"]), "surprise").lines).toContain("Indoor Voice: a card of Loud 1 makes no noise.");
    const confetti = ed(handOf(packFight([...STARTER, "cool_down"], { relics: ["confetti"] }), ["cool_down"]), (_es, c) => void (c.hype = 7));
    expect(playKind(confetti, "cool_down").lines).toEqual(expect.arrayContaining(["You spend 3 Hype.", "Confetti Cannon keeps 4 Hype."]));
    expect(playKind(handOf(packFight([...STARTER, "last_to_leave", "unboxing"], { relics: ["pleaser"] }), ["last_to_leave"]), "last_to_leave").lines).toContain(`Crowd Pleaser: you gain ${CAGE_TUNING.pleaser} Hype, to ${CAGE_TUNING.pleaser}.`);
    expect(told(mothIn(20, [...STARTER, "unboxing"], ["ring_light"]), (k) => k === "endTurn:press").lines).toContain(`Ring Light: you gain ${CAGE_TUNING.ringLight} Hype, to ${CAGE_TUNING.ringLight}.`);
    // A3 r1 (B8): it draws on every such card, so its line says this one.
    expect(playKind(handOf(packFight([...STARTER, "jump_scare"], { relics: ["popper"] }), ["jump_scare"]), "jump_scare").lines).toContain("Party Popper: a card of Loud 3 or more, so you draw a card.");
  });

  // S4: "You lose 4 health." then "You hold the door, and lose 4 health.": the price told twice, the loss first.
  it("S4: a held door's price is told once, after the hold", () => {
    const { lines } = told(mothIn(1), (k) => k === "endTurn:hold");
    const hold = lines.indexOf("You hold the door.");
    expect(hold).toBeGreaterThanOrEqual(0);
    const price = 6 * CAGE_TUNING.doorPrice / 2;
    expect(lines.filter((l) => l.includes(`${price} health`))).toEqual([`You lose ${price} health.`]);
    expect(lines.indexOf(`You lose ${price} health.`)).toBeGreaterThan(hold);
  });

  // S5, F6: once a twin was shut in, the cage's lines dropped the other's number while the Enemies list kept it.
  it("S5: a thing keeps its number in the cage's lines once its twin is shut in", () => {
    const s = ed(packFight(STARTER), (es, c) => {
      putIn(es, c, es.enc.enemies[0]!.uid);
      putIn(es, c, es.enc.enemies[1]!.uid);
      c.bars = 20;
    });
    const last = uidOf(s, 2);
    const after = told(s, (k) => k === "endTurn:press").state;
    expect(viewOf(after).things.map((x) => x.name)).toEqual([`Hall Moth ${last}`]);
  });

  // S6: the forecast said the door shuts on one beside two dares on three, and not that it loses both.
  it("S6: an open dare says what the door at this turn's end does to it", () => {
    const taken = (inCage: number) => {
      const s = playKind(handOf(packFight([...STARTER, "last_to_leave"]), ["last_to_leave"]), "last_to_leave").state;
      return ed(s, (es, c) => {
        for (const e of es.enc.enemies.slice(0, inCage)) putIn(es, c, e.uid);
        c.bars = 40;
      });
    };
    const dareLine = (s: GameState) => renderObservation(observe(pack, s)).split("\n").find((l) => l.includes("Dare: the next door shuts on two"))!;
    expect(dareLine(taken(1))).toContain("The door at this turn's end shuts on too few, and loses it.");
    expect(dareLine(taken(2))).toContain("The door at this turn's end wins it.");
    expect(dareLine(taken(0))).not.toContain("this turn's end");
  });

  // S8: a caged hider kept "its intent shows once you aim a card at it", which no card can do in the cage.
  it("S8: a hider in the cage does not say a card aimed at it will find it", () => {
    // The coat rack's chair stands behind its two moths (content/act1: the third on the board).
    const chairAt = (es: { readonly enc: { readonly enemies: readonly { readonly enemy: string }[] } }): number => es.enc.enemies.findIndex((e) => e.enemy === "beast_chair");
    const s = ed(packFight(STARTER, { fight: "coat_rack" }), (es, c) => putIn(es, c, es.enc.enemies[chairAt(es)]!.uid));
    const chair = viewOf(s).things.find((t) => t.name.startsWith("Office Chair"))!;
    expect(chair.inCage).toBe(true);
    expect(chair.marks.map((m) => m.tip)).toEqual(["Its intent stays hidden while it is in the cage, where no card can aim at it."]);
    const loose = viewOf(packFight(STARTER, { fight: "coat_rack" })).things.find((t) => t.name.startsWith("Office Chair"))!;
    expect(loose.marks.map((m) => m.tip)).toEqual(["Its intent shows once you aim a card at it."]);
  });

  // S9: Cage Match, Head Count, Reaction Shot and Mixed Company played where they do nothing said nothing.
  it("S9: a card played where it does nothing says why", () => {
    const at = (k: KindKey, bars = 0) => playKind(ed(handOf(packFight([...STARTER, k]), [k]), (_es, c) => void (c.bars = bars)), k).lines;
    expect(at("cage_match")).toContain("The cage is empty, so nobody fights.");
    expect(at("head_count")).toContain("The cage is empty: there is nothing in it to read.");
    expect(at("reaction_shot")).toContain("The cage is empty: there is nothing in it to read.");
    expect(at("mixed_company")).toContain("The cage is empty: there is nothing in it to read.");
    expect(at("rattle")).toContain("No bars are up: there are none to take down or double.");
  });

  // F1: a door took every bar, and no line said so: the forecast said "the door shuts on one", and the bars were gone.
  it("F1: a door says the bars its cell takes, before and as it shuts", () => {
    const s = mothIn(16);
    expect(cageLines(s)).toContain("  End of turn: the door shuts on one, and the cell takes every bar.");
    expect(told(s, (k) => k === "endTurn:press").lines).toContain("The cell takes 16 bars.");
  });

  // F2: fights paid prize money with no reason given.
  it("F2: a won fight's cells say what they pay and why", () => {
    const s = ed(packFight(STARTER), (es, c) => {
      for (const e of es.enc.enemies) putIn(es, c, e.uid);
      c.bars = 40;
    });
    expect(told(s, (k) => k === "endTurn:press").lines).toContain("Your cells pay 9 prize money: each pays the square of its head count.");
  });

  // F11: "takes 2 Fright past its nerve, and pushes 2 harder in the cage" came before "runs into the cage".
  it("F11: Fright past a thing's nerve is told as panic, and nothing says it pushes in the cage before it runs in", () => {
    const s = ed(handOf(packFight([...STARTER, "jump_scare"]), ["jump_scare"]), (es) => void (es.enc.enemies[0]!.hp = 2));
    const { lines } = playKind(s, "jump_scare");
    const past = lines.findIndex((l) => /Fright past its nerve/.test(l));
    // T5 r8, looker-first-timer F7: the panic is said with its total.
    expect(lines[past]).toMatch(/takes \d+ Fright past its nerve: panic \d+\.$/);
    expect(lines.filter((l) => /harder in the cage/.test(l))).toEqual([]);
  });

  // Looker-rules finding 6: the cage and the dare stated no trophy's worth (core `Mechanic.relicWorth`), so the run
  // policy scored all fifteen 0: no run bought one, and the opening's three went by the offer's order (The Biscuit Tin in 40 of 40).
  it("finding 6: every trophy states what it is worth a fight, and the run policy weighs it", () => {
    const mods = [pack.rules.mechanics.defining, pack.rules.mechanics.risk!];
    const worth = (k: TrophyKey): number => mods.reduce((n, m) => n + (m.relicWorth?.(pack, trophyId(k)) ?? 0), 0);
    // A3 r1: every trophy the pack holds (the pool's are added by their parts, and each must state its worth too). The
    // four core acts through its own passives (Snack Bag, Clipboard, Sticky Note, Reading Glasses) state no module worth:
    // the run policy weighs their passives, and a module worth on top would count each twice (P-trophies' report).
    const held = TROPHY_KEYS.filter((k) => trophyId(k) in pack.content.relics);
    const byCore = (k: TrophyKey): boolean => { const p = pack.content.relics[trophyId(k)]!.passives; return p.triggers.length + p.statics.length > 0; };
    const moduleRead = held.filter((k) => !byCore(k));
    expect(moduleRead.length).toBeGreaterThan(0);
    for (const k of moduleRead) expect([k, worth(k) > 0]).toEqual([k, true]);
    // Each trophy is read by one module, or by core's passives alone; the Stunt Mat by two, for its Block is the cage's and its forfeits are the dare's (2026-12-23).
    for (const k of moduleRead) expect([k, mods.filter((m) => (m.relicWorth?.(pack, trophyId(k)) ?? 0) > 0).length]).toEqual([k, k === "stunt_mat" ? 2 : 1]);
    for (const k of held.filter(byCore)) expect([k, worth(k)]).toEqual([k, 0]);
    expect(mods.reduce((n, m) => n + (m.relicWorth?.(pack, "beast_nothing" as never) ?? 0), 0)).toBe(0);
    const rates = { plays: 15, turns: 3, hooks: {} } as never;
    for (const k of moduleRead) expect([k, (relicFeatures(pack.content.relics[trophyId(k)]!, 15, rates, 0, pack)['misc'] ?? 0) > 0]).toEqual([k, true]);
    for (const k of held.filter(byCore)) expect([k, Object.values(relicFeatures(pack.content.relics[trophyId(k)]!, 15, PRIOR_RATES, 0, pack)).some((v) => v > 0)]).toEqual([k, true]);
  });

  // Looker-rules finding 1: the forks' reference was the turn search at its defaults, which a search five times as wide
  // beat on 5.1% of turns, while the gate's measuring player keeps one node of each outcome; round 5 closed every fork on
  // it.
  it("finding 1: the forks' reference player is the gate's trusted beam, with the boss searched four turns ahead", () => {
    expect(REFERENCE).toMatchObject({ bot: "t2", t2: { probes: true, distinct: true }, bossC3: { width: 4, rollouts: 6, horizon: 4 } });
  });

  // F8: the Rest stop's actions were "rest" and "read", and nothing tied "read" to making a card better.
  it("F8: the Rest stop's second action says it makes a card better", () => {
    expect(pack.words?.dayOffAction?.study).toMatch(/make cards better/);
  });
});
