// The terms of Harrow, 1931 (packages/wiki/src/registry.ts): the one list the game's marked words, its popouts, its pages
// and its ask box read, and the hosted wiki's glossary. Each is a word a card, a relic, an intent, a tooltip or a rule
// says with one meaning; the questions a player asks about them, each answered in a line a test plays, are questions.ts.
//
// - A page is whole by itself, one rule a sentence: what the thing is, what it costs, when it happens and what stops it.
// - Each term keeps the id, the symbol's drawing and the rules of the pack's own glossary (content-noir/src/wiki), so no
//   address moves. A name is the one the screen says: the red track, the shop, a day off, the casebook.
// - Every number is read from the pack or the engine (numbers.ts), never typed.
// - `makes` and `reads` are read from what the cards, relics and enemies do (`OP_TERMS`, a row for every operation).

import type { CardDef, EnemyDef, RelicDef } from "../../../packages/core/src/index.ts";
import { andList, exhibitSaid } from "../../../packages/core/src/index.ts";
import { exhibitFlags } from "../../../packages/content-noir/src/exhibits.ts";
import { glossary } from "../../../packages/content-noir/src/wiki/glossary.ts";
import { WITNESSES } from "../../../packages/content-noir/src/witnesses/index.ts";
import type { GameTerm, GameTerms, Ref } from "../../../packages/wiki/src/registry.ts";
import { thingNames } from "../../../packages/wiki/src/registry.ts";
import type { Role, RoleOf, RoleReading } from "../../../packages/wiki/src/roles.ts";
import { rolesOf } from "../../../packages/wiki/src/roles.ts";
import { cardName, CASES_GROW, DEAD_FROM, ELITES_GROW, FAVORS, HALF_STOPPED, HARD_BETWEEN, HARD_HP, LAST_BLOWS, LAST_FREE, LESS, MISS_FROM, MORE, NO_HEAL_FROM, ON_HIM, ON_HIM_IN_ACT_3, REST, REST_HP, SOUR_DAYS, SOUR_DAYS_HARD, SOUR_FEWER, deadAt, eco, floor, lastWave, missAt, noir, pays, tune, wilds } from "./numbers.ts";
import { QUESTIONS } from "./questions.ts";

/** The game's numbered rules, as the pages its terms' `rules` name. */
export { rules } from "./rules.ts";

const GAME = "four-dollars";
/** What a lead, a caller or a case can give besides money, cards and relics, by name: whoever is offered one looks for it here. */
const FINDS = andList(exhibitFlags.map((f) => f.name!));

// ---- what makes and reads each term, from the pack's data ---------------------------------------------------------------

type Says = { readonly makes?: readonly string[]; readonly reads?: readonly string[] };

/** What each operation of a card, a relic or an enemy makes and reads (core ops.ts). Core's own reading does the statuses and Block. */
const OP_TERMS: Readonly<Record<string, Says>> = {
  draw: { makes: ["draw"] },
  scry: { makes: ["scry", "window"] },
  gainEnergy: { makes: ["energy"] },
  drink: { makes: ["drink", "drunk"] },
  setDrunk: { reads: ["drunk"] },
  changeIntent: { makes: ["hesitate"], reads: ["intent"] },
  pin: { makes: ["fill"], reads: ["flee"] },
  goad: { reads: ["intent"] },
  sleepOn: { reads: ["spend-limit", "spend"] },
  fill: { makes: ["fill"] },
  spendLimit: { makes: ["spend-limit"] },
  setPaired: { makes: ["paired"] },
  topdeck: { makes: ["window"] },
  exhaustFromHand: { makes: ["exhaust"] },
  meter: { reads: ["rival"] },
  giveBoth: { makes: ["both"] },
  summon: { makes: ["arrives"] },
  call: { makes: ["wave"] },
  flee: { makes: ["flee"] },
  addJunk: { makes: ["junk"] },
  rewriteStep: { makes: ["rewrite"] },
  advance: { makes: ["advance", "rival"] },
  restoreSymbols: { reads: ["dead-symbols"] },
  heal: { makes: ["hp"] },
  setFlag: { makes: ["flag"] },
  tip: { makes: ["hot-tip"] },
};
/** What a count reads (core ops.ts `Count`). */
const COUNT_TERMS: Readonly<Record<string, string>> = { windowSize: "window", drunk: "drunk", energy: "energy", pairedInHand: "paired", exhausted: "exhaust", scriedThisEncounter: "scry", filledSteps: "step", meterFilled: "rival", spendLimit: "spend-limit" };
/** What a condition reads. */
const COND_TERMS: Readonly<Record<string, string>> = { paired: "paired", hasMeter: "rival", flag: "flag", passed: "passed", piece: "kit" };
/** What a trigger reads. */
const TRIGGER_TERMS: Readonly<Record<string, string>> = { cardDrawn: "draw", cardDrawnPaired: "paired", anyStepFilled: "step", playerStepFilled: "step", meterFull: "rival", cardSpent: "spend", hunch: "hunch", floor: "floor", drinkPlayed: "drink", cardMissed: "miss", scried: "scry", enemyArrived: "arrives" };
/** What a lasting change makes or reads. */
const MOD_TERMS: Readonly<Record<string, Says>> = {
  symbolIsWild: { makes: ["wild"] },
  scryBonus: { reads: ["scry"] },
  hunchBonus: { reads: ["hunch"] },
  hunchThreshold: { reads: ["hunch"] },
  drawPerTurn: { makes: ["draw"] },
  energyPerTurn: { makes: ["energy"] },
  energyCarry: { reads: ["energy"] },
  roomCarry: { reads: ["spend-limit"] },
  bribe: { makes: ["hesitate"], reads: ["spend"] },
  spendLimitAlways: { makes: ["spend-limit"] },
  firstDrinkFree: { reads: ["drink"] },
  floorRule: { reads: ["floor"] },
  spendFromWindow: { reads: ["window"] },
  enemyStatusesStay: { reads: ["exposed", "shaken"] },
  deadSpendWild: { makes: ["wild"], reads: ["dead-symbols"] },
  missPaid: { reads: ["miss"] },
  drunkSweep: { reads: ["miss"] },
  hideIntents: { reads: ["intent"] },
  drinkScries: { makes: ["scry"], reads: ["drink"] },
};
const FIELD_TERMS: Readonly<Record<string, string>> = { studyUpgrades: "study", leadLifespan: "lead", offDutyPerAct: "off-duty", healAfterCase: "hp", restHeal: "rest" };

/** Every term a value says anywhere inside it: an effect, a trigger, a list of lasting changes. */
function rolesIn(value: unknown): RoleOf[] {
  const out = new Map<string, RoleOf>();
  const add = (role: Role, terms: readonly string[] = []) => terms.forEach((term) => out.set(`${role} ${term}`, { term, role }));
  const say = (s: Says | undefined) => (add("makes", s?.makes), add("reads", s?.reads));
  const read = (term: string | undefined) => add("reads", term === undefined ? [] : [term]);
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (typeof v !== "object" || v === null) return;
    const o = v as Record<string, unknown>;
    const word = (k: string): string => (typeof o[k] === "string" ? (o[k] as string) : "");
    say(OP_TERMS[word("op")]);
    // What takes Drunk away makes none.
    if (o["op"] === "addDrunk") add((o["n"] as number) < 0 ? "reads" : "makes", ["drunk"]);
    if (o["op"] === "addCard" && o["temporary"] === true) add("makes", ["temporary"]);
    const grant = o["op"] === "reward" ? (o["grant"] as { grant?: string } | undefined)?.grant : undefined;
    if (grant === "gold" || grant === "favor") add("makes", [grant]);
    read(COUNT_TERMS[word("count")]);
    if (o["count"] === "playedThisTurn" && o["only"] === "drink") read("drink");
    read(COND_TERMS[word("cond")]);
    if (o["cond"] === "subjectHas") read(word("has"));
    read(TRIGGER_TERMS[word("on")]);
    say(MOD_TERMS[word("mod")]);
    if (o["mod"] === "economy") read(FIELD_TERMS[word("field")]);
    if (o["mod"] === "symbolIsWild") read(word("symbol"));
    Object.values(o).forEach(walk);
  };
  walk(value);
  return [...out.values()];
}

