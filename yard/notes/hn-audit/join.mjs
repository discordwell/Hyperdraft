// The join of the HN audit (2026-12-10): the six readers' tables merged into one list of lessons.
// Run from yard/: `node notes/hn-audit/join.mjs`. It reads harness/ledger/rows.json for each row's scope and holder,
// and writes notes/hn-audit/lessons.json and notes/hn-audit/LESSONS.md. The lessons, the gap verdicts and the two
// build lists are the data below; the readers' tables are cited by file and row number in `found`.
//
// Readers: FG first-game-rows.md, PR pending-rows.md, BL brief-late.md, SG second-game.md, SL saved-lessons.md,
// TN what-a-new-game-is-told.md (by row id).

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const YARD = join(HERE, "..", "..");
const ROWS = JSON.parse(readFileSync(join(YARD, "harness/ledger/rows.json"), "utf8"));
const byId = new Map(ROWS.map((r) => [r.id, r]));

const holderOf = (h) =>
  h.kind === "check" ? `check ${h.id}` : h.kind === "pending" ? `pending ${h.unit}: ${h.then.split(" | ")[0]}` : h.kind === "default" ? `default ${h.path}` : h.kind === "edge" ? `edge ${h.from}>${h.to}` : h.kind === "stop" ? `stop ${h.part}` : h.kind === "brief" ? "brief line" : `none (${h.proxy.slice(0, 60)})`;
const trim = (s, n = 220) => (s.length <= n ? s : `${s.slice(0, s.lastIndexOf(" ", n))} ...`);

// ---- the lessons ------------------------------------------------------------------------------------------------
// gap: none | pending | scoped | by-hand | missing. tier (gaps only): 1 a new game is told nothing that holds it;
// 2 told in a stage text's prose, with nothing that computes or blocks a lesson a machine could read.
// list: A (ledger, carry, stage texts, head.md), B (a new check built now), pending (waits on a named check or default).
const L = [];
const add = (o) => L.push(o);

