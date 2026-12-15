import { tint } from '../paint.js'
import { group, Paint, halos, shadow, tau } from './art.js'
import { sign, brass, lacquer, black, wood } from './buildings.js'
import { amber, red, aqua, paper } from './lanterns.js'
import { fox } from './fox.js'

const { sin, cos } = Math
const cream = 0xf8d59f
const silks = [0xb32829, 0x246770, 0x813049, 0xaa4826]
const hues = [amber, aqua, red, amber]

function bottle(p, lights, x, y, z, h, c) {
  const profile = [
    [0, 0.15],
    [0.06, 0.249],
    [0.225, 0.278],
    [0.45, 0.26],
    [0.57, 0.196],
    [0.63, 0.101],
    [0.794, 0.094],
    [0.82, 0.136],
    [0.866, 0.136],
  ]
  p.pot(
    [x, y, z],
    profile.map(([a, r]) => [a * h, h * r]),
    (j) => tint(c, [0.24, 0.49, 0.91, 1.13, 0.79, 0.7, 0.46, 0.74, 1][j]),
    13,
    1,
  )
  p.pot(
    [x, y, z],
    [
      [0.86 * h, 0.097 * h],
      [h, 0.105 * h],
      [h, 0],
    ],
    wood,
    10,
  )
  p.pot(
    [x, y, z],
    [
      [0.644 * h, 0.115 * h],
      [0.708 * h, 0.111 * h],
    ],
    brass,
    14,
  )
  p.oval(
    [x + 0.109 * h, y + 0.411 * h, z + 0.234 * h],
    [0.021 * h, 0.103 * h, 0.016 * h],
    0xffe4b1,
    -0.132,
    1,
    9,
  )
  p.oval([x, y + 0.274 * h, z + 0.254 * h], [0.096 * h, 0.096 * h, 0.029 * h], 0xffec9c, 0, 1, 10)
  lights.push([x, y + h * 0.36, z, h * 1.49, tint(c, 0.36)])
}

function fan(p, x, y, z, r, color) {
  for (let i = 0; i < 15; i++) {
    const edge = (j, t) => {
      const a = (j / 15 - 0.5) * 2.35
      return [x + sin(a) * r * t, y + cos(a) * r * t, z + 0.031 * (j % 2)]
    }
    p.face(
      edge(i, 0.31),
      edge(i + 1, 0.31),
      edge(i + 1, 1),
      edge(i, 1),
      tint(color, i % 2 ? 0.85 : 1),
    )
    p.stroke([[x, y, z], edge(i, 0.91)], 0.007, brass, 4)
    p.stroke([edge(i, 0.964), edge(i + 1, 0.964)], 0.01, cream, 4)
  }
}

function wares(p, lights, j) {
  for (const s of [-1, 1]) {
    if (j === 0) {
      for (let i = 0; i < 4; i++) {
        const x = s * (0.656 + i * 0.27)
        const h = [0.56, 0.418, 0.733, 0.503][i]
        bottle(p, lights, x, 0.886, i % 2 ? 0.821 : 0.557, h, [aqua, amber, 0x8b9bff, 0xf7699e][i])
      }
    } else if (j === 1) {
      fan(p, s * 1.185, 0.894, 0.424, 0.506, s === 1 ? 0x9667b5 : 0xe97851)
      for (let i = 0; i < 4; i++) {
        const x = s * (0.634 + i * 0.277)
        p.oval([x, 0.983, 0.774], [0.132, 0.114, 0.122], i % 2 ? 0xec7c43 : 0xffb138, 0, 0, 11)
        p.stroke(
          [
            [x, 1.078, 0.774],
            [x + 0.017, 1.148, 0.754],
          ],
          0.018,
          0x49634a,
          6,
        )
      }
    } else if (j === 2) {
      for (let i = 0; i < 5; i++) {
        const y = 0.94 + 0.078 * i
        p.box([s * 1.07, y, 0.614], [0.73, 0.076, 0.477], i % 2 ? 0x365171 : 0x9b3a32)
        p.box([s * 1.07, y, 0.865], [0.715, 0.044, 0.013], cream)
        p.box([s * 1.285, y, 0.882], [0.023, 0.078, 0.021], brass)
      }
      for (let i = 0; i < 3; i++) {
        const y = 1.366 + (i === 2 ? 0.12 : 0),
          z = 0.55 + (i === 1 ? 0.156 : 0)
        p.stroke(
          [
            [s * 0.786, y, z],
            [s * 1.489, y, z],
          ],
          0.076,
          cream,
          10,
        )
        for (const a of [0.75, 1.497])
          p.stroke(
            [
              [s * (a - 0.035), y, z],
              [s * (a + 0.035), y, z],
            ],
            0.086,
            wood,
            10,
          )
        p.stroke(
          [
            [s * 1.065, y, z],
            [s * 1.144, y, z],
          ],
          0.084,
          0xa52b2b,
          10,
        )
      }
    } else {
      for (let i = 0; i < 3; i++)
        paper(p, lights, s * (0.43 + i * 0.56), 1.285, 0.585, 0.192, [red, amber, aqua][i])
    }
  }
}

