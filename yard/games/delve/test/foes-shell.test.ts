// The Coiled Shell-Beast's question (2026-12-22, the foes' round): of the cards laid, the first to strike it each Work
// gets in and shuts the shell; what stands strikes it until then.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { saysOf } from "../mechanics/course/foes/index.ts";
import { edit, read } from "./helpers/course-fixture.ts";
import { bareTurn, opening } from "./helpers/first-turn.ts";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, headOf, press, stateOfFoe } from "./helpers/foe-fight.ts";

const SHELL: FoePut = { key: "shell", move: "Snap" };
const turn = (row: Row, foes: readonly FoePut[] = [SHELL], opts: Parameters<typeof foeFight>[2] = {}) => {
  const f = foeFight(foes, row, { hard: true, lit: true, ...opts });
  const t = asShown(f);
  /** A card by its place in the row, from 1. */
  const place = (uid: number): number => f.uids.indexOf(uid as never) + 1;
  return { hits: t.hits.map(([foe, n]) => [f.foes.indexOf(foe), n]), stops: t.signs.flatMap((s) => (s.kind === "stops" && "card" in s.on ? [[place(s.on.card), s.n]] : [])), lost: t.lost, said: t.said, foes: read(t.next).enc.enemies, f, next: t.next };
};
const cracks = (t: ReturnType<typeof turn>): number => (t.foes[0]!.statuses as Record<string, number>)["cracks"] ?? 0;

