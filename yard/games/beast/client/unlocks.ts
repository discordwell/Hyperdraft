// The Doorman's cell as he lets himself out of it (mechanics/cage/gate.ts), in ms at Normal: read by what is heard (beats.tsx)
// and by what the cell does on the page (door.tsx).

/** How long it stands shut on him where the door caught him, before its door swings open. */
export const STANDS_SHUT = 1150;
/** When his keys are heard in there, from the slam; the bars tremble with each. */
export const KEYS_AT = [560, 830] as const;
/** Its door is thrown open. */
export const SWINGS = 240;
/** He is out and himself, and goes to his place; it goes to its own at the side, empty, for this long. */
export const GOES = 420;