export function counter(parent, stall, index) {
  const p = new Paint(),
    lights = []
  const j = stall ? index : 3
  const silk = silks[j]
  // Silk canopy, scalloped valance and a narrow band of gold thread.
  for (let i = 0; i < 13; i++) {
    const x = -2.08 + i * 0.32
    const color = i % 2 ? tint(silk, 1.16) : silk
    p.face(
      [x, 3.18, -0.333],
      [x + 0.32, 3.18, -0.333],
      [x + 0.32, 2.96, 1.255],
      [x, 2.96, 1.255],
      color,
    )
    p.box([x + 0.16, 2.84, 1.26], [0.321, 0.256, 0.031], color)
    p.oval([x + 0.16, 2.73, 1.26], [0.16, 0.129, 0.022], color, 0, 0, 10)
    p.box([x + 0.16, 2.76, 1.284], [0.32, 0.016, 0.013], brass)
  }
  p.box([0, 2.994, 1.25], [4.29, 0.061, 0.067], brass)
  p.box([0, 0.47, 0.615], [3.79, 0.724, 0.553], wood)
  p.box([0, 0.812, 0.615], [3.984, 0.114, 0.729], black)
  p.box([0, 0.844, 0.615], [4, 0.048, 0.752], lacquer)
  p.box([0, 0.661, 0.919], [3.757, 0.031, 0.053], brass)
  p.box([0, 0.508, 0.947], [1.225, 0.718, 0.046], silk)
  p.box([0, 0.862, 0.634], [1.225, 0.031, 0.66], silk)
  for (const s of [-1, 1]) {
    p.box([s * 0.537, 0.49, 0.972], [0.021, 0.68, 0.008], brass)
    p.box([s * 1.774, 0.405, 0.915], [0.122, 0.764, 0.067], lacquer)
    const x = s * 1.638
    paper(p, lights, x, 2.088, 1.12, 0.28, hues[j], 1.24)
    p.stroke(
      [
        [x, 2.376, 1.122],
        [x, 2.93, 1.122],
      ],
      0.014,
      brass,
    )
    p.box([s * 1.496, 1.88, -0.291], [0.047, 1.73, 0.035], brass)
    fan(p, s * 1.06, 1.58, -0.52, 0.73, s === 1 ? silk : 0xa2493e)
  }
  sign(parent, stall?.mark ?? '燈', 0, 0.51, 0.991, 0.44, 0.453)
  const side = stall?.side ?? 1
  if (stall) {
    sign(parent, stall.board, side * 1.08, 2.048, 1.209, 0.382, 1.042, side * 0.231, true, true)
    p.stroke(
      [
        [side * 1.08, 2.437, 1.207],
        [side * 1.08, 2.76, 1.207],
      ],
      0.009,
      brass,
    )
  }
  wares(p, lights, j)
  p.mesh(parent)
  halos(parent, lights)
  shadow(parent, 0, 0.015, 0.643, 4.32, 1.63)
  if (!stall) return
  const merchant = fox(parent, stall.key)
  merchant.root.position.z = -0.023
  const charm = group(parent, -0.626 * side, 1.57, 0.689)
  const q = new Paint()
  if (j === 0) {
    q.oval([0, 0, 0], [0.149, 0.149, 0.149], 0xffeda2, 0, 1, 19)
    halos(charm, [[0, 0, 0, 0.99, [0.56, 0.293, 0.08]]])
  } else if (j === 1) {
    for (const s of [-1, 1]) {
      q.face(
        [0, 0, 0.09],
        [s * 0.221, 0.12, 0.078],
        [s * 0.176, 0.03, -0.103],
        [0, 0, -0.08],
        s === 1 ? 0x74ffe4 : 0x68baf9,
        1,
      )
      q.face([0, 0, 0], [s * 0.079, 0.04, -0.222], [0, 0, -0.117], null, 0xffdb91, 1)
    }
  } else {
    q.oval([0, 0, 0], [0.107, 0.135, 0.115], 0xd8ad5e)
    q.pot(
      [0, -0.149, 0],
      [
        [0, 0.14],
        [0.068, 0.095],
      ],
      brass,
      12,
    )
    q.oval([0, -0.158, 0], [0.027, 0.032, 0.028], 0xffd466, 0, 1)
  }
  q.mesh(charm)
  return {
    merchant,
    animate(t, yaw, busy, voice) {
      merchant.animate(t + j, yaw, busy, voice)
      charm.position.y = 1.497 + 0.085 * sin(t * 2 + j) + busy * 0.097
      charm.rotation.y = t * 0.9
      charm.rotation.z = 0.147 * sin(t * 2.41)
    },
  }
}

export function parasol(parent) {
  const p = new Paint()
  const root = group(parent, 0.298, 0.878, 0)
  root.rotation.z = -0.196
  p.stroke(
    [
      [0, 0, 0],
      [0, 1.885, 0],
    ],
    0.028,
    0xa85e3a,
  )
  for (let i = 0; i < 20; i++) {
    const edge = (j, r) => [r * sin((tau * j) / 20), 1.786 - 0.38 * r, r * cos((tau * j) / 20)]
    p.face(edge(i, 0), edge(i, 0.998), edge(i + 1, 0.998), null, i % 2 ? 0xe95339 : 0xd7352c)
    p.stroke([edge(i, 0), edge(i, 1.03)], 0.012, 0xf5ad59, 4)
    p.stroke([edge(i, 0.916), edge(i + 1, 0.916)], 0.013, cream, 4)
  }
  p.oval([0, 1.817, 0], [0.095, 0.083, 0.095], brass)
  p.mesh(root)
}
