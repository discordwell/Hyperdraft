// What of the page takes a press, and whether it is shut: the hand's sounds (audio/hand.ts) and the refusal (No.tsx) ask
// the same.

const PRESSED = "button, [role=button], [role=tab], a[href], summary, label, select, input:not([type=range])";

/** The button, tab or link an event is on, or null. */
export const pressedOn = (e: Event): HTMLElement | null => (e.target instanceof Element ? e.target.closest<HTMLElement>(PRESSED) : null);

export const shut = (el: HTMLElement): boolean => (el as Partial<HTMLButtonElement>).disabled === true || el.getAttribute("aria-disabled") === "true";
