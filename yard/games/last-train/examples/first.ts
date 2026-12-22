// The examples of the rules `first` brought (2026-12-22). Owed, by id:
// - way-first (train.in-the-way: a carriage's hit lands on the model, a played card and a hit on every foe reach the Town);
// - turns-end (train.turn-end: the laid card, the Highball, Runaway Boiler, the fire, the Cinder, then the foes);
// - wide-open (train.wide: 1 energy more than a Highball, the whole train alight and through the Drag);
// - alight-twice (train.alight: twice a pass, then destroyed as the next turn ends, 3 damage to every foe);
// - cows-climb (train.cows: 1 more on its number for each, and onto the next carriage when theirs is destroyed);
// - flagged-two (train.flagged: half again as much, this turn and the next);
// - rattled-two (train.rattled: a quarter less, this turn and the next);
// - kept-for-next (train.later: what the train gives as the turn ends is there as the next one starts).
//
// Each plays a fight of the pack on Regular through the real `step`, the deck dealt in its listed order, and reads its
// numbers from the pack. A train event is written `ev:n@place/Card`, the place its carriage counted from 0.

import type { CaseId, Check, DeckEntry, ExampleSetup, ExampleStep, Json, MechAction, MechCheck, ModuleExample } from "../../../packages/core/src/index.ts";
import type { CardKey, FightKey } from "../content/keys.ts";
import { CINDER, card, fight, fitting } from "../content/keys.ts";
import { FOES } from "../content/foes.ts";
import { TRAIN_TUNING as T } from "../mechanics/train/tuning.ts";
import { TRAIN } from "../mechanics/types.ts";

type Step = ExampleStep<MechCheck, MechAction>;

const c = (label: string, key: CardKey): DeckEntry => ({ label, card: card(key), upgraded: false });
const many = (prefix: string, key: CardKey, n: number): DeckEntry[] => Array.from({ length: n }, (_, i) => c(`${prefix}${i + 1}`, key));

/** A fight of the pack on Regular, 80 health and no money, the deck drawn in its listed order. */
function fightOf(room: FightKey, enemies: Readonly<Record<string, number>>, deck: readonly DeckEntry[]): ExampleSetup {
  const id: CaseId = fight(room);
  return { case: id, difficulty: "regular", hp: 80, gold: 0, deck, relics: [], flags: [], shuffles: [deck.map((d) => d.label)], picks: [], enemies };
}

const play = (label: string, target: string | null = null): Step => ({ act: { do: "play", card: label, target } });
/** The end of the turn on a payload: each `{Label}@n` a lay on carriage n, `:hb` last for a Highball, `:wo` for Wide open. */
const end = (payload = ""): Step => ({ act: { do: "endTurn", payload } });
const seen = (at: string, is: Json): MechCheck => ({ check: "observed", id: TRAIN, at, is });
const events = (...are: string[]): MechCheck => ({ check: "events", id: TRAIN, are });
const can = (payload: string, is: boolean): MechCheck => ({ check: "can", do: { do: "endTurn", payload }, is });
const hpOf = (enemy: string, is: number): Check => ({ check: "enemyHp", enemy, is });
/** A carriage's activation: it starts (1 for an alight one's second), what it did, and it ends with the health it took. */
const acts = (label: string, carriage: number, took = 0, did: readonly string[] = [], second = 0): string[] => [`firing:${second}@${carriage - 1}/${label}`, ...did, `fire:${took}@${carriage - 1}/${label}`];
const couples = (label: string, carriage: number): string => `couple:0@${carriage - 1}/${label}`;
const heat = (label: string, carriage: number, n: number): string => `heat:${n}@${carriage - 1}/${label}`;

const DROVERS = FOES.drover.hp;
/** What each of the Drovers' first moves hits for as its turn comes: its number and the 1 Strength each move before it gave. */
const DROVE = FOES.drover.cycle.map((m, i) => m.does.reduce((n, d) => n + ("hit" in d ? d.hit : 0), 0) + i);
const GANG = FOES.rail_gang.hp;
const TOWN = FOES.company_town.hp;
const MODEL = FOES.company_town.data.town!.hp;
const RATTLE_BLOCK = 8;
/** A Rattled foe's hit. */
const quarterOff = (hit: number): number => Math.floor((hit * 3) / 4);
/** How much bigger the Town's second model is. */
const STEP = FOES.company_town.data.town!.step;
/** The Town once it has paid for its first model out of its own health, and for its second. */
const TOWN_BUILT = TOWN - MODEL;
const TOWN_BUILT_2 = TOWN_BUILT - MODEL - STEP;

