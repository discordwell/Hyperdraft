// The wiki's pictures (packages/wiki/src/pack.ts `pictures`, `files`, `listed`): what the game itself shows for a thing, out of the
// files its pages draw (client/painted.ts). For what is not painted yet the wiki draws what the client does (`drawn`): a card's sign, an
// artifact's medal, a foe's stand-in.

import { isLastRoom } from "../client/last.ts";
import { PICTURES } from "../client/painted.ts";
import { roomOf } from "../client/rooms.ts";
import { looksOf, pictureOf } from "../client/stand.ts";
import { FOR_NOW, isForNow } from "../content/given.ts";
import { game } from "../content/index.ts";
import { GUESTS } from "../content/things.ts";
import { FRONT } from "./look.ts";

const { cards, cases, enemies, relics } = game.content;

/** Every painted picture, by its name in the table: a card's and an artifact's is the key the wiki asks for it by. */
const painted = (name: string): string => `yard/games/santa/client/painted/${name}.webp`;
export const files: Readonly<Record<string, string>> = { [FRONT]: painted("cover"), ...Object.fromEntries(Object.keys(PICTURES).map((name) => [name, painted(name)])) };

/** Whose picture stands for a foe, as it looks when its fight begins. */
const foe = (id: string): string => { const name = `${pictureOf(id)}.${looksOf({ uid: 0, enemy: id }) ?? "rest"}`; return PICTURES[name] === undefined ? `enemy/${id}` : name.replace(".", "/"); };

export const pictures: Readonly<Record<string, string>> = Object.fromEntries([
  // A card that is only there for now is the same card.
  ...Object.keys(cards).filter(isForNow).map((id) => [`card/${id}`, `card/${id.slice(0, -FOR_NOW.length)}`]),
  // And a guest pass looks the same whoever has it.
  ...Object.keys(relics).filter((id) => id.startsWith(GUESTS)).map((id) => [`relic/${id}`, "relic/guest"]),
  ...Object.keys(enemies).map((id) => [`char/${id}/idle`, foe(id)]),
  // A fight is shown by the room it is in.
  ...Object.keys(cases).map((id) => [`bg/case/${id}`, isLastRoom(`bg/${id}`) ? "lastroof" : `room/${roomOf(id)}`]),
]);

/** Half as wide again as each frame is on the pages that list all cards, foes, artifacts and fights. */
export const listed: Readonly<Record<string, number>> = { "cf-art": 320, "pic-figure": 300, "pic-relic": 160, "pic-tile": 400 };
