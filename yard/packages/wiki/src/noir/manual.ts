// Her Mark's manual (BRIEF 1.7; bible part 3 section 3): what a first-time player, or a model newcomer, reads before
// playing. Its opening, its layout of the bible's rules into chapters and its section lines are the first game's own;
// the parts every game's manual shares (the card, relic, enemy and glossary sections, the Markdown) are manual.ts's.
// Every mechanic is a numbered rule quoted from the rules data, card and relic text is the engine's, enemy sentences
// are behaviour.ts's (checked by the wiki build against simulated fights). The few words written here only say what a
// section covers, never how a mechanic works.
//
// It holds no case walkthroughs and nothing from Acts 2 and 3: no case pages, no flags, no Act 3 enemies.
//
// Cut to stay under 12,000 words (owner, 2026-12-03: "Aim for under 12,000 words; say what you cut"): the worked
// examples, the case pages, the flags and the checks report stay on the site; enemy intents are not listed apart from
// the behaviour sentences that name them; cards lose their archetype column; the glossary gives each term its defining
// rule only, not the rules that use it; and, for the doubled pool (2026-12-20), cards lose their text and upgrade, which
// the card and its wiki page give. For the bill's rules (2026-12-03): terms one rule defines share one glossary
// entry; the Order of play section drops its *(Order)* marks; the start drops "Each turn", which the brief gives, and
// says less about the wiki; two section openings say less. For the merge with the longer rule 155 (2026-12-03): a
// glossary term that names a section (Hunch, Floor, Scry, Window) points to it instead of quoting its rule. For
// encounter v2 (2026-12-04): its rules read as one chapter whose title names Waves, Passing by fighting and
// Bystanders, and the case track's names Beats, so those four glossary entries point there too; retired rules, kept
// only for their numbers, are not printed. For the maintainer's rulings 9 to 15 (2026-12-04): a glossary term whose
// rule runs past 40 words points to the section that quotes it. For rule 54's just in (2026-12-06): the opening no
// longer says that the wiki plays the rules through as worked examples. For rule 182's bound (Her Mark 4a,
// 2026-12-09): the Act 1 enemies' opening says less. For rules 41 and 187 (the hot tip) and the seam's 101, 107, 133
// and 186 (Her Mark 4a, 2026-12-09): a glossary term its own rule names in bold, in a line past 20 words, points to
// that rule.

import { jobPayText, jobSays, sellsWords } from "@yard/core";
import type { Manual, ManualBlock, ManualSection } from "../manual.ts";
import { cardsSection, enemiesSection, glossarySection, relicsSection, rulesInForce, scenesSection } from "../manual.ts";
import type { Model } from "../model.ts";
import type { Rule } from "../rules.ts";

type Topic = "cards" | "turn" | "case" | "waves" | "spending" | "hunch" | "drink" | "window" | "enemies" | "damage" | "encounters" | "days" | "rewards" | "difficulty" | "random";

/** Where each bible section's rules go by default. */
const SECTION_TOPIC: Readonly<Record<string, Topic>> = {
  "2.1": "cards",
  "2.2": "turn",
  "2.3": "spending",
  "2.4": "case",
  "2.5": "enemies",
  "2.6": "damage",
  "2.7": "drink",
  "2.8": "window",
  "2.9": "window",
  "2.10": "encounters",
  "2.11": "days",
  "2.12": "rewards",
  "2.13": "random",
  "2.14": "difficulty",
  "2.15": "case",
};

/**
 * Encounter v2's rules (2026-12-04), read together as the encounter's chapter: the opening line, the waves, the tell,
 * the cleared room, passing by fighting, an elite's last wave again, and the bystanders. The owner: "Maybe around turn
 * 5, more or harder enemies show up. If you beat them you don't get anything extra but you can pass just by fighting."
 */
const WAVE_RULES: readonly number[] = [175, 176, 177, 178, 179, 180, 181, 182, 184];

/** Rules read better beside another section's: Hunch and the Floor apart from spending, the waves together, story support where it acts. */
function topicOf(r: Rule): Topic {
  if (r.n === 26 || r.n === 29) return "hunch";
  if (WAVE_RULES.includes(r.n)) return "waves";
  if (r.section === "2.15") {
    if (/\bprofile\b|\bseed\b/.test(r.text)) return "random";
    if ([143, 144, 146].includes(r.n)) return "enemies";
    if ([145, 147, 148, 149].includes(r.n) || /\blead\b/.test(r.text)) return "days";
  }
  return SECTION_TOPIC[r.section] ?? "encounters";
}

