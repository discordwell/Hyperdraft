// A press on a control that takes none now: it gives to both sides, once, so it is seen that the press was felt and that
// there is nothing here to be had (theme/css.ts `yard-refused`; its words say why, ui/Tip.tsx, and `GameAudio.touch` its
// sound). A disabled button makes no click, so the pointer coming down is what is read.

export const REFUSED = "data-refused";

/** Shakes what refuses a press, for as long as the page moves (`moves`). Returns the uninstall. */
export function watchRefused(moves: () => boolean, doc: Document = document): () => void {
  const down = (e: PointerEvent): void => {
    if (e.button !== 0 || !moves()) return;
    // Some browsers send a disabled button's press to what it stands in.
    const control = doc.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("button:disabled, [aria-disabled=true]");
    if (control == null || control.closest("[inert]") !== null) return;
    control.removeAttribute(REFUSED);
    void control.offsetWidth;
    control.setAttribute(REFUSED, "");
  };
  const over = (e: AnimationEvent): void => {
    if (e.animationName === "yard-refused") (e.target as Element).removeAttribute(REFUSED);
  };
  doc.addEventListener("pointerdown", down, { capture: true, passive: true });
  doc.addEventListener("animationend", over, { capture: true });
  return () => {
    doc.removeEventListener("pointerdown", down, { capture: true });
    doc.removeEventListener("animationend", over, { capture: true });
  };
}
