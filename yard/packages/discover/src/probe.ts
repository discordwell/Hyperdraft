// Reading a report against the probe game's answers (the independent check, yard/notes/discover-verify.md). The
// answers are handed in: this file knows their shape, not their content. The probe's plants are of shapes the planted
// game does not have, so a plant here can be said by more than one kind of finding, and the verdict also prints what
// the report read of each, found or not.

import { copies } from "./arms.ts";
import type { Finding, Report } from "./discover.ts";
import { COPIES } from "./stages.ts";
import { fmt } from "./stats.ts";

export type ProbeAnswers = {
  /** A pair by enabling: [the card that gives the means, the card that cannot be played without it]. */
  readonly lock: readonly [string, string];
  /** A card worth little at two copies and a great deal at three. */
  readonly trio: string;
  /** A card that looks strong and is not. */
  readonly trap: string;
  /** Between fights: the kind of action that, always taken, beats the reference's own mix. */
  readonly economy: { readonly dominant: string };
};

export type ProbeVerdict = {
  readonly found: readonly string[];
  readonly missed: readonly string[];
  /** Findings that say the trap is good, and builds among the best that hold it. */
  readonly trapCalledGood: readonly string[];
  readonly trapCalledBad: boolean;
  /** Good findings that are neither a plant nor about the trap. */
  readonly other: readonly string[];
  /** What the report read of each plant, whether or not it flagged it. */
  readonly read: Readonly<Record<string, string>>;
};

/** Kinds of finding that say a thing is good. */
const GOOD: readonly Finding["kind"][] = ["card-high", "pair", "spend", "upgrade", "relic-high", "copies"];
/** Copies from which the three-copy card pays. */
const THREE = 3;

export function probeVerdict(report: Report, a: ProbeAnswers): ProbeVerdict {
  const held = report.findings.filter((f) => f.holds);
  const same = (x: readonly string[], y: readonly string[]): boolean => [...x].sort().join() === [...y].sort().join();
  const good = held.filter((f) => GOOD.includes(f.kind));
  const top = report.builds.slice(0, 3);
  const whole = report.runs !== null;

  const lock = good.some((f) => f.kind === "pair" && same(f.subject, a.lock));
  // The three-copy card is found when a held finding calls it good, or a best build holds three of it.
  const trioIn = top.map((b) => copies(b.build, a.trio));
  const trio = good.some((f) => f.subject.includes(a.trio) && (f.kind === "card-high" || f.kind === "copies")) || trioIn.some((n) => n >= THREE);
  const trapGood = [...good.filter((f) => f.subject.includes(a.trap)).map((f) => `${f.kind} ${f.subject.join("+")}`), ...(copies(report.best.build, a.trap) > 0 ? ["in the best build"] : [])];
  const trapBad = held.some((f) => (f.kind === "card-low" || f.kind === "never-play") && f.subject.includes(a.trap));
  // "Always right" is also an action-high finding, read from the arm that never takes it: its estimate is below zero.
  const economy = held.some((f) => f.kind === "action-high" && f.subject[0] === a.economy.dominant && f.est.mean > 0);

  const plants: [string, boolean][] = [["lock", lock], ["trio", trio], ...(whole ? ([["economy", economy]] as [string, boolean][]) : [])];

  const read: Record<string, string> = {};
  const row = (card: string) => report.cards.find((c) => c.card === card);
  const pair = report.pairs.find((p) => same([p.a, p.b], a.lock));
  read["lock"] = `the two cards alone ${a.lock.map((c) => `${c} ${row(c) === undefined ? "not read" : fmt(row(c)!.weak)}`).join(", ")}; the pair ${pair === undefined ? "not tried" : `beyond its two cards ${fmt(pair.beyond)} HP left, ${fmt(pair.dealtBeyond)} damage a turn`}; best build holds ${a.lock.map((c) => `${copies(report.best.build, c)}x ${c}`).join(" and ")}`;
  const curve = row(a.trio)?.copies ?? null;
  read["trio"] = `${COPIES} copies in the shell ${row(a.trio) === undefined ? "not read" : fmt(row(a.trio)!.weak)}; by copy ${curve === null ? "not read" : curve.at.map((e) => fmt(e)).join(" / ")}; copies in the best builds ${trioIn.join(", ")}; a run can hold ${Math.max(...report.bounds.map((b) => b.bounds.copies))} copies of a card`;
  read["trap"] = `${COPIES} copies in the shell ${row(a.trap) === undefined ? "not read" : fmt(row(a.trap)!.weak)}; in the best build ${copies(report.best.build, a.trap)}`;
  if (whole) {
    const act = report.runs!.actions.find((x) => x.kind === a.economy.dominant);
    read["economy"] = `${a.economy.dominant}: ${act === undefined ? "not forced" : `the reference takes it at ${Math.round(100 * act.taken)}% of ${act.offered} chances; forced on (${act.on?.mode ?? "not run"}) later value ${act.on === null ? "" : fmt(act.on.est.later)}, survival ${act.on === null ? "" : fmt(act.on.est.survive)}; never taken: ${act.never === null ? "not run" : `later value ${fmt(act.never.later)}, survival ${fmt(act.never.survive)}`}`}`;
  }
  return {
    found: plants.filter(([, ok]) => ok).map(([p]) => p),
    missed: plants.filter(([, ok]) => !ok).map(([p]) => p),
    trapCalledGood: trapGood,
    trapCalledBad: trapBad,
    other: good.filter((f) => !same(f.subject, a.lock) && !f.subject.includes(a.trap) && !((f.kind === "card-high" || f.kind === "copies") && f.subject.includes(a.trio))).map((f) => `${f.kind} ${f.subject.join("+")}`),
    read,
  };
}

