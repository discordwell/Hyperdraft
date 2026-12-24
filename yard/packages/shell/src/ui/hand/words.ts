import type { InputKind } from "../../app/input.ts";

/** What a card picked up says to do next, by the hand that plays. */
export const WHERE_IT_GOES: Readonly<Record<InputKind, string>> = { mouse: "Click where it goes.", touch: "Tap where it goes.", keys: "Pick where it goes." };

/** The same, naming the place (`only`) where the card has just the one. */
export const whereItGoes = (input: InputKind, only: string | null): string => (only === null ? WHERE_IT_GOES[input] : input === "keys" ? "Enter plays it." : `${input === "touch" ? "Tap" : "Click"} ${only}.`);

/** Why a card of this cost can't be played with the energy there is; undefined where its cost is not why. */
export const tooDear = (cost: number | null, energy: number): string | undefined => (cost !== null && energy < cost ? `It costs ${cost} energy, and you have ${energy <= 0 ? "none" : energy} left.` : undefined);
