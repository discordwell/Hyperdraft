// HN-A, list A of the audit (LESSONS.md): the ledger's edits, as data. Run from yard/: `node notes/hn-audit/list-a.mjs`.
// It rewrites harness/ledger/rows.json and harness/intake/carry.json in place; run twice, the second changes nothing.
//
// What it does, in the order of the audit's list:
//   1. Every row of one game that is truly that game's gets its reason (`alone`); every other first-game row becomes
//      every game's, with its rule (and its brief line) put in words that fit any game. The quote stays his.
//   2. The lessons with no row get one, his words as BRIEF.md (or the owner-ledger, for P19) has them.
//   3. Holders the audit found wrong or loose are bound: a check that names the row, a default that holds it, a brief
//      line carried to the stages that decide it.
// The rule behind 1 is in schema.ts (`alone`) and DESIGN 1.5: a remark about one game is a lesson for every game unless
// the row says why it is that game's alone.

import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const HARNESS = join(import.meta.dirname, "..", "..", "harness");
const ROWS = join(HARNESS, "ledger", "rows.json");
const CARRY = join(HARNESS, "intake", "carry.json");

// ---- 1. the rows that stay one game's, with the reason ---------------------------------------------------------------
const ALONE = {
  // the first game's (four-dollars)
  L16: "the first game's theme: a film noir detective story",
  L18: "the first game's own mechanic: dual-use cards and a case's symbols in order",
  L24: "four days off an act is the first game's own number; the lesson for every game is B5.14-office",
  L41: "a rule of the first game's own mechanic, its dual-use cards",
  L56: "a style pick of the first game's, withdrawn in the next message",
  L72: "the first game's drinking table; what it teaches every game is P8, an owner's example built first exactly as given",
  "L72-ten": "a number of the first game's drinking table; what it teaches every game is P8",
  "L75-turn": "the first game's arrival turn, an example; the rule for every game is L75, no clock",
  L120: "a verdict on one card of the first game's; the lesson for every game is L129, the go line",
  L121: "a verdict on the first game's Hard tuning; a new game starts from the centre tuning carries (F3)",
  L130: "the owner's winning deck in the first game; the lesson for every game is L129",
  "B5.9-shop-rest": "an open question on the first game's shop and Rest",
  "B5.11-swingier": "a direction for the first game's retune",
  "B5.14-beats-act1": "the first game's plot beats",
  "B5.14-beats-act2": "the first game's plot beats",
  "B5.14-beats-act3": "the first game's plot beats",
  "B5.14-flood": "the first game's plot beats",
  "B5.14-ritual": "the first game's finale; the check that reads a collectible finale runs on every game",
  // the second game's (delve)
  LN1: "the second game's start; the lesson for every game is L12, one game made and then the motion",
  LN2: "names the second game's foil, Slay the Spire; the lesson for every game is B5.16-own-turn",
  LN3: "names the first game's mechanic as the second game's foil; the lesson for every game is B5.16-own-turn",
  LN4: "the second game's theme, a block world; the lesson for every game is B5.25-kind",
  // the third game's (beast)
  LN6: "the third game's premise",
  LN7: "the third game's own example; what it teaches every game is P8",
  LN8: "the third game's goal",
  LN9: "the third game's world",
  LN10: "the third game's hero's abilities",
  LN11: "the third game's tone",
  "LN12-send-up": "names the third game's subject; the lesson for every game is B5.26-send-up",
  "LN12-licence": "the third game's licensed source; research.entries holds every game's licensed entries",
  "LN12-cage": "the third game's verb",
  "LN12-tone": "the third game's comedy set in horror; the lesson for every game is B5.14-tone",
  LN17: "the third game's own example of a styled control; the lesson for every game is L61",
  LN18: "the third game's frame, a video being watched",
  LN19: "the third game's cast",
  LN21: "the third game's place, the Site; the lesson for every game is LN22",
  LN23: "the third game's place, the Site; the lesson for every game is B5.27-run-page",
  LN24: "the third game's dress, a made-up video site; the lesson for every game is B5.26-send-up",
};

