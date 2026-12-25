// A step told as what was done. The engine's names are written on controls, as orders ("Play Brace"), so after "before" and
// after "you" they want another form: "before you played Brace". UNDO's words (ui/UndoButton.tsx), the way back on Hard
// (lines.ts) and "Why did I lose?" (packages/lookback) have it from here. A game whose names do not turn says it itself
// (`Engine.did`).

import type { ActionKey, Did, Engine, GameShape, ObsOf } from "../engine.ts";

/** The verbs names begin with that end in "ed" once done. */
const REGULAR: ReadonlySet<string> = new Set(
  (
    "add aim answer ask attack balance bargain beg block bolt burn bury call carry change charge chop claim climb close collect cook copy count couple cover crack crawl crush cure dance dare discard donate drag drain dress " +
    "drop dry duck dump empty end enter exhaust file finish fire fish fix flip fold follow free gather grab guard guess hand haul heal help highball hire hum hurry ignore ink join jump kick kill knock land launch " +
    "lean leap learn lick lift listen load lock look lower mark melt mend mind mix move name offer open pack paint park pass peel pick place plant play plug polish pour practise press promise pull push raise reach " +
    "refuse release remove repair rescue rest return rip risk rob roll row sail save scrape search shout shove shuffle sift sign skip smash smell sort spare stay step stop store strap strip stuff swallow swap talk " +
    "tame taste thank tie tip touch trade train trap trust try tuck turn upgrade use visit wade wait walk warm wash watch whistle wish work wrap wrestle"
  ).split(" "),
);
/** And the others: what one did, and what one had done. */
const ODD: Readonly<Record<string, readonly [did: string, done: string]>> = {
  bend: ["bent", "bent"],
  bet: ["bet", "bet"],
  bind: ["bound", "bound"],
  bite: ["bit", "bitten"],
  blow: ["blew", "blown"],
  break: ["broke", "broken"],
  bring: ["brought", "brought"],
  build: ["built", "built"],
  buy: ["bought", "bought"],
  catch: ["caught", "caught"],
  choose: ["chose", "chosen"],
  come: ["came", "come"],
  cut: ["cut", "cut"],
  dig: ["dug", "dug"],
  do: ["did", "done"],
  draw: ["drew", "drawn"],
  drink: ["drank", "drunk"],
  drive: ["drove", "driven"],
  eat: ["ate", "eaten"],
  fall: ["fell", "fallen"],
  feed: ["fed", "fed"],
  feel: ["felt", "felt"],
  fight: ["fought", "fought"],
  find: ["found", "found"],
  fly: ["flew", "flown"],
  get: ["got", "got"],
  give: ["gave", "given"],
  go: ["went", "gone"],
  grow: ["grew", "grown"],
  hang: ["hung", "hung"],
  have: ["had", "had"],
  hear: ["heard", "heard"],
  hide: ["hid", "hidden"],
  hit: ["hit", "hit"],
  hold: ["held", "held"],
  keep: ["kept", "kept"],
  kneel: ["knelt", "knelt"],
  lay: ["laid", "laid"],
  lead: ["led", "led"],
  leave: ["left", "left"],
  lend: ["lent", "lent"],
  let: ["let", "let"],
  lie: ["lay", "lain"],
  light: ["lit", "lit"],
  lose: ["lost", "lost"],
  make: ["made", "made"],
  meet: ["met", "met"],
  pay: ["paid", "paid"],
  put: ["put", "put"],
  read: ["read", "read"],
  ride: ["rode", "ridden"],
  ring: ["rang", "rung"],
  rise: ["rose", "risen"],
  run: ["ran", "run"],
  say: ["said", "said"],
  seek: ["sought", "sought"],
  sell: ["sold", "sold"],
  send: ["sent", "sent"],
  set: ["set", "set"],
  shake: ["shook", "shaken"],
  shoot: ["shot", "shot"],
  shut: ["shut", "shut"],
  sing: ["sang", "sung"],
  sink: ["sank", "sunk"],
  sit: ["sat", "sat"],
  sleep: ["slept", "slept"],
  speak: ["spoke", "spoken"],
  spend: ["spent", "spent"],
  split: ["split", "split"],
  stand: ["stood", "stood"],
  steal: ["stole", "stolen"],
  strike: ["struck", "struck"],
  sweep: ["swept", "swept"],
  swim: ["swam", "swum"],
  take: ["took", "taken"],
  teach: ["taught", "taught"],
  tear: ["tore", "torn"],
  tell: ["told", "told"],
  think: ["thought", "thought"],
  throw: ["threw", "thrown"],
  wake: ["woke", "woken"],
  wear: ["wore", "worn"],
  win: ["won", "won"],
  write: ["wrote", "written"],
};

