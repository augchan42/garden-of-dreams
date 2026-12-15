import * as T from 'three'
import { camera } from '../render.js'
import { Paint, group, halos, shadow } from './art.js'
import { paper, amber, red, aqua } from './lanterns.js'
import { redPanda } from './panda.js'
import { fox } from './fox.js'
import { brass, wood, black, lacquer, roof, railing, sign } from './buildings.js'
import { stage, teaHeight, teaZ } from './trades.js'
import { concertLength } from './score.js'

const { sin, cos } = Math
const porcelain = 0xf1d9ab,
  jade = 0x168383

// Flatten the actual animated meshes onto silk. Each of the nine casts has
// one solo, in three groups of three matching the merchant phrases.
function screen(root, artist) {
  const parts = []
  const shade = new T.MeshBasicMaterial({
    color: new T.Color(0.232, 0.094, 0.161),
    side: T.DoubleSide,
  })
  artist.root.traverse((obj) => {
    if (!obj.isMesh || obj.material.transparent) return
    const casts = new T.InstancedMesh(obj.geometry, shade, 9)
    casts.frustumCulled = false
    root.add(casts)
    parts.push({ obj, casts })
  })
  const inverse = new T.Matrix4(),
    scale = new T.Matrix4(),
    m = new T.Matrix4(),
    rel = new T.Matrix4()
  return (t, age) => {
    const span = Math.min(1, camera.aspect * Math.tan((camera.fov * Math.PI) / 360) * 1.59)
    artist.root.updateWorldMatrix(true, true)
    inverse.copy(artist.root.matrixWorld).invert()
    for (const { obj, casts } of parts) {
      rel.multiplyMatrices(inverse, obj.matrixWorld)
      for (let i = 0; i < 9; i++) {
        const j = i - 4,
          beat =
            age >= 0 && age < concertLength
              ? Math.max(0, 1 - Math.abs((age * 3) / 5 - i - 0.45))
              : 0
        const swing = sin(t * 2.26 + i * 0.94)
        const h = (0.51 + 0.079 * beat) * span
        scale.makeScale(h, h, 0.015)
        m.makeRotationZ(0.09 * swing + 0.21 * beat)
        m.setPosition(
          j * 0.884 * span,
          1.252 +
            0.31 * (1 - span) +
            1.35 * (1 - (j / 4) ** 2) +
            beat * 0.179 +
            0.07 * cos(t * 1.73 + i),
          -1.38,
        )
        m.multiply(scale).multiply(rel)
        casts.setMatrixAt(i, m)
      }
      casts.instanceMatrix.needsUpdate = true
    }
  }
}

export function theatre(parent) {
  const root = group(parent, 0, 0, stage.z)
  const p = new Paint(),
    lights = []
  p.box([0, 0.17, 0], [9.89, 0.34, 3.78], wood)
  for (let i = 0; i < 3; i++) {
    p.box([0, 0.055 + i * 0.103, 2.44 - i * 0.267], [5.49 - 0.43 * i, 0.114, 0.443], lacquer)
    p.box([0, 0.103 + i * 0.103, 2.669 - i * 0.267], [5.49 - 0.43 * i, 0.026, 0.034], brass)
  }
  p.box([0, 0.343, 0], [4.13, 0.015, 2.67], 0x942739)
  for (const s of [-1, 1]) {
    p.box([0, 0.36, s * 1.24], [4.01, 0.012, 0.044], brass)
    p.box([s * 1.982, 0.36, 0], [0.046, 0.012, 2.49], brass)
    p.stroke(
      [
        [s * 4.49, 0.31, 0.804],
        [s * 4.49, 4.83, 0.804],
      ],
      0.17,
      lacquer,
      11,
    )
    p.box([s * 4.49, 4.317, 0.804], [0.76, 0.25, 0.41], brass)
    for (let i = 0; i < 3; i++)
      paper(p, lights, s * 4.505, 3.718 - 1.088 * i, 1.15, 0.347, red, 1.1)
    for (let i = 0; i < 2; i++)
      paper(p, lights, s * (2.29 + i * 0.935), 0.805, 0.743, 0.279, i ? aqua : amber)
  }
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.884
    p.box([x, 2.42, -1.472], [0.891, 4.14, 0.092], i % 2 ? 0xffb14e : 0xffcb72, 1)
    for (const s of [-1, 1]) {
      p.box([x + s * 0.431, 2.42, -1.411], [0.022, 4.24, 0.036], wood)
      p.box([x + s * 0.384, 2.42, -1.411], [0.009, 4.24, 0.036], lacquer)
    }
    p.box([x, 0.596, -1.372], [0.878, 0.46, 0.122], wood)
    for (const y of [0.852, 4.18]) p.box([x, y, -1.401], [0.91, 0.04, 0.041], wood)
  }
  roof(p, 0, 4.84, -0.045, 5.338, 2.174, 1.2)
  p.mesh(root)
  halos(root, lights)
  sign(root, '九影臺', 0, 4.491, 1.89, 1.66, 0.48, 0, false)
  const artist = fox(root, 'shadows')
  artist.root.position.y = 0.362
  artist.root.scale.setScalar(1.066)
  const silhouettes = screen(root, artist)
  return (t, age, voice) => {
    const playing = age >= 0 && age < concertLength
    artist.animate(t, 0.08 * sin(t * 2.3), playing ? 1 : 0, voice)
    artist.root.rotation.y = sin(t * (playing ? 2.19 : 0.89)) * (playing ? 0.24 : 0.1)
    silhouettes(t, age)
  }
}

