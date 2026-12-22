import { readdirSync, readFileSync, statSync } from "fs"; import { brotliCompressSync, gzipSync, constants as c } from "zlib";
let a=0,b=0,g=0,t=Date.now(); for (const f of readdirSync("assets")) if (/\.(js|css|svg|json)$/.test(f)) { const x=readFileSync("assets/"+f); a+=x.length; b+=brotliCompressSync(x,{params:{[c.BROTLI_PARAM_QUALITY]:11,[c.BROTLI_PARAM_SIZE_HINT]:x.length}}).length; g+=gzipSync(x).length }
console.log({raw:a,gzip:g,br:b,s:(Date.now()-t)/1000})
