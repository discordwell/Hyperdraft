// The Act 1 boss, Silas Fenn the Ragman, and his Debtors (story part 2
// sections 5 and 10). His three cases are in spine.ts.

import type { EnemyDef } from "@yard/core";
import { caseId, enemyId, stepKey } from "@yard/core";
import { CUFFLINK, RAGMAN_WARNED } from "./flags.ts";
import { HESITATES, action, always, apply, attack, cycle, self } from "../dsl.ts";

export const RAGMAN = enemyId("ragman");
export const DEBTOR = enemyId("debtor");

/** Every boss case has this step; filling it sends the Debtors out and ends his hiding at once (rules 138, 139). */
export const READ_THE_DEBTS = stepKey("read_the_debts");

/** The Night Court cold open (spine.ts), where the run meets June Lacey and Leon Hatch. */
export const NIGHT_COURT = caseId("night_court");

// A Debtor wore the face and name of June, Leon, Haller or Stanley, whomever the run had met (story section 10, rule
// 146). The words build (BUILD-WORDS W7, 2026-12-09; first-run.new.md 109): the vault's Debtors wear strangers' faces and
// the plate shows the kind's name, Debtor, so no Debtor carries a name of its own (the client draws each a stranger's
// figure, resolve.ts castFigure).

// Batch B3 (2026-12-04): Open the Ledger brings a Debtor only while fewer than 3 stand, so in Sorkin's Vault, where
// three wait for him at the vault, he comes down to them and adds none; Call in a Debt also gains him 1 Grit, so his
// first pattern grows as his second does (lint 17, encounter v2 6.5).
// tune-summons (2026-12-06; the owner, BRIEF 5.13: "It just feels like the numbers are getting out of hand"): one
// Debtor a call, and he keeps at most two (Open the Ledger up to 2, was 3); the vault's three are its own guards, not his
// calls. The two are his band's job, not safety: two Debtors' shoves and Foreclose counting them are what his first
// turns show (lint 8, 3, 16, 14). Measured on the expert's Hard every-elite route he never has two he called at once.
const openTheLedger = action("open_the_ledger", "Call a Debtor", [{ op: "summon", enemy: DEBTOR, count: 1, upTo: 2 }]);
// Extra loose (2026-12-06, BRIEF 5.11; the one tuning since 2026-12-08, BRIEF 5.19): his two Grit gains are 2 (Big Sal's
// comment, elites.ts), and he is 220 (below).
const callInADebt = action("call_in_a_debt", "Call Another Debtor", [{ op: "summon", enemy: DEBTOR, count: 1, upTo: 2 }, apply("grit", 2, self)]);

const hookedPole = action("hooked_pole", "Hooked Pole", [attack(13)], "hook");
const countItTwice = action("count_it_twice", "Two Hooks", [attack(9, 2), apply("grit", 2, self)], "hook");
const foreclose = action("foreclose", "Collect", [attack(5, { base: 0, per: 1, of: { count: "enemiesNamed", enemy: DEBTOR } })], "hook");

