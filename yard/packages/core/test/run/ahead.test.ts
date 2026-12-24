// What lies ahead on the lead board (BRIEF 5.27, the owner's golden rule; ask delve T7-map-gate-zero): the board's view
// carries the act's days to come whose fight the rules fix, and each lead says whether it leads to a harder fight. Held
// on the scaffold's pack (its midpoint given a fight of its own), walked by a player who puts the board's fights off.

import { describe, expect, it } from "vitest";
import type { BoardView, CaseId, Game, GameState, LeadDef } from "../../src/index.ts";
import { legalActions, newRun, observe, seed, step } from "../../src/index.ts";
import { caseHint } from "../../src/run/leads.ts";
import { game as stub } from "../../../../harness/scaffold/content/index.ts";

function withMidpoint(g: Game): Game {
  const c = g.content;
  const first = Object.values(c.cases).find((k) => k.name === "Scaffold First")!;
  const mid = { ...first, id: "scaffold_mid" as CaseId, name: "Scaffold Mid" };
  const lead = c.leads[c.acts[0].midpoint]!;
  return { ...g, content: { ...c, cases: { ...c.cases, [mid.id]: mid }, leads: { ...c.leads, [lead.id]: { ...lead, target: { kind: "case", case: mid.id } } as LeadDef } } };
}
const game = withMidpoint(stub);
const act = game.content.acts[0];

/** Every board a walk meets that puts off the midpoint and the elite, its days off taken first. */
function boards(difficulty: "regular" | "hard"): GameState[] {
  const out: GameState[] = [];
  let s = newRun(game, { seed: seed(3), difficulty });
  for (let i = 0; i < 2000 && s.screen.screen !== "over"; i++) {
    const legal = legalActions(game, s);
    if (s.screen.screen === "board") out.push(s);
    const pick = s.screen.screen === "board" ? (legal.find((l) => l.action.t === "offDuty") ?? legal[0]!) : legal[0]!;
    const r = step(game, s, pick.action, { events: false });
    if (!r.ok) throw new Error("refused");
    s = { ...r.state, run: { ...r.state.run, hp: 999, maxHp: 999 } };
  }
  return out;
}

const board = (s: GameState) => observe(game, s).screen as BoardView;

describe("the lead board's view of the act ahead", () => {
  it("names today, the act's last day and its boss, on every board", () => {
    const all = [...boards("regular"), ...boards("hard")];
    expect(all.length).toBeGreaterThan(0);
    for (const s of all) {
      const a = board(s).ahead!;
      expect(a).toMatchObject({ day: s.run.day, lastDay: game.content.economy.daysPerAct });
      expect(a.days.at(-1)).toEqual({ day: game.content.economy.daysPerAct, kind: "boss", name: "Scaffold Last", case: "scaffold_last" });
      expect(a.days.every((d) => d.day >= s.run.day)).toBe(true);
    }
  });

  it("names the day the open midpoint must be followed by, and on Hard the first harder fight's", () => {
    const withMid = [...boards("regular"), ...boards("hard")].filter((s) => s.run.leads.some((l) => l.lead === act.midpoint));
    expect(withMid.length).toBeGreaterThan(0);
    for (const s of withMid) expect(board(s).ahead!.days).toContainEqual({ day: game.content.economy.daysPerAct - 1, kind: "midpoint", name: "Scaffold midpoint", case: "scaffold_mid" });
    const hardElite = boards("hard").filter((s) => s.run.leads.some((l) => l.lead === act.elites[0]));
    for (const s of hardElite) expect(board(s).ahead!.days.some((d) => d.kind === "harder" && d.name === "Scaffold elite")).toBe(true);
  });

  it("marks the lead to a harder fight, and no other", () => {
    const leads = [...boards("regular"), ...boards("hard")].flatMap((s) => board(s).leads);
    expect(leads.some((l) => l.harder === true)).toBe(true);
    for (const l of leads) expect(l.harder === true).toBe(l.lead === act.elites[0]);
  });

  it("says what the midpoint's case and the boss's ask for most, as the leads to them would", () => {
    for (const s of boards("regular")) {
      const { boss, midpoint } = board(s).ahead!.people;
      expect(boss.hint).toBe(caseHint(game.content.cases[boss.case]!));
      expect(midpoint?.hint).toBe(caseHint(game.content.cases[midpoint!.case]!));
    }
  });

  it("is absent on a run travelled on a map, whose map shows what is ahead", async () => {
    const { game: map } = await import("../../../../games/stub-map/content/index.ts");
    let s = newRun(map, { seed: seed(1), difficulty: "regular" });
    for (let i = 0; i < 400 && s.screen.screen !== "board"; i++) {
      const r = step(map, s, legalActions(map, s)[0]!.action, { events: false });
      if (!r.ok) throw new Error("refused");
      s = r.state;
    }
    expect(s.screen.screen).toBe("board");
    expect((observe(map, s).screen as BoardView).ahead).toBeUndefined();
  });
});
