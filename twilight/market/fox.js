import { talkingMouth } from '../carving.js'
import { Paint, group, shadow, tau } from './art.js'

const { sin, cos } = Math
const cream = 0xffebc7,
  soot = 0x281832,
  gold = 0xffc464,
  vermilion = 0xc6362d,
  darkWood = 0x652433
const coats = {
  moon: [0xeb642e, 0x942d2b, 0x28606b, 0xf3bb63],
  dream: [0xc2e7ef, 0x5188a9, 0x395185, 0x75dcde],
  memory: [0xad7060, 0x613c4d, 0x582d50, 0xe3b96c],
  shadows: [0xf7c989, 0xca5844, 0xb12740, 0xfcce81],
  guest: [0xe59045, 0x843525, 0x8b354a, 0xb0e0c4],
  child: [0xffb460, 0xc05732, 0x228483, 0xffbf57],
}
function blossom(p, x, y, z, size) {
  for (let i = 0; i < 5; i++) {
    const a = (tau * i) / 5
    p.oval(
      [x + sin(a) * size * 0.59, y + cos(a) * size * 0.59, z],
      [size * 0.4, size * 0.57, size * 0.22],
      i % 2 ? 0xf95567 : 0xea364f,
      -a,
      0,
      8,
    )
  }
  p.oval([x, y, z + size * 0.23], [size * 0.31, size * 0.31, size * 0.2], gold, 0, 1, 8)
}