/** The kinds of lead: what each pays in Act 1 in place of its case, and what else it changes. */
function jobsBlocks(model: Model): ManualBlock[] {
  const { game } = model;
  const kinds = Object.values(game.content.jobs?.kinds ?? {});
  return [
    { kind: "p", text: "Most leads come as one of these, stamped on their picture. The board never shows two of a kind while it has another to show." },
    { kind: "table", head: ["Kind", "Pays in Act 1", "And"], rows: kinds.map((k) => [k.name, jobPayText(game, k.id, 1) ?? (k.id === game.content.jobs!.hard ? "what a hard case pays" : "what its case pays"), jobSays(game, k.id, 1)]) },
  ];
}

/** Who calls at the office of a morning. His answers, their prices and what comes of them stand on the screen he comes on. */
function callersBlocks(model: Model): ManualBlock[] {
  const { days, list } = model.game.content.callers ?? { days: [], list: [] };
  const names = list.filter((c) => c.on === undefined && c.act === 1).map((c) => c.name);
  return [{ kind: "p", text: `On the mornings of days ${days.join(" and ")} of Act 1 somebody is in the office: two of ${names.length}, those your last run met coming last. You answer before you pick a lead, and it takes no day. Some answers come back in a later act.` }];
}

/** Who stands at the office door with one thing to sell, and what he wants for it. */
function doorBlocks(model: Model): ManualBlock[] {
  const { game } = model;
  const door = game.content.door;
  if (door === undefined) return [];
  const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
  const rows = door.list.map((d) => {
    const { sells, price } = sellsWords(game, d);
    return [d.name, `${capital(sells)}${d.acts === undefined ? "" : ` (Acts ${d.acts.join(" and ")})`}`, price];
  });
  return [
    { kind: "p", text: "On the other mornings somebody is at the office door with one thing to sell. You need not answer, buying takes no day, and he is gone when the day is." },
    { kind: "table", head: ["At the door", "Sells", "For"], rows },
  ];
}

