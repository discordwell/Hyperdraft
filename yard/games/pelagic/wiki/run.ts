// What lies between the fights, as the wiki's page of the run and its manual tell it
// (packages/wiki/src/own.ts `OwnPart`). Every number is the pack's: its economy, its map and the fall's tuning.

import type { Game } from "../../../packages/core/src/index.ts";
import { bossesOf } from "../../../packages/core/src/index.ts";
import type { OwnPart } from "../../../packages/wiki/src/own.ts";
import { FIGHT_SPECS } from "../content/fights.ts";
import type { FightKey } from "../content/foes.ts";
import { FIGHTS } from "../content/keys.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import type { FightDeed } from "../mechanics/types.ts";
import { DEED_NAME, deedAsks, numberWord, stopSaid } from "../mechanics/fall/words.ts";
import { oddsOf, shareLines } from "./odds.ts";

const share = (bps: number): string => ({ 3000: "three tenths", 9000: "nine tenths" })[bps] ?? `${bps / 100}%`;

/** The run between fights, a part each. */
export function runParts(game: Game): readonly OwnPart[] {
  const eco = game.content.economy;
  const t = fallTuning(game);
  const rows = game.content.map?.rows ?? 0;
  const [, act2 = 0, act3 = 0] = t.stones;
  return [
    {
      title: "The way down",
      lines: [
        "There are three acts, The Blue, The Sparks and The Bottom, and each is a page of stops that you read from the top.",
        `A page has ${numberWord(rows)} rows of stops and then its boss. You take one stop in each row, along the lines between them, and you see what kind each stop is before you choose.`,
        "Every page begins with a Fight and has a Rest right before its boss.",
        // A boss of a later act is not named before it is met.
        ...game.content.acts.filter((a) => bossesOf(a).length > 1).map((a) => `Act ${a.act} ends at ${a.act === 1 ? bossesOf(a).map((b) => game.content.cases[b.fallback]!.name).join(" or ") : `one of ${numberWord(bossesOf(a).length)} bosses`}, whichever you met longer ago.`),
        ...Object.values(stopSaid(game)),
      ],
    },
    {
      title: "What a win pays",
      lines: [
        `A Fight pays ${t.catch.normal} catch, a Hard fight ${t.catch.elite} and a boss ${t.catch.boss}. Each deed you did pays ${t.deedPays} more.`,
        `After a fight you take one of ${numberWord(eco.offerSize)} cards or pass. After the boss of Act 1 and of Act 2 you also take one of two keepsakes that only that boss gives.`,
        `The deeds are these. ${(Object.keys(DEED_NAME) as FightDeed[]).map((d) => deedAsks(game, d)).join(" ")}`,
      ],
    },
    // Until the wiki has its page of odds, their sentences stand here. What an Unknown holds waits for that page, which can fold an act.
    ...oddsOf(game).filter((p) => p.shares.length > 0).map((p) => ({ title: `Odds: ${p.title.toLowerCase()}`, lines: [...shareLines(p), ...p.lines] })),
    {
      title: "Health and practice",
      lines: [
        "A won fight heals nothing. What you have left goes with you to the next stop.",
        `Between two acts you get back ${share(eco.bossHealMissing.regular)} of the health you have lost.`,
        "A practised card is a better form of the same card. Each card can be practised once.",
      ],
    },
    {
      title: "The cleaners",
      lines: [
        `A common card costs ${eco.cardPrice.common} catch, an uncommon ${eco.cardPrice.uncommon} and a rare ${eco.cardPrice.rare}. Keepsakes cost ${eco.relicPrice.common}, ${eco.relicPrice.uncommon} and ${eco.relicPrice.rare}.`,
        t.collection
          ? `The first card they practise costs ${t.practice.price} catch, and each one after it ${t.practice.more} more.`
          : `The first card they take out of your deck costs ${eco.removal.base} catch, and each one after it ${eco.removal.step} more.`,
      ],
    },
    {
      title: "What grows with the acts",
      lines: [
        `You have ${numberWord(act2)} mana stone in Act 2 and ${numberWord(act3)} in Act 3, there from the start of every fight.`,
        `In Act ${t.hand.lateAct} you keep ${numberWord(t.hand.late)} cards from one turn to the next, not ${numberWord(t.hand.limit)}.`,
        `Your deck has ${numberWord(t.sources.few)} plain sources, and ${numberWord(t.sources.more)} once it holds ${numberWord(t.sources.from)} other cards. They change their colours with your deck by themselves.`,
      ],
    },
  ];
}

const BY_ID: ReadonlyMap<string, FightKey> = new Map(FIGHTS.map((f) => [idOf(f.key), f.key]));

const LAST_ACT = Math.max(...FIGHTS.map((f) => f.act));
/** What winning a fight gives, as its page says it; null for a boss of the last act, which the kit says wins the run. */
export function pays(game: Game, id: string): string | null {
  const fight = FIGHTS.find((f) => idOf(f.key) === id);
  if (fight === undefined || (fight.tier === "boss" && fight.act === LAST_ACT)) return null;
  const eco = game.content.economy;
  const t = fallTuning(game);
  const of = `one of ${numberWord(eco.offerSize)} cards`;
  const pass = `Pass the cards, and you heal ${t.pass.heal} and get ${t.pass.catch} catch more.`;
  if (fight.tier === "normal") return `${t.catch.normal} catch, and ${of}. ${pass}`;
  if (fight.tier === "elite") return `${t.catch.elite} catch, ${eco.eliteRelicOffer === 1 ? "a keepsake" : `one of ${numberWord(eco.eliteRelicOffer)} keepsakes`}, and ${of}, none of them common. ${pass}`;
  return `${t.catch.boss} catch, one of two keepsakes that only this boss gives, and ${of}, all of them rare. ${pass} Between the acts you get back ${share(eco.bossHealMissing.regular)} of the health you have lost.`;
}

/** What a fight's own page says of it: its deeds, and what each pays. */
export function caseParts(game: Game, id: string): readonly OwnPart[] {
  const key = BY_ID.get(id);
  if (key === undefined) return [];
  const deeds = FIGHT_SPECS[key]?.deeds ?? ["together", "untouched"];
  if (deeds.length === 0) return [];
  return [{ title: "Deeds", lines: [...deeds.map((d) => deedAsks(game, d)), `Each pays ${fallTuning(game).deedPays} catch as you win.`] }];
}
