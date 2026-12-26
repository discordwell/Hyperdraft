// Whoever reads the game as text is told what the page says where something is pointed at (the owner, BRIEF 5.174,
// 25 December 2026: balance is judged by players at the text). What the page gets later has to be told there too.

import { expect, it } from "vitest";
import type { CaseId, GameEvent, GameState, LogEntry, RelicId } from "../../../../packages/core/src/index.ts";
import { observe, offerView, relicId, step } from "../../../../packages/core/src/index.ts";
import { NOTHING_SHOWN, sessionScreen } from "../../../../packages/players/src/screen.ts";
import { pageWords } from "../../../../packages/players/src/words.ts";
import { renderObservation } from "../../../../packages/protocol/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { ACT3_PARTS } from "../../content/act3/fights.ts";
import { EVENTS } from "../../content/events.ts";
import { fightId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { RULE_COUNTS } from "../../mechanics/course/foes/counts.ts";
import type { SignKind } from "../../mechanics/course/foes/said.ts";
import { counted, signLine } from "../../mechanics/course/foes/said.ts";
import { keepsakeId } from "../../mechanics/course/keepsakes.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { foeListed } from "../../mechanics/course/names.ts";
import { COURSE } from "../../mechanics/types.ts";
import { terms } from "../../wiki/terms.ts";
import { ruleSign } from "../rule-signs.ts";
import { signsListed, signsOf } from "../signs.tsx";
import { courseOf, faceOf, labelOf, scaleWords } from "../table.tsx";
import { doesOf, eased, obsOf, played, rowOf, toLastAct } from "./deep-run.ts";
import { storeAt } from "./drawn.tsx";

/** The marks whose foe or block says as much in its own line of the text. */
const ELSEWHERE: readonly SignKind[] = ["trodden", "hangs", "lies", "staffed", "piece", "gassed", "cracked"];
const sentences = (line: string): readonly string[] => line.split(/(?<=\.) (?=[A-Z])/);
const bare = (line: string): string => line.replace(/\.$/, "");
/** Every second state holds Echo Stone, which raises every card for each time the dark has heard her this fight. */
const raised = (s: GameState, i: number): GameState => (i % 2 === 0 ? s : { ...s, run: { ...s.run, relics: [...s.run.relics, relicId(keepsakeId("echostone"))] } });
/** The first turns of a fight with these cards, each a kind and its level, and these keepsakes, each hand laid by `rowOf`; past turn `fought` the first hit fells each foe. */
function turnsOf(fight: string, deck: readonly (readonly [KindKey, number])[], keepsakes: readonly string[] = [], fought = Infinity): readonly GameState[] {
  const cards = deck.map(([k, tier]) => ({ card: kindId(k), upgraded: tier > 1, tier }));
  const states = [eased(encounterState(game, { caseId: fight as CaseId, difficulty: "regular", soured: false, deck: cards, relics: keepsakes as RelicId[], flags: [], hp: 90 }, 7), fought)];
  for (let turn = 1; turn < 6; turn++) {
    const now = states.at(-1)!, r = step(game, now, { t: "endTurn", payload: rowOf(now, obsOf(now)) });
    if (!r.ok || r.state.screen.screen !== "encounter") break;
    states.push(eased(r.state, fought));
  }
  return states;
}
/**
 * Fights that make marks the walked runs do not: the last ones, once with lodes, the first of which activates twice, and once
 * with a Rocking Stone and walls that hold a foot of his house; and one with lights that a Lamp-eater holds as it falls.
 */
const markedFights = (): readonly GameState[] => [
  ...ACT3_PARTS.bosses.flatMap((id) => [
    ...turnsOf(id, [["lode", 1], ["lode", 2], ["brace", 1], ["pick", 1]], [keepsakeId("doublehook")]),
    ...turnsOf(id, [["foot", 1], ["wall", 4], ["wall", 4], ["brace", 1], ["pick", 1]]),
  ]),
  ...turnsOf(fightId(17), [["lamp", 1], ["lamp", 1], ["lamp", 1], ["lode", 1], ["brace", 1], ["pick", 1]], [], 3),
];

// Regression (2026-12-25): with Echo Stone the text said "Guard 9" of a card whose face said 37. The same day, in the last
// act: a Struck Lode's two activations took "24 off The King's number" where the page had 45, of the block a foot of his house
// comes down on next only the page had the number, a light a Lamp-eater held was given back twice, and nothing said why a
// Rocking Stone hits nobody.
it("what the page says of each card in the hand, of each mark the foes make and of a foe's own count is in the text", () => {
  const missing = new Set<string>(), told = { card: 0, mark: 0, count: 0 };
  for (const s of [...toLastAct(1), ...played(2, () => false).states, ...markedFights()].map(raised)) {
    if (s.screen.screen !== "encounter" || s.screen.enc.pending !== null) continue;
    const m = storeAt({ inner: s, row: [] }).getSnapshot().model, o = m.obs!, enc = s.screen.enc, course = courseOf(o)!;
    if (o.inner.screen.view !== "encounter") continue;
    const text = renderObservation(observe(game, s), { viewsSaid: true }), where = `act ${s.run.act}, ${enc.caseId}, turn ${enc.turn}`;
    expect(text, where).not.toMatch(/\b0 times\b|\bNaN\b|\bundefined\b/);
    /** A foe's count stands in the middle of his line, so how it begins is let go. */
    const has = (what: keyof typeof told, says: string): void => {
      told[what]++;
      if (!text.toLowerCase().includes(says.toLowerCase())) missing.add(`${where}: ${what}: ${says}`);
    };
    // By how much a card is raised, and its level, the text says of all the hand's cards together.
    for (const c of o.inner.screen.hand) for (const says of sentences(faceOf(c, c.uid as unknown as number, o.inner).said.line)) if (!/^(?:Your keepsakes give it|It came back|It is) .*\blevels?\b|^Level /.test(says)) has("card", says);
    const names = { foe: (uid: number) => foeListed(game, enc, uid) ?? "a foe", thing: (uid: number) => labelOf(o.inner, uid) ?? "this card" };
    for (const sign of counted(signsOf(m))) {
      if (ELSEWHERE.includes(sign.kind)) continue;
      const says = bare(signLine(sign, names)), { n } = signsListed([sign], names)[0]!;
      has("mark", says);
      if (n !== undefined && !new RegExp(`(?<!\\d)${n}(?!\\d)`).test(text)) missing.add(`${where}: mark: ${says}: its number, ${n}`);
    }
    for (const [uid, x] of Object.entries(o.turn!.scales)) if (x.op === "balance" && course.blocks.some((b) => b.stands?.uid === Number(uid))) has("mark", sentences(scaleWords("", x, 0).line)[0]!);
    const at = { hard: false, elite: enc.tier === "elite", ring: 0, ore: course.seam.ore, signs: o.turn!.after.signs };
    for (const e of o.inner.screen.enemies) {
      const f = course.foes.find((x) => x.uid === (e.uid as unknown as number)), rule = ruleSign(f, { ...at, hp: e.hp, max: e.maxHp });
      // "His horn" counts nothing: it only stands over his rule, which has a line.
      if (rule !== null && f!.ask! in RULE_COUNTS && rule.tip.title !== "His horn") has("count", rule.tip.title);
    }
  }
  expect([...missing]).toEqual([]);
  expect([told.card > 500, told.mark > 100, told.count > 10], JSON.stringify(told)).toEqual([true, true, true]);
});

// Regression (2026-12-25): "A card you lay just left of a wall heals it 8", with nothing of what the 8 goes by: with one wall
// less or one more standing it was another number.
it("what the Ring Walls give a card laid beside a wall is told also for one wall fewer and one more, as the Work then has it", () => {
  const flat = (l: readonly LogEntry[]): readonly GameEvent[] => l.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
  const laid = step(game, turnsOf(fightId(1), [["fold", 1], ["wall", 3], ["wall", 3], ["brace", 1]])[0]!, { t: "endTurn", payload: "1@0,2@2" });
  if (!laid.ok) throw new Error("the walls were not laid");
  const s = laid.state, o = observe(game, s), line = renderObservation(o, { viewsSaid: true }).split("\n").find((l) => l.includes("just left of a wall"))!;
  const given = new Set<number>(), wrong = new Set<number>();
  for (const { action: a } of o.legal) {
    // One card laid: the brace, or one more wall.
    const [uid, at, ...more] = a.t === "endTurn" ? (a.payload ?? "").split(/[@,]/).map(Number) : [];
    if (at === undefined || more.length > 0) continue;
    const r = step(game, s, a), course = r.ok ? flat(r.events).flatMap((e) => (e.e === "mech" ? [e] : [])) : [];
    const its = course.slice(course.findIndex((e) => e.ev === "fired" && e.about?.card === uid)), next = its.findIndex((e, i) => i > 0 && e.ev === "fired");
    const heals = its.slice(0, next < 0 ? undefined : next).find((e) => e.ev === "mended" && e.about?.card !== uid && (e.about?.block ?? -1) > at);
    if (heals === undefined) continue;
    given.add(heals.n);
    if (!new RegExp(`\\b${heals.n}\\b`).test(line)) wrong.add(heals.n);
  }
  expect([...wrong], line).toEqual([]);
  expect(given.size).toBeGreaterThan(1);
});

// Regression (2026-12-25): "Buy a Cairn, 45 gold" stood with no word of what the card does, for the glossary has a word of its name.
it("a card that an answer gives is told with what it does, also where a word of the game has its name", () => {
  const { run, ...board } = toLastAct(1).find((s) => s.screen.screen === "board")!, stop = run.map!.stops.find((x) => doesOf(x.kind)?.does === "event")!;
  const met = EVENTS.filter((e) => e.id !== "bench").map((e, i) => ({ act: 0, stop: `none-${i}`, event: e.id, on: true }));
  const s = { ...board, run: { ...run, gold: 99, map: { ...run.map!, at: stop.id }, mech: { ...run.mech, [COURSE]: { ...(run.mech?.[COURSE] as object), met } } } } as GameState;
  const { text } = sessionScreen(game, s, 0, NOTHING_SHOWN, { page: pageWords(game, "Delve!", { terms }) });
  expect(text).toContain("Buy a Cairn");
  expect(text).toContain(offerView(game, { card: kindId("cairn"), tier: 1 }, new Set(), s.run).text);
});
