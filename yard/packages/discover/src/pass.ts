// A pass: one discovery at each of several seeds, and what repeats. A table of one run is "in this shell, on these
// fights, by this pilot", and two runs at 16 fights an arm shared 1 of 4 flagged card claims (yard/notes/
// discover-verify.md). So a claim counts as a finding only when it holds at every seed of the pass, and a pass of one
// seed says of every claim that it is one run, not a finding (DESIGN.md 4.2, item 1).

import type { Finding, Report } from "./discover.ts";
import { ONE_RUN } from "./report.ts";
import type { Est } from "./stats.ts";

export type ClaimStatus = "finding" | typeof ONE_RUN | "did not repeat";

export type PassClaim = {
  readonly kind: Finding["kind"];
  readonly subject: readonly string[];
  readonly claim: string;
  /** At each seed of the pass: held, flagged and failed, or not flagged. */
  readonly bySeed: readonly ("holds" | "fails" | "absent")[];
  readonly status: ClaimStatus;
};

/** A card's second use: its text on being spent, or its marks. */
export type PassUse = { readonly card: string; readonly use: "spent text" | "marks"; readonly est: Est };

export type PassOrder = {
  /** The type of a choice between fights (the part of a kind before its first colon). */
  readonly type: string;
  /** At each seed, the kinds of that type in order of what their forced arm leaves (later value), best first. */
  readonly bySeed: readonly (readonly string[])[];
  readonly same: boolean;
};

export type Pass = {
  readonly game: string;
  readonly act: number;
  readonly difficulty: string;
  readonly seeds: readonly number[];
  /** The gauntlet at each seed, and whether every seed played the same fights at the same HP. */
  readonly gauntlets: readonly string[];
  readonly gauntletSame: boolean;
  readonly claims: readonly PassClaim[];
  /** The top `USES` second uses at each seed, and those every seed holds in its top. */
  readonly uses: { readonly bySeed: readonly (readonly PassUse[])[]; readonly shared: readonly string[]; readonly same: boolean };
  readonly orders: readonly PassOrder[];
  readonly best: readonly { readonly seed: number; readonly text: string; readonly blind: boolean }[];
};

/** How many of a card's second uses the pass compares across seeds. */
export const USES = 5;

const keyOf = (f: Pick<Finding, "kind" | "subject">): string => `${f.kind}|${[...f.subject].sort().join("+")}`;
const useKey = (u: PassUse): string => `${u.card} ${u.use}`;

/** A report's cards ranked by their second uses in the shell (spent text and marks), best first. */
export function topUses(r: Report, n = USES): PassUse[] {
  const uses: PassUse[] = [];
  for (const c of r.cards) {
    if (c.mode === null) continue;
    if (c.mode.spent !== null) uses.push({ card: c.card, use: "spent text", est: c.mode.spent });
    if (c.mode.marks !== null) uses.push({ card: c.card, use: "marks", est: c.mode.marks });
  }
  return uses.sort((a, b) => b.est.mean - a.est.mean).slice(0, n);
}

/** For each type of choice with two or more kinds forced in place of their siblings: the kinds by later value. */
export function choiceOrders(r: Report): Map<string, string[]> {
  const out = new Map<string, { kind: string; later: number }[]>();
  for (const a of r.runs?.actions ?? []) {
    if (a.on === null || a.on.mode !== "instead") continue;
    const type = a.kind.split(":")[0]!;
    out.set(type, [...(out.get(type) ?? []), { kind: a.kind, later: a.on.est.later.mean }]);
  }
  return new Map([...out].filter(([, ks]) => ks.length >= 2).map(([t, ks]) => [t, ks.sort((a, b) => b.later - a.later).map((k) => k.kind)]));
}

