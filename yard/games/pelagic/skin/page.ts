import { depthOf } from './theatre.ts'
import { benchmark } from './benchmark.ts'
import * as T from 'three'
import { SIZE_GRID } from '../../../harness/targets.ts'
import type { Act } from './palette.ts'
import { makePlace, plateKind, snowfall, type Place } from './places.ts'
import { animals, foes, place, type Animal } from './figures.ts'
import type { Pose, Rig } from './poses.ts'
import { picture, relic, subjects, type Subject, type Art } from './pictures.ts'
import { canvas, type Pen } from './paint.ts'
import { svg, sheet, keepsakes } from './ui.ts'
import { design, fight, gang, home, scenery, type Frame } from './screens.ts'
import { drawTableau, tableaux } from './tableaux.ts'
import { runPage } from './runpage.ts'

export type Job = {
  name: string, width: number, height: number, transparent?: boolean, mask?: boolean, frameTime?: boolean
}
const screens = [
  'fight-blue', 'fight-sparks', 'fight-bottom', 'boss-broadbill', 'boss-glim', 'boss-carmine',
  'run', 'gang', 'home'
]
function jobs() {
  const jobs: Job[] = []
  for (const id of animals) {
    for (const pose of ['idle', 'attack', 'hit', ...(foes.includes(id) ? ['leave'] : [])]) {
      jobs.push({ name: 'char.' + id + '.' + pose, width: 1024, height: 1024, transparent: true })
    }
  }
  jobs.push({ name: 'person.hollis', width: 1024, height: 1024, transparent: true })
  for (const id of subjects) jobs.push({ name: 'card.' + id, width: 800, height: 600 })
  for (const id of keepsakes.slice(0, 2)) jobs.push({ name: 'relic.' + id, width: 512, height: 512, transparent: true })
  for (const key of ['blue.ledge', 'sparks.canyon', 'bottom.plain', 'bottom.ribs']) jobs.push({ name: 'bg.' + key, width: 1920, height: 1080 })
  jobs.push({ name: 'panel.parts', width: 1440, height: 900 })
  for (const [width, height] of [SIZE_GRID[0], SIZE_GRID.at(-1)!]) {
    const size = '-' + width + 'x' + height
    for (const { key } of tableaux) jobs.push({ name: 'scenes/' + key + size, width, height })
    for (const id of screens) {
      const combat = id.startsWith('fight') || id.startsWith('boss')
      jobs.push({ name: 'screens/' + id + size, width, height, mask: true, ...(combat ? { frameTime: true } : {}) })
    }
  }
  return jobs
}

function release(scene: T.Scene) {
  scene.traverse(node => {
    if (node instanceof T.Mesh || node instanceof T.Points) {
      node.geometry.dispose()
      if (node.material instanceof T.MeshBasicMaterial) node.material.map?.dispose()
      node.material.dispose()
    }
  })
}
function camera(w: number, h: number) {
  const cam = new T.OrthographicCamera(0, w, 0, -h, .1, 10000)
  cam.position.z = 4000
  return cam
}
function binary(c: CanvasRenderingContext2D) {
  const { width, height } = c.canvas
  const buffer = c.getImageData(0, 0, width, height)
  for (let i = 0; i < buffer.data.length; i += 4) {
    const col = buffer.data[i + 3]! >= 128 ? 255 : 0
    buffer.data[i] = col; buffer.data[i + 1] = col; buffer.data[i + 2] = col; buffer.data[i + 3] = 255
  }
  c.putImageData(buffer, 0, 0)
}

function overlay(w: number, h: number, art: string) {
  document.body.insertAdjacentHTML('beforeend', svg(w, h, art))
}

function images(gl: T.WebGLRenderer): Art {
  const windows = new Map<Subject, string>()
  return id => {
    const cached = windows.get(id)
    if (cached) return cached
    const scene = picture(id)
    const size = gl.getSize(new T.Vector2())
    gl.setSize(800, 600)
    gl.render(scene, camera(800, 600))
    const url = gl.domElement.toDataURL()
    gl.setSize(size.x, size.y)
    windows.set(id, url)
    release(scene)
    return url
  }
}

