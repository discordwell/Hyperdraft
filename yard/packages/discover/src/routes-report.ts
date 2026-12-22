// The scaling measure's page: the judgement at the line, scaler by scaler, then the routes and the strongest player's
// runs. Names are the content's own.

import type { CardDef } from "@yard/core";
import type { RoutesJudged, RoutesMeasured } from "./routes.ts";

const f2 = (n: number): string => (Number.isFinite(n) ? n.toFixed(2) : "-");
const pct = (n: number): string => `${Math.round(n * 100)}%`;

/** `names`: the content's cards and relics by id, whose names the page prints. */
export function renderRoutes(m: RoutesMeasured, j: RoutesJudged, cards: Readonly<Record<string, Pick<CardDef, "name">>> = {}): string {
  const name = (id: string): string => cards[id]?.name ?? id;
  const names = (ids: readonly string[]): string => (ids.length === 0 ? "none" : ids.map(name).join(", "));
  const out: string[] = [];
  out.push(`# Routes: ${m.game} on ${m.difficulty}`, "");
  out.push(
    `Growth is damage a turn over turns ${m.shape.late[0]} to ${m.shape.late[1]} against the base's ${m.baseWindow === "late" ? "over the same turns, since the game's creatures stay on the board" : `over turns ${m.shape.early[0]} to ${m.shape.early[1]}`}; the base is the starter less its scalers (${names(m.starter.filter((c) => !m.reads.some((r) => r.scaler.id === c)))})${m.sized === true ? ", with the starter's plain cards added up to each deck's own size, since its hand grows with its deck" : ""}.`,
    `Fights: ${m.fights.length} bosses and elites, ${m.shape.fights} fights an arm, each read to turn ${m.shape.late[1]} ${m.stressBy === "refill" ? `with each foe at its own health and the room filled again as it is cleared, the player's health times ${m.shape.stress}` : m.stressBy === "named" ? `with the health of the foes whose fall wins the fight and the player's times ${m.shape.stress}, every other foe at its own` : `with enemy health and the player's times ${m.shape.stress}`}; the pilot ${m.pilot}. The line: ${f2(j.line)}.`,
    `Filler: hands of ${m.shape.partners} cards drawn at random from the pool's cards that are not scalers, each read on ${m.shape.quick} fights; ${m.shape.hands} hands at first, more while the share that start a scaler is undecided, up to ${m.shape.handsMost}.`,
    `The base: ${f2(m.base.early)} a turn early, ${f2(m.base.late)} late (its own ratio ${f2(m.base.own)}).`,
    "",
  );
  if (m.census.unread.length > 0) out.push(`Unread: ${names(m.census.unread)}. Their effects are their module's data and no module statement reaches them.`, "");
  out.push(`## In short`, "");
  out.push(`- Separate arranged routes that clear the line: ${j.separate}.`);
  out.push(`- Self-starting: ${names(j.selfStarting)}.`);
  out.push(`- Started by the pool's own cards (a share of random hands not shown under the share line): ${names(j.poolFed)}.`);
  const near = j.scalers.filter((v) => v.near);
  if (near.length > 0) out.push(`- At the line (under it, but its interval reaches it alone or among filler): ${names(near.map((v) => v.id))}.`);
  if (j.largest !== null) out.push(`- The largest share of ${m.runs?.player ?? "the strongest player"}'s read decks one route holds: ${j.largest.route.split(" + ").map(name).join(" + ")}, ${pct(j.largest.share)}.`);
  if (j.unshared !== null) out.push(`- No share of wins is read: ${j.unshared}.`);
  if (j.sameness !== null) out.push(`- Two read decks' added cards alike (over half the same): ${pct(j.sameness.alike)} of ${j.sameness.pairs} pairs; mean likeness ${f2(j.sameness.mean)}.`);
  out.push("", "## Scalers", "");
  out.push("| Scaler | Reads | Verdict | Alone | Partners | Without it | Filler, pooled | Hands that start it | Filler's share of its lift | Partners named | Pays from turn | Gives up before | Won as they stand (route / filler) |");
  out.push("|---|---|---|---|---|---|---|---|---|---|---|---|---|");
  for (const v of j.scalers) {
    const x = m.reads.find((r) => r.scaler.id === v.id)!;
    out.push(
      `| ${name(v.id)} | ${v.reads.join(", ")} | ${v.verdict}${v.near ? " (at the line)" : ""} | ${f2(v.growth.alone)} [${f2(x.alone.lo)}, ${f2(x.alone.hi)}]${(x.copies ?? 1) > 1 ? `, ${x.copies} copies added` : ""} | ${f2(v.growth.partners)} | ${f2(v.growth.without)} | ${f2(v.growth.filler)} [${f2(x.filler.with.lo)}, ${f2(x.filler.with.hi)}] | ${v.hands.started} of ${v.hands.read}, ${pct(v.hands.share)} [${pct(v.hands.lo)}, ${pct(v.hands.hi)}] | ${pct(v.filler)} | ${names(v.partners)} | ${x.cost === null ? "-" : (x.cost.pays ?? "never")} | ${x.cost === null ? "-" : pct(x.cost.gives)} | ${x.cost === null ? "-" : `${pct(x.cost.won)} / ${pct(x.cost.wonFiller)}`} |`,
    );
  }
  out.push("", "Each verdict's reason:", "");
  for (const v of j.scalers) {
    const x = m.reads.find((r) => r.scaler.id === v.id)!;
    const beside = x.multiplies === null ? "" : ` Beside ${name(x.multiplies.id)}: ${f2(x.multiplies.growth)}.`;
    out.push(`- ${name(v.id)} (${x.scaler.how}): ${v.why}.${beside}`);
  }
  out.push("", "## Routes", "");
  out.push("| Route | Kind | Partners | Share of read decks |", "|---|---|---|---|");
  for (const r of j.routes) out.push(`| ${r.scalers.map(name).join(" + ")} | ${r.kind} | ${names(r.partners)} | ${r.share === null ? "-" : pct(r.share)} |`);
  if (m.runs !== null) {
    out.push("", "## Whole runs", "");
    out.push(`${m.runs.players.map((p) => `${p.name}: ${p.wins} of ${p.runs} won`).join("; ")}. Read: ${m.runs.decks.length} decks of ${m.runs.player} (${m.runs.decks.every((d) => d.won) ? "its wins" : "too few wins: its runs that reached the furthest act"}).`);
  }
  out.push("");
  return out.join("\n");
}
