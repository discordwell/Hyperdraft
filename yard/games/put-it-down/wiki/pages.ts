// The wiki's pages, made from the data the rules read: a new card, artifact or foe has its page the day it is written.
// The build writes them beside the page (wiki/ask.json), for whoever asks the site a question, and build.ts makes the wiki's own page. What RULES opens
// is book.ts, which takes its words from here. The questions a page answers (questions.ts) stand under its lines, and in its text each is a line too,
// which is what the ask reads.

import { type AskFile, type AskKind, type AskPage, questionLine } from "../../../packages/wiki/src/registry.ts";
import { ARTIFACTS } from "../content/artifacts.ts";
import { NAMES, STOPS, WAY, words } from "../content/words.ts";
import { CARDS, KEPT } from "../fight/cards.ts";
import type { Kind, Way } from "../fight/foes.ts";
import { TO_AN_ACT } from "../content/says.ts";
import { CAGE, CORNER, HEAVIER, KINDS, NOON, RISES, TAKES, TRIPS, WET, everySo } from "../fight/foes.ts";
import { CLINGS, PLAYS } from "../fight/beam.ts";
import { QUESTIONS } from "./questions.ts";
import { terms } from "./terms.ts";

const page = (kind: AskKind, id: string, title: string, lines: readonly string[]): AskPage => {
  const said = lines.join("\n"), questions = QUESTIONS[id], text = [said, ...(questions ?? []).map(questionLine)].join("\n");
  const links = kind === "term" ? [] : terms.terms.filter((t) => (t.forms ?? [t.name]).some((f) => new RegExp(`\\b${f}\\b`).test(said))).map((t) => `t:${t.id}`);
  return { id, kind, title, text, links, ...(questions && { questions }), ...(kind === "term" ? { short: lines[0] ?? "" } : {}) };
};

/** What each way of being is: the line that tells him from everybody else first, and what he does when the turn ends at the latest second. */
export const DOES: Readonly<Record<Way, readonly [string, ...string[]]>> = {
  settle: ["Sits, and weighs 1 more each turn, twice.", "Fallen off, he is as light as he came."],
  put: ["Puts a crate on at the other end each time a turn ends, also when she fell off and gets on again."],
  play: [`Plays each time a turn ends that finds her on it: everybody else on the floor wants it ${PLAYS} more.`, "Throw her off and she does not."],
  jump: ["Jumps as the piano tips: the first throw of a turn passes under him, as long as somebody who is no boy sits on it too.", "When a turn ends he runs to the other end, and in the next he jumps there: 2 more weight that turn.", "Whoever runs into him takes him along.", "Fallen off, he runs round and gets on at the other end."],
  tug: ["Hangs from the end he is nearer to when the turn ends, and pulls: 1 more than he weighs.", "Pull the other end down and he is pulled up onto the lid, or throw somebody off where he hangs: he is hit.", "Alone he gets on like everybody."],
  rope: [`Has a rope round him: where it slopes more than ${CLINGS} he holds on by it, and only somebody or a crate that runs into him takes him along.`, "When the turn ends he does nothing."],
  sleep: ["Is asleep: no slide of his takes anything off him, nor does a push. What runs into him does, and so do music and every key that takes it off him itself.", "When a turn ends he goes 3 places towards the middle seat, and lies there.", "Whoever runs into him stops, and he does not wake. On the middle seat he weighs on neither end.", "With nobody else left he wakes, and a slide takes it off him like anybody."],
  lift: ["One way to meet the lift: Full Up. It stands at her end. Whoever is on the floor there stands in it, and each weight of his lights a square of its sign. A crate lights none.", `It takes ${TAKES.hard} and not one more, on Regular ${TAKES.regular}. When a throw is over and it is just full it goes down with them, and they are home. Too full it stays where it is, and they get on again when the turn ends. It makes ${TRIPS.length} trips.`, "When it has gone down it is back at the end of the turn with the next people, more than it takes, who get on at once. Every turn one more comes up in it, and stands in it as the next one begins."],
  none: ["Wants nothing."],
};
/** The lift's other way, in Mind the Step. */
export const STEP: readonly [string, ...string[]] = [
  `The other way to meet the lift: Mind the Step. Its brake has failed, and the cage hangs under her end, every turn somewhere else: ${CAGE.stops.join(", ")} rungs down, and then from the first again.`,
  "Her end goes down as far as the cage and no further. When the piano is level again it was the lift that took her end up: she carries nothing for it, and each rung lights a square. Pull his end down first, and it was his end that took hers up: those rungs light nothing.",
  `Each time it has taken her end up the piano weighs ${HEAVIER.hard} more at each end, on Regular ${HEAVIER.regular}, for the rest of the fight, whether it was one rung or five.`,
  `When all ${CAGE.squares} squares are lit the piano goes in, and it is won, whoever is still on it. Sending them home wins nothing here, but whoever is home stands at her end no more.`,
  `${everySo(RISES.hard)} one more gets out, on Regular every ${RISES.regular} turns, and at once when nobody is left up here.`,
  "A key that says it is level again has the lift take her end up too: so there can be squares twice in one turn, and it grows heavier twice.",
];
/** From which slope somebody slides. */
export const slidesOf = (k: Kind): string => `Slides ${k.way === "rope" ? `where it slopes ${k.grip} to ${CLINGS}` : `from a slope of ${k.grip} on`}.`;
/** The one question each of them puts to whoever carries it. */
export const ASKS: Readonly<Record<string, string>> = {
  sitter: "Now, or when he hits harder?", aunt: "Whom does it roll through?", boy: "Who runs into him, or do you throw twice?", widow: "Is she off by then?", keeper: "Which end pulls him up again?",
  sailor: "Is a deep pull worth it without him?", night: "Who runs into him?", lift: "Who goes, and who stays?", cage: "This stop, or the next one?",
};
/** The last fight of the second act. */
export const CORNERS: readonly string[] = [
  `Floor ${2 * TO_AN_ACT} is the corner. The stairs are too narrow to turn there, and one end always hangs ${CORNER.awry} rungs lower. Whoever can't hold on slides to it as the turn ends, and loses nothing by that.`,
  `Bring each end down once as far as the disc beside its ladder, and the piano comes round a bit. Then the other end is the low one. ${CORNER.takes.hard} bits and it is round, on Regular ${CORNER.takes.regular}, and that wins the floor, whoever still sits on it. Sending everybody home wins it too.`,
];
const costs = (id: string, cost: number | null): string => (cost === null ? "" : `Costs ${cost === 0 ? "nothing" : `${cost}, ${{ his: "his", hers: "hers", both: "half his and half hers" }[CARDS[id]!.by]}`}. `);

