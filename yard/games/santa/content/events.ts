// What lies on the road with nobody to fight (the map's skylights): ten places, five of them in one act only. Each choice says on its button what
// it takes and what it gives. A gift is chosen on the page that follows; what only this game has is done here (`OWN`).

import type { CallerGift } from "../../../packages/core/src/index.ts";
import type { EventChoice, EventDef, EventGain, EventOwn } from "../../../packages/mechanics/src/index.ts";
import { giveRelic, relicId } from "../../../packages/core/src/index.ts";
import { DEVELOPERS, type Developer } from "./developers.ts";
import { lightsUp } from "./desk.ts";
import type { Night } from "./night.ts";
import { DEERS, saysOf } from "./relics.ts";
import { GUESTS, has } from "./things.ts";

const gift = (says: string, g: CallerGift): EventGain => ({ gift: g, says });
const an_artifact = gift("an artifact", { relics: 1 });

export const EVENTS: readonly EventDef[] = [
  {
    id: "duck", name: "The Rubber Duck", says: "It sits on the window sill and listens.", leave: "Say nothing",
    choices: [
      { label: "Tell it everything", pays: [], gets: [gift("improve 1 card", { work: "upgrade", n: 1 })] },
      { label: "Take it with you", pays: [{ gold: 30 }], gets: [{ relic: "duck" }] },
    ],
  },
  {
    id: "calendar", name: "The Advent Calendar", says: "Christmas is over. Eleven of its doors are still shut.", leave: "Leave them shut",
    choices: [
      { label: "Look for the twenty-fourth", pays: [{ health: 9 }], gets: [an_artifact] },
      { label: "Open the eleven", pays: [], gets: [{ gold: 55 }] },
    ],
  },
  {
    id: "switch", name: "The Switch", says: "It is taped over. Nobody knows what it is for.", leave: "Do not touch it", acts: [1],
    choices: [
      { label: "Switch it off", pays: [{ health: 8 }], gets: [gift("take 2 cards out of your deck", { work: "remove", n: 2 })] },
      { label: "Put more tape on it", pays: [{ gold: 25 }], gets: [{ relic: "tape" }] },
    ],
  },
  {
    id: "chimney", name: "The Narrow Chimney", says: "You are stuck.", leave: "Climb back up", acts: [1],
    choices: [
      { label: "Let go of something", pays: [], gets: [gift("take 1 card out of your deck", { work: "remove", n: 1 })] },
      { label: "Push", pays: [{ health: 11 }], gets: [gift("an artifact. It was stuck there too", { relics: 1 })] },
    ],
  },
  {
    id: "awake", name: "Somebody Is Awake", says: "She is waiting for three o'clock.", leave: "Climb back up", acts: [1],
    choices: [
      { label: "Step out of the fireplace", pays: [], gets: [{ health: 18 }] },
      { label: "Wait until she nods off", pays: [{ health: 7 }], gets: [gift("the note she has just written: choose 1 of 3 rare cards", { cards: "rare" })] },
    ],
  },
  {
    id: "guest", name: "The Guest Pass", says: "It lies on the doormat. It is good for 3 fights, and any of the four may use it.", leave: "Leave it there",
    choices: DEERS.map((id): EventChoice => ({ label: `Give it to ${id[0]!.toUpperCase()}${id.slice(1)}`, pays: [], gets: [{ own: `guest:${id}`, says: saysOf(`${GUESTS}${id}`) }] })),
  },
  {
    id: "tonight", name: "One Manual Reset", says: "It lies in the cupboard. It expires tonight.", leave: "Leave it there",
    choices: [
      { label: "Take it along", pays: [], gets: [{ relic: "tonight" }] },
      { label: "Run back with it", pays: [{ health: 6 }], gets: [{ own: "light", says: "the last developer you gave no present gets one after all, and you get their gift" }] },
    ],
  },
  {
    id: "wireless", name: "Open Wireless", says: "It comes from next door and has no password.", leave: "Stay off it", acts: [2, 3],
    choices: [
      { label: "Use it", pays: [{ curse: "parcel" }], gets: [{ relic: "wifi" }] },
      { label: "Tell them", pays: [], gets: [gift("40 cookies on a plate by the way out", { gold: 40 })] },
    ],
  },
  {
    id: "basket", name: "His Basket", says: "It stands alone on a roof, in the snow. He has gone to warm his hands for a minute. He is a goat from the hips down, which does nothing for cold hands.", leave: "Leave it", acts: [2],
    choices: [
      { label: "Reach in", pays: [{ health: 6 }], gets: [{ own: "light", says: "the last developer you gave no present gets one after all, and you get their gift" }] },
      { label: "Put it on another roof", pays: [], gets: [{ own: "weaker", says: "he has to look for it: in the last house Krampus begins with a tenth less health" }] },
    ],
  },
  {
    id: "socket", name: "One Socket, Two Plugs", says: "A plastic fir that should have come down by now, and an old server.", leave: "Leave both in", acts: [2],
    choices: [
      { label: "Pull out the tree", pays: [], gets: [{ relic: "dark" }] },
      { label: "Pull out the server", pays: [], gets: [gift("it is quiet: 16 health back", { heal: 16 })] },
    ],
  },
  {
    id: "box", name: "The Secret Santa Box", says: "In an empty office. It is left over from before Christmas. Nobody has come for it.", leave: "Leave it", acts: [3],
    choices: [
      { label: "Put a card in, take one out", pays: [], gets: [gift("take 1 card out of your deck", { work: "remove", n: 1 }), gift("choose 1 of 3 improved ones", { cards: "any", better: true })] },
      { label: "Only take one out", pays: [], gets: [gift("choose 1 of 3 cards", { cards: "any" })] },
    ],
  },
  {
    id: "later", name: "Do It Properly Later", says: "It is written on the drawer. The drawer is full.", leave: "Later", acts: [3],
    choices: [
      { label: "Take something finished out of it", pays: [{ curse: "later" }, { curse: "later" }], gets: [gift("choose 1 of 3 improved rare cards", { cards: "rare", better: true })] },
      { label: "Do one of them properly now", pays: [{ health: 9 }], gets: [gift("improve 2 cards", { work: "upgrade", n: 2 })] },
    ],
  },
];

/** The last one whose desk he stood at and left nothing on. */
const inBasket = (r: Night): Developer | undefined => DEVELOPERS.find((d) => d.id === r.been.filter((id) => !r.gave.includes(id)).at(-1));
export const OWN: EventOwn = {
  // A pass is no use to one that pulls already.
  can: (run, r, own) => (own.startsWith("guest:") ? !has(run, own.slice(6)) : own !== "light" || (r !== null && inBasket(r as never) !== undefined)),
  does: (sim, r, own) => { if (own.startsWith("guest:")) { giveRelic(sim, relicId(`${GUESTS}${own.slice(6)}`)); return {} as never; } const night = r as never as Night; return (own === "light" ? { ...lightsUp(sim, night, inBasket(night)!) } : { moved: true }) as never; },
};
