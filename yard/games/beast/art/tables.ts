// Beast's art tables: what `pnpm art:catalog --game beast` paints and `pnpm art:finals --game beast` finishes
// (tools/art/catalog.ts and finals.ts read this module through the game's manifest). The style stage (T6) wrote it for
// the kept style's sample: the hero, the villain, an enemy of each act and one more, a bystander, the intro's first
// picture, and a few cards and keepsakes painted ahead of the content. The colours of each figure are the style
// packet's (`docs/yard/beast/style/packet-gloss.md`, "Character colours"); a figure's `look` here is its shape alone.
//
// The ids are the story's keys where it gives one (`player`, `villain`, `trader`). The enemies' ids are this stage's:
// the pool (T4, A3) names its own, and the art stage after it moves these rows to them.
//
// Every ground is drawn in code (the packet, "Drawn in code"), so no place is painted.

import type { GameArt, TableCtx } from "../../../tools/art/catalog.ts";
import { tablesFromData } from "../../../tools/art/catalog.ts";
import type { ArtTables, Picture } from "../../../tools/art/jobs.ts";
import { cardPicture, relicPicture } from "../../../tools/art/jobs.ts";

const LEFT = "three-quarter view facing screen-left";

/** What goes in a cage: the cage is painted with the figure, so a caged figure is one picture (the packet, "The cage"). */
const CAGED = (how: string): string =>
  `caught: ${how}, inside a small square cage that fits closely round it. The cage is a flat steel base, a flat steel top and four thick upright bars of pale silver-grey steel across its front, with wide gaps between the bars so the figure shows whole between them, and one thick ink line round every bar and round the base. A hot magenta pink paper tag (a cool bluish pink, never red, never coral) hangs on a string from the top of the cage. The cage is part of this picture and is drawn whole; ${LEFT}`;

