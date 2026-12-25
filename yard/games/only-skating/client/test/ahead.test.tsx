// The run page shows the act ahead (BRIEF 5.27, the owner's golden rule; LN20, LN22): the zine's page (grid.tsx) draws
// every stop and road of the act's map with the page contract's attributes, each stop its own kind with the kind's
// word and what it pays in its tooltip, the stops open now the ways on, a hard fight marked and its pay said, whoever
// stands at a stop on it as a picture, with no key to read them by; and it lays the whole act inside the page at every
// size, no stop on another (B5.27-run-page; packet 5). From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/ahead.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState, Observation } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, legalActions, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import { aheadOf } from "../../../../packages/shell/gfx/page-reads.ts";
import { renderState } from "../../../../packages/shell/node/sweep.tsx";
import { game } from "../../content/index.ts";
import { BOSSES, fight } from "../../content/keys.ts";
import { cutOut } from "../art.tsx";
import { DOORS } from "../doors.ts";
import client from "../index.tsx";
import { layerOf } from "../grid.tsx";
import type { Model } from "../shape.tsx";
import { HER, bossFoe, standsAt } from "../stop-figure.tsx";

type Legal = ReturnType<typeof legalActions>[number];

/** Plays new runs by the greedy player (a `prefer`red act first), from the seed `n` on, to the first state `want` holds, her health kept full. */
function playTo(n: number, want: (s: GameState, o: Observation) => boolean, prefer: (l: Legal) => boolean = () => false): GameState {
  for (let from = n; from < n + 12; from++) {
    const r = rand(from);
    let s = newRun(game, { seed: seed(from), difficulty: "regular" });
    for (let i = 0; i < 3000 && s.screen.screen !== "over"; i++) {
      if (want(s, observe(game, s))) return s;
      const legal = legalActions(game, s);
      const pick = legal.find(prefer) ?? greedyPolicy(r, legal, s, game);
      const out = step(game, s, pick.action, { events: false });
      if (!out.ok) break;
      s = { ...out.state, run: { ...out.state.run, hp: out.state.run.maxHp } };
    }
  }
  throw new Error("the run never came to the state asked for");
}

const unescape = (s: string): string => s.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
const tagsWith = (markup: string, attrs: Readonly<Record<string, string>>): string[] => [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => Object.entries(attrs).every(([k, v]) => t.includes(`${k}="${v}"`)));
const attr = (tag: string, name: string): string | null => {
  const m = new RegExp(`\\s${name}="([^"]*)"`).exec(tag);
  return m === null ? null : unescape(m[1]!);
};

/** The map's run layer as the page reads it, for a state. */
const mapOf = (s: GameState) => layerOf({ obs: client.engine.observe(s), shown: null, legal: [] } as unknown as Model).map!;

/** Walks past the gods' offer wherever it stands, so the map is the page. */
const walkOn = (l: Legal): boolean => l.action.t === "mech" && l.action.payload === "walk";

/** A page of the map with two ways on or more. */
const ways = playTo(11, (_, o) => o.screen.view === "board" && o.legal.filter((l) => l.action.t === "travel").length >= 2, walkOn);
/** A page of the map with a hard fight open now. */
const hard = playTo(5, (_, o) => o.screen.view === "board" && (o.run.map?.stops ?? []).some((s) => s.kind === "hard" && (o.run.map?.next ?? []).includes(s.id)), walkOn);

describe("the run page's view of the act ahead", () => {
  it("draws every stop and road ahead, each stop its kind with the kind's word in its tooltip, and the last its boss's name", () => {
    for (const s of [ways, hard]) {
      const map = mapOf(s);
      const ahead = aheadOf(map);
      for (const size of [
        [1440, 900],
        [1024, 768],
      ] as const) {
        const html = renderState(client, s, size);
        for (const id of ahead.stops) {
          const stop = map.stops.find((x) => x.id === id)!;
          const tags = tagsWith(html, { "data-stop": id });
          expect(tags, `stop ${id}`).toHaveLength(1);
          expect(attr(tags[0]!, "data-stop-kind")).toBe(stop.kind);
          expect(attr(tags[0]!, "data-tip") ?? "", `stop ${id}'s tooltip`).toContain(stop.kind === LAST_STOP ? stop.name! : map.kinds[stop.kind]!);
        }
        // React writes a road's ">" as "&gt;" in its attribute.
        for (const [a, b] of ahead.paths) expect(tagsWith(html, { "data-path": `${a}&gt;${b}` }), `road ${a}>${b}`).toHaveLength(1);
      }
    }
  });

  it("has a picture of whoever may stand at a stop: one with none is drawn by skin/render/wiki.ts", () => {
    const who = [{ art: HER }, { art: cutOut("many") }, ...["shop", "rest", "stash", "fight"].map((kind) => standsAt({}, kind)!), ...Object.values(game.content.cases).map((c) => standsAt(c, "fight")!)];
    for (const { art } of who) expect(client.art.picture(art), art).not.toBeNull();
  });

  // The owner, 2026-12-24: who waits stands on the map from the first step, and in every act how Lord Alabaster fights: he
  // says it where he is pointed at. His sign beside him, "x2 x3 x4", told a stranger nothing in Act 1 (2026-12-24): it is on his own stop.
  it("ends each act's road on whoever this run was dealt, with what he does, and has Lord Alabaster before his dome on the way there", () => {
    for (const [key, open] of Object.entries(DOORS)) {
      const act = BOSSES[key]!.act;
      if (act === 4) continue; // its one road's page is the Rest before her
      const html = renderState(client, open(1), [1728, 934]);
      const does = tagsWith(html, { "data-region": "at-the-end" }).length === 1 ? [...html.matchAll(/data-does="([^"]*)"/g)].map((m) => m[1]) : null;
      const last = html.slice(html.indexOf('data-region="at-the-end"'));
      expect(attr(tagsWith(last, {}).find((t) => t.includes("data-stands="))!, "data-stands"), key).toBe(cutOut(bossFoe(fight(key))!));
      expect(does?.includes(key), key).toBe(true);
      const dome = tagsWith(html, { "data-region": "at-the-dome" });
      expect(dome.map((t) => attr(t, "aria-label")), key).toEqual(act < 3 ? ["Lord Alabaster"] : []);
      expect(does?.length, key).toBe(1);
      if (act < 3) expect(attr(dome[0]!, "data-tip-line"), key).not.toBe("");
    }
  });
});