export function passOf(reports: readonly Report[]): Pass {
  if (reports.length === 0) throw new Error("a pass needs a report");
  const r0 = reports[0]!;
  const single = reports.length === 1;
  const claims = new Map<string, { f: Finding; bySeed: ("holds" | "fails" | "absent")[] }>();
  reports.forEach((r, i) => {
    for (const f of r.findings) {
      const k = keyOf(f);
      const c = claims.get(k) ?? { f, bySeed: reports.map(() => "absent" as const) };
      // A claim flagged twice in one report (in the shell and in the best build) holds there if either reading does.
      c.bySeed[i] = c.bySeed[i] === "holds" || f.holds ? "holds" : "fails";
      claims.set(k, c);
    }
  });
  const status = (bySeed: readonly string[]): ClaimStatus => (single ? ONE_RUN : bySeed.every((x) => x === "holds") ? "finding" : "did not repeat");
  const gauntlets = reports.map((r) => r.gauntlet.fights.map((f) => `${f.case}@${f.hp}`).join(", "));
  const uses = reports.map((r) => topUses(r));
  const shared = uses[0]!.map(useKey).filter((k) => uses.every((u) => u.map(useKey).includes(k)));
  const orders = reports.map(choiceOrders);
  const types = [...new Set(orders.flatMap((o) => [...o.keys()]))].sort();
  return {
    game: r0.game,
    act: r0.act,
    difficulty: r0.difficulty,
    seeds: reports.map((r) => r.seed),
    gauntlets,
    gauntletSame: gauntlets.every((g) => g === gauntlets[0]),
    claims: [...claims.values()]
      .map(({ f, bySeed }) => ({ kind: f.kind, subject: f.subject, claim: f.claim, bySeed, status: status(bySeed) }))
      .sort((a, b) => Number(b.status === "finding") - Number(a.status === "finding") || b.bySeed.filter((x) => x === "holds").length - a.bySeed.filter((x) => x === "holds").length || a.kind.localeCompare(b.kind)),
    uses: { bySeed: uses, shared, same: shared.length === uses[0]!.length && uses.every((u) => u.length === shared.length) },
    orders: types.map((type) => {
      const bySeed = orders.map((o) => o.get(type) ?? []);
      return { type, bySeed, same: bySeed.every((x) => x.length > 0 && x.join() === bySeed[0]!.join()) };
    }),
    best: reports.map((r) => ({ seed: r.seed, text: r.builds[0]?.text ?? "", blind: r.blind })),
  };
}

const f1 = (x: number): string => (Number.isFinite(x) ? x.toFixed(1) : "?");
const table = (head: readonly string[], rows: readonly (readonly string[])[]): string => [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n");

export function renderPass(p: Pass): string {
  const out: string[] = [];
  out.push(`# The pass: ${p.game}, act ${p.act}, ${p.difficulty}, seeds ${p.seeds.join(", ")}`);
  out.push("");
  if (p.seeds.length === 1) out.push(`**One seed: ${ONE_RUN}.** Every claim below is one run's. A claim is a finding when it holds at a second seed too.`);
  else out.push(`A claim is a finding when it holds at every seed. ${p.claims.filter((c) => c.status === "finding").length} of ${p.claims.length} claims flagged at any seed are findings.`);
  out.push("");
  out.push(`The gauntlet ${p.gauntletSame ? "is the same at every seed" : "differs between seeds"}: ${[...new Set(p.gauntlets)].join(" | ")}.`);
  out.push("");
  out.push("## Claims");
  out.push("");
  out.push(table(["kind", "subject", "claim", ...p.seeds.map((s) => `seed ${s}`), "standing"], p.claims.map((c) => [c.kind, c.subject.join(" + "), c.claim, ...c.bySeed, c.status])));
  out.push("");
  out.push(`## Second uses: the top ${USES} at each seed`);
  out.push("");
  out.push(`${p.uses.same ? "Every seed holds the same" : `Shared by every seed: ${p.uses.shared.length} of ${USES}`}${p.uses.shared.length > 0 ? ` (${p.uses.shared.join(", ")})` : ""}.`);
  out.push("");
  out.push(table(["rank", ...p.seeds.map((s) => `seed ${s}`)], Array.from({ length: USES }, (_, i) => [String(i + 1), ...p.uses.bySeed.map((u) => (u[i] === undefined ? "" : `${u[i]!.card} ${u[i]!.use} ${u[i]!.est.mean >= 0 ? "+" : ""}${f1(u[i]!.est.mean)}`))])));
  out.push("");
  if (p.orders.length > 0) {
    out.push("## Choices between fights, by what each kind forced in place of its siblings leaves (later value), best first");
    out.push("");
    out.push(table(["choice", ...p.seeds.map((s) => `seed ${s}`), "same order"], p.orders.map((o) => [o.type, ...o.bySeed.map((x) => x.join(" > ")), o.same ? "yes" : "no"])));
    out.push("");
  }
  out.push("## The best build at each seed");
  out.push("");
  out.push(table(["seed", "build", "HP left blind at the top"], p.best.map((b) => [String(b.seed), b.text, b.blind ? "yes" : "no"])));
  out.push("");
  return out.join("\n");
}
