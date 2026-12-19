// wiki.term-makers (the YARD kit's design 2.6; row LN4001, the owner 2026-12-19: "I should be able to ask it to explain
// how a particular mechanic works and get a clean answer"): what a term says makes it, against the engine's fights. Every
// card and trophy the engine is seen making a status (or a count a term names, or the term a game calls core's Block) is
// listed in that term's `makes`; a card or trophy listed there that no probe ever sees making it is a finding too
// (makers-probe.ts reads the engine: each card at every tier on the plain player's fights, each trophy held alone
// through them).
//
// And whom and how (the verifier of 2026-12-19: the first draft's Rise page sent a player to Spit on Your Hands to give a
// foe Rise, and its Cracks page said Run the Crack only adds to Cracks a foe holds): a status's maker gives it to the
// side and in the way the terms' reading says (roles.ts `MadeBy`, which a status's page lines are written from,
// `makerLines`). A side or a way the engine sees it give and the reading does not say, or one the reading says and the
// engine, seeing it give foes the status, never sees, is a fault (`wayApart`): a foe holding none given it by a maker the
// reading says only adds; one put on while no foe held any by a maker said only to pass or add; and a maker said to put it
// on from nothing, to pass a foe's on, or to add to a foe's, that the engine never sees do so (the verifier's round 2:
// Feather and Plug, which only doubles, said to put Cracks on, wrote "To give a foe Cracks, lay Feather and Plug").
//
// Held: each status's term, each term a module count names (the count's id is the term's, or its singular, or the
// term's forms say the count's whole name), and the term the game calls Block. The rest (a keyword no status or count
// stands for, a foe or a rule listed as a maker) the engine cannot be read for here: named in the evidence.

import type { Game } from "../../../packages/core/src/index.ts";
import type { GameTerm, GameTerms } from "../../../packages/wiki/src/registry.ts";
import type { MadeBy, RoleReading, Way } from "../../../packages/wiki/src/roles.ts";
import type { Check, Fault, Verdict } from "../types.ts";
import type { MakersSeen, ProbeOptions, Seen } from "./makers-probe.ts";
import { NOT_HELD, TERM_STAGES, TRUE_TO_ENGINE, noRegistry, some, termsFor, verdictOf } from "./terms-read.ts";

/** What the check is given beside the context: a probe's reading, where a plant or a test gives one. */
export type MakersCtx = Parameters<Check["run"]>[1] & { readonly terms?: GameTerms | null; readonly reading?: RoleReading; readonly title?: string; readonly makers?: MakersSeen };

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

/**
 * Where the ways the reading says a maker gives foes a status (`ways`) and the ways the engine was seen giving it (`got`)
 * part, said as the fault says it after the maker's name; null where they agree. Both directions: a way the engine sees
 * that the reading does not say, and a way the reading says (a line on the status's page, `makerLines`) that the engine,
 * seeing the maker give foes the status, never sees (the verifier of 2026-12-19, round 2: Feather and Plug, which only
 * doubles, said to put Cracks on). The evidence for each way: `puts` a foe holding none given it while no foe held any
 * ("fresh"); `passes` one given it while another held some ("passed"); `adds` one holding some given more ("more").
 */
export function wayApart(name: string, ways: readonly Way[], got: readonly Seen[]): string | null {
  const said = (w: Way) => ways.includes(w);
  const saw = (s: Seen) => got.includes(s);
  if ((saw("fresh") || saw("passed")) && !said("puts") && !said("passes")) return `gives ${name} to a foe holding none in the engine's fights, and the terms' reading says it only adds to the ${name} a foe holds`;
  if (saw("fresh") && !said("puts")) return `puts ${name} on a foe while no foe holds any in the engine's fights, and the terms' reading says it only ${ways.join(" or ")}`;
  if (said("puts") && !saw("fresh"))
    return saw("passed")
      ? `gives ${name} to a foe holding none only while another foe holds some in the engine's fights, and the terms' reading says it puts ${name} on from nothing`
      : `only adds to the ${name} a foe holds in the engine's fights, and the terms' reading says it puts ${name} on from nothing`;
  if (said("passes") && !saw("passed")) return `never gives ${name} to a foe holding none while another foe holds some in the engine's fights, and the terms' reading says it passes a foe's ${name} on to other foes`;
  if (said("adds") && !saw("more")) return `never adds to the ${name} a foe holds in the engine's fights, and the terms' reading says it adds to them`;
  return null;
}