// ---- 1. the first game's rows that are every game's, in words that fit any game --------------------------------------
const brief = (line, observation) => ({ kind: "brief", line, observation });
const pendingBrief = (unit, line, observation) => ({ kind: "pending", unit, then: `brief:${line} | observation:${observation}` });

/** Rows made every game's. A value is what changes beside the scope: a rule, a holder. */
const EVERY = {
  L6: { holder: { kind: "default", path: "harness/scaffold/content/index.ts", example: "the scaffold's economy offers three cards a reward (offerSize), within the owner's three or four" } },
  L19: {}, L21: {}, L22: {}, L25: {}, L26: {}, L29: {}, L30: {}, L42: {}, L43: {}, L44: {}, L45: {}, L47: {},
  L58: {}, L75: {}, L78: {}, L79: {}, L84: {}, L108: {}, L112: {}, L116: {}, L118: {}, L119: {}, L126: {}, L141: {},
  L142: {}, L143: {}, "B5.13-beat": {}, "B5.14-seams": {}, "B5.14-outline": {}, "B5.14-boss-reason": {},
  "B5.14-optional-pays": {}, "B5.14-rarity-shown": {},
  L20: { holder: { kind: "pending", unit: "harness", then: "check:gate:screen.map-shows-ahead" } },
  L23: { holder: pendingBrief("Z2", "The route lets a lopsided deck pick the fights that suit it.", "balance.lopsided-route (Z2), once built, measures how far a lopsided deck gets by choosing its fights") },
  L27: {
    rule: "A pool holds a variety of buffs and debuffs, each with cards that use it.",
    holder: pendingBrief("D1", "The pool holds a variety of buffs and debuffs, each with cards that apply it or read it.", "the statuses, each with the cards that apply or read it, counted from effect data"),
  },
  L28: { holder: pendingBrief("D1", "Something in the pool pays for variety, because relics push one status.", "content.pays-for-variety (D1), once built, lists what pays for variety") },
  L57: { rule: "The art direction is picked from candidates shown side by side on composed game screens, vibrant and not busy." },
  L59: { rule: "Weather belongs to the scenes that have it, and is not on every screen." },
  L60: { rule: "No label names what the screen already shows, and words that do are counted." },
  L61: {
    rule: "The controls a player touches most, end turn and energy, are drawn in the game's own character and keep their plain meaning.",
    holder: pendingBrief("X5", "The controls a player touches most (end turn, energy) are drawn in this game's own character, the style's or the theme's, and keep their plain meaning; panels stay flat.", "the skin has its own entries for the end-turn control and the energy counter"),
  },
  L62: { rule: "A drawback is paid on a later turn and never takes progress already made on the defining mechanic." },
  L70: { rule: "A strong tool the player times is strong on purpose, and no tuning step removes it." },
  L73: { rule: "Cards that feed a risk resource are stronger than others of their cost because of its drawback." },
  L76: { rule: "Lingering in a fight earns nothing, and fighting every enemy is a full way through with no bonus." },
  L109: { holder: { kind: "check", id: "screen.intro-read" } },
  L110: { rule: "Between fights the player is in a place: a home, a map with character, services as places, and a shop scene." },
  L111: { rule: "Every encounter has an opening, and a passage joins each encounter to the next." },
  L114: { rule: "A committed build has ways to scale its damage and a way to one big turn." },
  L115: { rule: "One way through may be easier than another, and tuning does not try to make the ways equal." },
  L117: { holder: { kind: "default", path: "packages/core/src/engine/enemy-turn.ts", example: "rule 54: an enemy that arrives during the player's turn first acts on the next one, and shows its intent before then" } },
  L122: { rule: "Scaling comes from several systems that combine, and a damage-over-time status is strong enough to carry a build." },
  L135: { rule: "When one option looks strong because its rival is weak, the weak option is made stronger." },
  L144: { holder: { kind: "default", path: "packages/core/src/engine/scry.ts", example: "a scry that reads past the draw pile shuffles the discard pile in below the unseen cards (rules 86, 87 and 90)" } },
  "B5.13-summons": { rule: "No enemy calls two at once, and summons are counted by a census, never enforced by a test." },
  "B5.13-weak-caller": {
    rule: "Calling in one foe is fine, and a weak caller who brings a strong foe is a good fight.",
    holder: pendingBrief("D1", "One summon at a time is fine, and a weak caller who brings a strong foe is a good fight; no summon is sized against its caller.", "the summons census prints calls per action and heads in a room, and no stat ratio"),
  },
  "B5.14-villain": { rule: "One villain may stand behind every act's boss." },
  "B5.14-tease": { rule: "A turn in the story's genre or tone is teased a little before it comes." },
  "B5.14-tone": { holder: brief("A story touches its darkest material lightly and does not dwell on it, and a comedy or send-up mocks nothing real for what it is.", "the story's referee (T2) marks the row in its owner table, and the bible names the darkest material and how lightly it is touched") },
  "B5.14-office": {
    rule: "Between-fight services are scarce actions the player times, at one home that is the same place in every act.",
    holder: pendingBrief("harness", "Between-fight services (upgrade, rest, shop) are scarce actions the player times, each at the cost of an encounter, at one home that is the same place in every act.", "content.services-at-home, once written, lists each act's services and where they are"),
  },
  "B5.14-optional-list": { holder: brief("Rewards for optional steps start from the owner's list: a little gold, an extra card pick, a tip to a harder fight taken next or lost, a little healing; they may be random.", 'the kinds of reward on optional steps, "pays by kind" in story.optional-step-pays\'s evidence') },
  "B5.14-hook": { rule: "A hook's stakes fit the story's tone and carry the whole run, and a hook that does not is rewritten." },
  "B5.15-shuffle-marks": {
    rule: "A pile view marks no difference that no longer matters to play.",
    holder: brief("A pile view marks no difference that no longer matters to play: cards that came in after a shuffle carry no mark of their own.", "the pile views the G2 lookers read, with no mark on cards that came in after a shuffle"),
  },
  LN5: { rule: "Figures idle lightly, react when hit and move when they attack, so a fight feels alive." },
};