export const art: GameArt = {
  world: "a comic horror game set in a secret site that keeps monsters in cells",
  game: "a comic horror card game set in a secret site that keeps monsters in cells",
  cast: {
    player: {
      name: "The Beast",
      kind: "the Beast, a huge shaggy monster who loves cages",
      noun: "monster",
      look: "A huge, shaggy, round-shouldered monster, broad as a wardrobe and a head taller than a doorway. His head is one big round mop of fur with no neck: no horns, no ears and no nose show. Two small round eyes peek out from under the fringe, and a very wide, delighted grin of big flat square teeth splits the fur from side to side, with no fangs. Long heavy arms hang to his knees and end in enormous four-fingered hands with short blunt nails; short thick legs and big flat furry feet. He wears a boilersuit far too small for him: its sleeves stop above his elbows, its legs stop at his knees, its front strains across his belly, and fur bursts out at the collar and at every cuff. He is plainly a monster, not a person: no human face, no human skin, no hairstyle, no beard",
      hero: true,
      facing: "right",
      poses: {
        idle: "standing in three-quarter view facing screen-right, stooped a little, arms loose and hands open, grinning eagerly, ready",
        attack: "the moment of contact: lunging to screen-right, both huge arms swung forward and down as if slamming a heavy cage door shut, body leaning in, mouth wide in a shout of delight; three-quarter view facing screen-right",
        hit: "rocked back by a blow that came from screen-right, leaning back on one foot with one arm thrown up, eyes squeezed shut, the grin turned to a wince, fur flung back; still facing screen-right",
        defeat: "sitting on the floor with his short legs stuck straight out in front of him, arms folded across his chest, head sunk into his shoulders, sulking, the grin gone to a small flat line; three-quarter view facing screen-right, the figure alone with nothing drawn under it",
      },
    },
    villain: {
      name: "The Porter",
      kind: "the Porter, a small, neat, very old hall porter, a man",
      noun: "old man",
      look: "A small, neat, very old man, a head shorter than an ordinary adult, thin and very upright. A long hall porter's coat reaching below his knees, buttoned to the neck with two rows of small round buttons, with a stiff high collar and narrow cuffs; a peaked porter's cap with a short shiny visor and a small plain badge. Neat hair combed flat at the sides, a small clipped moustache, a long thin kindly face and a small, polite, closed-mouth smile; his eyes are half closed. His old hands are bare, thin and long-fingered. Everything about him is clean, pressed and tidy",
      height: 0.62,
      poses: {
        idle: `standing very straight, one arm held out at his side as if holding a door open, the other hand folded behind his back, head tilted, smiling politely at the door and not at the viewer; ${LEFT}`,
      },
    },
    hall_moth: {
      name: "Hall Moth",
      kind: "a hall moth, a moth as big as a dog",
      noun: "moth",
      look: "A moth as big as a large dog. A fat, round, furry body with a fluffy ruff at its neck; two pairs of wide, rounded, powdery wings; two big feathery antennae like ferns; six thin jointed legs; two big round glossy eyes. It looks soft and foolish, and much too big. It is read by its silhouette: wide wings, a fat body, fern antennae",
      from: "idle",
      wide: true,
      height: 0.62,
      anchor: "body",
      poses: {
        idle: `hovering with its wings spread wide, legs dangling, antennae up; ${LEFT}`,
        attack: `diving toward screen-left, wings swept back, all six legs thrown forward to grab, antennae flat; ${LEFT}`,
        hit: "knocked tumbling backward toward screen-right, wings crumpled, legs curled, eyes squeezed shut; still facing screen-left",
        defeat: CAGED("sitting hunched on the cage's floor with its wings folded down round it like a cloak and its antennae drooping, sulking"),
      },
    },
    office_guard: {
      name: "Office Guard",
      kind: "an office security guard of the site, a man",
      noun: "guard",
      look: "A stocky man in a uniform jacket and trousers with plain shoulder flashes, a round helmet with a clear visor pushed up, a belt and heavy boots. A square jaw, a short moustache and a face set in a stern frown. He holds a long-handled catch net: a pole longer than he is tall, ending in a wide round hoop of mesh",
      from: "idle",
      act: 2,
      height: 0.72,
      poses: {
        idle: `standing braced, the net held up across his body in both hands, ready to swing; ${LEFT}`,
        attack: `swinging the net down hard toward screen-left with both hands, the hoop at the end of its arc, mouth open in a shout; ${LEFT}`,
        hit: "knocked back toward screen-right, helmet knocked askew, the net pole bent, one hand flung up; still facing screen-left",
      },
    },
    kennel_dog: {
      name: "Kennel Dog",
      kind: "a kennel dog of the site, a tracking dog that stands like a man",
      noun: "dog",
      look: "A lean tracking dog standing up on its back legs like a man, a little taller than a man. A short smooth coat; long thin legs; a long narrow head with a long grin that shows far too many small, even teeth in two rows; one ear up and one flopped; a collar with a plain round tag. Its front paws hang in front of its chest",
      from: "idle",
      act: 3,
      height: 0.85,
      poses: {
        idle: `standing up on its back legs, front paws held up, grinning; ${LEFT}`,
        attack: `lunging forward toward screen-left on its back legs, jaws wide open, front paws reaching; ${LEFT}`,
        hit: "recoiling backward toward screen-right, yelping, ears flat back, eyes squeezed shut; still facing screen-left",
      },
    },
    fence_walker: {
      name: "Fence Walker",
      kind: "a fence walker, a stilt-legged creature that walks along the top wire of chain-link fences",
      noun: "creature",
      look: "Four very long, thin, many-jointed legs like a wading bird's; a small hunched round body like a folded umbrella, draped with a torn length of chain-link mesh; a long thin neck that ends in a round, flat face-plate with two small eye dots and no mouth. It is read by its silhouette: four stilts, a small hunched body, a round flat face on a long neck",
      from: "idle",
      wide: true,
      act: 3,
      height: 1.05,
      poses: {
        idle: `standing tall on its four stilts, its face-plate turned toward screen-left on its long neck; ${LEFT}`,
        attack: `one long stilt leg stabbing forward and down toward screen-left, its neck stretched out, its body tipped forward; ${LEFT}`,
        hit: "staggering back toward screen-right, two stilts lifted off the ground, its neck whipped back, the mesh flying; still facing screen-left",
      },
    },
    trader: {
      name: "Nan",
      kind: "Nan, the oldest thing in the site, a tiny old woman",
      noun: "old woman",
      look: "A tiny old woman sitting very upright in a big wing-backed armchair. A cardigan buttoned to the neck over a dress, thick stockings, small slippers that do not reach the floor. Hair in a neat bun, round spectacles, a small sharp nose, a pleasant closed-mouth smile, hands folded on a small handbag in her lap. Something about her is not quite right",
      from: "idle",
      facing: "right",
      height: 0.5,
      poses: {
        idle: "seated in the armchair, seen in three-quarter view facing screen-right, the whole armchair in the picture",
      },
    },
  },
  panels: {
    intro_1: {
      act: 1,
      scene:
        "A cell with pool-tile cyan walls to shoulder height and pale institutional green gloss paint above, covered in rows of hot magenta pink chalk tally marks, with a cream tiled floor and a narrow bunk. The Beast sits grinning on the bunk, far too big for it, a stick of pink chalk in his hand, grinning straight up at a small security camera high in the corner of the ceiling. The cell door stands ajar; it has a plain handle and no lock. In the doorway stands a young woman in her twenties in a slate-blue cardigan over a pale staff shirt with a blank lanyard, dark hair in a low ponytail, a fat cream binder under her arm and a breakfast tray in her hands, looking at him patiently. Flat, even morning light from a white strip light. Seen from across the cell.",
      cast: [{ file: "sheet.player.png", who: "the Beast, a huge shaggy monster" }],
    },
  },
  drawn: {
    place: "every ground is drawn in code as flat gloss colour and tile (the packet, 'Drawn in code'): a painted place came back busy with mesh and rain in the drafts",
  },
  finals: {},
};

