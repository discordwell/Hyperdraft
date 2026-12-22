// around.js: where she lies: over a ring of ice seventeen hundred metres down. Bands of it and of its haze, and no stones, for a stone beside her says how small she is. It is dim, nothing in it comes back
// as a pattern, and whatever is painted on the cells is read first. Her shadow is drawn from her outline, so it is soft and the small ships have none.
import * as T from 'three'
import { U, HEAD, OUT } from './skin.js'
export const ICE = -85
export function ice() {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U,
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `${HEAD} uniform sampler2D uTrack; varying vec3 vW;
    /** how far outside the outline of her foot a place is, in units, she lying along x at the middle */
    float hull(vec2 p){ p.y = abs(p.y); float d = p.y - 71.0; if(p.x > 65.0) d = (pow(pow(p.y/71.0, 2.3) + pow((p.x - 65.0)/107.5, 2.3), 1.0/2.3) - 1.0)*71.0; return max(d, -172.0 - p.x + 8.0*pow(p.y/71.0, 3.0)); }
    float seg(vec2 p, vec2 a, vec2 b){ vec2 q = p - a, d = b - a; return length(q - d*clamp(dot(q, d)/dot(d, d), 0.0, 1.0)); }
    float lane(float r, float w){ float i = floor(r/w), f = fract(r/w); return mix(fract(sin(i*12.9 + w)*437.5), fract(sin((i + 1.0)*12.9 + w)*437.5), smoothstep(1.0 - 5.0/w, 1.0, f)) - 0.5; }
    void main(){ vec2 p = vW.xz; vec4 w1 = texture2D(uNoise, p*0.00085 + 0.13); vec2 o = p - vec2(900.0, 4200.0); float r = length(o) + (w1.r - 0.5)*26.0, t = atan(o.x, -o.y);
      float s1 = texture2D(uNoise, vec2(t*0.9, r*0.0060)).r, s2 = texture2D(uNoise, vec2(t*2.3 + 0.3, r*0.027)).g, s3 = texture2D(uNoise, vec2(t*5.0 + 0.7, r*0.110)).b;
      float thick = clamp(0.52 + 0.17*sin(r*0.0105 + 0.9) + 0.12*sin(r*0.0270 + 2.0) + 0.05*sin(r*0.0790) + (s1 - 0.5)*0.34 + (s2 - 0.5)*0.20 + (s3 - 0.5)*0.10 + lane(r, 71.0)*0.26 + lane(r + 9.0, 23.0)*0.16, 0.0, 1.0); vec4 tr = texture2D(uTrack, p/uTrackS + 0.5); thick = thick*(1.0 - 0.85*tr.r);
      // her shadow, swept from her foot to her deck, and that of the bridge
      vec2 away = -normalize(uSun.xz), q = p - uHer.xy; mat2 M = mat2(uHer.z, -uHer.w, uHer.w, uHer.z); vec2 e = M*q, w = M*away; float d = 1e3; if(dot(e, e) < 250000.0) for(int i = 0; i < 12; i++) d = min(d, hull(e - w*(100.0 + 8.2*float(i)))); d = min(d, seg(e, vec2(-45.0, 1.5) + w*180.0, vec2(-45.0, 1.5) + w*318.0) - 11.0); float sh = smoothstep(-9.0, 12.0, d);
      vec3 deep = vec3(0.0085, 0.0085, 0.027), lit = mix(vec3(0.034, 0.036, 0.080), vec3(0.074, 0.056, 0.088), smoothstep(0.55, 1.0, thick)); vec3 col = mix(deep, lit, smoothstep(0.0, 1.0, thick))*(0.17 + 0.83*sh); col += vec3(0.007, 0.011, 0.024)*smoothstep(0.35, 0.8, w1.g)*(0.3 + 0.7*sh); col += (0.35 + 0.65*thick)*vec3(0.11, 0.13, 0.18)*flashes(vW, vec3(0.0, 1.0, 0.0))*1.6 + tr.g*vec3(0.10, 0.12, 0.17)*(0.35 + 0.65*sh);
      col += (hh(gl_FragCoord.xy) - 0.5)*0.0035; gl_FragColor = vec4(max(col, 0.0), 1.0); ${OUT} }` })
  const o = new T.Mesh(new T.PlaneGeometry(7000, 7000).rotateX(-Math.PI / 2), m); o.frustumCulled = false; o.renderOrder = -20; return o
}
