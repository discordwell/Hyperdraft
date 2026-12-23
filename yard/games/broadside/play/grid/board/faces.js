// faces.js: the pictures on the cards (../pieces/cards.js) come onto the page while nobody waits for anything: first those in the hand, then the others, one at a time. Each is a rule of the page's own style,
// so whatever shows that card shows its picture, and a hand that is dealt anew costs nothing. Until a picture is there a card is a plain one in its color.
const EVERY = 60, REST = 2, MOST = 900 // milliseconds between two pictures at least, how many times as long as the last one took, and at most: a slow machine stays free for whoever plays

/** draw(id): a canvas or null. says(id, url): the rule that puts it onto the page. type: 'image/webp' where nothing lies behind it. first(): what is wanted soonest. all: every picture there is a card for. may(): nothing is going on now. size: points across and down */
export function faces({ draw, first, all, may, says, type = 'image/jpeg' }) {
  const rules = document.head.appendChild(document.createElement('style')).sheet, left = new Set(all)
  const bake = (id) => { const c = draw(id); left.delete(id); if (c) rules.insertRule(says(id, `url(${c.toDataURL(type, 0.9)})`)) }
  const next = () => {
    if (!left.size) return
    if (!may()) return void setTimeout(next, 200)
    const t = performance.now(), id = first().find((q) => left.has(q)) ?? [...left][0]; bake(id)
    setTimeout(next, Math.min(MOST, Math.max(EVERY, REST * (performance.now() - t))))
  }
  setTimeout(next, EVERY); return { get left() { return left.size }, now: (ids) => { for (const id of ids) if (left.has(id)) bake(id) } }
}
