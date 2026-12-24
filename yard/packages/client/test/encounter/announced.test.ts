// Whoever steps into a fight was announced where the others are, with how many, before she did what brought them: over
// every case, on both difficulties, played by somebody who beats every man down as fast as he comes. A wave on its turn
// stands at the door the turn before; one that a cleared room brings stands there from the moment one blow can clear
// it; one the end of the turn brings stands there while the turn is planned; and one a step calls is on that step.
//
// Regression (a player on Hard, 2026-12-23, Sorkin Writes Everything Down): the last man fell and three fresh ones
// stood there at once, with no sign at a door.

import { describe, expect, it } from "vitest";
import type { Game, GameEvent, GameState, LegalAction, LogEntry } from "@yard/core";
import { cloneState, observe, parseSpendPayload, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { Session } from "../../src/shared/session/session.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, render } from "./helpers.ts";

const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

/** What may stand between two who come in together: the move each shows, and what a relic gives him. */
const AS_HE_COMES: ReadonlySet<string> = new Set(["intent", "status", "hp", "block", "triggered", "mech"]);

type Came = { readonly why: string; readonly who: string };

/** Each wave a step of the game brought in, why, and whom it brought. */
function cameIn(events: readonly GameEvent[]): Came[] {
  const out: Came[] = [];
  events.forEach((e, i) => {
    if (e.e !== "waveIn") return;
    const by = new Map<string, number>();
    for (const a of events.slice(i + 1)) {
      if (a.e !== "arrived" && !AS_HE_COMES.has(a.e)) break;
      if (a.e === "arrived") by.set(a.def, (by.get(a.def) ?? 0) + 1);
    }
    if (by.size > 0) out.push({ why: e.why, who: sorted([...by].map(([k, n]) => `${k}:${n}`)) });
  });
  return out;
}

const sorted = (xs: readonly string[]): string => [...xs].sort().join(" ");

/** Whom the page announces: at the doors, and as brought in by the end of the turn as it is planned. */
function announced(markup: string): { readonly doors: readonly string[]; readonly planned: string } {
  const doors = [...markup.matchAll(/data-door-brings="([^"]+)"/g)].map((m) => sorted(m[1]!.split(" ")));
  const by = new Map<string, number>();
  for (const m of markup.matchAll(/data-arrival-of="([^"]+)"/g)) by.set(m[1]!, (by.get(m[1]!) ?? 0) + 1);
  return { doors, planned: sorted([...by].map(([k, n]) => `${k}:${n}`)) };
}

/** What a man who beats everybody down does next: the first blow he can land, on whoever has least left, and the end of the turn when there is none. */
function next(state: GameState, legal: readonly LegalAction[]): LegalAction {
  const enc = state.screen.screen === "encounter" ? state.screen.enc : null;
  const hp = (uid: number | null): number => enc?.enemies.find((e) => e.uid === uid)?.hp ?? Infinity;
  const blows = legal.filter((l) => l.action.t === "play" && l.action.target !== null).sort((a, b) => hp(a.action.t === "play" ? a.action.target : null) - hp(b.action.t === "play" ? b.action.target : null));
  return blows[0] ?? legal.find((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === 0) ?? legal[0]!;
}

/** Everybody she may hit on his last legs, and she on hers never. */
function frail(game: Game, state: GameState): GameState {
  const s = cloneState(state);
  s.run.hp = s.run.maxHp = 900;
  if (s.screen.screen === "encounter") for (const e of s.screen.enc.enemies) if (game.content.enemies[e.enemy]?.untouchable !== true) e.hp = Math.min(e.hp, 4);
  return s;
}

function unannounced(game: Game, id: string, hard: boolean, day: number, seen: Map<string, number>): string[] {
  const bad: string[] = [];
  let state = firstTurnState(game, id, { ...(hard ? { hard: true } : {}), day, cards: ["blackjack", "blackjack", "jab", "jab"] });
  const { store, clock } = testStore();
  for (let n = 0; n < 90; n++) {
    if (state.screen.screen !== "encounter") break;
    state = frail(game, state);
    const o = observe(game, state);
    if (o.screen.view !== "encounter") break;
    const l = next(state, o.legal);
    store.load(new Session(game, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    clock.advance(400);
    if (l.action.t === "play") store.select(l.action.card);
    const r = step(game, state, l.action);
    if (!r.ok) throw new Error(`${id}: refused ${l.key}`);
    const came = cameIn(flat(r.events));
    if (came.length > 0) {
      const said = announced(render(store));
      const all = came.map((c) => c.who).join(" ");
      for (const c of came) {
        seen.set(c.why, (seen.get(c.why) ?? 0) + 1);
        if (c.why === "called") continue;
        // One sign may stand for them all: who the clear brings, and whom the step it fills calls in after them.
        if (![c.who, sorted(all.split(" "))].some((who) => said.doors.includes(who) || said.planned === who)) bad.push(`${id}${hard ? " on Hard" : ""}, day ${day}, turn ${o.screen.turn}, ${l.key}: ${c.who} (${c.why}), and the page said [${said.doors.join(" | ")}] ${said.planned}`);
      }
    }
    state = r.state;
  }
  return bad;
}

describe("whoever steps in was announced", () => {
  it("in every case, on both difficulties", async () => {
    await assets();
    const seen = new Map<string, number>();
    const bad = Object.values(noir.content.cases).flatMap((c) => [false, true].flatMap((hard) => [2, 10].flatMap((day) => unannounced(noir, c.id, hard, day, seen))));
    expect(bad.slice(0, 12)).toEqual([]);
    expect(seen.get("turn") ?? 0).toBeGreaterThan(0);
    expect(seen.get("cleared") ?? 0).toBeGreaterThan(0);
  }, 240_000);
});
