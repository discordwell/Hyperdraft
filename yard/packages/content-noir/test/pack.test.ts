// What holds for the whole pack, asked of its own lists (docs/yard/four-dollars/tests.md): nothing names what is not there,
// no turn runs for ever, and the owner's rulings on what may be strong, what may last and what has to pay.

import { describe, expect, it } from "vitest";
import type { CardDef, Effect, Op, Passives, Trigger } from "@yard/core";
import { bossesOf, createLog, KIT_KINDS, initialRun, loopsIn, newRun, opsIn, pieceUse, pieceUseSaid, seed, startDay, triggerFeedsItself, triggerRings } from "@yard/core";
import { content, noir, noirStory } from "../src/index.ts";
import { found, heard } from "../src/story/found.ts";
import { tell } from "../src/story/index.ts";

const cases = Object.values(content.cases);
/** Every object in a piece of the pack, at any depth. */
function* within(x: unknown): Generator<Record<string, unknown>> {
  if (typeof x !== "object" || x === null) return;
  if (!Array.isArray(x)) yield x as Record<string, unknown>;
  for (const y of Object.values(x)) yield* within(y);
}
const all = [...within([content, noirStory])];
type Face = { readonly effect: Effect; readonly spent?: Effect; readonly passives?: Passives };
/** Every card and relic: its faces, what waits in them, and its rarity. */
const things = [
  ...Object.values(content.cards).flatMap((c) => (c.type === "junk" ? [] : [{ id: c.id as string, rarity: c.rarity as string, faces: [c.base, c.upgraded] as readonly Face[] }])),
  ...Object.values(content.relics).map((r) => ({ id: r.id as string, rarity: r.rarity as string, faces: [{ effect: [], passives: r.passives }] as readonly Face[] })),
];
const triggers = things.flatMap((t) => t.faces.flatMap((f) => (f.passives?.triggers ?? []).map((trigger) => ({ id: t.id, trigger }))));