function cardRoles(def: CardDef, tier: number): RoleOf[] {
  if (def.type === "junk") return [{ term: "junk", role: "makes" }];
  const face = tier > 0 ? def.upgraded : def.base;
  return [...face.keywords.map((k): RoleOf => ({ term: k === "onceATurn" ? "once-a-turn" : k, role: "makes" })), ...(face.spent === undefined ? [] : [{ term: "spent", role: "makes" } as const]), ...rolesIn([face.effect, face.spent ?? [], "passives" in face ? face.passives : []])];
}

/** The pack read for its terms: cards at both levels, relics, and enemies' moves and reactions. */
export const reading: RoleReading = {
  block: "block",
  card: cardRoles,
  trophy: (def: RelicDef) => rolesIn(def.passives),
  foe: (def: EnemyDef) => rolesIn([def.pattern.actions.map((a) => a.effect), def.triggers]),
};

const roles = rolesOf(noir, reading);
const own = new Map(glossary.map((t) => [t.id, t]));
type Row = Pick<GameTerm, "id" | "short" | "page"> & Partial<Pick<GameTerm, "name" | "kind" | "forms" | "glyph" | "rules" | "canonical">>;
/** A term's row: what it does not say of its name, its kind, its drawing, its forms and its rules is the pack's glossary's. */
function row(r: Row): GameTerm {
  const g = own.get(r.id);
  const name = r.name ?? g?.name;
  const kind = r.kind ?? g?.kind;
  if (name === undefined || kind === undefined) throw new Error(`wiki/terms.ts: ${r.id} is not in the pack's glossary, so it says its own name and kind`);
  const glyph = r.glyph ?? g?.glyph;
  const canonical = r.canonical ?? g?.canonical;
  return {
    id: r.id,
    name,
    kind,
    forms: r.forms ?? g?.forms ?? [name],
    short: r.short,
    page: r.page,
    rules: r.rules ?? (g?.rules ?? []).map(String),
    makes: roles.makes(r.id) as Ref[],
    reads: roles.reads(r.id) as Ref[],
    ...(glyph === undefined ? {} : { glyph }),
    ...(canonical === undefined ? {} : { canonical }),
  };
}

const symbol = (id: string, what: string, more: readonly string[] = []): GameTerm =>
  row({
    id,
    short: `One of the five symbols: ${what}. Spend a card that shows it to put it on a step that asks for it.`,
    page: [
      "The five symbols are boot, lens, lips, key and book.",
      "A card shows its symbols along its foot.",
      `When you spend the card, each of them goes onto an open step that takes it.`,
      "Playing the card doesn't use its symbols, unless the card has Both.",
      ...more,
    ],
  });

const chances = tune.missByDrunk.map((_, d) => d).filter((d) => d >= MISS_FROM);

/** The steps' own names, whole: "Out the window" speaks of a window in a wall, not of the cards on top of the draw pile. "Defeat Gus" is the rule itself. */
const stepNames = Object.values(noir.content.cases)
  .flatMap((c) => [...c.beats.flatMap((b) => b.steps), ...(c.optional === null ? [] : [c.optional])])
  .map((s) => s.name)
  .filter((n) => /\s/.test(n) && !n.startsWith("Defeat "));