// ===== Gaps, tier 1, worst first ===================================================================================
add({
  id: "map-shows-ahead", tier: 1, rank: 1, list: "A+B",
  lesson: "Where the run branches, the player sees each way on and the kind of every stop ahead (a fight, a harder fight, a shop, a rest) before choosing, so a route through the act can be planned.",
  q: [["Remember the golden rule for branching paths is that you can see roughly what's ahead. You can see normal encounter, elite encounter, shop?, whatever your encounter types are. ... so you can basically plot your way out through the act.", "BRIEF 5.27"], ["on the map everything shows whether it's an elite, a primarily investigative, or a primarily combat-based / you get an idea of what it might require through text", "BRIEF 1.4"]],
  rows: ["LN22", "L20", "LN21"],
  today: "Nothing. screen.harder-way (gate T7 G2 G4 J1 F1 F6) holds only that the harder way is marked with its pay. T2.draft.md says the run between fights is \"not another game's map or board under new words\", which steers a draft away from the genre's branching map. Delve and beast both marked the parity Map line `changed`, \"Never shown whole\".",
  gap: "pending", hold: "check:screen.map-shows-ahead + brief:T2 (T2.draft reworded)", nc: true, cost: "medium", stages: ["T2", "T7", "G2", "G4", "J1", "F1", "F6"],
  checked: "grep 'ahead|branching|kind of every stop' over stages/, head.md, checks/: no holder; read checks/screen/harder-way.check.ts header (marks the harder way only); read T2.draft.md line 10.",
  found: "FG 6; PR 89; BL 82; SL 78; TN LN22 and gap 1",
});
add({
  id: "run-page-in-world", tier: 1, rank: 2, list: "A",
  lesson: "The run page between fights is drawn as a thing of the game's world (an in-universe map of the place, the walls that are shut), so a glance says where the player is, what is being chosen and what is closed.",
  q: [["this can use a visual pass, like the fact that you can only select from the three options ... Show that the side walls are all blocked off and make it visually obvious, kind of, what you're doing.", "BRIEF 5.24"], ["This should look like an in-universe map of the SCP facility that you're plotting your course out on.", "BRIEF 5.27 (the request relayed to this workflow)"]],
  rows: ["LN23"], late: [["delve LN46", "yard/runs/delve/late-notes.md (maintainer, by hand)"]],
  today: "T2.draft asks that the run between fights be \"this game's own\"; T6.draft composes \"the run between fights\" as a screen. Nothing asks that it be drawn as an object of the world or read at a glance; screen.first-look reads only pages with a pending choice.",
  gap: "scoped", hold: "brief:T6,T7,G2,G4 (new every-game row) + judge:the G4 and J1 lookers; later check:screen.run-page-read", nc: true, cost: "small", stages: ["T2", "T6", "T7", "G2", "G4", "J1"],
  checked: "grep 'in-universe|of the world|a thing of' over stages/ and checks/: none; read T2.draft.md, T6.draft.md, checks/screen/first-look.check.ts registration (G4 J1 F1 F6, pending-choice pages).",
  found: "BL 66; SG 28; SL 78 (half); TN LN22 note",
});
add({
  id: "intro-pictured", tier: 1, rank: 3, list: "A+B",
  lesson: "A run opens on two or three pictured screens with few words, so the player knows who he is and what he is doing before the first fight.",
  q: [["Give me an actual intro, a little bit of story (or maybe not story), or a couple of screens for cutscenes.", "BRIEF 5.24"], ["it needs some transition and it needs an introduction / The game needs an intro", "BRIEF 5.7 (L109)"]],
  rows: ["L109"], late: [["delve LN47", "yard/runs/delve/late-notes.md"], ["ask T2-intro-pictures", "open on delve and beast (runs/*/asks.jsonl, read by SG)"]],
  today: "screen.intro-read (gate G4 J1 F1 F6) holds that an intro page exists and that readers can say who the player is; it reads text. G4.wire writes `intro.ts` lines only; T6.draft paints \"the intro's first picture\". The shell's Intro holds lines only.",
  gap: "missing", hold: "check:screen.intro-pictured + brief:T2 (T2.draft) + default:the shell's pictured Intro (packages/shell)", nc: true, cost: "medium", stages: ["T2", "T6", "G1", "G4", "J1", "F1", "F6"],
  checked: "read checks/screen/intro-read.check.ts header (text intro, two readers); grep 'intro' over stages/: T6.draft one picture, G4.wire lines; no row has the 5.24 words.",
  found: "BL 68; SG 29; SL 79",
});
add({
  id: "theme-of-its-kind", tier: 1, rank: 4, list: "A",
  lesson: "When the theme names a game or a genre, the new game is unmistakably of that kind in its verbs, its run and its look, while taking nothing that is that game's own.",
  q: [["Also I kind of thought this would be more like Minecraft ... I just expected more Minecraft reference and less like, 'Oh you're underground and chasing down the sun.'", "BRIEF 5.25"]],
  rows: ["LN4"], late: [["delve LN48", "yard/runs/delve/late-notes.md (the run went back to its story and style)"]],
  today: "Only the \"nothing of theirs\" half reaches a new game: T1.architect's belongs list, research.names (gate F6), T6.draft \"A kind of look is anyone's\". T1.architect asks for \"a reader brief on what the theme's genre does\", and no later stage is asked to take its verbs up. LN4's line is delve's.",
  gap: "scoped", hold: "brief:T1,T2,T3,T6 (new every-game row) + judge:T2 judges (T2.judge)", nc: false, cost: "small", stages: ["T1", "T2", "T3", "T6"],
  checked: "grep 'of its kind|unmistakabl|genre does|verbs' over stages/: T1.architect line 9 only; read T2.judge.md (no such lens).",
  found: "BL 69; SG 30",
});
add({
  id: "owner-numbers-as-given", tier: 1, rank: 5, list: "A+B",
  lesson: "An owner's numbers or worked example are built first exactly as given, pinned by a test with a dated comment, and move only on evidence with a cause row.",
  q: [["At 3 drinks it's just a 20% chance to miss ... At 5 drinks it's a 40/20 / You refuse to drink any more once you've hit ten.", "BRIEF 5.3 (the drinking table, built twice before it was built as given)"], ["It's your game. You can change things ... I was simply spitballing.", "BRIEF 5.5 (L81: numbers move on evidence, with the reason)"]],
  rows: ["P8", "L72", "L72-ten", "LN7", "LN17", "LN18"],
  today: "head.md says only \"An owner's detail keeps its dated comment\". \"Built first exactly as given\" lives in the first game's L72 line and the beast's LN7, LN17 and LN18 lines, each written again by hand for its own game. P8 waits on content.owner-numbers, which does not exist.",
  gap: "pending", hold: "brief:every via head.md + check:content.owner-numbers", nc: true, cost: "small", stages: ["A1", "A3", "A4", "A6", "F3"],
  checked: "grep 'as given|dated comment' over stages/, head.md, checks/: head.md:39 only; jq rows L72, LN7, LN17, LN18 (same line, three games' scopes).",
  found: "FG 31; PR 75; SL 63; TN P8",
});
add({
  id: "act1-curve", tier: 1, rank: 6, list: "A",
  lesson: "On Hard a blind first run loses and Act 1 is easy for a player who knows the game; an expert's easy Act 1 is no finding, and no stage hardens Act 1 for it.",
  q: [["I think Act One being a pushover when you know what you're doing. The first, I literally jumped right in ... I kind of got my shit kicked in, which is as it should be. I think the balance there, at least, is fine.", "BRIEF 5.23"]],
  rows: [], late: [["delve LN43", "yard/runs/delve/late-notes.md"], ["memory first_run_loses_expert_walks_act1", "saved lesson"]],
  today: "Only a comment in checks/fights/first-turn.check.ts. A6.md's \"Power meets power\" grows enemies against a build too strong for its band, and fights.spread is read on the reference (targets.ts), so a new game's A6 would harden an Act 1 the owner approved.",
  gap: "missing", hold: "brief:A6,F3,A7,G4 (new every-game row, carried) + A6.md wording", nc: false, cost: "small", stages: ["A6", "A7", "G4", "F3"],
  checked: "grep 'walkover|pushover|blind first|first run' over stages/, checks/: first-turn.check.ts:11 comment only; read A6.md (power meets power), targets.ts fights.spread (on REFERENCE).",
  found: "BL 56; SG 17; SL 20",
});
add({
  id: "lone-card-trim", tier: 1, rank: 7, list: "A",
  lesson: "A card strong by itself or far over its rarity's spread is trimmed toward that spread while the game's level stays, and enemies that punish a build short of defence stay as they are.",
  q: [["some cards are a little bit over-tuned by themselves ... when I didn't have enough block, I kind of got my ass kicked so upgrades shouldn't necessarily be so big. ... find the cards that are over-tuned by themselves and make them a little bit less so. ... use the extra overtuned as a base and then dial it slightly down", "BRIEF 5.19"]],
  rows: [],
  today: "A6.md's proposal gate refuses any player-side cut unless the win rate is over its band after enemy growth was tried and failed; F3.md repeats it. So the trim the owner asked for on 5.19 cannot be made by a new game's tuning stage. F3's \"Tune down from strong\" holds the base, not the trim.",
  gap: "missing", hold: "brief:A6,F3 (A6.md's gate gains the exemption) + check:balance.proposal-gate reads it", nc: false, cost: "small", stages: ["A6", "F3"],
  checked: "read A6.md (the gate's first bullet) and F3.md (Over the band, enemies grow first); no row quotes 5.19's trim.",
  found: "BL 41; SL 14",
});
add({
  id: "hidden-intent-answer", tier: 1, rank: 8, list: "A",
  lesson: "Hidden enemy intent stays only where the player has a visible answer he chooses, and how much is hidden and how often the answer is used are measured.",
  q: [["Blocking out enemy intent is really annoying. Maybe that's kind of the point.", "BRIEF 5.23"]],
  rows: [], late: [["delve LN43, LN53", "yard/runs/delve/late-notes.md; notes/delve-balance/hidden.md: 249 of the owner's last-act health lost to hidden intents"]],
  today: "Nothing. The mechanic contract lists `intentHidden` as a module member; screen.truth holds only that a hidden intent is drawn as unread.",
  gap: "missing", hold: "brief:T3 (T3.draft) + brief:A4 (new every-game row, carried); later check:fights.hidden-answered", nc: true, cost: "small", stages: ["T3", "A4", "A6"],
  checked: "grep 'hidden|hide' over stages/, checks/: contract.check.ts intentHidden, truth.ts unread only.",
  found: "BL 59; SG 20; SL 22",
});
add({
  id: "iterations-carried", tier: 1, rank: 9, list: "A+B",
  lesson: "Every instruction and correction given on one game is carried by the harness to the next, so none is said twice, and the ledger shows which are not yet held.",
  q: [["I want you to take all of the iterations that I've done on both this and her mark and use that because ultimately what I want to do is be able to one-shot these roguelikes.", "BRIEF 5.27"], ["take all of this instruction that I've given ... especially the corrections that I've had to make over time ... and use that", "BRIEF 5.11 (L136)"]],
  rows: ["LN20", "L136"],
  today: "`pnpm yard ledger check` passes with 113 rows pending (57 every-game) and 82 lessons scoped to the first game; a pending check row reaches no brief. This audit is the census, by hand.",
  gap: "pending", hold: "check:content.iterations-carried-census", nc: true, cost: "small", stages: ["T0", "F8"],
  checked: "ran `pnpm yard ledger check` here: ok, pending 113; read ledger/check.ts holder rules (a pending row is listed, never failed).",
  found: "PR 66; BL 80; SL 55; TN LN20 and gap 2",
});
add({
  id: "summons-counted", tier: 1, rank: 10, list: "A+B",
  lesson: "Summons are counted per enemy action and per room so no enemy calls two at once and no room's head count runs away; no summon is sized against its caller, and a weak caller who brings a strong foe is a good fight.",
  q: [["enemies spawning their equal-power-level enemies feels a little bit broken", "BRIEF 5.10"], ["Okay it doesn't have to be a test-enforced rule. ... Honestly being able to call in one guy is fine. ... one guy who was calling two dudes and that's kind of crazy. It just feels like the numbers are getting out of hand.", "BRIEF 5.13"]],
  rows: ["L126", "B5.13-summons", "B5.13-weak-caller"],
  today: "Nothing for a new game: all three rows are the first game's, and B5.13-weak-caller's carried line is dropped by generate.ts inScope. targets.ts keeps summons.strength only as a withdrawn note. No stage text names summons.",
  gap: "scoped", hold: "brief:A3,A4,A6,F1,F3 (rescope B5.13-weak-caller) + check:content.summons-census (advisory, as he asked)", nc: true, cost: "small", stages: ["A4", "F1"],
  checked: "grep 'summon' over stages/, checks/, head.md: only targets.ts:671-681 (withdrawn); carry.json B5.13-weak-caller; generate.ts:91 inScope.",
  found: "FG 53, 54; BL 1, 2",
});
add({
  id: "rare-pity", tier: 1, rank: 11, list: "B",
  lesson: "A boss offers only rares, and the chance of a rare rises until one is seen, in every game.",
  q: [["every boss always drops only rare cards, and just the mechanic of increasing rarity until you see a rare (so you're not getting draw screwed). I think that's good enough that we could just make that, or something like that, part of all the games.", "BRIEF 5.14"]],
  rows: ["B5.14-rarity-boss"],
  today: "A4.md: \"a boss offers only rares\". The pity half: the core supports `rarePity`, the scaffold writes it off (`{ start: 0, perCommon: 0 }`), and delve's screens.json claims it while its content turns it off.",
  gap: "pending", hold: "default:harness/scaffold/content/index.ts (pity on) + check:content.rare-pity (advisory: the row is loose)", nc: true, cost: "small", stages: ["A3", "A4", "F3"],
  checked: "grep 'pity|rarePity' over stages/, checks/, scaffold/: scaffold/content/index.ts:93 only, set to 0; A4.md rewards line.",
  found: "PR 84; BL 24; TN B5.14-rarity-boss (said none: wrong, the field is required and set off)",
});
add({
  id: "services-at-home", tier: 1, rank: 12, list: "A",
  lesson: "Between-fight services (upgrade, rest, shop) are scarce actions the player times, each at the cost of an encounter, at one home that is the same place in every act.",
  q: [["a fixed number of ... non-encounter actions. Maybe every act they get four or so. They can either upgrade a card, regain some health, or shop. and they can choose when", "BRIEF 1.4 (L24)"], ["both the study and the rest should be in your office because you're going to the office. / We should just have it consistently be there.", "BRIEF 5.14"]],
  rows: ["L24", "B5.14-office"],
  today: "T2.draft asks \"what the home is\". Scarcity is held only by the days chassis (scaffold `offDutyPerAct: 2`), which delve and beast each replaced with their own run layer; nothing says every act keeps the services at one place.",
  gap: "scoped", hold: "brief:T2,T3,A4 (L24 and B5.14-office rescoped, rewritten as one carried line); later check:content.services-at-home", nc: true, cost: "small", stages: ["T2", "T3", "A4"],
  checked: "grep 'home|scarce|offDuty' over stages/, scaffold/: T2.draft line 10, T3.draft (scarce in a turn), scaffold offDutyPerAct.",
  found: "FG 10, 40; BL 20",
});
add({
  id: "styled-controls", tier: 1, rank: 13, list: "A",
  lesson: "The controls a player touches most (end turn, energy) are drawn in the style's or the theme's own character and keep their plain meaning, while panels stay flat.",
  q: [["I like the more stylised End Turn banner and 3/3", "BRIEF 5.1 (L61)"], ["You could make the next turn button look like a YouTube play, with references to like and subscribe.", "BRIEF 5.27 (LN17)"]],
  rows: ["L61", "LN17", "LN24"],
  today: "Nothing for a new game: L61's carried line (T6 T7 G2 G4) is the first game's and inScope drops it; LN17 and LN24 are the beast's. T7's \"a tooltip on everything\" holds the plain meaning.",
  gap: "scoped", hold: "brief:T6,T7,G2,G4 (rescope L61); later check:screen.styled-controls", nc: true, cost: "small", stages: ["T6", "T7", "G2", "G4"],
  checked: "grep 'end.?turn|energy' over stages/: nothing about the look; carry.json L61.",
  found: "FG 28; BL 78",
});
add({
  id: "send-up-marks", tier: 1, rank: 14, list: "A",
  lesson: "A send-up of a real person, company or product uses none of their names, face, voice, logos or trade dress and puts no words in their mouth, held to the research's belongs list.",
  q: [["The premise is that you are the Beast, a reference to Mr. Beast.", "BRIEF 5.26"], ["You could make it look like a video and your protagonist is the beast of YouTube.", "BRIEF 5.27 (LN24's made-up site)"]],
  rows: ["LN12-send-up", "LN24"],
  today: "research.names (gate F6) reads any game's belongs list, but T1.architect asks for \"what belongs to one existing game\" only, so a person's or a company's marks are listed only when a run thinks of it (the beast's LN12 by hand).",
  gap: "scoped", hold: "brief:T1 (T1.architect) + brief:T2,T6,T7 (new every-game row, carried); research.names then gates it", nc: false, cost: "small", stages: ["T1", "T2", "T6", "T7", "F6"],
  checked: "read T1.architect.md (belongs list: one existing game); grep 'send-up|real person|company|brand' over stages/: none.",
  found: "BL 73; SG beast LN12 (1), LN24",
});
add({
  id: "story-shown-to-owner", tier: 1, rank: 15, list: "pending",
  lesson: "The owner is shown the story plainly and every line in play order with who says it, so he can edit it, and a line he rewords stays his.",
  q: [["Tell me the story; tell me the words you're using so I can iterate on it", "BRIEF 5.22"]],
  rows: [],
  today: "stop/story.ts opens the theme stop on title, hook, villain, the one page and the screens; no stop shows every line. WORDS.md rule 10 keeps his reworded lines (bible/owner-words.json). Her Mark's line list was made by hand (tools/words/census.ts).",
  gap: "missing", hold: "default:harness/stop/story.ts (the theme stop prints the cold read's route line by line with speakers)", nc: false, cost: "medium", stages: ["T8", "J2", "F8"],
  checked: "read stop/story.ts header (title, hook, villain, page, screens).",
  found: "BL 52",
});
add({
  id: "balance-read-after-owner", tier: 1, rank: 16, list: "pending",
  lesson: "After the owner plays, the next stop page reports a balance read from his runs and the players': what ends runs, where the game is solved, what is never taken, and what would change.",
  q: [["I'm curious to see what you find from the balance. I'll play one more game now that I have a strategy that I think I figured out.", "BRIEF 5.23"], ["do you have any idea of which cards are good and which cards are bad? Does your test harness have any code for this?", "owner-ledger L106"]],
  rows: ["L106", "B5.13-beat"], late: [["yard/notes/delve-balance/READ.md", "made by hand for delve; maintainer notes LN51 to LN56"]],
  today: "`yard owner-runs` prints his runs against the search; players.c0 (advisory) lists runs where a person got further. The stop page's Spoilers part exists and nothing writes `stops/<n>/spoilers/`.",
  gap: "by-hand", hold: "default:harness/stop/page.ts (the Spoilers part written from the sim, the lab and his runs)", nc: false, cost: "medium", stages: ["T8", "J2", "F8"],
  checked: "grep 'balance read|READ.md|spoilers' in cmd/owner-runs.ts, stop/page.ts: nothing writes the part.",
  found: "BL 58; SG 19; SL 80 (said none); PR 55",
});
add({
  id: "seat-scratch-folders", tier: 1, rank: 17, list: "A",
  lesson: "Each seat keeps its scratch files in a folder of its own, trusts a finished marker only from its own process, and starts no process that outlives it.",
  q: [["(no owner words: two runs' maintainers filed it by hand after shared scratch files and a stale verdict file failed a round)", "delve LN60; beast LN16"]],
  rows: [], late: [["delve LN60", "yard/runs/delve/late-notes.md"], ["beast LN16", "yard/runs/beast/late-notes.md; ask T2-lane-verdict"]],
  today: "head.md says nothing of scratch files; stage end refuses a lane with a live process (L83). Both later runs learned it by hand.",
  gap: "by-hand", hold: "brief:every via head.md", nc: false, cost: "small", stages: ["T2", "T3", "T6", "A3"],
  checked: "grep -i scratch over brief/generate.ts, head.md, brief/roles.ts: none.",
  found: "SG beast LN16",
});
add({
  id: "turn-teased", tier: 1, rank: 18, list: "A",
  lesson: "A turn in the story's genre or tone is teased by hints that rise act by act, each with a plain cover, never sprung.",
  q: [["If we're going to do this sudden switch into the occult, I think it's kind of good to tease it a little bit.", "BRIEF 5.14"]],
  rows: ["B5.14-tease"],
  today: "story.turn-teased (advisory, T2 A4 F1) runs on every game, but its row is the first game's, so no brief names it and a new game's bible may drop the default with no departure. No stage text says it.",
  gap: "scoped", hold: "brief:T2,A4,F1 (rescope B5.14-tease: a check-held every-game row prints in the briefs of its check's stages)", nc: false, cost: "small", stages: ["T2", "A4", "F1"],
  checked: "grep 'tease' over stages/, checks/: turn-teased.check.ts only; generate.ts ownerRows prints check-held rows in scope.",
  found: "FG 66; BL 12; SL 40",
});
add({
  id: "elite-pay-ceiling", tier: 1, rank: 19, list: "pending",
  lesson: "An elite pays more than a plain fight by one stronger reward or a wider choice, never so much that taking it stops being a choice.",
  q: [["Also consistent double card rewards for elites. We can have a strong reward or maybe a larger pool of cards but having two makes elites really good.", "BRIEF 5.19"]],
  rows: [],
  today: "fights.harder-pays (gate A4 F1) holds the floor only; the band elites.by-choice is read by no check.",
  gap: "missing", hold: "check:fights.harder-pays with a measured ceiling (pending)", nc: true, cost: "small", stages: ["A4", "F1", "F3"],
  checked: "read checks/fights/harder-pays.check.ts registration (floor); targets.ts elites.by-choice (band, unread).",
  found: "BL 43",
});
add({
  id: "staged-cards-kept", tier: 1, rank: 20, list: "pending",
  lesson: "Opening a choice never moves or undoes what the player has staged.",
  q: [["it shouldn't move cards that I've placed in the ... symbol box back into the main deck", "BRIEF 5.12"]],
  rows: ["L143"],
  today: "Nothing: G2.md lists every other input affordance (peek, back out, one panel) but this one, and G2.md is at its 500 words.",
  gap: "scoped", hold: "check:screen.input (pending S2: open each choice, close it, staging unchanged)", nc: true, cost: "medium", stages: ["G2", "G4"],
  checked: "grep 'staged|undoes' over stages/, checks/: none for staging.",
  found: "FG 58",
});
add({
  id: "dark-material-lightly", tier: 1, rank: 21, list: "A",
  lesson: "A story touches its darkest material lightly and does not dwell on it, and a comedy or send-up mocks nothing real for what it is.",
  q: [["We don't have to go hard on the child abuse themes but that's kind of how they're tied in together.", "BRIEF 5.14"], ["It's like comedy meets horror so play with the sort of tonal dissonance of it.", "BRIEF 5.26 (LN12-tone)"]],
  rows: ["B5.14-tone", "LN12-tone"],
  today: "B5.14-tone's line names the Ragman's children and is the first game's; LN12-tone is the beast's judge. No stage text says it.",
  gap: "scoped", hold: "brief:T2,A4,F1 (B5.14-tone rescoped, its line rewritten) + judge:T2 referee", nc: false, cost: "small", stages: ["T2", "A4", "F1"],
  checked: "grep 'tone|dwell|mock' over stages/: T2.draft (stakes fit the tone) only.",
  found: "FG 71; BL 17; SG beast LN12 (4)",
});
add({
  id: "look-direction-two-steps", tier: 1, rank: 22, list: "A",
  lesson: "A direction the owner gives the look is built as the asked step and one step beyond, both shown.",
  q: [["I want you to additionally go and make it extra loose. And let me play both", "BRIEF 5.11 (L138)"], ["Maybe we should have the characters look like the visual voxel style.", "BRIEF 5.25"]],
  rows: ["L138"], late: [["delve LN48", "applied to the look by hand"]],
  today: "cmd/direction.ts builds two variants on the tuning axes (swing, difficulty, pace) at F4; a send-back to the style stage carries no such rule.",
  gap: "by-hand", hold: "brief:T6 (T6.synthesis)", nc: false, cost: "small", stages: ["T6"],
  checked: "read cmd/direction.ts axes (swing, difficulty, pace, other).",
  found: "SG 33",
});
add({
  id: "rarity-guidelines", tier: 1, rank: 23, list: "A",
  lesson: "Rarity rules are guidelines: a rare that is simply always welcome, not build-defining, is a good rare.",
  q: [["The rules are guidelines, they're not 100%. Slay the Spire has adrenaline, which is always a good card but it's not like a build-defining card.", "BRIEF 5.14"]],
  rows: ["B5.14-rarity-guidelines"],
  today: "Nothing; A3.draft's \"A rare has a shape of its own, never a common's shape with larger numbers\" reads as a rule.",
  gap: "pending", hold: "brief:A3 (carried line)", nc: false, cost: "small", stages: ["A3"],
  checked: "read A3.draft.md; grep 'guideline' over stages/: none.",
  found: "PR 86; BL 26; TN B5.14-rarity-guidelines",
});
add({
  id: "healthy-run-survives", tier: 1, rank: 24, list: "A",
  lesson: "Health carries between fights, and one unlucky ordinary fight does not end a healthy run.",
  q: [["one bad encounter doesn't ruin your whole run ... if you get truly unlucky you can face-tank for a few rounds and survive", "owner-ledger L7"]],
  rows: ["L7"],
  today: "Nothing tells it: A6's band list leaves it out, and F3 reaches its target fights.healthy-run-death only through the `fights.` key prefix. No check reads it.",
  gap: "pending", hold: "brief:A4,A6,F3 (L7 as a carried line); later check:balance.healthy-run-death", nc: true, cost: "small", stages: ["A4", "A6", "F3"],
  checked: "grep 'healthy' over stages/: none; targets.ts:378 (advisory, ledger dagger).",
  found: "PR 4; TN L7",
});
add({
  id: "constraint-breakers", tier: 1, rank: 25, list: "A",
  lesson: "The defining mechanic asks for breadth, and some relics remove that constraint so a player can go all in.",
  q: [["even if you're building sort of a theme deck, you have to have symbol balance. maybe you have an artifact that lets you turn a brain into any other symbol", "BRIEF 1.4"]],
  rows: ["L21"],
  today: "L21's carried line (T3 A3) is the first game's; no stage text says it.",
  gap: "scoped", hold: "brief:T3,A3 (rescope L21)", nc: false, cost: "small", stages: ["T3", "A3"],
  checked: "grep 'breadth|constraint|all in' over stages/: none.",
  found: "FG 7",
});
add({
  id: "pays-for-variety", tier: 1, rank: 26, list: "A",
  lesson: "Something in the pool pays for variety, because relics push one status.",
  q: [["mechanisms that explicitly reward you for going with a variety", "BRIEF 1.4"]],
  rows: ["L28"],
  today: "Nothing; L28 is the first game's and waits on an unbuilt advisory.",
  gap: "scoped", hold: "brief:A3 (rescope L28 as a carried line); later check:content.pays-for-variety", nc: true, cost: "small", stages: ["T3", "A3"],
  checked: "grep 'variety' over stages/, checks/: none.",
  found: "FG 14",
});
add({
  id: "risk-relics", tier: 1, rank: 27, list: "A",
  lesson: "Relics raise a risk resource's upside and soften its cost, so a player who finds them leans in.",
  q: [["Relics boost the upside of being drunk and soften the downside, so a player who finds them wants more booze.", "BRIEF 1.4, the first message (as the owner-ledger's L29 first held it)"]],
  rows: [],
  today: "Nothing: L29's rule kept only the above-the-curve half.",
  gap: "missing", hold: "brief:T3,A3 (new every-game row, carried)", nc: false, cost: "small", stages: ["T3", "A3"],
  checked: "jq rows L29, L73 (above the curve only); read A3.draft.md (Power with a price).",
  found: "FG 16",
});
add({
  id: "lopsided-route", tier: 1, rank: 28, list: "A",
  lesson: "The route lets a lopsided deck pick the fights that suit it.",
  q: [["this allows you to have a less balanced deck because you can intentionally choose", "BRIEF 1.4"]],
  rows: ["L23"],
  today: "Nothing for a new game; targets.ts has `route.lopsided-deck`, which no check reads.",
  gap: "scoped", hold: "brief:T2,A4,A6 (rescope L23 as a carried line); later check:balance.lopsided-route", nc: true, cost: "small", stages: ["T2", "A4", "A6"],
  checked: "grep 'lopsided' over stages/, checks/: targets.ts:469 only.",
  found: "FG 9",
});
add({
  id: "status-variety", tier: 1, rank: 29, list: "A",
  lesson: "A pool holds a variety of buffs and debuffs, each with cards that use it.",
  q: [["some cards that benefit from adjacency in your hand. a variety of buffs and debuffs.", "BRIEF 1.4"]],
  rows: ["L27"],
  today: "A3.contract asks that each status has a card; L27's carried line (T3 A3) is the first game's and names hand position, its own idea.",
  gap: "scoped", hold: "brief:T3,A3 (L27 rescoped, its line rewritten to the status half)", nc: false, cost: "small", stages: ["T3", "A3"],
  checked: "grep 'buff|debuff' over stages/: A6/F3 'buff the rivals' only.",
  found: "FG 13",
});
add({
  id: "optional-reward-menu", tier: 1, rank: 30, list: "A",
  lesson: "An optional step's reward is small and may be random: a little gold, a card pick, a tip to a harder fight taken next or lost, a little healing.",
  q: [["they drop a little bit more coin, or you get an extra card pick, or maybe it triggers an elite to spawn ... or you get a little bit of healing at the end. It can be randomized.", "BRIEF 5.14"]],
  rows: ["B5.14-optional-list"],
  today: "A4.md \"Every optional step gives a reward\"; the menu is the first game's carried line (T2 A4 F1).",
  gap: "scoped", hold: "brief:T2,A4,F1 (rescope B5.14-optional-list)", nc: false, cost: "small", stages: ["T2", "A4", "F1"],
  checked: "carry.json B5.14-optional-list; A4.md Objectives that pay.",
  found: "FG 74; BL 23",
});
add({
  id: "undo-by-lift", tier: 1, rank: 31, list: "A",
  lesson: "A play that can be lifted until the turn is committed is undo enough; an Undo button left unused is no defect.",
  q: [["As long as you can undo that turn, I think not needing an undo button is fine because of clicking it: being able to click something and pull it back up until you commit.", "BRIEF 5.23"]],
  rows: [], late: [["delve LN43", "yard/runs/delve/late-notes.md"]],
  today: "Nothing; the scaffold draws an UndoButton, and lookers may file one as missing or unused.",
  gap: "missing", hold: "brief:G2,G4,A7 (new every-game row, carried)", nc: false, cost: "small", stages: ["G2", "G4", "A7"],
  checked: "grep 'undo' over stages/: none; scaffold/client/fight.tsx UndoButton.",
  found: "BL 57; SG 18; SL 21",
});
add({
  id: "nerf-the-card", tier: 1, rank: 32, list: "A",
  lesson: "An over-strong card is changed itself, never kept in check by fewer offers or a copy limit.",
  q: [["nerf the CARDS, not the deck composition", "saved lesson deck_design_pinnacles"]],
  rows: [],
  today: "Nothing; F3's \"An always-pick is answered by buffing its rivals\" is near it.",
  gap: "missing", hold: "brief:A6,F3 (new every-game row, carried)", nc: false, cost: "small", stages: ["A6", "F3"],
  checked: "read A6.md, F3.md: no rule on offer weights or copy limits.",
  found: "SL 82",
});
add({
  id: "licensed-credits", tier: 1, rank: 33, list: "pending",
  lesson: "Material taken under a share-alike licence is credited by entry in the game and its wiki, and shared alike.",
  q: [["You are an SCP.", "BRIEF 5.26 (LN12-licence)"]],
  rows: ["LN12-licence"],
  today: "research.entries (gate F6) holds that only usable entries are named, for every game that keeps an entries file (T1.architect). No row or check holds the credits; G5's credits are audio beds only; asks T1-credits and T1-notice are open on the beast.",
  gap: "missing", hold: "check:research.credits (pending)", nc: true, cost: "small", stages: ["G1", "F6"],
  checked: "grep 'credit' over stages/, checks/: G5.md (audio beds) only.",
  found: "SG beast LN12 (2)",
});
add({
  id: "hook-swept", tier: 1, rank: 34, list: "pending",
  lesson: "When a story's hook or title changes, every place it lives changes with it: title, intro, props, refrains, wiki and pictures.",
  q: [["So when the story is updated, make cracking fixes because there's still the $4.", "BRIEF 5.17"]],
  rows: [],
  today: "T2.revise keeps the synthesis, bible and manifest together; nothing reads content, client or wiki for the old hook. Settling the story first (T2) makes it rarer.",
  gap: "missing", hold: "check:story.hook-swept (pending)", nc: true, cost: "small", stages: ["A4", "F1", "F5"],
  checked: "grep 'hook' over checks/: hook-object.check.ts (traces one object).",
  found: "BL 37",
});
add({
  id: "pile-view-marks", tier: 1, rank: 35, list: "A",
  lesson: "A pile view marks no difference that no longer matters to play (cards that came in after a shuffle carry no mark).",
  q: [["Cards that came in after the shuffle don't need to be specifically marked. You can just shuffle.", "BRIEF 5.15"]],
  rows: ["B5.15-shuffle-marks"],
  today: "The first game's default only; G2's \"Few words at rest\" is near it.",
  gap: "scoped", hold: "brief:G2 (B5.15-shuffle-marks rescoped as a carried line, rewritten)", nc: false, cost: "small", stages: ["G2"],
  checked: "jq row B5.15-shuffle-marks (game:four-dollars, pending default).",
  found: "BL 29",
});
add({
  id: "second-family-player", tier: 1, rank: 36, list: "pending",
  lesson: "Another model family both drafts and plays, so the players who certify balance are not one family.",
  q: [["I have a lot of unused chatGPT tokens so you can lean on that as a playtesting model and to do more of the UI design", "owner-ledger L46"]],
  rows: ["L46"],
  today: "brief/cast.ts gives every draft panel a `draft-codex` seat; no player seat of T5, A7 or F6 is another family.",
  gap: "pending", hold: "default:harness/brief/cast.ts (a player seat of another family at T5 and A7)", nc: false, cost: "medium", stages: ["T5", "A7", "F6"],
  checked: "grep codex in brief/cast.ts: drafts(n) only (line 61).",
  found: "PR 17 (said none); SL 48; TN L46",
});
add({
  id: "eval-cost-noise", tier: 1, rank: 37, list: "pending",
  lesson: "An eval's cost and noise are measured before its output is trusted.",
  q: [["why is refitting the test players' cost so much?", "owner-ledger L89"]],
  rows: ["L89"],
  today: "`yard job` prints its bill before it runs; A2 and A5 ask for split-half and a second seed in prose. No gate reads a job's bill or spread.",
  gap: "pending", hold: "check:run.job-bill (pending N4b)", nc: true, cost: "medium", stages: ["A2", "A5", "J1", "F2", "F6"],
  checked: "grep 'job-bill|split-half' over checks/: none.",
  found: "PR 43 (said none); SL 72; TN L89",
});

