// words.js: what is said aboard. The lines and the people are the world's own (docs/yard/broadside/world-ship/bible.md and
// yard/design/broadside/grid/orders/orders.json); the few about the small ship are written for this page.
const WHO = { hale: 'Una Hale, the Works', marsh: 'Teo Marsh, the Organist', orr: 'Sabine Orr, the Reader', wheel: 'The wheelhouse', fires: 'The fires' }
const L = {
  first: [['hale', "That’s an order. We haven’t had one in nine hundred years. Thank you."]],
  wheel: {
    given: [['hale', 'Three thousand on the chain. It will be a while.'], ['wheel', 'To {side}! No, this isn’t the drill!'], ['orr', 'To everyone. We are turning to {side}. Please hold your soup.'], ['hale', '{Side} it is. I’ll walk the chain myself.'], ['hale', 'It takes sixty hands. I’ve got four hundred who want to.'], ['wheel', '{Side}! Which one’s {side}? That one! {Side}!']],
    again: [['hale', 'More {side}. She’s only just got used to the first one.']], other: [['hale', 'The other way. She’ll finish this one first.']],
    begun: [['hale', 'One degree. That’s the first in nine hundred years.'], ['hale', 'The bow’s moving. The stern will hear about it tonight.'], ['marsh', 'I can hear her bending. It’s a very low F.'], ['wheel', 'The needle moved! Did you see the needle?'], ['orr', 'The lamps in the long galleries hang crooked. That is the turn.'], ['hale', 'Eleven miles of chain, and it’s tight all the way.']],
    done: [['hale', 'That’s the wheel back. The bow will stop when it’s ready.'], ['wheel', 'We turned her! Somebody write it down!'], ['hale', 'She’s round. She’d like to keep going. We’re holding her.'], ['orr', 'We have turned. Some people on the {side} side miss the view.'], ['hale', 'There. Different stars in the window. That’s us.']],
  },
  ahead: {
    given: [['hale', 'Ahead. The book says gently. It’s underlined.'], ['fires', 'Open her up! Slowly! Slowly!'], ['orr', 'To everyone. We are going ahead. Things will lean.'], ['hale', 'Ahead. Somebody tell the nurseries. The cots have wheels.']],
    again: [['fires', 'More? The fires didn’t know there was more.']], other: [],
    begun: [['hale', 'I’ve never seen that needle off its pin.'], ['orr', 'Every door in the ship has just swung shut.'], ['orr', 'The fountains in Long Meadow are falling toward the stern.']],
    done: [['hale', 'She’s moving. I wouldn’t stand in front of her.'], ['marsh', 'There’s a draft in the pipes. They hum when she moves.'], ['hale', 'It isn’t fast. There’s a lot of it.'], ['orr', 'We are under way. The clocks at the bow are a little ahead.']],
  },
  fire: {
    given: [['marsh', 'All of it? Yes. Yes, all right.'], ['orr', 'To the {side} galleries. Open your mouths and look at the floor.'], ['marsh', '{Side} side. From the top. Together. Or nearly.'], ['hale', 'Fingers in your ears. That’s from the book.'], ['marsh', 'I’m sorry, everybody downstairs.'], ['marsh', 'Filling to {side}. It’ll be cold in the galleries. That’s the wind.']],
    again: [['marsh', 'Again? I was hoping. I shouldn’t say so.']], other: [['marsh', 'Both sides? I’d only ever thought about one.']],
    kept: [['marsh', 'They’re empty. They’ll sound again when they’ve breathed.']],
    done: [['marsh', 'I’ve played the hour on one pipe for thirty years. I didn’t know they were friends.'], ['hale', 'She’s rolled two degrees. It took all of that to move her.'], ['marsh', 'It’s still going, if you put your hand on the wall.'], ['orr', 'That was us. Everybody has answered. We’ll need some windows.'], ['marsh', 'Number four came in early. I’ll speak to it.'], ['hale', 'Nothing burst. I’m going to go and sit down.']],
  },
  touched: [[['orr', 'Lower Orchard asks whether there was something.'], ['hale', 'I don’t believe so.']], [['wheel', 'Something at the bow! No. It’s gone.']], [['orr', 'Eleven people from a small ship are coming aboard. There is soup.']], [['hale', 'The paint is scratched at the bow. We’ll want a long ladder.']]],
  gone: [[['orr', 'There was a small ship there. Boats have gone for them. There is soup.']], [['wheel', 'It was right there! It was right there and now it’s all stars!']]],
}
const at = {}
/** one after another, and round again */
const next = (list, key) => { const i = at[key] ?? 0; at[key] = i + 1; return list[i % list.length] }
export const line = (what, when, side) => { const l = what === 'first' ? L.first[0] : next(L[what][when], what + when); return l && dress(l, side) }
export const about = (what) => next(L[what], what).map((l) => dress(l))
const dress = ([who, says], side = '') => ({ who: WHO[who], says: says.replaceAll('{side}', side).replaceAll('{Side}', side.charAt(0).toUpperCase() + side.slice(1)) })
