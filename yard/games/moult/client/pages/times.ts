// How long what moves between the fights takes, ms at normal speed: the pages, the replay (beats.tsx) and the sounds
// (audio/cues.ts) read the same numbers. None of it is waited for: a press works at once, and with motion off each is at
// once as it ends.

/** On the road from one stop to the next: so many steps in so long. */
export const WALK_MS = 450, WALK_STEPS = 4;
/** An act's map grows from its foot up, the first time it is seen. */
export const GROWS_MS = 900;
