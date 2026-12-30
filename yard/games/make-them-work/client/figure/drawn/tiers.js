// Everybody who can be signed up, by rung.
import { WHITE } from './strivers.js'; import { EXEC, OWNER, LAST } from './strivers-2.js'; import { TEMP } from './strivers-3.js'; import { NEW_WHITE, NEW_EXEC } from './strivers-4.js'
export const TIERS = [['White collar', { ...WHITE, ...TEMP, ...NEW_WHITE }], ['Executive', { ...EXEC, ...NEW_EXEC }], ['Owner', OWNER], ['At the end', LAST]]
