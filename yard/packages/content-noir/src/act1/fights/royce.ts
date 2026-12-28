// Captain Royce (fights.md 3): Act 1's other boss, the captain Augie testified against, in the night court he walked out
// of. On turn 1 a relic lies on top of his drawer, for a signature, and every other turn from turn 3 he offers a pen or a
// beating: signing costs nothing tonight, and the paper stays in the deck and is read out at the last boss (content
// JunkCardDef `lastBossAsks`). His testimony read, he wants yours the more: every turn
// from his next move on he swings twice and hands you one paper, and it holds back one of the two (mechanics
// case/rooms/act1/signed.ts). Whoever closes in time pays little for it, and a deck that is behind has to sign or fall.

import { cardId, caseId, enemyId, papersSaid } from "@yard/core";
import type { ActionDef, Effect } from "@yard/core";
import { LAST_WAVE_TURN, action, also, always, apply, attack, cycle, defeatOrLay, face, fleeAll, says, self, step, symbols, together, wave } from "../../dsl.ts";
import { DOT } from "../../act2/people.ts";
import type { BossFight } from "./fight.ts";
import { slot } from "./fight.ts";

const ROYCE = enemyId("captain_royce");
const PATROLMAN = enemyId("royces_patrolman");
const SIGN_IT = cardId("sign_it");
const STATEMENT = cardId("signed_statement");
const CASE = caseId("captain_royce");
/** What each paper of his still in the deck asks on top in the last case. */
const STATEMENT_ASKS = 1;

const BLEED = 20;
/** Each of the two blows once his testimony is read. */
const EACH = 14;
const TESTIMONY = 3;
/** The step that has him swing twice, by its key. */
const READ = "read_him_his_testimony";

const blackjack = [attack(8)] as const;
const bleed = [attack(BLEED)] as const;
/** From turn 6 he has stopped asking nicely: 2 Grit with every swing. */
const angrier = apply("grit", 2, self);
const signs: readonly [ActionDef, ActionDef] = [action("sign_or_bleed", "Sign or Bleed", bleed, "club"), action("sign_or_bleed_louder", "Sign or Bleed", [...bleed, angrier], "club")];

/** Both sticks, and what is left of them with a paper signed: calmer, and from turn 6 angrier. The room's rule has him show them. */
const swings = (id: string, times: number): readonly [ActionDef, ActionDef] => [action(id, "Sign or Bleed", [attack(EACH, times)], "club"), action(`${id}_louder`, "Sign or Bleed", [attack(EACH, times), angrier], "club")];
const twice = swings("sign_or_bleed_twice", 2);
const once = swings("sign_or_bleed_once", 1);

/** One blow of his is held back this turn, and the paper is in the deck for good. */
const signed: Effect = [{ op: "mech", id: "case", ev: "signed", n: 1 }, { op: "addJunk", card: STATEMENT, to: "discard" }];

export const royce: BossFight = {
  enemies: [
    {
      // 187 on Hard.
      id: ROYCE, name: "Captain Royce", acts: [1], role: "boss", hp: 170, triggers: [],
      deals: { card: SIGN_IT, beside: [...signs, ...twice].map((a) => a.id) },
      traits: [{ id: "hands_you_cards", name: "A Good Pen", says: "He puts Sign It in your hand on the turns he shows Sign or Bleed." }],
      pattern: also(cycle(
        [action("blackjack", "Blackjack", blackjack, "club"), signs[0], action("blackjack_again", "Blackjack", blackjack, "club"), signs[0]],
        [action("blackjack_louder", "Blackjack", [...blackjack, angrier], "club"), signs[1]],
      ), ...twice, ...once),
    },
    { id: PATROLMAN, name: "Patrolman", acts: [1], role: "minion", hp: 24, triggers: [], pattern: always("nightstick", "Nightstick", [attack(8)], "club") },
  ],
  cards: [
    {
      // One paper stays one swing: used up as it is played. Nobody practises it, for it is never yours between fights.
      id: SIGN_IT, name: "Sign It", rarity: "special", archetype: "neutral", type: "skill", symbols: ["book"], oneForm: true,
      base: face(0, signed, ["exhaust"], []),
      upgraded: face(0, signed, ["exhaust"], []),
    },
    { type: "junk", id: STATEMENT, name: "Signed Statement", rarity: "special", leaves: "shop", lastBossAsks: STATEMENT_ASKS },
  ],
  case: {
    id: CASE, name: "Captain Royce", act: 1, tier: "boss", street: false,
    mech: says(["Every other turn he hands you Sign It: he holds back one blow, but the paper stays in your deck.", `With it there, ${papersSaid(STATEMENT_ASKS)}.`], "Sign It: he holds back one blow", { pic: "paper" }, {
      rule: { id: "signed", who: ROYCE, paper: STATEMENT, pen: SIGN_IT, read: READ, twice: twice.map((a) => a.id), once: once.map((a) => a.id), louder: ["blackjack_louder", "sign_or_bleed_louder"] },
    }),
    place: { plate: "bg/case/captain_royce", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: ROYCE }, says: "I shot the Ragman, Augie, and I've got the girl. Sit down and sign." },
    people: [{ who: DOT, at: { x: 0.86, lift: 0.03 } }],
    enemies: [slot(ROYCE), slot(PATROLMAN)],
    waves: [wave([slot(PATROLMAN)], LAST_WAVE_TURN.boss)],
    scene: { name: "The Fourth Precinct", pattern: null },
    beats: [
      together(
        step("the_captains_drawer", "The captain's drawer", [symbols(3, "lens", "book")], { at: 0.4, pose: "lens", subject: { thing: "the drawer of the desk", at: 0.49 }, onFill: [fleeAll(PATROLMAN)] }),
        step("the_keys_to_the_cells", "The keys to the cells", [symbols(3, "key", "boot")], { at: 0.28, pose: "key", subject: { thing: "the rack of keys", at: 0.37 } }),
      ),
      // Out of the cells, she stands behind him.
      { ...together(
        step(READ, "Read him his testimony", [symbols(3, "book", "lips")], { at: 0.3, pose: "book", subject: { thing: "the paper on the desk", at: 0.48 }, onFill: [apply("exposed", TESTIMONY, { sel: "named", enemy: ROYCE }), { op: "mech", id: "case", ev: "testimonyRead", n: EACH }] }),
        step("defeat_captain_royce", "Defeat Captain Royce", [defeatOrLay(ROYCE)], { at: 0.36, pose: "boot" }),
      ), people: [{ who: DOT, at: 0.17 }] },
    ],
    optional: null, rival: null, onClose: [], followUps: [],
  },
  where: { district: "flats", spot: [0.26, 0.6] },
  close: {
    speaker: "bust/captain_royce", head: "bust/captain_royce",
    cracked: ["It was never the Ragman's money, Augie. Ida Pruitt owes Mr. Ashworth, up on Crown Hill."],
    knows: [],
  },
};