// ---- 3. every-game rows whose holder the audit found loose or wrong --------------------------------------------------
const REBIND = {
  LN22: { holder: { kind: "pending", unit: "harness", then: "check:gate:screen.map-shows-ahead" } },
  L103: { holder: { kind: "pending", unit: "X5", then: "check:gate:wiki.pages" } },
  L54: { holder: { kind: "pending", unit: "X5", then: "check:gate:wiki.pages" } },
  L7: { holder: pendingBrief("Z2", "Health carries between fights, and one unlucky ordinary fight does not end a healthy run.", "balance.healthy-run-death (Z2), once built, lists the runs a healthy start lost to one ordinary fight") },
  "B5.14-rarity-guidelines": { holder: pendingBrief("D1", "Rarity rules are guidelines: a rare that is simply always welcome, not build-defining, is a good rare.", "content.rarity-identity (D1), once built, lists each rare with its shape") },
  // L5 and L80 stay brief lines: parity.screen-list (T2, G2) and research.tags (T1) read them, but the mechanic and the
  // tuning stages decide by them too, and a check holder would take them from those briefs. T1 prints L80 by its check.
  L5: { holder: pendingBrief("R1", "Read the reference game first and other deckbuilders too; one card pool is enough.", "the parity table's lines, each marked present or absent with its reason at T2 and G2") },
  L80: { holder: pendingBrief("R1", "A reference game is read for its reasons; a brief cites the reason and not the number.", "parity lines marked absent with a reason") },
  L9: { holder: { kind: "check", id: "mechanic.contract" } },
  L33: { holder: brief("A player's strategy has a run layer, a turn layer and notes on each enemy.", "strategy.json holds a note for every boss and elite on what beats it") },
  L133: { holder: brief("Snowballing is the genre and stays.", "the share of the reference's wins on Hard that went off") },
  P1: { holder: brief("A compounding payoff keeps a large upside and a steep cost of its own; it is not averaged down.", "the list of compounding payoffs, each with the cost it carries") },
  L50: { holder: { kind: "default", path: "harness/scaffold/content/index.ts", example: "the scaffold's content has two difficulty tables, Regular and Hard, and no more" } },
  L8: { holder: { kind: "default", path: "packages/core/src/engine/intents.ts", example: "enemies act from patterns and show each next action as an intent (rules 46 to 48); a theme may propose enemy decks in its bible, with its reason" } },
  L107: { holder: { kind: "default", path: "packages/core/src/wiki.ts", example: "CANONICAL, the genre's shared vocabulary, which each game's terms map onto" } },
  L31: { holder: { kind: "default", path: "packages/discover/src/lab.ts", example: "the deck lab beside the search players and model players, at several levels" } },
  L85: { holder: { kind: "default", path: "harness/run/stage.ts", example: "every stage end rebuilds the play copy from the trunk's head, so a playable build of the head always exists" } },
  L99: { holder: { kind: "default", path: "harness/run/stage.ts", example: "every stage end rebuilds the play copy from the trunk's head: the whole run as it stands" } },
  L90: { holder: { kind: "default", path: "harness/head.md", example: "the Browsers line of every brief: close every browser and server you start" } },
  L94: { holder: { kind: "default", path: "harness/head.md", example: "every brief says hosted CI waits for the owner's yes" } },
  P7: { holder: { kind: "default", path: "harness/head.md", example: "the Defects line of every brief: every real defect gets a regression test that fails without its fix" } },
  L139: { holder: { kind: "default", path: "harness/brief/cast.ts", example: "judgment seats run on the strongest model, and a stage's seats run as one workflow" } },
  // The third game's rows waiting on a census only of that game, which the harness never writes (DESIGN 1.5, "A census
  // of one game's row"): held by the brief line of the stages they bear on.
  LN19: { holder: brief("The horrors among the SCPs, the eldritch ones too, are scared of the Beast, and exchanges between them and him show it.", "the story's bible lists the exchanges, and T2's referee marks the row in its owner table") },
  LN21: { holder: brief("The run is travelled on a map of the Site with branching paths.", "the story's synthesis and the screen list name the map of the Site, and T2's referee marks the row in its owner table") },
  LN23: { holder: brief("The map of branching paths is drawn as an in-universe map of the Site, on which the player plots a course.", "the style's composed run page (T6) and the lookers' notes on it (G4)") },
};