describe("the pack hangs together", () => {
  it("every card, relic, person, case and lead it names is there", () => {
    const tables = { card: content.cards, relic: content.relics, enemy: content.enemies, case: content.cases, lead: content.leads } as Readonly<Record<string, object>>;
    const gone = all.flatMap((o) => Object.entries(tables).flatMap(([key, table]) => (typeof o[key] === "string" && o[key] !== "" && !(o[key] in table) ? [`${key} ${o[key]}`] : [])));
    // "any", "best" and "last" pick one of his own.
    expect([...new Set(gone)].filter((x) => !/ (any|best|last)$/.test(x))).toEqual([]);
    for (const act of content.acts) for (const id of [act.midpoint, ...act.elites, ...act.pool, ...act.street]) expect(content.leads[id], id).toBeDefined();
  });

  it("whatever is remembered of a run can come about: every flag that is read is set somewhere, and is one of the game's", () => {
    const flags = new Set(Object.keys(content.flags)), named = (x: unknown): string[] => (typeof x === "string" ? (flags.has(x) ? [x] : []) : typeof x === "object" && x !== null ? Object.values(x).flatMap(named) : []);
    const sets = (o: Record<string, unknown>): string[] => (o["op"] === "setFlag" || o["cold"] === "consequence" || o["grant"] === "exhibit" || "from" in o ? named(o["flag"]) : "sets" in o ? named(o["sets"]) : "mech" in o ? named(o["mech"]) : "gives" in o && o["gives"] === "exhibit" ? named(o["flag"]) : []);
    const set = new Set(all.flatMap(sets));
    const read = all.flatMap((o) => (o["cond"] === "flag" || o["swap"] === "flag" || ("amount" in o && "flag" in o) ? [String(o["flag"])] : typeof o["ifFlag"] === "string" ? [o["ifFlag"]] : []));
    expect(read.length).toBeGreaterThan(50);
    expect([...new Set(read)].filter((f) => !flags.has(f) || !set.has(f))).toEqual([]);
  });

  // A case ended with no word and no picture (B68, 22 December 2026).
  it("every case and every lead that comes by itself has its story, and what is found or heard belongs to one", () => {
    const told = new Set(noirStory.cases.map((c) => c.case as string)), leads = new Set(noirStory.leads.map((l) => l.lead as string));
    expect(cases.filter((c) => !told.has(c.id)).map((c) => c.id)).toEqual([]);
    expect(Object.values(content.leads).filter((l) => l.kind !== "followUp" && !leads.has(l.id)).map((l) => l.id)).toEqual([]);
    const steps = (id: string) => { const c = content.cases[id as never] as (typeof cases)[number]; return [...c.beats.flatMap((b) => b.steps), ...(c.optional === null ? [] : [c.optional])].map((s) => s.key as string); };
    expect(Object.entries(found).flatMap(([id, at]) => Object.keys(at).filter((k) => !steps(id).includes(k)).map((k) => `${id} ${k}`))).toEqual([]);
    const said = new Set(noirStory.cases.flatMap((c) => [c, ...(c.swap ?? []).map((s) => s.then)].flatMap((w) => [w.cracked.join(" "), (w.passed ?? []).join(" ")])));
    expect(Object.keys(heard).filter((words) => !said.has(words))).toEqual([]);
  });

  // Regression (a stranger, 28 December 2026): the act sends Sloane out with the court's papers, and the case he opened on closed without a word of them.
  it("every case Act 3 may open on has him serve the papers, and closes on what the man who got them says", () => {
    const opens = content.acts.find((a) => a.act === 3)!.opensOn!.map((l) => { const t = content.leads[l]!.target; return t.kind === "case" ? content.cases[t.case]! : null; });
    expect(opens.length).toBeGreaterThan(1);
    expect(opens.filter((c) => !c?.beats.some((b) => b.steps.some((x) => x.name === "Serve the papers"))).map((c) => c?.id)).toEqual([]);
    // Served, or fought out of the room with the papers unread (`passed`).
    const said = (id: string) => { const t = noirStory.cases.find((x) => x.case === id)!; return [t.cracked, t.passed ?? t.cracked].map((w) => w.join(" ")); };
    expect(opens.filter((c) => said(c!.id).some((w) => !/\bserved?\b.*\bpaper/.test(w))).map((c) => c?.id)).toEqual([]);
  });

  // The owner, of the first line he read, "Read me this carbon. Bring my Dot home." (BRIEF 5.21, 9 December 2026): an act begins with no call.
  it("nobody speaks in the office as an act begins", () => {
    for (const act of [1, 2, 3] as const) expect(tell(noirStory, { kind: "actStart" }, [], [], act, 1).office).toEqual([]);
  });

  // The owner (BRIEF 5.14, 6 December 2026): "Right now it thrusts you after each act straight into a battle".
  it("Acts 2 and 3 open on the map, with somewhere to go", () => {
    for (let n = 1; n <= 5; n++) for (const act of [2, 3] as const) {
      const s = newRun(noir, { seed: seed(n), difficulty: "regular" });
      Object.assign(s.run, { act, day: 1, leads: [], offered: [] });
      startDay({ game: noir, state: s, log: createLog(false) });
      expect([s.screen.screen, s.run.leads.length > 1]).toEqual(["board", true]);
    }
  });


  // The owner (BRIEF 5.14): the last ritual is built from what the run gathered.
  it("each piece of the kit is of use at every boss who may stand at the end", () => {
    const last = content.acts.at(-1)!, run = initialRun(noir, { seed: seed(4), difficulty: "regular", forced: {}, flags: [] });
    const of = (boss: string, kind: (typeof KIT_KINDS)[number]) => pieceUseSaid(pieceUse(noir, { ...run, act: last.act, deal: { places: { [last.act]: { boss } }, last: [] } } as never, kind));
    const said = bossesOf(last).flatMap((b) => KIT_KINDS.map((kind) => ({ at: `${b.fallback}: ${kind}`, says: of(b.fallback, kind) })));
    expect(said.filter((x) => !/^(You start the last case with|In the last case, )/.test(x.says))).toEqual([]);
    // Regression (a stranger, twice on 27 December 2026): a candle offered on day 1 "fills 1 circle of the step "Wake Doc Hennessy"", and he had met neither.
    const steps = bossesOf(last).flatMap((b) => [b.fallback, ...b.variants.map((v) => v.case)]).flatMap((id) => content.cases[id]!.beats.flatMap((b) => b.steps.map((s) => s.name)));
    expect(said.filter((x) => steps.some((s) => x.says.includes(s)))).toEqual([]);
  });
});

// B44 (3 and 23 December 2026): cards that drew each other for nothing, and two triggers that set each other off, made a turn with no end.
describe("no turn runs for ever", () => {
  it("nothing that waits sets itself off, or two of them each other", () => {
    expect(triggers.filter((t) => triggerFeedsItself(t.trigger)).map((t) => t.id)).toEqual([]);
    const once = [...new Map(triggers.map((t) => [JSON.stringify(t.trigger), t])).values()];
    expect(triggerRings(once.map((t) => t.trigger)).map((ring) => ring.map((i) => once[i]!.id))).toEqual([]);
  });

  it("no three cards and relics give back more energy and cards than they use, and no two break even but for a favor, which is gone after it", () => {
    expect(loopsIn(content, 3).map((l) => l.pieces)).toEqual([]);
    expect(loopsIn(content, 2, true).filter((l) => !l.pieces.some((p) => p.startsWith("owed_"))).map((l) => l.pieces)).toEqual([]);
    const back = things.flatMap((t) => t.faces.filter((f) => f.effect.some((o) => o.op === "takeBack")));
    expect(back.filter((f) => !(f as unknown as { keywords: readonly string[] }).keywords.includes("onceATurn"))).toEqual([]);
  });
});

