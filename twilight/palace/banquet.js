import * as T from 'three'
import { group, halos, tau, shadow } from '../carving.js'
import { Jade } from './depths.js'

const { sin, cos, PI } = Math
const { smoothstep } = T.MathUtils
const gold = 0xffc04d,
  red = 0xc52b30,
  teal = 0x088895,
  ink = 0x351732
function table(p) {
  // Lacquer, a gilt cloud border and a low foot under each cup.
  p.pot(
    [0, 0, 0],
    [
      [-0.776, 0],
      [-0.73, 0.912, 0.381],
      [-0.476, 1.887, 0.732],
      [-0.335, 2.708, 1.016],
      [-0.254, 2.809, 1.094],
      [-0.211, 2.91, 1.153],
      [-0.06, 2.91, 1.153],
      [0, 2.83, 1.112],
      [0, 0],
    ],
    red,
    64,
  )
  for (const [y, r] of [
    [-0.488, 1.923],
    [-0.321, 2.717],
    [-0.216, 2.918],
    [-0.061, 2.911],
    [0.016, 2.647],
  ])
    p.rim([0, y, 0], r, 0.029, gold, 0, 64, 0.394)
  for (let j = 0; j < 30; j++) {
    const a = (tau * j) / 30
    p.oval([sin(a) * 2.91, -0.149, 1.154 * cos(a)], [0.046, 0.046, 0.046], 0xffce57, 0, 1, 7)
  }
  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) {
      const x = s * 1.104,
        z = k * 0.636
      p.pot(
        [x, 0, z],
        [
          [0, 0.218],
          [0.063, 0.236],
          [0.107, 0.104],
          [0.251, 0.193],
          [0.306, 0.208],
          [0.314, 0.179],
          [0.262, 0],
        ],
        0xa4ebe0,
        16,
      )
      p.rim([x, 0.306, z], 0.202, 0.013, gold, 0, 16)
      p.oval([x, 0.292, z], [0.175, 0.015, 0.17], 0x6c250f, 0, 0, 12)
    }
    const x = s * 1.984
    p.pot(
      [x, 0, 0],
      [
        [0.01, 0],
        [0.06, 0.37],
        [0.141, 0.614],
        [0.163, 0.586],
        [0.137, 0],
      ],
      teal,
      22,
    )
    p.rim([x, 0.148, 0], 0.598, 0.021, gold, 0, 24)
    for (let i = 0; i < 4; i++) {
      const a = (tau * i) / 4 + 0.75,
        u = x + 0.294 * cos(a),
        z = 0.294 * sin(a)
      if (s < 0) {
        for (const sign of [-1, 1])
          p.oval([u + sign * 0.054, 0.302, z], [0.123, 0.167, 0.161], 0xffb589, sign * 0.25, 0, 13)
        p.oval([u, 0.42, z], [0.094, 0.091, 0.103], 0xff896d)
        p.oval([u + 0.119, 0.236, z + 0.097], [0.121, 0.039, 0.063], 0x69ad54, 0.475)
      } else {
        p.pot(
          [u, 0.145, z],
          [
            [0, 0.151],
            [0.058, 0.19],
            [0.154, 0.173],
            [0.174, 0.141],
            [0.174, 0],
          ],
          0xde7a26,
          16,
        )
        for (let k = 0; k < 8; k++)
          p.oval(
            [u + 0.102 * cos((k * PI) / 4), 0.327, z + 0.102 * sin((k * PI) / 4)],
            [0.045, 0.024, 0.045],
            0xffbb57,
            0,
            0,
            7,
          )
        p.oval([u, 0.332, z], [0.061, 0.034, 0.062], gold)
      }
    }
  }
  p.pot(
    [0, 0, 0],
    [
      [0, 0.381],
      [0.082, 0.444],
      [0.214, 0.315],
      [0.327, 0.662],
      [0.395, 0.744],
      [0.401, 0.654],
      [0.32, 0],
    ],
    0x156a81,
    30,
  )
  p.rim([0, 0.396, 0], 0.74, 0.041, gold, 0, 36)
  for (let i = 0; i < 15; i++) {
    const a = (i * tau) / 15
    p.oval([0.508 * cos(a), 0.221, 0.508 * sin(a)], [0.092, 0.117, 0.083], gold, 0, 3, 8)
  }
}
function rabbit(parent) {
  const root = group(parent)
  const p = new Jade(),
    white = 0xfff3d9
  p.oval([0, 0.214, 0], [0.282, 0.296, 0.236], white)
  p.oval([0, 0.51, 0.061], [0.361, 0.316, 0.286], white, 0, 0, 24)
  const cup = group(root)
  const paws = new Jade()
  const ears = []
  for (const s of [-1, 1]) {
    const pin = group(root, s * 0.133, 0.728, 0)
    const ear = new Jade()
    ear.oval([0, 0.187, 0.016], [0.099, 0.264, 0.092], white)
    ear.oval([0, 0.202, 0.062], [0.06, 0.217, 0.064], 0xff927d)
    ear.mesh(pin)
    ears.push(pin)
    p.oval([s * 0.136, 0.541, 0.329], [0.036, 0.057, 0.028], ink, 0, 2)
    p.oval([s * 0.131, 0.564, 0.352], [0.012, 0.016, 0.012], white, 0, 1, 7)
    p.oval([s * 0.229, 0.461, 0.279], [0.062, 0.037, 0.016], 0xfe947f)
    p.oval([s * 0.183, 0.069, 0.154], [0.126, 0.092, 0.166], white)
    paws.oval([s * 0.14, 0.208, 0.218], [0.086, 0.113, 0.104], white, -s * 0.526)
    p.stroke(
      [
        [0, 0.442, 0.356],
        [0.046 * s, 0.412, 0.347],
        [0.084 * s, 0.431, 0.337],
      ],
      0.007,
      ink,
      6,
      2,
    )
  }
  p.oval([0, 0.466, 0.348], [0.034, 0.025, 0.027], 0xbc5451)
  paws.pot(
    [0, 0.16, 0.276],
    [
      [0, 0.086],
      [0.144, 0.123],
      [0.154, 0.114],
      [0.143, 0],
    ],
    teal,
  )
  paws.rim([0, 0.309, 0.276], 0.116, 0.013, gold)
  paws.oval([0, 0.303, 0.276], [0.098, 0.01, 0.098], 0x8b3418)
  paws.mesh(cup)
  p.mesh(root)
  return (age, t) => {
    const u = smoothstep(age, 1.916, 3.338)
    root.visible = u > 0
    root.position.set(0.924 * u, 0.567 * (1 - u) + 0.061 + 0.911 * sin(PI * u), 0.314 * u)
    root.scale.setScalar(0.209 + 0.771 * u)
    root.rotation.y = -0.361 * u
    const sip = sin(PI * smoothstep((age - 3.36) % 4.27, 0, 2.78)) ** 2
    root.rotation.x = sin(t * 3.1) * 0.065 + 0.043 * sip
    cup.position.set(0, 0.144 * sip, 0.054 * sip)
    cup.rotation.x = 0.097 * sip
    ears[0].rotation.z = 0.227 + 0.145 * sin(4 * t)
    ears[1].rotation.z = -0.319 + 0.113 * cos(4 * t)
  }
}
export function banquet(scene) {
  const root = group(scene)
  const tray = new Jade()
  table(tray)
  tray.mesh(root)
  const guest = group(root)
  const p = new Jade()
  p.oval([0, 0, 0], [0.564, 0.564, 0.564], 0xffda79, 0, 1, 32)
  for (let i = 0; i < 22; i++) {
    const a = (tau * i) / 22
    p.oval([0.611 * cos(a), 0.611 * sin(a), 0], [0.017, 0.019, 0.017], 0xffc964, 0, 1, 7)
  }
  p.mesh(guest)
  halos(guest, [[0, 0.17, 0.222, 3.93, 0xed7e21]])
  const bunny = rabbit(root)
  const moonShadow = shadow(root, 0, 0.39, 0, 1.25, 1.25)
  return (t, ride = -1, age = -1) => {
    root.visible = ride > 17
    if (!root.visible) return
    const u = smoothstep(ride, 17.33, 21.87)
    root.position.set(0, 3.961 + 2.187 * u + 0.042 * cos(1.6 * t), 8.58)
    root.scale.setScalar(0.149 + 0.851 * u)
    const k = smoothstep(age, 0, 2.36)
    guest.visible = k > 0
    guest.scale.setScalar(0.116 + 0.884 * k)
    guest.position.set(
      -1.817 * (1 - k),
      1.002 + 2.917 * (1 - k) + 0.077 * sin(2.7 * t),
      3.547 * (1 - k),
    )
    guest.rotation.z = t * 0.45
    moonShadow.visible = age > 0
    bunny(age, t)
  }
}