function cup(p, x, z, full) {
  p.pot(
    [x, 0.831, z],
    [
      [0, 0.055],
      [0.03, 0.067],
      [0.109, 0.115],
      [0.119, 0.114],
      [0.12, 0.102],
      [0.043, 0.059],
      [0.033, 0],
    ],
    porcelain,
  )
  p.pot(
    [x, 0.928, z],
    [
      [0, 0.112],
      [0.012, 0.118],
    ],
    jade,
  )
  if (full) p.oval([x, 0.925, z], [0.096, 0.012, 0.096], 0xae5821)
}

export function teahouse(parent) {
  const root = group(parent, 0, teaHeight, teaZ)
  const p = new Paint(),
    lights = []
  p.box([0, -0.192, 0], [8, 0.36, 7.36], black)
  for (let i = 0; i < 18; i++)
    p.box([0, -0.027, (i - 8.5) * 0.399], [7.947, 0.058, 0.389], i % 2 ? wood : 0x603332)
  p.box([0, -0.224, 0], [8.13, 0.096, 7.47], brass)
  for (let i = 0; i < 4; i++) {
    p.box(
      [0, -0.524 - 0.169 * i, 0],
      [7.134 - i * 0.748, 0.181, 6.52 - i * 0.56],
      i % 2 ? lacquer : black,
    )
  }
  for (const s of [-1, 1]) {
    for (let j = -1; j <= 1; j++) {
      const z = j * 2.79
      p.stroke(
        [
          [s * 3.111, 0.025, z],
          [s * 3.111, 3.91, z],
        ],
        0.147,
        lacquer,
        12,
      )
      p.box([s * 3.111, 3.23, z], [0.857, 0.164, 0.424], jade)
      for (const y of [0.152, 0.808, 3.02, 3.37])
        p.stroke(
          [
            [s * 3.111, y, z],
            [s * 3.111, y + 0.093, z],
          ],
          0.159,
          brass,
          10,
        )
      paper(p, lights, s * 3.117, 2.612, z + 0.329, 0.338, red, 1.37)
      paper(p, lights, s * 3.489, -1.094, z + 0.4, 0.49, amber, 1.18)
    }
    railing(p, 2.74 * s, 0, 3.366, 2.4)
    p.box([s * 3.764, 0.52, 0], [0.086, 0.127, 6.67], lacquer)
    for (let j = -8; j <= 8; j++) p.box([s * 3.764, 0.25, j * 0.407], [0.081, 0.6, 0.081], wood)
  }
  railing(p, 0, 0, -3.36, 7.847)
  for (let i = -2; i <= 2; i++) {
    paper(p, lights, i * 0.99, 2.84, -2.738, 0.249, i % 2 ? red : amber)
    p.stroke(
      [
        [i * 0.99, 3, -2.738],
        [i * 0.99, 3.78, -2.738],
      ],
      0.016,
      brass,
    )
  }
  roof(p, 0, 3.81, 0, 4.663, 4.278, 1.96)
  sign(root, '雲上茶樓', 0, 3.28, 3.722, 2.494, 0.626, 0, false)
  // Two places are set. The little guest reaches the table via the stool.
  p.box([0, 0.755, 0], [2.622, 0.128, 1.111], 0x532130)
  p.box([0, 0.782, 0], [2.666, 0.035, 1.143], brass)
  p.box([0, 0.827, 0], [1.588, 0.022, 0.724], 0x6f2928)
  for (const s of [-1, 1]) {
    for (const j of [-1, 1]) p.box([s * 1.148, 0.368, j * 0.424], [0.092, 0.715, 0.108], wood)
    paper(p, lights, s * 1.671, 0.306, 0.136, 0.168, amber)
  }
  const pot = new Paint()
  pot.oval([-0.125, 1.043, -0.124], [0.25, 0.209, 0.227], jade)
  pot.pot(
    [-0.125, 1.226, -0.124],
    [
      [0, 0.175],
      [0.042, 0.089],
      [0.058, 0.024],
    ],
    porcelain,
  )
  pot.oval([-0.125, 1.303, -0.124], [0.041, 0.039, 0.045], brass)
  pot.stroke(
    [
      [-0.32, 1.136, -0.124],
      [-0.479, 1.183, -0.124],
      [-0.54, 1.075, -0.124],
      [-0.482, 0.967, -0.124],
      [-0.31, 0.966, -0.124],
    ],
    0.027,
    jade,
  )
  pot.stroke(
    [
      [0.02, 1.018, -0.111, 0.103],
      [0.18, 1.086, -0.092, 0.065],
      [0.262, 1.194, -0.086, 0.041],
      [0.318, 1.203, -0.081, 0.049],
    ],
    0,
    jade,
    11,
  )
  const kettle = pot.mesh(root)
  kettle.geometry.translate(0.125, -1.043, 0.124)
  const streamPaint = new Paint()
  streamPaint.stroke(
    [
      [0, 0, 0, 0.017],
      [0, 1, 0, 0.011],
    ],
    0,
    0xffc062,
    8,
    1,
  )
  const stream = streamPaint.mesh(root)
  cup(p, -0.489, 0.196, true)
  cup(p, 0.488, 0.196, false)
  p.mesh(root)
  shadow(root, 0, 0.011, 0, 3.36, 2.17)
  const liquid = new Paint()
  liquid.oval([0.488, 0.924, 0.196], [0.096, 0.017, 0.096], 0xb96320)
  const tea = liquid.mesh(root)
  const keeper = redPanda(root)
  keeper.root.position.set(-0.683, 0.025, -0.937)
  const handle = new T.Vector3()
  halos(root, lights)
  const wisps = []
  for (let i = 0; i < 11; i++)
    wisps.push([0.032 * sin(i), i * 0.039, 0.02 * cos(i), 0.188, [0.092, 0.087, 0.085]])
  const steam = halos(root, wisps)
  return (t, age, voice) => {
    const poured = age >= 1.31
    const amount =
      T.MathUtils.smoothstep(age, 0, 0.89) * (1 - T.MathUtils.smoothstep(age, 2.03, 2.91))
    kettle.rotation.z = -0.755 * amount
    kettle.position.set(-0.125 + 0.179 * amount, 1.043 + 0.377 * amount, -0.124 + 0.277 * amount)
    const lip = kettle.localToWorld(new T.Vector3(0.443, 0.16, 0.043))
    stream.visible = age > 0.87 && age < 2.056
    stream.position.set(0.488, 0.913, 0.196)
    stream.scale.y = lip.y - teaHeight - 0.913
    tea.visible = poured
    keeper.animate(t, amount, kettle.localToWorld(handle.set(-0.356, 0.036, 0)), voice)
    steam.position.set((poured ? 0.488 : -0.489) + 0.033 * sin(t * 3), 0.96, 0.196)
    steam.rotation.z = 0.129 * sin(t * 2.9)
  }
}
