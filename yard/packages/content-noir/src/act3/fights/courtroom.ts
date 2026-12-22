// Pruitt Against the Ashworth Trust (docs/yard/four-dollars/fights.md, 53), one of the act's last cases: Ashworth in the
// open, in Courtroom One, with five lit windows behind the bench, and he lives on them. Every witness you swear puts one
// out. Whoever owes you one can be spent to bring a witness in, so what you did for people all run is what the fight
// weighs. The way to lose is to race him with the windows lit.

import type { EnemyDef, EnemyId, EnemySlot, FlagId, NonEmpty, PersonId, PieceKind, StepKey, Sym } from "@yard/core";
import { caseId, enemyId, stepKey } from "@yard/core";
import { DOC, SORKIN_PERSON } from "../../act1/people.ts";
import { LETTER_FOUND, SAL_PAGE, SORKIN_TICKETS } from "../../act1/flags.ts";
import { COYLE_PAGES, HILL_SIGNED, PAYROLL_FIGURE, PLATES_READ, SURVEY_READ } from "../../act2/flags.ts";
import { IDA, NELL, ROSA } from "../../act2/people.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, always, apply, attack, cycle, defeat, says, self, step, stoppedBy, summon, symbols, together } from "../../dsl.ts";
import { PAY_BOOK } from "../flags.ts";

const CASE = caseId("pruitt_against_the_ashworth_trust");
const ASHWORTH = enemyId("ashworth_in_court");
const GUEST = enemyId("gallery_guest");

/** What one lit window mends him, every turn. */
const A_WINDOW = 10;
/** How many of the gallery stand up for him at once. */
const GALLERY = 2;

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });

/** The cross-examination, his objection, which one book overrules, and from his fourth turn on both with his temper up. */
const temper = apply("grit", 2, self);
const cross = action("cross_examines", "Cross-Examines", [attack(13, 2)], "knife");
const crossLouder = action("cross_examines_louder", "Cross-Examines", [attack(13, 2), temper], "knife");
const objects = stoppedBy({ symbol: "book" }, action("objects", "Objects", [attack(22)], "club"));
const objectsLouder = stoppedBy({ symbol: "book" }, action("objects_louder", "Objects", [attack(22), temper], "club"));

const people: readonly EnemyDef[] = [
  {
    // 280 on Hard.
    id: ASHWORTH, name: "Corwin Ashworth", named: true, acts: [3], role: "boss", hp: 254, getsUp: { after: 2, healthBps: 5000 }, triggers: [],
    pattern: cycle([cross, objects, cross], [objectsLouder, crossLouder]),
  },
  { id: GUEST, name: "Masked Guest", acts: [3], role: "minion", hp: 46, getsUp: { after: 2, healthBps: 5000 }, triggers: [], pattern: always("reaches_over_the_rail", "Reaches over the Rail", [attack(10)], "reach") },
];

/** Who can say what they saw, by the symbol that swears them: the paper of yours and the piece of the kit that starts them, and what they say. */
const witnesses: NonEmpty<{ readonly key: StepKey; readonly name: string; readonly who: PersonId; readonly symbol: Sym; readonly piece: PieceKind; readonly papers: NonEmpty<FlagId>; readonly says: string }> = [
  { key: stepKey("swear_nell"), name: "Swear Nell Pacek", who: NELL, symbol: "boot", piece: "bell", papers: [SURVEY_READ, PAYROLL_FIGURE], says: "Walt signed for two dollars. They kept him three years." },
  { key: stepKey("swear_doc"), name: "Swear Doc Hennessy", who: DOC, symbol: "lens", piece: "candle", papers: [PLATES_READ], says: "I've had nine of his on my table. They'd all signed." },
  { key: stepKey("swear_rosa"), name: "Swear Rosa Quill", who: ROSA, symbol: "lips", piece: "chant", papers: [LETTER_FOUND], says: "He told me it wasn't for print. So I kept it." },
  { key: stepKey("swear_sorkin"), name: "Swear Abe Sorkin", who: SORKIN_PERSON, symbol: "key", piece: "chalk", papers: [SORKIN_TICKETS, PAY_BOOK], says: "I write everything down. He should have asked." },
  { key: stepKey("swear_ida"), name: "Swear Ida Pruitt", who: IDA, symbol: "book", piece: "book", papers: [SAL_PAGE, COYLE_PAGES, HILL_SIGNED], says: "That's my name. That isn't my hand." },
];

const [first, ...rest] = witnesses.map((w, i) =>
  step(w.key, w.name, [symbols(3, w.symbol)], {
    at: 0.2 + 0.035 * i, pose: w.symbol === "lens" ? "look" : w.symbol, faces: "left", subject: { thing: "the witness stand", at: 0.06 },
    startFrom: [{ flags: w.papers, amount: 1, cap: 1 }, { piece: w.piece, amount: 1 }],
    onFill: [summon(GUEST, 1, GALLERY)],
    line: { who: { by: "person", person: w.who }, says: w.says },
  }),
);

export const courtroom: Fight = {
  kase: {
    id: CASE, name: "Pruitt Against the Ashworth Trust", act: 3, tier: "boss", street: false,
    mech: says(`Each lit window mends him ${A_WINDOW} a turn. Swear a witness, and one goes dark.`, `Each lit window mends him ${A_WINDOW}`),
    place: { plate: "bg/case/night_court", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: ASHWORTH }, says: "The witness drinks, Your Honor." },
    people: [],
    enemies: [slot(ASHWORTH)],
    waves: [],
    scene: { name: "The Windows", pattern: always("the_windows_mend_him", "The Lit Windows", [{ op: "mend", amount: { base: 0, per: A_WINDOW, of: { count: "litWindows" } }, target: { sel: "named", enemy: ASHWORTH } }]), at: { x: 0.76, lift: 0.52 } },
    windows: witnesses.map((w) => w.key) as unknown as NonEmpty<StepKey>,
    beats: [
      together(first!, ...rest),
      together(
        // 5 on Hard.
        step("what_i_signed", "Swear yourself", [symbols(4, "lips", "book")], { at: 0.34, pose: "lips" }),
        step("defeat_ashworth_in_court", "Defeat Corwin Ashworth", [defeat(ASHWORTH)], { at: 0.36, pose: "boot" }),
      ),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
  },
  enemies: people,
  leads: [],
  spot: { district: "flats", spot: [0.26, 0.6] },
  story: { speaker: "augie", knows: [], cracked: [], hands: {} },
};