export const terms: GameTerms = {
  game: GAME,
  names: [...thingNames(noir), ...stepNames],
  // Who tells the case another way after a win on Hard (content-noir witnesses/), each by what they say of it and its numbers.
  pages: [
    {
      id: "deals",
      title: "Witnesses",
      under: "After a win on Hard",
      pic: Object.values(WITNESSES)[0]!.face,
      text: [
        "Win a run on Hard and Lt. Strand calls the next witness. Each of them tells the case another way, and a run begun with one goes their way to its end.",
        "They're always on Hard, and they count for your wins in a row. Augie can always tell it himself.",
        "Whoever you win with signs the statement. They're on the title, under Hard, and anybody you've played as can tell it again.",
        ...Object.values(WITNESSES).map((w) => `${w.name}: ${w.deal.face} ${w.exactly}`),
      ].join("\n"),
      asks: ["witness", "witnesses", "next witness", "after I win", "after I win on Hard", "won on Hard", "what do I do after winning", "the way she tells it", "how do I unlock more", ...Object.values(WITNESSES).map((w) => w.name)],
    },
  ],
  terms: [
    // ---- the symbols ------------------------------------------------------------------------------------------------------
    symbol("boot", "brute strength", ["A lead's hint counts a step that asks you to beat somebody as boot."]),
    symbol("lens", "looking"),
    symbol("lips", "talking"),
    symbol("key", "getting in"),
    symbol("book", "knowing"),
    row({
      id: "wild",
      // A card that counts different symbols opens it too: whether a wild is one of them was not said on The Whole Story.
      forms: ["wilds?", "different symbols?"],
      short: "Counts as any one symbol on a step, or for a pair. Where different symbols are counted, it is not one.",
      page: [
        "A wild goes onto whichever open step it does the most good.",
        `Spend cards showing ${tune.hunch.threshold} different symbols for ${wilds(tune.hunch.wilds)}, or all five for ${tune.hunch.allFive}. That is a Hunch.`,
        `Spend ${floor.minSpent} or more cards that put nothing on the case and you get ${wilds(floor.wilds)} anyway.`,
        "A card that says Fill puts wilds on the case at once.",
        "A wild on a card pairs with every card that shows a symbol.",
      ],
    }),

    // ---- the statuses -----------------------------------------------------------------------------------------------------
    row({
      id: "grit",
      short: "Each point adds 1 damage to every hit of its owner's attacks, until the case ends.",
      page: [
        "Grit never wears off during a case. It is gone when the case ends.",
        "It counts on each hit, so an attack that hits 4 times with 2 Grit deals 8 more.",
        "It adds nothing to a Skill, a Habit, a relic or the Scene: only attacks count it.",
        "It is added before Exposed and Shaken change the hit.",
        "Enemies can gain it too, and their attacks count it the same way.",
      ],
    }),
    row({
      id: "exposed",
      short: `Whoever has it takes ${MORE} more damage from attacks. It drops by 1 as their turn ends.`,
      page: [
        `Every hit of an attack on them is ${MORE} bigger, rounded down, and more points of Exposed don't make it bigger still. They make it last longer.`,
        "Yours drops by 1 at the end of your turn. An enemy's drops by 1 after the enemies and the Scene have acted.",
        "In the turn you put Exposed on an enemy it doesn't drop, whether a card, a relic or a step of the case did it. So 1 Exposed lasts through your next turn.",
        "Damage from a Skill, a Habit, a relic or the Scene is not an attack, so Exposed doesn't change it.",
        "The number an enemy shows over its head already counts your Exposed.",
      ],
    }),
    row({
      id: "shaken",
      short: `Whoever has it deals ${LESS} less damage with attacks. It drops by 1 as their turn ends.`,
      page: [
        `Every hit of their attacks is ${LESS} smaller, rounded down. More points of Shaken don't make it smaller still. They make it last longer.`,
        "Yours drops by 1 at the end of your turn. An enemy's drops by 1 after the enemies and the Scene have acted, so 1 Shaken weakens one enemy turn.",
        "The number an enemy shows over its head already counts it.",
        "It doesn't change a Skill, a Habit, a relic or the Scene.",
      ],
    }),
    row({
      id: "bleeding",
      short: "Whoever has it loses that much HP as their turn starts, then it drops by 1. Block doesn't stop it.",
      page: [
        "An enemy bleeds just before it acts. If that brings it to 0 HP it falls and doesn't act.",
        "You bleed as your turn starts, before you draw.",
        "Putting Bleeding on something that is already bleeding adds to it.",
        "It is not an attack, so Grit, Exposed and Shaken don't change it.",
        "It drops by 1 each time it takes HP. What is left is gone when the case ends.",
      ],
    }),

    // ---- drinking ---------------------------------------------------------------------------------------------------------
    row({
      id: "drunk",
      short: `How much you have drunk. From ${MISS_FROM}, the Attacks you draw as a turn starts may miss. From ${DEAD_FROM}, the cards you draw may lose their symbols too.`,
      page: [
        "Drunk does nothing on the turn you drink. It is read as your next turn starts, before you draw, and then it drops by 1.",
        `Below ${MISS_FROM} it does nothing at all.`,
        `The chance that an Attack misses: ${chances.map((d) => `${missAt(d)} at ${d}`).join(", ")}.`,
        `The chance that a card loses its symbols: ${chances.filter((d) => d >= DEAD_FROM).map((d) => `${deadAt(d)} at ${d}`).join(", ")}.`,
        "Each card is rolled by itself as you draw it, and it shows on the card before you act.",
        `Only the ${tune.draw} cards you draw as your turn starts are rolled. A card you draw later in the turn, or kept from the turn before, is always clear.`,
        `At ${tune.drunkCap} Drunk you can't play a Drink card, and your Drunk never goes above ${tune.drunkCap}.`,
        "Drunk goes back to 0 when the case ends.",
      ],
    }),
    row({
      id: "drink",
      short: "A card that says Drink adds that much Drunk when you play it. Drink on its own adds 1.",
      page: [
        "What the card gives, you get now. What the Drunk costs comes as your next turn starts.",
        "Spending a Drink card adds no Drunk, because spending never does a card's text.",
        `At ${tune.drunkCap} Drunk you can't play a Drink card at all. You can still spend it.`,
      ],
    }),
    row({
      id: "miss",
      short: "An Attack marked Miss deals no damage this turn. The rest of its text still happens, and you can still spend it.",
      page: [
        `An Attack you draw as your turn starts may miss once your Drunk is ${MISS_FROM} or more.`,
        "It says Miss where its damage would be, so you know before you play it.",
        "It is still a card you played, for anything that counts them.",
        `With ${cardName("drunk_and_disorderly")} in play it hits every enemy instead, and it still counts as a miss.`,
        "The mark is gone when your turn ends, so a card kept in your hand is clear the next turn.",
      ],
    }),
    row({
      id: "dead-symbols",
      name: "Lost symbols",
      forms: ["dead symbols", "lost symbols", "loses? its symbols", "lost its symbols", "(?<=symbols are )dead"],
      short: "A card that has lost its symbols shows none this turn. You can't spend it, but you can still play it.",
      page: [
        `Any card you draw as your turn starts may lose its symbols once your Drunk is ${DEAD_FROM} or more.`,
        "With no symbols it pairs with nothing and adds nothing to Hunch.",
        "A card with Both that has lost its symbols puts nothing on the case.",
        "The symbols are back when your turn ends.",
      ],
    }),

    // ---- the words on a card ----------------------------------------------------------------------------------------------
    row({
      id: "block",
      forms: ["Block"],
      short: "Stops that much damage. It is gone when its owner's next turn starts.",
      page: [
        "Every kind of damage meets Block first: attacks, fire and water from the Scene, and damage from cards and relics.",
        "Only Bleeding goes past it.",
        `On Hard it counts half against ${HALF_STOPPED}: 10 Block stops 5.`,
        "Your Block lasts through the enemy turn and is gone as your next turn starts, used or not.",
        "An enemy's Block lasts through your turn and is gone when that enemy next acts.",
      ],
    }),
    row({
      id: "exhaust",
      short: "After you play it, the card is gone until the case ends.",
      page: ["It doesn't go to your discard pile, so you won't draw it again in this case.", "It is back in your deck for the next case.", "Spending a card never Exhausts it, because spending never does a card's text."],
    }),
    row({
      id: "once-a-turn",
      short: "After you play it, the card waits in your discard pile until your turn ends.",
      page: ["If your discard pile is shuffled into your draw pile in the middle of the turn, this card stays behind, so you can't draw it and play it again.", "Next turn it is a card like any other."],
    }),
    row({
      id: "both",
      forms: ["Both(?=[.,:;)]|$)", "(?<=(?:has|with) )Both", "(?<=[a-z] )Both(?= cards?)"],
      short: "Play this card and its symbols also go on the case when you end your turn.",
      page: [
        "It takes none of your spend slots.",
        "Its symbols count for Hunch along with the cards you spend.",
        "You can still spend it from your hand like any other card. Then it takes a slot and does none of its text.",
        "If it has lost its symbols to drink, playing it puts nothing on the case.",
      ],
    }),
    row({
      id: "pocket",
      short: "If you don't play or spend it, this card stays in your hand when your turn ends.",
      page: [
        "Most cards left in your hand are discarded when your turn ends. A Pocket card is not.",
        `You still draw ${tune.draw} cards as your next turn starts, as long as your hand has room for them. It holds ${eco.handCap}.`,
        "If it was Paired it stays Paired.",
        "If it was going to miss, or had lost its symbols, it is clear the next turn.",
      ],
    }),
    row({
      id: "spent",
      name: "Spent",
      short: "The words after Spent: happen when you spend the card, not when you play it.",
      page: ["They happen as your turn ends, after the symbols have gone onto the case.", "Nothing else the card says happens when you spend it."],
    }),
    row({
      id: "paired",
      short: "When you draw a card that shares a symbol with the card just to its left, both are Paired. Text after Paired: works only then.",
      page: [
        "Cards are drawn into the right end of your hand, so the card before it is the one that counts.",
        "Both cards stay Paired until they leave your hand, even if you play or spend the one next to them.",
        "A wild shares a symbol with every card that shows one. A card that shows no symbols never pairs.",
        "A card added to your hand without being drawn doesn't pair.",
        "You can't make a pair by moving cards about. Only drawing makes one.",
      ],
    }),
    row({
      id: "scry",
      short: "See that many new cards from the top of your draw pile, then put them in any order or discard them.",
      page: [
        "All the new cards are turned up at once.",
        "The cards an earlier scry left on top come along too, so you can move or discard those again.",
        "What you keep is on top of your draw pile in the order you set, and you draw from the left.",
        "If the draw pile runs out of cards you haven't seen, your discard pile is shuffled in under it and the scry goes on.",
      ],
    }),
    row({
      id: "window",
      short: "The cards on top of your draw pile that you have already seen, in the order you will draw them.",
      page: ["A scry puts cards here, and so does any card that is put on top of your draw pile.", "You draw these first, from the left.", "They stay known until you draw them or a scry discards them.", "Click the window to look at it at any time."],
    }),
    row({
      id: "fill",
      short: "Puts that many wilds on the case at once.",
      page: ["The wilds go onto the open steps where they do the most good, or onto the step you have pressed to go first.", "They land while your turn is still going, so a step can fill before you end it.", "Filling the last step ends the case there and then."],
    }),
    row({
      id: "temporary",
      short: "A card you have for this case only.",
      page: ["It goes into your hand, never into your deck for good.", "It was not drawn, so it doesn't pair as it arrives, and it never misses or loses its symbols that turn.", "It is gone when the case ends."],
    }),
    row({
      id: "draw",
      short: `Take the next card of your draw pile into your hand. You draw ${tune.draw} as your turn starts.`,
      page: [
        "The cards you have seen on top come first, in the order shown. After those, the order is unknown.",
        "A new card goes to the right end of your hand, and pairs with the card before it if they share a symbol.",
        "If the draw pile is empty, your discard pile is shuffled into a new one and you draw on.",
        `Your hand holds ${eco.handCap}. When it is full, the next card stays on top of your draw pile.`,
      ],
    }),
    row({
      id: "deck",
      name: "Deck",
      kind: "term",
      glyph: "deck",
      forms: ["decks?"],
      short: "All the cards you have. The whole of it is shuffled into your draw pile as a case starts.",
      page: [`You start with ${noir.content.starterDeck.length} cards.`, "When a case closes you may add one. The shop sells more.", "The shop also takes one out, for money.", "Click it on the bar to see every card in it."],
    }),
    row({
      id: "draw-pile",
      name: "Draw pile",
      kind: "term",
      glyph: "deck",
      forms: ["draw piles?"],
      short: "The cards you have still to draw. When it is empty, your discard pile is shuffled into a new one.",
      page: ["It is shuffled at the start of every case.", "You know which cards are in it, but not their order, except the ones you have seen on top.", "If both piles are empty, a draw does nothing."],
      rules: ["13", "19", "20", "85"],
    }),
    row({
      id: "discard",
      short: "Move a card from your hand to your discard pile. Your whole hand goes there when your turn ends.",
      page: ["A discarded card is not played and not spent, so it does nothing.", "To use a card's symbols, spend it: drag it into a slot before you end your turn.", "Pocket cards, and cards an effect keeps, stay in your hand.", "Discarded cards come back when your draw pile runs out and is shuffled again."],
    }),
    row({
      id: "discard-pile",
      name: "Discard pile",
      kind: "term",
      glyph: "discard",
      forms: ["discard piles?"],
      short: "Where cards go once you have played, spent or discarded them. It becomes your draw pile when that runs out.",
      page: ["A card you play goes there after its text is done.", "Exhausted cards and Habits don't go there.", "Click it to see what is in it."],
      rules: ["16", "19", "25"],
    }),
    row({
      id: "upgrade",
      forms: ["upgrades?", "upgraded", "upgrading"],
      short: "Every card but Junk has one better version. A card can be upgraded once.",
      page: [
        "Right click a card, or hold it with a finger, to see it upgraded.",
        `Study, on a day off, upgrades ${eco.studyUpgrades} cards.`,
        `In Act 2, ${eco.upgradedOfferByAct[1]! / 100}% of the common and uncommon cards you are offered come upgraded already. In Act 3 it is ${eco.upgradedOfferByAct[2]! / 100}%.`,
        "An upgrade lasts for the rest of the run.",
      ],
    }),

    // ---- the kinds of card ------------------------------------------------------------------------------------------------
    row({
      id: "attack",
      forms: ["attacks?"],
      short: "Damage from an Attack card, or from an enemy's attack. Grit, Exposed and Shaken change it.",
      page: [
        "Each hit starts from the number on the card, adds the attacker's Grit, then counts Exposed on the target and Shaken on the attacker, and is rounded down.",
        "Block takes what it can from what is left.",
        "If the enemy you aimed at falls partway through, the hits still to come go to the leftmost enemy.",
        "Damage from a Skill, a Habit, a relic or the Scene is not an attack, so nobody takes it for a hit.",
        "Only Attack cards can miss when you are Drunk.",
      ],
    }),
    row({ id: "skill", short: "A card that isn't an Attack or a Habit. Any damage it does is not an attack.", page: ["Grit doesn't add to a Skill's damage, and Exposed and Shaken don't change it.", "A Skill never misses, however Drunk you are.", "After you play it, it goes to your discard pile."] }),
    row({
      id: "habit",
      short: "A card that stays in play once you play it. What it says works for the rest of the case.",
      page: ["You pay for it once.", "It doesn't go to your discard pile, so you won't draw it again in this case.", "When the case ends it goes back into your deck. Play it again in the next case to have it again.", "The Habits you have in play stand at the side of the fight."],
    }),
    row({
      id: "junk",
      short: "A card you can't play or spend, with no symbols. It takes up a place in your hand.",
      page: ["Some enemies put Junk into your discard pile, or on top of your draw pile.", "Each Junk card says when it leaves your deck.", "On Hard you start with one, the Hangover.", "A Bruise leaves when the case ends.", "A Chalked Palm comes with a blow, and only if it gets through your Block. It leaves when the act's boss case closes, or at the shop.", "A Hangover never leaves."],
    }),

    // ---- the turn ---------------------------------------------------------------------------------------------------------
    row({
      id: "turn",
      name: "Your turn",
      kind: "term",
      forms: ["(?<=(?:start|end) of )your turn", "your turn (?:starts|ends)"],
      short: "Your energy comes back and you draw a new hand. You play what you like, then press End turn.",
      page: [
        `You start with ${eco.energy} energy and ${tune.draw} cards, unless a card or relic changes that.`,
        "As it starts, in this order: your Block goes, Bleeding hurts you, your Drunk is read and drops by 1, your energy is set, and you draw.",
        "Play cards in any order while you can pay for them.",
        "When you press End turn, the cards in your spend slots go onto the case, then the rest of your hand is discarded.",
        "Then the enemies act, then the Scene.",
      ],
      rules: ["13", "15", "21"],
    }),
    row({
      id: "undo",
      name: "Undo",
      kind: "term",
      glyph: "undo",
      forms: ["undo"],
      short: "Takes back the last thing you did, one press at a time.",
      page: [
        "On Regular it goes back to the start of the case. Hold the button to see the whole way, and press a line of it to go there.",
        "On Hard it stops where you have seen something new, such as a card you drew.",
      ],
      rules: [],
    }),
    row({
      id: "enemy-turn",
      name: "Enemy turn",
      kind: "term",
      forms: ["enemy turns?"],
      short: "After your turn each enemy acts, from left to right. Then the Scene acts, and any wave that is due comes in.",
      page: ["Each enemy loses its Block, bleeds, and then does what it showed.", "An enemy you beat on your turn does nothing.", "An enemy that came in during your turn waits a turn before it acts.", "When they are done, each shows what it will do next."],
      rules: ["51", "52", "53"],
    }),
    row({
      id: "energy",
      short: "Pays for the cards you play, and comes back each turn.",
      page: [`You have ${eco.energy} each turn unless a card or relic changes that.`, "A card's cost is the number on its corner.", "What you don't use is lost when your turn ends, unless a relic keeps it.", "Spending a card costs no energy."],
    }),
    row({
      id: "hand",
      short: `The cards you hold. You can hold ${eco.handCap}.`,
      page: [`You draw ${tune.draw} as your turn starts, and discard what is left when it ends.`, "A card drawn into a full hand stays on top of your draw pile.", "Play a card for its text, or spend it for its symbols. A card does one or the other, unless it has Both."],
    }),
    row({
      id: "hp",
      name: "HP",
      kind: "term",
      glyph: "heart",
      forms: ["HP"],
      short: `Your health. At 0 the run is over. You start with ${eco.maxHp}.`,
      page: [
        "The HP you lose stays lost from one case to the next.",
        `Closing a case heals ${eco.healAfterCase.regular} in Act 1, or ${eco.healAfterCase.hard} on Hard, and nothing from Act ${NO_HEAL_FROM} on.`,
        `Rest, on a day off, heals ${REST} of your full HP.`,
        `Between two acts you get back all you have lost, or ${HARD_BETWEEN} of it on Hard.`,
        "Some rewards raise your full HP until the run is over.",
      ],
      rules: ["96", "98", "99", "110", "186"],
    }),
    row({
      id: "spend",
      forms: ["spend", "spends", "spending", "[Ss]pent(?!:)", "pitch(?:es|ed|ing)?"],
      short: "Put a card in a slot instead of playing it. When you end your turn, its symbols go on the case.",
      page: [
        "Drag a card you won't play into one of the slots. It costs no energy.",
        `You have ${tune.spendLimit} slots a turn unless a card or relic changes that.`,
        "A card in a slot still counts as one in your hand until you end your turn.",
        "Spending a card does none of its text, except what it says after Spent:.",
        "Let a card go on a step and its symbols go there. Press a step and everything goes there first, until it is full or you press it again. The rest goes where it finishes the most steps.",
        "Symbols that no open step can use go to the optional step if it takes them, and are lost if not. They are saved only when all that is left in the open steps is somebody to beat.",
      ],
      rules: ["22", "23", "25", "27", "10"],
    }),
    row({
      id: "spend-limit",
      forms: ["spend limit", "spend slots?"],
      short: `How many cards you can spend in a turn: ${tune.spendLimit}, and never less than 1.`,
      page: ["Cards and relics can raise it or lower it.", "A change lasts for this turn, unless the card says this case.", "A card with Both that you played doesn't use a slot."],
    }),
    row({
      id: "hunch",
      short: `Spend cards showing ${tune.hunch.threshold} different symbols in one turn and you get ${wilds(tune.hunch.wilds)}. Show all five and you get ${tune.hunch.allFive}. Wilds don't count.`,
      page: ["The wilds go onto the case with the symbols you spent.", "Cards you played with Both count too.", "The same symbol twice counts once.", "A wild doesn't count as a different symbol."],
    }),
    row({
      id: "floor",
      name: "Bad hand",
      forms: ["[Bb]ad hands?", "none fits", "doesn't fit"],
      short: `Spend ${floor.minSpent} or more cards that can put nothing on the case and you get ${wilds(floor.wilds)} anyway.`,
      page: ["The spend slots show it before you end your turn.", "If your spend limit is 1, spending 1 card is enough.", "If any symbol you spent goes on a step, or is saved for the next steps, you don't get it.", "A Fill in the same turn doesn't stop it.", "Cards you played with Both count as spent."],
    }),

    // ---- the case ---------------------------------------------------------------------------------------------------------
    row({
      id: "case",
      forms: ["(?<!in any )(?<!just in )[Cc]ases?"],
      short: "Every fight is a case. Fill its steps with symbols to close it.",
      page: [
        "The case is the row of steps along the top. Spend cards to put their symbols on it.",
        "It closes the moment the last step fills, even with enemies still standing. On Hard, in most ordinary cases from Act 2 on, whoever shows a blow lands it first.",
        "You can also close an ordinary case by beating everyone in it.",
        `In ${CASES_GROW.acts} the enemies of an ordinary case have more HP each day until day ${CASES_GROW.until}.`,
        `Closing it pays money and a card: ${pays("normal")} for an ordinary case, ${pays("elite")} for a hard one.`,
      ],
    }),
    row({
      id: "step",
      short: "One part of the case. It asks for symbols, or for somebody to be beaten.",
      page: [
        "Each circle on a step is one symbol. An empty one still needs its symbol.",
        "A slash between two symbols means the step takes either one.",
        "What you have put on a step stays there until the case ends, unless something empties it.",
        "Only the steps that are open now take symbols. The ones after them open when those are done.",
        "Some steps can be filled either of two ways: with symbols, or by beating somebody.",
        "When a step fills, whatever it says it does happens at once.",
      ],
    }),
    row({
      id: "beat",
      name: "Open steps",
      forms: ["open steps?", "(?<!walk(?:ing)? the )(?<=the (?:next|open|first|last) )beats?"],
      short: "The steps you can fill now. Those joined by a plus are open together, and the next ones open when they are all done.",
      page: ["Fill steps that are open together in any order.", "When the last of them fills, symbols you have left over go on to the next steps at once, unless the next one says it opens the turn after.", "Something may happen as the next steps open."],
    }),
    row({
      id: "defeat",
      name: "Defeat",
      short: "A step that fills when you beat the enemy it names.",
      page: ["Its sign is somebody flat on the floor, with their face.", "It counts whether you beat them before the step opened or after.", "An enemy that leaves the fight counts as beaten.", "Where a step also takes symbols, either way will do.", `With Captain Royce, the Ragman, the Professor, Victor, Soldier Dace, the County Recorder and Matron Pruce, any symbol goes there too once every other step is full. Each is worth ${ON_HIM} health, or ${ON_HIM_IN_ACT_3} in Act 3, and adds to what you hit.`],
    }),
    row({
      id: "held",
      name: "Saved symbols",
      forms: ["held symbols", "saved symbols", "(?<=(?:are|is|be) )held", "saved for the next steps"],
      short: "When all that is left in the open steps is somebody to beat, the symbols you spend wait for the next steps.",
      page: ["They go on as soon as the next steps open.", "No more are saved than the steps still to come can use.", "At any other time, symbols that fit no open step go to the optional step if it takes them, and are lost if not.", "With seven people, once every other step is full, any symbol goes on them."],
    }),
    row({
      id: "optional-step",
      short: "A step beside the case. You don't have to fill it, but it pays something when you do.",
      page: [
        "It takes any symbols the case has no use for.",
        "Press it, as you can any step, and your symbols go there first. What it can't use goes to the case as usual.",
        "A few take nothing until you press them, because they change the fight itself.",
        "It pays when it fills. A card it gives comes when the case closes.",
        "Anything of yours that happens whenever a step fills happens for this one too.",
        "It is gone when the case ends.",
      ],
    }),
    row({
      id: "rewrite",
      short: "Changes a step you haven't filled into another. What you have put on it stays.",
      page: ["The Scene or an enemy does it, and shows it a turn ahead like any other move.", "A step that has filled can't be rewritten."],
    }),
    row({
      id: "on-fill",
      name: "When a step fills",
      forms: ["on-fill", "when (?:it|a step) fills", "when this fills"],
      short: "What a step does the moment it fills. The mark on its tab shows it.",
      page: ["It can send enemies away, bring some in, call the next wave, change another step or change what an enemy does.", "It happens before anything else goes on.", "The last step's happens too, and then the case is over."],
    }),
    row({
      id: "passed",
      name: "Beating everyone",
      forms: ["[Bb]eat(?:ing)? everyone", "passing by fighting", "passed(?= by)"],
      short: "Beat everyone in an ordinary case and it closes, steps filled or not. The pay is the same.",
      page: [
        "Everyone means the waves too, the ones still to come with them.",
        "A few cases and leads pay by how they end, and say so.",
        "A hard case or a boss's can't be closed this way. Clear the room there and, most often, its last wave comes back.",
        `Each time it comes back with no step filled in between, it is stronger: ${lastWave.grit} more Grit and half as much HP again.`,
      ],
    }),
    row({
      id: "odd-rule",
      name: "Odd rule",
      kind: "term",
      forms: ["odd rules?"],
      short: "A rule that only this fight has. It is written under the steps as the fight begins, and your first press folds it into a small picture beside them.",
      page: ["It holds until the case ends.", "Hover over the picture, or tap it, to read the rule again.", "A number on it counts what the rule goes by now.", "Most cases have none."],
    }),
    row({ id: "victory", name: "Closing a case", forms: ["[Cc]los(?:e|es|ing) (?:the|a) case", "the case closes"], short: "The case is over the moment its last step fills, or when you have beaten everyone in an ordinary one.", page: ["Nothing happens after that: no enemy acts, and what would have happened at the end of your turn doesn't.", "On Hard, from Act 2 on, closing an ordinary case doesn't stop a swing that's coming: it lands first. Closing a hard case or a boss's stops them all, and so do a few ordinary ones. The last step says which when you point at it.", `In Act 1 you heal ${eco.healAfterCase.regular} HP, or ${eco.healAfterCase.hard} on Hard. You take the money, and choose a card or skip it.`, "Your Drunk, your Block and your statuses are cleared."] }),

    // ---- the enemies and the room -----------------------------------------------------------------------------------------
    row({
      id: "intent",
      forms: ["intents?"],
      short: "What an enemy will do on its next turn, shown over its head.",
      page: [
        "The number is what will really land if you end your turn now. It already counts Grit, Exposed and Shaken, but not your Block.",
        "2×8 means two hits of 8.",
        "Two upright bars, a pause, mean it does nothing this turn as things stand. Point at them to see why.",
        "Some enemies show what stops the move beside it.",
        "Click an enemy to see the moves it makes, in order.",
      ],
    }),
    row({
      id: "stop-move",
      name: "What stops a move",
      kind: "term",
      forms: ["stops? (?:this|that|his|her|its|the) move"],
      short: "Some enemies show, beside their move, what stops it: a card with a symbol, or money. Give it and they do nothing this turn.",
      page: [
        "Drag a card with that symbol into the dashed slot, or pick the card and press the slot.",
        "The card takes a spend slot. The case gets nothing from it, and it doesn't count for a Hunch or a bad hand.",
        "If the slot shows a coin, press it to pay that much.",
        "A wild counts as the symbol.",
        "A gray slot is for the move it makes next turn. It takes the card now, and the enemy does nothing then.",
        "It stops one move. The next turn they go on with the move after.",
      ],
    }),
    row({
      id: "scene",
      short: "The room itself. It shows what it will do each turn, and acts after the enemies.",
      page: ["It can burn you, flood, bring enemies in, or change a step.", "You can't hit it. No card can aim at it.", "Block stops its damage. Grit, Exposed and Shaken don't change it.", "Click its name to see its moves."],
    }),
    row({
      id: "arrives",
      name: "Comes in",
      kind: "term",
      glyph: "arrive",
      forms: ["[Cc]omes? in(?! handy)", "arrives?", "came in"],
      short: "An enemy joining the fight, at the right end of the row.",
      page: ["One that comes in at the end of the enemy turn acts on the next one.", "One that comes in during your turn sits out the enemy turn that follows.", "Where it says up to a number, no more come once that many are standing."],
      rules: ["54", "55"],
    }),
    row({ id: "just-in", short: "An enemy that came in during your turn. It doesn't act or bleed this turn.", page: ["The enemies a case opens with are just in too, so none of them attacks on turn 1.", "What it shows is what it will do the turn after.", "You can hit it now, before it has done anything."] }),
    row({
      id: "wave",
      short: "A group of enemies. The later ones come in on their turn, when a step calls them, or as soon as the room is empty.",
      page: ["The door shows who is coming one turn before they do.", "They come in at the end of the enemy turn and act on the next one.", "Beat everyone and the next wave comes in at once, sitting out the next enemy turn. If somebody is lying there who will get up again, it waits for its own turn.", "On Hard, waves come a turn earlier."],
    }),
    row({ id: "tell", name: "Who is coming", forms: ["tell(?='s\\b)"], short: "The turn before a wave comes in, the door shows who, how many and from where.", page: ["What it shows is fixed. It won't change before they come.", "They come in at the end of that enemy turn."] }),
    row({ id: "bystander", short: "Somebody in the picture who isn't in the fight.", page: ["Nothing you do hits them, and they don't count when you beat everyone.", "Some are enemies waiting for their wave. Hover over one to see its moves."] }),
    row({
      id: "incoming",
      name: "HP you'll lose",
      forms: ["incoming"],
      short: "The number by the broken heart: the HP you will lose if you end your turn now, after your Block.",
      page: ["It adds up every hit the enemies and the Scene show, your Bleeding, and what the cards left in your hand will do to you.", "It counts your Block as each hit lands.", "It changes as you play, so play a card and look at it again."],
    }),
    row({ id: "hesitate", forms: ["hesitates?"], short: "An enemy that hesitates does nothing on its turn.", page: ["Some cards make an enemy hesitate instead of doing what it showed.", "Only that one move is lost. The next turn it goes on with the move after."] }),
    row({
      id: "rival",
      name: "Red track",
      forms: ["red tracks?", "rivals?", "rival's"],
      short: "A row of boxes beside the case that enemies fill. When it is full, something happens once.",
      page: ["Only the enemies it names fill it, and only when they show Advance.", "Beat them, or make them hesitate, and it stops.", "Hover over it, or hold it, to see what happens when it is full.", "Most cases go on after that. If it says the fight ends, the case closes and pays nothing.", "In some cases water going down takes boxes off again."],
    }),
    row({ id: "advance", short: "An enemy's move that fills boxes of the red track.", page: ["The number is how many boxes it fills.", "Beat the enemy before its turn and it fills none."] }),
    row({ id: "trait", short: "Something an enemy is, shown where its statuses are.", page: ["It has no number and never changes.", "It does nothing by itself. A move that spares those who have it says so."] }),
    row({ id: "amphibious", short: "The water in the room doesn't hurt him.", page: ["Where the Scene's water hurts other enemies, it leaves him alone.", "Your cards hurt him as they do anybody."] }),
    row({ id: "diving-dress", short: "The water in the room can't reach him.", page: ["Where the Scene's water hurts other enemies, it leaves him alone.", "Your cards hurt him as they do anybody."] }),
    row({ id: "flee", name: "Leaves the fight", forms: ["flees?", "fled", "leaves? the fight", "walks? out of the fight"], short: "An enemy that leaves the fight counts as beaten.", page: ["A step that asks you to beat that enemy fills when it leaves.", "There is no extra pay for beating an enemy, so you lose nothing when one leaves."] }),

    // ---- the run ----------------------------------------------------------------------------------------------------------
    row({
      id: "lead",
      short: "A case you can follow today. Its card shows what it asks for most, what it pays and its last day.",
      page: [
        `${eco.leadsOnDay2} leads are open on day 2, and a new one comes each day after that until two days before the boss.`,
        `The map holds ${eco.leadCap}. When another comes, the one with the least time left is gone.`,
        "The symbol on it is the one its steps ask for most.",
        "Each lead can be followed once. Following it takes the day.",
        "A lead you don't follow goes cold after its last day: it is gone, it comes back harder, or it changes a later case. Its card shows which.",
      ],
    }),
    row({
      id: "day",
      short: `An act has ${eco.daysPerAct} days. Each day you follow one lead or take a day off.`,
      page: ["Day 1 is a case the act chooses for you.", `Day ${eco.daysPerAct} is the boss.`, `In Act 2, day ${LAST_FREE} is a set case too.`, "On the days between you choose."],
    }),
    row({
      id: "act",
      name: "Act",
      kind: "term",
      forms: ["Acts?"],
      short: `The run has ${noir.content.acts.length} acts of ${eco.daysPerAct} days. Each ends with a boss.`,
      page: ["Your deck, your relics and your money go with you to the next act. Leads don't.", `Between acts you get back all the HP you have lost, or ${HARD_BETWEEN} of it on Hard.`, "Beat the last act's boss case and you have won."],
      rules: ["102", "106", "186"],
    }),
    row({
      id: "off-duty",
      name: "Day off",
      forms: ["days? off", "off.duty"],
      short: `A day of Rest, Study or the shop instead of a lead. You have ${eco.offDutyPerAct} in each act: none before the act's first lead, and never two days running.`,
      page: ["Days off you don't use are gone when the act ends.", "Looking at one costs nothing. The day is used when you rest, upgrade or buy."],
    }),
    row({ id: "rest", forms: ["Rest(?! of)"], short: `A day off that heals ${REST} of your full HP.`, page: [`With ${eco.maxHp} HP in all that is ${REST_HP}.`, "You never go above your full HP.", `It uses the day and one of your ${eco.offDutyPerAct} days off for the act.`] }),
    row({ id: "study", short: `A day off that upgrades ${eco.studyUpgrades} cards.`, page: ["You choose which. Each card can be upgraded once.", "You can upgrade fewer and stop.", `It uses the day and one of your ${eco.offDutyPerAct} days off for the act.`] }),
    row({
      id: "fence",
      name: "Shop",
      forms: ["shop", "the Fence", "Fence"],
      short: `A day off at the pawnshop: ${eco.fence.cards} cards, ${eco.fence.relics} relics, a boss's relic and one card removal for sale.`,
      page: [
        `Cards cost $${eco.cardPrice.common}, $${eco.cardPrice.uncommon} or $${eco.cardPrice.rare} by how rare they are. One of them is half price.`,
        `Relics cost $${eco.relicPrice.common}, $${eco.relicPrice.uncommon} or $${eco.relicPrice.rare}. One more, a boss relic, costs $${eco.fence.counter}.`,
        "The goods are new after each visit where you buy something. If you only look, they stay.",
        "Buy as much as you can pay for in one visit.",
      ],
    }),
    row({
      id: "removal",
      name: "Card removal",
      kind: "term",
      glyph: "remove",
      canonical: "cardRemoval",
      forms: ["card removals?", "removals?", "remove a card"],
      short: `Pay the shop to take one card out of your deck for good. It costs $${eco.removal.base} the first time.`,
      page: [`Each removal in a run costs ${eco.removal.step} more than the last.`, "One card a visit.", "The shop won't take your last Attack.", "Fewer cards in your deck means you draw the ones you like more often."],
      rules: ["126", "127"],
    }),
    row({
      id: "relic",
      short: "A thing you keep for the rest of the run. What it says always works.",
      page: [`A hard case pays a choice of ${eco.eliteRelicOffer}.`, "The bosses of Acts 1 and 2 pay a choice of 3.", "You can leave them where they are.", "The shop sells them too."],
    }),
    row({
      id: "card-reward",
      name: "Card reward",
      kind: "term",
      forms: ["choose a card", "pick a card", "card rewards?"],
      short: `When a case closes you choose 1 of ${eco.offerSize} cards for your deck, or take none.`,
      page: [
        "Skip it if none of them helps. A smaller deck comes round faster.",
        `After an ordinary case each is common ${eco.offerOdds.normal.common / 100}% of the time, uncommon ${eco.offerOdds.normal.uncommon / 100}% and rare ${eco.offerOdds.normal.rare / 100}%.`,
        "After a hard case you choose 1 of 5, one of them a power and one of them rare.",
        "After the first two bosses you choose 1 of 3 rares.",
      ],
      rules: ["96", "100", "101", "123"],
    }),
    row({
      id: "elite",
      short: "A harder case, ringed in red on the map. It pays more, and a relic.",
      page: [`It pays ${pays("elite")}, a choice of ${eco.eliteRelicOffer} relics and a choice of 5 cards.`, "One of its last steps is to beat its man. Once those steps are open, the case closes when he is down for good, whatever the ones beside his still ask. A case that goes on without him says so.", "Clear the room before that and, most often, its last wave comes back.", `In ${ELITES_GROW.acts} he has more HP each day until day ${ELITES_GROW.until}. The lead's card shows what it has today and tomorrow.`, `Each act has 2 hard cases. On Hard it has ${eco.hard.elites}, and you must follow the first.`],
    }),
    row({ id: "boss", short: `The case on day ${eco.daysPerAct}. It ends the act.`, page: [`The bosses of Acts 1 and 2 pay ${pays("boss")}, a choice of 3 relics and a choice of 3 rare cards.`, "One of its last steps is to beat the boss. Once those steps are open, the case closes when he is down for good, whatever the ones beside his still ask. A case that goes on without him says so.", "Clear the room before that and, most often, its last wave comes back.", "Closing the last act's boss case wins the run."] }),
    row({ id: "cold-open", short: "The case on day 1 of an act. It is chosen for you.", page: ["It pays like any ordinary case.", `In Act 1 it is one of ${noir.content.acts[0].coldOpens.length}.`] }),
    row({ id: "follow-up", short: "A lead you get by closing another case.", page: [`It joins the map even when there are ${eco.leadCap} leads there already.`, "It stays open its full time from the day it comes."] }),
    row({ id: "hot-tip", short: "Brings a hard case tomorrow, for one day only.", page: ["Follow it that day or it is gone for the rest of the act.", `If the act has none left to come, it pays ${pays("normal")} instead.`] }),
    row({ id: "midpoint", short: "The act's big lead. It comes on day 4 and never goes cold.", page: [`You must follow it before the boss: by day ${LAST_FREE}, or day ${LAST_FREE - 1} in Act 2.`, "If you haven't by then, that day is taken for it."] }),
    row({ id: "late-case", short: `A set case on day ${LAST_FREE} of Act 2, the day before the boss.`, page: [`You have until day ${LAST_FREE - 1} to follow that act's leads.`, "You can't take a day off on it."] }),
    row({ id: "split-lead", short: "A lead you can follow two ways, each its own case. Follow one and the other is gone.", page: ["Its card shows both ways, each with the symbol it asks for most.", "They pay the same unless the card says so."] }),
    row({ id: "street-case", short: "A small case you walk into when there is no lead to follow and no day off to take.", page: ["Which one is luck.", "It pays like any ordinary case."] }),
    row({ id: "goes-cold", forms: ["goes cold", "go cold", "going cold", "gone cold"], short: "What a lead does after its last day. It comes off the map, comes back harder, or changes a later case.", page: ["The lead's card says which before you choose.", "The act's big lead on day 4 never goes cold.", "On Hard, leads go cold a day sooner."] }),
    row({ id: "vanishes", short: "A lead that goes cold and is simply gone.", page: ["Nothing else happens.", "A lead that would go sour too close to the boss vanishes instead."] }),
    row({ id: "sours", name: "Goes sour", forms: ["goes? sour", "sours?", "soured", "souring"], short: `A lead that comes back harder after its last day, for ${SOUR_DAYS} more days, or ${SOUR_DAYS_HARD} on Hard. It still pays its money and its relic, but offers fewer cards.`, page: ["Its biggest step asks for 1 more symbol, and its waves come a turn sooner.", `You have ${SOUR_FEWER} fewer cards to choose from when it closes.`, "If you leave it again it is gone."] }),
    row({ id: "consequence", name: "If it goes cold", forms: ["consequences?", "if it goes cold"], short: "Some leads, left alone, change a later case. The lead says how.", page: ["You can't follow the lead after that.", "What happened is written in your casebook."] }),
    row({ id: "flag", name: "Casebook", glyph: "casebook", forms: ["casebook", "flags?"], short: "What you have found out this run, the newest first.", page: ["Filling a step, closing a case, a full red track or a lead gone cold can add to it.", `An exhibit is in it too, such as ${FINDS}. ${exhibitSaid({})}`, "A lead that is changed by something in it shows the change before you choose.", "What somebody at the office promised you is in it too, open until it is kept, and your open leads."] }),
    row({ id: "kit", short: "The things you carry to the last boss: the book, and up to three more.", page: ["You keep one only in the last act.", "A lead that gives a piece shows it.", "Each piece helps you with one step of the last case.", "If you come with too few, some last cases make up the number for you."] }),
    row({ id: "piece", short: "One thing in the kit: the book, a bell, a candle, a chant or the chalk.", page: ["Each goes with a symbol: a bell with boot, a candle with lens, a chant with lips and the chalk with key.", "In the last case it is a step of its own, or you start that case with 1 symbol filled.", "You hold one of each kind.", "When the kit is full and a new kind comes, you choose which one stays behind."] }),
    row({
      id: "favor",
      name: "Owes you one",
      kind: "term",
      forms: ["owes? you one", "favors?"],
      short: "Somebody you helped, who will do one thing for you in a fight. Ask on your turn, for nothing.",
      page: [
        "Their names lie at the left of the fight. Press one to read what they do. Press it again to put it back.",
        "Asking takes no energy and none of your spend slots, and it doesn't count as a card you played.",
        "You can spend one on the case instead, as you spend a card. Each is worth 3 of the symbol beside the name.",
        "Asked or spent, they don't owe you any more.",
        `You can have ${FAVORS} at a time. When another person owes you one, you choose who to let go.`,
      ],
      rules: [],
    }),
    row({ id: "gold", short: `Money for the shop. You start with $${eco.startGold}.`, page: [`An ordinary case pays ${pays("normal")}, a hard one ${pays("elite")} and a boss ${pays("boss")}.`, "Beating an enemy pays nothing by itself.", "It buys cards, relics and a card removal at the shop.", "It also pays for what somebody sells at your door, and for a call to Opal Finch on the telephone."] }),
    row({ id: "rare-pity", name: "Rare cards", forms: ["rare pity"], short: "Every common card you are offered makes a rare one a little more likely next time.", page: [`Each adds ${eco.rarePity.perCommon / 100}% to the chance.`, "When a rare is offered it starts again.", "The shop's cards don't count."] }),
    row({
      id: "hard",
      short: "The harder way to play, chosen as you start a run.",
      page: [
        `Leads go cold a day sooner. Each act has ${eco.hard.elites} hard cases, and you must follow the first.`,
        "Waves come a turn sooner.",
        `In Act 1 hard cases and bosses have ${HARD_HP} more HP. From Act 2 on most of them have more than that, and in Act 3 so has almost everybody.`,
        "From Act 2 on enemies hit harder, and most steps ask for more symbols.",
        `From Act ${LAST_BLOWS} on, closing an ordinary case doesn't stop a swing that's coming. Closing a hard case or a boss's does.`,
        `After a case in Act 1 you heal ${eco.healAfterCase.hard}, not ${eco.healAfterCase.regular}.`,
        `Between acts you heal ${HARD_BETWEEN} of what you have lost.`,
        "A Hangover starts in your deck.",
        "Undo stops where you have seen something new. On Regular it goes back to the start of the case.",
        "It pays the same.",
      ],
    }),
    row({ id: "profile", short: "What the game remembers from one run to the next.", page: ["It chooses which scenes of the story you see.", "The cases you met last time wait at the back, so a new run opens on others.", "It never changes your cards or the odds."] }),
  ],
  questions: QUESTIONS,
  asks: {
    "t:rewrite": ["step asks for more", "why does the step ask for more now", "why did the last step suddenly want more"],
    "t:wild": ["joker", "any symbol", "wildcard"],
    "t:grit": ["strength", "more damage", "stronger", "power up"],
    "t:exposed": ["vulnerable", "takes more damage"],
    "t:shaken": ["weak", "weaken", "less damage"],
    "t:bleeding": ["poison", "bleed", "damage over time"],
    "t:drunk": ["alcohol", "sober", "intoxicated", "too drunk", "drinking"],
    "t:drink": ["booze", "whiskey", "liquor", "refuse a drink"],
    "t:miss": ["missing", "no damage", "whiff", "why did my attack do nothing"],
    "t:dead-symbols": ["dead symbols", "dead cards", "symbols gone", "symbols missing", "blank card", "no symbols"],
    "t:block": ["shield", "armor", "armour", "defend", "defense", "defence", "protect"],
    "t:exhaust": ["one use", "used up", "removed from the fight"],
    "t:once-a-turn": ["play it again", "why can't I draw it again"],
    "t:both": ["play and spend", "play and spend the same card"],
    "t:pocket": ["retain", "keep a card", "hold a card"],
    "t:paired": ["pairing", "combo", "next to each other", "adjacent"],
    "t:scry": ["look at the top", "reorder", "see the next cards", "peek"],
    "t:deck": ["all my cards", "deck size", "how many cards do I have"],
    "t:draw-pile": ["shuffle", "reshuffle", "run out of cards"],
    "t:discard-pile": ["graveyard", "used cards"],
    "t:upgrade": ["better card", "improve", "plus version", "smith"],
    "t:junk": ["curse", "useless card", "unplayable"],
    "t:habit": ["power card", "stays in play", "permanent"],
    "t:energy": ["numbers on the cards", "number on a card", "how many cards can I play", "how many cards can I play per turn", "more energy", "how do I get more energy", "mana", "cost", "action points"],
    "t:hp": ["health", "heal", "healing", "life", "die"],
    "t:undo": ["take back", "go back", "undo a card", "restart the fight", "try again"],
    "t:turn": ["turn order", "order of events", "end my turn"],
    "t:enemy-turn": ["what happens when I end my turn", "what happens after END TURN", "when do enemies act", "who acts first"],
    "t:spend": ["clip", "clipping", "clip a card", "pitch", "pitching", "pitch a card", "slot", "use symbols", "put symbols on the case", "solve", "solving"],
    "t:spent": ["what does Spent mean", "text after Spent"],
    "t:spend-limit": ["how many cards can I spend", "more slots", "slots"],
    "t:hunch": ["four different symbols", "all five symbols", "bonus wild"],
    "t:floor": ["nothing fits", "useless symbols", "free wild"],
    "t:case": ["fight", "encounter", "mission", "how do I win", "win a fight", "solve a case", "solving a case", "battle"],
    "t:step": ["steps at the top", "what are the steps at the top", "objective", "goal", "box", "clue"],
    "t:beat": ["next steps", "plus sign", "together", "arrow"],
    "t:held": ["wait for the next step", "leftover symbols", "extra symbols", "wasted symbols"],
    "t:optional-step": ["side objective", "bonus step", "side goal"],
    "t:passed": ["kill everyone", "kill all", "clear the room", "kill all enemies"],
    "t:intent": ["red box", "number over his head", "hit me for more", "hit harder", "enemy attack", "what will it do", "next move", "icon over their head", "telegraph"],
    "t:scene": ["room", "fire", "water", "background", "environment"],
    "t:arrives": ["reinforcements", "spawn", "new enemies", "summon"],
    "t:wave": ["reinforcements", "more enemies"],
    "t:incoming": ["damage taken", "heart number", "how much will I lose"],
    "t:rival": ["rival", "the rival", "rival's meter", "meter", "red boxes", "red bar", "timer", "countdown"],
    "t:lead": ["symbol on a lead", "what does the symbol on a lead mean", "picture on a lead", "what does the lips picture on a lead mean", "map", "choose a case", "mission board"],
    "t:goes-cold": ["expire", "expires", "deadline", "disappear", "last day"],
    "t:sours": ["came back harder"],
    "t:off-duty": ["break", "camp", "campfire", "rest site"],
    "t:fence": ["the Fence", "fence", "store", "buy", "sell", "merchant", "pawnshop", "prices"],
    "t:removal": ["delete a card", "get rid of a card", "thin my deck", "remove a card from my deck", "remove cards"],
    "t:relic": ["artifact", "trophy", "item", "passive"],
    "t:card-reward": ["should I skip a card", "should I take a card every time", "skip a card", "new card", "reward", "rewards"],
    "t:elite": ["elite", "elite case", "elite fight", "red ring", "red circle", "harder fight"],
    "t:boss": ["final fight", "end of the act"],
    "t:hard": ["difficulty", "ascension", "harder", "hard mode"],
    "t:gold": ["gold", "cash", "dollars"],
    "t:flee": ["run away", "ran away", "escaped", "got away"],
    "t:profile": ["save", "saved", "continue", "quit", "come back later"],
    "t:stop-move": ["dashed slot", "symbol beside an enemy", "coin beside an enemy", "pay an enemy", "bribe"],
    "t:odd-rule": ["special rule", "yellow paper", "picture beside the steps"],
    "t:flag": ["notes", "what I learned", "consequence"],
    // An enemy by the short of his name. Strand and Sabo are left out: each is the name of somebody who can owe you one.
    "e:sewer_rat": ["rat", "rats"],
    "e:jungle_buzzard": ["buzzard"],
    "e:yard_bull": ["bull"],
    "e:big_sal": ["sal"],
    "e:mr_plumb": ["plumb"],
    "e:mr_osgood": ["osgood"],
    "e:arne_skog": ["skog", "arne"],
    "e:flatfoot": ["flatfoot"],
    "e:precinct_dick": ["dick"],
    "e:pale_crawler_act2": ["crawler"],
    "e:coyle": ["coyle"],
    "e:gus": ["gus", "bricklayer"],
    "e:benny_lusk": ["benny", "lusk"],
    "e:mayor_hale": ["hale", "the mayor"],
    "e:alderman_fitch": ["fitch"],
    "e:honest_abe_zucker": ["zucker", "abe"],
    "e:miss_vera_toole": ["vera", "toole"],
    "e:lonnie_pike": ["lonnie", "pike"],
    "e:agnes_bloor": ["agnes", "bloor"],
    "e:mr_pope": ["pope"],
    "e:halfhand_rusk": ["rusk", "halfhand"],
    "e:ashworth": ["ashworth"],
    "e:ashworths_reflection": ["reflection"],
    "e:vail": ["vail", "honoria"],
    "e:penhallow": ["recorder"],
    "e:amos_crale": ["crale"],
  },
  // People he knows from the acts before, as no enemy of his.
  unsaid: ["e:lt_strand", "e:nell_asleep", "e:doc_asleep", "e:rosa_asleep", "e:tuesday_asleep", "e:ida_asleep", "e:old_tuesday", "e:ashworth_in_the_chair"],
};
