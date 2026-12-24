// How large the words of a page stand that is laid out by its own unit, for a player who has them larger (Settings, Text): by as
// many px as the shell's body grows, as `asText` does for a size in px (packages/shell/src/theme/text.ts). A phone's columns
// have room for half of it.

export const grown = (size: string, most = 16): string => `calc(${size} + min(${size}, ${most}px) * var(--text-more, 0))`;
export const grownOnPhone = (size: string): string => grown(size, 8);