// ===== Gaps, tier 2: told in a stage text's prose, nothing computes or blocks ======================================
add({
  id: "proposal-gate", tier: 2, rank: 38, list: "B",
  lesson: "Tuning reads the strongest player; an easy or hard reading gets its cause before any number moves; answers and enemy growth come before a cut; a difference counts only on paired seeds with its interval; and options are not evened out.",
  q: [["you should always be playing as the expert. You should always be baselining it against the most skilled version of yourself.", "BRIEF 5.2"], ["Buff answers before nerfing threats.", "saved lesson (P2)"], ["Rest is something that you do when you have to. you should assume that players are playing somewhat optimally", "BRIEF 5.11"], ["it's much easier to finish the cases than it is to fight. Which is fine.", "BRIEF 5.8 (L115)"]],
  rows: ["L64", "L66", "L128", "P2", "P4", "P9", "L70", "L115", "L135"],
  today: "Told in prose: A6.md's proposal gate and F3.md. No check reads run/changes.tsv (only stop/read.ts shows it). The first game's five passes of wrong tuning are its trap.",
  gap: "pending", hold: "check:balance.proposal-gate", nc: true, cost: "medium", stages: ["A6", "F3", "A7"],
  checked: "grep changes.tsv over harness/*.ts: stop/read.ts, intake only; no check.",
  found: "FG 30, 44, 56; PR 24, 28, 61, 70, 72, 76; SL 1, 2, 17, 83; TN gap 5",
});
add({
  id: "human-line-baseline", tier: 2, rank: 39, list: "B",
  lesson: "No balance number is trusted until the harness's own player reaches as far as a strong human's recorded runs of that build.",
  q: [["Mostly this is going to involve self-evals. The problem is that self-evals have to get to make a good game. You have to get good at playing the game.", "BRIEF 5.11 (L129)"], ["I finally beat a run. Can you see what I did?", "BRIEF 5.13"]],
  rows: ["L129", "L120", "L130"], late: [["delve LN42, LN56, LN59", "by hand: the shipped players won 0 of 500 Hard runs while the owner won 2 of 5"]],
  today: "players.ladder (gate A5 F2) certifies a reference against weaker rungs; players.c0 (advisory T8 A5 J2 F2 F8) lists runs where a person got further. Nothing fails a reference that people outplay.",
  gap: "pending", hold: "check:players.go-line", nc: true, cost: "medium", stages: ["A5", "F2"],
  checked: "read registry: players.ladder rows L129, players.c0 advisory; players.go-line not registered.",
  found: "FG 50, 55; SG 37; SL 19",
});
add({
  id: "fire-census", tier: 2, rank: 40, list: "B",
  lesson: "A card, relic or status is done when a player fires it in play, not when its effect is correct.",
  q: [["(no owner words: a repository rule after the SCP inert-bomb retrospective)", "CLAUDE.md; P6"]],
  rows: ["P6"],
  today: "Told in prose: A3's gate words name the fire census (`pnpm sim:coverage`), A5 \"Nothing is dead to the reference\". A3 registers no gate, and no check runs the census.",
  gap: "pending", hold: "check:content.fire-census", nc: true, cost: "small", stages: ["A3", "A5", "F1"],
  checked: "grep 'coverage' over checks/, run/: art coverage only; graph.ts A3 gate words.",
  found: "PR 74; TN P6 and gap 3",
});
add({
  id: "hard-beatable", tier: 2, rank: 41, list: "B",
  lesson: "Tune on Hard, and play at its best, an AI's included, wins about a quarter of Hard runs.",
  q: [["Hard difficulty should be: you're able to win at about 25% of the time with Optimize strategy with full notes", "owner-ledger L53"], ["you should be tuning on hard ... Even an AI player should be able to beat hard.", "BRIEF 5.11"]],
  rows: ["L53", "L131"],
  today: "Told in prose: A6.md and F3.md name hard.beatable, a core band scorecard.ts says decides the grade; no check computes it, so the grade's deciding band is read by hand.",
  gap: "pending", hold: "check:balance.hard-beatable", nc: true, cost: "small", stages: ["A6", "F3"],
  checked: "targets.ts:79 (band, owner, on REFERENCE); registry has no balance.* check.",
  found: "PR 23; SL 15; TN gap 4",
});
add({
  id: "every-game-wiki", tier: 2, rank: 42, list: "B",
  lesson: "Every game ships a manual and a hosted wiki generated from its data: pictures first, one page of every card, every keyword linked with a tooltip to its glossary page, exact where it says always or first, no strategy.",
  q: [["each game to come with a manual ... a wiki. Ideally that's hosted / ... You don't need strategy", "BRIEF 1.7 (L51)"], ["wiki should show a lot more pictures with the cards", "owner-ledger L101"], ["pages in the wiki should be linked ... hovering over should give a tooltip", "owner-ledger L103"], ["I want to be able to see at a glance what all the cards do", "owner-ledger L104"]],
  rows: ["L51", "L101", "L103", "L104", "L54", "L84", "L112", "B5.15-patterns"],
  today: "Told in prose: W1.md and F5.md. W1 and F5 register no gate; `pnpm game` runs `wiki:check` only when game.json names a wiki, and only four-dollars does; packages/wiki/src/manual.ts:155 hard-codes the first game's hero.",
  gap: "pending", hold: "check:wiki.pages (and a generic manual)", nc: true, cost: "medium", stages: ["W1", "F5"],
  checked: "read loops/game.ts:10-11, 67-69 (wiki step only with a manifest wiki); grep wiki games/*/game.json: four-dollars only; manual.ts:155.",
  found: "PR 21, 25, 50, 52, 53, 87; SL 28-32; TN gap 9; FG 36, 42",
});
add({
  id: "player-text-true-now", tier: 2, rank: 43, list: "B",
  lesson: "Player text says what is true now, precisely and concisely, never how it came to be, and nothing from the workshop (draft, measured, a rule or stage id) reaches the player.",
  q: [["when you're writing something you don't include the process of achieving it. You only write about the end result ... both precise and concise", "owner-ledger L102"], ["Excess 'unmeasured'", "BRIEF 5.21"]],
  rows: ["L102"],
  today: "Told in prose: WORDS.md rule 7, A1, T7, G2, W1, F5. words.cold-read gates only at F6 (a model reader); delve's rule id lived on screen to A1.",
  gap: "pending", hold: "check:engine.player-text-words", nc: true, cost: "small", stages: ["A1", "A3", "A4", "F5"],
  checked: "registry: words.cold-read gate F6 only; grep 'unmeasured|changed from' over checks/: readers/words.ts plant only.",
  found: "PR 51; BL 50; SG 12; SL 27, 34; TN gap 10",
});
add({
  id: "no-cap-for-safety", tier: 2, rank: 44, list: "pending",
  lesson: "No cap or condition exists only to keep a card safe; a true infinite is the one thing a cap answers.",
  q: [["even the design of Mean Drunk: you put in a limit that said, 'as long as your grit is no more than 3.' Why? ... games are meant to feel like you're breaking the game a little bit", "BRIEF 5.10"]],
  rows: ["L125"],
  today: "Told in prose: A3's gate words, A3.draft, judge, referee, A6 and F3 refuse a cap put back. The row's census does not exist.",
  gap: "pending", hold: "check:content.cap-census (pending E3)", nc: true, cost: "medium", stages: ["A3", "A6", "F3"],
  checked: "graph.ts A3 gate words; registry: no content.* check.",
  found: "PR 59; SL 8; TN gap 6",
});
add({
  id: "fight-bands", tier: 2, rank: 45, list: "pending",
  lesson: "Ordinary fights cost a spread and take a few turns, the risky route leaves a better build, enemies grow by act on the reference's curve against a bold build, and an act is judged by the build that leaves it.",
  q: [["Ordinary hallway fights should cost health and often can cost a lot of health.", "BRIEF 5.2"], ["because elites drop better gear ... you want to be playing a more risky Act 1 intentionally", "BRIEF 5.2"], ["enemies gain significantly in health over each act", "BRIEF 5.10"], ["Look up the general average number of rounds and see if we're way the fuck off.", "BRIEF 5.2"]],
  rows: ["L65", "L67", "L68", "L69", "L77", "L123"],
  today: "Told in prose: A6.md names fights.spread, pace.median-turns, elites.by-choice; A4 and F1 the growth by act. No check reads any of them, so A6 can end on the bold bands alone.",
  gap: "pending", hold: "check:balance.fight-spread, balance.pace, balance.risky-route-pays, balance.enemies-grow-by-act, balance.leaving-build (pending Z2)", nc: true, cost: "medium", stages: ["A4", "A6", "F1", "F3"],
  checked: "read A6.md band list; registry: A6 has bold.* and fights.first-turn only.",
  found: "PR 27, 29, 30, 31, 33, 58; SL 3-6, 10; TN gap 7",
});
add({
  id: "luck-greed-picks", tier: 2, rank: 46, list: "pending",
  lesson: "Greed is a real judgment and sometimes punished, luck does not gate a win, few cards are always picked, and skill pays: a stronger player wins more and can streak.",
  q: [["as greedy as you can get away with ... sometimes that combo just never shows up and it's a dead card", "BRIEF 5.3"], ["what you want to avoid is a scenario where Only the luckiest runs get through", "BRIEF 5.11"], ["some imbalance is fine as long as there aren't a lot of cards that you're like, 'This is always pick'", "owner-ledger L34"], ["if you're able to win 1 in 4 times then I should be able to streak", "owner-ledger L49"]],
  rows: ["L71", "L134", "L34", "L49"],
  today: "Told in prose: F3's Luck and greed (luck.poor-start, luck.greed-after-luck), A6/F3 buff an always-pick's rivals, F3 skill.ladder; players.ladder fails a rung worse than the one below. No check reads the luck, greed, picks or skill bands.",
  gap: "pending", hold: "check:balance.greed-after-luck, balance.always-picks, balance.skill-pays (pending Z2)", nc: true, cost: "medium", stages: ["A6", "F3"],
  checked: "read F3.md; registry: no balance.* check.",
  found: "PR 11, 19, 32, 65; SL 18, 52, 62; TN L34 L49 L71 L134",
});
add({
  id: "regular-generated", tier: 2, rank: 47, list: "pending",
  lesson: "Regular is generated from Hard by one small step, never tuned by hand.",
  q: [["Look at how closely, in terms of total damage numbers, the Slay the Spire on Max Ascension and on Normal are.", "BRIEF 5.11"]],
  rows: ["L132"],
  today: "Told in prose: F3.md \"generated ... by one step (regular.step), never by hand\".",
  gap: "pending", hold: "check:balance.regular-generated (pending Z1)", nc: true, cost: "small", stages: ["F3"],
  checked: "read F3.md; registry: none.",
  found: "PR 63; SL 16; TN L132",
});
add({
  id: "status-worth-using", tier: 2, rank: 48, list: "pending",
  lesson: "Every status is worth building around, and damage grows through several systems that multiply, with a damage-over-time status strong enough to carry a build.",
  q: [["the giving one, Expose, that ends after the turn ends, is fairly weak.", "BRIEF 5.8"], ["it's more like there are multiple systems combining ... there's just not enough bleed.", "BRIEF 5.10"]],
  rows: ["L116", "L122"],
  today: "Told in prose: A6.md names status.not-dead and bold.systems-multiply; T3.draft and A3.draft say \"multiply\". bold.routes (band A3 A6) lists L122 and counts routes, not multiplication. Both rows are the first game's.",
  gap: "scoped", hold: "check:balance.no-dead-status, bold.systems-multiply (pending Z2)", nc: true, cost: "medium", stages: ["A3", "A6", "F3"],
  checked: "registry: bold.routes rows include L122; no check reads status.not-dead.",
  found: "FG 45, 52; SL 9",
});
add({
  id: "newcomer-curve", tier: 2, rank: 49, list: "pending",
  lesson: "A competent first-timer wins about one run in four on Regular, read after Hard and never used as the dial.",
  q: [["About one in four", "BRIEF 5 (L43)"]],
  rows: ["L43"],
  today: "Told in prose: F3 reports the newcomer rung; target regular.newcomer is advisory and uncalibrated; the row is the first game's.",
  gap: "scoped", hold: "check:balance.newcomer-on-regular (advisory, pending Z2)", nc: true, cost: "small", stages: ["F3"],
  checked: "targets.ts regular.newcomer (advisory); F3.md.",
  found: "FG 19; SL 51",
});
add({
  id: "encounter-data-rules", tier: 2, rank: 50, list: "pending",
  lesson: "Encounters come in more than one shape, a run offers more than it can take, every multi-step encounter says in order or together, and nothing counts down or fires on an announced turn.",
  q: [["every encounter can have a different mechanism", "BRIEF 1.4"], ["They can't chase everything. They have to decide.", "BRIEF 1.4"], ["I don't want a timer.", "BRIEF 5.4"], ["For each case you have to decide also whether the actions need to be done concurrently or they can be done in parallel.", "BRIEF 5.4"]],
  rows: ["L19", "L22", "L75", "L79"],
  today: "Told in prose: A4.md (shapes, offers exceed, in order or together, no clock) and A3.draft; the rows are the first game's and wait on unbuilt content checks.",
  gap: "scoped", hold: "check:content.encounter-shapes, content.offers-exceed-takes, content.steps, content.no-clock (pending D1)", nc: true, cost: "small", stages: ["A4"],
  checked: "read A4.md; registry: no content.* check.",
  found: "FG 5, 8, 32, 35; SL 25",
});
add({
  id: "input-affordances", tier: 2, rank: 51, list: "pending",
  lesson: "Any card anywhere shows its upgraded face, a scarce action can be opened and left unspent, a choice over several cards is one panel, every enemy's hover shows its pattern, and every card face carries its rarity.",
  q: [["when I right-click on a card, I should be able to see the upgraded version", "BRIEF 5.9"], ["I should be able to back out if I want to check the study", "BRIEF 5.9"], ["it should show you all the cards at once", "BRIEF 5.12"], ["only some enemies have the Wiki and the mouseover showing their attack patterns", "BRIEF 5.15"], ["card rarity should have a visual indication", "BRIEF 5.14"]],
  rows: ["L118", "L119", "L141", "B5.15-patterns", "B5.14-rarity-shown"],
  today: "Told in prose: G2.md's Standing affordances line holds all five; screen.pending-choice holds the hand uncovered. No check reads the peek, the back-out, the one panel, the hover pattern or the rarity mark.",
  gap: "pending", hold: "check:screen.input, screen.affordances, content.affordance-census (pending S2, D1)", nc: true, cost: "medium", stages: ["G2", "G4"],
  checked: "read G2.md; registry: no screen.input or screen.affordances.",
  found: "FG 47, 48, 57, 75; PR 87; BL 27, 30",
});
add({
  id: "engine-promises", tier: 2, rank: 52, list: "pending",
  lesson: "What the text says is what the game does: text is rendered from effects, and a mechanic that claims to stack is better used twice than once.",
  q: [["a lot of the mechanics, when built, simply didn't work as promised", "owner-ledger L52"], ["if I scry 3 ... and then I scry 3 again, then I should actually see 5 cards", "BRIEF 5.12"]],
  rows: ["L52", "L26", "L142"],
  today: "Told in prose: A1.md (rendered from effects; play each stacking promise twice), A3.contract's test that no card carries a text field; core engine/scry.ts. The engine checks are unbuilt.",
  gap: "pending", hold: "check:engine.text-from-data, engine.promise-examples (pending D1)", nc: true, cost: "medium", stages: ["A1", "A3"],
  checked: "read A1.md; registry: no engine.* check.",
  found: "FG 12; PR 22; SL 31; TN L52",
});
add({
  id: "first-turn-answerable", tier: 2, rank: 53, list: "pending",
  lesson: "A first turn's hit can be answered from the opening hand, and fights that hit a hand with no answer are measured.",
  q: [["if you don't get defense, that's in your first turn and they're attacking the first turn. That's really rough", "BRIEF 5.24"]],
  rows: ["B5.24-first-turn"],
  today: "fights.first-turn (advisory A4 A6 F1 F3) lists such fights and never blocks; A4.md says it.",
  gap: "pending", hold: "check:fights.first-turn as a gate once its probe reads the hand whole (its own header)", nc: false, cost: "medium", stages: ["A4", "A6", "F1", "F3"],
  checked: "read first-turn.check.ts header (advisory until the probe reads the hand whole).",
  found: "BL 61; SG 25; SL 75",
});

