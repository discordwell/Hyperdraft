// A game's words (BUILD.md X3; design-generic A4): the names the text code puts into its sentences for the hero, a
// fight, the days off and the actions between fights, the kind of card that stays in play. The sentences are the
// chassis's (English text, A.6); the nouns and phrases in them are the game's. A game states the words it names
// differently (`Game.words`); the rest are the chassis's plain ones below.
//
// The case track's and the risk resource's own words (steps, symbols, the spend, Drunk) are their mechanic's, and move
// with it behind the mechanic contract (X4).

import type { Answer, CaseTier, Gold, PassPay } from "../content.ts";
import { goldBounds, goldText } from "../run/economy.ts";
import { mulBps } from "../math.ts";
import type { CardId } from "../ids.ts";
import type { HealsView } from "../observe.ts";
import type { CardSymbol } from "../symbols.ts";
import type { Game } from "../rules.ts";

export type Words = {
  /** The player's figure, as a line's speaker is named. */
  readonly hero: string;
  /** A fight, as a noun in a sentence: "pass the fight", "a fight is played only once". */
  readonly fight: string;
  /** Winning one, after "When you" or "when you": "win a fight". */
  readonly winFight: string;
  /** The log's line as one starts, before its name: "A fight begins". */
  readonly fightBegins: string;
  /** The log's line as one is won, before "on turn N": "Fight won". */
  readonly fightWon: string;
  /** The log's line as one is won by fighting through, the second way's other end (rule 181). */
  readonly fightPassed: string;
  /** A fight that ended and pays nothing (`getOut`, or a rival who got there first). */
  readonly fightUnpaid?: string;
  /** Winning one by clearing the room, as a verb and after "the fight is": "win", "won" (X4c; the first game: "pass", "passed"). */
  readonly pass: string;
  readonly passed: string;
  /**
   * Whether the text game names the rule a fight's room line follows, "(rule 181)" (X4c): the first game's players read
   * its numbered rules; another game's lines name none.
   */
  readonly ruleNumbers: boolean;
  /** When a junk card that lasts the act leaves: "the act's boss is beaten". */
  readonly bossBeaten: string;
  /** A day off, one and several: "day off", "days off". */
  readonly dayOff: string;
  readonly daysOff: string;
  /** Each day off as a screen names it, and as its action is typed. */
  readonly dayOffName: Readonly<Record<DayOff, string>>;
  readonly dayOffAction: Readonly<Record<DayOff, string>>;
  /** Making a card better, as it is typed, and what a card made better is: absent, "upgrade" and "Upgraded". Pelagic's are "practise" and "Practised". */
  readonly upgrade?: { readonly act: string; readonly done: string };
  /** Leaving the upgrade day off early, and leaving the shop. */
  readonly finishUpgrades: string;
  readonly leaveShop: string;
  /** A day with no lead and no day off left. */
  readonly passDay: string;
  /** A card that stays in play once played, one and several. */
  readonly power: string;
  readonly powers: string;
  /**
   * How the board tags a lead to an elite, in brackets after its title: the first game's red pencil ring, the chassis's
   * word so that game's text is unchanged; delve says "elite" (T5 r1, ask T5-board-words). Optional, so a game that
   * states every other word need not state it.
   */
  readonly eliteLead?: string;
  /** What a sort of fight is called before the word for a fight: "hard", for "your next hard case" of a relic that is for that sort alone (content `RelicDef.against`), and for "a hard case" wherever else one is said. */
  readonly sorts?: Readonly<Partial<Record<CaseTier, string>>>;
  /**
   * A defining module's share of a hit when it comes after Block, as the narration names it ("taken by your walls"): the
   * hit then reads "N into Block, M <this>". Absent: the module's share comes before Block, "M taken before Block, N into
   * Block" (ask T3-contract 1). delve's walls meet a hit after Guard (fork walls, T5 r1), and the fixed words put them
   * first (T5 r2 looker-rules F5).
   */
  readonly takenAfterBlock?: string;
  /**
   * A defining module's share of a hit when it comes before Block, as the narration names it ("into the bars"): the hit
   * then reads "M <this>, N into Block". Absent: "M taken before Block". The beast's bars take a hit's first points from
   * a thing breaking out (A4 r3; beast LN704, LN719). A game states this or `takenAfterBlock`, not both.
   */
  readonly takenBeforeBlock?: string;
  /**
   * The player's Block as the screens name it (rule 72): absent, "Block", the first game's word; delve says "Guard", as
   * its cards do (T5 r3, LN32 (3): "Block" and "Guard" were two words for one number on one screen).
   */
  readonly block?: string;
  /**
   * What Incoming's second number is after ("Incoming: 12, 4 after Block"): absent, "after Block". A game whose module
   * takes a share of a hit before HP names that too: delve's walls (T5 r3 looker-screen S5).
   */
  readonly incomingAfter?: string;
  /**
   * Why a junk card in hand is not played, as its hand line says (rule 9): absent, "Junk cannot be played (rule 9)", the
   * first game's words; delve names its Rubble and what it does (T5 r3, LN32 (3)).
   */
  readonly junkRefused?: string;
  /**
   * Whether the log's act line names the act after its number ("ACT TWO: BLACK WATER."): absent or true, it does; false,
   * the number alone ("ACT TWO."), for a game whose act cards show the number only (Her Mark's words table cuts the acts'
   * names; the words build's lookers, 2026-12-09, found "ACT TWO: BLACK WATER." in the log).
   */
  readonly actNames?: boolean;
  /**
   * How a foe's acts lead their lines in the narration (HG; ask T5-chassis-text 2): "kind", the first game's, by its kind
   * ("Goon: you take 5.", and a line that names the foe keeps the lead, "Goon: Goon 2 has 2 Grit."); "name", the
   * chassis's, by the name the screen gives it ("Starving Wolf 3: you take 8."), and a line that names it is not led
   * again ("Salt-Eel 2 has 2 Rise.").
   */
  readonly actorLead?: "kind" | "name";
  /**
   * How the narration gives a number's new total after a change (HG; ask T5-chassis-text 2): "brackets"
   * ("gains 8 Block (8)."); "to", the chassis's and the first game's ("gains 8 Guard, to 8.", as a mend says it).
   */
  readonly totals?: "brackets" | "to";
  /**
   * What a foe that loses its next move does, as the screen and the narration say it (HG; ask T5-chassis-text 3): absent,
   * "intends Hesitate" and "will Hesitate", the first game's (rule 57's action); delve says "loses its next move", as its
   * course does.
   */
  readonly hesitates?: string;
  /**
   * A figure's health as the screens and the narration name it, mid-sentence ("Wren: health 70/70", "8 off your
   * health"): absent, "HP", the first game's word. A game whose cards and notes say "health" says it here too (HH; ask
   * T5-chassis-text: delve's text printed "HP 20/20" beside its own "a Starving Wolf (20 health) wakes").
   */
  readonly health?: string;
  /**
   * The hero's own health by the game's word, where it differs from a foe's (ask T4-hero-health; beast T5 r2, S6): the
   * run line, a rest's heal and a hit on the player. Absent: `health`.
   */
  readonly heroHealth?: string;
  /** What a foe's own move calls the others and itself, where the game's cards say another word than "enemy": "every foe gains 1 Strength". */
  readonly foe?: string;
  /**
   * Which foes the screens and the narration give their number (HH; ask T5-chassis-text: "The Great Tor 1" for a lone
   * foe): absent, "every", as typed actions name a foe, by its name and number; "twins", only a foe that stands beside
   * another of the same name, as a page's controls name it (protocol `spokenName`): "The Ragman", but "Goon 3" beside
   * "Goon 4". Her Mark says "twins": the words build's lookers (2026-12-09) read "The Ragman 5" in its log as a serial
   * number. A game whose actions name no foe says "twins". Typed actions keep the number either way, so the parser
   * reads them.
   */
  readonly foeNumbers?: "every" | "twins";
  /**
   * When a status's note is first printed (HG check; ask T5-chassis-text: "intends Howl: gains 2 Rise" stood a turn
   * before Rise's note said what Rise is): absent, false, the first game's, once it stands on someone; true, from the
   * turn an intent the player can read names it.
   */
  readonly notesOnIntent?: boolean;
  /**
   * When the story between fights first speaks, after "it starts", for the line that says there is none yet (HH; ask
   * T5-chassis-text): absent, the line says only that there is none yet. The first game states its own ("when the first
   * case closes"); a default of its words would put "case" before every other game's players (the HH check).
   */
  readonly storyStarts?: string;
  /**
   * What a foe a module cages does (ask T3-caged: taken alive, not killed), after its name, as the narration and the
   * text game say it: "is caged". Absent: "is caught".
   */
  readonly caged?: string;
  /**
   * What the player does to the foes left standing to win a fight by clearing its room, as a verb: "beat the 1 standing".
   * Absent: "beat". A game whose foes are not killed says its own ("cage"; HR check).
   */
  readonly beat?: string;
  /**
   * How a status that falls to 0 is said (ask beast T5-status-zero): absent, "has no", the first game's ("Goon 2 has no
   * Grit."); "ends", as a person says a state that is over ("Lake Eel 1's Ravenous ends.", "Your Exposed ends.").
   */
  readonly statusEnds?: "has no" | "ends";
  /**
   * How a hit is told (asks delve T5-take-partial, beast T5-hit-forms): absent, "taken", the first game's ("you take 16:
   * 13 into Block, 3 off your HP", and "you take 6." when nothing stopped it); "reached", one form that says what reached
   * health every time, as a person would ("The Great Tor 1 hits for 16: 13 into Guard, and you take 3.").
   */
  readonly hits?: "taken" | "reached";
  /**
   * Under `hits: "reached"`, a hit nothing stopped is said once, as the "taken" form says it ("Starving Wolf 1 takes 5.";
   * ask delve A1-foe-hit-words: "is hit for 5 and it takes 5" on every card laid into a foe). Absent: the whole hit and
   * what reached health, as before.
   */
  readonly hitOnce?: true;
  /**
   * What a fight is called in rules text, a noun: "2 cards Exhausted this fight", "At the start of each fight, draw 2
   * cards.". A game that gives it also has a trigger held to one turn said as a person says it, "At the start of turn 3",
   * and turn 1 as the start of the fight. Absent: "encounter", and "At the start of your turn, if it is turn 3".
   */
  readonly encounter?: string;
  /** What a card that gives energy gives, after its count: "Gain 4 of your limit". Absent: "energy" (santa, 2026-12-25). */
  readonly energy?: string;
  /** The run's money, as a noun after its count: "22 gold". Absent: "gold" (ask beast T4-money-words: prize money). */
  readonly money?: string;
  /** How a sum of it is written. Absent: its count and that noun, "22 gold". "dollars": as a price is, "$22". */
  readonly sums?: "dollars";
  /**
   * The game's word for a card used up for the fight, as its card's words end with it: absent, "Exhaust", the
   * chassis's; the third game's cards say "Used up" (ask beast T4-look-alike-fate). The look-alike reading reads it as a
   * word of what leaves.
   */
  readonly exhaust?: string;
  /** The discard pile's name, before its count and where it is shuffled: absent, "Discard". Pelagic's says "Spent pile". */
  readonly discardPile?: string;
  /**
   * The piles line's word for the cards a module says stand on its board (`Mechanic.standing`), before their count:
   * absent, "Standing" (the second game's course). The fourth game's cars say "In cars": its goal line counts the foes
   * "standing" just above (ask last-train T5-standing-word).
   */
  readonly standingPile?: string;
  /**
   * Where a turn can end more than one way (a lay riding the turn's end, a door held), the condition the fight's
   * forecast holds under, said after a move's "does nothing now" and after Incoming: "if you lay nothing" (ask last-train
   * T5-nothing-now-lay: a foe's "Hook the Back Car" read as doing nothing, and the lay at the turn's end gave it a car to
   * hook). The forecast is read for the turn's plain end. Absent: no condition, the first game's.
   */
  readonly plainEnd?: string;
  /**
   * The fix list's way back to a stop's choices while no card is fixed yet (StudyView.back; ask only-skating
   * T5-fix-back), as its action is named: absent, "go back and choose again". The first game's study is on no map and has
   * no way back, so it never reads this.
   */
  readonly studyBack?: string;
  /**
   * Why a foe's move does nothing because the coming blow takes it out first (rule 155): absent, "it will not live to
   * act", the first game's. A game whose foes are not killed says its own (ask beast T4-cage-words: "it is shut in
   * first").
   */
  readonly outFirst?: string;
  /** A relic, as a noun: what a fight's pay names it by where a page draws it ("a trophy"). Absent: "relic". */
  readonly relic?: string;
  /**
   * The line over the run's own first choice (content `firstChoice`; RewardView `opening`), so it does not read as a
   * fight's reward: "Before you go down, take one:". Absent: no line (the first game makes no such choice).
   */
  readonly opening?: string;
  /**
   * How a Rewrite reads in a step's tip, an intent and a rival's result (rules 44, 45, 142). Absent or "number": the
   * chassis's "rewrite step 2 to 4 of book", which the anchor's worked examples pin. "name": the step by its own name,
   * quoted as its tile shows it, and what it turns into or asks now, as a person says it ('"Out the side door" turns
   * into "Back away from the mirror" (4 of book)', '"The paymaster's book" now asks 6 of lens or book'). Her Mark says
   * "name" (4d item 3: its players read "Rewrite step 2 to 4 of book" in the Ball's tip as a note from the workshop).
   */
  readonly rewriteBy?: "number" | "name";
  /**
   * What a foe's defeat is, as a trigger that watches for it says it after "an enemy" (rule 58: a foe that flees is
   * defeated too): absent, "is defeated". Her Mark says "is defeated or flees": the look (2026-12-12) found Back Alley
   * Rules firing as a step's fill sent the Debtors running, and its words did not say a flee counts.
   */
  readonly defeated?: string;
  /**
   * How an intent says a part a run condition stops now (an `if` on a flag or a kit piece, read off the fight's state):
   * absent or "said", the chassis's, the whole effect and its condition ("gains 35 Guard, 4 Rise and mends 12, unless the
   * kit holds the bucket"); "stopped", what lands and then what is stopped and why ("gains 35 Guard and 4 Rise. The kit
   * holds the bucket, which stops “mends 12”."; ask delve T5-unless-held: the King's intent read as if the bucket stopped
   * all of it).
   */
  readonly heldParts?: "said" | "stopped";
  /**
   * How the text game says a fight's goal of clearing its room: absent or "both", the chassis's, the room's line and, once
   * the last are in, the fight-through line beside it; "one", one line at every tier, for a game whose fights are won by
   * clearing the room alone (its defining module has no second way: mechanic.ts `secondWay`; ask beast T5-clear-line:
   * "Clear the room and the fight is won." beside "The last of them are in: cage the 3 standing to win the fight.").
   */
  readonly goal?: "both" | "one";
  /**
   * What the hard setting's junk card says in place of its lasting line (content `hardJunk`), a sentence a person says:
   * why it is in the deck ("Hard's price: it takes a place in your hand, and nothing plays or removes it."). Absent: its
   * lasting line alone, the chassis's (ask beast T7-junk-words: "Can never be removed." said nothing of the setting).
   */
  readonly hardJunk?: string;
  /**
   * What takes a card thrown away as a turn ends out of the deck, where a deal has that (content `DealRules`
   * thrownIsGone): "the hatchet". A junk card only that can remove says so.
   */
  readonly thrownTakenBy?: string;
  /**
   * What a junk card says before how long it lasts, a sentence: "Can't be played." Absent: how long it lasts alone, the
   * first game's, whose players know the word Junk.
   */
  readonly unplayed?: string;
  /**
   * The noun the narration's "loses N" and "N off its" sentences say a thing loses, where the health word is a label
   * ("nerve left 0/14" and "loses 5 nerve"; ask beast T7-health-forms: "loses 5 nerve left to Surprise!"). Absent:
   * `health`, and for the hero `heroHealth`.
   */
  readonly healthLost?: string;
  /**
   * The verb the narration says a foe's health coming back by, said with `healthLost`'s noun: "gets back" for "Hall Moth
   * 1 gets back 4 nerve, to 4." where a foe's health is a thing's nerve and it comes back as Fright falls (ask beast T5
   * r5 triage F10: a burst's fall to half the nerve read "Hall Moth 1 mends 4, to 4.", healing in a game where nothing
   * is hurt). Absent: "mends 4, to 4.".
   */
  readonly foeRecovers?: string;
  /**
   * Why the shop never takes the last copy of a kept card (content `kept`), a sentence a person says, said on the shop's
   * page after the cards it names (beast promise 14, "her page says why"). Absent: the page names them alone.
   */
  readonly keptWhy?: string;
  /**
   * What a stop hidden on purpose may hold, in the game's words ("a fight, a find or a person"), said where the text
   * game's map counts the hidden stops ahead (ask beast T7-unknown-ahead). Absent: the count alone.
   */
  readonly unknownHolds?: string;
  /** When a hidden stop is known, after "3 stops are unknown": "until you come to the stop before" in a game that deals one from beside it (content `StopKindDef.dealt`). Absent: "until reached". */
  readonly unknownUntil?: string;
  /**
   * The lead board's word for what lies ahead in the act (core observe `AheadView`), which opens a line of the days to
   * come whose fight the rules fix, each by day and name (HU check, not held 4). Absent: no such line.
   */
  readonly ahead?: string;
  /** The mark on a lead to a harder fight (`LeadView.harder`) that carries no elite's mark of its own. Absent: none. */
  readonly harderMark?: string;
  /**
   * Who says a case's closing line (content `CaseDef.told`): "hero", the hero's, named as the hero's lines in a fight
   * are (ask beast T5-close-speaker). Absent: the line plain, the telling's own.
   */
  readonly toldBy?: "hero";
  /**
   * Whether the log says a cutscene picture's key before its lines ("[panel.a1.lighter] I signed ..."): "said", the
   * first game's words table (W1, W2); "unsaid", its lines alone, where a game's keys name no picture a player reads
   * (only-skating T5 r2, looker-screen S8: "[scene/a1-close]" on every picture of a seam). Absent: "said".
   */
  readonly pictureKeys?: "said" | "unsaid";
  /**
   * How a status's count is said, by the status's id (asks beast T5-status-count, T7-shaken-count): "none", a state on
   * or off, said and drawn by its name alone ("Hall Moth 1 is Shaken.", not "has 1 Shaken"); "adds", a hit's bonus, said
   * and drawn by what it adds ("Riled +4"). Absent: its count, as the chassis says it.
   */
  readonly statusCounts?: Readonly<Record<string, "none" | "adds">>;
  /**
   * What a page of the game's says where one points, and nothing else has in words: for its page and for whoever reads the
   * game as text, who has nothing to point at. Each is a whole sentence, with the place of a name or a number between braces;
   * absent, nothing is said of it. Why beating everybody who stands now closes nothing (`EncounterView.fightWaits`).
   */
  readonly fightWaits?: Readonly<Record<"untouchable" | "rises" | "comes", string>>;
  /** What stops the rival's track: {who} fills it. */
  readonly meterStops?: string;
  /** Why fewer come than a move calls: {n} of them at once. */
  readonly atMost?: string;
  /** What having {n} drinks in you keeps you from. */
  readonly refusesAt?: string;
  /** A foe's blow often comes to another number than its move says (halved, missed, meant for somebody else), and the game shows that one on it. */
  readonly landsOtherwise?: true;
  /** What the game's cards call their kinds, where a card shows its kind; under a card's own id, what that one shows (its colour). */
  readonly kinds?: Readonly<Partial<Record<"attack" | "skill" | "habit" | "junk" | CardId, string>>>;
};

