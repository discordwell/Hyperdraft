// How wide a face's line stands, and where one of its groups may break on a face too narrow for it.

/** A space no line breaks at. */
export const NBSP = "\u00a0";

/** How wide a part of a face's line stands, in ems of its size: a sign, a figure, a stroke or a held space, an arrow, any other letter. */
const SIGN_EM = 1.15, LETTER_EM = 0.584;
const emOf = (c: string): number => (c === "\u25a0" ? SIGN_EM : /\d/.test(c) ? 0.556 : /[/:\u00a0]/.test(c) ? 0.278 : /[\u2190-\u21ff]/.test(c) ? 1 : c === "½" ? 0.834 : LETTER_EM);
const signed = (part: string): string[] => [...part.replaceAll(/\{glyph:[^}]+\}/g, "\u25a0")];
export const emsOf = (part: string): number => signed(part).reduce((n, c) => n + emOf(c), 0);
/** The same with every stroke and space as wide as a letter, for a line that must have room to spare. */
export const roomyEms = (part: string): number => signed(part).reduce((n, c) => n + Math.max(emOf(c), /[\d\u25a0]/.test(c) ? 0 : LETTER_EM), 0);

/**
 * A face's line for a face `most` ems across: a group wider than that breaks at the one of its held spaces that leaves
 * its two parts nearest in width, or before a sign where it has none, so a narrow face says every sign and number of it
 * at the size it is read at, and none is cut or drawn small (2026-12-23, "nothing one has to read stands under 16 px at
 * 1728 wide, in the hand too").
 */
export function loosened(line: string, most: number): string {
  return line.split(" ").map((group) => broken(group, most)).join(" ");
}

function broken(group: string, most: number): string {
  if (emsOf(group) <= most) return group;
  const at = (cut: RegExp): (readonly [string, string])[] => [...group.matchAll(cut)].filter((m) => m.index > 0).map((m) => [group.slice(0, m.index), group.slice(m.index + m[0].length)]);
  const held = at(/\u00a0/g), cuts = held.length > 0 ? held : at(/(?=\{glyph:)/g);
  if (cuts.length === 0) return group;
  const wider = (cut: readonly [string, string]): number => Math.max(emsOf(cut[0]), emsOf(cut[1]));
  const [a, b] = cuts.reduce((best, cut) => (wider(cut) < wider(best) ? cut : best));
  return `${broken(a, most)} ${broken(b, most)}`;
}
