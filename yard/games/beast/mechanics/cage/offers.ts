// The trophies that act on one thing the starting deck has none of, and when a run may be offered one (core
// `Mechanic.offersRelic`): once it holds something that brings it.
//
// 2026-12-22 (the coordinator, on the trophies): "a trophy tied to one card that most runs never see is no choice". Of a
// hundred runs 29 were offered a card that makes a Special Guest by the end of Act 1, and 28 one that makes Jittery.
// 2026-12-23: a player of the Hard run held "neither" what Foam Finger nor what Gaffer Tape acts on: "both dead when
// offered". Hype that nothing in the deck reads is not even on the screen (words.ts `HYPE_EVS`).

import type { CardFace, CardId, Game, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import { cardDef, deckCards } from "../../../../packages/core/src/index.ts";
import { trophyId } from "../../content/keys.ts";
import type { CageCardEv, TrophyKey } from "../types.ts";
import { cageOps } from "./data.ts";
import { usesUp } from "./ops/giveaway.ts";

/** What brings the one thing a trophy acts on: the cards with such a face, and the trophies that do it alone. */
type Makers = { readonly mark: "Special Guest" | "Jittery" | "Creeped Out" | "Used up" | "Hype"; readonly brings: (face: CardFace) => boolean; readonly trophies: readonly TrophyKey[] };

const says =
  (...words: readonly CageCardEv[]) =>
  (face: CardFace): boolean =>
    cageOps(face.effect).some((o) => (words as readonly string[]).includes(o.ev));

const GUESTS: Makers = { mark: "Special Guest", brings: says("guest"), trophies: ["name_tags"] };
const JITTERY: Makers = { mark: "Jittery", brings: says("jitter", "jitterLoose"), trophies: [] };
/** Those that give it to a thing with none of it: what doubles, copies or passes on Creeped Out needs one of these first. */
const CREEPED: Makers = { mark: "Creeped Out", brings: says("creep", "creepLoose", "creepOthers", "creepByFright", "creepByQuiet", "creepLooseByNoise", "creepOnDoor", "haunt", "hauntTwo"), trophies: ["creepy_doll", "glow_stick"] };
const USED: Makers = { mark: "Used up", brings: usesUp, trophies: [] };
/** Those that turn Hype into something else, for that is what gives Hype a use; Go Viral only doubles it. */
const HYPE: Makers = { mark: "Hype", brings: says("scareByHype", "barsByHype", "blockByHype", "drawByHype", "reveal", "cooldown", "megaphone", "premiere", "hypeBlock"), trophies: ["teleprompter"] };

/** The trophies that wait for a maker. */
export const WAITS_FOR: Partial<Readonly<Record<TrophyKey, Makers>>> = {
  velvet_rope: GUESTS,
  collector_shelf: GUESTS,
  seekers_lamp: JITTERY,
  night_vision: CREEPED,
  gaffer: USED,
  foam_finger: HYPE,
};

const waits: ReadonlyMap<string, Makers> = new Map(Object.entries(WAITS_FOR).map(([k, m]) => [trophyId(k as TrophyKey), m]));

/** Whether a card brings it, on either face: one he may still make better counts. */
function brings(game: Game, card: CardId, m: Makers): boolean {
  const def = cardDef(game.content, card);
  return def.type !== "junk" && [def.base, def.upgraded].some(m.brings);
}

/** Everything in the pack that brings what a trophy waits for, by id; none for a trophy that waits for nothing. */
export function makersFor(game: Game, relic: string): { readonly mark: Makers["mark"]; readonly cards: readonly CardId[]; readonly relics: readonly RelicId[] } | null {
  const m = waits.get(relic);
  return m === undefined ? null : { mark: m.mark, cards: (Object.keys(game.content.cards) as CardId[]).filter((c) => brings(game, c, m)), relics: m.trophies.map(trophyId) };
}

/** Whether the run may be offered this trophy as it stands. */
export function offersTrophy(game: Game, run: RunState, relic: RelicId): boolean {
  const m = waits.get(relic);
  return m === undefined || m.trophies.some((t) => run.relics.includes(trophyId(t))) || deckCards(run).some((c) => brings(game, c.card, m));
}