/** A status with its count as the game says it (Words.statusCounts): "Shaken", "Riled +4", or "4 Riled". */
export function statusSaid(w: Pick<Words, "statusCounts">, id: string, name: string, n: number): string {
  const how = w.statusCounts?.[id];
  return how === "none" ? name : how === "adds" ? `${name} +${n}` : `${n} ${name}`;
}

/**
 * The noun a thing loses in the narration's sentences: a foe's Words.healthLost, else its health word; the hero's own
 * health word (ask beast T4-hero-lost: a held door's price read "You lose 6 nerve." where the hero loses health).
 */
export const lostWord = (w: Pick<Words, "health" | "heroHealth" | "healthLost">, hero: boolean): string => (hero ? (w.heroHealth ?? w.healthLost ?? w.health ?? "HP") : (w.healthLost ?? w.health ?? "HP"));

/** More than one of a noun ("relic" "relics", "trophy" "trophies"), as a list names them. */
export function pluralOf(noun: string): string {
  const w = noun.toLowerCase();
  const before = w.at(-2) ?? "";
  if (w.endsWith("thief")) return `${noun.slice(0, -1)}ves`;
  if (w.endsWith("y") && before !== "" && !"aeiou".includes(before)) return `${noun.slice(0, -1)}ies`;
  if (["s", "x", "z", "ch", "sh"].some((end) => w.endsWith(end))) return `${noun}es`;
  return `${noun}s`;
}

