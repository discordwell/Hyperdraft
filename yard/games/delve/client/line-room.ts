// How wide a face's line stands, and where one of its groups may break on a face too narrow for it.

/** A space no line breaks at. */
export const NBSP = "\u00a0";

/** How wide a part of a face's line stands, in ems of its size: a sign, a figure, a stroke or a space, an arrow, any other letter. */
const SIGN_EM = 1.15;
const emOf = (c: string): number => (c === "\u25a0" ? SIGN_EM : /\d/.test(c) ? 0.556 : /[/:\u00a0]/.test(c) ? 0.278 : /[\u2190-\u21ff]/.test(c) ? 1 : c === "½" ? 0.834 : 0.584);
export const emsOf = (part: string): number => [...part.replaceAll(/\{glyph:[^}]+\}/g, "\u25a0")].reduce((n, c) => n + emOf(c), 0);

/**
 * A face's line for a face `most` ems across: a group wider than that breaks at the one of its held spaces that leaves
 * its two parts nearest in width, so a narrow face says every sign and number of it at the size it is read at, and none
 * is cut or drawn small (2026-12-23, "nothing one has to read stands under 16 px at 1728 wide, in the hand too").
 */
export function loosened(line: string, most: number): string {
  return line.split(" ").map((group) => broken(group, most)).join(" ");
}

function broken(group: string, most: number): string {
  if (emsOf(group) <= most) return group;
  const cuts = [...group.matchAll(/\u00a0/g)].map((m) => [group.slice(0, m.index), group.slice(m.index + 1)] as const);
  if (cuts.length === 0) return group;
  const wider = (cut: readonly [string, string]): number => Math.max(emsOf(cut[0]), emsOf(cut[1]));
  const [a, b] = cuts.reduce((best, cut) => (wider(cut) < wider(best) ? cut : best));
  return `${broken(a, most)} ${broken(b, most)}`;
}
