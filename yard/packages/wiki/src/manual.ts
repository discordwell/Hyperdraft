// The manual (BRIEF 1.7; bible part 3 section 3): what a first-time player, or
// a model newcomer, reads before playing. One document built from the same
// model as the site: every mechanic is a numbered rule quoted from the rules
// data, card and relic text is the engine's, enemy sentences are behaviour.ts's
// (checked by the wiki build against simulated fights). The few words written
// here only say what a section covers, never how a mechanic works.
//
// It holds no case walkthroughs and nothing from Acts 2 and 3: no case pages,
// no flags, no Act 3 enemies. The doc is data, rendered as Markdown here and as
// HTML by the site (site/pages.ts manualPage), so the two never differ.
//
// Cut to stay under 12,000 words (owner, 2026-12-03: "Aim for under 12,000
// words; say what you cut"): the worked examples, the case pages, the flags
// and the checks report stay on the site; enemy intents are not listed apart
// from the behaviour sentences that name them; cards lose their archetype
// column; the glossary gives each term its defining rule only, not the rules
// that use it. For the bill's rules (2026-12-03): terms one rule defines
// share one glossary entry; the Order of play section drops its *(Order)*
// marks; the start drops "Each turn", which the brief gives, and says less
// about the wiki; two section openings say less. For the merge with the
// longer rule 155 (2026-12-03): a glossary term that names a section (Hunch,
// Floor, Scry, Window) points to it instead of quoting its rule. For encounter
// v2 (2026-12-04): its rules read as one chapter whose title names Waves,
// Passing by fighting and Bystanders, and the case track's names Beats, so
// those four glossary entries point there too; retired rules, kept only for
// their numbers, are not printed. For the maintainer's rulings 9 to 15
// (2026-12-04): a glossary term whose rule runs past 40 words points to the
// section that quotes it. For rule 54's just in (2026-12-06): the opening no longer says that the wiki plays the
// rules through as worked examples.

import type { Rarity } from "@yard/core";
import { plainSentence } from "./behaviour.ts";
import type { CardFacts, EnemyFacts, Model } from "./model.ts";
import type { CaseFacts } from "./cases.ts";
import { RARITY_ORDER } from "./model.ts";
import type { Rule } from "./rules.ts";

export type ManualBlock =
  | { readonly kind: "p"; readonly text: string }
  /** Numbered rules, quoted from the rules data. `unmarked`: no *(Order)* mark, in a list of timing rules only. */
  | { readonly kind: "rules"; readonly rules: readonly Rule[]; readonly unmarked?: true }
  | { readonly kind: "table"; readonly head: readonly string[]; readonly rows: readonly (readonly string[])[] }
  /** A definition list: [term, definition]. */
  | { readonly kind: "terms"; readonly items: readonly (readonly [string, string])[] }
  | { readonly kind: "h3"; readonly text: string };

export type ManualSection = { readonly id: string; readonly title: string; readonly blocks: readonly ManualBlock[] };

export type Manual = { readonly title: string; readonly lede: string; readonly sections: readonly ManualSection[] };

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

const plain = (s: string) => s.replace(/\*\*/g, "");
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function symbolsText(syms: readonly string[]): string {
  return syms.length === 0 ? "none" : syms.join(", ");
}

function cardRows(model: Model, rarity: Rarity): string[][] {
  return model.cards
    .filter((c) => c.def.rarity === rarity)
    .sort((a, b) => a.def.name.localeCompare(b.def.name))
    .map((c: CardFacts) => {
      const cost = c.cost === null ? "–" : c.upgradedCost !== c.cost ? `${c.cost} (${c.upgradedCost})` : String(c.cost);
      const up = c.upgraded === null ? "no upgrade" : c.upgraded === c.text ? "same text" : c.upgraded;
      return [c.def.name, c.typeName, cost, symbolsText(c.symbols), c.text, up];
    });
}