/** A relic by the game's word for one (Words.relic). */
export const relicWord = (w: Pick<Words, "relic">): string => w.relic ?? "relic";

/** The run's money by the game's word for it (Words.money). */
export const moneyWord = (w: Pick<Words, "money">): string => w.money ?? "gold";

/** A sum in dollars, or a range of them: "$15", "$10 to $20". */
export function dollars(g: Gold): string {
  const { min, max } = goldBounds(g);
  return min === max ? `$${min}` : `$${min} to $${max}`;
}

/** What a game's sums are written with (`sumSaid`). */
type MoneyWords = Pick<Words, "money" | "sums">;

/** A sum of the run's money, or a range of it, as the game writes it: "15 gold", "10 to 20 prize money", "$15". The one place a sum is written. */
export const sumSaid = (w: MoneyWords, g: Gold): string => (w.sums === "dollars" ? dollars(g) : `${goldText(g)} ${moneyWord(w)}`);

/** The same where what is counted has been said already: "5 more", "$5 more". */
export const sumShort = (w: MoneyWords, g: Gold): string => (w.sums === "dollars" ? dollars(g) : goldText(g));

/** What you spend or pay to stop an action (engine/answer.ts), as a thing: "a key", "lips", "10 gold". */
export const answerThing = (a: { readonly symbol?: CardSymbol | null; readonly gold?: number | null }, w: MoneyWords): string =>
  a.symbol == null ? sumSaid(w, a.gold ?? 0) : a.symbol === "lips" ? "lips" : a.symbol === "wild" ? "any card" : `a ${a.symbol}`;

