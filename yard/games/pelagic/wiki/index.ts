// The wiki's data for Pelagic, on what the pack declares (packages/wiki/src/pack.ts `packWiki`): its cards, keepsakes, foes
// and fights from the pack, its rules from the fall's own list, its words from content/terms.ts. This module adds what only
// a person writes: how to play for one who knows Magic and Slay the Spire, the run between fights (./run.ts), and what a
// foe's page says (./foes.ts). The questions a page answers are ./questions.ts and ./cards.ts, given with
// the words.
//
// The manual and the page of the run name nobody met past Act 1. The manual leaves out the cards nobody is offered: who
// comes to the whale, and kin that turn up as cards.

import { mechFoeBody } from "../../../packages/core/src/index.ts";
import type { CardFacts, Model } from "../../../packages/wiki/src/model.ts";
import type { Manual, ManualSection } from "../../../packages/wiki/src/manual.ts";
import { packManual } from "../../../packages/wiki/src/manual.ts";
import type { PackWikiData } from "../../../packages/wiki/src/pack.ts";
import { packBook } from "../../../packages/wiki/src/pack.ts";
import { CREDITS } from "../client/credits.ts";
import { game } from "../content/index.ts";
import { cardOf } from "../mechanics/fall/data.ts";
import { FALL } from "../mechanics/types.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { fallCardHead, fallCardText, frenzyIsThrough, numberWord } from "../mechanics/fall/words.ts";
import { enemyParts, foe } from "./foes.ts";
import { LOOK } from "./look.ts";
import { caseParts, pays, runParts } from "./run.ts";

const SECTION_TITLES: Readonly<Record<string, string>> = { [FALL]: "The rules" };

const numberOf: ReadonlyMap<string, number> = new Map(packBook(game, SECTION_TITLES).rules.flatMap((r) => (r.id === undefined ? [] : [[r.id, r.n] as const])));
/** The numbers of the rules an item rests on, by their ids in the fall. */
const rules = (...ids: string[]): number[] =>
  ids.map((id) => {
    const n = numberOf.get(`${FALL}.${id}`);
    if (n === undefined) throw new Error(`the wiki's front page rests on ${id}, which is no rule of the game's`);
    return n;
  });

const t = fallTuning(game);
const eco = game.content.economy;

const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

const HOW_TO_PLAY: NonNullable<PackWikiData["differ"]> = {
  lede: "You are Maren, an octopus, and you are following a dead whale down to the bottom of the sea. The fish you cast stay and fight beside you, and each turn you choose who strikes, who guards and who eats.",
  standard: [
    `A card costs mana. A source gives one mana every turn. You lay ${numberWord(t.lays.first)} sources on turn 1 and ${numberWord(t.lays.later)} on each later turn.`,
    "A follower is a creature that stays. Its two numbers are the damage it deals and the damage that sinks it, and that damage wears off each turn. A trick happens once and is spent.",
    "A follower cannot strike on the turn you cast it. It can guard at once.",
    "Every foe shows what it will do before you play a card.",
    `After a fight you take one of ${numberWord(eco.offerSize)} cards or pass, and Maren's health carries over. If it runs out, the run is over.`,
    "There are three acts with a boss at the end of each. On the way down you choose between Fights, Hard fights, Unknowns, Treasures, Shops and Rests.",
  ],
  different: [
    {
      title: "One hunter, and its kin",
      text: "Every fight is against one hunter. When its health is gone you have won, whatever else is still in the water. Its kin are creatures like yours, and those that have not struck or eaten can step in front of your strikers.",
      rules: rules("win", "block", "tapped"),
    },
    {
      title: "Each follower does one thing a round",
      text: "Before you end your turn you set each follower to strike, guard, eat or wait. As the turn ends the eaters eat and the strikers strike. The guards stand in the hunt's turn, each before one strike.",
      rules: rules("orders", "turn-end", "guard"),
    },
    {
      title: "Whatever sinks leaves food",
      text: `When a creature sinks, yours or theirs, it leaves food for its toughness, ${numberWord(t.deathMost)} at most. All of it lies in one heap on the sand. A follower told to eat takes up to ${numberWord(t.eat)} and grows 1 for each, and it stays that big. The hunt eats from the same heap, after you.`,
      rules: rules("sink", "eat", "fed", "hunt-eats"),
    },
    {
      title: "The hunt gets worse by the turn",
      text: "On turn 1 the hunter circles and nothing can hurt you. Then it hunts, with a light strike one turn and a heavy one the next. When the beads under its health are full it frenzies, and strikes harder every turn until one of you is gone.",
      rules: rules("stages", "grows"),
    },
    {
      title: "One guard stops a heavy strike",
      text: `A strike stops at the first guard, however small. One with Through goes on with what the guard's toughness did not take. A hunter's light strikes have Through and its heavy ones mostly do not, so a fry can stop a strike for 14.${frenzyIsThrough(game) ? " Once the hunter frenzies, every strike of its has Through." : ""}`,
      rules: rules("guard", "through", ...(frenzyIsThrough(game) ? ["frenzy-through"] : [])),
    },
    {
      title: "Any card can be ink",
      text: `Once a turn you can give Maren cards from your hand in place of playing them. A Glow card keeps the kin from doing anything this round, a Drift card makes a guard, and a Heat card burns every foe. The first ink of a fight takes one card, the second two, and so on.`,
      rules: rules("ink", "ink-glow", "ink-drift", "ink-heat"),
    },
    {
      title: "You always have mana and something to cast",
      text: `You open on ${numberWord(t.hand.opening)} cards and draw ${numberWord(t.draw.perTurn)} a turn. You never start a turn without a source, or without a card to play, while your deck still has one. When the deck runs out, the spent pile becomes the deck again.`,
      rules: rules("opening", "draw", "spent"),
    },
    {
      title: "On a full floor you say who goes",
      text: `Your floor has ${numberWord(t.floor)} places. When all are taken, let a follower go on one of yours: it joins, does what it does as it joins, and then the one it was let go on sinks. A ghost from your ink takes a place in the same way.`,
      rules: rules("floor", "full-floor"),
    },
    {
      title: "A big follower for one mana",
      text: `A Young follower can be cast for ${numberWord(t.young)} mana as a 1/1. When it has eaten what its card asks, it has its full body and joins again.`,
      rules: rules("young"),
    },
  ],
};