const pages: readonly AskPage[] = [
  page("rule", "u:fight", "A fight", ["A turn begins with the piano level and everybody on it. Your keys put people and things where you want them: along the lid, onto the middle seat, a crate behind them.", "Then you pull one end down, as far as you like. Whoever can't hold on slides, and each place takes off as much as it slopes. The numbers show what will be left before you let go. Somebody is thrown once a turn.", "When you end the turn, they do what the signs over their heads say, whoever fell gets on again, and the two lift the piano level. Each weight that nobody carries breaks a rung, and so does each rung an end hung low that nobody has the strength to lift.", "Everywhere but at the lift it is won when nobody on this floor wants it put down any more, and lost when no rung is left.", "The keys left in your hand go on the discard pile, and you draw new ones."]),
  page("rule", "u:key", "A key", ["What you hold in your hand and play are keys of the piano. The black keys on one are what it costs: his at its left, hers at its right. Each of them has 2 to spend every turn.", "One that can't be played now lies pressed down, and says why where you point at it."]),
  page("rule", "u:undo", "UNDO", ["Takes back what you did last, as often as you like. On Regular it goes back to where the fight began, even after the last rung has broken, or to when you came to the stop you are at. On Hard it goes back until something hidden is shown: a key drawn, a turn ended, a stop come to."]),
  page("rule", "u:afternoon", "The afternoon", [
    `On floors ${NOON + 1} to ${WET} some of them lie asleep on the piano. Whoever sleeps weighs as much as ever and does nothing. A slide, a push or a hit takes it off him like off anybody, and wakes him: he is cross, and wants it a quarter more than he did at first. Music takes it off him and lets him sleep. When only sleepers are left they wake by themselves, and are not cross.`,
    `On floors ${WET + 1} to ${2 * TO_AN_ACT - 1} the stairs have been washed, and everybody lets go one rung sooner. The dots over a head say how steep it has to be for him.`,
    ...CORNERS,
  ]),
  page("rule", "u:map", WAY.name, Object.values(STOPS).map((s) => `${s.name}: ${s.says}`)),
  ...terms.terms.map((t) => page("term", `t:${t.id}`, t.name, t.page)),
  ...KEPT.map((id) => {
    const [now, up] = [words.card(id, 0), words.more(id, 0) ? words.card(id, 1) : null];
    return page("card", `c:${id}`, now.name, [`${costs(id, now.cost)}${now.text}`, ...(up === null ? [] : [`${now.name}+: ${costs(id, up.cost)}${up.text}`])]);
  }),
  ...Object.keys(ARTIFACTS).map((id) => page("trophy", `r:${id}`, NAMES[id] ?? id, [words.artifactWords(id)])),
  ...Object.entries(KINDS).map(([id, k]) => page("foe", `e:${id}`, k.name, [...(k.way === "lift" ? [] : [`${k.thing ? "" : "Wants it more on every floor, and more on Hard. "}Weighs ${k.weight}.${k.grip < 9 ? ` ${slidesOf(k)}` : ""}`]), ...(id === "cage" ? STEP : [DOES[k.way].join(" ")])])),
];

export const ask: AskFile = { v: 1, game: terms.game, title: "Put It Down", relic: ["thing on the lid", "things on the lid"], build: "1", pages };
