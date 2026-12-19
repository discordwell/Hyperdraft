// wiki.term-makers (the YARD kit's design 2.6; row LN4001, the owner 2026-12-19: "I should be able to ask it to explain
// how a particular mechanic works and get a clean answer"): what a term says makes it, against the engine's fights. Every
// card and trophy the engine is seen making a status (or a count a term names) is listed in that term's `makes`; a card
// or trophy listed there that no probe ever sees making it is a finding too (makers-probe.ts reads the engine: each card
// at every tier on the plain player's fights, each trophy held alone through them).
//
// Held: each status's term, and each term a module count names (the count's id is the term's, or its singular, or the
// term's forms say the count's whole name). The rest (a keyword no status or count stands for, a foe or a rule listed as
// a maker) the engine cannot be read for here: named in the evidence.

import type { Game } from "../../../packages/core/src/index.ts";
import type { GameTerm, GameTerms } from "../../../packages/wiki/src/registry.ts";
import type { Check, Fault, Verdict } from "../types.ts";
import type { MakersSeen, ProbeOptions } from "./makers-probe.ts";
import { NOT_HELD, TERM_STAGES, TRUE_TO_ENGINE, noRegistry, some, termsFor, verdictOf } from "./terms-read.ts";

/** What the check is given beside the context: a probe's reading, where a plant or a test gives one. */
export type MakersCtx = Parameters<Check["run"]>[1] & { readonly terms?: GameTerms | null; readonly title?: string; readonly makers?: MakersSeen };

/** The probe's size: the dev seeds' first two runs, twelve fight states (each also with every status standing), six fights. */
export const PROBE = { seeds: 2, most: 12, fights: 6, steps: 60 } as const;

/** The counts a term names, by count key: the count's id is the term's id or its singular, or one term's forms say its whole name. */
export async function countLinks(game: Game, terms: readonly GameTerm[], title?: string): Promise<Record<string, string>> {
  const { modulesOf } = await import("../../../packages/core/src/index.ts");
  const { compileTerms, findTerms } = await import("../../../packages/wiki/src/registry.ts");
  const c = compileTerms({ game: "", terms }, title);
  const out: Record<string, string> = {};
  for (const m of modulesOf(game))
    for (const n of m.counts ?? []) {
      const byId = c.byId.get(n.id) ?? c.byId.get(n.id.replace(/s$/, ""));
      const hits = findTerms(c, n.name);
      const whole = hits.length === 1 && hits[0]!.start === 0 && hits[0]!.end === n.name.length ? hits[0]!.term : undefined;
      const t = byId ?? whole;
      if (t !== undefined) out[`${m.id}.${n.id}`] = t.id;
    }
  return out;
}

/** The held terms' makers against the probe's: seen and not listed, listed and never seen. */
export function makerFaults(held: readonly GameTerm[], seen: MakersSeen, file: string): { readonly faults: Fault[]; readonly unheld: number } {
  const faults: Fault[] = [];
  let unheld = 0;
  const unplayed = new Set(seen.unplayed);
  const unreplayed = new Set(seen.unreplayed);
  for (const t of held) {
    const listed = (kind: string, id: string) => t.makes.some((r) => r.kind === kind && r.id === id);
    for (const [id, terms] of Object.entries(seen.cards))
      if (terms[t.id] !== undefined && !listed("card", id))
        faults.push({ code: "wiki.maker-unlisted", path: `${file}#${t.id}`, message: `the card ${id} makes ${t.name} in the engine's fights (at tier ${terms[t.id]!.join(", ")}), and ${t.name}'s makes does not list it`, row: TRUE_TO_ENGINE, fix: "read the card's op in the terms' reading (`RoleReading.card`) so rolesOf lists it" });
    for (const [id, terms] of Object.entries(seen.trophies))
      if (terms.includes(t.id) && !listed("trophy", id))
        faults.push({ code: "wiki.maker-unlisted", path: `${file}#${t.id}`, message: `the trophy ${id} makes ${t.name} in the engine's fights, and ${t.name}'s makes does not list it`, row: TRUE_TO_ENGINE, fix: "read the trophy's passives in the terms' reading (`RoleReading.trophy`) so rolesOf lists it" });
    for (const r of t.makes) {
      if (r.kind === "card" && !unplayed.has(r.id) && seen.cards[r.id]?.[t.id] === undefined)
        faults.push({ code: "wiki.maker-unseen", path: `${file}#${t.id}`, message: `${t.name}'s makes lists the card ${r.id}, which no probe saw make it at any tier`, row: TRUE_TO_ENGINE, fix: "list only what makes it; a card that makes it only at a moment the probes never reach is named here so a person reads its words against the engine" });
      else if (r.kind === "trophy" && !unreplayed.has(r.id) && !(seen.trophies[r.id] ?? []).includes(t.id))
        faults.push({ code: "wiki.maker-unseen", path: `${file}#${t.id}`, message: `${t.name}'s makes lists the trophy ${r.id}, which no replayed fight saw make it`, row: TRUE_TO_ENGINE, fix: "list only what makes it; a trophy that makes it only at a moment the replayed fights never reach is named here so a person reads its words against the engine" });
      else if (r.kind === "foe" || r.kind === "rule" || r.kind === "status") unheld++;
    }
  }
  return { faults, unheld };
}

