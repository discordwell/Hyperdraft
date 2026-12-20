// From the repository root: node yard/games/only-skating/look/draft-codex/render.mjs [shots.json]
import {createRequire} from 'node:module'
import {readFile,mkdir} from 'node:fs/promises'
import {dirname,resolve} from 'node:path'
import {withBrowser} from '../../../../packages/lock/src/browsers.ts'

const {chromium}=createRequire(resolve('yard/packages/client/package.json'))('@playwright/test')
const SOFTWARE = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--disable-gpu-compositing", "--disable-gpu-rasterization", "--disable-accelerated-2d-canvas", "--disable-checker-imaging", "--disable-partial-raster", "--num-raster-threads=1"]
const root='yard/games/only-skating/look/draft-codex/'
const out='art-runs/yard-only-skating/style/draft-codex/r3/'
const deps='yard/packages/client/node_modules/'
const allowed=[root,deps+'three/',...['league-gothic','courier-prime','source-serif-4'].map(f=>deps+'@fontsource/'+f+'/')]
const {shots}=JSON.parse(await readFile(process.argv[2]??root+'shots.json','utf8'))
// Only a synthetic origin for relative imports. No port or network requests.
const origin=new URL('http://' + 'lane' + '.local/')
if(shots.length)await withBrowser('Only Skating · Bell Brass',async cover=>{
 const browser=await chromium.launch({channel:'chromium',args:SOFTWARE,env:{...process.env,...cover}})
 try{
  for(const s of shots){
   if(!resolve(s.out).startsWith(resolve(out)+'/')||!s.out.endsWith('.png'))throw Error(s.out)
   const page=await browser.newPage({viewport:{width:s.width,height:s.height},deviceScaleFactor:1})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   await page.route('**/*',async route=>{
    const url=new URL(route.request().url())
    const file=decodeURIComponent(url.pathname.slice(1))
    if(url.origin!==origin.origin||!allowed.some(p=>resolve(file).startsWith(resolve(p)+'/'))){
     errors.push('Blocked '+file)
     return route.abort()
    }
    await route.fulfill({path:resolve(file)})
   })
   await page.goto(new URL(s.page+'?'+s.query,origin).href)
   await page.waitForFunction(()=>window.__ready===true,null,{timeout:s.timeoutMs??90000})
   if(errors.length)throw Error(errors.join('\n'))
   await mkdir(dirname(s.out),{recursive:true})
   await page.screenshot({path:s.out,omitBackground:s.transparent})
   await page.close()
   console.log(s.out)
  }
 }finally{await browser.close()}
})
