// Which card carries a deck with nothing arranged, given to the tuning stages as a reading (ledger LN70, the owner: "do we
// not have a harness check that would detect for something like drive home that's just much more powerful than the other
// abilities?"; narrowed by LN380, BRIEF 5.46: "No one card should be run-winning by itself but you definitely can['t]
// have cards that are more powerful"). Every card a player can hold, the starter's included, is read by `pnpm
// discover:strength` for what it is worth with nothing arranged, in the starter as dealt (random drafts are printed
// beside it and decide nothing). A card is listed when what it adds over the median card is many times what the next
// strongest card adds, beyond the noise, and a real share of the starting health a fight; and a starter card is listed
// when it takes far more of the starter's damage than its share of the effort: the owner's "it just kind of happens.
// You just put it at the end". Strength alone is no fault since 2026-12-14: the check is advisory, each such card an
// entry its stage's page lists with the number, the next strongest and the way to arrange it, and no round is opened or
// thrown out for it. A card that wins a run by itself is the fault, which `balance.no-cruise` holds (LN296, LN380).
// What still fails is a reading that cannot be made: no result, one of other content, or a module that hides which card
// did the damage.
//
// Each card is read again at every tier the run's growth gives by the second act (`pnpm discover:tiers`; the second
// game's ask T5-strength-tier): in the starter raised to the tier, the card itself at the tier. A card ordinary at the
// starter's tier that carries the raised starter fails there as the starter's scaler did at its own (the second game's
// Temper: three worked edges lift it six tiers in its own Work). A game whose cards rise no tier past the starter's
// reads none.
//
// When the result is missing or of other content or another engine, the check makes it before it reads, holding its
// slots of the worker lock, so a gate reads the tree it gates (a stage's job makes it earlier: T5's).

import { keptApart } from "./kept.ts";
import type { Check, Fault, Verdict } from "../types.ts";
import { LIMITS } from "../../targets.ts";
import { readStrength, readTiers, strengthCommand, strengthLine, strengthStamp, tiersCommand } from "./strength-result.ts";

const ROW = "LN70";

const f1 = (x: number): string => `${x >= 0 ? "+" : ""}${x.toFixed(1)}`;

