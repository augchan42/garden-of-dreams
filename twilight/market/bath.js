import * as T from 'three'
import { Paint, group, halos, tau } from './art.js'
import { paper, amber } from './lanterns.js'
import { sign, brass, black, wood } from './buildings.js'
import { tint } from '../paint.js'

const { sin, cos } = Math

function tangerine(parent, x, y, z, r) {
  const node = group(parent, x, y, z)
  const p = new Paint()
  p.oval([0, 0, 0], [r, 0.918 * r, r], 0xff861a)
  p.stroke(
    [
      [0, 0.821 * r, 0],
      [0.063 * r, 1.2 * r, 0],
    ],
    r * 0.084,
    0x693020,
  )
  p.oval([0.34 * r, 1.089 * r, 0], [0.47 * r, 0.124 * r, 0.194 * r], 0x679644, 0.351)
  p.oval([-0.232 * r, 0.5 * r, 0.788 * r], [0.138 * r, 0.069 * r, 0.011 * r], 0xffdb76, 0.33, 1, 8)
  p.mesh(node)
  return node
}

function capybara(parent, small) {
  const fur = small ? 0xda9956 : 0xbb7039,
    tip = 0x60312c
  const root = group(parent, small ? 0.493 : -0.263, 0.806, small ? 0.451 : -0.042)
  if (small) root.scale.setScalar(0.641)
  const body = new Paint()
  body.oval([0, 0.014, -0.109], [0.472, 0.489, 0.531], fur)
  const head = group(root, 0, 0.571, 0)
  const p = new Paint()
  p.pot(
    [0, 0, 0],
    [
      [-0.341, 0.166, 0.24, 0, 0.064],
      [-0.293, 0.365, 0.386, 0, 0.033],
      [-0.166, 0.424, 0.435],
      [0.062, 0.429, 0.432],
      [0.234, 0.39, 0.317, 0, -0.038],
      [0.328, 0.291, 0.255, 0, -0.06],
      [0.376, 0.169, 0.162, 0, -0.074],
      [0.386, 0.031, 0.041, 0, -0.08],
    ],
    fur,
    23,
  )
  // A blunt snout, wide-set eyes and little round ears above the water.
  p.oval([0, -0.102, 0.357], [0.356, 0.216, 0.248], small ? 0xab673d : 0x97502b)
  p.oval([0, -0.041, 0.501], [0.222, 0.137, 0.122], 0x75392d)
  for (const s of [-1, 1]) {
    body.oval([s * 0.28, 0.06, 0.463], [0.121, 0.087, 0.17], fur, s * 0.15)
    for (let i = -1; i <= 1; i++)
      body.oval([s * 0.28 + i * 0.041, 0.041, 0.605], [0.019, 0.03, 0.039], tip, 0, 0, 8)
    p.oval([s * 0.303, 0.302, -0.064], [0.107, 0.133, 0.081], tip, -s * 0.49)
    p.oval([s * 0.308, 0.314, -0.005], [0.071, 0.094, 0.046], 0x462534, -s * 0.49)
    p.oval([s * 0.078, -0.006, 0.612], [0.039, 0.029, 0.016], 0x361d25, s * 0.192, 2)
    p.oval([s * 0.327, -0.012, 0.283], [0.061, 0.034, 0.022], 0xe68855, 0, 0, 9)
    if (small) {
      p.oval([s * 0.275, 0.077, 0.337], [0.038, 0.045, 0.019], 0x301a25, 0, 2, 12)
      p.oval([s * 0.275 - 0.007, 0.094, 0.353], [0.009, 0.011, 0.006], 0xffefcf, 0, 2, 8)
    } else {
      p.stroke(
        [
          [s * 0.203, 0.091, 0.376, 0.006],
          [s * 0.229, 0.074, 0.366, 0.01],
          [s * 0.267, 0.061, 0.339, 0.015],
          [s * 0.305, 0.069, 0.301, 0.013],
          [s * 0.35, 0.106, 0.248, 0.005],
        ],
        0,
        0x361d23,
        7,
        2,
      )
    }
    for (let i = 0; i < 3; i++) {
      p.stroke(
        [
          [s * 0.17, -0.098 - i * 0.034, 0.558, 0.006],
          [s * 0.283, -0.081 - i * 0.049, 0.557, 0.004],
          [s * 0.432, -0.035 - i * 0.072, 0.503, 0.001],
        ],
        0,
        0xf6c28c,
        5,
      )
    }
    p.stroke(
      [
        [0, -0.08, 0.62],
        [0, -0.153, 0.588],
        [s * 0.049, -0.181, 0.583],
        [s * 0.126, -0.161, 0.572, 0.004],
      ],
      0.008,
      0x45202a,
    )
  }
  for (let i = 0; i < 9; i++) {
    const a = i * 0.053 - 0.215
    p.stroke(
      [
        [a, 0.278 - a * a, 0.081, 0.037],
        [a + 0.025, 0.364 - a * a, 0.127, 0.002],
      ],
      0,
      tint(fur, 1.149),
      6,
    )
  }
  p.mesh(head)
  body.mesh(root)
  return {
    head,
    animate(t, bounce) {
      root.position.y = 0.803 + 0.027 * sin(t * 2.06)
      head.rotation.y = (small ? -0.41 : 0.223) + 0.105 * sin(0.84 * t)
      head.rotation.x = 0.036 * sin(t * 1.4) + 0.066 * bounce
      head.rotation.z = small ? 0.12 * sin(t * 1.62) : 0.033 * sin(t * 0.935)
      head.position.y = 0.582 + 0.029 * sin(t * 1.735) - 0.084 * bounce
    },
  }
}