function face(parent, role) {
  const [fur, dark, coat, trim] = coats[role]
  const elder = role === 'memory',
    player = role === 'shadows'
  const head = group(parent, 0, 1.55, 0)
  const p = new Paint()
  const eyes = []
  const base = [
    [-0.32, 0.04, 0.06, 0, 0.12],
    [-0.26, 0.24, 0.19, 0, 0.08],
    [-0.13, 0.43, 0.32],
    [0.04, 0.426, 0.343],
    [0.21, 0.35, 0.284],
    [0.31, 0.23, 0.2],
    [0.355, 0.03, 0.025],
  ]
  p.pot([0, 0, 0], base, fur, 24)
  for (const s of [-1, 1]) {
    // Ears have a dark tip, a recessed pink centre and a tuft of pale fur.
    const earProfile = [
      [0.116, 0.176, 0.117, 0.259 * s],
      [0.277, 0.176, 0.113, 0.29 * s],
      [0.446, 0.127, 0.086, 0.35 * s],
      [0.59, 0.076, 0.047, 0.405 * s],
      [0.72, 0.012, 0.01, 0.462 * s],
    ]
    p.pot([0, 0, -0.021], earProfile, (j) => (j > 2 ? dark : fur), 13)
    p.pot(
      [0, 0, 0.029],
      [
        [0.218, 0.107, 0.078, 0.283 * s],
        [0.327, 0.125, 0.069, 0.316 * s],
        [0.475, 0.069, 0.044, 0.365 * s],
        [0.613, 0.004, 0.008, 0.423 * s],
      ],
      0xcf5e61,
      10,
    )
    for (let j = 0; j < 3; j++) {
      p.stroke(
        [
          [(0.235 + j * 0.053) * s, 0.212, 0.113, 0.059],
          [(0.286 + j * 0.054) * s, 0.393 - j * 0.021, 0.092, 0.002],
        ],
        0,
        cream,
        7,
      )
    }
    // Pointed whisker pads run back into the ears.
    p.oval([s * 0.256, -0.174, 0.156], [0.219, 0.117, 0.155], cream, s * 0.35, 0, 15)
    for (let i = 0; i < 3; i++) {
      p.stroke(
        [
          [s * 0.279, -0.19 + i * 0.071, 0.103, 0.117],
          [s * 0.423, -0.204 + i * 0.096, 0.102, 0.063],
          [s * (0.512 + i * 0.026), -0.18 + i * 0.121, 0.086, 0.002],
        ],
        0,
        i === 2 ? fur : cream,
        9,
      )
    }
    const eye = group(head, s * 0.188, -0.011, 0.305)
    eye.rotation.y = s * 0.33
    const e = new Paint()
    e.oval([0, 0, 0], [0.081, 0.09, 0.029], soot, s * 0.26, 2, 16)
    e.oval([0, -0.008, 0.019], [0.057, 0.069, 0.024], role === 'dream' ? 0x259b9f : 0xb96022, 0, 2)
    e.oval([0, 0.004, 0.033], [0.04, 0.066, 0.014], 0x150f23, 0, 2)
    e.oval([-0.017, 0.036, 0.048], [0.016, 0.018, 0.005], 0xfff9e9, 0, 2, 9)
    e.oval([0.023, -0.041, 0.042], [0.011, 0.008, 0.005], 0xffde8e, 0, 2, 8)
    e.stroke(
      [
        [-s * 0.068, 0.013, 0.018, 0.002],
        [0, 0.087, 0.015, 0.014],
        [s * 0.069, 0.059, 0.011, 0.011],
        [s * 0.109, 0.079, 0.01, 0.002],
      ],
      0,
      soot,
      6,
      2,
    )
    e.mesh(eye)
    eyes.push(eye)
    p.oval(
      [s * 0.19, 0.141, 0.278],
      [elder ? 0.11 : 0.061, elder ? 0.044 : 0.022, 0.019],
      cream,
      s * (elder ? 0.18 : -0.22),
    )
    p.oval(
      [s * 0.298, -0.098, 0.309],
      [0.066, 0.031, 0.009],
      role === 'dream' ? 0xf09fa2 : 0xe98b64,
      s * 0.21,
      0,
      11,
    )
    for (let j = 0; j < 2; j++) {
      p.stroke(
        [
          [s * 0.265, -0.157 - j * 0.048, 0.317, 0.006],
          [s * 0.415, -0.136 - j * 0.056, 0.324, 0.004],
          [s * 0.566, -0.099 - j * 0.085, 0.348, 0.0006],
        ],
        0,
        elder ? cream : 0x6b3336,
        5,
      )
    }
    if (elder) {
      const ring = []
      for (let j = 0; j <= 22; j++)
        ring.push([
          s * 0.186 + 0.126 * sin((tau * j) / 22),
          -0.033 + 0.115 * cos((tau * j) / 22),
          0.371 - s * 0.028 * sin((tau * j) / 22),
        ])
      p.stroke(ring, 0.01, gold)
      p.stroke(
        [
          [s * 0.301, -0.02, 0.346],
          [s * 0.425, 0.022, 0.09],
        ],
        0.008,
        0x49222a,
      )
      p.stroke(
        [
          [s * 0.029, -0.168, 0.424, 0.038],
          [s * 0.157, -0.21, 0.404, 0.047],
          [s * 0.227, -0.247, 0.389, 0.033],
          [s * 0.271, -0.351, 0.337, 0.002],
        ],
        0,
        cream,
      )
    }
  }
  p.oval([0, -0.166, 0.287], [0.214, 0.135, 0.143], cream, 0)
  p.oval([0, -0.091, 0.315], [0.117, 0.083, 0.105], fur, 0)
  p.pot(
    [0, -0.125, 0.425],
    [
      [-0.044, 0.007],
      [-0.003, 0.068, 0.043],
      [0.026, 0.062, 0.03],
      [0.034, 0.015],
    ],
    soot,
    14,
    2,
  )
  p.oval([-0.018, -0.105, 0.46], [0.021, 0.006, 0.004], 0xf9dcbc, 0.16, 2, 8)
  for (const s of [-1, 1])
    p.stroke(
      [
        [0, -0.17, 0.431],
        [s * 0.035, -0.199, 0.428],
        [s * 0.066, -0.199, 0.42],
        [s * 0.102, -0.179, 0.412, 0.002],
      ],
      0.006,
      0x5b2b2e,
    )
  if (elder) {
    p.stroke(
      [
        [-0.061, -0.034, 0.393],
        [0, -0.005, 0.402],
        [0.061, -0.034, 0.393],
      ],
      0.011,
      gold,
    )
    p.stroke(
      [
        [0, -0.255, 0.321, 0.11],
        [0, -0.397, 0.356, 0.083],
        [0.043, -0.558, 0.402, 0.002],
      ],
      0,
      cream,
      12,
    )
    p.pot(
      [0, 0.247, 0],
      [
        [0, 0.33, 0.25],
        [0.06, 0.298, 0.22],
        [0.121, 0.24, 0.18],
        [0.183, 0.005],
      ],
      soot,
    )
    p.pot(
      [0, 0.251, 0],
      [
        [0, 0.336, 0.255],
        [0.027, 0.322, 0.248],
      ],
      trim,
    )
    p.oval([0, 0.432, 0], [0.056, 0.048, 0.057], 0xe75336, 0)
  } else {
    p.oval([0, 0.163, 0.306], [0.023, 0.052, 0.011], role === 'dream' ? coat : vermilion, 0)
    for (const s of [-1, 1])
      p.oval(
        [s * 0.045, 0.169, 0.302],
        [0.011, 0.027, 0.012],
        role === 'dream' ? coat : vermilion,
        -s * 0.6,
      )
  }
  if (role === 'moon' || player) {
    const s = player ? -1 : 1
    blossom(p, s * 0.338, 0.192, 0.223, 0.112)
    p.stroke(
      [
        [s * 0.386, 0.14, 0.252],
        [s * 0.461, -0.011, 0.22],
        [s * 0.469, -0.235, 0.24],
      ],
      0.007,
      gold,
    )
    for (const y of [-0.051, -0.111, -0.195])
      p.oval([s * 0.467, y, 0.236], [0.023, 0.026, 0.025], trim, 0, 1, 8)
    p.stroke(
      [
        [s * 0.47, -0.212, 0.235, 0.019],
        [s * 0.476, -0.353, 0.24, 0.038],
      ],
      0,
      vermilion,
    )
  }
  if (player) {
    p.oval([0, 0.383, -0.112], [0.201, 0.241, 0.196], soot, 0)
    p.oval([0, 0.272, -0.051], [0.294, 0.147, 0.242], 0x38203a, 0)
    p.stroke(
      [
        [-0.346, 0.4, 0.025],
        [0.272, 0.54, -0.068],
      ],
      0.013,
      gold,
    )
    blossom(p, 0.249, 0.518, -0.04, 0.1)
    p.oval([0, 0.33, 0.197], [0.058, 0.075, 0.026], gold, 0)
    p.oval([0, 0.33, 0.219], [0.036, 0.051, 0.018], 0x3aded8, 0, 1)
  }
  if (role === 'dream') {
    p.stroke(
      [
        [-0.17, 0.278, 0.161, 0.061],
        [-0.074, 0.379, 0.19, 0.075],
        [0.128, 0.451, 0.19, 0.002],
      ],
      0,
      fur,
    )
    p.stroke(
      [
        [-0.16, 0.312, 0.144, 0.039],
        [-0.024, 0.432, 0.119, 0.003],
      ],
      0,
      cream,
    )
  }
  p.mesh(head)
  return { head, eyes }
}