// ===== Held: none (a check, a default, an edge, a stop part, or the deciding stage's brief holds it) ================
// fix: the ledger work List A does so the ledger reads it as held.
const held = (id, lesson, rows, today, hold, stages, found, fix) => add({ id, lesson, rows, today, gap: "none", hold, nc: false, cost: "small", stages, found, fix });
held("asks-first", "A run writes its asks down and settles its workflow before it builds.", ["L1"], "edge T0>T1.", "default:harness/graph.ts (edge T0>T1)", ["T0", "T1"], "TN L1");
held("codebase-as-should-be", "Build for the codebase as it should be; nothing old binds.", ["L2"], "carried line at T4 A1 A2 A3 A4 F1.", "brief:T4,A1,A2,A3,A4,F1", ["T4", "A1", "A2", "A3", "A4", "F1"], "TN L2");
held("quality-over-tokens", "Quality comes first; token cost never skips a stage or ends a run.", ["L3"], "run/bill.ts; head.md never stop for token cost.", "default:harness/run/bill.ts", ["every"], "PR 1; SL 49; TN L3");
held("harness-is-product", "The product is the harness; a game is data plus a theme.", ["L4"], "scaffold.ts.", "default:harness/scaffold/scaffold.ts", ["T0"], "PR 2; TN L4");
held("read-reference-games", "Read the reference game first and the deckbuilders nearest the theme; one card pool is enough.", ["L5"], "parity.screen-list (gate T2 G2) lists L5; T1.architect.", "check:parity.screen-list", ["T1", "T2", "G2"], "PR 3; TN L5", "rebind L5 to check:parity.screen-list");
held("reference-for-reasons", "A reference game is read for why its makers chose, and a remembered figure is only a direction.", ["L80"], "research.tags (gate T1), parity.screen-list; carried at T1 T3 A6 F3.", "check:research.tags", ["T1", "T3", "A6", "F3"], "PR 34; TN L80", "rebind L80 to check:research.tags; drop T1 from its carry (printed twice)");
held("evals-decide", "Design choices are settled by measured play, so players are part of the harness.", ["L10"], "run/state.ts merges only after yard check.", "default:harness/run/state.ts", ["every"], "PR 7; TN L10");
held("stage-order", "Research comes before design, the story and the style before the mechanic, the mechanic before content that depends on it, competing drafts before the build, the whole run rough before fine tuning, and art and balance side by side once mechanics are pinned.", ["L32", "L13-story", "L13-style", "L17", "L11", "L92", "L36"], "edges of graph.ts.", "default:harness/graph.ts (edges)", ["T1", "T2", "T6", "T3", "T4", "T5", "A1", "A4", "A6", "G3"], "TN; SL 70");
held("one-game-then-motion", "One game is made first, and its making becomes the repeatable motion; every game is three acts built by the harness's own stages, and a stage a harness gap blocks is unblocked by fixing the harness.", ["L12", "LN1"], "cmd/new.ts; graph.ts; head.md asks to the harness.", "default:harness/cmd/new.ts", ["T0"], "PR 8; BL 33; SG 1, 9", "write an every-game row for LN1's half (optional)");
held("story-decided-first", "The hook, title and villain are settled at the story stage before anything is built, shown first at the theme stop, and no identifier carries the title or the hook.", ["L13-story"], "T2.draft and T2.synthesis; stop/story.ts opens on title, hook, villain.", "brief:T2 (T2.draft) + default:harness/stop/story.ts", ["T2", "T8"], "BL 38; SG 7", "write an every-game row for 5.17 (optional); later check:story.no-title-ids");
held("hook-fits-tone", "A hook's stakes fit the story's tone and carry the whole run.", ["B5.14-hook"], "T2.draft, T2.judge; story.hook-object advisory.", "judge:T2 judges", ["T2"], "FG 76; BL 28; SG 8", "rescope B5.14-hook (its rule names the four dollars: write a new every-game row)");
held("few-story-beats", "Few essential story beats; encounters carry the texture and some link.", ["L14"], "carried T2 A4 F1.", "brief:T2,A4,F1", ["T2", "A4", "F1"], "TN L14");
held("authored-spine", "Each act has an authored spine with a pool of one-off pieces around it.", ["L15"], "carried T2 A4 F1.", "brief:T2,A4,F1", ["T2", "A4", "F1"], "TN L15");
held("pieces-read-as-intended", "Whatever pieces a run shows read as intended, every encounter has an opening, and a passage joins it to the next.", ["B5.14-pieces", "L111"], "story.pieces-read-as-intended (gate T2 A4 F1).", "check:story.pieces-read-as-intended", ["T2", "A4", "F1"], "FG 41; BL 10; SL 39", "rescope L111");
held("cast-with-wants", "The story is written from an outline with a recurring cast who have wants, a fear and a voice.", ["B5.14-outline"], "T2.draft; story.cast-wants advisory.", "brief:T2 (T2.draft)", ["T2", "A4", "F1"], "FG 63; BL 8; SL 37", "rescope B5.14-outline");
held("one-villain", "One villain, met in Act 1, stands behind every act's boss.", ["B5.14-villain"], "T2.draft, A4.md; story.villain-graph advisory.", "brief:T2,A4 (stage texts)", ["T2", "A4", "F1"], "FG 65; BL 11", "rescope B5.14-villain (its rule says bankroll; reword)");
held("boss-reason", "Each act shows why its boss must fall before the fight.", ["B5.14-boss-reason"], "story.spine-must (gate T2 A4 F1).", "check:story.spine-must", ["T2", "A4", "F1"], "FG 64; BL 9; SL 38", "rescope B5.14-boss-reason");
held("act-seams", "Each seam has a closing and an opening scene, a full or near-full heal, and no forced fight after a boss.", ["B5.14-seams"], "A4.md Between acts; T2.draft; story.seams advisory; scaffold bossHealMissing 0.", "brief:T2,A4 (stage texts)", ["T2", "A4", "F1"], "FG 62; BL 6, 7; SL 41", "rescope B5.14-seams");
held("optional-pays", "Every optional step pays something, and no text says a step has no effect.", ["B5.14-optional-pays", "B5.14-optional-words"], "A4.md Objectives that pay; story.no-text-says-no-effect (gate A4 F1).", "check:story.no-text-says-no-effect", ["A4", "F1"], "FG 73; BL 21, 22; SL 42", "rescope B5.14-optional-pays");
held("collectible-finale", "The last confrontation may be built from what the run collected, so the path taken is the one the ending needs.", ["B5.14-ritual"], "story.collectible (advisory, a story method default T2 A4 F1); the ritual itself is the first game's.", "check:story.collectible (advisory default)", ["T2", "A4"], "FG 72; BL 18");
held("one-face-one-person", "Every enemy and person has a picture of their own.", ["B5.14-skin"], "story.one-face-one-person (gate G1 G3 F1), art.built, screen.wired.", "check:story.one-face-one-person", ["G1", "G3", "F1"], "BL 19; SL 43");
held("intro-exists", "A run opens with an introduction that says who the player is and why he is here.", ["L109"], "screen.intro-read (gate G4 J1 F1 F6) lists L109.", "check:screen.intro-read", ["G4", "J1", "F1", "F6"], "FG 38", "rescope L109 and rebind it to check:screen.intro-read");
held("places-between-fights", "Between fights the player is in a place: a home, a map with character, services as places, a shop scene.", ["L110"], "art.coverage (gate G3 J1 F1); T2.draft; J1 pilot plays the home and a shop.", "check:art.coverage", ["T2", "G3", "J1"], "FG 39; SL 69", "rescope L110");
held("words-said-aloud", "Every line is one a person would say aloud in that moment and a newcomer understands, judged cold, and a game's period and trade talk stays in its people's mouths.", ["B5.21-words", "B5.22-period-talk"], "words.cold-read (gate F6), words.cold-read-list (advisory T7 A4 G4 J1 F1 F5); WORDS.md.", "check:words.cold-read", ["T2", "T7", "A4", "G4", "F5", "F6"], "BL 48, 53; SG 11, 14; SL 33");
held("few-words-at-rest", "Words say only what the picture and the numbers cannot; the accepted fight screen's word budget holds on every screen; no label names what the picture shows.", ["L60", "L108", "L74"], "screen.words-at-rest-fight (gate T7 G2 G4 J1 F1 F6); screen.glyphs; G2 traps.", "check:screen.words-at-rest-fight", ["T7", "G2", "G4"], "FG 27, 37; BL 49; SL 24", "rescope L60, L108");
held("no-one-choice-page", "No page with one choice: with one way to play, the game opens straight into it.", [], "WORDS.md rule 8; T7, G2; screen.harder-way fails a page with one way on; screen.one-tuning; the play server opens a game straight in.", "check:screen.harder-way + check:screen.one-tuning", ["T7", "G2", "G4"], "BL 51; SG 13; SL 35", "later check:screen.one-choice");
held("one-tuning", "A game shows one tuning, with Regular and Hard the only choice.", ["B5.19-one-tuning", "L50"], "screen.one-tuning (gate G2 G4 J1 F1 F6); core Tuning.", "check:screen.one-tuning", ["G2", "F4"], "BL 39; SL 13, 53; PR 20", "rebind L50 to default:harness/scaffold/content/index.ts");
held("combat-by-eye", "Combat reads by eye: intents as symbol and number, statuses under their owner, sentences behind a hover.", ["L74", "L8"], "screen.glyphs, screen.truth (gates); A4 readable patterns.", "check:screen.glyphs", ["T7", "G2", "G4"], "SL 24; PR 5", "rebind L8 to a default under packages/core (enemy patterns)");
held("pending-choice-visible", "A pending choice never hides the hand or looks like the turn's end.", ["L100"], "screen.pending-choice, screen.hand-veiled, screen.first-look (gates).", "check:screen.pending-choice", ["T7", "G2", "G4"], "SL 66");
held("no-clipping", "No control is ever clipped.", ["L140"], "screen.clipping (gate).", "check:screen.clipping", ["T7", "G2", "G4"], "TN L140");
held("graceful-resize", "Resizing never pops, jumps or blanks the screen.", ["B5.13-resize"], "screen.resize-sweep (gate).", "check:screen.resize-sweep", ["T7", "G2", "G4"], "BL 3");
held("runs-recorded", "Every run is recorded as its start and actions, replayable, in one format for people, bots and models, and read back.", ["B5.13-record", "B5.13-beat"], "screen.recording-replays (gate J1 F6); cmd/owner-runs.ts; players.c0.", "check:screen.recording-replays", ["T7", "J1", "F6"], "BL 4, 5; FG 61", "rescope B5.13-beat");
held("figures-alive", "Figures idle, react when hit and move to attack, from a pose plan made at the style stage, as paper dolls with a few poses each.", ["LN5", "L39"], "T6.draft pose plan; T7, G2, G4 Alive; tools/art/people.ts; the shell's motion in gfx:input.", "default:tools/art/people.ts + brief:T6,T7,G2", ["T6", "T7", "G2"], "FG 78; BL 32; SG 6; PR 15", "rescope LN5 (its rule names Four Dollars: write a new every-game row)");
held("style-picked-side-by-side", "The art direction is picked from candidates shown side by side on composed game screens, vibrant and not busy.", ["L56", "L57"], "T6 panel and judge; art.vibrancy-and-busyness, art.screens (bands).", "check:art.vibrancy-and-busyness", ["T6", "G1"], "FG 23, 24; SG 34", "rescope L57");
held("not-orange-on-black", "A named style matches real examples of it, and no look drifts to orange on black.", ["L58"], "art.hue-spread (band T6 G1 G3 F1); T6.draft.", "check:art.hue-spread", ["T6", "G1", "G3"], "FG 25; SL 36; SG 34", "rescope L58");
held("weather-where-it-belongs", "Weather belongs to the scenes that have it, never every screen.", ["L59"], "art.weather (advisory G3 F1); G3.md.", "brief:G3 (G3.md)", ["G3", "F1"], "FG 26", "rescope L59");
held("art-chatgpt-plan", "Pictures are made on the owner's ChatGPT plan through Codex, never through a paid image API.", ["L37", "P14"], "tools/art/codex_image.py; head.md never-list.", "default:tools/art/codex_image.py", ["T6", "G1", "G3"], "PR 13; SL 60");
held("art-procedural-mix", "Art mixes generated pictures with parts drawn in code.", ["L38"], "tools/art/jobs.ts; T6.draft.", "default:tools/art/jobs.ts", ["T6"], "PR 14");
held("kind-of-look-anyones", "A kind of look (voxel, pixel, print) is anyone's and may be built from models; only one work's own property is barred.", [], "T6.draft (built treatments; a kind of look is anyone's); tools/art/built. T6.draft offers building only where the theme's game is made of blocks.", "brief:T6 (T6.draft)", ["T6"], "BL 70; SG 31", "widen T6.draft's built line to any look made of models (optional)");
held("sound", "Sound effects are synthesized and music is CC0.", ["L47"], "audio.report (gate G5 J1).", "check:audio.report", ["G5"], "FG 22; SL 61", "rescope L47");
held("not-a-clone", "A new game's turn plays unlike the reference game's and unlike every earlier game's defining mechanic.", ["LN2", "LN3"], "T3.draft and T3.judge (a copy ranks last).", "brief:T3 (T3.draft) + judge:T3 judges", ["T3"], "BL 34; SG 2, 3", "write an every-game row (optional)");
held("growth-systems", "A game gives several complementary ways to grow in power.", ["L9"], "mechanic.contract (gate T4) reads the plan's growth systems; T3.draft.", "check:mechanic.contract", ["T3", "T4"], "PR 6; TN L9", "rebind L9 to check:mechanic.contract");
held("risk-not-progress", "A drawback is paid on a later turn and never takes progress already made on the defining mechanic.", ["L62"], "mechanic.contract (gate T4) lists L62; T3 gate words.", "check:mechanic.contract", ["T3", "T4"], "FG 29", "rescope L62");
held("risk-above-curve", "A risk resource's cards sit above the curve by about what their bill costs.", ["L29", "L73"], "A3.draft Power with a price.", "brief:A3 (A3.draft)", ["A3"], "FG 15; SL 62", "rescope L29; later check:content.risk-cards-above-curve");
held("spike-and-routes", "Each archetype has a route that breaks the game a little once arranged, more than one route exists, and no scaler reaches its height alone or beside any cards.", ["L124", "B5.24-routes", "L114"], "bold.spike-proved, bold.routes, bold.one-route (bands A3 A6 F3); mechanic.scales (gate T4); T3.draft, A3.draft.", "check:bold.spike-proved + check:mechanic.scales", ["T3", "T4", "A3", "A6", "F3"], "BL 60, 63, 64; SG 21, 22, 35; SL 7, 74; FG 43", "rescope L114; later check:mechanic.routes at T5");
held("power-with-price", "A compounding payoff keeps a large upside and a steep cost of its own.", ["P1"], "carried T3 A3 A6 F3; A3.draft.", "brief:T3,A3,A6,F3", ["T3", "A3", "A6", "F3"], "PR 69; SL 84", "bind P1 (pending brief to brief)");
held("snowball-is-genre", "The best runs snowball, and that is the genre.", ["L133"], "carried T3 A3 A6 F3.", "brief:T3,A3,A6,F3", ["T3", "A3", "A6", "F3"], "PR 64; SL 18", "bind L133");
held("archetypes-at-strongest", "A pool holds a few archetypes, each built at its strongest, and no weak archetype ships.", ["L25", "P3"], "A3.draft Each archetype at its strongest; A6 names archetypes.worth-building.", "brief:A3 (A3.draft)", ["T3", "A3", "A6"], "FG 11; PR 71; SL 81", "rescope L25; later check:balance.archetypes-worth-building");
held("cards-differ", "Cards differ in what they do, and a mechanic is served by cards that work with it without naming it.", ["L35"], "A3.draft; A3's sameness judge and referee.", "judge:A3 judge-sameness", ["A3"], "PR 12; TN L35", "later check:content.sameness");
held("rarity-identity", "Rares are the swingiest and generally strongest cards with a shape of their own; uncommons sit between.", ["B5.14-rarity"], "A3.draft's rare line.", "brief:A3 (A3.draft)", ["A3"], "PR 85; BL 25", "later check:content.rarity-identity");
held("answers-cheap", "Counterplay to one strategy is cheap, general removal dearer, a sweeper dearest.", [], "A3.draft Answers priced low.", "brief:A3 (A3.draft)", ["A3"], "SL 83");
held("boss-acts", "A boss's and an elite's turns ask something of the player.", ["B5.24-boss-acts"], "fights.boss-acts (gate A4 F1 F3).", "check:fights.boss-acts", ["A4", "F1", "F3"], "BL 62; SG 23; SL 76");
held("harder-way-shown-and-pays", "A harder fight is marked with its pay drawn before it is chosen, and pays more than every plain fight of its act.", ["B5.24-harder-shown", "B5.24-harder-pays"], "screen.harder-way, fights.harder-pays (gates).", "check:screen.harder-way + check:fights.harder-pays", ["A4", "T7", "G2"], "BL 65, 67; SG 26, 27; SL 77");
held("arrivals-wait", "An enemy that arrives during the player's turn shows its intent first and acts a turn later.", ["L117"], "core rule 54 (packages/core engine/enemy-turn.ts) for every game on the core.", "default:packages/core (rule 54)", ["A1"], "FG 46", "rescope L117 and rebind to its core path");
held("pile-edge-shuffle", "An effect that reads more cards than the draw pile holds shuffles the discard in, as a draw does.", ["L144"], "core engine/scry.ts; A1.md pile edge.", "default:packages/core (engine/scry.ts)", ["A1"], "FG 59", "rescope L144 and rebind to its core path");
held("lingering-earns-nothing", "Lingering in a fight earns nothing, and fighting everyone is a full way through with no bonus.", ["L76"], "core rule 182 (engine/waves.ts); A4.md; A5 ablation.", "default:packages/core (rule 182)", ["A4"], "FG 33; SL 64", "rescope L76");
held("staging-makes-sense", "People stand where the action puts them, bystanders are in the picture and plainly not targets, and no step happens where it would not.", ["L78"], "A4.md actor, subject and bystanders; G4.md; screen.staging (reader advisory).", "judge:G4 and J1 lookers + screen.staging", ["A4", "G4"], "FG 34; SL 26", "rescope L78");
held("death-restarts", "Death restarts the whole run.", ["L42"], "the core keeps no checkpoint.", "default:packages/core", ["A1"], "FG 18; SL 58", "rescope L42 and rebind to a core path");
held("reward-size", "A card reward offers three or four cards.", ["L6"], "scaffold offerSize 3; target owner.reward-size.", "default:harness/scaffold/content/index.ts", ["A3"], "FG 1", "rescope L6 and rebind to the scaffold default");
held("standard-size", "A game is standard roguelike size, and its card and relic pools may be larger.", ["L44"], "A3.draft counts (content.counts advisory target).", "brief:A3 (A3.draft)", ["A3"], "FG 20; SL 59", "rescope L44");
held("complexity-by-play", "Whether a mechanic is too complex is found by play, not argued.", ["L30"], "T5 first-timer seats; A7 and W1 count surprises.", "judge:T5 and A7 first-timers", ["T5", "A7"], "FG 17", "rescope L30");
held("front-page-teaches", "The wiki's front page teaches the main mechanics and how the game differs from the genre, in minutes.", ["L105"], "W1.md front page; A7 first-timers read only it.", "judge:A7 first-timer", ["W1", "A7"], "PR 54; SL 67");
held("keywords-shared", "Behaviours shared across games share one set of keywords, mapped to the genre's word.", ["L107"], "core CHASSIS_WORDS and CLASSIC_STATUSES; W1.md glossary.", "default:packages/core", ["W1"], "PR 56; SL 67", "rebind L107 to a core default");
held("cards-ranked", "Which cards are good and which are bad is a standing output, and the harness finds what each upgrade is worth.", ["L106"], "A5's lab values cards by use and copy, upgrades and relics; stop part Spoilers.", "brief:A5 (A5.md)", ["A5", "F2"], "PR 55; FG 79 (said missing: A5's lab values upgrades)");
held("strategy-layers", "A player's strategy has a run layer, a turn layer and a note on each enemy, and the harness has players at several levels.", ["L33", "L31"], "A5 and F2 strategy file; packages/discover, packages/players.", "brief:A5,F2", ["A5", "F2"], "PR 9, 10; TN L31 L33", "bind L33; rebind L31 to default:packages/discover");
held("tune-down-from-strong", "Tuning starts from the overtuned build and steps slightly down, never up from cautious.", [], "F3.md Tune down from strong; A3.draft err high; F4 the bold build.", "brief:F3 (F3.md)", ["A3", "F3", "F4"], "BL 40; SL 12", "write an every-game row (optional)");
held("hard-centre-carried", "A person's verdict that Hard is right becomes the centre tuning keeps, and a new game starts from the carried one.", ["L121"], "F3.md \"carried from another game until a person gives a verdict\".", "brief:F3 (F3.md)", ["F3"], "FG 51");
held("strong-on-purpose", "A strong tool the player times is strong on purpose, a weak option is fixed by making it stronger, and no tuning step evens options out.", ["L70", "L135"], "F3.md Unequal on purpose; A6 buff the rivals.", "brief:A6,F3", ["A6", "F3"], "FG 30, 56", "see proposal-gate");
held("players-report-numbers", "The harness says in numbers how each of its players does on the shipped tuning, on Regular and on Hard, and which builds it finds.", [], "players.ladder (gate A5 F2); F3 reports the reference and the newcomer rung.", "check:players.ladder", ["A5", "F2", "F3"], "BL 44");
held("public-shelf", "Every finished game is on a public shelf a visitor picks from, and each run played there is recorded without a name and read back as numbers.", ["L97"], "run/pin.ts; run/site-runs.ts; F7.", "default:harness/run/pin.ts", ["F7"], "PR 48; BL 46; SL 56");
held("questions-once", "Questions wait for the first stop, after the asks and workflow are written down.", ["L40"], "stop part Questions.", "default:harness/stop/page.ts (Questions)", ["T8"], "PR 16");
held("three-stops", "A game has three default stops and a mode with none, and a choice that waited on the owner is made, reported and reversible.", ["L137", "L45", "L63"], "cmd/new.ts; cmd/go.ts; stop page decisions.", "default:harness/cmd/new.ts", ["T8", "J2", "F8"], "PR 26, 67; BL 47; SG 10; SL 50; FG 21", "rescope L45 (a stop part: already every game's in effect)");
held("direction-two-steps", "A direction is built as the asked step and one beyond, both playable.", ["L138", "B5.11-swingier"], "cmd/direction.ts; F4.", "default:harness/cmd/direction.ts", ["F4"], "FG 60; PR 68; SL 11");
held("example-numbers-move", "An example's numbers move when play says so, reported with the reason, never asked about; an unclear instruction is decided, said and carried on.", ["L81", "L82"], "stop parts Changes and Read as; head.md.", "default:harness/stop/page.ts (Changes, Read as)", ["T8", "J2", "F8"], "PR 35, 36; SL 23");
held("power-cut-shown", "A change that removes player power is shown with its reason before the owner asks.", ["L127"], "stop part Changes; A6 changes.tsv.", "default:harness/stop/page.ts (Changes)", ["J2", "F8"], "PR 60");
held("go-ahead", "Agents launch without asking; deploys and irreversible acts wait for the owner's yes.", ["L48", "L98"], "head.md never-list; run/guard.ts.", "default:harness/head.md", ["every"], "PR 18, 49; SL 47");
held("process-hygiene", "A stage closes every process it started, browsers close after use, and waiting can be told from stuck.", ["L83", "L90", "L91", "L96", "L85"], "run/stage.ts refuses a live process; head.md Browsers and slots; cmd/advance.ts STATUS.md.", "default:harness/run/stage.ts", ["every"], "PR 37, 38, 44; SL 71, 73; BL 77", "rebind L90 to default:harness/head.md; rebind L85's status half");
held("playable-head", "A playable build of the current head always exists.", ["L99", "L85"], "run/stage.ts step 4 rebuilds the play copy at every stage end; J1 and F6 leave a build served.", "default:harness/run/stage.ts", ["every"], "PR 39 (right); SL 71 and TN L85, L99 (said pending: wrong, read run/stage.ts:17, 888-914)", "rebind L85, L99 to default:harness/run/stage.ts");
held("headless-two-loops", "The game plays headless, gameplay and graphics each have one fast loop, and the whole game in a browser is tested once at the end.", ["L86", "L87"], "run/lanes.ts; graph.ts J1 F6; jobs.one-head.", "default:harness/run/lanes.ts", ["every"], "PR 40, 41; SL 44, 45");
held("fix-without-asking", "A defect the harness finds is fixed without asking, and every real defect gets a regression test.", ["L88", "P7"], "shapes/look-fix.js; head.md Defects.", "default:harness/shapes/look-fix.js", ["every"], "PR 42; TN P7", "drop P7's carry 'every' (head.md says it: printed twice in every brief)");
held("work-to-main", "Work goes to the main branch and is pushed, and no gate depends on hosted CI.", ["L93", "L94"], "run/push.ts; head.md never-list hosted CI.", "default:harness/run/push.ts", ["every"], "PR 45, 46; SL 46, 54", "rebind L94 to default:harness/head.md");
held("on-disk", "What matters is on disk at all times, and long agents keep a notes file they read first.", ["L113", "P15"], "run/state.ts; brief/generate.ts; head.md Notes.", "default:harness/run/state.ts", ["every"], "PR 57, 80");
held("method-defaults", "Each run works in its own worktree and commits at milestones, never replaces source with a loader, compares a change with the game before it, fans out repeated work, revives dead agents from transcripts, names what ran when it claims green, and names existing tools in its briefs.", ["P5", "P10", "P11", "P12", "P13", "P16", "P18"], "lab.ts, verdict.ts, guard.ts, stage.ts, several.js, shapes.ts; P13 carried.", "default:harness/run/stage.ts", ["every"], "PR 73, 77-82; SL 85, 87");
held("report-no-offer", "A report ends with what was done and what is open, never an offer of automation.", ["P17"], "carried to every stage.", "brief:every", ["every"], "SL 86");
held("parallel-and-judgment", "Many asks run as parallel workflows, and judgment runs on the strongest model.", ["L139"], "brief/cast.ts JUDGMENT; carried T2 T3 T6 A3.", "default:harness/brief/cast.ts", ["T2", "T3", "T6", "A3"], "TN L139", "rebind L139 to default:harness/brief/cast.ts and drop its carry (the code holds it)");
held("fetch-fallback", "When a page cannot be fetched, try the site's API, then the browser.", ["L55"], "carried T1.", "brief:T1", ["T1"], "TN L55");
held("licensed-entries", "A game names only the entries of licensed material its research marks usable.", ["LN12-licence"], "research.entries (gate F6, gameRows) for every game that keeps an entries file; T1.architect asks for one.", "check:research.entries", ["T1", "F6"], "BL 74; SG beast LN12 (2)");
held("push-guard-secrets", "The guard before a merge refuses only keys and tokens, never a name, an address or a file name.", [], "run/guard.ts scans secrets only since 2026-12-08.", "default:harness/run/guard.ts", ["every"], "BL 36", "write a row (optional)");
held("owner-sends-back", "The owner's word at a stop sends a run back to named stages, and what he did not fault is kept.", [], "cmd/back.ts (`yard back --to <stage> --stands`).", "default:harness/cmd/back.ts", ["T8", "J2"], "BL 71", "write a row (optional)");
held("panel-revise-findings", "A panel's revise round takes only the referee's findings, and each draft names its routes and what each scaler grows with.", [], "T2/T3/T6.revise; T3.draft; mechanic.scales.", "brief:T2,T3,T6 (revise texts)", ["T2", "T3", "T6", "T4"], "SG beast LN13-LN15");

