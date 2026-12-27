// Pruitt Against the Ashworth Trust (docs/yard/four-dollars/fights.md, 53), one of the act's last cases: Ashworth in the
// open, in Courtroom One, with five lit windows behind the bench, and he lives on them. Every witness you swear puts one
// out. Whoever owes you one can be spent to bring a witness in, so what you did for people all run is what the fight
// weighs. The way to lose is to race him with the windows lit.

import type { EnemyDef, EnemyId, EnemySlot, FlagId, NonEmpty, StepKey } from "@yard/core";
import { caseId, enemyId, stepKey } from "@yard/core";
import { LETTER_FOUND, SAL_PAGE, SORKIN_TICKETS } from "../../act1/flags.ts";
import { COYLE_PAGES, HILL_SIGNED, PAYROLL_FIGURE, PLATES_READ, SURVEY_READ } from "../../act2/flags.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, always, apply, attack, cycle, defeat, exposes, fleeAll, later, says, self, step, stoppedBy, summon, symbols, together } from "../../dsl.ts";
import { LUND_MASKED, SAL_MASKED } from "../enemies.ts";
import { LUND_WENT, SAL_TAKEN, PAY_BOOK } from "../flags.ts";
import { five } from "./five.ts";

const CASE = caseId("pruitt_against_the_ashworth_trust");
const ASHWORTH = enemyId("ashworth_in_court");
const GUEST = enemyId("gallery_guest");

/** What one lit window mends him, every turn. */
const A_WINDOW = 10;
/** How many of the gallery stand up for him at once. */
const GALLERY = 2;

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });

/** The cross-examination, his objection, which one book overrules, and from his third swing on both with his temper up. */
const temper = apply("grit", 3, self);
const cross = action("cross_examines", "Cross-Examines", [attack(17, 2)], "knife");
const crossLouder = action("cross_examines_louder", "Cross-Examines", [attack(17, 2), temper], "knife");
const objects = stoppedBy({ symbol: "book" }, action("objects", "Objects", [attack(28)], "club"));
const objectsLouder = stoppedBy({ symbol: "book" }, action("objects_louder", "Objects", [attack(28), temper], "club"));

const people: readonly EnemyDef[] = [
  {
    id: ASHWORTH, name: "Corwin Ashworth", named: true, acts: [3], role: "boss", hp: 282, getsUp: { after: 2, healthBps: 5000 }, triggers: [],
    pattern: cycle([cross, objects], [crossLouder, objectsLouder]),
  },
  { id: GUEST, name: "Masked Guest", acts: [3], role: "minion", hp: 46, getsUp: { after: 2, healthBps: 5000 }, triggers: [], pattern: always("reaches_over_the_rail", "Reaches over the Rail", [attack(12)], "reach") },
];

const WITNESSES = five("nell", "doc", "rosa", "sorkin", "ida");
type Witness = (typeof WITNESSES)[number]["id"];

/** What each says when they are sworn, and the papers of theirs you may have kept, any one of which starts them. */
const saw: Readonly<Record<Witness, { readonly papers: NonEmpty<FlagId>; readonly says: string }>> = {
  nell: { papers: [SURVEY_READ, PAYROLL_FIGURE], says: "My Walt signed for two dollars, and they sent him down." },
  doc: { papers: [PLATES_READ], says: "I've had nine of his on my table. They'd all signed." },
  rosa: { papers: [LETTER_FOUND], says: "He pays the mayor's police. His bookkeeper drinks at my place." },
  sorkin: { papers: [SORKIN_TICKETS, PAY_BOOK], says: "He bought the silver. I wrote it down." },
  ida: { papers: [SAL_PAGE, COYLE_PAGES, HILL_SIGNED], says: "I put my X on his paper, and he took my girl for it." },
};

const swears = (id: Witness): StepKey => stepKey(`swear_${id}`);
const [first, ...rest] = WITNESSES.map((w, i) =>
  step(swears(w.id), `Swear ${w.name}`, [symbols(3, w.symbol)], {
    at: 0.24 + 0.03 * i, pose: w.symbol === "lens" || w.symbol === "key" ? "look" : w.symbol === "boot" ? "lips" : w.symbol, faces: "left", subject: { thing: "the witness stand", at: 0.13 },
    startFrom: [{ flags: saw[w.id].papers, amount: 1, cap: 1 }, { piece: w.piece, amount: 1 }],
    onFill: [summon(GUEST, 1, GALLERY)],
    line: { who: { by: "person", person: w.who }, says: saw[w.id].says },
  }),
);

export const courtroom: Fight = {
  kase: {
    id: CASE, name: "Pruitt Against the Ashworth Trust", act: 3, tier: "boss", street: false,
    mech: says(`Each lit window mends him ${A_WINDOW} a turn. Swear a witness, and one goes dark.`, `Each lit window mends him ${A_WINDOW}`, { pic: "heal", n: A_WINDOW }),
    place: { plate: "bg/case/pruitt_against_the_ashworth_trust", mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [slot(ASHWORTH), later(LUND_WENT, LUND_MASKED), later(SAL_TAKEN, SAL_MASKED)],
    waves: [],
    scene: { name: "The Windows", pattern: always("the_windows_mend_him", "The Lit Windows", [{ op: "mend", amount: { base: 0, per: A_WINDOW, of: { count: "litWindows" } }, target: { sel: "named", enemy: ASHWORTH } }]), at: { x: 0.5, lift: 0.52 } },
    windows: WITNESSES.map((w) => swears(w.id)) as unknown as NonEmpty<StepKey>,
    beats: [
      together(first!, ...rest),
      together(
        step("what_i_signed", "Swear yourself", [symbols(4, "lips", "book")], { at: 0.34, pose: "lips", onFill: [exposes(ASHWORTH, 3), fleeAll(GUEST)] }),
        step("defeat_ashworth_in_court", "Defeat Corwin Ashworth", [defeat(ASHWORTH)], { at: 0.36, pose: "boot" }),
      ),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
  },
  enemies: people,
  leads: [],
  spot: { district: "flats", spot: [0.26, 0.6] },
  story: { speaker: "bust/dot", knows: [], cracked: ["He's gone, mister. There's only his hat and gloves."], hands: {} },
};