/** An Act 1 case whose Scene does something, as a row: Scene, case, what it does (rule 48). */
function sceneRow(c: CaseFacts): string[] | null {
  const b = c.scene.behaviour;
  if (b === null) return null;
  const said = b.sentences.map(plainSentence).join(" ");
  return /^On every turn it does nothing\.?$|^It does nothing\.?$/.test(said) ? null : [c.scene.name, c.def.name, said];
}

function enemyRow(e: EnemyFacts): string[] {
  const hard = e.hpHard.map((h) => h.hp).filter((hp, i, all) => all.indexOf(hp) === i);
  const hp = hard.length === 1 && hard[0] === e.hpRegular ? String(e.hpRegular) : `${e.hpRegular} (Hard ${hard.join(" or ")})`;
  return [e.def.name, cap(e.def.role), hp, e.behaviour.sentences.map(plainSentence).join(" ")];
}

/** The manual, from the model. */
export function buildManual(model: Model): Manual {
  const book = model.book;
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
          text: `You play a detective in Harrow, 1931. In each case, enemies and the room itself act against you while you fill the case's steps with the symbols on your cards. The numbered rules below are the game's own.`,
        },
        {
          kind: "p",
          text: `**The game in brief.** Each turn you draw ${tuning.draw} cards into a row and have ${eco.energy} energy (rule 13). You play cards for what their text says, paying their energy cost (rule 15). When you end your turn you may spend up to ${tuning.spendLimit} of the cards left in your hand: a spent card puts its symbols on the case instead of doing what its text says (rules 10, 22). Every encounter has a case, steps in beats filled one after another, and it ends the moment its last step fills, or when you beat an ordinary case's last wave (rules 30, 39, 181). Enemies and the Scene show what they will do before they do it (rules 46, 49), and act after you end your turn (rule 51). Your HP carries from case to case, and the run is lost when it reaches 0 (rules 98, 99).`,
        },
        {
          kind: "terms",
          items: [
            ["You start with", `${eco.maxHp} HP (also your maximum), ${eco.startGold} gold and ${starter.length} cards: ${deckText}. On Hard the deck also holds ${hardJunk}.`],
            // The brief above gives the turn's energy, draw and spends (2026-12-03: cut to stay under 12,000 words).
            ["Your hand", `At most ${eco.handCap} cards (rule 18).`],
            ["Each act", `${eco.daysPerAct} days, at most ${eco.offDutyPerAct} of them off duty.`],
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
    { id: "drinking", title: "Drinking", blocks: [{ kind: "p", text: "Only the hand you draw as your turn starts is marked; a card you draw later in the turn comes clean." }, rules("drink")] },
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
        { kind: "h3", text: "Rewards, the Fence and upgrades" },
        rules("rewards"),
        { kind: "h3", text: "Difficulty" },
        rules("difficulty"),
        { kind: "h3", text: "Randomness and your profile" },
        rules("random"),
      ],
    },
    {
      id: "order-of-play",
      title: "Order of play",
      blocks: [{ kind: "p", text: "The timing rules again, in one place: what happens first." }, { kind: "rules", rules: rulesInForce(model).filter((r) => r.order), unmarked: true }],
    },
  ];

  const cardBlocks: ManualBlock[] = [
    { kind: "p", text: `${model.cards.length} cards. Cost is in energy, with the upgraded cost in brackets where it changes. Cards are the same on Regular and Hard.` },
  ];
  for (const rarity of RARITY_ORDER) {
    const rows = cardRows(model, rarity as Rarity);
    if (rows.length === 0) continue;
    cardBlocks.push({ kind: "h3", text: `${cap(rarity)} cards` }, { kind: "table", head: ["Card", "Type", "Cost", "Symbols", "Text", "Upgraded"], rows });
  }
  sections.push({ id: "cards", title: "Cards", blocks: cardBlocks });

  const relics = [...model.relics].sort((a, b) => RARITY_ORDER.indexOf(a.def.rarity) - RARITY_ORDER.indexOf(b.def.rarity) || a.def.name.localeCompare(b.def.name));
  sections.push({
    id: "relics",
    title: "Relics",
    blocks: [
      { kind: "p", text: `${model.relics.length} relics. Boss relics are offered after a boss; Fence relics are sold only at the Fence.` },
      { kind: "table", head: ["Relic", "Rarity", "Text"], rows: relics.map((r) => [r.def.name, cap(r.def.rarity), r.text]) },
    ],
  });

  const act1 = model.enemies.filter((e) => e.def.acts.includes(1)).sort((a, b) => a.def.name.localeCompare(b.def.name));
  sections.push({
    id: "enemies-act-1",
    title: "Act 1 enemies",
    blocks: [
      {
        kind: "p",
        text: "What each enemy does, exactly where it is fixed and in rough odds where it is random. An intent's number is printed before statuses; in a fight the screen shows the hit as it will land (rule 47). Hard HP is given where it differs (rule 137).",
      },
      { kind: "table", head: ["Enemy", "Role", "HP", "What it does"], rows: act1.map(enemyRow) },
    ],
  });

  // Rule 48 puts each Scene's pattern on its wiki page, which a newcomer reading only the manual never sees (tier 2 pilot 1, missing information 12).
  const scenes = model.cases
    .filter((c) => c.def.act === 1)
    .map(sceneRow)
    .filter((r): r is string[] => r !== null)
    .sort((a, b) => a[0]!.localeCompare(b[0]!) || a[1]!.localeCompare(b[1]!));
  sections.push({
    id: "scenes-act-1",
    title: "Act 1 Scenes",
    blocks: [
      // "with the case it is in" cut (B1, 2026-12-04, to stay under 12,000 words): the table's Case column says it.
      { kind: "p", text: "What each Act 1 Scene does (rule 48). A Scene not listed does nothing." },
      { kind: "table", head: ["Scene", "Case", "What it does"], rows: scenes },
    ],
  });

  sections.push({
    id: "glossary",
    title: "Glossary",
    blocks: [
      {
        kind: "terms",
        // Terms one rule defines together ("Rest", "Study", "Fence") share one entry, so the rule is quoted once (2026-12-03, to stay under 12,000 words).
        items: glossaryGroups(model.terms, book.rules).map(({ names, bold, def }) => {
          if (def === undefined) return [names.join(", "), ""] as const;
          // A term that names the section quoting its rule points there (2026-12-03, to stay under 12,000 words).
          const home = sections.find((s) => names.some((n) => new RegExp(`\\b${escapeRe(n)}\\b`, "i").test(s.title)) && s.blocks.some((b) => b.kind === "rules" && b.rules.includes(def)));
          if (home !== undefined) return [names.join(", "), `Rule ${def.n}, under ${home.title}.`] as const;
          // A rule of more than 40 words is quoted once, in its section, and its term points there (2026-12-04, game2-rules:
          // the held symbols and the Floor's spend limit, to stay under 12,000 words).
          const quoted = sections.find((s) => s.blocks.some((b) => b.kind === "rules" && b.rules.includes(def)));
          if (quoted !== undefined && wordCount(plain(def.text)) > 40) return [names.join(", "), `Rule ${def.n}, under ${quoted.title}.`] as const;
          // "**Both:** when you play..." reads "Both: when you play..." under the term, so the term is not said twice.
          const text = plain(def.text).replace(new RegExp(`^${escapeRe(bold)}: `), "");
          return [names.join(", "), `${cap(text)} (rule ${def.n})`] as const;
        }),
      },
    ],
  });

  return {
    title: "Harrow, 1931: the manual",
    lede: "How to play, every rule, every card, relic and Act 1 enemy. No strategy and no spoilers past Act 1.",
    sections,
  };
}