// ===== Remarks that are one game's alone, or no game's lesson (not lessons; listed so the census is whole) ===========
const ALONE = [
  ["L16, L18, L41", "the first game's theme, its dual-use cards and choose-one (its mechanic)", "FG 2, 3, 4"],
  ["L72, L72-ten", "the drinking table's numbers (the every-game part is owner-numbers-as-given)", "FG 31"],
  ["L75-turn", "the fifth turn as the first game's example (the every-game part is encounter-data-rules: no clock)", "FG 32"],
  ["L120, L130", "the Grit card and the owner's winning deck (the every-game part is human-line-baseline)", "FG 50, 55"],
  ["B5.9-shop-rest", "an open question on the first game's shop and Rest (the every-game part is in input-affordances)", "FG 49"],
  ["B5.14-beats-act1, B5.14-beats-act2, B5.14-beats-act3, B5.14-flood", "the first game's plot beats and its flood", "FG 67-70; BL 13-16"],
  ["L56", "a style pick the owner withdrew in his next message", "FG 23"],
  ["5.19 starter upgrades", "one variant's upgrade numbers (the lesson is lone-card-trim)", "BL 42"],
  ["LN4, delve 5.16 theme", "delve's theme (its lessons are theme-of-its-kind and not-a-clone)", "SG 4; BL 35"],
  ["5.23 'Intro is fine.'", "a verdict on delve's text intro, superseded by 5.24 the same day", "BL 54; SG 15"],
  ["5.23 'make one more game'", "a dictated slip, read as 'play one more game'", "BL 55; SG 16"],
  ["5.24 boss directions", "ideas for delve's last boss (the rule is boss-acts)", "SG 24"],
  ["5.25 'a decent roguelike'", "the mechanic stands (the default is owner-sends-back)", "SG 32"],
  ["5.19 'Minecraft playable next'", "an order of work", "BL 45"],
  ["LN6, LN8, LN9, LN10, LN11, LN12-cage, LN19", "the beast's premise, goal, tone, abilities, cage verb and horrors scared of him (its video frame LN18 and its map LN21 are cited under owner-numbers-as-given and map-shows-ahead)", "BL 72, 75, 76, 79, 81"],
  ["L95", "no game's lesson: messages to the maintainer's other sessions", "PR 47; TN L95"],
  ["B5.15-rl", "a question answered once (docs/yard/research/rl-player-feasibility.md); nothing waits on it", "PR 88; BL 31"],
  ["memory lfs_purpose", "deploys copy the art whole; no game's lesson", "SL 88"],
];

