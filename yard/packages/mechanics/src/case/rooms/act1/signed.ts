// Captain Royce (fights.md 3): what you sign goes home with you, and each paper signed holds back one blow of his. The paper
// and the pen are cards of the fight's own (content act1/fights/royce.ts). On turn 1, when he only talks, a relic lies on top
// of his drawer and the pen beside it: that paper buys the relic. His testimony read, he shows both sticks every turn from his
// next move on, and the pen with them (EnemyDef `deals`); this has him show them, and says what a paper costs a player who
// looks no further than the fight.

import type { ActionId, CardId, CardUid, EncSim, EnemyUid, RelicId } from "@yard/core";
import { cardText, enemyByUid, giveRelic, hesitate, lendToHand, progressSteps, relicInHealth, relicPool, relicView, rngKeys, rollRelics, showMove } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** What a paper costs the rest of the run, in health: a dead card in every deck of fights, or a visit to the shop to be rid of it. */
const PAPER = 10;

/** The rule's data: whose room it is, the pen and the paper, the step after which he swings twice, his moves with both blows and with one left of them, each calm and then angrier, and which moves of his order are the angrier ones. */
type Royce = { readonly who: string; readonly pen: CardId; readonly paper: CardId; readonly read: string; readonly twice: readonly [ActionId, ActionId]; readonly once: readonly [ActionId, ActionId]; readonly louder: readonly string[] };
const his = (es: EncSim): Royce => roomOf(es).rule as unknown as Royce;
const isHe = (es: EncSim, foe: EnemyUid): boolean => enemyByUid(es, foe)?.enemy === his(es).who;
const testimonyRead = (es: EncSim): boolean => progressSteps(es.enc.progress).some((s) => s.key === his(es).read && s.filled);

/** What lies on top of the drawer, on turn 1 only, and what you have signed for. */
type Drawer = { readonly top: RelicId | null; readonly signedFor?: RelicId };
const topOf = (s: Drawer | null): RelicId | null => s?.top ?? null;
/** The stream of the case's own rolls the relic is drawn from, apart from the rewards'. */
const DRAWER_ROLLS = 40;
const rolled = (es: EncSim): RelicId | null => rollRelics(es.game, es.run, rngKeys.bonus(es.enc.key, DRAWER_ROLLS), relicPool(es.game, es.run, ["uncommon", "rare"]), 1, 0)[0] ?? null;

/** Some relics are more than one: the Steel Toes, the Sap Gloves. */
const many = (name: string): boolean => /[^ouis']s$/.test(name);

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

const papers = (es: EncSim): number => Object.values(es.run.deck).filter((c) => c.lifetime === "run" && c.card === his(es).paper).length;

/** Whether there is a pen in your hand to sign with. */
const offered = (es: EncSim): boolean => es.enc.piles.hand.some((h) => isPen(es, h.uid));
const isPen = (es: EncSim, uid: CardUid): boolean => es.run.deck[uid]?.card === his(es).pen;

const HOLDS_BACK = "Captain Royce holds back one blow this turn";
const LAST_BOSS = "Each paper makes the last boss ask 1 more.";

export const signed: RoomRule<Drawer | null> = {
  id: "signed",
  carries: true,
  hooks: {
    turnStart: (es, s) => {
      if (es.enc.turn === 1) keep(es, { top: rolled(es) });
      else if (topOf(s) !== null) keep(es, { ...s, top: null });
    },
    // Judge Birdsall's run has no relics: nothing lies there, and there is nothing to sign for yet.
    afterDraw: (es, s) => {
      if (topOf(s) !== null) lendToHand(es, his(es).pen);
    },
  },
  foes: { move: (es, _s, foe, picked) => (isHe(es, foe) && testimonyRead(es) ? his(es).twice[his(es).louder.includes(picked) ? 1 : 0] : picked) },
  hears: {
    signed: {
      // One paper buys one thing: what lies on the drawer, or a blow.
      apply: (es, s) => {
        const top = topOf(s);
        if (top === null) return holdsBackOne(es);
        keep(es, { top: null, signedFor: top });
        giveRelic(es, top);
      },
      text: () => HOLDS_BACK,
    },
    // Nothing is done as it fills: his next move is the first of them (`foes`). It is here to be said.
    testimonyRead: { apply: () => {}, text: (each) => `from his next move on he shows Sign or Bleed every turn, ${String(each)} twice` },
  },
  cardText: (es, s, card) => {
    const top = topOf(s);
    if (top === null || card.id !== his(es).pen) return null;
    const { name } = relicView(es.game, top, es.run);
    return cardText({ game: es.game, combat: null }, card, false).replace(HOLDS_BACK, `The ${name} ${many(name) ? "are" : "is"} yours`);
  },
  value: (es, s) => (s?.signedFor === undefined ? 0 : relicInHealth(es.game, s.signedFor)) - PAPER * papers(es),
  observe: (es, s) => {
    const top = topOf(s);
    if (top !== null) {
      const { name, text } = relicView(es.game, top, es.run);
      const [lies, its] = many(name) ? ["lie", "they're"] : ["lies", "it's"];
      return { line: `On top of his drawer ${lies} the ${name}: Sign It now and ${its} yours, but the paper stays in your deck.`, more: `${name}: ${text} ${LAST_BOSS}`, short: `Sign It: the relic is yours`, sign: { relic: top }, marked: { cards: es.enc.piles.hand.filter((h) => isPen(es, h.uid)).map((h) => h.uid), says: `The ${name}`, line: text } };
    }
    // Until he offers it there is nothing to sign, and a player told to looks for the card.
    return offered(es) ? null : { short: papers(es) === 0 ? "He'll bring you a paper" : "He'll bring you another paper" };
  },
};