/** Each status term's makers held to the sides and ways the engine was seen giving it with (`made`: the reading's, by term). */
export function wayFaults(held: readonly GameTerm[], made: (term: string) => readonly MadeBy[], seen: MakersSeen, file: string): Fault[] {
  const faults: Fault[] = [];
  const fault = (code: "wiki.maker-side" | "wiki.maker-way", t: GameTerm, message: string) =>
    faults.push({ code, path: `${file}#${t.id}`, message, row: TRUE_TO_ENGINE, fix: "say in the terms' reading whom the maker's op gives the status to (`on`) and how (`way`), as its handler does; the term's page lines are written from these" });
  for (const t of held) {
    for (const m of made(t.id)) {
      if (m.ref.kind !== "card" && m.ref.kind !== "trophy") continue;
      if (!t.makes.some((r) => r.kind === m.ref.kind && r.id === m.ref.id)) continue;
      const got: readonly Seen[] = seen.ways[`${m.ref.kind}:${m.ref.id}`]?.[t.id] ?? [];
      if (got.length === 0) continue;
      const what = `the ${m.ref.kind} ${m.ref.id}`;
      if (m.on.length > 0) {
        const sides: string[] = [...(got.includes("you") ? ["you"] : []), ...(got.some((g) => g !== "you") ? ["foes"] : [])];
        if (sides.some((x) => !(m.on as readonly string[]).includes(x)) || m.on.some((x) => !sides.includes(x)))
          fault("wiki.maker-side", t, `${what} gives ${sides.join(" and ")} ${t.name} in the engine's fights, and the terms' reading says it gives ${m.on.join(" and ")} ${t.name}`);
      }
      const apart = m.ways.length > 0 && got.some((g) => g !== "you") ? wayApart(t.name, m.ways, got) : null;
      if (apart !== null) fault("wiki.maker-way", t, `${what} ${apart}`);
    }
  }
  return faults;
}

const check: Check = {
  id: "wiki.term-makers",
  rows: [TRUE_TO_ENGINE],
  level: "engine",
  cls: "gate",
  holds: NOT_HELD,
  stages: [...TERM_STAGES],
  plants: ["wiki.maker-unlisted", "wiki.maker-side", "wiki.maker-way"],
  needs: "each status's term (and each term a count names, and the game's Block) in `yard/games/<game>/wiki/terms.ts` lists in `makes` every card and trophy that makes it, read from the game's data by `rolesOf` with the game's reading of its own ops, which says whom each gives a status to and how.",
  async run(game, ctx): Promise<Verdict> {
    const { terms, title, file, reading } = await termsFor(ctx);
    if (terms === null) return noRegistry(check, ctx, file);
    const { termsOf } = await import("../../../packages/wiki/src/game-terms.ts");
    const { termIdOf } = await import("../../../packages/wiki/src/registry.ts");
    const { rolesOf } = await import("../../../packages/wiki/src/roles.ts");
    const { statusTableOf } = await import("../../../packages/core/src/index.ts");
    const all = termsOf(game, terms).terms;
    const links = await countLinks(game, all, title);
    const statuses = new Set(statusTableOf(game).map((d) => termIdOf(d.id)));
    const linked = new Set(Object.values(links));
    const block = reading.block !== undefined && all.some((t) => t.id === reading.block) ? reading.block : undefined;
    const held = all.filter((t) => statuses.has(t.id) || linked.has(t.id) || t.id === block);
    let seen = (ctx as MakersCtx).makers;
    let kept = "";
    if (seen === undefined) {
      const { seedsOf } = await import("../../../packages/sim/src/index.ts");
      const { readMakers } = await import("./makers-probe.ts");
      // A reader of each linked count: the first card its term lists as reading it.
      const readers = Object.fromEntries(Object.entries(links).flatMap(([key, id]) => all.find((t) => t.id === id)?.reads.filter((r) => r.kind === "card").slice(0, 1).map((r) => [key, r.id] as const) ?? []));
      const o: ProbeOptions = { seeds: seedsOf("dev", PROBE.seeds), most: PROBE.most, fights: PROBE.fights, steps: PROBE.steps, links, readers, ...(block === undefined ? {} : { block }) };
      const r = await readMakers(game, ctx.gameId, ctx.root, o);
      seen = r.seen;
      kept = r.kept ? ` (the reading kept for ${r.key})` : "";
    }
    const listed = makerFaults(held, seen, file);
    const roles = rolesOf(game, reading);
    const faults = [...listed.faults, ...wayFaults(held.filter((t) => statuses.has(t.id)), (t) => roles.made(t), seen, file)];
    const { unheld } = listed;
    const notHeld = all.filter((t) => !held.includes(t) && t.makes.length > 0).map((t) => t.name);
    return verdictOf(
      check,
      ctx,
      faults,
      Object.keys(game.content.cards).length + Object.keys(game.content.relics).length,
      `${held.length} terms held to the engine${kept}: ${seen.states} fight states, every card at every tier, ${seen.fights} fights replayed with each trophy; ${faults.length === 0 ? "every maker seen listed, every listed card and trophy seen, each giving a status to whom and as its reading says" : `${faults.length} makers apart`}${seen.unplayed.length > 0 ? `; never played on a probe: ${some(seen.unplayed)}` : ""}${unheld > 0 ? `; ${unheld} foes and rules listed as makers, not read here` : ""}${notHeld.length > 0 ? `; terms no status, count or Block stands for, their makers not read here: ${some(notHeld)}` : ""}`,
    );
  },
};

export default check;
