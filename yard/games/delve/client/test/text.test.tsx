// Whoever reads the game as text is told what the page says where something is pointed at (the owner, BRIEF 5.174,
// 25 December 2026: balance is judged by players at the text). What the page gets later has to be told there too.

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { observe, relicId } from "../../../../packages/core/src/index.ts";
import { renderObservation } from "../../../../packages/protocol/src/index.ts";
import { game } from "../../content/index.ts";
import { RULE_COUNTS } from "../../mechanics/course/foes/counts.ts";
import type { SignKind } from "../../mechanics/course/foes/said.ts";
import { counted, signLine } from "../../mechanics/course/foes/said.ts";
import { keepsakeId } from "../../mechanics/course/keepsakes.ts";
import { foeListed } from "../../mechanics/course/names.ts";
import { ruleSign } from "../rule-signs.ts";
import { signsOf } from "../signs.tsx";
import { courseOf, faceOf, labelOf } from "../table.tsx";
import { played, toLastAct } from "./deep-run.ts";
import { storeAt } from "./drawn.tsx";

/** The marks whose foe or block says as much in its own line of the text. */
const ELSEWHERE: readonly SignKind[] = ["trodden", "hangs", "lies", "staffed", "piece", "gassed", "cracked"];
const sentences = (line: string): readonly string[] => line.split(/(?<=\.) (?=[A-Z])/);
const bare = (line: string): string => line.replace(/\.$/, "");
/** Every second state holds Echo Stone, which raises every card for each time the dark has heard her this fight. */
const raised = (s: GameState, i: number): GameState => (i % 2 === 0 ? s : { ...s, run: { ...s.run, relics: [...s.run.relics, relicId(keepsakeId("echostone"))] } });

// Regression (2026-12-25): with Echo Stone the text said "Guard 9" of a card whose face said 37.
it("what the page says of each card in the hand, of each mark the foes make and of a foe's own count is in the text", () => {
  const missing = new Set<string>(), told = { card: 0, mark: 0, count: 0 };
  for (const s of [...toLastAct(1), ...played(2, () => false).states].map(raised)) {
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
    for (const { away: _, ...sign } of counted(signsOf(m))) if (!ELSEWHERE.includes(sign.kind)) has("mark", bare(signLine(sign, names)));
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
