import { readFileSync, writeFileSync } from 'node:fs'
const src = readFileSync(new URL('./rules.mjs', import.meta.url), 'utf8')
  .replaceAll('export const ', 'const ').replaceAll('export function ', 'function ').replaceAll('export const over', 'const over')
  .replace(/const over =/,'const over =')
const expose = `window.WING={meta,FIGHTS,CARDS,DECKS,ARTIFACTS,start,legal,step,forecast,over,health,value,guess,shape}`
const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1"><title>Wing Command</title><style>${readFileSync(new URL('./page.css', import.meta.url),'utf8')}</style></head><body><script>${src}\n${expose}</script><script>${readFileSync(new URL('./page.js', import.meta.url),'utf8')}</script></body></html>`
writeFileSync(new URL('./index.html', import.meta.url), html)