/** The same as an action's words end on it: "a key stops it", "10 gold stops it, 5 more each time". */
export const answerSays = (a: Answer, w: MoneyWords): string =>
  "does" in a && a.does !== undefined ? `${answerThing(a, w)}: ${a.does.name.toLowerCase()}` : `${answerThing(a, w)} ${"symbol" in a && a.symbol === "lips" ? "stop" : "stops"} it${"gold" in a && a.more > 0 ? `, ${sumShort(w, a.more)} more each time` : ""}${"gold" in a && a.orCard === true ? "; so does the card he wants, and he keeps it" : ""}`;

/** What makes somebody do his second move instead (engine/second.ts): "hit him", "hit anybody", "spend on His coat pocket". */
export const secondWhen = (when: "hit" | "anyHit" | "reach", step: string | null, but?: string): string => (when === "hit" ? "hit him" : when === "anyHit" ? `hit anybody${but === undefined ? "" : ` but ${but}`}` : `spend on ${step ?? "what he guards"}`);

/**
 * A stop's pay said with no money where it pays none (ask beast T4-zero-pay, 2026-12-13): a fight's pay lists its money
 * first ("0 prize money, a trophy and a card"), and a stop that pays no money says none in any money word ("a trophy
 * and a card"). A stop that pays money, or whose pay says no money first, is said as it is.
 */