// ---- 2. the lessons with no row ---------------------------------------------------------------------------------------
const row = (id, date, quote, rule, mark, holder) => ({ id, date, quote, rule, mark, binding: ["example", "guideline", "question"].includes(mark) ? "loose" : "kept", scope: "every-game", holder, proposed: [] });
const NEW = [
  row(
    "B5.27-run-page",
    "2026-12-10",
    "Show that the side walls are all blocked off and make it visually obvious, kind of, what you're doing. / I want you to add a little extra style. This should look like an in-universe map of the SCP facility that you're plotting your course out on.",
    "The run page between fights is drawn as a thing of the game's world, so a glance says where the player is, what is being chosen and what is shut.",
    "instruction",
    brief("The run page between fights is drawn as a thing of this game's world (a map of its place, with the way taken, the ways open and the ways shut), so a glance says where the player is and what is being chosen; the owner asked for this on two games, a run page that read as three buttons and a map to plot a course on.", "the style's composed run page (T6) and the G4 and J1 lookers' notes on what a glance at it says; screen.run-page-read, once written, asks it of every run-page frame"),
  ),
  row(
    "B5.24-intro-pictured",
    "2026-12-10",
    "Give me an actual intro, a little bit of story (or maybe not story), or a couple of screens for cutscenes.",
    "A run opens on two or three pictured screens with few words, so the player knows who he is and what he is doing before the first fight.",
    "instruction",
    { kind: "pending", unit: "harness", then: "check:gate:screen.intro-pictured" },
  ),
  row(
    "B5.25-kind",
    "2026-12-10",
    "Also I kind of thought this would be more like Minecraft. / I just expected more Minecraft reference and less like, \"Oh you're underground and chasing down the sun.\"",
    "When the theme names a game or a genre, the new game is unmistakably of that kind in its verbs, its run and its look, while taking nothing that is that game's own.",
    "instruction",
    brief("When the theme names a game or a genre, this game is unmistakably of that kind in its verbs, its run and its look, and takes nothing that is that game's own; a game that read such a theme as a tale set beside the genre was sent back to its story and its style.", "the T2 judges' answer to whether it is of the kind the theme names (T2.judge), and the research's belongs list (research.names)"),
  ),
  row(
    "B5.23-act1",
    "2026-12-10",
    "I think Act One being a pushover when you know what you're doing. The first, I literally jumped right in so I did not know what I was doing. I kind of got my shit kicked in, which is as it should be.",
    "On Hard a blind first run loses and Act 1 is easy for a player who knows the game, so an expert's easy Act 1 is no finding and no stage hardens Act 1 for it.",
    "verdict",
    brief("On Hard a blind first run loses and Act 1 is easy for a player who knows the game, and that is right: the owner lost his first run blind and then walked Act 1, and called it as it should be. An expert's or a looker's easy Act 1 is no finding, and no stage hardens Act 1 for it.", "no changes.tsv row hardens Act 1 on an expert's or a looker's walkover reading"),
  ),
  row(
    "B5.19-lone-card",
    "2026-12-08",
    "some cards are a little bit over-tuned by themselves / when I didn't have enough block, I kind of got my ass kicked so upgrades shouldn't necessarily be so big. / I feel like find the cards that are over-tuned by themselves and make them a little bit less so.",
    "A card strong by itself or far over its rarity's spread is trimmed toward that spread while the game's level stays, and enemies that punish a build short of defence stay as they are.",
    "instruction",
    brief("A card strong by itself, or far over its rarity's spread in the lab, is trimmed toward that spread while the game's level stays, with no enemy growth tried first; enemies that punish a build short of defence stay as they are.", "the changes.tsv row of each such trim names the card's lab value against its rarity's spread"),
  ),
  row(
    "B5.23-hidden",
    "2026-12-10",
    "Blocking out enemy intent is really annoying. Maybe that's kind of the point.",
    "Hidden enemy intent stays only where the player has a visible answer he chooses, and how much is hidden and how often the answer is used are measured.",
    "complaint",
    brief("Enemy intent is hidden only where the player has an answer he can see and choose (a light, an order of play); the owner found hidden intent really annoying where it had none.", "the fights' plan names each hidden intent and its answer; fights.hidden-answered, once written, measures how much is hidden and how often the answer is taken"),
  ),
  row(
    "B5.23-undo",
    "2026-12-10",
    "As long as you can undo that turn, I think not needing an undo button is fine because of clicking it: being able to click something and pull it back up until you commit.",
    "A play that can be lifted until the turn is committed is undo enough, and an Undo button left unused is no defect.",
    "verdict",
    brief("A play that can be lifted until the turn is committed is undo enough; an Undo button left unused is no defect, and none is built to push it.", "no looker's finding names a missing or unused Undo button as a defect"),
  ),
  row(
    "B5.26-send-up",
    "2026-12-10",
    "The premise is that you are the Beast, a reference to Mr. Beast. / You could make it look like a video and your protagonist is the beast of YouTube.",
    "A send-up of a real person, company or product uses none of their names, face, voice, logos or trade dress and puts no words in their mouth, held to the research's belongs list.",
    "instruction",
    brief("A send-up of a real person, company, product or site takes none of their names, face, voice, logos, layout or trade dress and puts no words in their mouth as theirs; the research's belongs list names them, and every later stage is held to it.", "the research's belongs list names the real person's and companies' marks (research.names-list prints it)"),
  ),
  row(
    "B1.4-risk-relics",
    "2026-12-02",
    "Relics boost the upside of being drunk and soften the downside, so a player who finds them wants more booze.",
    "Relics raise a risk resource's upside and soften its cost, so a player who finds them leans in.",
    "instruction",
    brief("Where the game has a risk resource, some relics raise its upside and soften its cost, so a player who finds them leans in.", "the pool's set designs list the relics that touch the risk resource's tuning paths"),
  ),
  row(
    "P19",
    "undated",
    "nerf the CARDS, not the deck composition",
    "An over-strong card is changed itself, never kept in check by fewer offers or a copy limit.",
    "instruction",
    brief("An over-strong card is changed itself (its cost, its numbers, its effect), never kept in check by fewer offers or a copy limit.", "no changes.tsv row lowers an offer weight or adds a copy limit"),
  ),
  row(
    "B5.22-story-shown",
    "2026-12-09",
    "Tell me the story; tell me the words you're using so I can iterate on it",
    "The owner is shown the story plainly and every line in play order with who says it, so he can edit it, and a line he rewords stays his.",
    "instruction",
    { kind: "pending", unit: "harness", then: "default:harness/stop/story.ts shows the theme stop the story plainly and every line in play order with its speaker" },
  ),
  row(
    "B5.19-elite-pay",
    "2026-12-08",
    "Also consistent double card rewards for elites. We can have a strong reward or maybe a larger pool of cards but having two makes elites really good.",
    "An elite pays more than a plain fight by one stronger reward or a wider choice, never so much that taking it stops being a choice.",
    "complaint",
    pendingBrief("harness", "A harder fight pays more than a plain one by one stronger reward or a wider choice, never so much that taking it stops being a choice.", "fights.harder-pays prints each act's harder fights' pay beside its plain fights'; a ceiling waits on a measure of it"),
  ),
  row(
    "B5.26-licence",
    "2026-12-10",
    "You are an SCP.",
    "Material taken under a share-alike licence is credited by entry in the game and its wiki, and shared alike.",
    "instruction",
    pendingBrief("harness", "Material taken under a share-alike licence is credited by entry in the game and in its wiki, and what is made from it is shared alike.", "research.credits, once written, holds each usable entry's credit in the game and the wiki"),
  ),
  row(
    "B5.17-hook-swept",
    "2026-12-08",
    "So when the story is updated, make cracking fixes because there's still the $4.",
    "When a story's hook or title changes, every place it lives changes with it: the title, the intro, the props, the refrains, the wiki and the pictures.",
    "instruction",
    pendingBrief("harness", "When the story's hook or title changes, every place it lives changes with it: the title, the intro, the props, the refrains, the wiki and the pictures.", "story.hook-swept, once written, finds the old hook's words left in content, client and wiki"),
  ),
  row(
    "B5.16-own-turn",
    "2026-12-07",
    "This one should play differently from both SCS and the... It shouldn't just be a basic clone but it shouldn't have the same symbol mechanic as the detective one.",
    "A new game's turn plays unlike the reference game's and unlike every earlier game's defining mechanic.",
    "instruction",
    { kind: "none", proxy: "a judge, no check: the mechanic's judges and referee (T3) read a turn of each draft against the reference game's and every earlier game's, as T3.draft asks" },
  ),
];

