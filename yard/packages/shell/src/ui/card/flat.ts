/** What a wrapper wears that draws its card turned (DragLayer.tsx: the card in the air). */
export const TURNED = { "data-turned": "" } as const;

/**
 * Measures `of` as it lies flat. A turned box reaches further to every side than it is wide and tall, and so do the lines of
 * its words. Regression (the live build of block world, 2026-12-24): a card held over a block found no size at which its
 * lines stood in its face, and hung there as a white sheet, its picture gone and its words at 9 px.
 */
export function flat<T>(of: HTMLElement, measure: () => T): T {
  const turned = of.closest<HTMLElement>("[data-turned]");
  if (turned === null) return measure();
  const was = turned.style.transform;
  turned.style.transform = "none";
  try {
    return measure();
  } finally {
    turned.style.transform = was;
  }
}