// ---- the manual --------------------------------------------------------------------------------------------------------------

/** A card a run can come by before the last fight: the starter's, the plain sources and every card on offer. */
const met = (c: CardFacts): boolean => c.def.rarity !== "special";

/** The cards by what they cost and are, which the chassis's table does not know of this game's. What one says when practised is left to its page: with it the manual was 13,901 words (2026-12-23). */
function cardsSection(model: Model): ManualSection {
  const KINDS = [["starter", "The cards you start with"], ["common", "Common cards"], ["uncommon", "Uncommon cards"], ["rare", "Rare cards"]] as const;
  const row = ({ def }: CardFacts): string[] => [def.name, fallCardHead(game, def, 0) ?? "", fallCardText(game, def, 0) ?? ""];
  return {
    id: "cards",
    title: "Cards",
    blocks: [{ kind: "p", text: "What a card says once it is practised stands on its own page." } as const, ...KINDS.flatMap(([rarity, title]) => {
      const rows = model.cards.filter((c) => c.def.rarity === rarity).map(row).sort((a, b) => a[0]!.localeCompare(b[0]!));
      return rows.length === 0 ? [] : [{ kind: "h3", text: title } as const, { kind: "table", head: ["Card", "Cost and kind", "What it says"], rows } as const];
    })],
  };
}

/** The hunters of Act 1 and the kin that come with them, each as its page tells it, but for who it is. What most hunters' pages say alike is said once, over them all: one of which it is not true says what is in its place. */
function foesSection(model: Model): ManualSection {
  const act1 = model.enemies.filter((e) => e.def.acts.includes(1));
  const parts = (id: string) => enemyParts(id).filter((p) => p.title !== "Who it is");
  const hunters = act1.filter((e) => e.def.id.startsWith("hunter"));
  const kin = act1.filter((e) => !e.def.id.startsWith("hunter") && parts(e.def.id).some((p) => p.title === "Where it comes"));
  const p = (text: string) => ({ kind: "p", text }) as const;
  const told = (id: string) => parts(id).flatMap((x) => x.lines);
  const most = [...new Set(hunters.flatMap((e) => told(e.def.id)))].filter((l) => hunters.filter((e) => told(e.def.id).includes(l)).length > hunters.length / 2);
  const lines = (title: string, first: string, id: string) => [{ kind: "h3", text: title } as const, p(first), ...told(id).filter((l) => !most.includes(l)).map(p)];
  return {
    id: "enemies-act-1",
    title: "The hunters of Act 1",
    blocks: [
      p("This holds of every hunter here whose own part does not say otherwise."),
      ...most.map(p),
      ...hunters.flatMap((e) => lines(e.def.name, `It has ${e.hpRegular} health, and ${e.hpHard[0]?.hp ?? e.hpRegular} on Hard.`, e.def.id)),
      ...kin.flatMap((e) => lines(e.def.name, `Its body is ${mechFoeBody(game, e.def.id)}.`, e.def.id)),
    ],
  };
}

function manual(model: Model): Manual {
  const known = { ...model, cards: model.cards.filter(met) };
  const own: Readonly<Record<string, () => ManualSection>> = { cards: () => cardsSection(known), "enemies-act-1": () => foesSection(known) };
  const m = packManual(known);
  return { ...m, sections: m.sections.map((s) => own[s.id]?.() ?? s) };
}

// ---- the pictures -------------------------------------------------------------------------------------------------------------

/** The client's drawing for each key the wiki names otherwise (client/flat.tsx): a foe's figure, and a fight's place, its act's water or its boss's. A card and a keepsake have one key in both. */
const PICTURES: Readonly<Record<string, string>> = {
  ...Object.fromEntries(Object.keys(game.content.enemies).map((id) => [`char/${id}/idle`, `enemy/${id}`])),
  ...Object.fromEntries(Object.values(game.content.cases).map((c) => [c.place.plate, `bg.${["blue", "sparks", "bottom"][c.act - 1]}.${c.tier === "boss" ? "boss" : "fight"}`])),
};

export const wikiData: PackWikiData = {
  differ: HOW_TO_PLAY,
  sectionTitles: SECTION_TITLES,
  credits: CREDITS,
  drawn: "client",
  pictures: PICTURES,
  look: LOOK,
  // The hunters and kin of Acts 2 and 3 stay folded; in the game each act's open once a run has come there.
  foldsFrom: 2,
  own: { cardType: (id) => cap(cardOf(game, id)?.kind ?? "junk"), manual, foe, enemyParts, pays: (id) => pays(game, id), caseParts: (id) => caseParts(game, id), runParts: runParts(game) },
};
