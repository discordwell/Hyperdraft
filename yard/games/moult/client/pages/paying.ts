// Whether the dealer is in sight, to take what she pays: her pearls go to him over the page then (goes.tsx `usePays`), and
// are heard as they drop in with him; on a phone he is not there, and they are heard at once.

let there = false;
export const takesPearls = (on: boolean): void => void (there = on);
export const isPaidBySight = (): boolean => there;
