// Rule 129: every random roll comes from its own stream, named for what it
// decides. A roll is a hash of the run seed and one of these names (rng.ts),
// so a choice never changes how an unrelated roll falls. These builders are the
// only way to make a key, which keeps the names a closed list (lint 7).

import type { Brand, CardId, CaseId, EnemyOrigin, EnemyUid, LeadId } from "./ids.ts";
import type { ActNo } from "./content.ts";

export type RngKey = Brand<string, "RngKey">;

/**
 * Names an encounter for its rolls. A case is played at most once a run
 * (rule 122), so its id is enough; a street case adds the act and day.
 */
export type EncounterKey = Brand<string, "EncounterKey">;

export function encounterKey(caseId: CaseId, street: { act: ActNo; day: number } | null): EncounterKey {
  return (street === null ? caseId : `${caseId}@a${street.act}d${street.day}`) as EncounterKey;
}

/** Which pattern an intent is for: the engine's handle on the actor. Its roll names an enemy by origin instead (rngKeys.intent). */
export type IntentActor = { readonly actor: "scene" } | { readonly actor: "enemy"; readonly uid: EnemyUid };

function key(s: string): RngKey {
  return s as RngKey;
}

export const rngKeys = {
  /**
   * A game's event at a map stop (content `StopDoes` event; delve's events, A4 r3): `what` names the roll ("pick", the
   * event drawn there; "bet", a choice's gamble), so the draw and the gamble fall apart.
   */
  event: (act: ActNo, stop: string, what: string) => key(`event/a${act}/${stop}/${what}`),
  /** The n-th shuffle of the encounter, 1 for the shuffle that forms the first draw pile (rule 95). */
  shuffle: (enc: EncounterKey, n: number) => key(`shuffle/${enc}/${n}`),
  /**
   * A pattern's random pick for the intent it will do on `turn` (rule 48):
   * the Scene's, or an enemy's named by its origin, so how many enemies
   * arrived before it never changes its picks. The Scene's arrival rolls are these.
   */
  intent: (enc: EncounterKey, who: "scene" | EnemyOrigin, turn: number) => key(`intent/${enc}/${who}/${turn}`),
  /**
   * Where a stated intent pick (run.forced) is found: an enemy named by its
   * uid, its arrival order, as an example names enemies before the run starts
   * (the bible's R1 to R6), when an arrival's origin is not yet known. Not a
   * roll: an unforced pick hashes `intent`.
   */
  statedIntent: (enc: EncounterKey, who: IntentActor, turn: number) =>
    key(`intent/${enc}/${who.actor === "scene" ? "scene" : `e${who.uid}`}/${turn}`),
  /** The card reward after closing a case (rules 123-125). */
  offer: (enc: EncounterKey) => key(`offer/${enc}`),
  /** The n-th `reward` operation's grant in an encounter, from 1 (rule 43). */
  bonus: (enc: EncounterKey, n: number) => key(`bonus/${enc}/${n}`),
  /** The boss relic choice (rule 101). */
  bossRelics: (act: ActNo) => key(`bossRelics/a${act}`),
  /** Which boss's relic is the act's find (content `Economy.finds`). */
  find: (act: ActNo) => key(`find/a${act}`),
  /** An elite's relic (rule 100). */
  relic: (enc: EncounterKey) => key(`relic/${enc}`),
  /** The Fence's stock on a visit (rule 126). */
  fence: (act: ActNo, visit: number) => key(`fence/a${act}/${visit}`),
  /** The Fence's second shelf on a visit (content `Fence.secondShelf`), apart from its first shelf's stream. */
  fenceSecond: (act: ActNo, visit: number) => key(`fence/a${act}/${visit}/second`),
  /** What a won fight pays where its tier's gold is a range (content `goldRange`: `Economy.gold`, or its `goldSpread`), rolled once as it closes. */
  gold: (enc: EncounterKey) => key(`gold/${enc}`),
  /** A day's new lead (rules 114, 149). */
  lead: (act: ActNo, day: number) => key(`lead/a${act}/${day}`),
  /** The kind a lead comes as, which of its things in kind it promises, and the money on the desk (run/jobs.ts). */
  job: (act: ActNo, lead: LeadId) => key(`job/a${act}/${lead}`),
  jobInKind: (act: ActNo, lead: LeadId) => key(`job/a${act}/${lead}/kind`),
  jobGold: (act: ActNo, lead: LeadId) => key(`job/a${act}/${lead}/gold`),
  /** Rule 121: which days the act's elite leads arrive. */
  eliteDays: (act: ActNo) => key(`eliteDays/a${act}`),
  /** The run's first choice's cards, drawn from a longer list (content `FirstChoice.draw`; ask delve A3-seeds). */
  firstChoice: () => key("firstChoice"),
  /** The cards a carved run starts with (content `Carves`). */
  firstDeck: () => key("firstDeck"),
  /** The partner a card of the run's first choice comes with (content `FirstChoice.partners`): a stream a card, apart from every other draw. */
  firstChoicePartner: (card: CardId) => key(`firstChoice/partner/${card}`),
  /** The run's first choice's relics, drawn from a longer list (content `FirstChoice.drawRelics`; ask beast A3-nan-draw). */
  firstChoiceRelics: () => key("firstChoiceRelics"),
  /** Day 2's opening leads (rule 114). */
  openingLeads: (act: ActNo) => key(`openingLeads/a${act}`),
  /** An act's map (run/map.ts): its shape and kinds, try `attempt` (0, then more while a try breaks a promise). */
  map: (act: ActNo, attempt: number) => key(attempt === 0 ? `map/a${act}` : `map/a${act}/try${attempt}`),
  /** What a side road of an act's map holds (content `Detour.holds`), by the row its first stop stands on. */
  road: (act: ActNo, from: number) => key(`road/a${act}/${from}`),
  /** A prize stop's relics and card (run/map.ts), by the act and the stop. */
  prize: (act: ActNo, stop: string, what: "relics" | "card" | "cards" | "thing") => key(`prize/a${act}/${stop}/${what}`),
  /** What the run's deal gives before the first morning (content `DealRules`): the relics drawn, and each page of a draft. */
  dealGives: (what: string, page: number) => key(`dealGives/${what}/${page}`),
  /** The order an act's map deals the cases of a kind of stop (run/map.ts). */
  mapCases: (act: ActNo, kind: string) => key(`mapCases/a${act}/${kind}`),
  /** Rule 111: the street case walked on a day with nothing else to do. */
  street: (act: ActNo, day: number) => key(`street/a${act}/${day}`),
  /** Rule 146: a cast name chosen from closed cases. */
  cast: (enc: EncounterKey, slot: number) => key(`cast/${enc}/${slot}`),
  /** Rule 178: the coin that puts a wave due on "turn N or N+1" in the room from one or the other, by the wave's place in its case. */
  coin: (enc: EncounterKey, wave: number) => key(`coin/${enc}/w${wave}`),
  /** Rule 146 for an arrival that names a cast (SummonOp.cast) and for a later wave's enemy (rule 176), by the arrival's origin. */
  arrivalCast: (enc: EncounterKey, origin: EnemyOrigin) => key(`cast/${enc}/arrival/${origin}`),
  /** Who stands in one of an act's places, where the content lists several (run/deal.ts): "opens", "boss", "midpoint", "late", "elites"; or the order its callers come in, "callers". */
  deal: (act: ActNo, place: string) => key(`deal/a${act}/${place}`),
  /** What a caller's answer gives (content `Callers`), by the caller. */
  caller: (id: string, what: "cards" | "relics" | "favor" | "cut") => key(`caller/${id}/${what}`),
  /** Who has not been to the office door yet and comes next (content `Door`), and what one of a morning has that is rolled. */
  doorOrder: (act: ActNo) => key(`door/a${act}`),
  door: (act: ActNo, day: number) => key(`door/a${act}/${day}`),
  /** The cards somebody lays out for a word (content `Informant`), by the word and how often the run had asked before. */
  informant: (word: string, nth: number) => key(`informant/${word}/${nth}`),
  /** Rule 161: Act 1's cold-open variant when no profile chooses it. */
  coldOpen: () => key("coldOpen"),
  /** Rules 166, 167: whether the Attack card at `place` (from 0) in rule 13's draw of `turn` misses. */
  miss: (enc: EncounterKey, turn: number, place: number) => key(`miss/${enc}/${turn}/${place}`),
  /** Rules 166, 168: whether the card at `place` (from 0) in rule 13's draw of `turn` has dead symbols. */
  dead: (enc: EncounterKey, turn: number, place: number) => key(`dead/${enc}/${turn}/${place}`),
  /**
   * A module's random pick of a hand card as a card is played (beast A4 r3, LN698, LN701: the antimemetic field discards
   * one at random): the encounter, its turn, and the card's place among the cards played that turn, from 1.
   */
  handPick: (enc: EncounterKey, turn: number, place: number) => key(`handPick/${enc}/${turn}/${place}`),
  /** Who stands where of the people whose places are dealt with the fight (content `EnemySlot.dealt`). */
  places: (enc: EncounterKey) => key(`places/${enc}`),
  /** The order something a room calls out comes in, `round` by round (mechanics case/rooms: the Starlight's band). */
  calls: (enc: EncounterKey, round: number) => key(`calls/${enc}/${round}`),
  /** The cards a module lays out for a list alone (mechanic.ts `picks.lays`), the `time`th of the fight. */
  laid: (enc: EncounterKey, time: number) => key(`laid/${enc}/${time}`),
  /** A public sample's order of the unseen draw pile (engine/public-sample.ts), never a roll of the game itself. */
  sampleUnseen: () => key("sample/unseen"),
  /** A public sample's further tries at an intent the screen shows as nothing (engine/public-sample.ts). */
  sampleIntent: () => key("sample/intent"),
} as const;
