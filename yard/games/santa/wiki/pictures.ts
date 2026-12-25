// The wiki's pictures (packages/wiki/src/pack.ts `pictures`, `files`, `listed`, `sheet`): what the game itself shows for a thing, out of the
// files its pages draw (client/painted.ts). For what is not painted yet the wiki draws what the client does (`drawn`): a card's sign, an
// artifact's medal, a foe's stand-in.

import { isLastRoom } from "../client/last.ts";
import { PICTURES } from "../client/painted.ts";
import { roomOf } from "../client/rooms.ts";
import { looksOf, pictureOf } from "../client/stand.ts";
import { FOR_NOW, isForNow } from "../content/given.ts";
import { game } from "../content/index.ts";

const { cards, cases, enemies } = game.content;

/** Every painted picture, by its name in the table: a card's and an artifact's is the key the wiki asks for it by. */
export const files: Readonly<Record<string, string>> = Object.fromEntries(Object.keys(PICTURES).map((name) => [name, `yard/games/santa/client/painted/${name}.webp`]));

/** Whose picture stands for a foe, as it looks when its fight begins. */
const foe = (id: string): string => { const name = `${pictureOf(id)}.${looksOf({ uid: 0, enemy: id }) ?? "rest"}`; return PICTURES[name] === undefined ? `enemy/${id}` : name.replace(".", "/"); };

export const pictures: Readonly<Record<string, string>> = Object.fromEntries([
  // A card that is only there for now is the same card.
  ...Object.keys(cards).filter(isForNow).map((id) => [`card/${id}`, `card/${id.slice(0, -FOR_NOW.length)}`]),
  ...Object.keys(enemies).map((id) => [`char/${id}/idle`, foe(id)]),
  // A fight is shown by the room it is in.
  ...Object.keys(cases).map((id) => [`bg/case/${id}`, isLastRoom(`bg/${id}`) ? "lastroof" : `room/${roomOf(id)}`]),
]);

/** Half as wide again as each frame is on the pages that list all cards, foes, artifacts and fights. */
export const listed: Readonly<Record<string, number>> = { "cf-art": 320, "pic-figure": 300, "pic-relic": 160, "pic-tile": 400 };

/**
 * The blue of a room by night (client/skin.tsx `INK.mid`) behind the foes, whose lines are black, and on a foe's own page a frame in its shape: a dog
 * lay at the foot of a tall one, out of sight on a phone. An artifact whole in its round frame, and no larger than it is painted.
 */
export const sheet = `
.pic-figure { background: #36599f; }
.pic-figure img { padding: 5% 4% 0; }
.pic-figure.pic-big { aspect-ratio: auto; }
.pic-figure.pic-big img { height: auto; max-height: 480px; padding-bottom: 3%; }
.pic-relic img { padding: 13%; }
.pic-relic.pic-big { max-width: 300px; }
`;