// ---- carry.json: the stages each brief-held row is carried to ----------------------------------------------------------
const CARRY_SET = {
  L7: ["A4", "A6", "F3"],
  L23: ["T2", "A4", "A6"],
  L28: ["T3", "A3"],
  L33: ["A5", "F2"],
  L5: ["T1", "T3"],
  L80: ["T3", "A6", "F3"],
  "B5.14-rarity-guidelines": ["A3"],
  "B5.15-shuffle-marks": ["G2"],
  "B5.14-office": ["T2", "T3", "A4"],
  "B5.14-optional-list": ["T2", "A4", "F1"],
  "B5.27-run-page": ["T2", "T6", "T7", "G2", "G4"],
  "B5.25-kind": ["T1", "T2", "T3", "T6"],
  "B5.23-act1": ["A6", "A7", "G4", "F3"],
  "B5.19-lone-card": ["A6", "F3"],
  "B5.23-hidden": ["A4", "A6"],
  "B5.23-undo": ["G2", "G4", "A7"],
  "B5.26-send-up": ["T1", "T2", "T6", "T7"],
  "B1.4-risk-relics": ["T3", "A3"],
  P19: ["A6", "F3"],
  "B5.19-elite-pay": ["A4", "F1", "F3"],
  "B5.26-licence": ["T1", "W1", "F5"],
  "B5.17-hook-swept": ["T2", "A4", "F1", "F5"],
  LN19: ["T2", "A4"],
  LN21: ["T2", "T6", "T7"],
  LN23: ["T6", "T7", "G2", "G4"],
};
/** No longer held by a brief line: a default holds them now (head.md says P7 in every brief; cast.ts casts L139). */
const CARRY_DROP = ["L139", "P7"];