export const FIRST_EXAMPLES: readonly ModuleExample[] = [
  {
    id: "way-first",
    title: "A model stands in the Company Town's way: the Headbutt carriage hits the model, a Headbutt you play hits the Town, and Powder Car hits both",
    teaches: [],
    setup: fightOf("a2_town", { Town: 1, Model: 2 }, [c("Butt1", "headbutt"), ...many("Brace", "brace", 4), c("Butt2", "headbutt"), c("Powder", "powder_car"), ...many("Spare", "brace", 3)]),
    script: [
      end("{Butt1}@1"),
      // The laid Headbutt hit the Town, alone in the room. Its first model came, and the turn's pass hits that.
      { expect: [hpOf("Town", TOWN_BUILT - 2), hpOf("Model", MODEL - 2)] },
      play("Butt2", "Town"),
      { expect: [hpOf("Town", TOWN_BUILT - 2 - 6), hpOf("Model", MODEL - 2)] },
      play("Powder"),
      { expect: [hpOf("Town", TOWN_BUILT - 2 - 6 - 6), hpOf("Model", MODEL - 2 - 6)] },
    ],
  },
  {
    id: "turns-end",
    title: "As the turn ends the laid Headbutt activates, the Highball makes its pass, Runaway Boiler burns you, the alight carriage burns up, the Cinder burns, and then the foe acts",
    teaches: [],
    // Bigger Whistle, so the turn's 3 energy pays for the Boiler, the lay and the Highball.
    setup: {
      ...fightOf("a3_drovers", { Drovers: 1 }, [
        c("Shovel", "coal_shovel"), ...many("Brace", "brace", 4),
        c("Kerosene", "kerosene"), ...many("Spare", "brace", 4),
        c("Boiler", "runaway_boiler"), c("Butt", "headbutt"), { label: "Ash", card: CINDER, upgraded: false }, ...many("Last", "brace", 8),
      ]),
      relics: [fitting("bigger_whistle")],
    },
    script: [
      end("{Shovel}@1"),
      play("Kerosene"),
      end(),
      play("Boiler"),
      end("{Butt}@2:hb"),
      {
        expect: [
          events(
            couples("Butt", 2),
            ...acts("Butt", 2, 2),
            // The Highball: the alight Shovel twice, through the Drag that lay on it.
            ...acts("Shovel", 1, 0, [heat("Shovel", 1, 3)]),
            ...acts("Shovel", 1, 0, [heat("Shovel", 1, 3)], 1),
            ...acts("Butt", 2, 2),
            // 18 Heat left.
            "boiler:3",
            "burnUp:0@0/Shovel",
            "burned:1/Ash",
            "held:1",
            "highball:2",
            // The Drovers go for your middle carriage, and the Headbutt's is the only one now. The next turn's pass finds no carriage.
            "loose:0@1/Butt",
            "run:0",
          ),
          { check: "events", id: "ash", are: ["burned:1/Ash", "thrown:1", "landed:1"] },
          hpOf("Drovers", DROVERS - 2 - 2 - T.burnUp),
        ],
      },
    ],
  },
  {
    id: "wide-open",
    title: `Wide open costs ${T.highball + T.wideOpen} energy, ${T.wideOpen} more than a Highball: the whole train is set alight and each carriage activates twice, the Drag no matter`,
    teaches: [],
    setup: fightOf("a1_gate", { Bull: 1 }, [c("Butt1", "headbutt"), c("Butt2", "headbutt"), ...many("Brace", "brace", 8), c("Butt3", "headbutt"), ...many("Spare", "brace", 9)]),
    script: [
      end("{Butt1}@1,{Butt2}@2"),
      end(),
      // The Yard Bull has laid 1 Drag, which holds carriage 2 in the turn's own pass.
      { expect: [seen("drag", 1), seen("flatcars.1.sits", "drag"), can(":wo", true)] },
      play("Butt3", "Bull"),
      { expect: [can(":wo", false), can(":hb", true)] },
      end(),
      end(":wo"),
      {
        expect: [
          events(
            "wide:2", "light:2@0/Butt1", "light:2@1/Butt2",
            ...acts("Butt1", 1, 2), ...acts("Butt1", 1, 2, [], 1), ...acts("Butt2", 2, 2), ...acts("Butt2", 2, 2, [], 1),
            "highball:2",
            // Still alight in the next turn's pass, and the Drag gone.
            ...acts("Butt1", 1, 2), ...acts("Butt1", 1, 2, [], 1), ...acts("Butt2", 2, 2), ...acts("Butt2", 2, 2, [], 1),
            "run:2",
          ),
          seen("drag", 0),
        ],
      },
    ],
  },
  {
    id: "alight-twice",
    title: `Kerosene sets the Headbutt carriage alight: it activates twice in the next pass, the second a repeat, and burns up as that turn ends for ${T.burnUp} damage to every foe`,
    teaches: [],
    // The Company Town touches no carriage before its third move; its models take the carriage's hits.
    setup: fightOf("a2_town", { Town: 1, Model: 2, Second: 3 }, [c("Butt", "headbutt"), ...many("Brace", "brace", 4), c("Kerosene", "kerosene"), ...many("Spare", "brace", 14)]),
    script: [
      end("{Butt}@1"),
      play("Kerosene"),
      { expect: [events("light:2@0/Butt"), seen("flatcars.0.alight", 2), hpOf("Town", TOWN_BUILT - 2), hpOf("Model", MODEL - 2)] },
      end(),
      { expect: [events("build:2", ...acts("Butt", 1, 2), ...acts("Butt", 1, 2, [], 1), "run:1"), seen("repeats", 1), seen("flatcars.0.alight", 1), hpOf("Model", MODEL - 6)] },
      end(),
      { expect: [events("burnUp:0@0/Butt", "run:0"), seen("flatcars.0.card", null), hpOf("Town", TOWN_BUILT_2 - 2 - T.burnUp), hpOf("Model", MODEL - 6 - T.burnUp), hpOf("Second", MODEL + STEP - T.burnUp)] },
    ],
  },
  {
    id: "cows-climb",
    title: "Two cows aboard the Cowhand carriage climb onto the Headbutt carriage when Cut Loose takes theirs, and the Headbutt hits for 2 more",
    teaches: [],
    setup: fightOf("a2_town", { Town: 1, Model: 2 }, [c("Butt", "headbutt"), c("Cowhand", "cowhand"), ...many("Brace", "brace", 3), c("Cut", "cut_loose"), ...many("Spare", "brace", 14)]),
    script: [
      end("{Butt}@1,{Cowhand}@2"),
      // Each activation of the Cowhand's hits, then takes a cow aboard: 2 at the Town, then 3 at its model.
      { expect: [seen("flatcars.1.cows", 2), seen("flatcars.1.chip", "Deal 4 damage. Then a cow climbs aboard this carriage."), hpOf("Town", TOWN_BUILT - 2 - 2), hpOf("Model", MODEL - 2 - 3)] },
      play("Cut"),
      { expect: [events("uncouple:0@1/Cowhand", "cows:2@0/Butt"), seen("flatcars.0.cows", 2), seen("flatcars.0.chip", "Deal 4 damage.")] },
      end(),
      { expect: [hpOf("Model", MODEL - 2 - 3 - 4)] },
    ],
  },
  {
    id: "flagged-two",
    title: "A Semaphore Flags the Rail Gang for 2 turns: a Headbutt hits for 9 this turn and the next, and for 6 the turn after",
    teaches: [],
    setup: fightOf("a2_gang", { Gang: 1 }, [c("Semaphore", "semaphore"), c("Butt1", "headbutt"), ...many("Brace", "brace", 3), c("Butt2", "headbutt"), ...many("Spare", "brace", 4), c("Butt3", "headbutt"), ...many("Last", "brace", 4)]),
    script: [
      play("Semaphore", "Gang"),
      play("Butt1", "Gang"),
      { expect: [hpOf("Gang", GANG - 9)] },
      end(),
      play("Butt2", "Gang"),
      { expect: [hpOf("Gang", GANG - 18)] },
      end(),
      play("Butt3", "Gang"),
      { expect: [hpOf("Gang", GANG - 24)] },
    ],
  },
  {
    id: "rattled-two",
    title: "A better Rattle the Rails Rattles the foe for 2 turns: its hits deal a quarter less this turn and the next, and all of it the turn after",
    teaches: [],
    setup: fightOf("a3_drovers", { Drovers: 1 }, [{ ...c("Rattle", "rattle_the_rails"), upgraded: true }, ...many("Spare", "headbutt", 14)]),
    script: [
      play("Rattle", "Drovers"),
      end(),
      { expect: [{ check: "hp", is: 80 - (quarterOff(DROVE[0]!) - RATTLE_BLOCK) }] },
      end(),
      { expect: [{ check: "hp", is: 80 - (quarterOff(DROVE[0]!) - RATTLE_BLOCK) - quarterOff(DROVE[1]!) }] },
      end(),
      { expect: [{ check: "hp", is: 80 - (quarterOff(DROVE[0]!) - RATTLE_BLOCK) - quarterOff(DROVE[1]!) - DROVE[2]! }] },
    ],
  },
  {
    id: "kept-for-next",
    title: "Mail Car and Blowdown activate as the turn ends: the card and the energy they give are there as the next turn starts",
    teaches: [],
    setup: fightOf("a3_drovers", { Drovers: 1 }, [c("Mail", "mail_car"), c("Blowdown", "blowdown"), ...many("Brace", "brace", 3), ...many("Spare", "headbutt", 9)]),
    script: [
      end("{Mail}@1,{Blowdown}@2"),
      {
        expect: [
          events(couples("Mail", 1), couples("Blowdown", 2), ...acts("Mail", 1), ...acts("Blowdown", 2), "throw:1", "later:1", "laterEnergy:1", ...acts("Mail", 1), ...acts("Blowdown", 2), "run:2"),
          // The turn's five cards are the Cinder and Spare1 to Spare4; the one kept is Spare5, and the turn's own pass draws Spare6.
          { check: "canPlay", card: "Spare5", is: true },
          { check: "canPlay", card: "Spare6", is: true },
          { check: "pile", pile: "draw", is: ["Spare7", "Spare8", "Spare9"] },
          // The turn's 3 energy, the one kept, and the one its pass gives.
          { check: "energy", is: 5 },
        ],
      },
    ],
  },
];