/** The glossary's entries: terms with the same defining rule joined, in the order of their first term. */
function glossaryGroups(terms: Model["terms"], rules: readonly Rule[]): { names: string[]; bold: string; def: Rule | undefined }[] {
  const out: { names: string[]; bold: string; def: Rule | undefined }[] = [];
  for (const t of terms) {
    const def = rules.find((r) => r.n === t.definedBy[0]);
    const same = def === undefined ? undefined : out.find((g) => g.def === def);
    if (same !== undefined) same.names.push(t.name);
    else out.push({ names: [t.name], bold: t.bold, def });
  }
  return out;
}

/** The rules a player plays by: every numbered rule but the retired ones (no-example.json's "retired"). */
export function rulesInForce(model: Model): Rule[] {
  return model.book.rules.filter((r) => model.noExample.get(r.n)?.kind !== "retired");
}

/** Rules in force the manual places in no topic section; empty when every one is in the manual. */
export function rulesLeftOut(manual: Manual, model: Model): number[] {
  const placed = new Set<number>();
  for (const s of manual.sections) {
    if (s.id === "order-of-play") continue;
    for (const b of s.blocks) if (b.kind === "rules") for (const r of b.rules) placed.add(r.n);
  }
  return rulesInForce(model).map((r) => r.n).filter((n) => !placed.has(n));
}

