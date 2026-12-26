// The two programs' text of a painting's life (life.ts), one of each for every kind of part. Within its area a part puts
// what it shows in the place of the painting, whole, and at that area's edge what it shows is the painting: so nothing is
// ever seen twice, and there is no edge to see.

export const KINDS = ["sway", "bendCut", "moveCut", "patch", "lick", "run", "wheel", "light", "spark"] as const;
export type Drawn = (typeof KINDS)[number];

/** How many places of a spine the program is told. */
export const SPINE = 64;

export const PLACED = `#version 300 es
in vec2 a_at;
in vec2 a_st;
out highp vec2 v_at;
out highp vec2 v_st;
void main() {
  v_at = a_at;
  v_st = a_st;
  gl_Position = vec4(a_at.x / 836.0 - 1.0, 1.0 - a_at.y / 470.5, 0.0, 1.0);
}`;

export const SHOWN = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D u_paint;
uniform sampler2D u_area;
uniform int u_kind;
uniform vec4 u_box;
uniform vec4 u_a;
uniform vec4 u_b;
uniform vec4 u_c;
uniform vec3 u_ink;
uniform vec2 u_lod;
uniform vec4 u_spine[${SPINE}];
in vec2 v_at;
in vec2 v_st;
out vec4 o;

const float TURN = 6.2831853;
vec3 paint(vec2 p) { return textureLod(u_paint, p / vec2(1672.0, 941.0), u_lod.x).rgb; }
vec3 paintAt(vec2 p, float larger) { return textureLod(u_paint, p / vec2(1672.0, 941.0), max(0.0, u_lod.x + larger)).rgb; }
vec3 around(vec2 p) { return textureLod(u_paint, p / vec2(1672.0, 941.0), u_lod.y).rgb; }
float area(vec2 p) { return texture(u_area, (p - u_box.xy) / u_box.zw).r; }

float hashed(ivec2 p) {
  uint n = uint(p.x) * 1597334677u ^ uint(p.y) * 3812015801u;
  n = (n ^ (n >> 15)) * 2654435769u;
  return float((n ^ (n >> 16)) & 65535u) / 65535.0;
}
float rough(vec2 p) {
  ivec2 i = ivec2(floor(p));
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hashed(i), hashed(i + ivec2(1, 0)), f.x), mix(hashed(i + ivec2(0, 1)), hashed(i + ivec2(1, 1)), f.x), f.y);
}

// a: the root, and the way to the tip over its length squared; b: how far the tip is, how far round its beat, its lag.
vec2 bent(vec2 p) {
  float out_ = clamp(dot(p - u_a.xy, u_a.zw), 0.0, 1.25);
  return u_b.xy * out_ * sqrt(out_) * sin(TURN * (u_b.z - u_b.w * out_));
}

vec4 along(float s) {
  float k = clamp(s / u_a.x, 0.0, 1.0) * ${SPINE - 1}.0;
  int i = int(min(k, ${SPINE - 2}.0));
  return mix(u_spine[i], u_spine[i + 1], k - float(i));
}
vec3 behind(vec2 p) { return texture(u_area, (p - u_box.xy) / u_box.zw).rgb; }
// What was at one place of the way, as large as it is at another.
vec3 carried(float s, float n, vec2 roll, float half_) {
  vec4 m = along(s + roll.x);
  vec2 p = m.xy + (n + roll.y) * m.zw;
  vec3 c = paintAt(p, log2(length(m.zw) / half_));
  if (u_b.w == 0.0) return c;
  vec4 there = texture(u_area, (p - u_box.xy) / u_box.zw);
  vec3 here = behind(v_at);
  float off = distance(c, there.rgb);
  // Only smoke is carried: not the sky beside it, nor what else stands outside of its area there. What the painting's upper edge cuts off runs out there.
  float smoke = smoothstep(0.6, 1.0, there.a) * smoothstep(0.02, 0.09, off) * smoothstep(-20.0, 4.0, p.y);
  // It takes on the light of the sky it comes to.
  c += u_b.w * (here - there.rgb) * (1.0 - 0.4 * smoothstep(0.08, 0.4, off));
  // Behind it is the painting's own sky, or, where the painting has smoke, the sky behind that.
  vec3 own = paint(v_at);
  return mix(mix(own, here, smoothstep(0.03, 0.09, max(distance(own, here), distance(paintAt(v_at, 3.0), here)))), c, smoke);
}
// Where on the way something is that has gone "far" since the "lap"th time that the clean stretch began. Of smoke that came
// later every other lap has it the other way round, and drawn out from a little within it: its ends do not mirror its neighbours'.
float placed(float lap, float far) {
  bool turned = u_b.y > 0.0 && lap < 0.0 && mod(lap, 2.0) > 0.5;
  return u_a.z + (turned ? 0.96 * u_a.w - 0.85 * far : far);
}

