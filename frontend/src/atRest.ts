/**
 * A pointer that rests where the last page was pressed points at nothing of the next one: until it is moved or pressed, nobody
 * is told that something has come to lie under it. Then it points at what is there.
 */
const HUSHED = ['pointerover', 'pointerout', 'pointerenter', 'pointerleave', 'mouseover', 'mouseout', 'mouseenter', 'mouseleave'] as const;
const FAR = 3;

let wakes: (() => void) | null = null;

export function restsUntilMoved(): void {
  wakes?.();
  let at: { x: number; y: number } | null = null;
  const place = (e: MouseEvent) => {
    at ??= { x: e.clientX, y: e.clientY };
    return Math.hypot(e.clientX - at.x, e.clientY - at.y);
  };
  const isMouse = (e: Event): e is MouseEvent => e instanceof MouseEvent && ((e as PointerEvent).pointerType ?? 'mouse') === 'mouse';
  const hush = (e: Event) => {
    if (!isMouse(e)) return;
    place(e);
    e.stopImmediatePropagation();
  };
  const moved = (e: Event) => {
    if (!isMouse(e)) return wake(); // a finger
    if (e.type === 'pointermove' && place(e) < FAR) return;
    wake();
    e.target?.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, cancelable: true, pointerType: 'mouse', isPrimary: true, clientX: e.clientX, clientY: e.clientY }));
  };
  const wake = () => {
    for (const kind of HUSHED) window.removeEventListener(kind, hush, true);
    for (const kind of ['pointermove', 'pointerdown']) window.removeEventListener(kind, moved, true);
    wakes = null;
  };
  for (const kind of HUSHED) window.addEventListener(kind, hush, true);
  for (const kind of ['pointermove', 'pointerdown']) window.addEventListener(kind, moved, true);
  wakes = wake;
}
