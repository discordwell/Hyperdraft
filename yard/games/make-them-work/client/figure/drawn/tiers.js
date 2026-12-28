// Everybody who can be signed up, by rung.
import { WHITE } from './strivers.js'; import { EXEC, OWNER, LAST } from './strivers-2.js'; import { TEMP } from './strivers-3.js'
export const TIERS = [['White collar', { ...WHITE, ...TEMP }], ['Executive', EXEC], ['Owner', OWNER], ['At the end', LAST]]
