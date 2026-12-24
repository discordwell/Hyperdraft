// Captain Royce (fights.md 3): what you sign goes home with you, and each paper signed holds back one blow of his. The paper
// and the pen are cards of the fight's own (content act1/fights/royce.ts). His testimony read, he shows both sticks every turn
// from his next move on, and the pen with them (EnemyDef `deals`); this has him show them, and says what a paper costs a player
// who looks no further than the fight.

import type { ActionId, EncSim, EnemyUid } from "@yard/core";
import { enemyByUid, hesitate, progressSteps, showMove } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** What a paper costs the rest of the run, in health: a dead card in every deck of fights, or a visit to the shop to be rid of it. */
const PAPER = 10;

/** The rule's data: whose room it is, the step after which he swings twice, his moves with both blows and with one left of them, each calm and then angrier, and which moves of his order are the angrier ones. */
type Royce = { readonly who: string; readonly read: string; readonly twice: readonly [ActionId, ActionId]; readonly once: readonly [ActionId, ActionId]; readonly louder: readonly string[] };
const his = (es: EncSim): Royce => roomOf(es).rule as unknown as Royce;
const isHe = (es: EncSim, foe: EnemyUid): boolean => enemyByUid(es, foe)?.enemy === his(es).who;
const testimonyRead = (es: EncSim): boolean => progressSteps(es.enc.progress).some((s) => s.key === his(es).read && s.filled);

/** One blow less this turn: of two one is left, and of one none. */
function holdsBackOne(es: EncSim): void {
  const { who, twice, once } = his(es);
  for (const e of es.enc.enemies) {
    if (e.enemy !== who || e.intent === null) continue;
    const both = twice.indexOf(e.intent.action);
    if (both === -1) hesitate(es, e.uid);
    else showMove(es, e.uid, once[both]!);
  }
}

const papers = (es: EncSim): number => Object.values(es.run.deck).filter((c) => c.card === roomOf(es).rule?.["paper"]).length;

/** Whether there is a pen in your hand to sign with. */
const offered = (es: EncSim): boolean => es.enc.piles.hand.some((h) => es.run.deck[h.uid]?.card === roomOf(es).rule?.["pen"]);

export const signed: RoomRule = {
  id: "signed",
  carries: true,
  foes: { move: (es, _s, foe, picked) => (isHe(es, foe) && testimonyRead(es) ? his(es).twice[his(es).louder.includes(picked) ? 1 : 0] : picked) },
  hears: {
    signed: { apply: (es) => holdsBackOne(es), text: () => "Captain Royce holds back one blow this turn" },
    // Nothing is done as it fills: his next move is the first of them (`foes`). It is here to be said.
    testimonyRead: { apply: () => {}, text: (each) => `from his next move on he shows Sign or Bleed every turn, ${String(each)} twice` },
  },
  value: (es) => -PAPER * papers(es),
  // Until he offers it there is nothing to sign, and a player told to looks for the card.
  observe: (es) => (offered(es) ? null : { short: papers(es) === 0 ? "He'll bring you a paper" : "He'll bring you another paper", sign: { off: true } }),
};
