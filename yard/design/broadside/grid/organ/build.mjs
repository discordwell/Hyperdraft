// node build.mjs: index.html, the sample's fight with her in it, on the board as join.mjs would have it. The board's own files stay as they are: the lines are changed in a copy beside them that is gone again when the page is made.
import { execFileSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFileSync, writeFileSync } from 'node:fs'
import { JOIN } from './join.mjs'
const here = dirname(fileURLToPath(import.meta.url)), scene = join(here, '../board/scene.js'), was = readFileSync(scene, 'utf8'); let now = was
for (const [a, b] of JOIN) { if (!now.includes(a)) throw new Error(`the board no longer says: ${a.trim().slice(0, 80)}`); now = now.replace(a, () => b) }
try { writeFileSync(scene, now); execFileSync('node', [join(here, '../board/build.mjs'), here], { stdio: 'inherit' }) } finally { writeFileSync(scene, was) }