const check: Check = {
  id: "bold.far-stronger",
  rows: [ROW],
  level: "lab",
  cls: "advisory",
  side: { is: "advice", why: "a reading of card strength" },
  measures: ["strength", "strength-tiers"],
  stages: ["T5", "A3", "A6", "F3"],
  on: { player: "lab", difficulty: "hard", acts: [1, 3] },
  target: "strength.far-stronger",
  plants: ["bold.far-stronger-card", "bold.far-stronger-starter", "bold.far-stronger-work", "bold.far-stronger-tier"],
  least: () => 2,
  needs: "The strength measure's result for the content and engine the gate reads (`pnpm discover:strength --game <game>`, which reads every card a player can hold, the starter's included), and its reading at the tiers a run reaches where cards rise past the starter's tier (`pnpm discover:tiers --game <game>`); the gate makes each when it is missing or stale. A card an owner's kept row holds as built goes in the plan's `kept` with the row's id, and it is listed apart.",
  async run(game, ctx): Promise<Verdict> {
    let r = await readStrength(game, ctx, ROW);
    // Inside `advance` no measure is made in line (harness unit HY, gap 1a): the gate's measures job made it, or the
    // check reads nothing and holds its stage (lab-result.ts notMadeInLine).
    const { inlineMeasureBarred } = await import("../../run/verdict.ts");
    const { notMadeInLine } = await import("../content/lab-result.ts");
    const notMade: Fault[] = [];
    if (ctx.plant === null && r.faults.some((f) => f.code === "bold.no-strength" || f.code === "bold.stale-strength" || f.code === "bold.strength-unread")) {
      if (inlineMeasureBarred()) notMade.push(notMadeInLine("the strength measure", `runs/${ctx.gameId}/lab/strength.json`));
      else {
        const { makeStrength } = await import("./strength-make.ts");
        await makeStrength(ctx);
        r = await readStrength(game, ctx, ROW);
      }
    }
    // The tiers a run reaches, where the game raises a card past the starter's tier.
    const { starterTier, topTier } = await import("../../../packages/core/src/index.ts");
    const tiered = topTier(game) > starterTier(game);
    let t = tiered ? await readTiers(game, ctx, ROW) : null;
    if (t !== null && ctx.plant === null && t.measured === null) {
      if (inlineMeasureBarred()) notMade.push(notMadeInLine("the strength measure at the tiers a run reaches", `runs/${ctx.gameId}/lab/strength-tiers.json`));
      else {
        const { makeTiers } = await import("./strength-make.ts");
        await makeTiers(ctx);
        t = await readTiers(game, ctx, ROW);
      }
    }
    // A plant of the starter's reading plants no tier reading: there, a missing one is not read, never a fault.
    const tierFaults = t === null || (ctx.plant !== null && t.faults.every((f) => f.code === "bold.no-strength")) ? [] : t.faults;
    const faults: Fault[] = [...r.faults, ...tierFaults, ...notMade];
    // A far stronger card is a reading for the tuning stages, never a fault (LN380): each is listed, with its fix.
    const readings: Fault[] = [];
    const j = r.judged;
    const m = r.measured;
    const hp = m?.hp ?? 0;
    const { judgeTiers } = await import("../../../packages/discover/src/tiers.ts");
    const tiers = t?.measured === null || t?.measured === undefined ? [] : judgeTiers(t.measured, strengthLine());
    const baseFails = new Set((j?.fails ?? []).map((x) => x.card));
    for (const tier of tiers)
      for (const id of tier.judged.carries) {
        // A card that carries the starter as dealt is failed there already.
        if (baseFails.has(id)) continue;
        const x = tier.judged.cards.find((c) => c.card === id)!;
        const nx = tier.judged.cards.find((c) => c.card === tier.judged.next);
        const at0 = j?.contexts.find((c) => c.context === "starter")?.cards.find((c) => c.card === id);
        readings.push({
          code: "bold.far-stronger",
          path: id,
          message: `${x.name}${x.inStarter ? " (a starter card)" : ""} carries the starter raised to tier ${tier.tier}, a tier the run's growth gives by the second act, with nothing arranged: it adds ${f1(x.excess)} health a fight over the median card there (${Math.round((100 * x.excess) / Math.max(1, t!.measured!.hp))}% of the starting health), ${Number.isFinite(tier.judged.times) ? `${tier.judged.times.toFixed(1)} times the next strongest, ${nx?.name ?? "none"} (${f1(nx?.excess ?? NaN)}), at least ${tier.judged.timesLo} times beyond the noise` : "where no other card adds anything over the median"}${at0 === undefined ? "" : `; at the starter's tier it adds ${f1(at0.excess)}`}; the line is ${LIMITS["strength.times"].value} times (strength.times, proposed: move it in targets.ts)`,
          row: ROW,
          fix: `make ${x.name}'s growth need arranging (what the tier lifts is something the player builds or chooses), or raise at least two rivals to its height at that tier; keep its height, never cap it or its tiers (L125). Then run ${tiersCommand(ctx)} again`,
        });
      }
    if (j !== null && m !== null)
      for (const x of j.fails) {
        const deck = x.context === "starter" ? "the starter as dealt" : "random drafts of the starter and pool cards";
        readings.push({
          code: "bold.far-stronger",
          path: x.card,
          message: `${x.name}${x.inStarter ? " (a starter card)" : ""} carries ${deck} with nothing arranged: it adds ${f1(x.excess)} health a fight over the median card (${Math.round((100 * x.excess) / hp)}% of the starting health), ${x.times === Infinity ? "where no other card adds anything over the median" : `${x.times.toFixed(1)} times the next strongest card, ${x.next} (${f1(x.nextExcess)}), at least ${x.timesLo} times beyond the noise`}; the line is ${LIMITS["strength.times"].value} times (strength.times, proposed: move it in targets.ts)`,
          row: ROW,
          fix: `make ${x.name} need arranging (what it counts or needs is something the player builds or chooses, not what every deck holds${x.inStarter ? ", and not what the starter deals" : ""}), or raise at least two rivals to its height; keep its height, never cap it (L125). Then run ${strengthCommand(ctx)} again`,
        });
      }
    if (j !== null && m !== null)
      for (const x of j.workFails) {
        const next = j.work.cards.find((y) => y.card !== x.card && y.dealt > 0);
        // A reward card read in the starter it joins (rewardWork): the deck that carries it is one a player took it into.
        const whose = x.reward === true ? `${x.name} (a reward card, one copy added to the starter) takes ${Math.round(100 * x.dealt)}% of the health the starter with it takes off foes` : `${x.name} takes ${Math.round(100 * x.dealt)}% of the health the starter takes off foes`;
        const carried = x.reward === true ? "it carries any starter that takes it" : "the starter carries it into every deck";
        readings.push({
          code: "bold.does-the-work",
          path: x.card,
          message: `${whose} for ${Math.round(100 * x.effort)}% of the effort of its cards that take any (${f1(100 * x.excess)} points, at least ${f1(100 * x.lo)} beyond the noise; the next of the starter's cards that take any, ${next === undefined ? "none" : `${next.name}, ${Math.round(100 * next.dealt)}% for ${Math.round(100 * next.effort)}%`}): ${carried}; the line is ${Math.round(100 * LIMITS["strength.work"].value)} points (strength.work, proposed: move it in targets.ts)`,
          row: ROW,
          fix: `make what ${x.name} feeds on something the player builds or chooses, not what the starter deals, or give the starter's other cards their share of the damage; keep its height, never cap it (L125). Then run ${strengthCommand(ctx)} again`,
        });
      }
    // Damage the log puts on no card of the starter hides the card that did it from the work. A hit in events that name
    // no card is the module's to mend: a fault. Health a module takes as lost health, or a status's ticks, the log names
    // apart from every card whatever card the module's event named, which no stage can mend: the work is then untrusted,
    // never passed.
    const hidden = j !== null && j.work.fights > 0 && j.work.uncredited > LIMITS["strength.unnamed"].value;
    if (hidden && j.work.unnamed > LIMITS["strength.unnamed"].value)
      faults.push({
        code: "bold.strength-hidden",
        path: r.shown,
        message: `${Math.round(100 * j.work.unnamed)}% of the health the starter takes off foes is dealt in events that name no card, over the ${Math.round(100 * LIMITS["strength.unnamed"].value)}% the reading allows (strength.unnamed): the measure cannot say which card did that work`,
        row: ROW,
        fix: "the game's module names the card behind each hit it deals (its event's `about.card`, as the second game's course does when a card fires), or, for damage several cards made together (a line's landing), each card by its share (its event's `about.shares`), then run the measure again",
      });
    // A card an owner's kept row holds as built is listed apart, with its row (ask delve A3-kept-verdict).
    const kept = keptApart(readings, ctx, ROW);
    // A plan that holds a card by a row that keeps nothing is the plan's fault, not a reading.
    faults.push(...kept.faults.filter((x) => x.code === "bold.kept-unheld"));
    const listed = kept.faults.filter((x) => x.code !== "bold.kept-unheld");
    const apart = kept.apart;
    const blindWork = hidden && faults.every((f) => f.code !== "bold.strength-hidden");
    const starter = j?.contexts.find((c) => c.context === "starter");
    const drafts = j?.contexts.find((c) => c.context === "drafts");
    const ctxLine = (c: typeof starter, name: string): string =>
      c === undefined || c.cards.length === 0
        ? `${name}: not read`
        : `${name}: ${c.cards.slice(0, 4).map((x) => `${x.name} ${f1(x.excess)} [${f1(x.lo)}, ${f1(x.hi)}]`).join(", ")}; the strongest ${Number.isFinite(c.times) ? `${c.times.toFixed(1)} times` : "far past"} the next (bound ${c.timesLo}); the median card ${f1(c.median)}; ${c.fights} fights a card`;
    const examined = m?.cards.length ?? 0;
    return {
      check: check.id,
      state: faults.length > 0 || examined < 2 ? "fail" : blindWork ? "untrusted" : "pass",
      ...(starter !== undefined && Number.isFinite(starter.times) ? { value: Math.round(starter.times * 100) / 100 } : {}),
      examined,
      stamp: strengthStamp(ctx, m),
      faults,
      ...(listed.length + apart.length > 0 ? { entries: [...listed.map((x) => ({ path: x.path })), ...apart.map((a) => ({ path: a.path }))] } : {}),
      evidence: [
        ...listed.map((x) => `for tuning, no fault (LN380): ${x.message}; ${x.fix}`),
        ...apart.map((a) => a.line),
        m === null ? `no result at ${r.shown}` : `the strength measure ${r.shown} (seed ${m.seed}, ${m.spent.threadHours} thread-hours)`,
        `the line: ${LIMITS["strength.times"].value} times the next strongest (strength.times†), bound ${LIMITS["strength.bound"].value} (strength.bound†), ${Math.round(LIMITS["strength.share"].value * 100)}% of the starting health a fight (strength.share†), ${LIMITS["strength.group"].value === 1 ? "one card at a time" : `at most ${LIMITS["strength.group"].value} cards together`} (strength.group†); a starter card's damage share over its effort share by ${Math.round(100 * LIMITS["strength.work"].value)} points (strength.work†)`,
        j === null || j.work.fights === 0 ? "the starter's work: not read" : j.work.cards.every((x) => x.dealt === 0) ? `the starter's work over ${j.work.fights} fights: no card of the starter is credited with any damage` : `the starter's work over ${j.work.fights} fights: ${j.work.cards.filter((x) => x.dealt > 0).slice(0, 3).map((x) => `${x.name} ${Math.round(100 * x.dealt)}% of the damage for ${Math.round(100 * x.effort)}% of the effort`).join(", ")}`,
        ctxLine(starter, "in the starter"),
        !tiered ? "no card rises past the starter's tier: no tier read" : t?.measured != null && t.measured.tiers.length === 0 ? "the runs' decks reach no tier above the starter's by the second act: no tier read" : tiers.length === 0 ? `at the tiers a run reaches: not read (${t?.shown ?? ""})` : tiers.map((x) => `at tier ${x.tier}: ${x.judged.cards.slice(0, 3).map((c) => `${c.name} ${f1(c.excess)}`).join(", ")}; the strongest ${Number.isFinite(x.judged.times) ? `${x.judged.times.toFixed(1)} times` : "far past"} the next`).join("; "),
        ctxLine(drafts, "in random drafts (printed; they decide nothing)"),
        ...(blindWork && j !== null ? [`the starter's work is untrusted: ${Math.round(100 * j.work.uncredited)}% of the health it takes off foes is put on no card of the starter (${Math.round(100 * j.work.unnamed)}% in events that name no card, the rest as lost health or a status's ticks, which the balance read's crediting names apart from every card), over the ${Math.round(100 * LIMITS["strength.unnamed"].value)}% the reading allows (strength.unnamed)`] : []),
        listed.length + apart.length === 0 ? "no card carries a deck" : `${listed.length + apart.length} cards carry a deck with nothing arranged, given to tuning; a card that wins a run by itself is balance.no-cruise's`,
        faults.length === 0 ? "" : `${faults.length} faults`,
      ]
        .filter((x) => x !== "")
        .join("; "),
    };
  },
};

export default check;
