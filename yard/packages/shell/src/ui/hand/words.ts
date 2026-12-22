import type { InputKind } from "../../app/input.ts";

/** What a card picked up says to do next, by the hand that plays. */
export const WHERE_IT_GOES: Readonly<Record<InputKind, string>> = { mouse: "Click where it goes.", touch: "Tap where it goes.", keys: "Pick where it goes." };
