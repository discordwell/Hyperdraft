import { kinKey } from "../../../../games/pelagic/content/foes.ts";
import { KIN } from "../../../../games/pelagic/content/keys.ts";
import { idOf } from "../../../../games/pelagic/mechanics/fall/data.ts";
import { foe } from "../../../../games/pelagic/wiki/foes.ts";
import { wikiHolds } from "./holds.ts";

const kin = KIN.flatMap((k) => ([1, 2, 3] as const).map((act) => idOf(kinKey(k, act))));
// A small one of the hunter's has its page as a foe, in the acts a hunt brings it: as a card it is only what joined her.
wikiHolds("pelagic", [...kin.map((id) => `c:${id}` as const), ...kin.filter((id) => foe(id) === null).map((id) => `e:${id}` as const)]);
