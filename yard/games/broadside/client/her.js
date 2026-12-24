// her.js: your ship, wherever a page shows her. She is being built anew for her true size, and this is the one place to
// put the new her. What the pages ask of her: place(x, z, a), lamps({ head, left, right, brake }), damage({ left, right,
// bow }), and what honk() and smoke() of board/look/effects.js read. Every place she stands in is listed in place/notes.md.
import { student } from './board/look/ships.js'

/** How she stands in each place. size: of the ship the fight has; sign: how large the sign on her roof is, 0 for none; door: whether the garage door is on her bow. */
const STANDS = {
  /** The title: at the kerb, side on, close; the sign on her roof is the game's name. */
  kerb: { size: 1, sign: 1.75, door: true },
  /** The driver's seat, on the first morning and after a fight: nothing of her in sight but her own bow, below. */
  seat: { size: 1, sign: 0, door: false },
  /** The map: from high above, she is the mark of where you are. */
  map: { size: 0.62, sign: 1.5, door: true },
  /** The gas station: side on between two pumps, or small in front of the shelf on a phone. */
  pump: { size: 1, sign: 1, door: true },
  pumpPhone: { size: 0.44, sign: 1, door: true },
  /** Sal's garage: up on the lift, with as much of her gone as hull is missing. */
  lift: { size: 1, sign: 1, door: true },
  /** A roadside stop: pulled over beside whoever stands there. */
  stop: { size: 1, sign: 1, door: true },
}

export function her(where) {
  const { size, sign, door } = STANDS[where], ship = student({ door })
  ship.scale.setScalar(size)
  if (sign === 0) ship.parts.sign.visible = false
  else { ship.parts.sign.scale.setScalar(sign); if (where === 'kerb') ship.parts.sign.position.y += 0.1 }
  return ship
}
