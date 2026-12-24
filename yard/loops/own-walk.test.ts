// A game with rules of its own, walked through its engine alone (own-walk.ts): a run that ends says so, and each way a
// person can be stopped has its name. The game here is one number against another: `hit` takes one off the foe, `end`
// lets it hit back.

import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { ActionKey } from "../packages/shell/src/engine.ts";
import type { Manifest } from "../packages/core/node/manifest.ts";
import { run as ten } from "../packages/run/test/ten-lines.ts";
import { headsOf } from "./heads.ts";
import type { E } from "./own-player.ts";
import { anyPick, doorPick, fightOf } from "./own-player.ts";
import { ownSaid, walkOwn } from "./own-walk.ts";
import { chooseRun } from "./page-run.ts";

type Fight = { readonly you: number; readonly foe: number; readonly left: number };
type State = { readonly act: number; readonly place: { readonly at: "fight"; readonly fight: Fight } };
type Over = { readonly offers?: (f: Fight) => readonly string[]; readonly step?: (f: Fight, key: string) => Fight | null };

const next = (f: Fight, key: string): Fight => (key === "f:hit" ? { ...f, foe: f.foe - 1, left: f.left - 1 } : { ...f, you: f.you - 2, left: 3 });
const offered = (f: Fight): readonly string[] => (f.left > 0 ? ["f:hit", "f:end"] : ["f:end"]);

const toy = ({ offers = offered, step = next }: Over = {}): E =>
  ({
    profiles: { fresh: null },
    newRun: (): State => ({ act: 1, place: { at: "fight", fight: { you: 5, foe: 8, left: 3 } } }),
    observe: (s: State) => s,
    legal: (s: State) => offers(s.place.fight).map((key) => ({ key, action: { key, do: "fight", fight: { kind: key === "f:end" ? "end" : "hit" } } })),
    step: (s: State, key: string) => {
      const fight = step(s.place.fight, key);
      return fight === null ? { ok: false, reason: "not now" } : { ok: true, state: { act: 1, place: { at: "fight", fight } }, log: fight.foe <= 0 ? ["won"] : fight.you <= 0 ? ["lost"] : [] };
    },
    ended: (log: readonly string[]) => log[0] ?? null,
  }) as unknown as E;

const door = { forecast: (f: unknown) => next(f as Fight, "f:end"), value: (f: unknown) => (f as Fight).you - (f as Fight).foe };
const run = { player: "any", difficulty: "regular", seed: 1 } as const;