describe("the Coiled Shell-Beast's shell", () => {
  it("lets in the first laid card to strike it with all its hits, and stops every other", () => {
    const t = turn(["pick", "brace", "chisel", "hammer"]);
    expect([t.hits, t.stops]).toEqual([[[0, 5]], [[3, 0], [4, 0]]]);
    expect(t.said).toEqual([expect.stringMatching(/stops Chisel\.$/), expect.stringMatching(/stops Hammer\.$/)]);
    expect(turn(["hammer", "pick"]).hits).toEqual([[0, 5], [0, 5]]);
    expect(turn(["swing", "chisel", "pick"]).hits, "Once More's second time is the same card's").toHaveLength(2);
    expect(turn([{ stands: "cairn" }, { stands: "cairn" }, "drive"]).hits.length, "Drive Home is one card").toBeGreaterThan(1);
  });

  // The critic's fight, 2026-12-22: a Struck Lode struck first each Work, and the Pick, the Chisel and Burst the Vein read 0.
  it("is struck freely by a thing that stands until a laid card shuts it, and never shut by one", () => {
    const lode = { before: (_es: unknown, c: { built: { n: number }[] }) => c.built.forEach((b) => void (b.n = 2)) };
    const first = turn([{ stands: "lode" }, "pick", "chisel"], [SHELL], lode);
    expect([first.hits.length, first.stops]).toEqual([2, [[3, 0]]]);
    const after = turn(["pick", { stands: "lode" }], [SHELL], lode);
    expect([after.hits, after.stops]).toEqual([[[0, 5]], [[2, 0]]]);
    expect(turn([{ stands: "lode" }, { stands: "lode" }], [SHELL], lode)).toMatchObject({ hits: [[0, 9], [0, 9]], stops: [] });
  });

  it("alone in its room on Hard lets nothing in on the turns of its Spines, and every card or thing it stops breaks a ring; elsewhere, on its Snap and on Regular the first card gets in", () => {
    const at = (move: string, room: string, hard = true) => {
      const t = turn(["pick", { stands: "lode" }, "chisel"], [{ key: "shell", move }], { room, hard, before: (_es, c) => void (c.built.forEach((b) => void (b.n = 2)), (Object.values(c.foes ?? {})[0]!.n = 4)) });
      return [t.hits.length, t.stops.length + t.said.filter((x) => x.includes("a ring of its shell breaks")).length];
    };
    expect([at("Spines", "delve_fight_9"), at("Snap", "delve_fight_9"), at("Spines", "delve_fight_12"), at("Spines", "delve_fight_9", false)]).toEqual([[0, 3], [1, 2], [1, 2], [1, 2]]);
  });

  it("asks nothing for another foe in the line", () => {
    expect(turn(["sledge", "chisel"], [SHELL, { key: "watch" }]).hits.map(([i]) => i)).toEqual([0, 1, 1]);
  });

  it("counts a hit that only strikes off its Guard as one that got in, and Burst the Vein last of all", () => {
    const guarded = turn(["pick", "chisel"], [SHELL], { before: (es) => void (es.enc.enemies[0]!.block = 50) });
    expect([guarded.hits, guarded.stops]).toEqual([[[0, 5]], [[2, 0]]]);
    const mine = { before: (_es: unknown, c: { dug: number; beyond?: number }) => void (c.beyond = 4) };
    expect(turn(["burst"], [SHELL], mine).hits).toHaveLength(1);
    expect(turn(["burst", "pick"], [SHELL], mine)).toMatchObject({ hits: [[0, 5]], stops: [[1, 0]] });
  });

  it("loses what rides on a stopped hit, and Cracks that need none bite through", () => {
    const undermined = (t: ReturnType<typeof turn>): number => (t.foes[0]!.statuses as Record<string, number>)["exposed"] ?? 0;
    expect(undermined(turn(["pick", "adze"]))).toBe(0);
    expect(undermined(turn(["adze", "pick"]))).toBeGreaterThan(0);
    expect(cracks(turn(["pick", "wedge"]))).toBeGreaterThan(0);
    // 2026-12-22: Cracking Hammer cracks before it hits.
    const late = turn(["pick", "spalling"]);
    expect([cracks(late) > 0, late.hits.length]).toEqual([true, 1]);
  });

  it("is open when the foes act, for every Bounce Back that hits back, and as her next turn starts", () => {
    const wall = { stands: { kind: "wall", tier: 4, health: 60 } } as const;
    expect(turn([{ stands: "buttress" }, wall, "chisel"]).hits.map(([, n]) => n)).toEqual([5, 10]);
    // Both Bounce Backs hit back, and Get Behind the Wall strikes as her turn starts.
    const two = turn([{ stands: "buttress" }, { stands: "buttress" }, wall, "getbehind"]);
    expect([two.hits.length, two.stops]).toEqual([3, []]);
    // Her next Work: the same card gets in again. On Regular, for on Hard it is shut that whole turn.
    const first = turn(["pick", "chisel"], [SHELL], { hard: false });
    const again = edit(first.next, (es) => void (es.enc.piles.hand = [first.f.uids[1]!, first.f.uids[0]!].map((uid) => ({ uid, paired: false }))), game);
    expect(press({ ...first.f, s: again }, `${first.f.uids[1]}@0,${first.f.uids[0]}@1`).hits.map(([, n]) => n)).toEqual([5]);
  });

  // 2026-12-22 (the first turn): a Snap at once was 33 with nothing laid, in the dark.
  it("uncoils as its two fights open, and Snaps from the turn after, 2 harder and with two rings on it", () => {
    const shows = (s: GameState) => read(s).enc.enemies.map((e) => game.content.enemies[e.enemy]!.pattern.actions.find((x) => x.id === e.intent!.action)!.name);
    for (const caseId of ["delve_fight_9", "delve_fight_12"] as const) {
      const opens = opening(caseId as never, { deck: [], relics: [], flags: [] }, 1);
      const second = bareTurn(opens);
      // On Hard each has another beside it, from turn two (content/second.ts) or coiled from turn one (act2/fights.ts).
      expect([caseId, shows(opens), shows(second)]).toEqual([caseId, caseId === "delve_fight_9" ? ["Uncoil"] : ["Uncoil", "Coil"], ["Snap", caseId === "delve_fight_9" ? "Snap" : "Bite"]]);
      expect(opens.run.hp - second.run.hp).toBe(14 + 3);
      // The Snap with its two rings, and the Bite after a Coil that raised it by 2: more than she has left, so she is given more.
      const tough = { ...second, run: { ...second.run, hp: 200 } };
      if (caseId === "delve_fight_12") expect(200 - bareTurn(tough).run.hp).toBe(30 + 2 + 3 + 2 * 6 + 17 + 2 + 3);
    }
  });

  it("has the design's numbers and words", () => {
    const lost = (move: string, hard: boolean) => turn([null], [{ ...SHELL, move }], { hard }).lost;
    expect([lost("Snap", false), lost("Snap", true), lost("Spines", false), lost("Spines", true)]).toEqual([20, 30, 21, 30]);
    expect([game.content.enemies["delve_shell" as never]!.hp, game.content.enemies["delve_shell" as never]!.hardBaseHp]).toEqual([84, 134]);
    const says = (n: number) => `Only the first card laid to strike it each Work gets in. Every other breaks a ring: ${n} off its blow.`;
    expect([saysOf("delve_shell", false), saysOf("delve_shell", true)]).toEqual([says(3), says(6)]);
  });

  // 2026-12-22: one striker a Work and the rest of the row on Guard held it for five turns, and Shell and Eel cost 2.9
  // health on Hard, in 10 fights of 18 none.
  describe("its rings", () => {
    const rings = (s: GameState): number => stateOfFoe(s, read(s).enc.enemies[0]!.uid)?.n ?? 0;
    const ringed = (n: number, row: Row, hard = true) => foeFight([SHELL], row, { hard, lit: true, before: (_es, c) => void (c.foes = Object.fromEntries(_es.enc.enemies.map((e) => [e.uid, { ask: "shell", n }]))) });

    it("two grow as its move is made, six at most, and none when it has lost it", () => {
      const f = foeFight([SHELL], [], { hard: true, lit: true });
      let s = f.s;
      const seen = Array.from({ length: 4 }, () => {
        s = edit(press({ ...f, s, payload: "" }).next, (es) => void (es.run.hp = 70), game);
        return rings(s);
      });
      expect(seen).toEqual([2, 4, 6, 6]);
      expect(rings(press(foeFight([{ ...SHELL, stilled: true }], [], { hard: true, lit: true })).next)).toBe(0);
    });

    it("each adds 6 to its blow on Hard and 3 on Regular, the blow of three hits too, and its head says the sum", () => {
      const lost = (n: number, hard: boolean) => asShown(ringed(n, [], hard)).lost;
      expect([lost(0, true), lost(2, true), lost(6, true), lost(2, false)]).toEqual([30, 42, 66, 26]);
      expect(headOf(ringed(2, []))?.text).toBe("Snap 42");
      const spines = edit(ringed(2, []).s, (es) => void (es.enc.enemies[0]!.intent = { ...es.enc.enemies[0]!.intent!, action: "shell_3" as never }), game);
      expect(asShown({ ...ringed(2, []), s: spines }).lost).toBe(3 * 14);
    });

    it("every card the shut shell stops breaks one, once however often it strikes, and so does what stands", () => {
      const t = asShown(ringed(3, ["pick", "chisel", { stands: "cairn" }, "drive"]));
      const broke = t.signs.filter((s) => s.kind === "ring").map((s) => s.n);
      expect([broke, t.lost]).toEqual([[6, 6], 30 + 6]);
      expect(asShown(ringed(1, ["pick", "chisel", "hammer"])).signs.map((s) => s.kind), "with none left it only stops").toEqual(["ring", "stops"]);
      expect(asShown(ringed(2, ["pick"])).lost, "the one that gets in breaks none").toBe(42);
    });
  });
});
