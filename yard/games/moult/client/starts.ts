// A way to stand before a boss at once: `?start=stag` opens the page on the act's map with him as the one stop left, on Hard, with a
// deck, relics, jars and health that a run really brought to an act's boss. It is one of the shell's starts (`Engine.starts`): for looking and
// trying, it counts in no row of wins and is written nowhere, and the run under way stays as it was. A reload opens the same again.

import type { CardId, CaseId, FavorId, GameState, RelicId } from "../../../packages/core/src/index.ts";
import { LAST_STOP, createLog, ensureMap, newRun, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { brokeFlag } from "../content/story.ts";
import { MOULT } from "../mechanics/kinds.ts";

/** What she carried to the door: cards by id with a plus for a better one and `x3` for so many, and the bosses she had broken. `trophies`: hard fights won with the Trophy Cord on. */
type Pack = { readonly act: 1 | 2 | 3; readonly hp: number; readonly maxHp: number; readonly gold: number; readonly cards: string; readonly relics: string; readonly jars: string; readonly broke: string; readonly trophies?: number };
const PACKS: readonly Pack[] = [
  {
    act: 1, hp: 61, maxHp: 68, gold: 32, broke: "",
    cards: "arm better cant coverx2 crusher+ cutx3 eyes grit_inx2 holdit lot platex3 plate+ rapx2 tomorrow",
    relics: "wedge couple jack pauldron bud", jars: "ammonia slime",
  },
  {
    act: 1, hp: 58, maxHp: 74, gold: 36, broke: "",
    cards: "arm better chew crusher cutx3 eyes grit_in makedo one platex4 rope+ shutin worry",
    relics: "wedge jack gaff couple pauldron", jars: "glue",
  },
  {
    act: 2, hp: 58, maxHp: 60, gold: 33, broke: "stag", trophies: 3,
    cards: "armx3 better better+ chew crusher+ cutx2 eatone eatone+ eyes four+ grit_inx2 one platex4 rope+ shoulder show shutin twogrew+",
    relics: "wedge splint hook cord oil horn broom aniseed sinkers blanket", jars: "honey blister",
  },
  {
    act: 2, hp: 59, maxHp: 68, gold: 17, broke: "wallfish",
    cards: "after arm better buckram+ chin comeon crusher+ cutx2 eyes front grip grit_in inside platex3 plate+ rap scab set slip topple underx2",
    relics: "wedge cover jack apron grease silk hook irons", jars: "",
  },
  {
    act: 3, hp: 70, maxHp: 70, gold: 194, broke: "stag victualler",
    cards: "after back+ backout buckram buckram+ chin claw+ crusher+ cutx2 door drag eyes first+ front grit_in miss pickin+x2 platex4 room set shutin slab+ slip takedoor topple+ underx2",
    relics: "wedge cuirass couple hook moss kettle trap silk fare peg ticket sinkers aniseed funnel gauge gaff", jars: "",
  },
  {
    act: 3, hp: 65, maxHp: 70, gold: 403, broke: "wallfish number_nine kings_tongue",
    cards: "after backout+ bigger climb+ crusher+ cutx3 door drag+ elbow+ grit_inx2 isthat+ left+ pickin+ platex2 plate+x2 rivets set skin+ slab+ spall+ stand+ stick stool stretch swing+ teneral topple+x2 tryon+ underx2",
    relics: "wedge cuirass grindstone hook token steel bed peg kettle jack bud sinkers trap broom oil irons", jars: "vinegar",
  },
  {
    act: 3, hp: 70, maxHp: 70, gold: 32, broke: "wallfish victualler", trophies: 6,
    cards: "already armx3 better better+ crusher+ cutx3 door drop+ eatone+ eyes four+x3 grit_inx2 legs makedo+ milk pickin+ platex4 scab+ skin+ stick swing teneral tryon under",
    relics: "wedge cord aniseed sinkers cover rasp kettle sledge stone splint pauldron steel trap broom hook shirt cuirass", jars: "ammonia spirit",
  },
];

/** What the address calls a boss whose fight is not named after him; any other is his fight's id without its act: `a1_dor` is `dor`, `a3_loy_you` is `loy-you`. So a new boss has a start of his own. */
const NAMES: Readonly<Record<string, string>> = { a2_nine: "number-nine", a1_forty: "forty-legs", a3_loy: "loy-shells" };

const words = (s: string): readonly string[] => s.split(" ").filter((w) => w !== "");
/** `cut x3`, `cut+`: so many of a card. */
const cardsOf = (cards: string): readonly { readonly card: CardId; readonly upgraded: boolean }[] =>
  words(cards).flatMap((w) => { const [, id, up, n] = /^([a-z_0-9]+?)(\+?)(?:x(\d+))?$/.exec(w)!; return Array.from({ length: Number(n ?? 1) }, () => ({ card: id as CardId, upgraded: up === "+" })); });

function before(fight: CaseId, { act, hp, maxHp, gold, cards, relics, jars, broke, trophies }: Pack, n: number): GameState {
  const deal = { places: { [act]: { boss: fight } }, last: [] };
  const state = newRun(game, { seed: seed(n >>> 0), difficulty: "hard", deal, deck: cardsOf(cards), relics: words(relics) as RelicId[], flags: words(broke).map(brokeFlag) }), { run } = state;
  Object.assign(run, { act, hp, maxHp, gold, favors: words(jars) as FavorId[] });
  if (trophies !== undefined) run.mech = { ...run.mech, [MOULT]: { ...(run.mech![MOULT] as object), trophies } };
  delete run.map;
  // One way through the act lies behind her, any one: all of it but its last stop.
  const map = ensureMap({ game, state, log: createLog(false) });
  let at = map.stops.find((s) => s.row === 0)!;
  while (at.kind !== LAST_STOP) {
    map.at = at.id;
    map.taken.push(at.id);
    map.passed.push(...map.stops.filter((s) => s.row === at.row && s.id !== at.id).map((s) => s.id));
    run.day = at.row + 2;
    at = map.stops.find((s) => s.id === at.to[0])!;
  }
  state.screen = { screen: "board" };
  return state;
}

export const STARTS: Readonly<Record<string, (seed: number) => GameState>> = Object.fromEntries(
  ([1, 2, 3] as const).flatMap((act) => {
    const packs = PACKS.filter((p) => p.act === act);
    return Object.values(game.content.cases).filter((c) => c.act === act && c.tier === "boss").map((c, i) => [NAMES[c.id] ?? c.id.slice(3).replaceAll("_", "-"), (n: number) => before(c.id, packs[i % packs.length]!, n)]);
  }),
);