describe("a game walked by its own rules", () => {
  it("comes to an end, and one that looks ahead by the door to the fight wins it", () => {
    expect(walkOwn(toy(), {}, run)).toMatchObject({ finding: null, act: 1 });
    expect(walkOwn(toy(), { looks: { make: (seed) => doorPick(toy(), door, seed) } }, { ...run, player: "looks" })).toMatchObject({ end: "won", finding: null });
  });

  it("is played by the game's own players too, whose keys the rules must take, and says what each won", () => {
    const own = (key: string) => ({ make: () => (s: unknown) => [((s as State).place.fight.left > 0 ? key : "f:end") as ActionKey] });
    const heads = { looks: own("f:end"), knows: own("f:hit") };
    const runs = [walkOwn(toy(), heads, { ...run, player: "looks" }), walkOwn(toy(), heads, { ...run, player: "knows" })];
    expect(ownSaid(runs)).toBe("2 of 2 runs to an end by its own rules, the furthest in act 1; the player that looks won 0 of 1; the player that knows won 1 of 1: a person lies between them");
    expect(walkOwn(toy({ step: (f, k) => (k === "f:gone" ? null : next(f, k)) }), { knows: own("f:gone") }, { ...run, player: "knows" }).finding).toMatchObject({ kind: "refused" });
  });

  it("has two players for a game whose run stands on packages/run, before it brings any", async () => {
    const engine = {
      profiles: { fresh: null },
      newRun: ten.newRun,
      observe: (s: unknown) => s,
      legal: (s: Parameters<typeof ten.legal>[0]) => ten.legal(s).map((action) => ({ key: action.key, action })),
      step: (s: Parameters<typeof ten.legal>[0], key: string) => {
        const r = ten.step(s, key);
        return r.ok ? { ok: true, state: r.state, log: [ten.ended(r.state)] } : { ok: false, reason: r.why };
      },
      ended: (log: readonly (string | null)[]) => log[0] ?? null,
    } as unknown as E;
    const m = { id: "no-players", root: fileURLToPath(new URL("../..", import.meta.url)), rules: "own", pack: { module: "yard/packages/run/test/ten-lines.ts", export: "game" } } as unknown as Manifest;
    const heads = await headsOf(m, engine);
    for (const player of ["looks", "knows"] as const) expect(walkOwn(engine, heads, { ...run, player })).toMatchObject({ end: "won", finding: null });
  });

  it("names what stops a person: nothing offered, an offer refused, a throw, a run with no end", () => {
    const kind = (o: Over, cap?: number) => walkOwn(toy(o), {}, run, cap).finding?.kind;
    expect(kind({ offers: () => [] })).toBe("stuck");
    expect(kind({ step: () => null })).toBe("refused");
    expect(kind({ step: () => { throw new Error("no such foe"); } })).toBe("crash");
    expect(kind({ step: (f) => f }, 50)).toBe("no-end");
  });

  // Regression (2026-12-24): PONDEROUS has no door and a run of its own shape, so "a player that wins one fight" picked at random there, and one seed that was given and did not end was called twenty.
  it("is played in the page by its own newcomer where its pack has no door, who wins a fight and then lets the turns go by", () => {
    /** Two fights, one after the other, its place said in a word. */
    type Own = { readonly place: string; readonly fight: Fight; readonly won: number };
    const e = {
      ...toy(),
      newRun: (): Own => ({ place: "fight", fight: { you: 5, foe: 3, left: 3 }, won: 0 }),
      legal: (s: Own) => (s.place === "fight" ? offered(s.fight) : ["on"]).map((key) => ({ key, action: { key, kind: key === "f:end" ? "end" : "act" } })),
      step: (s: Own, key: string) => {
        if (s.place !== "fight") return { ok: true, state: { ...s, place: "fight", fight: { you: 5, foe: 30, left: 3 } }, log: [] };
        const fight = next(s.fight, key);
        return { ok: true, state: fight.foe <= 0 ? { place: "stop", fight, won: s.won + 1 } : { ...s, fight }, log: fight.you <= 0 ? ["lost"] : [] };
      },
    } as unknown as E;
    const looks = { said: "its own", make: () => (s: unknown) => [(((at) => (at.place !== "fight" ? "on" : at.fight.left > 0 ? "f:hit" : "f:end"))(s as Own)) as ActionKey] };
    const run = chooseRun(e, { door: null, looks }, null), pick = run.newPick();
    expect(run.said).toBe("a player that wins one fight and then lets the turns go by, seed 1");
    let s = e.newRun({ seed: 1, difficulty: "regular", variant: null }, null as never);
    const taken: string[] = [];
    for (let i = 0; i < 6; i++) for (const key of pick(s)) taken.push(key), (s = ((r) => (r.ok ? r.state : s))(e.step(s, key)));
    expect(taken).toEqual(["f:hit", "f:hit", "f:hit", "on", "f:end", "f:end"]);
    expect(fightOf({ place: "stop", fight: null } as never)).toBeNull();
    expect(chooseRun(e, { door: null, looks: { said: "any", make: (seed) => anyPick(e, seed), blind: true } }, 7).said).toMatch(/^a player that picks from what is offered, seed 7/);
    expect(chooseRun(toy({ step: (f) => f }), { door, looks }, 7).said).toBe("a player that picks from what is offered, seed 7 (it never ended in 600 actions)");
  });
});