function robe(root, role) {
  const [, dark, color, trim] = coats[role]
  const p = new Paint()
  p.pot(
    [0, 0, 0],
    [
      [0.065, 0.39, 0.304],
      [0.267, 0.335, 0.26],
      [0.75, 0.231, 0.19],
      [1.105, 0.342, 0.229],
      [1.229, 0.269, 0.194],
      [1.33, 0.155, 0.127],
    ],
    color,
    22,
  )
  for (const y of [0.09, 0.154])
    p.pot(
      [0, y, 0],
      [
        [0, 0.395 - (y - 0.09) * 0.3, 0.306 - (y - 0.09) * 0.2],
        [0.026, 0.39 - (y - 0.09) * 0.3, 0.303 - (y - 0.09) * 0.2],
      ],
      trim,
      22,
    )
  for (const s of [-1, 1]) {
    const h = s === 1 ? 0 : 0.082
    p.stroke(
      [
        [s * 0.19, 1.245, 0.114, 0.072],
        [s * 0.106, 1.095, 0.202, 0.047],
        [-s * 0.115, 0.86 + h, 0.197, 0.038],
      ],
      0,
      cream,
      8,
    )
    p.stroke(
      [
        [s * 0.247, 1.18, 0.149],
        [s * 0.161, 1.057, 0.194],
        [-s * 0.064, 0.833 + h, 0.21],
      ],
      0.014,
      trim,
    )
  }
  p.pot(
    [0, 0.708, 0],
    [
      [0, 0.262, 0.21],
      [0.057, 0.265, 0.209],
      [0.144, 0.29, 0.223],
    ],
    dark,
    22,
  )
  p.pot(
    [0, 0.761, 0],
    [
      [0, 0.277, 0.219],
      [0.041, 0.284, 0.222],
    ],
    trim,
    22,
  )
  p.oval([0, 0.78, 0.224], [0.064, 0.059, 0.035], gold, 0)
  p.oval([0, 0.78, 0.25], [0.042, 0.039, 0.017], 0x54c6c8, 0, 1)
  for (let i = 0; i < 11; i++) {
    const a = (tau * i) / 11
    p.stroke(
      [
        [0.266 * cos(a), 0.62, 0.209 * sin(a)],
        [0.368 * cos(a), 0.197, 0.29 * sin(a)],
      ],
      0.008,
      i % 2 ? trim : dark,
      5,
    )
  }
  for (const s of [-1, 1]) {
    p.oval([s * 0.182, 0.068, 0.079], [0.103, 0.071, 0.155], soot, 0, 0, 9)
    p.stroke(
      [
        [s * 0.23, 1.112, 0.017, 0.148],
        [s * 0.356, 1.018, 0.105, 0.15],
        [s * 0.324, 0.9, 0.261, 0.184],
      ],
      0,
      color,
      12,
    )
    p.oval([s * 0.32, 0.888, 0.258], [0.183, 0.219, 0.139], color, 0)
    p.oval([s * 0.31, 0.946, 0.335], [0.164, 0.145, 0.089], trim, 0)
    if (role !== 'shadows' || s === 1)
      p.oval([s * 0.302, 0.956, 0.359], [0.126, 0.113, 0.092], cream, 0)
  }
  p.mesh(root)
}