/** The Beast's model sheet, passed to a card that shows him. */
const BEAST_SHEET = [{ who: "monster", file: "sheet.player.png" }] as const;

/**
 * Cards and keepsakes painted ahead of the content, for the style's sample: the pool (T4, A3) has no card yet. Each
 * is dropped here when the content holds a card or relic of its id, whose brief is then `subjects/cards.json`'s.
 */
const AHEAD_CARDS: Readonly<Record<string, { readonly subject: string; readonly sheets?: readonly { readonly who: string; readonly file: string }[] }>> = {
  hundred_days: {
    subject:
      "seen from across a long bright hall of cells, the Beast slams a small square cage of thick pale steel bars down over a hall moth as big as a dog, grinning; a hot magenta pink paper tag hangs from the cage. The hall has pool-tile cyan walls to shoulder height with pale institutional green gloss paint above, a grey concrete floor, slate-blue steel cell doors standing open, and white strip lights",
    sheets: BEAST_SHEET,
  },
  enormous_tip: {
    subject:
      "in a filing room under flat, shadowless white strip lights, the Beast, grinning, holds out an enormous hot magenta pink prize rosette to a small frightened clerk in a grey cardigan who peers out of an open filing-cabinet drawer. Cream walls, a grey-blue carpet, sage-green filing cabinets, loose paper everywhere",
    sheets: BEAST_SHEET,
  },
  last_to_leave: {
    subject:
      "at night in the rain on wet concrete at the top of a hill, seen from a distance, the Beast carries a struggling tall thin white dog back in his arms, away from an open chain-link gate striped in pale lemon yellow and slate blue. White floodlights on tall poles, rain falling through their beams, a deep night-blue sky, and far below the small pale lights of a town",
    sheets: BEAST_SHEET,
  },
  do_not_hide: {
    subject:
      "close up at the dark end of a block of cells, seen from behind and from the chest up, a huge, stooped, grey-green figure, broad and heavy with rounded shoulders, stands with its face pressed to the wall and its forehead resting on its bent arm, the way a child counts in hide and seek; only its back and shoulders are seen, never its face. The wall is pale green tile with rows of tally marks scratched into it in pale grey. One strip light flickers above it. The dark around it is a deep green. There is no pink anywhere in this picture",
  },
};
const AHEAD_RELICS: Readonly<Record<string, string>> = {
  runner_up_cup: "a small trophy cup for the runner-up: a pale silver cup with two handles on a short stem and a square base of pale grey stone, with a hot magenta pink ribbon tied round its stem in a bow. Plain, with no writing",
  keys_to_nothing: "a ring of keys to nothing: a big round steel key ring holding a dozen old keys of different shapes in pale silver and grey-green steel, with a hot magenta pink paper tag on a string",
  night_guards_cap: "a guard's peaked cap of slate blue with a plain pale silver badge, with four hot magenta pink chalk tally marks and a fifth struck across them drawn on its crown",
};

/** The data's tables, with the cards and keepsakes painted ahead of the content. */
export function artTables(ctx: TableCtx): ArtTables {
  const t = tablesFromData(ctx, art);
  const ahead: Picture[] = [
    ...Object.entries(AHEAD_CARDS)
      .filter(([id]) => !(id in ctx.content.cards))
      .map(([id, c]) => cardPicture({ key: `card/${id}`, file: `card.${id}`, subject: c.subject, game: art.game, ...(c.sheets === undefined ? {} : { sheets: c.sheets }) }, ctx.recipe)),
    ...Object.entries(AHEAD_RELICS)
      .filter(([id]) => !(id in ctx.content.relics))
      .map(([id, subject]) => relicPicture({ key: `relic/${id}`, file: `relic.${id}`, subject }, ctx.recipe)),
  ];
  return { ...t, pictures: [...t.pictures, ...ahead] };
}