/** "drop" is "dropped", "carry" is "carried", "file" is "filed". */
const ed = (verb: string): string => (verb.endsWith("e") ? `${verb}d` : /[^aeiou]y$/.test(verb) ? `${verb.slice(0, -1)}ied` : /^[^aeiou]*[aeiou][bdgklmnprt]$/.test(verb) ? `${verb}${verb.at(-1)!}ed` : `${verb}ed`);

function pastOf(verb: string): readonly [did: string, done: string] | null {
  const small = verb.toLowerCase();
  return Object.hasOwn(ODD, small) ? ODD[small]! : REGULAR.has(small) ? [ed(small), ed(small)] : null;
}

/** The word a name begins with, or "" where that is no plain word. */
const first = (name: string): string => /^[a-z]+\b(?!['’-])/i.exec(name)?.[0] ?? "";

/** The orders in a name after its first: "End turn: hold the door (take 4)", "Eat it, and go on". A card's name has its verbs in capitals. */
const NEXT = /((?: and |; |: |\())([a-z]+)\b/g;

/** A name's first sentence, without its full stop. The stop of a title ends none: UNDO said "before you played St" of St. Elmo's Fire (2026-12-25). */
function firstSentence(name: string): string {
  const end = [...name.matchAll(/([a-z]*)\.(?= |$)/gi)].find(([, word]) => !/^(?:st|dr|mr|mrs|ms)$/i.test(word!));
  return end === undefined ? name : name.slice(0, end.index + end[1]!.length);
}

/**
 * A name of the engine's told as what was done: "End turn" is "ended the turn". What it tells after its order of what comes
 * is left out ("Land on Trooper: 5 × 3 = 15" is "landed on Trooper"). Where a stop's name stands before the order, the order
 * is told alone: "The Tinker: Walk on" is "walked on". A name that is no order is quoted, without its price: `chose "A warm bed"`; what is said is said.
 */
export function didOf(name: string): Did {
  const said = firstSentence(name).replace(/^end turn\b/i, "end the turn").replace(/^leave behind: ([^,]+)/i, "leave $1 behind");
  const verb = first(said), past = pastOf(verb), colon = said.indexOf(": "), after = colon < 0 ? "" : said.slice(colon + 2);
  if (past === null) {
    if (pastOf(first(after)) !== null) return didOf(after);
    if (/^["“].*["”]$/.test(name)) return { do: `say ${name}`, did: `said ${name}`, done: `said ${name}` };
    const told = `"${firstSentence(name).split(/: |, for /)[0]!}"`;
    return { do: `choose ${told}`, did: `chose ${told}`, done: `chosen ${told}` };
  }
  const rest = said.slice(verb.length, colon < 0 || (/^[a-z]/.test(after) && pastOf(first(after)) !== null) ? undefined : colon);
  const then = (i: 0 | 1): string => rest.replace(NEXT, (all, join: string, next: string) => ((p) => (p === null ? all : join + p[i]))(pastOf(next)));
  return { do: verb.toLowerCase() + rest, did: past[0] + then(0), done: past[1] + then(1) };
}

/** A step from this page, in the game's own words where it has some for it. */
export const didBy = <G extends GameShape>(engine: Pick<Engine<G>, "name" | "did">, obs: ObsOf<G>, key: ActionKey): Did => engine.did?.(obs, key) ?? didOf(engine.name(obs, key));
