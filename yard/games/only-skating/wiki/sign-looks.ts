// What each sign looks like, in the two to five words somebody types who does not know what it is called (client/glyphs.tsx
// draws them; packages/wiki `OwnEntries.signLooks`), and the signs of the page that are neither a word of the game nor over
// a foe: on a card, on the page, in a place's rule, and each place's own.

import type { Address, SignEntry } from "../../../packages/wiki/src/entries.ts";
import { DOES, thingGlyph } from "../client/place-marks.ts";
import { game } from "../content/index.ts";
import { caseLineOf } from "../mechanics/line/data.ts";
import { spotSays, spotSign } from "../mechanics/line/spots.ts";
import type { SpotDoes } from "../mechanics/types.ts";

/** By the glyph's name. A place's stand by their thing, below. */
const LOOKS: Readonly<Record<string, string>> = {
  // the four kinds, the gods whose marks are cut from them, and The Great No's signs against each
  spin: "yellow round arrow, circle", grind: "orange bench, rail, table", hands: "green open hand, palm", flip: "blue skateboard, arrow over it",
  "god-spin": "purple cracked round arrow", "god-grind": "purple cracked bench, rail", "god-hands": "purple cracked hand", "god-flip": "purple cracked skateboard, arrow",
  "no-spin": "yellow arrow crossed out red", "no-grind": "orange bench crossed out red", "no-hands": "green hand crossed out red", "no-flip": "blue skateboard crossed out red",
  "net-spin": "yellow arrow under a net, web", "net-grind": "orange bench under a net, web", "net-hands": "green hand under a net, web", "net-flip": "blue skateboard under a net, web",
  // blows, and what else a foe does
  hit: "red splash, splat, blot", hit_coin: "red splash and a coin", cue: "two red splashes", penance: "red splash on a card", spares: "red splash crossed out",
  grows: "white arrow pointing up", aim: "crosshair, target", armour: "white shield", mend: "white plus, cross", arrive: "man in an open door", flee: "man running away",
  seized: "card and a minus", kept: "fist holding a card", whistle: "red stop sign, octagon", grabbed: "man in a giant fist", roped: "rope round an orange bench",
  marked: "skateboard tipped up, falling", heckled: "two diamonds, one crossed out red", shorthanded: "three cards and a minus", framed: "magnet with a skateboard on it", fee: "bill and a coin, receipt",
  collect: "shield and a minus", "no-guard": "shield with a red slash", cleared: "map pin and a minus", sand: "heap of sand, pile", sign: "pencil, pen writing", letter: "closed envelope", first: "number one",
  // what stands on somebody
  lantern: "lantern with a purple flame", oath: "two links, chain", yanked: "broken sword", interest: "percent sign", up_late: "beetle, round belly half full", seen: "open eye",
  fat: "drops, water, oil", gets_up: "kneeling man, arrow up", unreached: "man behind a brick wall", on_base: "man on a stepped stone base", holds_rope: "rope between two posts",
  // hers
  grip: "skater, arms out, balancing", guard: "white shield", energy: "lightning bolt, flash", health: "green heart", gold: "two coins", debt: "torn note, IOU", closing: "man and arrow, left",
  wipeout: "fallen skater, board upside down", held: "anvil over a head", whistled: "red stop sign, octagon", line: "zigzag line, two dots", trick: "small skateboard", times: "big yellow x, cross",
  land: "arrow down onto a skateboard", ride: "skateboard and arrow, right", decay: "coloured bars getting shorter", stale: "zigzag arrow going down", ultimate: "white star", crowd: "people cheering, arms up",
  skate: "two people on one skateboard", draw: "stack of cards, face down", discard: "two loose cards",
  // the map
  act: "four strokes round a diamond", fight: "skull", hard: "skull with spikes", stash: "open box, crate", shop: "market stall, awning", rest: "fire in a barrel, oil drum", boss: "crown",
  // on a card
  hush: "card with a number struck through", "no-trick": "skateboard crossed out red", eaten: "card, arrow up", worm: "worm, squiggle", put_by: "hourglass on a card", stamped: "egg with a crack",
  wheel: "skateboard wheel, ring, a number beside it", chip: "card torn in two", otherkind: "ring of four colours", falls: "man lying on his back", inhand: "fan of three cards", turns: "clock",
  // on the page
  deck: "box of cards", map: "folded map", relic: "cog over a skateboard", upgrade: "spanner, wrench", shut: "closed door", "no-land": "arrow down crossed out red",
  // what a place's rule does
  strikes: "man and a white burst", over: "chequered flag, finish", nobody: "man crossed out red", heavier: "hammer, mallet", lighter: "small hammer, mallet", plate: "strongbox on wheels, safe, wagon", prize: "present on a card, gift",
};