const check: Check = {
  id: "wiki.term-makers",
  rows: [TRUE_TO_ENGINE],
  level: "engine",
  cls: "gate",
  holds: NOT_HELD,
  stages: [...TERM_STAGES],
  plants: ["wiki.maker-unlisted"],
  needs: "each status's term (and each term a count names) in `yard/games/<game>/wiki/terms.ts` lists in `makes` every card and trophy that makes it, read from the game's data by `rolesOf` with the game's reading of its own ops.",
  async run(game, ctx): Promise<Verdict> {
    const { terms, title, file } = await termsFor(ctx);
    if (terms === null) return noRegistry(check, ctx, file);
    const { termsOf } = await import("../../../packages/wiki/src/game-terms.ts");
    const { termIdOf } = await import("../../../packages/wiki/src/registry.ts");
    const { statusTableOf } = await import("../../../packages/core/src/index.ts");
    const all = termsOf(game, terms).terms;
    const links = await countLinks(game, all, title);
    const statuses = new Set(statusTableOf(game).map((d) => termIdOf(d.id)));
    const linked = new Set(Object.values(links));
    const held = all.filter((t) => statuses.has(t.id) || linked.has(t.id));
    let seen = (ctx as MakersCtx).makers;
    let kept = "";
    if (seen === undefined) {
      const { seedsOf } = await import("../../../packages/sim/src/index.ts");
      const { readMakers } = await import("./makers-probe.ts");
      // A reader of each linked count: the first card its term lists as reading it.
      const readers = Object.fromEntries(Object.entries(links).flatMap(([key, id]) => all.find((t) => t.id === id)?.reads.filter((r) => r.kind === "card").slice(0, 1).map((r) => [key, r.id] as const) ?? []));
      const o: ProbeOptions = { seeds: seedsOf("dev", PROBE.seeds), most: PROBE.most, fights: PROBE.fights, steps: PROBE.steps, links, readers };
      const r = await readMakers(game, ctx.gameId, ctx.root, o);
      seen = r.seen;
      kept = r.kept ? ` (the reading kept for ${r.key})` : "";
    }
    const { faults, unheld } = makerFaults(held, seen, file);
    const notHeld = all.filter((t) => !held.includes(t) && t.makes.length > 0).map((t) => t.name);
    return verdictOf(
      check,
      ctx,
      faults,
      Object.keys(game.content.cards).length + Object.keys(game.content.relics).length,
      `${held.length} terms held to the engine${kept}: ${seen.states} fight states, every card at every tier, ${seen.fights} fights replayed with each trophy; ${faults.length === 0 ? "every maker seen listed, every listed card and trophy seen" : `${faults.length} makers apart`}${seen.unplayed.length > 0 ? `; never played on a probe: ${some(seen.unplayed)}` : ""}${unheld > 0 ? `; ${unheld} foes and rules listed as makers, not read here` : ""}${notHeld.length > 0 ? `; terms no status or count stands for, their makers not read here: ${some(notHeld)}` : ""}`,
    );
  },
};

export default check;