function pipa(root) {
  const body = group(root, -0.115, 0.753, 0.402)
  body.rotation.z = -0.472
  const p = new Paint()
  const shape = [
    [-0.286, 0.025, 0.023],
    [-0.252, 0.122, 0.045],
    [-0.179, 0.19, 0.082],
    [-0.07, 0.215, 0.093],
    [0.056, 0.186, 0.082],
    [0.19, 0.119, 0.061],
    [0.32, 0.048, 0.024],
  ]
  p.pot([0, 0, 0], shape, 0x823529, 23)
  p.pot(
    [0, 0, 0.086],
    shape.map(([h, r]) => [h * 0.94, r * 0.94, 0.023]),
    0xf6ba62,
    23,
  )
  p.box([0, 0.47, 0.055], [0.087, 0.571, 0.052], 0x652437)
  p.box([0, -0.108, 0.122], [0.172, 0.031, 0.033], soot)
  for (let j = 0; j < 10; j++) p.box([0, 0.159 + 0.052 * j, 0.091], [0.099, 0.015, 0.043], gold)
  for (let j = 0; j < 4; j++) {
    const x = (j - 1.5) * 0.015
    p.stroke(
      [
        [x, -0.096, 0.136],
        [x, 0.721, 0.116],
      ],
      0.0036,
      cream,
      5,
    )
    const s = j % 2 ? 1 : -1
    p.stroke(
      [
        [0, 0.666 + 0.049 * j, 0.064, 0.01],
        [0.112 * s, 0.676 + 0.049 * j, 0.064, 0.017],
      ],
      0,
      0x6e2e23,
    )
  }
  p.oval([0, 0.791, 0.041], [0.058, 0.102, 0.041], darkWood, 0)
  blossom(p, 0, 0.8, 0.085, 0.05)
  p.mesh(body)
  const hand = group(body, -0.16, 0.004, 0.174)
  const q = new Paint()
  q.stroke(
    [
      [-0.175, 0.02, -0.17, 0.107],
      [-0.067, 0.031, -0.032, 0.066],
      [0, 0, 0, 0.052],
    ],
    0,
    cream,
    10,
  )
  q.oval([0, 0, 0], [0.085, 0.061, 0.048], cream, 0)
  q.mesh(hand)
  return hand
}

export function fox(parent, role) {
  const root = group(parent)
  const [fur] = coats[role]
  const { head, eyes } = face(root, role)
  const mouth =
    role === 'guest' || role === 'child' ? null : talkingMouth(head, new Paint(), -0.19, 0.432)
  robe(root, role)
  const hand = role === 'shadows' ? pipa(root) : null
  const tail = group(root, 0, 0.252, -0.171)
  const p = new Paint()
  const s = role === 'dream' ? -1 : 1
  p.stroke(
    [
      [0, 0, 0, 0.072],
      [0.332 * s, 0.112, -0.218, 0.158],
      [0.633 * s, 0.41, -0.21, 0.229],
      [0.71 * s, 0.71, -0.145, 0.236],
      [0.664 * s, 0.926, -0.11, 0.158],
      [0.753 * s, 1.111, -0.063, 0.103],
      [0.943 * s, 1.239, 0.051, 0.004],
    ],
    0,
    (i) => (i >= 4 ? cream : fur),
    14,
  )
  p.mesh(tail)
  shadow(root, 0, 0.017, 0, 1.18, 0.87)
  return {
    root,
    animate(t, yaw = 0, busy = 0, voice = 0) {
      mouth?.(voice)
      const blink = Math.max(0.04, Math.min(1, Math.abs(((t + 1.12) % 3.78) - 1.9) * 12))
      for (const e of eyes) e.scale.y = blink
      head.rotation.y = yaw + 0.071 * sin(t * 0.93)
      head.rotation.z = 0.044 * sin(t * 1.23) + busy * 0.072
      head.rotation.x = 0.037 * sin(t * 1.53) + busy * 0.056 * sin(t * 5.03) - voice * 0.045
      head.position.y = 1.55 + 0.016 * sin(t * 2.8) + busy * 0.012 * sin(t * 6)
      tail.rotation.z = 0.14 * sin(t * 1.84) + 0.16 * busy * sin(t * 3)
      tail.rotation.y = 0.17 * cos(t * 1.6)
      if (hand) {
        hand.position.x = -0.116 + 0.086 * sin(t * (busy ? 15 : 3.2))
        hand.position.y = 0.014 + 0.026 * cos(t * 6.2)
      }
    },
  }
}
