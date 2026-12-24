// named.js: a refitted card carries a small + right behind its name, wherever it is named or shown. (The owner, 2026-12-24, for every game: "cards should show if they have an upgrade or not. Little + next to the card title!" It stays through later changes; the weld round the card is never the only mark, for nobody can guess it.)
// The + is in the name itself (../shadow/words.mjs), so whatever names a card has it; a sentence that needs the plain name asks for `plain`. Here it gets the green of what has got better, stands with the last letter whatever is squeezed, and is read aloud as a word.
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
export const PLUS = '<sup class="plus" role="img" aria-label="refitted">+</sup>'
/** A name, or a sentence with names in it, as html: one piece (`bdi`), so that nothing it lies in lays the + beside the name. */
export const named = (t) => { const text = esc(t), is = text.replace(/(\p{L})\+(?![\p{L}\d])/gu, `$1${PLUS}`); return is === text ? text : `<bdi>${is}</bdi>` }
/** What stands on Undo when it takes `t` back. The button of a phone has two lines: behind a longer name nothing is added, and what is a whole sentence is left out (undo.check.mjs tries everything there is). */
export const takesBack = (t, phone) => { const [name] = t.split(','), says = !phone || t.length < 14 ? t : name.length < 23 ? name : ''; return says ? `Undo ${named(says)}` : 'Undo' }
/** The same where it is only heard: a label that nobody sees. */
export const heard = (t) => String(t ?? '').replace(/(\p{L})\+(?![\p{L}\d])/gu, '$1, refitted')