// ---- apply ---------------------------------------------------------------------------------------------------------
const rows = JSON.parse(readFileSync(ROWS, "utf8"));
const byId = new Map(rows.map((r) => [r.id, r]));
const missing = [...Object.keys(ALONE), ...Object.keys(EVERY), ...Object.keys(REBIND)].filter((id) => !byId.has(id));
if (missing.length) throw new Error(`no such rows: ${missing.join(" ")}`);

/** A row with its fields in the ledger's order: `alone` after `scope`, `otherReading` last. */
const ordered = (r) => {
  const { id, date, quote, rule, mark, binding, scope, alone, holder, proposed, otherReading } = r;
  return { id, date, quote, rule, mark, binding, scope, ...(alone === undefined ? {} : { alone }), holder, proposed, ...(otherReading === undefined ? {} : { otherReading }) };
};

const out = rows.map((r) => {
  let next = { ...r };
  if (ALONE[r.id] !== undefined) {
    if (r.scope === "every-game") throw new Error(`${r.id} is every game's; ALONE names it`);
    next.alone = ALONE[r.id];
  }
  if (EVERY[r.id] !== undefined) {
    next = { ...next, ...EVERY[r.id], scope: "every-game" };
    delete next.alone;
  }
  if (REBIND[r.id] !== undefined) next = { ...next, ...REBIND[r.id] };
  return ordered(next);
});
for (const n of NEW) if (!byId.has(n.id)) out.push(n);
const left = out.filter((r) => r.scope !== "every-game" && r.alone === undefined).map((r) => r.id);

writeFileSync(`${ROWS}.tmp`, `${JSON.stringify(out, null, 2)}\n`);
renameSync(`${ROWS}.tmp`, ROWS);

const carry = JSON.parse(readFileSync(CARRY, "utf8"));
for (const id of CARRY_DROP) delete carry[id];
for (const [id, stages] of Object.entries(CARRY_SET)) carry[id] = stages;
const text = `{\n${Object.entries(carry).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v).replace(/","/g, '", "')}`).join(",\n")}\n}\n`;
writeFileSync(`${CARRY}.tmp`, text);
renameSync(`${CARRY}.tmp`, CARRY);

console.log(`rows: ${out.length} (${NEW.filter((n) => !byId.has(n.id)).length} new); every game ${out.filter((r) => r.scope === "every-game").length}; one game's, with a reason, ${out.filter((r) => r.alone !== undefined).length}`);
if (left.length) console.log(`rows of one game with no reason (written on the trunk since the audit?): ${left.join(" ")}`);
