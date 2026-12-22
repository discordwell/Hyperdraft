// node press.mjs <folder> ...   Writes each script, style sheet and other text in a built folder once more beside itself, pressed
// with brotli at its hardest (index-abc.js -> index-abc.js.br). The server sends that copy to a browser that takes it
// (src/server/cache_headers.py): smaller than anything pressed while somebody waits.
import { readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { brotliCompress, constants } from 'node:zlib'

const press = promisify(brotliCompress), SMALL = 1024
for (const folder of process.argv.slice(2)) {
  const names = (await readdir(folder, { recursive: true })).filter((name) => /\.(js|css|svg|json|wasm)$/.test(name))
  const sizes = await Promise.all(names.map(async (name) => {
    const file = join(folder, name), text = await readFile(file)
    if (text.length < SMALL) {
      await rm(`${file}.br`, { force: true }) // of a longer file that stood here before
      return [0, 0]
    }
    const pressed = await press(text, { params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_SIZE_HINT]: text.length } })
    await writeFile(`${file}.br`, pressed)
    return [text.length, pressed.length]
  }))
  const [before, after] = [0, 1].map((i) => Math.round(sizes.reduce((sum, size) => sum + size[i], 0) / 1000))
  console.log(`${folder}: ${before} kB pressed to ${after} kB`)
}
