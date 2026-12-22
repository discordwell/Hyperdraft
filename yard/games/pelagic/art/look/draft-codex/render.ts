// Run with node from yard/. No server, disk bundle, or external assets.
import {tmpdir} from "node:os"
import { createRequire } from "node:module"
import { mkdirSync, writeFileSync } from "node:fs"
import { resolve, dirname, relative } from "node:path"
import type { chromium as engine } from "@playwright/test"
import { withBrowser } from "../../../../../packages/lock/src/browsers.ts"
import { LAUNCH } from "../../../../../packages/shell/gfx/browser.ts"
import { SOFTWARE } from "../../../../../loops/picture-diff.ts"
import { SIZE_GRID } from "../../../../../harness/targets.ts"
import { ids,poses,whalePoses } from "./names.ts"
import type { Job } from "./paint.ts"

const here=import.meta.dirname, shell=resolve("packages/shell")
const require=createRequire(resolve(shell,"package.json"))
const {chromium}=require("@playwright/test") as {chromium:typeof engine}
const {build}=await import(require.resolve("vite")) as typeof import("vite")
const compiled=await build({root:shell,define:{"process.env.NODE_ENV":JSON.stringify("production")},configFile:false,logLevel:"error",publicDir:false,
  resolve:{dedupe:["three"]},build:{write:false,target:"es2023",minify:false,
  lib:{entry:resolve(here,"paint.ts"),name:"Pelagic",formats:["iife"]}}})
const result=Array.isArray(compiled)?compiled[0]:compiled
if(!result||!("output" in result))throw Error("No browser script")
const script=result.output.find(x=>x.type==="chunk")!.code
const root=resolve(".."),out=resolve(root,"art-runs/yard-pelagic/style/draft-codex")
const jobs:Job[]=[]
for(const id of ids)for(const pose of id==='whale'?whalePoses:poses)jobs.push({file:"char."+id+"."+pose,w:780,h:574,id,pose})
for(const id of ["whisk","agnes","isopod","bosun","maren"] as const)jobs.push({file:"card."+id,w:640,h:480,id})
jobs.push({file:"relic.bottle",w:480,h:480})
for(const name of ["blue","sparks","bottom"])jobs.push({file:"bg.act."+name,w:1600,h:900})
for(const name of ["shelf","lights"])jobs.push({file:"scenes/"+name,w:1600,h:900})
for(const [w,h] of [SIZE_GRID[0],SIZE_GRID.at(-1)!])for(const name of ["blue","sparks","bottom","run","home"]){
  const base=name+"-"+w+"x"+h
  for(const folder of ["screens/","screens/masks/"])jobs.push({file:folder+base,w,h})
}
const filter=new RegExp(process.argv[2]??".")
await withBrowser("Pelagic nacre",async ()=>{
  // Shorten the path to the temp directory for Chromium’s Unix socket.
  const temp=tmpdir()
  process.chdir(temp)
  const env={...process.env,XDG_CONFIG_HOME:temp,XDG_CACHE_HOME:temp,TMPDIR:process.platform==="linux"?"/proc/"+process.pid+"/cwd":temp}
  const browser=await chromium.launch({...LAUNCH,headless:true,args:SOFTWARE,env})
  try{
    const page=await browser.newPage()
    page.on("console",msg=>{if(msg.type()==="error")console.error(msg.text())})
    page.on("pageerror",err=>console.error(err))
    await page.addScriptTag({content:script})
    const start=performance.now()
    for(const job of jobs.filter(j=>filter.test(j.file))){
      const t=performance.now()
      const data=await page.evaluate((j:Job)=>Pelagic.picture(j),job)
      const path=resolve(out,job.file+".png")
      mkdirSync(dirname(path),{recursive:true})
      writeFileSync(path,Buffer.from(data.split(",")[1]!,"base64"))
      const ms=Math.round(performance.now()-t)
      writeFileSync(path.replace(/\.png$/,".json"),JSON.stringify({...job,file:relative(root,path),ms},null,2)+"\n")
      console.log(job.file,ms)
    }
    console.log("render milliseconds",Math.round(performance.now()-start))
    if(!process.argv[2]||filter.test("bench")){
      for(const size of [SIZE_GRID[0],SIZE_GRID.at(-1)!])
        console.log("fight",await page.evaluate(([w,h])=>Pelagic.benchmark(w,h),size))
    }
  }finally{await browser.close()}
})
