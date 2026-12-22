const root = new URL('.', import.meta.url).pathname
const shell = new URL('../../../../packages/shell/', import.meta.url).pathname
const { build } = await import(shell + 'node_modules/vite/dist/node/index.js')
const result = await build({ configFile:false, logLevel:'error', root, resolve:{alias:{three:shell+'node_modules/three/build/three.module.js'}}, build:{write:false,lib:{entry:root+'main-src.js',formats:['iife'],name:'broadside'},minify:true} })
const output = Array.isArray(result) ? result[0].output[0].code : result.output[0].code
console.log(output.length, output.indexOf('<script'), output.indexOf('<!doctype'), output.slice(output.indexOf('<script')-100, output.indexOf('<script')+100))
console.log('return script', output.indexOf('return <script'), output.slice(output.indexOf('return <script')-80, output.indexOf('return <script')+100))
