// ships.js: which ship stands on the table. Another one is added to SHIPS and is seen with ?ship=<its name>; README.md says what it must answer to.
import * as pieces from '../pieces/pieces.js'
import * as slabs from './ship.js'
import * as organ from '../organ/her.js'
import * as dam from './her.js'
/** the grey block of ../pieces, for whoever wants to see only the rules */
const block = { begin() {}, make: pieces.make, pose: pieces.pose, play: pieces.play, drop: pieces.drop, arm() {}, struck() {}, frame() {} }
export const SHIPS = { slabs, organ, dam, block }
/** what the menu calls them, in its order; the first is the one a toy opens with. The two names and their order are the lead's words, 2026-12-22 */
export const NAMES = { organ: 'The instrument', dam: 'Asleep' }
const KEPT = 'broadside.ship', asked = new URLSearchParams(globalThis.location?.search ?? '').get('ship'), kept = () => { try { return localStorage.getItem(KEPT) } catch { return null } }
export const SHIP = [asked, kept()].find((n) => n && Object.hasOwn(SHIPS, n)) ?? 'slabs'
export const her = SHIPS[SHIP]
/** She stands there from now on, on the next visit too. The page is read again. */
export function put(name) { try { localStorage.setItem(KEPT, name) } catch {} const u = new URL(location.href); u.hash = ''; if (u.searchParams.has('ship')) { u.searchParams.delete('ship'); location.replace(u) } else location.reload() }
