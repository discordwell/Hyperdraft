import { open } from '~/tools/browse.mjs'
import { readFileSync } from 'node:fs'
const { page, shot, problems, close } = await open({ size:'desk', delay:0, dir:'/tmp/gltest' })
await page.setContent('<body style="margin:0;background:#e9e2d3"><canvas id=c width=1728 height=934></canvas>')
await page.addScriptTag({content: readFileSync('$LEAD/looks/yugioh/opus/src/glyphs.js','utf8') + `
const c=document.getElementById('c').getContext('2d')
letters(c,'0123456789',40,120,150,'#23387c'); letters(c,'-?',1320,120,150,'#a3262f')
letters(c,'25 19 30 47 64 58 16',40,300,90,'#a3262f',{fat:.22}); letters(c,'END TURN  UNDO  TAKE IT',40,430,60,'#222',{fat:.17})
letters(c,'25 19 30 47',40,520,44,'#23387c',{fat:.24,thin:.1}); letters(c,'END TURN  UNDO  TAKE IT',500,520,22,'#222',{fat:.18,thin:.09,gap:.16})
letters(c,'64',40,750,280,'#23387c',{fat:.19})`})
await shot('glyphs'); console.log(await problems()); await close()