export function payWithoutZero(says: string, gold: number): string {
  if (gold !== 0 || !says.startsWith("0 ")) return says;
  const ends = [", ", " and "].map((sep) => says.indexOf(sep)).filter((i) => i >= 0);
  if (ends.length === 0) return "";
  const at = Math.min(...ends);
  return says.slice(at + (says.startsWith(", ", at) ? 2 : 5));
}

/**
 * What passing a card pays (rewards.ts `passPay`) in the game's words: "2 health and 5 gold". A part that pays nothing
 * now is not said.
 */
export const passSaid = (pay: PassPay, w: Pick<Words, "money" | "health" | "heroHealth">): string =>
  [...(pay.health > 0 ? [`${pay.health} ${heroHealthWord(w)}`] : []), ...(pay.gold > 0 ? [sumSaid(w, pay.gold)] : [])].join(" and ");

/** What closing a case and a Rest heal from this day on (`BoardView.heals`), a sentence each, as the act's first page and the text game say it. */
export const healsFromHere = (heals: HealsView, w: Words): readonly [string, string] => [
  `From here on a ${w.passed} ${w.fight} heals ${heals.afterCase === 0 ? "nothing by itself" : heals.afterCase}.`,
  `A ${w.dayOffName.rest} heals ${mulBps(100, heals.rest)}% of your ${heroHealthWord(w)}.`,
];

