// The longest a stall says why a card tried trades for nothing (client/stall.tsx `WHY`; takeout.tsx `staysWhy`), for the
// pages' room.
import { game } from "../../content/index.ts";
import { WHY, removalLine } from "../stall.tsx";

const HAVE = 74;
const JUNK = Object.values(game.content.cards).filter((c) => c.type === "junk").map((c) => c.name);
const STARTER = game.content.economy.fence.trade?.starter ?? 0;
export const STALL_WHYS: readonly string[] = [
  ...JUNK.flatMap((name) => [WHY.nothing(name), `${name} never leaves your deck.`]),
  WHY.noWare("uncommon"),
  WHY.takes(STARTER, HAVE),
  WHY.noCard("uncommon"),
  WHY.starting(STARTER, HAVE),
  "It's your last attack, and every deck needs one.",
  removalLine("used", 0, 0),
  removalLine("short", 225, 224),
  removalLine("none", 0, 0),
];