/** Her Mark's manual, from the model. */
export function noirManual(model: Model): Manual {
  const eco = model.game.content.economy;
  const tuning = model.game.content.tuning;
  const byTopic = new Map<Topic, Rule[]>();
  // A retired rule keeps its number only so later numbers do not move; it tells a player nothing (2026-12-04).
  for (const r of rulesInForce(model)) byTopic.set(topicOf(r), [...(byTopic.get(topicOf(r)) ?? []), r]);
  const rules = (t: Topic): ManualBlock => ({ kind: "rules", rules: byTopic.get(t) ?? [] });
  const starter = model.game.content.starterDeck.map((id) => model.game.content.cards[id]?.name ?? id);
  const counts = new Map<string, number>();
  for (const n of starter) counts.set(n, (counts.get(n) ?? 0) + 1);
  const deckText = [...counts].map(([n, k]) => (k === 1 ? n : `${k} ${n}`)).join(", ");
  const hardJunk = model.game.content.cards[model.game.content.hardJunk]?.name ?? "Hangover";
  const acts = model.game.content.acts.map((a) => a.act);
  // Twelve of fifteen newcomers read rule 102's three acts and played on for acts the build does not have (tier 2 pilot 1, missing information 1).
  const lastAct = Math.max(...acts);
  const buildActs: [string, string][] =
    acts.length === 3 ? [] : [["This build", `${acts.length === 1 ? `Act ${lastAct} only` : `Acts ${acts.join(" and ")} only`}: the run is won when you close the Act ${lastAct} boss's case. The rules are written for all three acts (rule 102).`]];

  const sections: ManualSection[] = [
    {
      id: "start",
      title: "Before you start",
      blocks: [
        {
          kind: "p",
          text: `You play Augie Sloane, an ex-cop working as a detective. In each case, enemies and the room itself act against you while you fill the case's steps with the symbols on your cards. The numbered rules below are the whole game.`,
        },
        {
          kind: "p",
          text: `**The game in brief.** Each turn you draw ${tuning.draw} cards into a row and have ${eco.energy} energy (rule 13). Play cards for their text, paying their cost (rule 15). As your turn ends you may spend up to ${tuning.spendLimit} cards left in your hand: a spent card puts its symbols on the case instead (rules 10, 22). Every encounter has a case, steps in beats filled one after another; it ends the moment its last step fills, or when you beat an ordinary case's last wave (rules 30, 39, 181). Enemies and the Scene show what they will do, then act after your turn (rules 46, 49, 51). Your HP carries from case to case; at 0 the run is lost (rules 98, 99).`,
        },
        {
          kind: "terms",
          items: [
            ["You start with", `${eco.maxHp} HP (also your maximum), ${eco.startGold} gold and ${starter.length} cards: ${deckText}. On Hard the deck also holds ${hardJunk}.`],
            // The brief above gives the turn's energy, draw and spends (2026-12-03: cut to stay under 12,000 words); the hand's
            // cap and the act's days are rules 18, 106 and 109, quoted in their sections (the join, 2026-12-07, likewise).
            ...buildActs,
          ],
        },
      ],
    },
    { id: "cards-and-symbols", title: "Cards and symbols", blocks: [rules("cards")] },
    { id: "turn", title: "How a turn goes", blocks: [rules("turn")] },
    // Titles that name a term send its glossary entry here instead of quoting its rule again (2026-12-04, to stay under 12,000 words).
    { id: "case", title: "The case track and its beats", blocks: [{ kind: "p", text: "Every encounter is a case: steps you fill to close it." }, rules("case")] },
    { id: "waves", title: "Waves, passing by fighting and bystanders", blocks: [{ kind: "p", text: "When enemies come in, and the other way a case ends." }, rules("waves")] },
    { id: "spending", title: "Spending and the spend limit", blocks: [rules("spending")] },
    { id: "hunch-and-floor", title: "Hunch and the Floor", blocks: [{ kind: "p", text: "Two rules give you wild symbols when you spend." }, rules("hunch")] },
    // Ruling 26 (2026-12-04): "Cards drawn during a turn come clean, and the screen says so", here as on the screen.
    { id: "drinking", title: "Drinking", blocks: [{ kind: "p", text: "Only the hand you draw as your turn starts is rolled; a card you draw later in the turn comes clean." }, rules("drink")] },
    { id: "window-and-pairs", title: "Scry, the window and pairs", blocks: [rules("window")] },
    { id: "enemies", title: "Enemies, the Scene and rivals", blocks: [rules("enemies")] },
    { id: "damage-and-statuses", title: "Damage and statuses", blocks: [rules("damage")] },
    {
      id: "the-run",
      title: "The run",
      blocks: [
        { kind: "h3", text: "Encounters and what closing a case gives" },
        rules("encounters"),
        { kind: "h3", text: "Days and leads" },
        rules("days"),
        { kind: "h3", text: "Kinds of lead" },
        ...jobsBlocks(model),
        { kind: "h3", text: "Who calls at the office" },
        ...callersBlocks(model),
        ...doorBlocks(model),
        { kind: "h3", text: "Rewards, the shop and upgrades" },
        rules("rewards"),
        { kind: "h3", text: "Difficulty" },
        rules("difficulty"),
        { kind: "h3", text: "Randomness and your profile" },
        rules("random"),
      ],
    },
    // Cut to stay under 12,000 words with the doubled pool (2026-12-20): each card's text and upgrade. A row was 27 words
    // with them and is 6 without; at the doubled pool's 212 cards the table alone was about 6,300 words, and the manual
    // about 15,700. The card and its wiki page give both.
    cardsSection(model, " Cards are the same on Regular and Hard. Each card's text and upgrade are on the card and on its wiki page.", false),
    relicsSection(model, " Boss relics are offered after a boss; shop relics are sold only at the shop."),
    // Cut to "with rough odds where it is random" and "Numbers are before statuses" (Her Mark 4a, 2026-12-09, to stay under
    // 12,000 words with rule 182's bound): rule 47, quoted above, says the screen shows the hit as it will land.
    // Act 1 has twice the people it had, and with what each does the manual was 12,431 words: only the hard cases' and the
    // boss say it here (the owner's 12,000, 2026-12-03).
    enemiesSection(model, "What a hard case's people and the boss do, with rough odds where it is random. Everybody shows his next move over his head, and his wiki page has them all. Numbers are before statuses (rule 47); Hard HP is given where it differs (rule 137).", false),
    // Rule 48 puts each Scene's pattern on its wiki page, which a newcomer reading only the manual never sees (tier 2
    // pilot 1, missing information 12). "with the case it is in" cut (B1, 2026-12-04, to stay under 12,000 words): the
    // table's Case column says it.
    scenesSection(model, "What each Act 1 Scene does (rule 48). A Scene not listed does nothing.", "Case"),
    glossarySection(model),
  ];

  return {
    title: "Harrow, 1931: the manual",
    lede: "How to play, every rule, every card, relic and Act 1 enemy. No strategy and no spoilers past Act 1.",
    sections,
  };
}
