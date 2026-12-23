// faces.js: the pictures on the cards (../pieces/cards.js) come onto the page while nobody waits for anything: first those in the hand, then the others, one at a time. Each is a rule of the page's own style,
// so whatever shows that card shows its picture, and a hand that is dealt anew costs nothing. Until a picture is there a card is a plain one in its color.
// Nothing waits for them: the graphics card draws one while the page goes on, and it is packed beside the page too. Only `now` holds everything up, for what has to be seen at once.
const EVERY = 60 // milliseconds from one picture to the next: a slow machine stays free for whoever plays

const HOW = ['image/webp', 0.9]

/** draw(id, later): a canvas or null; later: a promise of one. says(id, url): the rule that puts it onto the page. first(): what is wanted soonest. all: every picture there is a card for. may(): nothing is going on now. size: points across and down */
export function faces({ draw, first, all, may, says }) {
  const rules = document.head.appendChild(document.createElement('style')).sheet, left = new Set(all)
  const comes = (id, url) => { left.delete(id); if (url) rules.insertRule(says(id, `url(${url})`)) }
  const later = async (id) => { const c = await draw(id, true), packed = c && await new Promise((go) => c.toBlob(go, ...HOW)); if (left.has(id)) comes(id, packed && URL.createObjectURL(packed)) } // it may have been wanted at once meanwhile
  const next = async () => {
    if (!left.size) return
    if (!may()) return void setTimeout(next, 200)
    const id = first().find((q) => left.has(q)) ?? [...left][0]; await later(id).catch(() => left.delete(id) /* the graphics card is gone: it stays a plain one */)
    setTimeout(next, EVERY)
  }
  setTimeout(next, EVERY); return { get left() { return left.size }, now: (ids) => { for (const id of ids) if (left.has(id)) comes(id, draw(id)?.toDataURL(...HOW)) } }
}
