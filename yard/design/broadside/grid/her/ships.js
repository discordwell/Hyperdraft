// ships.js: which ship stands on the table. Another one is added to SHIPS and is seen with ?ship=<its name>; README.md says what it must answer to.
import * as pieces from '../pieces/pieces.js'
import * as dam from './her.js'
/** the grey block of ../pieces, for whoever wants to see only the rules */
const block = { begin() {}, make: pieces.make, pose: pieces.pose, play: pieces.play, drop: pieces.drop, arm() {}, struck() {}, frame() {} }
export const SHIPS = { dam, block }
export const her = SHIPS[new URLSearchParams(globalThis.location?.search ?? '').get('ship')] ?? dam
