// mass.js: the dark mass of act 3: a ball three spaces wide that stands on the board and pulls. Nearly as black as space, with one cold sickle where the sun meets it: it is seen by what it hides.
import * as T from 'three'
import { SUN } from './hulls.js'
import { INK, vec } from './palette.js'

let ball = null
const stuff = () => new T.ShaderMaterial({ toneMapped: false, uniforms: { uSun: SUN }, vertexShader: 'varying vec3 vN, vP; void main(){ vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
  fragmentShader: `varying vec3 vN, vP; uniform vec3 uSun; void main(){ vec3 N = normalize(vN), E = normalize(cameraPosition - vP); float l = dot(N, normalize(uSun)), e = dot(N, E);
    vec3 c = l > 0.80 ? ${vec(INK.herSide)} : l > 0.52 ? ${vec(INK.dusk)} : ${vec(INK.herDark)}; if (e < 0.30) c = l > -0.05 ? ${vec(INK.ice)} : ${vec(INK.dusk)}; gl_FragColor = vec4(c, 1.0); }` })
/** at: [x, z] of its middle, or null for none; size: how long a space is */
export function stand(space, at, size) {
  if (!at) { if (ball) ball.visible = false; return }
  if (!ball) { ball = new T.Mesh(new T.SphereGeometry(1, 48, 32), stuff()); ball.name = 'mass' } if (ball.parent !== space.scene) space.scene.add(ball)
  ball.visible = true; ball.scale.setScalar(size * 1.42); ball.position.set(at[0], 0, at[1])
}
