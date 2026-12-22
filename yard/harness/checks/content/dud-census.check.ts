// No card offered pays less than the place it takes, and a card that does is read for why (ledger LN79, LN81, LN85,
// LN86, LN88; targets.ts `census.no-dud`, `census.first-hand-rule`). The owner, 2026-12-10: "It's still not doing that
// much and it's taking up space. Something that's taking up space is not great"; "maybe that card needs retuning or,
// more importantly, maybe you should figure out why it's bad". `pnpm discover:census` reads every card a player can be
// offered in whole runs on Hard, by the strongest player and by the shipped expert: the starter with the card against
// the starter with a card that is never played, paired by seed.
//
// - A card fails when its pay, by the strongest player, is not above the line, unless it feeds the run (LN81) or pays in
//   the deck of a route it belongs to, or in the deck the census's own table drafter grows through the run (LN79: a dud
//   lowers every deck it is meant for; a card that finds or draws cards has little to find in the bare starter). Its
//   fault says the pay, the runs won beside it, and the parts the census read as the theory of why: the first hand, its
//   damage by turn against how long fights last, the act its runs are lost in. The fix retunes it from that cause and
//   keeps the round (LN85): a card is never dropped, nor a round redone, for being weak.
// - A rule that deals cards first fails when dealing a card first lowers the deck beyond the noise: the rule's fault.
// - A card whose pay has one sign for one player and the other for the other is listed: the stage explains it before
//   any number moves (the second game's Struck Lode was the expert's best card and a dead card's equal for the strong).
// - The price of a place is printed: what the strongest player loses when a card never played joins the starter.

import { LIMITS } from "../../targets.ts";
import type { Check, Fault, Verdict } from "../types.ts";
import { labCommand, labStamp, nobodyWins, readOrMake, readOrMakeTrust, trustFaults, trustSaid, trustedState, winsUnsettled } from "./lab-result.ts";

const ROW = "LN79";

