// Who a captain is, as weights and not as a script: what a position is worth to him. The search is the same for all (captain.mjs), so each of them plays well and wants something else.
// Everything is in tenths of one hull of his own. `tells`: the three moves by which a person at the board tells him from the others.

/** care: one of his own hull. bite: one of hers. ships: what he has out. hunt: what she has out. near: so many spaces from middle to middle he likes to be, and `pull`: how much each space off it costs him.
 *  away: what it costs him that a match ends because they are too far apart. Whoever comes for her has it (`comes` in ../shadow/captains.mjs): without it he ran over the edge the sooner the more he wanted to come, for out there nothing was far from him any more (Mine Belt, 23 December).
 *  ram: her side before his bow. stern: his guns at her back, hers at his. guns: what lies loaded on the side she is on, before it fires. salvo: torpedoes that arrive with others, past what her armor takes. alone: one that arrives by itself. reach: how much what can hit is drawn to her. bow: he turns his bow to her, the thickest of him. plate: one that is gone from a bow, his or hers, in hulls: whatever comes there on any later turn brings one more. home: a ship that came home and lies in the hand, or waits in a bay because five are out, against the same ship out there. does: what an order is worth by itself: a little less than nothing, so of two plans as good the shorter one is given. waits: how many such are worth anything in the bays (the lead, 23 December: "at most one or two ships waiting").
 *  press: what his small ships are worth to him by how soon each can hit her (threat in match.mjs), whatever her armor stops: she has to answer them, and it costs her an order or a ship. With it one laid on the far side of his own hull comes round it. once: he has no small ship work twice.
 *  side: he fights with a long side. He turns in beside her as soon as a swing lays him there within reach of Fire, and as long as he lies there he swings no more; and his small ships go only at the side of her that looks at him, so that its armor is used up when his guns go off. */
export const PLAIN = { care: 10, bite: 10, ships: 1, hunt: 1, near: 7, pull: 0.6, ram: 6, stern: 8, guns: 1, salvo: 3, alone: 1, bow: 1, reach: 1, plate: 0.4, home: 0.6, waits: 2, does: -0.05, press: 0, once: 0, side: 0 }
const temper = (more, tells) => ({ ...PLAIN, ...more, tells })
export const TEMPERS = {
  /** Wants his bow in her side and pays for it with hull. */
  ram: temper({ care: 7, bite: 11, near: 4, pull: 3, ram: 40, bow: 3, guns: 0.6, salvo: 2, ships: 0.8 }, [
    'He swings toward her even when his guns would bear if he did not.', 'His Frigates and Grapples go to her way out and not to her side.', 'He takes a hit on the bow to come closer, and the bow wears.']),
  /** Never closes, and lets what he has out do the work. */
  hangar: temper({ care: 13, bite: 9, near: 15, pull: 3, ships: 2.2, hunt: 1.2, ram: 0, guns: 0.4, stern: 4, bow: 0 }, [
    'He swings away as soon as she can reach him in two turns.', 'He launches before he does anything else, every turn he can.', 'He calls a flight home a turn too early, never one too late.']),
  /** Keeps torpedoes until several arrive in the same turn. */
  salvo: temper({ near: 10, pull: 1.6, salvo: 12, alone: -8, guns: 0.6, ram: 2, ships: 0.9 }, [
    'A slow torpedo goes out first, and a fast one a turn later on the same side.', 'He lies with his long side to her and does not close.', 'A single torpedo stays in his hand.']),
  /** Shows her the side with armor on it and shoots from as far as his guns reach. A bow counts for him while it has three plates (match.mjs: posture); it wears, and then a long side is as good. */
  wall: temper({ care: 14, bite: 9, near: 7, pull: 1.6, guns: 3, bow: 8, stern: 20, ram: 1, ships: 0.8 }, [
    'He loads the side she is on and holds his fire until three guns lie there.', 'He never lets her behind him, and swings a turn early for it.', 'His ships stay beside him, in the way of what comes.']),
  /** Breaks what she has out before he turns to her. */
  hunter: temper({ bite: 8, hunt: 3.5, ships: 1.4, near: 9, pull: 1, ram: 3, guns: 0.8 }, [
    'His first sending of a turn goes to a ship of hers and not to her.', 'He sends two at one ship, so that it does not come home.', 'With nothing of hers out he waits, and closes only then.']),
}
