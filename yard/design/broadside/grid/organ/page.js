// page.js: the sample's fight with her in it and told everything she can show. L lays cards on her sides, K puts out a light: what the toys will say to her.
import { mountTable } from '../board/table.js'
import { her, play, pose } from './her.js'
import * as rules from './rules.mjs'
import { WORDS } from './words.mjs'
const table = window.table = mountTable(document.getElementById('table'), rules, WORDS), r = [1, 1, 1], o = [0, 0, 0], five = { port: [1, 1, 0.5, 0, 1], starboard: [0, 0.5, 1, 1, 0] }, six = { bow: [1, 0.5, 0], 'starboard bow': r, 'starboard stern': [1, 0.5, 0], stern: o, 'port stern': [0.5, 0, 0], 'port bow': [1, 1, 0] }
const LOADS = [five, { port: [1, 1, 1, 1, 1], starboard: [0, 0, 0, 0, 0] }, six, { ...six, 'starboard stern': r, stern: [1, 1, 0.5] }]; let at = 0
window.organ = { her, play, pose, five, six, load: (l) => pose(her(), { load: l }) }
addEventListener('keydown', (e) => { if (e.key === 'l') pose(her(), { load: LOADS[at++ % LOADS.length] }); if (e.key === 'k') void play(her(), 'hit', { at: [her().at0.x + Math.random() * 200 - 100, her().at0.z + Math.random() * 100 - 50] }) })