export const act1Boss: readonly EnemyDef[] = [
  {
    // "Open the Ledger (a Debtor arrives), then Call in a Debt (a Debtor, up
    // to 2), Hooked Pole (12), Foreclose (4, once for each Debtor). After Read
    // the debts, Call in a Debt becomes Count It Twice (12 Block, 1 Grit), and
    // with cufflink Open the Ledger becomes Hesitate."
    // Tuned for lint 8 (boss 10 to 16 a turn): Hooked Pole 10, and the cycle
    // runs Hooked Pole, Foreclose, Call in a Debt, so his cases show 3, 16, 14
    // over turns 1 to 3. In the designed order, turn 2's Call in a Debt adds
    // nothing (two Debtors already stand) and no Hooked Pole between 10 and 16
    // keeps turn 3 at 16 or under with the average at 10 or over.
    // The maintainer's ruling 1 (act1-rulings.md, 2026-12-04): after Read the
    // debts he fights instead of hiding. Count It Twice deals 7 twice, and keeps
    // a Grit so he grows (encounter v2 6.5, lint 17); Foreclose, which counts
    // Debtors and so does nothing once they leave, becomes a second Hooked Pole;
    // 140 HP. His first three turns are as before, so lint 8 reads the same.
    // tune-fights (2026-12-06): 150 HP, with each case's step beside his Defeat larger (spine.ts), so his fight is 8 to
    // 10 turns with the case moving in most of them. Warned (ruling 18's Roofs), he does not hide behind his Debtors:
    // he swings from his first turn (Hooked Pole for Open the Ledger) and fights as he does once the debts are read,
    // with both Debtors already on the roof (spine.ts; the maintainer's ruling 29: the warned Ragman must not be the
    // easiest of his three forms). With the cufflink he still hesitates first: that swap is listed first (rule 139).
    // tune-cards (2026-12-06, BRIEF 5.10: plan for bolder play): 180 (was 150, x1.2). With the reworked cards the expert's
    // boss fell in 7.8 turns for 16.5 HP on Hard; 190 measured 8.8 turns for 20.0 HP, but lint 1 (a deck of one symbol
    // closes every case) fails his Vault for a book deck from 185, so 180 is the most the lint allows (notes/tune-cards).
    // teeth (2026-12-06, BRIEF 5.10: "you need to both allow for bolder play and plan for bolder play"; the danger a
    // player could decline by leaving the debts unread, act1-tuned and the breakers): he hides behind his Debtors for one
    // round only. His first round is an opener (Open the Ledger, Hooked Pole, Foreclose, Call in a Debt), then he fights
    // whatever the player does (Hooked Pole, Hooked Pole, Count It Twice). Read the debts still sends the Debtors out
    // and, read inside his first round, ends his hiding there (the swaps below), so reading is a case choice, never a
    // switch on his teeth. The loft charges interest on top (spine.ts). Measured in notes/teeth.notes.md.
    // Extra loose (2026-12-06, BRIEF 5.11; the one tuning since 2026-12-08): 220, his Grit gains 2 (Call in a Debt's comment).
    // 240: any symbol goes on him once the rest of his case is full (dsl.ts `defeatOrLay`), and in the same hands that made him the cheaper.
    id: RAGMAN, name: "The Ragman", acts: [1], role: "boss", hp: 240,
    pattern: cycle([openTheLedger, hookedPole, foreclose, callInADebt], [hookedPole, hookedPole, countItTwice], [
      { when: { swap: "stepFilled", step: READ_THE_DEBTS }, from: callInADebt, to: countItTwice, says: "the Ragman swings his hook instead of calling more" },
      { when: { swap: "stepFilled", step: READ_THE_DEBTS }, from: foreclose, to: hookedPole },
      { when: { swap: "flag", flag: CUFFLINK }, from: openTheLedger, to: HESITATES },
      { when: { swap: "flag", flag: RAGMAN_WARNED }, from: openTheLedger, to: hookedPole },
      { when: { swap: "flag", flag: RAGMAN_WARNED }, from: callInADebt, to: countItTwice },
      { when: { swap: "flag", flag: RAGMAN_WARNED }, from: foreclose, to: hookedPole },
      // The debts read before he has called anybody: he calls nobody any more, a call he already shows included.
      { when: { swap: "stepFilled", step: READ_THE_DEBTS }, from: openTheLedger, to: HESITATES },
    ]),
    triggers: [],
  },
  {
    // "Shoves for 4. Leaves when Read the debts fills" (the step's on-fill
    // effect, spine.ts). Tuned: Shove 3, with the Ragman's numbers above.
    id: DEBTOR, name: "Debtor", acts: [1], role: "minion", hp: 8,
    pattern: always("shove", "Shove", [attack(4)], "fist"),
    triggers: [],
  },
];