// ---- the build lists ----------------------------------------------------------------------------------------------
// First-game rows that stay the first game's: the game's alone, or a verdict on its own build.
const STAY_SCOPED = new Set(["B5.11-swingier", "L16", "L18", "L41", "L56", "L72", "L72-ten", "L75-turn", "L120", "L121", "L130", "B5.9-shop-rest", "B5.14-beats-act1", "B5.14-beats-act2", "B5.14-beats-act3", "B5.14-flood", "B5.14-ritual"]);
const rescope = () => {
  const out = new Set();
  for (const o of L) for (const id of o.rows) if (byId.get(id)?.scope === "game:four-dollars" && !STAY_SCOPED.has(id)) out.add(id);
  return [...out].sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
};
const LIST_A = [
  ["rows.json: rescope to every-game the first game's rows whose lesson is every game's",
    rescope().join(" "),
    "A row a registered check names is then printed in a new game's brief at that check's stages (generate.ts ownerRows), and a carried line reaches the stages carry.json names, with no other change. Where a rule or a carried line is in the first game's words (case, office, drink, Rest, style B, the four dollars, the occult, the Ragman, Four Dollars), rewrite it to the lesson's sentence in lessons.json and keep the quote. Bindings stay: a loose row never holds a gate. These stay the first game's: " + [...STAY_SCOPED].join(" ") + "."],
  ["rows.json: new every-game rows, his words as the quote (remarks with no row, or a later game's row in its own words)",
    "B5.27-run-page (5.24 + 5.27; brief line carried T6 T7 G2 G4) · B5.24-intro-pictured (5.24; pending check:gate:screen.intro-pictured) · B5.25-kind (5.25; brief line carried T1 T2 T3 T6) · B5.23-act1 (5.23; brief line carried A6 A7 G4 F3) · B5.19-lone-card (5.19; brief line carried A6 F3) · B5.23-hidden (5.23; brief line carried A4) · B5.23-undo (5.23; brief line carried G2 G4 A7) · B5.26-send-up (5.26, 5.27; brief line carried T1 T2 T6 T7) · B1.4-risk-relics (1.4, the first message; brief line carried T3 A3) · P19 (saved lesson 'nerf the CARDS, not the deck composition'; brief line carried A6 F3) · optional, for the census only: B5.16-own-turn (LN2, LN3), B5.17-story-first, B5.17-push-guard, B5.19-tune-down, B5.25-back",
    "Ids follow schema.ts's pattern; each rule one sentence; mark and binding from his words (5.19 and 5.23 kept)."],
  ["rows.json: holders changed",
    "LN22 and L20 then → check:gate:screen.map-shows-ahead · L103, L54 then → check:gate:wiki.pages (L84 and L112 are loose: they stay on their advisories) · B5.24-intro-pictured → check:gate:screen.intro-pictured · L7, L23, L28, B5.14-rarity-guidelines, B5.15-shuffle-marks → pending brief lines (carried as below) · L24 and B5.14-office → one brief line, the services at one home (carried T2 T3 A4) · L5 → check:parity.screen-list · L80 → check:research.tags · L9 → check:mechanic.contract · L109 → check:screen.intro-read · L33, L133, P1 → brief (bound) · L50, L8, L107, L31, L42, L117, L144, L6 → defaults at existing paths (scaffold, packages/core, packages/discover) · L85, L99 → default:harness/run/stage.ts · L90, L94, P7 → default:harness/head.md · L139 → default:harness/brief/cast.ts",
    "Each bind is `yard note --bind`. A check holder only where the check already names the row (ledger/check.ts:168); every other check-to-be stays `pending` with B's exact id."],
  ["carry.json",
    "add the new rows' stages, and L7 (A4 A6 F3), L23 (T2 A4 A6), L28 (T3 A3), B5.14-rarity-guidelines (A3), B5.15-shuffle-marks (G2), L24 (T2 T3 A4); drop P7 'every' (head.md says it), L139 (cast.ts holds it), and T1 from L80 (printed twice at T1). L21, L25, L27, L61, B5.13-weak-caller, B5.14-tone and B5.14-optional-list keep their entries and reach every game once rescoped (L27's and B5.14-tone's lines rewritten first)",
    "A carried line costs one line in each brief and nothing on a 500-word page."],
  ["stage texts (where the rule belongs in the text; word counts from brief/test/stage-texts.test.ts)",
    "T2.draft (415 words): the run-between-fights line reworded so the genre's branching map is allowed and its golden rule stated, and the intro as two or three pictured screens beside the seams · T1.architect (388): the belongs list also names a sent-up person's, company's or product's marks, and the reader brief names the verbs and looks a player of the genre expects · T2.judge (153): 'is it unmistakably of the kind the theme names?' · T3.draft (275): hidden information comes with an answer the player can see and choose · T6.synthesis (320): a look direction from the owner is built as the asked step and one beyond · A6.md (500, replace words): the gate's first bullet exempts trimming a card over its rarity's spread alone (5.19), and Power meets power names an expert's easy Act 1 as no finding (5.23)",
    "Every other full text (A3, A4, G2, G4, F3) gets the lesson as a carried line, not prose."],
  ["head.md",
    "Defects line: 'An owner's number or worked example is built first exactly as given, with its dated comment, and moves only with a cause row' · a Scratch line: each seat's scratch files under run/scratch/<stage>/r<round>/<seat>/, a finished marker trusted only from its own process",
    "head.md is in every brief and has no page limit."],
];

