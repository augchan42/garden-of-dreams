import * as T from 'three'
import { talkingMouth } from '../carving.js'
import { Paint, group } from './art.js'

const chestnut = 0xce4a23,
  cream = 0xffebc6,
  ebony = 0x332133,
  rust = 0x8f3021
const { sin, cos } = Math

// The keeper and a small apprentice on the balcony share the same markings.
export function redPanda(parent, apprentice = false) {
  const root = group(parent)
  const p = new Paint()
  const shirt = apprentice ? 0xb23534 : 0x206269
  p.pot(
    [0, 0, 0],
    [
      [0.138, 0.296, 0.268],
      [0.427, 0.361, 0.306],
      [0.73, 0.304, 0.229],
      [1.124, 0.332, 0.253],
      [1.344, 0.198, 0.217],
    ],
    shirt,
    18,
  )
  p.oval([0, 0.662, 0.229], [0.254, 0.472, 0.094], 0xf8c68b)
  for (const s of [-1, 1]) {
    p.oval([s * 0.173, 0.109, 0.037], [0.143, 0.113, 0.216], ebony)
    p.stroke(
      [
        [s * 0.213, 1.248, 0.067],
        [s * 0.163, 1.14, 0.238],
        [s * 0.105, 1.01, 0.293],
      ],
      0.033,
      cream,
    )
  }
  p.pot(
    [0, 0.678, 0],
    [
      [0, 0.329, 0.331],
      [0.099, 0.333, 0.326],
    ],
    rust,
  )
  p.oval([0, 0.727, 0.337], [0.063, 0.063, 0.018], 0xffc657)
  p.mesh(root)
  // Distinct bands all the way to the tip. Each pair of rings shares a colour.
  const tail = group(root, 0.175, 0.372, -0.214)
  const stripes = new Paint()
  const curve = []
  for (let i = 0; i <= 32; i++) {
    const u = i / 32
    const a = u * 2.56 - 1.15
    const r = 0.131 + 0.052 * sin(Math.PI * u) - 0.042 * u
    curve.push([0.862 * sin(a) + 0.804, 0.573 - 0.624 * cos(a) + 0.951 * u, 0.12 * sin(4 * u), r])
  }
  curve.push([1.67, 1.493, 0.12 * sin(4), 0.07], [1.676, 1.537, 0.12 * sin(4), 0.004])
  stripes.stroke(curve, 0, (i) => (Math.floor(i / 4) % 2 ? 0xf3a151 : 0xa73c27), 12)
  stripes.mesh(tail)
  const head = group(root, 0, 1.583, 0)
  const face = new Paint()
  face.oval([0, 0, 0], [0.477, 0.402, 0.381], chestnut, 0, 0, 22)
  face.oval([0, -0.155, 0.149], [0.438, 0.217, 0.272], cream, 0, 0, 22)
  const eyes = []
  for (const s of [-1, 1]) {
    face.oval([s * 0.373, 0.273, -0.033], [0.179, 0.226, 0.118], cream, -s * 0.635, 0, 16)
    face.oval([s * 0.392, 0.291, 0.016], [0.119, 0.152, 0.106], ebony, -s * 0.635)
    face.oval([s * 0.386, 0.249, 0.092], [0.085, 0.082, 0.058], 0xb25b59)
    face.oval([s * 0.326, -0.089, 0.209], [0.179, 0.166, 0.108], cream, s * 0.264)
    for (let j = 0; j < 3; j++) {
      face.stroke(
        [
          [s * 0.376, -0.146 + j * 0.081, 0.151, 0.089],
          [s * (0.476 + j * 0.021), -0.163 + j * 0.117, 0.133, 0.002],
        ],
        0,
        cream,
        8,
      )
    }
    face.oval([s * 0.227, -0.076, 0.327], [0.123, 0.187, 0.064], rust, s * 0.401, 0, 17)
    face.oval([s * 0.234, 0.16, 0.304], [0.113, 0.049, 0.033], cream, -s * 0.312)
    face.oval([s * 0.312, -0.117, 0.356], [0.045, 0.02, 0.013], 0xff875b, s * 0.34)
    const eye = group(head, s * 0.198, -0.02, 0.383)
    eye.rotation.y = s * 0.216
    const e = new Paint()
    e.oval([0, 0, 0], [0.066, 0.079, 0.036], 0x251525, 0, 2)
    e.oval([0, -0.035, 0.029], [0.04, 0.026, 0.009], 0x7a3322, 0, 2)
    e.oval([-0.021, 0.019, 0.033], [0.018, 0.021, 0.01], 0xfff4dc, 0, 2, 9)
    e.oval([0.021, -0.014, 0.034], [0.007, 0.007, 0.007], 0xffedcc, 0, 2, 8)
    e.mesh(eye)
    eyes.push(eye)
  }
  face.oval([0, -0.14, 0.368], [0.161, 0.121, 0.11], cream)
  face.oval([0, -0.09, 0.476], [0.078, 0.046, 0.039], ebony, 0, 2)
  face.oval([-0.026, -0.074, 0.508], [0.02, 0.007, 0.004], 0xffcfaa, 0, 2)
  face.stroke(
    [
      [-0.079, -0.162, 0.464, 0.002],
      [-0.039, -0.189, 0.469],
      [0, -0.176, 0.477],
      [0.039, -0.189, 0.469],
      [0.079, -0.162, 0.464, 0.002],
    ],
    0.009,
    ebony,
    6,
    2,
  )
  if (!apprentice) {
    face.oval([0, 0.366, -0.038], [0.228, 0.138, 0.176], 0x2c263a)
    face.pot(
      [0, 0.343, -0.038],
      [
        [0, 0.231, 0.186],
        [0.047, 0.231, 0.182],
      ],
      shirt,
    )
    face.oval([0, 0.509, -0.038], [0.059, 0.045, 0.048], 0xedac42)
  }
  face.mesh(head)
  const mouth = apprentice ? null : talkingMouth(head, new Paint(), -0.18, 0.475, 0.928)

  // Keep the front paw attached to the kettle handle through the pour.
  const arms = []
  for (const s of [-1, 1]) {
    const shoulder = new T.Vector3(s * 0.261, 1.066, 0.011)
    const wool = new Paint()
    wool.oval([0, 0, 0], [0.109, 0.109, 0.124], ebony)
    for (const j of [-1, 0, 1])
      wool.oval([j * 0.048, -0.013, 0.095], [0.024, 0.029, 0.025], 0x694046)
    const paw = wool.mesh(root)
    const sleeve = new Paint()
    sleeve.pot(
      [0, 0, 0],
      [
        [-0.5, 0.036],
        [-0.422, 0.121],
        [0.342, 0.123],
        [0.5, 0.102],
      ],
      (i) => (i === 3 ? ebony : shirt),
    )
    const arm = sleeve.mesh(root)
    arms.push({ shoulder, paw, arm })
  }
  const up = new T.Vector3(0, 1, 0),
    line = new T.Vector3()
  function animate(t, pour = 0, handle = null, voice = 0) {
    mouth?.(voice)
    const blink = Math.min(1, Math.max(0.043, Math.abs(((t + 1.74) % 4.49) - 2.16) * 12))
    for (const eye of eyes) eye.scale.y = blink
    head.position.y = 1.598 + 0.023 * sin(t * 2.149)
    head.rotation.set(
      0.023 + 0.139 * pour - 0.044 * voice,
      0.16 * sin(t * 0.894) + 0.12 * pour,
      0.081 * sin(t * 1.33),
    )
    tail.rotation.z = 0.113 * sin(t * 1.833) + 0.061 * cos(t * 3.3)
    tail.rotation.y = 0.174 * sin(t * 1.21)
    for (const [i, { shoulder, paw, arm }] of arms.entries()) {
      const s = i * 2 - 1
      if (i === 1 && handle) paw.position.copy(root.worldToLocal(handle))
      else if (i === 1)
        paw.position.set(0.482 + 0.093 * sin(5 * t), 1.371 + 0.05 * sin(t * 3), 0.387)
      else paw.position.set(s * 0.292, 0.936 + 0.026 * cos(t * 2.8), 0.398)
      line.subVectors(paw.position, shoulder)
      arm.position.lerpVectors(shoulder, paw.position, 0.5)
      arm.scale.y = line.length()
      arm.quaternion.setFromUnitVectors(up, line.normalize())
    }
  }
  return { root, animate }
}