describe("the owner's rulings", () => {
  // BRIEF 1.4: "Elite encounters: defeat the elite and also resolve the symbols."
  it("a hard case or a boss asks for symbols while its man stands, or before", () => {
    const asks = (b: (typeof cases)[number]["beats"][number]) => b.steps.some((s) => s.goals.some((g) => g.goal === "symbols"));
    const only = (b: (typeof cases)[number]["beats"][number]) => b.steps.some((s) => s.goals.every((g) => g.goal === "defeat"));
    expect(cases.filter((c) => c.tier !== "normal" && c.beats.some((b, i) => only(b) && !asks(b) && !(i > 0 && c.beats.slice(0, i).every(asks)))).map((c) => c.id)).toEqual([]);
  });

  // BRIEF 5.14: "I'd like it if you had a small benefit from all of them".
  it("whatever a case asks beside its steps pays something", () => {
    // Where it pays nothing by itself the room's own rule hears it (the lamp of the Breakwater Light).
    expect(cases.filter((c) => c.optional !== null && opsIn(c.optional.reward).every((o) => o.op === "setFlag") && c.mech === undefined).map((c) => c.id)).toEqual([]);
  });

  // BRIEF 5.160 (24 December 2026): nothing that is kept past a fight gets better by staying in it.
  it("no card and no relic gives health or pay again and again in one fight", () => {
    const once = ["encounterStart", "firstHit", "caseClosed", "playerStepFilled", "anyStepFilled", "meterFull"];
    const capped = (t: Trigger) => t.when !== null && t.when.cond === "compare" && ("atMost" in t.when || "exactly" in t.when);
    expect(triggers.filter(({ trigger: t }) => !once.includes(t.on) && !capped(t) && opsIn(t.effect).some((o) => o.op === "heal" || o.op === "reward")).map((t) => t.id)).toEqual([]);
  });

  // BRIEF 5.10: no cap that is there only for safety; what lasts the fight, a card more to spend each turn, comes only from what is rare.
  it("one more card to spend in every turn comes only from a rare thing or a boss's, and from the Index Box, which asks for all five symbols", () => {
    const everyTurn = (e: Effect): Op[] => e.flatMap((o) => (o.op === "if" ? [...(o.cond.cond === "turnIs" ? [] : everyTurn(o.then)), ...everyTurn(o.else)] : o.op === "delay" ? everyTurn(o.effect) : [o]));
    const more = (o: Op) => (o.op === "spendLimit" && o.delta > 0) || o.op === "giveBoth", forIt = (e: Effect) => opsIn(e).some((o) => o.op === "spendLimit" && o.delta > 0 && o.lasts === "encounter");
    const lasts = (f: Face) => forIt(f.effect) || forIt(f.spent ?? []) || (f.passives?.statics ?? []).some((m) => m.mod === "spendLimitAlways" && m.delta > 0)
      || (f.passives?.triggers ?? []).some((t) => forIt(t.effect) || ((t.on === "turnStart" || t.on === "turnEnd") && t.when?.cond !== "turnIs" && everyTurn(t.effect).some(more)));
    const from = things.filter((t) => t.faces.some(lasts));
    expect(from.length).toBeGreaterThan(3);
    expect(from.filter((t) => !["rare", "boss"].includes(t.rarity)).map((t) => t.id)).toEqual(["index_box"]);
  });

  // BRIEF 5.19 (8 December 2026): "Making the starting card upgrades double their effects is only adding fuel to that fire."
  it("no starting card's upgrade doubles it", () => {
    const amounts = (e: Effect) => opsIn(e).map((o) => (o.op === "damage" || o.op === "block" ? o.amount : o.op === "draw" || o.op === "scry" ? o.n : o.op === "applyStatus" ? o.stacks : null)).filter((n): n is number => typeof n === "number");
    for (const id of new Set(content.starterDeck)) {
      const def = content.cards[id] as Exclude<CardDef, { type: "junk" }>, up = amounts(def.upgraded.effect);
      expect(amounts(def.base.effect).filter((n, i) => n > 1 && (up[i] ?? 0) >= 2 * n), id).toEqual([]);
    }
  });
});
