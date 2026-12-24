// What a case told him (shared/session/found.ts): the receipt has the answers in the order he found them, the casebook
// keeps them by the day, and a case won with fists leaves its questions open.

import { expect, it } from "vitest";
import type { CaseId } from "@yard/core";
import { found, noir } from "@yard/content-noir";
import { CLEAN_HANDS } from "../../../content-noir/src/act1/cases.ts";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import type { Session } from "../../src/shared/session/session.ts";

const inFight = (s: Session): boolean => s.obs().screen.view === "encounter";
const press = (s: Session, key: string): void => {
  const r = s.act(key);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
};
const keys = (s: Session): string[] => s.obs().legal.map((l) => l.key);

it("writes a cracked case's answers on its receipt in the order he found them, and in the casebook by the day", () => {
  const s = firstTurnSession(noir, CLEAN_HANDS, { cards: Array.from({ length: 12 }, () => "case_file"), day: 6 });
  // Every turn's whole hand goes to the case.
  for (let turn = 0; inFight(s) && turn < 12; turn++) press(s, keys(s).filter((k) => k.startsWith("endTurn:")).sort((a, b) => b.split(",").length - a.split(",").length)[0]!);
  const told = Object.values(found[CLEAN_HANDS as CaseId]!);
  expect(s.receipt?.findings).toEqual(told.map((text) => ({ text })));
  expect(s.casebook().map((d) => ({ ...d, notes: d.notes.filter((n) => told.includes(n)) }))).toEqual([{ day: { act: 1, day: 6 }, notes: told }]);
});

it("leaves the questions open on the receipt of a case won with fists", () => {
  const s = firstTurnSession(noir, CLEAN_HANDS, { oneBlow: true, cards: Array.from({ length: 12 }, () => "jab") });
  for (let i = 0; inFight(s) && i < 6; i++) press(s, keys(s).find((k) => /^play:\d+:e/.test(k))!);
  expect(s.receipt?.way).toBe("passed");
  expect(s.receipt?.findings).toEqual([{ asked: "The coat lining" }, { asked: "Who he was" }]);
});
