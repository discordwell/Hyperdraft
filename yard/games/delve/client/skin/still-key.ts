// A card's picture by name: its card, and its size in cells.

export const stillKey = (card: string, size: string): string => `card/${card}/${size}`;

export function cardOf(key: string): { readonly card: string; readonly w: number; readonly h: number } {
  const [, card, size] = key.split("/"), [w, h] = size!.split("x").map(Number);
  return { card: card!, w: w!, h: h! };
}
