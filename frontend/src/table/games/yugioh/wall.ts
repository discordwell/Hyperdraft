/** The door's painting: whoever leads the chosen deck, as large as the window, painted on the wall over the canal. Nothing lies over it: the painting
 *  itself breathes, what is bright in it nearer than what is dark, and the light off the water goes over it. Drawn at most thirty times a second,
 *  never while the page is hidden, and once only where nothing is to move. */
import { still } from '../../kit/motion';

const VERTEX = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}';

const WALL = `#version 300 es
precision highp float;out vec4 o;
uniform sampler2D A,B;uniform vec2 Z;uniform vec3 L;uniform float t,m,P,F;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float rough(vec2 p){return noise(p)*.5+noise(p*2.1+7.)*.27+noise(p*4.3+3.)*.15+noise(p*9.1)*.08;}
// The light that a moving water throws on a wall.
float water(vec2 p){vec2 q=mod(p*6.2832,6.2832)-250.,i=q;float c=1.;for(int n=0;n<4;n++){float s=t*.32*(1.-3.5/float(n+1));i=q+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x));c+=1./length(q/vec2(sin(i.x+s)/.005,cos(i.y+s)/.005));}c=1.17-pow(c/4.,1.4);return pow(abs(c),8.);}
vec3 paint(sampler2D S,vec2 q){
 float near=dot(textureLod(S,q,4.5).rgb,vec3(.34));                       // what is bright stands out of the wall
 vec2 w=vec2(sin(q.y*5.+t*.55)+.6*sin(q.y*11.-t*.4),cos(q.x*4.+t*.45))*.0022;
 q+=w+(near-.4)*vec2(sin(t*.38),.6*cos(t*.31))*.016;
 return texture(S,q).rgb;}
void main(){
 vec2 u=vec2(gl_FragCoord.x,Z.y-gl_FragCoord.y)/Z,p=u*vec2(Z.x/Z.y,1.);   // from its upper left corner
 float k=max(1.,Z.x/Z.y);vec2 q=(u-vec2(.5,F))*vec2(Z.x/Z.y,1.)/k+vec2(.5,F);
 float g=rough(p*3.4+11.),fine=rough(p*21.);
 float turn=smoothstep(0.,1.,m),edge=(g*.8+.2*fine)-1.06+turn*1.24;              // the new one comes through the old where the plaster is thin
 float now=smoothstep(-.012,.012,edge),lit=(1.-smoothstep(0.,.075,abs(edge)))*step(.001,m)*step(m,.999);
 vec2 far=(q-.5)*(1.+.09*(1.-turn)*(1.-turn))+.5;
 vec3 c=mix(paint(B,q),paint(A,far),now);
 // Where the paint ends: worn away at the rim, flake by flake, and in a few places inside.
 float rim=P>.5?min(min(u.x,1.-u.x)*2.6,(1.-u.y)*1.7):min(min(u.x*1.9,(1.-u.x)*5.+.25),min(u.y,1.-u.y)*4.+.28);
 float lies=rim*1.5-g*.95+.1,flake=smoothstep(0.,.03,lies)*smoothstep(.0,.05,.775-g*.72-fine*.3+rim*.12),thin=smoothstep(0.,.42,lies);
 float hi=smoothstep(0.,.03,lies)-smoothstep(.03,.075,lies);
 c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.06);
 c*=.84+.3*fine;c*=mix(vec3(.95,.9,.86),vec3(1),thin);                              // on plaster
 c+=hi*.16*vec3(1.,.93,.8);
 float w=water(p*.62+vec2(0.,t*.006)),up=.35+.65*u.y;
 c+=(c*.9+.06)*w*up*mix(vec3(.75,.92,1.),L,.45)*.75;
 c*=1.+.05*sin(t*.7);
 c+=lit*L*1.3;
 float al=flake*mix(.9,1.,thin);
 o=vec4(clamp(c,0.,1.)*al,al);}`;

export interface Wall { show: (picture: TexImageSource, colour: string) => void; size: (w: number, h: number, phone: boolean) => void; end: () => void }

const TURNS = 900, FRAME = 1000 / 30, LATE = 60, SLOW = 24;
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];

/** Null where the browser has no such drawing: the painting then stands there as a picture. */
export function paintWall(canvas: HTMLCanvasElement): Wall | null {
  const g = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' });
  const own = g?.createProgram();
  if (!g || !own) return null;
  for (const [kind, src] of [[g.VERTEX_SHADER, VERTEX], [g.FRAGMENT_SHADER, WALL]] as const) {
    const s = g.createShader(kind)!;
    g.shaderSource(s, src);
    g.compileShader(s);
    g.attachShader(own, s);
  }
  g.linkProgram(own);
  if (!g.getProgramParameter(own, g.LINK_STATUS)) return null;
  g.useProgram(own);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const a = g.getAttribLocation(own, 'a'), at = (name: string) => g.getUniformLocation(own, name);
  g.enableVertexAttribArray(a);
  g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  const [Z, L, t, m, P, F] = ['Z', 'L', 't', 'm', 'P', 'F'].map(at), blank = () => {
    const made = g.createTexture();
    g.bindTexture(g.TEXTURE_2D, made);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([28, 33, 64, 255]));
    return made;
  };
  let [now, was] = [blank(), blank()], began = false, phone = false, turned = 0, next = 0, slow = 0, drawn = 0, ended = false;
  g.uniform1i(at('A'), 0);
  g.uniform1i(at('B'), 1);
  const calm = still(), first = performance.now();
  const draw = (time: number) => {
    g.viewport(0, 0, canvas.width, canvas.height);
    g.uniform2f(Z, canvas.width, canvas.height);
    g.uniform1f(t, calm ? 4 : (time - first) / 1000 + 4);
    g.uniform1f(m, turned ? Math.min(1, Math.max(0, (time - turned) / TURNS)) : 1);
    g.uniform1f(P, phone ? 1 : 0);
    g.uniform1f(F, phone ? 0.2 : 0.42);
    for (const [unit, of] of [now, was].entries()) {
      g.activeTexture(g.TEXTURE0 + unit);
      g.bindTexture(g.TEXTURE_2D, of);
    }
    g.drawArrays(g.TRIANGLES, 0, 3);
  };
  const go = (time: number) => {
    next = 0;
    if (ended || document.hidden) return;
    if (time - drawn >= FRAME - 4) {
      const late = drawn ? time - drawn : 0;
      drawn = time;
      draw(time);
      slow = late > LATE ? slow + 1 : Math.max(0, slow - 1);
    }
    if (!calm && slow < SLOW) return void (next = requestAnimationFrame(go));
    turned = 0; // a machine that cannot keep up has the painting, and it stands still
    draw(time);
  };
  const wake = () => {
    drawn = 0;
    if (!next && !ended && !document.hidden && began) next = requestAnimationFrame(go);
  };
  document.addEventListener('visibilitychange', wake);
  return {
    show(picture, colour) {
      [now, was] = [was, now];
      g.activeTexture(g.TEXTURE0);
      g.bindTexture(g.TEXTURE_2D, now);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, picture);
      g.generateMipmap(g.TEXTURE_2D);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      g.uniform3f(L, ...rgb(colour));
      turned = calm ? 0 : performance.now();
      slow = 0;
      began = true;
      wake();
    },
    size(w, h, small) {
      phone = small;
      if (canvas.width === w && canvas.height === h) return;
      Object.assign(canvas, { width: w, height: h });
      if (began && !next && !document.hidden) draw(performance.now());
    },
    end() {
      ended = true;
      cancelAnimationFrame(next);
      document.removeEventListener('visibilitychange', wake);
    },
  };
}
