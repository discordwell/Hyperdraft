// Who can owe you one, and what each does for you (docs/yard/four-dollars/fights.md section 8). A case gives one with
// `owes(KID_DONNELLY)`; the fight sets it on the rack beside the hand (core engine/favors.ts), to be thrown for what he
// does or spent on the case for three of his symbol.

import type { CardDef, CardId, CardSymbol, Effect, FavorDef, FavorId, Op } from "@yard/core";
import { cardId, favorId } from "@yard/core";
import { allEnemies, apply, block, chosen, damage, draw, face, fill, scry } from "./dsl.ts";

export const KID_DONNELLY = favorId("kid_donnelly");
export const MR_PLUMB = favorId("mr_plumb");
export const SPARROW_QUINN = favorId("sparrow_quinn");
export const MRS_ABERNATHY = favorId("mrs_abernathy");
export const JIMMY_ZELENKO = favorId("jimmy_zelenko");
export const CAPTAIN_TOOMEY = favorId("captain_toomey");
export const LOCAL_12 = favorId("local_12");
export const EMIL_OSTROW = favorId("emil_ostrow");
export const JUDGE_BIRDSALL = favorId("judge_birdsall");
export const MRS_SABO = favorId("mrs_sabo");
export const LT_STRAND = favorId("lt_strand");
export const OLD_TUESDAY = favorId("old_tuesday");
export const CASPAR_LUND = favorId("caspar_lund");
export const SAL_OWES = favorId("big_sal");

/** What a case pays when somebody owes you one for it. */
export const owes = (favor: FavorId): Op => ({ op: "reward", grant: { grant: "favor", favor } });

const takeAway = (atMost: number | null): Op => ({ op: "takeAway", target: chosen, atMost });
const drunk = { cond: "compare", of: { count: "drunk" }, atLeast: 1 } as const;

type Owed = { readonly id: FavorId; readonly name: string; readonly says: string; /** What a case gets of him, three times over, when he is spent on it. */ readonly swears: CardSymbol; /** Act by act, the last for every act after it. */ readonly does: readonly [Effect, ...Effect[]] };

const owed: readonly Owed[] = [
  { id: KID_DONNELLY, name: "Kid Donnelly", says: "This one's on me, Augie.", swears: "boot", does: [[damage(30)], [damage(45)], [damage(60)]] },
  { id: MR_PLUMB, name: "Mr. Plumb", says: "I'll see he gets home.", swears: "lens", does: [[takeAway(20)], [takeAway(30)], [takeAway(40)]] },
  { id: SPARROW_QUINN, name: "Sparrow Quinn", says: "I can see the whole street from here.", swears: "lens", does: [[scry(8), draw(2)]] },
  { id: MRS_ABERNATHY, name: "Mrs. Abernathy", says: "Gentlemen! The hatchet or the door.", swears: "book", does: [[{ op: "if", cond: drunk, then: [damage(24, { target: allEnemies })], else: [damage(12, { target: allEnemies })] }]] },
  { id: JIMMY_ZELENKO, name: "Jimmy Zelenko", says: "Give me a minute and don't breathe.", swears: "key", does: [[fill(3)]] },
  { id: CAPTAIN_TOOMEY, name: "Captain Toomey", says: "Get in the boat, Sloane.", swears: "key", does: [[{ op: "getOut" }]] },
  { id: LOCAL_12, name: "Local 12", says: "Link arms, boys.", swears: "boot", does: [[block(20), { op: "delay", effect: [block(20)] }]] },
  { id: EMIL_OSTROW, name: "Emil Ostrow", says: "Hold still, please. Look at the birdie.", swears: "lens", does: [[{ op: "changeIntent", target: allEnemies, to: "hesitate" }]] },
  { id: JUDGE_BIRDSALL, name: "Judge Birdsall", says: "The court will allow it.", swears: "book", does: [[{ op: "anySymbol" }]] },
  { id: MRS_SABO, name: "Mrs. Sabo", says: "Sit. Eat. Then you can go and be stupid.", swears: "lips", does: [[{ op: "heal", amount: 20 }]] },
  { id: LT_STRAND, name: "Lt. Strand", says: "You. Hands where I can see them.", swears: "wild", does: [[takeAway(null)]] },
  { id: OLD_TUESDAY, name: "Old Tuesday", says: "I know a way out the back of this.", swears: "key", does: [[scry(4), block(18)]] },
  { id: SAL_OWES, name: "Big Sal", says: "Get behind me, Sloane. You can owe me.", swears: "boot", does: [[block(50)]] },
  { id: CASPAR_LUND, name: "Caspar Lund", says: "No fuss, please.", swears: "lips", does: [[apply("exposed", 3, allEnemies), apply("shaken", 3, allEnemies)]] },
];

const cardOf = (o: Owed, act: number): CardId => cardId(act === 1 ? `owed_${o.id}` : `owed_${o.id}_${act}`);

export const favors: readonly FavorDef[] = owed.map((o) => ({ id: o.id, name: o.name, says: o.says, cards: o.does.map((_, i) => cardOf(o, i + 1)) as unknown as FavorDef["cards"] }));

export const favorCards: readonly CardDef[] = owed.flatMap((o) =>
  o.does.map((effect, i): CardDef => ({ id: cardOf(o, i + 1), name: o.name, type: "skill", rarity: "special", archetype: "neutral", symbols: [o.swears, o.swears, o.swears], favor: true, base: face(0, effect), upgraded: face(0, effect) })),
);