/** The player's Block by the game's word for it. */
export const blockWord = (w: Words): string => w.block ?? "Block";

/** What the game calls a fight, mid-sentence (Words.encounter). */
export const encounterWord = (w: Words): string => w.encounter ?? "encounter";
/** A harder fight by the game's own word for one, "hard case"; undefined where it has none, and the engine's "elite" is said. */
export const hardFight = (w: Words): string | undefined => (w.sorts?.elite === undefined ? undefined : `${w.sorts.elite} ${encounterWord(w)}`);

/** A figure's health by the game's word for it, mid-sentence (Words.health). */
export const healthWord = (w: Pick<Words, "health">): string => w.health ?? "HP";

/** The hero's health by the game's word for it, mid-sentence (Words.heroHealth, else Words.health). */
export const heroHealthWord = (w: Pick<Words, "health" | "heroHealth">): string => w.heroHealth ?? healthWord(w);

/** What the player does to the last standing, as a verb (Words.beat). */
export const beatWord = (w: Pick<Words, "beat">): string => w.beat ?? "beat";

/** The fix list's way back to a stop's choices, as its action is named (Words.studyBack). */
export const studyBackWord = (w: Pick<Words, "studyBack">): string => w.studyBack ?? "go back and choose again";

/** What a foe's defeat is, after "an enemy" (Words.defeated). */
export const defeatedWord = (w: Pick<Words, "defeated">): string => w.defeated ?? "is defeated";

