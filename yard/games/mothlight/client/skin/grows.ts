// The player's own size of the words (TEXT in the settings: normal, large, largest), in the game's own sheets.
//
// The shell's sizes follow it by themselves, and `asText` does it for one size in px. Here most sizes are reckoned from the
// width of the window (`max(17px, calc(27 * var(--u)))`), so this takes a whole sheet and lets each size in it grow as the
// shell's do: by a share of itself, and no more than a size of 16 px grows (theme/text.ts there). For days the setting stood
// on its string of lanterns and changed nothing in this game (2026-12-24).

/** What stands still: the words of a card, which are fitted to it, the game's name, which is a drawing, and numbers that lie in a drawing of one size. */
const STILL = /\.card\b|\.card-(?!kind)|\.deal-card|\.harbour \.name|\.quay-n|\.lights-n|\.ph-cost|\.ph-name|\[data-fx/;

const grown = new Map<string, string>();
const size = (px: string): string => `calc(${px} + min(${px}, 16px) * var(--text-more, 0))`;

/** The sheet `css` with the player's size in it. */
export function grows(css: string): string {
  const had = grown.get(css);
  if (had !== undefined) return had;
  const out = css.replace(/([^{}]*)\{([^{}]*)\}/g, (rule, on: string, says: string) => STILL.test(on) ? rule : `${on}{${says
    // A size in em goes by the one it stands in, and the shell's own have grown already.
    .replace(/(font-size: ?)([^;}]+?)( !important)?(?=;|\s*$)/g, (all, said: string, px: string, must = "") => /em$|%$|inherit|--fs-|--text-more/.test(px) ? all : `${said}${size(px)}${must}`)
    .replace(/(font: [\w ]*?)(\d[\d.]*px)(?=[/ ])/g, (_, said: string, px: string) => said + size(px))}}`);
  grown.set(css, out);
  return out;
}