// Only the part of the stage the actors can reach needs refreshing.
function strip(gl: T.WebGLRenderer, cam: T.OrthographicCamera, f: Frame) {
  const top = .083
  const x = Math.floor(f.left * f.scale), y = Math.floor((f.top + top * f.h) * f.scale)
  const w = Math.ceil(f.w * f.scale), h = Math.ceil((.64 - top) * f.h * f.scale)
  cam.setViewOffset(innerWidth, innerHeight, x, y, w, h)
  gl.setSize(w, h)
  gl.domElement.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px`
  return { x, y }
}

function paintPlace(gl: T.WebGLRenderer, cam: T.OrthographicCamera, back: Pen, act: Act, mode: Place) {
  const bg = new T.Scene()
  scenery(bg, act, mode, cam.right, -cam.bottom)
  gl.render(bg, cam)
  back.drawImage(gl.domElement, 0, 0)
  release(bg)
}

function compose(gl: T.WebGLRenderer, scene: T.Scene, name: string, mask: boolean, art: Art) {
  const f = design(innerWidth, innerHeight)
  const w = innerWidth / f.scale, h = innerHeight / f.scale
  const cam = camera(w, h), back = canvas(innerWidth, innerHeight)
  const key = name.replace(/-\d+x\d+$/, '').split('/')[1]
  const story = tableaux.find(t => t.key === key)
  const act = story?.place ?? depthOf(name)
  const mode: Place = story?.ground ?? (key === 'home' || key === 'run' ? key :
    key?.startsWith('boss') ? 'boss' : 'fight')
  if (!mask) {
    paintPlace(gl, cam, back, act, mode)
    back.scale(f.scale, f.scale)
  }
  let hud: string, rigs: Rig[] = []
  const combat = key?.startsWith('fight') || key?.startsWith('boss')
  if (story) hud = drawTableau(story, scene, back, f)
  else if (combat) ({ hud, rigs } = fight(scene, back, f, act, mode === 'boss', mask, art))
  else if (key === 'run') hud = runPage(scene, back, f, mask)
  else if (key === 'gang') hud = gang(scene, back, f, mask, art)
  else hud = home(scene, back, mask, f)
  const { x, y } = combat ? strip(gl, cam, f) : { x: 0, y: 0 }
  document.body.append(back.canvas)
  if (mask) {
    gl.render(scene, cam)
    back.drawImage(gl.domElement, x, y)
    binary(back)
    return undefined
  }
  const drift = act === 'bottom' ? snowfall(scene, w, h) : undefined
  document.body.append(gl.domElement)
  gl.render(scene, cam)
  overlay(w, h, hud)
  return (time: number) => {
    drift?.(time)
    rigs.forEach(({ pose }, i) => pose('idle', time * (1 + i * .074)))
    gl.render(scene, cam)
  }
}

function portrait(id: Animal, pose: Pose = 'idle') {
  const depth = ['glim', 'gulper', 'agnes'].includes(id) ? 'sparks' :
    ['isopod', 'hairy_crab', 'carmine'].includes(id) ? 'bottom' : 'blue'
  const scene = new T.Scene()
  place(scene, depth, {
    id, x: innerWidth / 2, y: innerHeight / 2, width: innerWidth * .89, height: innerHeight * .89, pose
  }, true)
  return scene
}

async function painted() {
  await Promise.all(Array.from(document.querySelectorAll('image'), el => {
    const img = new Image()
    img.src = el.href.baseVal
    return img.decode()
  }))
  await document.fonts.ready
  await new Promise<void>(done => requestAnimationFrame(() => requestAnimationFrame(() => done())))
}

function install() {
  const gl = new T.WebGLRenderer({ alpha: true, preserveDrawingBuffer: true, antialias: true })
  const art = images(gl)
  let scene: T.Scene | undefined
  let animate: ((t: number) => void) | undefined
  let active = ''
  async function draw(name: string, mask = false) {
    if (scene) release(scene)
    scene = undefined
    animate = undefined
    active = mask ? '' : name
    const doc = document.body
    doc.style.cssText = 'margin:0;overflow:hidden;background:transparent;'
    doc.replaceChildren()
    const [kind, id, pose] = name.split('.')
    if (kind === 'card') {
      const card = new Image()
      card.src = art(id as Subject)
      await card.decode()
      doc.append(card)
    } else if (kind === 'panel') overlay(1440, 900, sheet(art))
    else {
      gl.setSize(innerWidth, innerHeight)
      gl.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'
      if (name.includes('/')) {
        scene = new T.Scene()
        animate = compose(gl, scene, name, mask, art)
      } else {
        if (kind === 'bg') scene = makePlace(id as Act, plateKind(name), innerWidth, innerHeight)
        else if (kind === 'relic') scene = relic(id as 'bottle' | 'shell')
        else scene = portrait(id as Animal, pose as Pose)
        doc.append(gl.domElement)
        gl.render(scene, camera(innerWidth, innerHeight))
      }
    }
    await painted()
  }

  async function frameTime(name: string, frames: number) {
    if (active !== name || !animate) await draw(name)
    if (!animate || frames < 1) throw Error('A fight and a positive frame count are required')
    const context = gl.getContext(), pixel = new Uint8Array(4)
    const finish = () => context.readPixels(0, 0, 1, 1, context.RGBA, context.UNSIGNED_BYTE, pixel)
    animate(0); finish()
    const start = performance.now()
    for (let i = 1; i <= frames; i++) { animate(i / 60); finish() }
    const ms = (performance.now() - start) / frames
    animate(0)
    return ms
  }
  return { benchmark, list: jobs, draw, mask: (name: string) => draw(name, true), frameTime }
}
declare global { interface Window { __look: ReturnType<typeof install> } }
window.__look = install()