/** Each place's sign, by the thing it is drawn as. */
const THINGS: Readonly<Record<string, string>> = {
  helmets: "helmets on the stairs", pram: "wheelbarrow, wheels in it", bell: "bell", doors: "two open doors", steps: "steps, pyramid", flight: "staircase, stairs", wheels: "two hanging wheels", wheel: "wheel with spokes", poster: "wanted poster, portrait",
  "great-bell": "bell ringing", windows: "window", scales: "scales, balance, justice", tram: "tram, train from the front", reflection: "skateboard and its reflection", stopper: "block knocked off a kerb", statue: "statue without a head", parapet: "crumbling castle wall",
  bones: "bone", rules: "two people on a bench", lamp: "two pillars, columns", signs: "red road sign, post", hour: "clock, dial", hammers: "two hammers",
  furrow: "man dragged, sliding", holes: "three holes in a row", daylight: "light through a wall", stamp: "rubber stamp", forms: "stack of papers, forms", chains: "bowl on two chains", floater: "man floating over a ring", letters: "the letters OWE", lid: "tank, lid coming off, brick on it",
  poles: "two striped poles", shelves: "shelves", pots: "stack of cooking pots", gap: "arrow jumping a gap", beam: "girder with a crowd on either end", pot: "steaming cauldron, pot on legs", fists: "raised fist", plank: "girder, two men",
  case: "glass case, dome", sea: "three keyholes", ledges: "six squares", rope: "rope between two posts", shadow: "sundial", water: "pipe pouring water, waves", stars: "steel plate with a hole", frame: "skateboard on a wall", letter: "closed envelope", number: "door open a little",
  paddle: "two magnets, horseshoes", cloth: "cracked slab, broken stone", hand: "stone hand, broken fingers", shapes: "dashed outlines, dotted squares", curtain: "empty arch, archway", pane: "cracked glass case, broken glass", wall: "notice board, writing", marks: "floor with two streaks", hung: "hanging hook, coat hanger", deep: "steps down, arrow",
  receiver: "dancer on one toe on a slab",
};

const CARD = "On a card", PAGE = "On the page", RULE = "In a place's rule", PLACES = "The places";

/** What a place's rule can do, whose sign is none of those over a foe (client/place-marks.ts says each). */
const IN_A_RULE: readonly SpotDoes[] = ["strikes", "over", "nobody", "heavier", "lighter", "plate"];
const NAMED: { readonly [K in SpotDoes]?: string } = { strikes: "Hits them", over: "Over", nobody: "Nobody comes", heavier: "Heavier", lighter: "Lighter", plate: "Off the Wagon" };
const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Each place by its sign: the fight's name, and the sentence that stands over it as it begins. It opens with whoever stands
 * there (`to`), so that nobody finds a place before its act. A boss's place is found by the boss (`placeLooks`): whose it
 * is is not said ahead of his act.
 */