void main() {
  if (u_kind == 0) {
    float in_ = area(v_at);
    o = vec4(paint(v_at - bent(v_at) * in_), 1.0) * smoothstep(0.0, 0.08, in_);
  } else if (u_kind == 1) {
    vec2 q = v_at - bent(v_at);
    o = vec4(paint(q), 1.0) * area(q);
  } else if (u_kind == 2) {
    // a: its pivot, and how far it is carried; b: the turn.
    vec2 d = v_at - u_a.xy - u_a.zw;
    vec2 q = u_a.xy + vec2(u_b.x * d.x + u_b.y * d.y, u_b.x * d.y - u_b.y * d.x);
    o = vec4(paint(q), 1.0) * area(q);
  } else if (u_kind == 3) {
    // a: how far beside; whether it is only what is round it. The area's own colours are what is to be added, or that.
    vec4 heals = texture(u_area, (v_at - u_box.xy) / u_box.zw);
    o = vec4(u_a.z > 0.5 ? heals.rgb : clamp(paint(v_at + u_a.xy) + heals.rgb * 2.0 - 1.0, 0.0, 1.0), 1.0) * heals.a;
    // b: the way out from where the thing hangs: it is not seen to leave its place there.
    if (u_a.w > 0.5) o *= smoothstep(0.08, 0.2, dot(v_at - u_b.xy, u_b.zw));
  } else if (u_kind == 4) {
    // a: how far, how large, how high it has climbed.
    float in_ = area(v_at);
    vec2 p = v_at / u_a.y + vec2(0.0, u_a.z / u_a.y);
    vec2 d = vec2(rough(p) + 0.5 * rough(p * 2.1 + 7.0), rough(p + 31.0) + 0.5 * rough(p * 2.1 + 19.0)) - 0.75;
    o = vec4(paint(v_at - d * vec2(1.0, 1.5) * u_a.x * in_), 1.0) * smoothstep(0.0, 0.08, in_);
  } else if (u_kind == 5) {
    // a: the spine's length in half widths, how far all has gone, where the clean stretch begins, how long it is;
    // b: its seam, the churn, the edge, how far its sky becomes the sky it comes to (then the area's own colours are that sky);
    // c: where it comes in, where it goes out, how far it has come up, the time.
    float s = v_st.x, n = v_st.y;
    float loop = u_a.w - u_b.x;
    float own = s - u_a.y;
    float lap = floor((own - u_a.z) / loop);
    float far = own - u_a.z - lap * loop;
    // The clean stretch comes again and again, but not in the same shape: smoke is pushed about by where it is in all that has
    // ever gone by. What was there when this began is as it was painted.
    float late = 1.0 - smoothstep(-1.2, 0.0, own - u_a.z - u_b.x);
    vec2 at = vec2(own * 0.62, n * 0.9 + 0.05 * u_c.w);
    vec2 pushed = vec2(rough(at) + 0.4 * rough(at * 2.3 + 11.0), rough(at + 23.0) + 0.4 * rough(at * 2.3 + 37.0)) - 0.7;
    vec2 roll = u_b.y * late * vec2(7.0, 11.0 * (1.0 - n * n * n * n)) * pushed;
    float half_ = length(along(s).zw);
    vec3 c = carried(placed(lap, far), n, roll, half_);
    if (far < u_b.x) c = mix(carried(placed(lap - 1.0, far + loop), n, roll, half_), c, smoothstep(0.15, 0.85, far / u_b.x + (u_b.y > 0.0 ? 0.2 * pushed.y : 0.0)));
    vec4 in_ = texture(u_area, (v_at - u_box.xy) / u_box.zw);
    float shows = (u_b.w > 0.0 ? in_.a : in_.r) * (1.0 - smoothstep(1.0 - u_b.z, 1.0, abs(n)));
    if (u_c.x > 0.0) shows *= smoothstep(0.0, u_c.x, s);
    if (u_c.y > 0.0) shows *= 1.0 - smoothstep(u_a.x - u_c.y, u_a.x, s);
    o = vec4(mix(paint(v_at), c, u_c.z), 1.0) * shows;
  } else if (u_kind == 6) {
    // a: its middle, from where to where; b: how it lies; c: the clean sector, how wide, how far it has turned, how far it has come up; ink: how large the hub is.
    vec2 d = v_at - u_a.xy;
    vec2 e = vec2(u_b.z * d.x + u_b.w * d.y, u_b.z * d.y - u_b.w * d.x) / u_b.xy;
    float r = length(e);
    float at = u_c.x + mod(atan(e.y, e.x) - u_c.z - u_c.x, u_c.y);
    at = mix(u_c.x + 0.5 * u_c.y, at, smoothstep(u_ink.x - 0.6, u_ink.x + 0.6, r));
    vec2 f = r * vec2(cos(at), sin(at)) * u_b.xy;
    vec3 c = paint(u_a.xy + vec2(u_b.z * f.x - u_b.w * f.y, u_b.z * f.y + u_b.w * f.x));
    o = vec4(mix(paint(v_at), c, u_c.w), 1.0) * smoothstep(u_a.z - 0.8, u_a.z + 0.8, r) * (1.0 - smoothstep(u_a.w - 0.8, u_a.w + 0.8, r)) * area(v_at);
  } else if (u_kind == 7) {
    // a: how much more (or less, under 0), whether only what is bright, how far apart what twinkles is, the time;
    // b: how much more and less that gets, how far a wave of them has run, whether they run in one; c: the colour that what goes dim goes toward, as shares of what is round it, and whether that is turned round where the painting is blue.
    vec3 c = paint(v_at);
    float in_ = area(v_at);
    float v = u_a.x;
    vec3 dim = around(v_at);
    dim *= mix(u_c.rgb, u_c.bgr, u_c.w * smoothstep(-0.03, 0.03, dim.b - dim.r));
    if (u_a.z > 0.0) {
      // Only what is brighter than what is round it: a star, a bulb.
      dim = paintAt(v_at, log2(u_b.w > 0.5 ? 13.0 : u_a.z / 3.0));
      in_ *= smoothstep(0.03, 0.2, dot(c - dim, vec3(0.33)));
      v = u_b.w > 0.5 ? clamp(1.5 * sin(TURN * (v_at.x / u_a.z - u_b.z)) + 0.2, -1.0, 1.0) : clamp(3.0 * (rough(v_at / u_a.z + vec2(u_a.w * 0.7, u_a.w * 0.45)) - 0.5), -1.0, 1.0);
      v *= v > 0.0 ? u_b.x : u_b.y;
    } else if (u_a.y > 0.0) in_ *= smoothstep(0.36, 0.6, max(c.r, max(c.g, c.b)) * 0.5 + dot(c, vec3(0.17)));
    o = v > 0.0 ? vec4(c * u_ink * v * in_, 0.0) : vec4(dim, 1.0) * -v * in_;
  } else {
    float d = 1.0 - smoothstep(0.25, 1.0, length(v_st));
    o = vec4(u_ink * d, d * 0.8) * u_a.x;
  }
}`;
