import { readFileSync, writeFileSync } from 'node:fs'
const three = readFileSync(new URL('../../../../packages/shell/node_modules/three/build/three.module.js', import.meta.url), 'utf8')
const ships = readFileSync('ships.js', 'utf8')
const road = readFileSync('road.js', 'utf8')
const effects = readFileSync('effects.js', 'utf8')
const main = readFileSync('main-src.js', 'utf8')
const b64 = s => Buffer.from(s).toString('base64')
let html = readFileSync('index.html', 'utf8')
const script = [
  '<script>',
  'const __modules = {',
  `three: '${b64(three)}',`,
  `ships: '${b64(ships)}',`,
  `road: '${b64(road)}',`,
  `effects: '${b64(effects)}',`,
  `main: '${b64(main)}'`,
  '};',
  "const __decode = (b64) => { const raw = atob(b64), bytes = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i); return new TextDecoder().decode(bytes); };",
  "const __url = (source) => URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));",
  "const __three = __url(__decode(__modules.three));",
  "const __ships = __url(__decode(__modules.ships).replaceAll(\"from 'three'\", \"from '\" + __three + \"'\"));",
  "const __road = __url(__decode(__modules.road).replaceAll(\"from 'three'\", \"from '\" + __three + \"'\"));",
  "const __effects = __url(__decode(__modules.effects).replaceAll(\"from 'three'\", \"from '\" + __three + \"'\"));",
  "const __main = __decode(__modules.main).replaceAll(\"from 'three'\", \"from '\" + __three + \"'\").replaceAll(\"from './ships.js'\", \"from '\" + __ships + \"'\").replaceAll(\"from './road.js'\", \"from '\" + __road + \"'\").replaceAll(\"from './effects.js'\", \"from '\" + __effects + \"'\");",
  'import(__url(__main));',
  '</script>'
].join('\n')
html = html.replace('<script type="module" src="./main-src.js"></script>', script)
writeFileSync('index.html', html)