const LIST_B = [
  ["screen.map-shows-ahead", "gate", "data (frame facts)", "T7 G2 G4 J1 F1 F6", "LN22, L20", "On every page where the player chooses a way on (harder-way.check.ts `waysOn`, `drawnBy`), every way draws its stop's kind in words or an attribute, not only the harder one; where the content's leads branch past the next stop, the page draws those stops and their kinds too.", "a run page whose plain ways carry no kind; a map page that draws only the next row", "medium"],
  ["content.owner-numbers", "gate", "data", "A1 A3 A4 F3", "P8", "Every row in the game's scope marked owner-number, or whose line says 'built first exactly as given', is named by its id in a dated comment under yard/games/<game>/ and in a test under its test/ folder; a changed value has a changes.tsv row with its cause.", "a game with an owner-number row and no comment naming it", "small"],
  ["balance.proposal-gate", "gate", "data (run/changes.tsv and verdict stamps)", "A6 F3 A7", "L64 L66 L128 P2 P4 L70 L115 L135", "Every kept changes.tsv row names its target check, cause, paired-seed interval excluding zero, the rung it was read on (the reference), and eases or hardens; a cut needs a failed growth trial row, a loop-finder infinite, or (5.19) the card's lab value over its rarity's spread; a row whose purpose is evening pick rates or evening the ways through fails.", "a cut with no cause; a cut with no growth trial", "medium"],
  ["content.fire-census", "gate", "lab (`pnpm sim:coverage`)", "A3 A5 F1", "P6", "Runs the fire census and fails a card, relic or status no player fired, unless the pack states its cause.", "a card whose cost exceeds the most energy a turn gives", "small"],
  ["players.go-line", "gate", "reference (people's runs, players.c0's data)", "F2", "L129 (pending on it now); the first game's L120 and L130, which stay its own, are the plants' source", "No recorded human run of this build gets further on its seed than the certified reference's best; c0's list becomes the gate's faults.", "a fixture human run that outreaches the reference", "medium"],
  ["balance.hard-beatable", "band", "reference (the ladder job's result)", "A6 F3", "L53 L131", "The reference rung's Hard win rate with its interval against hard.beatable; the grade's deciding band gets a verdict.", "a ladder result with the reference at 10%", "small"],
  ["wiki.pages", "gate", "data (the built wiki model)", "W1 F5", "L51 L101 L104 L103 L54", "game.json names a wiki and its checks pass (rules, examples, behaviour, patterns, text, links, manual); every card, relic, enemy and status page has a picture; one page lists every card; every glossary term in page text is a link. The manual generator stops naming the first game's hero (packages/wiki/src/manual.ts:155).", "a game.json naming no wiki; a card page with no picture", "medium"],
  ["screen.intro-pictured", "gate", "data (frame facts)", "G4 J1 F1 F6", "B5.24-intro-pictured (new row)", "The intro is two or more pages, each with a picture of the game's own and words under its target budget. Built with the shell's pictured Intro (packages/shell; ask T2-intro-pictures, open on delve and beast) and the scaffold's intro.ts.", "a text-only intro", "medium"],
  ["content.summons-census", "advisory", "data (enemy patterns)", "A4 F1", "L126 B5.13-summons B5.13-weak-caller", "Prints calls per enemy action and heads per room, and lists an enemy that calls two at once or a room whose heads exceed its line; no stat ratio against the caller (5.13: not test-enforced).", "an enemy whose one action calls two", "small"],
  ["engine.player-text-words", "gate", "data (pack, client and wiki strings)", "A1 A3 A4 F5", "L102", "processWords (packages/wiki/src/player.ts) and WORDS.md rule 7's workshop words (draft, measured, unmeasured, rule and stage ids) in no player string.", "a card name with '(draft)'; a tooltip with a rule id", "small"],
  ["content.iterations-carried-census", "advisory", "data (rows.json, registry, carry.json)", "T0 F8", "LN20 L136", "Lists every-game rows held pending or none, game-scoped rows held by a check (their check runs on every game), and game-scoped rows with a carried line (a lesson told to one game).", "a game-scoped row held by a registered check", "small"],
  ["content.rare-pity", "advisory", "data (economy, boss offers)", "A3 A4 F3", "B5.14-rarity-boss", "Lists a game whose economy has rarePity.perCommon 0 and names no counterpart, and a boss offer that is not rare-only. With it, the scaffold writes the pity on (harness/scaffold/content/index.ts) with its dated example.", "the scaffold's old { start: 0, perCommon: 0 }", "small"],
];

const PENDING = [
  ["screen.run-page-read", "reader", "run-page-in-world: a model reader asks of each run-page frame where the player is, what is being chosen and what is shut (screen.first-look's cache)"],
  ["fights.hidden-answered", "lab", "hidden-intent-answer: share of foe turns hidden, lifts on offer and taken by the strongest player"],
  ["content.services-at-home", "data", "services-at-home"],
  ["screen.styled-controls", "data", "styled-controls: the skin has its own end-turn and energy entries"],
  ["screen.input (S2)", "data", "staged-cards-kept, input-affordances: peek, back out, staging kept"],
  ["screen.affordances / content.affordance-census (S2, D1)", "data", "input-affordances: rarity mark, every enemy's hover pattern"],
  ["fights.harder-pays ceiling", "data", "elite-pay-ceiling"],
  ["content.cap-census (E3)", "data", "no-cap-for-safety"],
  ["balance.fight-spread, balance.pace, balance.risky-route-pays, balance.enemies-grow-by-act, balance.leaving-build, balance.healthy-run-death (Z2)", "sim/lab", "fight-bands, healthy-run-survives; Act 1's spread read on the newcomer (act1-curve)"],
  ["balance.greed-after-luck, balance.greed, balance.always-picks, balance.skill-pays (Z2)", "sim/lab", "luck-greed-picks"],
  ["balance.regular-generated (Z1)", "data", "regular-generated"],
  ["balance.no-dead-status, bold.systems-multiply, bold.goes-off, balance.archetypes-worth-building (Z2)", "lab", "status-worth-using, spike-and-routes, archetypes-at-strongest"],
  ["balance.newcomer-on-regular (Z2)", "reference", "newcomer-curve"],
  ["balance.lopsided-route (Z2)", "lab", "lopsided-route"],
  ["content.encounter-shapes, content.offers-exceed-takes, content.steps, content.no-clock (D1)", "data", "encounter-data-rules"],
  ["engine.text-from-data, engine.promise-examples, engine.fixed-order-examples (D1)", "engine", "engine-promises"],
  ["content.sameness, content.rarity-identity, content.pays-for-variety, content.risk-cards-above-curve (D1)", "data", "cards-differ, rarity-identity, pays-for-variety, risk-above-curve"],
  ["fights.first-turn as a gate", "lab", "first-turn-answerable, once its probe reads the hand whole"],
  ["mechanic.routes at T5", "lab", "spike-and-routes: the mechanic stage gated, not briefed"],
  ["run.job-bill (N4b)", "data", "eval-cost-noise"],
  ["research.credits", "data", "licensed-credits"],
  ["story.hook-swept, story.no-title-ids", "data", "hook-swept, story-decided-first"],
  ["screen.one-choice", "data", "no-one-choice-page"],
  ["default: harness/stop/story.ts prints the story's lines in play order", "default", "story-shown-to-owner"],
  ["default: harness/stop/page.ts writes the Spoilers part (balance read)", "default", "balance-read-after-owner"],
  ["default: harness/brief/cast.ts gives T5 and A7 a player seat of another family", "default", "second-family-player"],
];

const CONFLICTS = [
  ["5.19 (2026-12-08) over P2 (2026-05-09), L128 and L135 (5.11, 2026-12-06)", "He asked to trim cards over-tuned by themselves and keep enemies that punish a build short of block; A6's proposal gate, built from P2 and L128, refuses any player-side cut until enemy growth was tried and failed. The later words win for a card strong alone or far over its rarity's spread; P2 and L128 still hold for an always-pick (buff its rivals) and for evening pick rates. 5.24 (B5.24-routes) agrees: a lone scaler's fix is a count the player arranges."],
  ["5.23 (2026-12-10) over L64 and L65 (5.2, 2026-12-04)", "An Act 1 that is a pushover for one who knows the game, and a blind first run that loses, are right. fights.spread is read on the reference (targets.ts) and A6 grows enemies against a build too strong for its band, so the earlier rules would harden that Act 1. The later words win for Act 1: its spread and cost bands are read on the newcomer, and an expert's easy Act 1 is no finding."],
  ["5.27 (LN21, LN22) over T2.draft's 'not another game's map or board under new words'", "The line is the maintainer's reading of 5.16 (LN2: the turn should not be a clone). He later asked for 'a more normal map where it has branching paths' and gave the golden rule. The later words win: the genre's branching map is allowed, with its golden rule; LN2 still holds for the turn."],
  ["5.24 over 5.23 (both 2026-12-10)", "'Intro is fine' (delve's text intro), then 'Give me an actual intro ... a couple of screens for cutscenes'. The later words win: the intro is pictured."],
  ["5.13 (2026-12-06) over L126 (5.10, the same day)", "Equal-power summons felt broken (5.10); then 'it doesn't have to be a test-enforced rule', one call is fine, a weak caller with a hard foe is good (5.13). The later words win: summons are counted by an advisory census, never sized against the caller, and no gate holds it (brief-late's proposal of a gate at F1 is refused here)."],
  ["5.19 over L128 (5.11), in one tuning", "'Yes, 2 cards upgraded is powerful' then, on the overtuned mode, 'upgrades shouldn't necessarily be so big'. Not a reversal of L128's principle: the later words set that tuning's upgrade size; options still need not be picked equally."],
  ["B5.14-rarity-guidelines over B5.14-rarity (5.14, one message)", "A rare has its own shape, but 'the rules are guidelines': A3.draft's rare line, read as a rule, would cut an always-welcome rare. The guideline softens the rule; both stay."],
];