/** Act 2 and Act 3 names the manual must not print: their cases and enemies met nowhere else. */
/** The names laterActNames gives that the manual mentions; a card's or relic's name may hold one (Bootlegger's Truck holds Act 2's Bootlegger), which is no mention. */
export function laterActMentions(model: Model, md: string): string[] {
  const plain = [...Object.values(model.game.content.cards), ...Object.values(model.game.content.relics)].reduce((t, x) => t.split(x.name).join(""), md);
  return laterActNames(model).filter((n) => plain.includes(n));
}

export function laterActNames(model: Model): string[] {
  const names = new Set<string>();
  for (const e of model.enemies) if (!e.def.acts.includes(1)) names.add(e.def.name);
  // A later act's street case keeps its Act 1 shape's name (Rats in the Coal Cellar is both acts'), which is no spoiler.
  const act1 = new Set(Object.values(model.game.content.cases).filter((c) => c.act === 1).map((c) => c.name));
  for (const c of Object.values(model.game.content.cases)) if (c.act !== 1 && !act1.has(c.name)) names.add(c.name);
  return [...names];
}

function mdCell(s: string): string {
  return s.replace(/\|/g, "\\|").replace(/\n/g, " ");
}

export function manualMarkdown(manual: Manual): string {
  const out: string[] = [`# ${manual.title}`, "", manual.lede, "", "## Contents", ""];
  for (const s of manual.sections) out.push(`- [${s.title}](#${s.id})`);
  out.push("");
  for (const s of manual.sections) {
    out.push(`<a id="${s.id}"></a>`, "", `## ${s.title}`, "");
    for (const b of s.blocks) {
      switch (b.kind) {
        case "p":
          out.push(b.text, "");
          break;
        case "h3":
          out.push(`### ${b.text}`, "");
          break;
        case "rules":
          // A bullet per rule, numbered in bold: a Markdown ordered list would renumber 151 after 11.
          for (const r of b.rules) out.push(`- **${r.n}.** ${r.order && b.unmarked !== true ? "*(Order)* " : ""}${r.text}`);
          out.push("");
          break;
        case "terms":
          for (const [t, d] of b.items) out.push(`- **${t}:** ${d}`);
          out.push("");
          break;
        case "table":
          out.push(`| ${b.head.join(" | ")} |`, `|${b.head.map(() => "---").join("|")}|`);
          for (const row of b.rows) out.push(`| ${row.map(mdCell).join(" | ")} |`);
          out.push("");
          break;
      }
    }
  }
  return `${out.join("\n").replace(/\n{3,}/g, "\n\n").trim()}\n`;
}

/** Words as a reader counts them: Markdown marks and table rules are not words. */
export function wordCount(markdown: string): number {
  return markdown
    .replace(/<[^>]+>/g, " ")
    .replace(/\|?-{3,}\|?/g, " ")
    .replace(/[#*|()[\]]/g, " ")
    .split(/\s+/)
    .filter((w) => /[A-Za-z0-9]/.test(w)).length;
}

