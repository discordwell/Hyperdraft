// letters.js: how large the words stand, as whoever plays has set it: Normal, Large, Largest. The steps and the rule are the shell's (packages/shell/src/theme/text.ts): every size is more by its share of 0.15 or 0.3, and none by more than 16 px would be.
// The sheets keep their px and are made so where they are put into the page, here and by the hosted client alike. What needs more room for it has that in letters.css. This hangs on nothing: build.mjs and the title, which is drawn in Node, read it too.

const BODY = 16
const SIZE = /(?:max|min|clamp|calc)\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)|var\(--(?:words|type|named)\)|(?<![\w.-])\d*\.?\d+px/
/** One declaration: the first length in it is the size of its letters. One in em, or none, follows by itself. */
const grows = (is) => is.replace(SIZE, (size) => (/px|var\(--(words|type|named)/.test(size) ? `calc(${size} + min(${size},${BODY}px)*var(--text-more,0))` : size))
/** A sheet whose letters follow the player's setting. Its remarks go: a brace in one would be taken for a rule's. */
export const lettered = (css) => css.replace(/\/\*[^]*?\*\//g, '').replace(/(?<=[{;]\s*)font(?:-size)?\s*:[^;{}]*/g, grows)
/** Puts a sheet into the page. */
export const sheet = (css) => document.head.append(Object.assign(document.createElement('style'), { textContent: lettered(css) }))

let more = 0
/** By how much the letters are larger: 0, 0.15, 0.3. */
export const larger = () => more
/** Sets it on the page: 1, 1.15 or 1.3. Whether that is news. */
export function letters(factor = 1) {
  const is = Math.round((factor - 1) * 100) / 100, root = document.documentElement; if (is === more) return false
  more = is; root.style.setProperty('--text-more', is); if (is) root.dataset.text = is < 0.3 ? 'large' : 'largest'; else delete root.dataset.text; return true
}