const UNSETTLED = [
  "Whether prose is acted on. A stage text tells a new game a lesson; no game has run since the texts changed, so tier 2 (told, not computed) is ranked by judgment, not by a measured miss rate.",
  "Delve's and the beast's own run folders on the live trunks were read by the readers, read only; this join did not reopen them, and took the readers' quotes of the late notes (delve LN43 to LN61, beast LN12 to LN24) as given.",
  "The saved lessons outside the repository (memory files, claudepad Key Findings) were read by the saved-lessons reader only; their quotes here are that reader's.",
  "Whether `fights.spread`, `elites.by-choice` and the other owner bands can be bands at all: the registry refuses a band with no target line, and several of their lines are words ('both ends exist'). Building them needs a number the owner has not given.",
  "Whether `players.go-line` can gate before the owner has played: before J2 there are no human runs of the build but the T8 slice, so it can gate at F2 only.",
  "The beast's map is not built yet (it is at its story and style stages), so whether its run page shows the kinds ahead cannot be read.",
  "Readers disagreed on counts (63 or 64 checks): `find harness/checks -name '*.check.ts'` gives 63, and the registry loads 63 with none refused.",
];

// The order of the gaps: what each would cost a new game the owner plays cold, a lesson he already paid for and would
// meet again at a stop first. Tier is a factor, not the order: a told-in-prose tuning rule he corrected five times
// costs more than a mark on a pile view told nowhere.
const ORDER = ["map-shows-ahead", "run-page-in-world", "intro-pictured", "theme-of-its-kind", "owner-numbers-as-given", "proposal-gate", "act1-curve", "lone-card-trim", "human-line-baseline", "hidden-intent-answer", "summons-counted", "iterations-carried", "every-game-wiki", "fire-census", "rare-pity", "services-at-home", "styled-controls", "send-up-marks", "hard-beatable", "player-text-true-now", "story-shown-to-owner", "balance-read-after-owner", "turn-teased", "seat-scratch-folders", "elite-pay-ceiling", "staged-cards-kept", "healthy-run-survives", "dark-material-lightly", "look-direction-two-steps", "rarity-guidelines", "no-cap-for-safety", "fight-bands", "input-affordances", "constraint-breakers", "pays-for-variety", "risk-relics", "lopsided-route", "status-variety", "optional-reward-menu", "undo-by-lift", "nerf-the-card", "luck-greed-picks", "encounter-data-rules", "engine-promises", "first-turn-answerable", "status-worth-using", "regular-generated", "newcomer-curve", "second-family-player", "eval-cost-noise", "licensed-credits", "hook-swept", "pile-view-marks"];
for (const o of L) if (o.gap !== "none") { o.rank = ORDER.indexOf(o.id) + 1; if (o.rank === 0) throw new Error(`gap not ordered: ${o.id}`); }
if (new Set(ORDER).size !== ORDER.length || ORDER.length !== L.filter((o) => o.gap !== "none").length) throw new Error("ORDER is not the gaps, once each");

// ---- render -------------------------------------------------------------------------------------------------------
const rowOut = (id) => {
  const r = byId.get(id);
  if (!r) throw new Error(`no row ${id}`);
  return { id, scope: r.scope, holder: holderOf(r.holder), binding: r.binding };
};
const quotesOut = (o) => {
  const out = (o.q ?? []).map(([text, source]) => ({ text, source }));
  if (out.length === 0) for (const id of o.rows) { const r = byId.get(id); if (r?.quote) out.push({ text: trim(r.quote), source: `ledger ${id} (${r.date})` }); }
  return out;
};
const lessons = L.map((o) => ({
  id: o.id,
  lesson: o.lesson,
  quotes: quotesOut(o),
  rows: [...o.rows.map(rowOut), ...(o.late ?? []).map(([id, where]) => ({ id, scope: "late note or saved lesson (no ledger row)", holder: where, binding: null }))],
  today: o.today,
  gap: o.gap,
  hold: o.hold,
  new_check: o.nc,
  cost: o.cost,
  stages: o.stages,
  ...(o.gap !== "none" ? { tier: o.tier, rank: o.rank, list: o.list, checked: o.checked } : {}),
  ...(o.fix ? { ledger_fix: o.fix } : {}),
  found: o.found,
}));

const ids = new Set();
for (const l of lessons) { if (ids.has(l.id)) throw new Error(`id twice: ${l.id}`); ids.add(l.id); }
const gaps = lessons.filter((l) => l.gap !== "none").sort((a, b) => a.rank - b.rank);
gaps.forEach((g, i) => { if (g.rank !== i + 1) throw new Error(`rank ${g.rank} at ${i + 1} (${g.id})`); if (!g.checked) throw new Error(`no checked: ${g.id}`); });
const allRows = new Set(lessons.flatMap((l) => l.rows.filter((r) => r.binding !== null).map((r) => r.id)));
// Every ledger row is in a lesson or in the list of remarks that are one game's alone.
const aloneIds = new Set(ALONE.flatMap(([rows]) => rows.split(/[ ,]+/)));
const uncovered = ROWS.filter((r) => !allRows.has(r.id) && !aloneIds.has(r.id)).map((r) => r.id);
if (uncovered.length) throw new Error(`rows in no lesson and not listed alone: ${uncovered.join(" ")}`);
writeFileSync(join(HERE, "lessons.json"), `${JSON.stringify(lessons, null, 2)}\n`);

const count = (f) => lessons.filter(f).length;
const byGap = ["none", "pending", "scoped", "by-hand", "missing"].map((g) => `${g} ${count((l) => l.gap === g)}`).join(", ");
const esc = (s) => String(s).replaceAll("|", "\\|").replaceAll("\n", " ");
const md = [];
md.push("# The audit's lessons: what a new game is told, and what it is not (2026-12-10)");
md.push("");
md.push("The join of the six readers of this folder (first-game-rows, pending-rows, brief-late, second-game, saved-lessons, what-a-new-game-is-told), for BRIEF 5.27 and row LN20: every remark the owner made while the first two games were built, as one list of lessons, each with what holds it for a game with no rows of its own. The data is `lessons.json`; this page and that file are written by `join.mjs` (run `node notes/hn-audit/join.mjs` from `yard/`), which reads each row's scope and holder from `harness/ledger/rows.json` at the time it runs. Read at branch `yard-hn-a`, 8505dccdf.");
md.push("");
md.push("## How a gap was judged");
md.push("");
md.push("- **Held (none)**: a registered check, a default in code a new game runs, an edge of the stage graph or a stop part holds it; or, for a lesson only judgment can read, a line in the brief of the stage that decides it (its stage text, `head.md`, a carried every-game line or a judge's lens). The goal's own list of carriers counts a brief line.");
md.push("- **pending**: an every-game row exists and nothing above holds it. A lesson a machine could read (a count, a band, a census) that a stage text names only in prose is pending too, as tier 2: told, never computed or blocked.");
md.push("- **scoped**: only one game's row or holder has it (`brief/generate.ts` `inScope` drops another game's rows from a new game's briefs; a game-scoped carry.json entry reaches no new game).");
md.push("- **by-hand**: it reached a later game only through a maintainer's late note. **missing**: no ledger row, and nothing above holds it.");
md.push("- Every kept gap was tried again here: the stage texts, `head.md`, the checks, the scaffold, `brief/roles.ts`, `brief/cast.ts`, `targets.ts` and `graph.ts` were searched for what would hold it (the `checked` field says what was run or read). Where a reader was wrong, `found` says so.");
md.push("");
md.push("## Counts");
md.push("");
md.push(`- ${lessons.length} lessons from the six tables' 510 rows (${ALONE.length} more remark groups are one game's alone, listed at the end). Gap: ${byGap}.`);
md.push(`- Gaps by tier: tier 1 (a new game is told nothing that holds it) ${count((l) => l.tier === 1)}; tier 2 (told in prose, nothing computes or blocks it) ${count((l) => l.tier === 2)}.`);
md.push(`- Ledger rows cited: ${allRows.size} of ${ROWS.length}. \`pnpm yard ledger check\` at this head: ok, 113 pending (57 every-game).`);
md.push(`- Readers corrected here: told (what-a-new-game-is-told) and saved-lessons said L85 and L99 pending (run/stage.ts rebuilds the play copy at every stage end); told said B5.14-rarity-boss held (the scaffold writes the pity off); first-game-rows said the upgrade table missing (A5's lab values upgrades); pending-rows said L46 and L89 held (no player seat of another family; no gate on a job's bill).`);
md.push("");
md.push("## The gaps, worst first");
md.push("");
md.push("Ordered by what each would cost a new game the owner plays cold: a lesson he already paid for, met again at a stop, first. The tier (t1 told nothing that holds it, t2 told in prose that nothing computes or blocks) is a factor in the order, not the order.");
md.push("");
md.push("| # | Lesson | Gap | What a new game gets today | What should hold it | List | Checked |");
md.push("|---|---|---|---|---|---|---|");
for (const g of gaps) md.push(`| ${g.rank} | **${g.id}**: ${esc(g.lesson)} | ${g.gap} (t${g.tier}) | ${esc(g.today)} | ${esc(g.hold)} | ${g.list} | ${esc(g.checked)} |`);
md.push("");
md.push("## Build list A: the ledger and the briefs");
md.push("");
md.push("Files: `yard/harness/ledger/rows.json`, `yard/harness/intake/carry.json`, `yard/harness/stages/*.md`, `yard/harness/head.md`. No check, plant, target or scaffold file. Rows that B's checks will hold are written here as `pending` with the exact check id B builds; once B lands, `pnpm yard ledger check` lists them as ready and each is bound with `yard note --bind` (the one step after both).");
md.push("");
for (const [what, items, note] of LIST_A) { md.push(`- **${what}.** ${items}.`); md.push(`  ${note}`); }
md.push("");
md.push("## Build list B: new checks worth building now (twelve)");
md.push("");
md.push("Files: `yard/harness/checks/**`, `yard/harness/plants/**`, `yard/harness/targets.ts` (lines a band or census needs), `yard/harness/scaffold/**` and, for the intro, `yard/packages/shell` and `yard/packages/wiki`. Nothing in A's files. Each check names its rows in its own `rows`; the registry refuses one with no plant, and a gate on a loose row.");
md.push("");
md.push("In the order of the gaps they close (the gap's rank in brackets).");
md.push("");
md.push("| # | Check | Class | Reads | Gates at | Rows | What it holds | Plant | Cost |");
md.push("|---|---|---|---|---|---|---|---|---|");
const B_FOR = { "screen.map-shows-ahead": "map-shows-ahead", "content.owner-numbers": "owner-numbers-as-given", "balance.proposal-gate": "proposal-gate", "content.fire-census": "fire-census", "players.go-line": "human-line-baseline", "balance.hard-beatable": "hard-beatable", "wiki.pages": "every-game-wiki", "screen.intro-pictured": "intro-pictured", "content.summons-census": "summons-counted", "engine.player-text-words": "player-text-true-now", "content.iterations-carried-census": "iterations-carried", "content.rare-pity": "rare-pity" };
const rankOf = (check) => { const l = L.find((o) => o.id === B_FOR[check]); if (!l) throw new Error(`no lesson for ${check}`); return l.rank; };
LIST_B.sort((a, b) => rankOf(a[0]) - rankOf(b[0]));
LIST_B.forEach(([id, cls, level, stages, rows, what, plant, cost], i) => md.push(`| ${i + 1} (${rankOf(id)}) | \`${id}\` | ${cls} | ${esc(level)} | ${stages} | ${esc(rows)} | ${esc(what)} | ${esc(plant)} | ${cost} |`));
md.push("");
md.push("## Pending: the checks and defaults the other gaps wait for");
md.push("");
md.push("| Waits for | Kind | Lessons |");
md.push("|---|---|---|");
for (const [what, kind, lessonsFor] of PENDING) md.push(`| ${esc(what)} | ${kind} | ${esc(lessonsFor)} |`);
md.push("");
md.push("## Where his words conflict (his later words outrank his earlier ones)");
md.push("");
for (const [which, why] of CONFLICTS) md.push(`- **${which}.** ${why}`);
md.push("");
md.push("## What the audit could not read or settle");
md.push("");
for (const u of UNSETTLED) md.push(`- ${u}`);
md.push("");
md.push("## Every lesson");
md.push("");
md.push("| Lesson | Gap | Hold | Rows (scope: holder) | Found by |");
md.push("|---|---|---|---|---|");
for (const l of lessons) md.push(`| **${l.id}**: ${esc(l.lesson)} | ${l.gap} | ${esc(l.hold)}${l.ledger_fix ? `; ledger: ${esc(l.ledger_fix)}` : ""} | ${esc(l.rows.map((r) => `${r.id} (${r.scope.replace("game:", "")}: ${r.holder})`).join("; ") || "no row")} | ${esc(l.found)} |`);
md.push("");
md.push("## Remarks that are one game's alone, or no game's lesson");
md.push("");
md.push("| Rows | What | Readers |");
md.push("|---|---|---|");
for (const [rows, what, who] of ALONE) md.push(`| ${esc(rows)} | ${esc(what)} | ${esc(who)} |`);
md.push("");
writeFileSync(join(HERE, "LESSONS.md"), md.join("\n"));
console.log(`lessons ${lessons.length}; ${byGap}; gaps ${gaps.length}; rows cited ${allRows.size}`);
