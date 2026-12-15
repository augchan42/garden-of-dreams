import * as T from 'three'
import { scene, material, uniforms } from './render.js'
import {
  sin,
  cos,
  PI,
  orb,
  rod,
  face,
  plus,
  scale,
  sub,
  tint,
  pick,
  random,
  between as r,
} from './paint.js'
import { floors, ground } from './route.js'
import { island } from './island.js'

// Groups of leaves, drawn once into a transparent mask and scattered through the crowns.
const leaves = [],
  colors = [],
  sizes = []
function tuft(p, size, c, ratio = 0.78) {
  leaves.push(...p)
  colors.push(...c)
  sizes.push(size, size * ratio, random() * PI)
}
function canopy() {
  const image = document.createElement('canvas')
  image.width = image.height = 256
  const ctx = image.getContext('2d')
  for (let j = 0; j < 33; j++) {
    const theta = random() * PI * 2,
      radius = r(3, 99)
    const x = 128 + cos(theta) * radius,
      y = 128 + sin(theta) * radius
    for (let i = 0; i < 14; i++) {
      const a = r(0, PI * 2),
        rad = r(0, 25)
      const shade = r(45, 98)
      ctx.fillStyle = 'hsl(0,0%,' + shade + '%)'
      ctx.beginPath()
      ctx.ellipse(x + cos(a) * rad, y + sin(a) * rad, r(3, 8), r(1.6, 4.4), a, 0, PI * 2)
      ctx.fill()
    }
  }
  const mask = new T.CanvasTexture(image)
  uniforms.mask = { value: mask }
  const geo = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1))
  geo.instanceCount = leaves.length / 3
  for (let [name, data] of [
    ['anchor', leaves],
    ['shade', colors],
    ['span', sizes],
  ]) {
    geo.setAttribute(name, new T.InstancedBufferAttribute(new Float32Array(data), 3))
  }
  const mesh = new T.Mesh(
    geo,
    material(
      `
 attribute vec3 anchor,shade,span;
 varying vec3 c;
 varying vec2 st;
 void main(){
  st=uv;
  vec3 p=anchor;
  p.x+=sin(time*1.23+p.y*.68+p.z)*.073;
  vec4 v=viewMatrix*vec4(p,1.);
  float a=span.z;
  v.xy+=mat2(cos(a),-sin(a),sin(a),cos(a))*(span.xy*position.xy);
  c=mist(shade,p);
  gl_Position=projectionMatrix*v;
 }
 `,
      `
 uniform sampler2D mask;
 varying vec3 c;
 varying vec2 st;
 void main(){
  vec4 m=texture2D(mask,st);
  if(m.a<.43)discard;
  gl_FragColor=vec4(c*(.58+.57*m.r),1.);
 }`,
      { alphaToCoverage: true },
    ),
  )
  mesh.frustumCulled = false
  scene.add(mesh)
}
function tree(x, y, z, s, pink = true, lean = 0) {
  const bark = 0x302333
  function grow(start, a, len, tilt, w, depth) {
    let at = start
    for (let i = 0; i < 3; i++) {
      a += r(-0.49, 0.49)
      const dir = [cos(a) * sin(tilt), cos(tilt), sin(a) * sin(tilt)]
      const end = plus(at, scale(dir, len / 3))
      rod(at, end, w, bark, depth > 2 ? 7 : 4, w * 0.83)
      if (depth >= 3) orb(...end, w * 0.85, w * 0.88, w * 0.87, bark, 0, 6, 4, 0.17)
      w *= 0.85
      at = end
      tilt += r(-0.34, 0.31)
      if (i === 1 && depth > 1) grow(at, a + 2.4, len * 0.55, tilt + 0.53, w * 0.58, depth - 1)
    }
    if (depth === 0) {
      for (let j = 0; j < 5; j++) {
        const h = r(-0.4, 0.56),
          o = plus(at, scale([r(-0.62, 0.62), h, r(-0.62, 0.62)], s))
        const c = pink
          ? pick([0xf586a0, 0xffbdc1, 0xe96280, 0xffacaa])
          : pick([0x245056, 0x32665b, 0x307573])
        tuft(o, r(1, 1.88) * s, tint(c, r(0.69, 1.17) + h * 0.29))
      }
      return
    }
    grow(at, a + r(-0.65, 0.65), len * 0.7, tilt * 0.77, w * 0.96, depth - 1)
    grow(at, a + r(1.5, 3.9), len * 0.68, r(0.61, 1.55), w * 0.74, depth - 1)
  }
  grow([x, y, z], 0, s * 2.9, lean, s * 0.41, 4)
}
function willow(x, z, s) {
  const base = [x, 0.12, z]
  const bend = plus(base, [-0.6 * s, 2.6 * s, 0])
  rod(base, bend, 0.39 * s, 0x2e2633, 8, 0.21 * s)
  for (let i = 0; i < 12; i++) {
    let a = i * 2.4
    const mid = plus(bend, scale([cos(a), r(1.1, 2.7), sin(a)], s))
    const tip = plus(mid, scale([cos(a) * 1.75, r(-0.35, 0.48), sin(a) * 1.75], s))
    rod(bend, mid, 0.18 * s, 0x2e2633, 6, 0.1 * s)
    rod(mid, tip, 0.1 * s, 0x2e2633, 5, 0.028 * s)
    for (let j = 0; j < 15; j++) {
      let p = plus(tip, scale([r(-0.9, 0.9), r(-0.23, 0.48), r(-0.9, 0.9)], s))
      tuft(p, 1.84 * s, tint(0x347775, r(0.66, 1.23)))
      const channel = x < 0 && p[0] > -18.8 && p[2] > 3.25
      const length = Math.min(
        r(1.6, 4) * s,
        channel ? Math.max(0.84, p[1] - 4.65) : p[2] < -4 && p[0] > 7 ? p[1] - 3.65 : 8,
      )
      const c = tint(pick([0x437765, 0x23495a, 0x386359]), r(0.75, 1.33))
      for (let l = 0; l < 16; l++) {
        let b = plus(p, [0.024 * sin(l * 0.33), -length / 16, 0.013 * cos(l * 0.39)])
        const spread = (l % 2 ? 1 : -1) * s * 0.068
        face(p, plus(b, [spread, 0, 0]), plus(b, [spread, -0.14 * s, 0.04 * s]), b, c, 2)
        p = b
      }
    }
  }
}
function bamboo(x, z, n) {
  for (let j = 0; j < n; j++) {
    let at = [x + r(-1.5, 1.5), 0.05, z + r(-1.5, 1.5)]
    if (ground(at[0], at[2]) !== null) at[0] += at[0] > 0 ? 2.6 : -2.6
    const step = [r(-0.11, 0.11), r(0.3, 0.68), r(-0.1, 0.1)],
      w = r(0.034, 0.093)
    const color = tint(0x3f7365, r(0.49, 0.98))
    for (let i = 0; i < 15; i++) {
      const end = plus(at, step)
      rod(at, end, w, color, 5, w * 0.96)
      rod(at, plus(at, [0, 0.037, 0]), w * 1.08, 0x213e42, 5)
      if (i > 3 && random() < 0.39) {
        const a = random() * 2 * PI
        const tip = plus(end, [cos(a) * 0.92, 0.49, sin(a) * 0.92])
        rod(end, tip, 0.018, color, 3, 0.008)
        for (let m = 0; m < 11; m++) {
          let f = r(0.24, 1.07)
          const origin = plus(end, scale(sub(tip, end), f))
          const t = a + r(-1.15, 1.15)
          const b = plus(origin, [cos(t) * 0.24, r(-0.13, 0.06), sin(t) * 0.24])
          face(
            origin,
            plus(b, [0.04, 0.05, -0.04]),
            plus(b, [cos(t) * 0.24, -0.19, sin(t) * 0.24]),
            plus(b, [-0.04, -0.05, 0.04]),
            color,
            2,
          )
        }
      }
      at = end
    }
  }
}
function mountains() {
  for (let j = 0; j < 3; j++) {
    const radius = 124 - j * 32
    const n = 1024
    let heights = []
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * PI) / n
      let noise = 0
      for (let f = 4; f < 330; f *= 2) noise += sin(f * a + j * 42 + f * f) * Math.pow(4 / f, 0.84)
      heights.push(radius * (0.177 - 0.043 * j + 0.082 * noise + r(-0.009, 0.009)))
    }
    for (let i = 0; i < n; i++) {
      const p = (l, h) => [sin((2 * PI * l) / n) * radius, h, -cos((2 * PI * l) / n) * radius]
      const a = heights[i],
        b = heights[(i + 1) % n]
      const col = [0xa58b9d, 0x726b86, 0x495875][j]
      face(p(i, -4), p(i + 1, -4), p(i + 1, b), p(i, a), col, 3)
    }
  }
  for (let i = 0; i < 205; i++) {
    const t = (2 * PI * i) / 205,
      dist = r(32, 48)
    const x = cos(t) * dist,
      z = sin(t) * dist,
      h = r(2, 7) + sin(t * 8) * 2
    orb(x, 0.2, z, 4, h, 4, 0x263749, 0, 8, 6, 0.29)
    for (let j = 0; j < 8; j++)
      tuft([x + r(-2, 2), h + r(-1.7, 1.4), z + r(-2, 2)], r(2.2, 5), tint(0x233349, r(0.7, 1.33)))
  }
}
function stone(x, z, w, h, d) {
  orb(x, 0.1, z, w, h, d, pick([0x475264, 0x51596a, 0x394058]), 0, 8, 6, 0.24)
}
function bank(x, z, w, d, h) {
  orb(x, -0.15, z, w, h * 0.76, d, 0x2a4a4a, 0, 23, 9, 0.09)
  for (let i = 0; i < 58; i++) {
    const a = (2 * i * PI) / 58
    let b = x + w * cos(a) * 0.92,
      c = z + d * sin(a) * 0.92
    if (
      ground(b, c) !== null ||
      ground(b + 0.7, c) !== null ||
      ground(b - 0.7, c) !== null ||
      ground(b, c + 0.7) !== null ||
      ground(b, c - 0.7) !== null
    ) {
      b = x + w * cos(a) * 0.5
      c = z + d * sin(a) * 0.5
      if (ground(b, c) !== null) {
        b = x + w * 1.04
        c = z + d * 0.53
      }
    }
    stone(b, c, r(0.45, 1.14), r(0.33, 1.18), r(0.49, 1.2))
    tuft([b, 0.82, c], r(0.8, 2.3), tint(0x2b5e58, r(0.7, 1.18)))
  }
}
function lotus(x, z, s) {
  const y = r(0.038, 0.088)
  const a = r(0, 6)
  const p = (t) => [x + cos(t) * s, y + s * (0.07 + 0.041 * sin(t * 5)), z + sin(t) * s]
  const c = tint(pick([0x357170, 0x367f76, 0x275755]), r(0.72, 1.13))
  for (let j = 0; j < 13; j++) face([x, y, z], p(a + j * 0.45), p(a + (j + 1) * 0.45), null, c)
  if (random() > 0.13) return
  const h = r(0.21, 0.51)
  rod([x, 0, z], [x, h, z], 0.012, 0x367461, 4)
  for (let j = 0; j < 15; j++) {
    const t = j * 2.4,
      d = 0.15 - j * 0.007
    const b = [x + cos(t) * d, h + 0.061, z + sin(t) * d]
    face(
      [x, h, z],
      plus(b, [0.056 * sin(t), 0, -0.056 * cos(t)]),
      plus(b, [cos(t) * 0.048, 0.05 + j * 0.009, sin(t) * 0.048]),
      plus(b, [-0.056 * sin(t), 0, 0.056 * cos(t)]),
      tint(0xff9eb3, 1 + j * 0.019),
    )
  }
}
export function garden() {
  mountains()
  for (let b of [
    [-17, -12, 9, 8, 1],
    [17, -7, 8, 9, 1],
    [19, 6, 5.6, 9, 0.9],
    [-8, 16, 6, 6, 0.94],
    [4, 24, 14, 6, 1],
    [-24, 3, 6, 10, 1.3],
    [0, -26, 19, 6, 1.1],
  ])
    bank(...b)
  for (let b of [
    [-5.8, 0.56, 12.4, 1.37, 0.57],
    [-15, 0.39, -9, 1.47, 0.1],
    [-20, 0.5, -17, 1.02, 0.36],
    [19, 0.6, 5, 1.17, -0.53],
    [0.5, 0.7, -23, 1.23, -0.2],
    [7, 0.4, 22, 1.42, 0.27],
  ]) {
    const [x, y, z, s, a] = b
    tree(x, y, z, s, true, a)
  }
  for (let [x, z] of [
    [-19, 2],
    [-24, -9],
    [20, -14],
    [-7, -24],
    [11, -22],
    [25, 13],
    [-13, 16],
    [-9, 22],
    [21, -3],
  ])
    tree(x, 0.5, z, 1.5, false)
  willow(10.82, -2.6, 1.13)
  willow(-17.7, 4, 1.52)
  willow(8.2, 19.4, 1.15)
  for (let b of [
    [17, -3, 22],
    [11, -10, 24],
    [20, -14, 27],
    [20, 1, 20],
    [-19, -12, 13],
    [-23, 0, 16],
    [-8, 16, 13],
  ])
    bamboo(...b)
  for (let [x, z] of [
    [-3, 11],
    [3.6, 11.5],
    [-9, 5],
    [6, -2],
    [-2.7, -3],
    [11, 3],
    [-13, -1],
    [10, -10],
    [6, 16],
    [-3, 17],
    [-15, 7],
  ]) {
    for (let j = 0; j < 78; j++) lotus(x + r(-2.15, 2.15), z + r(-1.96, 1.96), r(0.105, 0.38))
  }
  for (let i = 0; i < 1700; i++) {
    const [x, z, w, d] = pick(floors)
    const u = x + r(-w, w),
      v = z + r(-d, d)
    const y = 0.789
    face(
      [u, y, v],
      [u + 0.035, y + 0.003, v - 0.009],
      [u + 0.069, y, v + 0.018],
      [u + 0.022, y, v + 0.027],
      pick([0xf293a9, 0xc85c7c, 0xffddc5]),
    )
  }
  island(tuft, lotus)
  canopy()
}