const places: readonly SignEntry[] = Object.values(game.content.cases).sort((a, b) => a.act - b.act).flatMap((c): SignEntry[] => {
  const key = c.tier === "boss" ? undefined : caseLineOf(game, c.id)?.trick, says = key === undefined ? null : spotSays(key, false);
  return says === null ? [] : [{ sign: thingGlyph(spotSign(key!, false)!.thing), name: c.name, line: says.says, to: `e:${c.enemies[0]!.enemy}` as Address, under: PLACES }];
});
/** What a boss's place is drawn as, by the boss. */
export const placeLooks: Readonly<Record<string, string>> = Object.fromEntries(Object.values(game.content.cases).flatMap((c) => {
  const key = c.tier === "boss" ? caseLineOf(game, c.id)?.trick : undefined;
  return key === undefined ? [] : [[c.enemies.find((e) => game.content.enemies[e.enemy]!.name === c.name)?.enemy ?? c.enemies[0]!.enemy, THINGS[spotSign(key, false)!.thing]!] as const];
}));

/** The signs that no word of the game has and no foe's move shows. */
export const MORE_SIGNS: readonly SignEntry[] = [
  { sign: "seen", name: "Seen better", line: "A landing no bigger than your best on him does half." },
  { sign: "fat", name: "Hot fat", line: "Part of what a landing takes off him hits you. Block stops it." },
  { sign: "gets_up", name: "Gets back up", line: "He gets up again when he falls." },
  { sign: "unreached", name: "Out of reach", line: "You can't land on him now." },
  { sign: "on_base", name: "On his own base", line: "What's left of a landing on somebody else doesn't reach him." },
  { sign: "holds_rope", name: "Holds the rope", line: "A landing goes no further than him." },
  { sign: "hush", name: "Scores nothing", line: "This trick scores nothing.", under: CARD },
  { sign: "no-trick", name: "Not here", line: "This card does nothing here now.", under: CARD },
  { sign: "eaten", name: "Taken next", line: "If it is still in your hand when your turn ends, it is taken.", under: CARD },
  { sign: "worm", name: "Worm", line: "Play it first and it is eaten for good.", under: CARD },
  { sign: "put_by", name: "Waiting", line: "Left in your hand it waits, and goes off once more for every turn it does.", under: CARD },
  { sign: "stamped", name: "Hatched", line: "It hatched into this. It costs nothing.", under: CARD },
  { sign: "chip", name: "Chipped", line: "Out of the Wood Chipper. You play it once for nothing, then it's gone.", under: CARD },
  { sign: "wheel", name: "Counts up", line: "It counts that many times now. The kind you started this turn with doesn't go stale.", to: "r:no_brakes", under: CARD },
  { sign: "otherkind", name: "Any other kind", line: "One more symbol, of any kind but the one beside it.", under: CARD },
  { sign: "inhand", name: "In your hand", line: "The cards you still hold.", under: CARD },
  { sign: "turns", name: "Next turn", line: "What stands beside it comes on your next turn.", under: CARD },
  { sign: "deck", name: "Your deck", line: "Every card you have. Press it to see them.", under: PAGE },
  { sign: "map", name: "The map", line: "The way to the boss, and every stop on it.", under: PAGE },
  { sign: "relic", name: "Board part", line: "It is bolted to your board and works in every fight.", under: PAGE },
  { sign: "upgrade", name: "Fix", line: "It makes a card better for good.", under: PAGE },
  { sign: "falls", name: "Falls", line: "If you do this, he is down.", under: PAGE },
  { sign: "no-land", name: "Can't land yet", line: "Your line can't be landed before you have ridden on it.", under: PAGE },
  { sign: "shut", name: "Nobody steps in", line: "Clear the room with no more to spare than this and whoever is next in stays out.", under: PAGE },
  { sign: "prize", name: "A rare card", line: "The place pays you a rare card.", under: RULE },
  ...IN_A_RULE.map((k): SignEntry => ({ sign: DOES[k].glyph, name: NAMED[k]!, line: `${capital(DOES[k].says)}.`, under: RULE })),
  ...places,
];

/** What every sign that the wiki tells of looks like (`OwnEntries.signLooks`). */
export const SIGN_LOOKS: Readonly<Record<string, string>> = { ...LOOKS, ...Object.fromEntries(Object.entries(THINGS).map(([thing, looks]) => [thingGlyph(thing), looks] as const).filter(([sign]) => places.some((p) => p.sign === sign))) };