export function bath(parent) {
  const p = new Paint(),
    lights = []
  // Staved cedar tub and two copper hoops.
  for (let i = 0; i < 36; i++) {
    const point = (j, y, r) => [1.308 * r * cos((tau * j) / 36), y, r * sin((tau * j) / 36)]
    const a = i + 0.026,
      b = i + 0.974
    p.face(
      point(a, 0.075, 0.893),
      point(b, 0.075, 0.893),
      point(b, 0.823, 1),
      point(a, 0.823, 1),
      i % 2 ? 0xb25b2d : 0x9d492c,
    )
    p.face(
      point(a, 0.823, 0.922),
      point(b, 0.823, 0.922),
      point(b, 0.823, 1),
      point(a, 0.823, 1),
      0xe9a359,
    )
    p.face(
      point(a, 0.667, 0.932),
      point(b, 0.667, 0.932),
      point(b, 0.823, 0.922),
      point(a, 0.823, 0.922),
      wood,
    )
  }
  for (const y of [0.197, 0.618]) {
    const r = 0.908 + 0.147 * y
    p.pot(
      [0, y, 0],
      [
        [0, 1.31 * r, r],
        [0.071, 1.32 * r, r + 0.012],
      ],
      black,
      36,
    )
    p.pot(
      [0, y + 0.032, 0],
      [
        [0, 1.324 * r, r + 0.011],
        [0.017, 1.324 * r, r + 0.014],
      ],
      brass,
      36,
    )
  }
  p.oval([0, 0.746, 0], [1.232, 0.032, 0.954], 0x57babb, 0, 1, 32)
  for (const s of [-1, 1]) {
    p.box([1.793 * s, 0.574, 0.03], [0.42, 1.1, 0.381], wood)
    p.box([1.793 * s, 1.102, 0.03], [0.443, 0.068, 0.417], brass)
    paper(p, lights, s * 1.793, 1.592, 0.04, 0.261, amber, 1.08)
    p.box([s * 1.431, 1.536, -0.528], [0.773, 2.78, 0.047], 0x2e6170)
  }
  p.box([0, 2.956, 0.096], [3.75, 0.126, 0.148], wood)
  p.mesh(parent)
  sign(parent, '橘子湯', 0, 2.597, 0.131, 1.438, 0.442, 0, false, true)
  for (const s of [-1, 1]) sign(parent, '湯', s * 1.443, 2.11, -0.494, 0.435, 0.449)
  halos(parent, lights)
  const adult = capybara(parent, false),
    pup = capybara(parent, true)
  const fruit = tangerine(parent, 0.304, 0.886, 0.692, 0.141)
  const floating = [
    [-0.87, 0.362],
    [0.94, -0.053],
    [0.19, -0.662],
    [-0.49, 0.655],
  ].map(([x, z]) => tangerine(parent, x, 0.838, z, 0.099))
  const mist = halos(
    parent,
    Array.from({ length: 34 }, (_, i) => [
      1.043 * sin(2 * i),
      0.882 + (i % 8) * 0.149,
      0.31 * cos(i),
      0.566,
      [0.075, 0.085, 0.084],
    ]),
  )
  const bubble = new Paint()
  bubble.oval([0, 0, 0], [0.063, 0.063, 0.063], 0x82e8e4, 0, 1, 9)
  bubble.oval([-0.018, 0.024, 0.057], [0.017, 0.013, 0.004], 0xffffe6, 0, 1, 7)
  const bubbles = Array.from({ length: 3 }, () => bubble.mesh(parent))
  return (time, age) => {
    const u = T.MathUtils.smoothstep(age, 0, 0.997)
    const bounce = age >= 1 ? sin((age - 1) * 12) * Math.exp(-(age - 1) * 3) : 0
    adult.animate(time, bounce)
    pup.animate(time + 1.37, 0)
    const crown = adult.head.parent.position.y + adult.head.position.y + 0.511
    fruit.position.set(
      0.263 - 0.523 * u,
      T.MathUtils.lerp(0.895 + 0.024 * sin(time * 2.8), crown, u) + 3.43 * u * (1 - u),
      0.694 - 0.785 * u,
    )
    fruit.rotation.z = -u * 6.28
    mist.position.set(0.096 * sin(time), 0.081 * sin(time * 0.76), 0)
    for (const [i, f] of floating.entries()) f.position.y = 0.823 + 0.024 * sin(time * 2.11 + i)
    for (const [i, b] of bubbles.entries()) {
      const t = age - 1.073 - i * 0.406
      b.visible = t > 0 && t < 1.716
      if (!b.visible) continue
      b.position.set(-0.86 + 0.107 * sin(t * 3.17 + i), 0.804 + t * 0.79, 0.476)
      b.scale.setScalar(sin(t * 1.828) * (1 + i * 0.278))
    }
  }
}