/** What a caged foe does, after its name (Words.caged). */
export const cagedWord = (w: Pick<Words, "caged">): string => w.caged ?? "is caught";

/** When the story first speaks, after "it starts" (Words.storyStarts); null where the game does not say. */
export const storyStartsWord = (w: Pick<Words, "storyStarts">): string | null => w.storyStarts ?? null;

/** The three days off of the chassis's run (design-generic A.6): heal, upgrade, shop. */
export type DayOff = "rest" | "study" | "fence";

/** The chassis's plain words, for a game that states none of its own. */
export const CHASSIS_WORDS: Words = {
  hero: "The hero",
  fight: "fight",
  winFight: "win a fight",
  fightBegins: "A fight begins",
  fightWon: "Fight won",
  fightPassed: "Fight won by fighting through",
  pass: "win",
  passed: "won",
  ruleNumbers: false,
  bossBeaten: "the act's boss is beaten",
  dayOff: "day off",
  daysOff: "days off",
  dayOffName: { rest: "Rest", study: "Training", fence: "The Shop" },
  dayOffAction: { rest: "rest", study: "train", fence: "shop" },
  finishUpgrades: "finish training",
  leaveShop: "leave the shop",
  passDay: "let the day pass",
  power: "Power",
  powers: "Powers",
  eliteLead: "red pencil",
  actorLead: "name",
  totals: "to",
};

const resolved = new WeakMap<Partial<Words>, Words>();

/**
 * " (rule 155)", " (rules 22, 23)": the rule a line follows, for a game whose words name its rules (`ruleNumbers`: the
 * first game's players read its numbered rules); nothing for another game (the X4c check: delve's screens cited the
 * first game's rules). `rules` is what goes inside the brackets.
 */
export function ruleCited(w: Pick<Words, "ruleNumbers">, rules: string): string {
  return w.ruleNumbers ? ` (${rules})` : "";
}

/** The words a game plays: its own over the chassis's. */
export function wordsOf(game: Pick<Game, "words">): Words {
  const own = game.words;
  if (own === undefined) return CHASSIS_WORDS;
  let w = resolved.get(own);
  if (w === undefined) resolved.set(own, (w = { ...CHASSIS_WORDS, ...own }));
  return w;
}
