# The page: decisions, one line each

What is drawn
- `plan.js` draws what End turn will do, from `see` and from END played on a copy; `page.js` draws her bays, foes, who comes and what falls. The table itself draws only what is held and where it can go. The preview is exactly what happens.
- Colours are in `tones.js`: hers pale and mint, his red. Nothing orange on black (the owner, 2026-12-23). The ground behind words is dark and soft, so that stones go by behind them.
- One number a bay. Several blows on one bay are one sum, and who deals it is beside it. Next turn's blow is dashed and paler.
- His way, his orders and his armor are as certain as hers and never look like hers. A sum of blows and plates stands with whoever it is about; when the bows are near each other it stands on that one's own deck, and so do the plates when they touch.
- What comes to nothing is seen: "held", "too late", "lost before it fires", "way blocked".
- A ship that lies idle has a ring and a chip; it counts as idle when it could do something for her, not when it could only lie in the way. End turn counts the idle ones before it says what it costs.
- A label never lies on another and never on a small ship; `apart` in page.js is the last to move them. A name whose ship is out of the picture stands at the rim with an arrow.
- No word under 16 px from 1600 px of width on.

What answers
- What is drawn answers: a ray into the picture says whose body is under the pointer (`bodyUnder` in scene.js), and then the middles are asked. Any point of a lit space takes what is held; a foe drawn over it takes it first; on her hull the nearer of bay and space is meant.
- While something is held no label and no panel takes a press. held.check.mjs has a net of points over all of it.
- Every point on her belongs to a bay, and the row before her bow to the tube in it.
- A press is never swallowed: what cannot be says why, where it was pressed. On a phone a finger takes ships first.
- A ship that is held stays where it is, a little lifted, and goes when it is let go, so its weight is seen on the way.
- A box opens beside the body it is about, on the side with the most room, and keeps off small ships.
- A ship that will not go, or a card that will not leave its bay, says why at the first press, in one or two words at the ship (`bars`, `stands`). A press out of reach says what a drop there says.
- A button in a mark is the whole mark, and nothing in it changes its width when it is pointed at.
- A card that lies in a bay is what is pointed at there; an empty bay is the great ship.
- Pointing lights the edge within 80 ms and ticks (`press.js`); pressing runs a light off the rim; a refusal shakes.
- Escape and the other mouse button put down what is held, also while it is carried, and never open anything.

What moves
- The eye moves only while a turn plays; it stands while one gives orders, and when she swings.
- Whatever the page moves goes by the Web Animations API, so that `_bench/film.mjs` can step it.
- A fight begins in this order: the board, the names and orders, the cards out of their pile. Any press shows all of it. Names are placed when the eye has come, for before that they are reckoned wrong.
- What was not played sinks to its pile, what is drawn comes out of the other (`hand.js`). A card that missed goes home and stays one card.
- The end of a match has its own way: the picture holds on it, a wreck stays broken, and then the page comes. Skip and a second press always show the end.

What is told
- A sentence that explains is told once in a run (`once` in page.js).
- The lessons end with End turn, pressed by the player; the words name the place that is lit.
