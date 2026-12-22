// Six Sides on the table, with what comes before the first fight: the refresher, and afterwards it is in the menu.
import { mountTable } from '../board/table.js'
import { pictures, refresher } from '../board/refresher.js'
import * as rules from './rules.mjs'
import { WORDS } from './words.mjs'
import { lessons, where } from './lessons.mjs'

const SEEN = 'broadside.sixsides.refresher', seen = (set) => { try { if (set) localStorage.setItem(SEEN, '1'); return !!localStorage.getItem(SEEN) } catch { return false } }
/** Whatever fight stood there stands there again. */
const led = (show) => (t, first) => { const stood = t.guided ? null : t.state; show(t, () => { seen(true); t.begin(stood); if (first) t.menu() }) } // after the very first lessons he chooses what to begin: the voyage stands first there (a player who was told nothing had to look for it, 2026-12-22)
const look = (t, back) => pictures(t, 'Where to be', where, back)
const options = { refresher: led((t, back) => refresher(t, lessons, back, [['Where to be', () => look(t, back)]])), where: led(look) }
const table = window.table = mountTable(document.getElementById('table'), rules, WORDS, options)
if (!seen() && !/fight|dawn|look|wall/.test(location.hash)) options.refresher(table, true)
