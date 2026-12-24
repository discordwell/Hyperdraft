// The `tip` operation: the hot tip (story v2 BUILD R7; story v3 10.3), an optional step's pay. Unit: operations and
// text (U2).
// Execute: the act's next elite lead that has not arrived, other than Hard's first (run/leads.ts tipLead), is noted on
// the run, and joins the board as the case closes, open the next day only (leads.ts addFollowUps); with none left, 15
// gold at once.
// Text, for example: gives a hot tip: an elite lead tomorrow, for one day (about a step, as a reward; story v3 10.3's
// words); in a fight with no elite left for it, gives 15 gold

import type { OpModule } from "../rules.ts";
import { gainGold } from "../run/rewards.ts";
import { TIP_GOLD, tipLead, tipPays } from "../run/leads.ts";
import { article, voiceOf } from "../text/grammar.ts";
import { hardFight, sumSaid, wordsOf } from "../text/words.ts";

export const tip: OpModule<"tip"> = {
  execute(_op, _ctx, es) {
    const lead = tipLead(es.game, es.run);
    if (lead === null) gainGold(es, TIP_GOLD);
    else es.run.tip = lead;
  },
  text(_op, tc) {
    const it = voiceOf(tc) === "it";
    const es = tc.combat?.es;
    if (es !== undefined && tipPays(es.game, es.run) === null) return `${it ? "gives" : "gain"} ${sumSaid(wordsOf(es.game), TIP_GOLD)}`;
    const hard = hardFight(wordsOf(tc.game));
    return `${it ? "gives" : "get"} a hot tip: ${hard === undefined ? "an elite lead" : article(hard)} tomorrow, for one day`;
  },
};
