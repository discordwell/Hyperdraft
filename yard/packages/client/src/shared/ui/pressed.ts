// What of the page takes a press, and whether it is shut: the hand's sounds (audio/hand.ts) and the refusal (No.tsx) ask
// the same.

const PRESSED = "button, [role=button], [role=tab], a[href], summary, label, select, input:not([type=range])";

/** The button, tab or link an event is on, or null. */
export const pressedOn = (e: Event): HTMLElement | null => (e.target instanceof Element ? e.target.closest<HTMLElement>(PRESSED) : null);

/** How long the stamp of a refusal takes to come down (No.tsx), ms at Normal: it is heard as it lands. */
export const STAMP_DOWN = 80;

export const shut = (el: HTMLElement): boolean => (el as Partial<HTMLButtonElement>).disabled === true || el.getAttribute("aria-disabled") === "true";