const check: Check = {
  id: "content.dud-census",
  rows: [ROW, "LN81", "LN85", "LN86", "LN88"],
  gameRows: true,
  level: "lab",
  cls: "band",
  side: { is: "advice", why: "a weak card; tuning takes it" },
  measures: ["player-cause", "census"],
  stages: ["T5", "A3", "A6", "F3"],
  on: { player: "reference", difficulty: "hard", acts: [1, 3] },
  target: "census.no-dud",
  plants: ["content.dud-card", "content.dealt-first-dud"],
  least: () => 1,
  needs: "The dud census's result for the content, engine and players the gate reads (`pnpm discover:census --game <game>`, every card a player can be offered, in whole runs on Hard); the gate makes it when it is missing or stale.",
  async run(game, ctx): Promise<Verdict> {
    const { causeOf, judgeCensus, whyOf, est } = await import("../../../packages/discover/src/census-read.ts");
    const { budgetLine } = await import("../../../packages/discover/src/breadth.ts");
    const { rewardPool } = await import("../../../packages/discover/src/index.ts");
    type M = import("../../../packages/discover/src/census-read.ts").CensusMeasured;
    const offered = rewardPool(game);
    const r = await readOrMake<M>(game, ctx, "census", ROW, (m) => offered.filter((c) => !m.cards.some((x) => x.card === c)));
    const faults: Fault[] = [...r.faults];
    const m = r.result;
    const line = { pay: LIMITS["census.pay-line"].value, flips: true };
    const j = m === null ? null : judgeCensus(m, line);
    const cmd = labCommand(ctx, "census");
    const first = j?.players[0];
    if (j !== null && first !== undefined) {
      // A reading kept from an earlier content says so (changed-only measures, LN378): never shown as fresh.
      const standing = (player: string, card: string): string => {
        const a = m!.arms.find((x) => x.arm.id === `${player}:card:${card}`);
        return a?.read === undefined || a.read.on === m!.contentHash ? "" : ` (read on content ${a.read.on}${a.read.at === "" ? "" : ` of ${a.read.at.slice(0, 10)}`}, kept: what it rests on did not change past the measure's noise)`;
      };
      for (const c of j.duds) {
        const why = whyOf(c);
        faults.push({
          code: "content.dud-card",
          path: c.card,
          message: `${c.name}${standing(c.player, c.card)} takes a place and pays little or nothing for it: with it in the starter the ${c.player} player's runs come to ${est(c.pay)} fights a run against a card that is never played (runs won ${c.payWins.mean >= 0 ? "+" : ""}${c.payWins.mean.toFixed(1)} points), ${c.grown === null ? "not read in a grown deck" : `and ${est(c.grown)} in the deck the census's table drafter grows through the run`}, not above the line of ${line.pay} (census.pay-line, proposed: move it in targets.ts); a place costs ${est(first.price)}. Why, as measured: ${why}`,
          row: ROW,
          fix: `retune ${c.name} from its cause (LN85): ${causeOf(c)}. Keep the card and the round: never drop it or redo the round for it. Then run ${cmd} again`,
        });
      }
      // A card meant for a route that no route deck holds (harness unit HY-b, gap 4): where it is meant to pay was not
      // read, so it is no dud yet; the game states the decks its route cards are meant for.
      for (const c of j.cards.filter((x) => x.player === first.name && x.verdict === "unread"))
        faults.push({
          code: "content.census-route-unread",
          path: c.card,
          message: `${c.name} pays ${est(c.pay)} fights a run in the bare starter${c.grown === null ? "" : ` and ${est(c.grown)} in the deck the census's table drafter grows`}, and it grows with a count, so it is meant for a route; no route deck the census was given holds it, so where it is meant to pay was not read`,
          row: ROW,
          fix: `state the route decks the game's cards are meant for in games/${ctx.gameId}/players/census.ts (\`export const censusRoutes = [{ id, cards }]\`, each route's cards as its deck adds them to the starter), then run ${cmd} again`,
        });
      for (const rule of j.rules.filter((x) => x.lowers))
        faults.push({
          code: "content.first-hand-rule",
          path: rule.card,
          message: `a rule that deals cards first lowers the deck when it deals ${rule.name}${rule.deck === "starter" ? " (the starter's own)" : ""}: in the first hand in ${Math.round(100 * rule.first)}% of fights where an even deal gives ${Math.round(100 * rule.even)}%, and dealt first against dealt as any other card ${est(rule.effect)} fights a run, below the noise (census.first-hand-rule)`,
          row: "LN88",
          fix: `the rule names the cards it deals first and leaves ${rule.name} out, or ${rule.name} is made to pay from the first hand; then run ${cmd} again`,
        });
    }
    const examined = m?.cards.length ?? 0;
    const trust = await readOrMakeTrust(ctx, game);
    faults.push(...trustFaults(trust));
    // The census reads pay at the run's end: where its measuring player wins no run there, it compares losers.
    // On a budget it reads fewer runs than its full sample: the share won is read against the sample (harness unit ID).
    const losing = first === undefined ? null : nobodyWins(first.won, first.runs, "by the run's end with the starter", m!.seeds.runs);
    const unsettled = first === undefined ? null : winsUnsettled(first.won, first.runs, m!.seeds.runs);
    const lines =
      j === null
        ? []
        : [
            ...j.players.map((p) => `${p.name} (${p.what}): the starter wins ${p.won} of ${p.runs}; a place costs ${est(p.price)} fights a run (${p.priceWins.mean >= 0 ? "+" : ""}${p.priceWins.mean.toFixed(1)} points of runs won)`),
            `${j.cards.filter((c) => c.player === first?.name && c.verdict === "pays").length} cards pay, ${j.duds.length} fail, ${j.cards.filter((c) => c.player === first?.name && c.verdict === "feeds").length} feed the run, ${j.cards.filter((c) => c.player === first?.name && c.verdict === "partners").length} pay only beside their partners, ${j.cards.filter((c) => c.player === first?.name && c.verdict === "grown").length} only in a grown deck, ${j.cards.filter((c) => c.player === first?.name && c.verdict === "unread").length} not read in the route deck they are meant for, ${j.open.length} not settled`,
            j.open.length === 0 ? "every card offered is settled at the line" : `not settled at the line on the runs read, so listed for tuning and faulted nowhere (harness unit IB): ${j.open.map((c) => `${c.name} ${est(c.pay)} on ${c.runs} runs`).join(", ")}`,
            ...(m!.budget === undefined ? [] : [budgetLine(m!.budget)]),
            (m!.routes ?? []).length === 0 ? "no route decks: the game states none and no routes measure read this content" : `route decks: ${m!.routes!.map((r) => r.id).join(", ")}`,
            ...j.cards.filter((c) => c.player === first?.name && c.verdict === "partners").map((c) => `${c.name} pays only beside its partners (LN79): ${est(c.pay)} in the starter, ${c.routes.map((r) => `${est(r.pay)} in the deck of its route ${r.route}`).join(", ")}`),
            ...j.cards.filter((c) => c.player === first?.name && c.verdict === "grown").map((c) => `${c.name} pays only in a grown deck (LN79): ${est(c.pay)} in the bare starter, ${est(c.grown!)} in the deck the census's table drafter grows`),
            ...j.cards.filter((c) => c.player === first?.name && c.verdict === "feeds").map((c) => `${c.name} feeds the run (LN81): its pay ${est(c.pay)}, and at act ${c.feeds!.act}'s end ${est(c.feeds!.raises)} raises over the dead card, gold ${est(c.feeds!.gold)}`),
            j.flips.length === 0 ? "no card's pay changes sign between the players" : `the stage explains before any number moves: ${j.flips.map((f) => `${f.name} pays ${est(f.a)} for ${m!.players[0]!.name} and ${est(f.b)} for ${m!.players[1]!.name}`).join("; ")}`,
            ...j.alike.map((g) => `${g.join(", ")} play the same in every run, score for score: what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing); the stage finds which`),
            j.rules.length === 0 ? "no rule deals cards first" : `a rule deals cards first, each card dealt first against dealt as any other: ${j.rules.map((x) => `${x.name}${x.deck === "starter" ? " (the starter's)" : " (one added)"} ${est(x.effect)}`).join(", ")}`,
          ];
    return {
      check: check.id,
      state: trustedState(r.faults.length, faults.length, examined >= 1, trust, losing),
      ...(first === undefined ? {} : { value: Math.round(first.price.mean * 100) / 100 }),
      examined,
      stamp: labStamp(ctx, m),
      faults,
      entries: (j?.flips ?? []).map((f) => ({ path: f.card })),
      evidence: [m === null ? `no result at ${r.shown}` : `the dud census ${r.shown} (${m.spent.runs} runs, ${m.spent.threadHours} thread-hours)`, ...(m?.making?.lines ?? []), ...(losing === null ? [] : [losing]), ...(unsettled === null ? [] : [unsettled]), trustSaid(trust), `the line: pay above ${line.pay} fights a run (census.pay-line†)`, ...lines].join("; "),
    };
  },
};

export default check;
