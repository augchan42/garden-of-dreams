import * as T from 'three'
import { material, scene } from './render.js'
import { sin, cos, PI, rgb, tint, plus } from './paint.js'

const ink = 0x101e40,
  blue = 0x145b74,
  green = 0x35b6b1,
  gold = 0xffc858,
  pale = 0xfff1b2
const feathers = material(
  `
 attribute vec3 pigment;
 varying vec3 c,p;
 void main(){
   p=(modelMatrix*vec4(position,1.)).xyz;
   c=mist(pigment,p);
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,
  `
 uniform float below;
 varying vec3 c,p;
 void main(){
   if(p.y<0. && below<.5) discard;
   gl_FragColor=vec4(c,1.);
 }`,
  { side: T.DoubleSide },
)

// One mesh per moving part. The spine runs along +X. A raised ridge
// down each feather catches the sky on one side and shade on the other.
function make(build) {
  const pos = [],
    colors = []
  function quad(a, b, c, d, color) {
    for (const v of [a, b, c, a, c, d]) {
      pos.push(...v)
      colors.push(...rgb(color))
    }
  }
  function bulb(origin, size, paint) {
    const point = (s, t) =>
      plus(origin, [size[0] * sin(s), size[1] * cos(s) * sin(t), size[2] * cos(s) * cos(t)])
    for (let i = -10; i < 10; i++)
      for (let j = 0; j < 22; j++) {
        const a = (i * PI) / 20,
          b = ((i + 1) * PI) / 20,
          c = (j * PI) / 11,
          d = ((j + 1) * PI) / 11
        const light = 0.8 + 0.23 * sin(c) * cos(a) + 0.13 * sin(a)
        const color = typeof paint === 'number' ? paint : paint(sin(a), sin(c) * cos(a), i, j)
        quad(point(a, c), point(a, d), point(b, d), point(b, c), tint(color, light))
      }
  }
  function plume(base, [x, y, z], width, col, tip = gold, bend = 0.08) {
    const len = Math.hypot(x, z)
    const at = (u, s) => {
      const k = width * s * Math.pow(sin(PI * u), 0.59) * (0.84 + 0.31 * u)
      return plus(base, [
        x * u + (z * k) / len,
        y * u + sin(PI * u) * (bend + (s === 0 ? width * 0.33 : 0)),
        z * u - (x * k) / len,
      ])
    }
    const knots = [0, 0.16, 0.32, 0.49, 0.63, 0.76, 0.844, 0.88, 0.934, 1]
    for (let i = 1; i < knots.length; i++) {
      const a = knots[i - 1],
        b = knots[i]
      const pigment = i === 7 ? ink : i >= 8 ? tip : col
      for (const sign of [-1, 1]) {
        quad(at(a, 0), at(a, sign), at(b, sign), at(b, 0), tint(pigment, 0.88 + 0.16 * sign + 0.1 * b))
      }
      if (i < 8) {
        const quill = (u, side) => plus(at(u, side), [0, 0.005, 0])
        quad(quill(a, 0), quill(a, 0.055), quill(b, 0.055), quill(b, 0), tint(pale, 0.66))
      }
    }
  }
  build({ bulb, plume, quad })
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geometry.setAttribute('pigment', new T.Float32BufferAttribute(colors, 3))
  const mesh = new T.Mesh(geometry, feathers)
  // The water camera captures only this layer for the submerged image.
  mesh.layers.enable(1)
  return mesh
}
function mirrored(piece) {
  const other = piece.clone()
  other.scale.z = -1
  return [piece, other]
}
export function kunPeng() {
  const root = new T.Group()
  const body = make(({ bulb, plume }) => {
    bulb([0, 0, 0], [2.42, 0.91, 0.86], (x, y, i, j) => {
      if (y < -0.38) return y < -0.51 ? 0xffdb90 : gold
      if (x > 0.58) return blue
      if (y > 0.75) return ink
      return (i + j) % 3 === 0 ? 0x128691 : 0x176380
    })
    for (const s of [-1, 1])
      for (let i = 0; i < 7; i++) {
        const a = 0.4 + i * 0.38
        plume(
          [1.12, 0.74 * cos(a), s * 0.68 * sin(a)],
          [-2.23, -0.02, s * 0.12],
          0.185,
          i % 2 ? green : blue,
          i % 2 ? gold : 0x51cab2,
          0.07,
        )
      }
    for (let i = 0; i < 9; i++)
      plume([1.41 - 0.25 * i, 0.643, 0], [-0.85, 0.33 + 0.22 * sin(i * 0.53), 0.023], 0.09, ink, gold)
  })
  const head = make(({ bulb, plume }) => {
    bulb([0.03, 0, 0], [0.96, 0.69, 0.72], (x, y) => (y < -0.47 ? 0xffdf9b : y > 0.48 ? ink : 0x13637b))
    for (const s of [-1, 1]) {
      bulb([0.4, 0.084, s * 0.589], [0.254, 0.242, 0.123], ink)
      bulb([0.415, 0.091, s * 0.654], [0.178, 0.178, 0.094], gold)
      bulb([0.437, 0.11, s * 0.716], [0.084, 0.116, 0.05], ink)
      bulb([0.459, 0.16, s * 0.758], [0.038, 0.038, 0.022], pale)
      plume([0.64, 0.29, s * 0.49], [-1.49, 0.13, s * 0.34], 0.117, gold, pale, 0.066)
      plume([0.36, -0.12, s * 0.59], [-1.16, -0.15, s * 0.18], 0.098, green, gold)
    }
  })
  head.position.set(1.46, 0.094, 0)
  const bill = make(({ quad, plume }) => {
    const profile = [
      [0.28, 0.087, 0.36, 0.55],
      [0.63, 0.128, 0.37, 0.48],
      [1.027, 0.093, 0.21, 0.27],
      [1.35, -0.032, 0.117, 0.14],
      [1.57, -0.349, 0.003, 0.01],
    ]
    const at = ([x, y, h, w], a) => [x, y + sin(a) * h, cos(a) * w]
    for (let j = 1; j < profile.length; j++) {
      const p = profile[j - 1],
        q = profile[j]
      for (let i = 0; i < 16; i++) {
        const a = (i * PI) / 8,
          b = ((i + 1) * PI) / 8
        quad(
          at(p, a),
          at(q, a),
          at(q, b),
          at(p, b),
          tint(i > 8 ? 0xbb4b1f : gold, 0.86 + 0.19 * sin(a)),
        )
      }
    }
    for (let i = -3; i <= 3; i++)
      plume(
        [0.18, 0.45, i * 0.11],
        [-1.47 + 0.15 * Math.abs(i), 0.41, i * 0.135],
        0.11,
        i % 2 ? green : blue,
        gold,
        0.16,
      )
  })
  head.add(bill)
  root.add(body, head)
  const tail = make(({ plume, bulb }) => {
    bulb([-0.32, 0, 0], [0.92, 0.41, 0.44], blue)
    for (let j = -4; j <= 4; j++) {
      const a = j * 0.179
      plume(
        [-0.27, 0, 0],
        [-2.45 * cos(a), 0.14 - 0.04 * Math.abs(j), 2.15 * sin(a)],
        0.361,
        j % 2 ? 0x124369 : 0x157f89,
        gold,
        0.25,
      )
      plume([-0.12, 0.18, 0], [-1.48 * cos(a), 0.15, 1.18 * sin(a)], 0.224, green, blue, 0.16)
    }
  })
  tail.position.set(-1.71, 0.016, 0)
  root.add(tail)
  const shoulder = make(({ plume, bulb }) => {
    bulb([0.18, 0.04, 1.12], [0.74, 0.34, 1.85], blue)
    for (let i = 0; i < 11; i++) {
      const u = i / 10
      const base = [0.61 + 0.39 * u, 0.25 * u, 0.1 + 2.52 * u]
      plume(
        base,
        [-2.5 - 0.42 * sin(u * PI), -0.18, 0.49],
        0.373,
        i % 2 ? 0x19345d : 0x153a58,
        gold,
        0.085,
      )
      plume(
        plus(base, [0.2, 0.12, 0]),
        [-2.12, -0.14, 0.39],
        0.28,
        i % 2 ? 0x118384 : blue,
        green,
        0.122,
      )
      plume(plus(base, [0.08, 0.205, 0]), [-1.2, -0.085, 0.35], 0.27, green, pale, 0.129)
    }
  })
  const wrist = make(({ plume }) => {
    for (let i = 0; i < 13; i++) {
      const a = -0.27 + i * 0.135
      const len = 3.65 + 0.69 * cos(a * 2.13) - 0.71 * a
      const base = [-0.13 - 0.073 * i, 0.15, 0.03]
      plume(
        base,
        [-len * sin(a), 0.18 - 0.036 * i, len * cos(a)],
        0.458,
        i % 3 === 0 ? 0x14264e : 0x16607d,
        gold,
        0.28,
      )
      plume(
        plus(base, [0.083, 0.074, 0]),
        [-0.69 * len * sin(a), 0.16 - 0.03 * i, 0.69 * len * cos(a)],
        0.38,
        i % 2 ? green : blue,
        0x94f7cf,
        0.265,
      )
      plume(
        plus(base, [0.1, 0.156, 0]),
        [-0.38 * len * sin(a), 0.106 - 0.017 * i, 0.38 * len * cos(a)],
        0.248,
        0x1a546e,
        gold,
        0.22,
      )
    }
  })
  wrist.position.set(0.91, 0.093, 2.45)
  shoulder.add(wrist)
  const pair = mirrored(shoulder)
  root.add(...pair)
  scene.add(root)
  root.visible = false
  function animate(t, unfold) {
    const phase = 3.16 * (t - 7)
    const swim = 1 - unfold
    const stroke = sin(phase) * (0.53 - 0.29 * T.MathUtils.smoothstep(t, 10, 16))
    head.rotation.z = 0.12 * swim + 0.064 * sin(phase - 0.5)
    const beak = T.MathUtils.smoothstep(t, 5.97, 7.47)
    head.position.set(1.46 + 0.51 * beak, 0.094 + 0.18 * beak, 0)
    bill.scale.setScalar(0.001 + 0.999 * beak)
    body.scale.z = 0.99 - 0.26 * unfold
    tail.rotation.x = swim * PI * 0.48
    tail.rotation.y = 0.43 * swim * sin(t * 4.02) + 0.064 * cos(phase)
    tail.rotation.z = 0.096 * sin(phase - 1)
    tail.scale.x = 0.78 + unfold * 0.68
    tail.scale.z = 0.58 + 0.28 * unfold
    pair.forEach((wing, i) => {
      const sign = i ? -1 : 1
      wing.position.set(0.045, 0.052, sign * 0.48)
      wing.rotation.order = 'YXZ'
      wing.rotation.y = -sign * swim * 0.88
      wing.rotation.x = sign * (0.17 * swim * sin(t * 3.4) - unfold * (stroke + 0.15))
      wing.scale.set(0.51 + 0.49 * unfold, 0.88, sign * (0.24 + 0.76 * unfold))
      wing.children[0].rotation.x = -0.31 * sin(phase - 0.76) * unfold
      wing.children[0].scale.z = 0.24 + 0.76 * unfold
    })
  }
  return { root, animate }
}
