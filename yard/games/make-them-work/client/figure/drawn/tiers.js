// Everybody who can be signed up, by rung.
import { WHITE } from './strivers.js'; import { EXEC, OWNER, LAST } from './strivers-2.js'; import { TEMP } from './strivers-3.js'; import { NEW_WHITE, NEW_EXEC } from './strivers-4.js'; import { SURVEY } from './strivers-5.js'; import { FRONTIER_WHITE, FRONTIER_EXEC, FRONTIER_OWNER } from './strivers-6.js'
export const TIERS = [['White collar', { ...WHITE, ...TEMP, ...NEW_WHITE, ...FRONTIER_WHITE }], ['Executive', { ...EXEC, ...NEW_EXEC, ...FRONTIER_EXEC }], ['Owner', { ...OWNER, ...SURVEY, ...FRONTIER_OWNER }], ['At the end', LAST]]
