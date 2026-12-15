import * as T from 'three'
import { group, shadow, halos, tau } from '../carving.js'
import { Jade } from './depths.js'

const { sin, cos, PI } = Math
const red = 0xca2e25,
  coral = 0xfb6849,
  gold = 0xffbf4e,
  amber = 0xb45e1a,
  ivory = 0xffe8a6,
  lapis = 0x124163,
  teal = 0x08605f,
  moss = 0x7ac569,
  green = 0x51af74,
  dark = 0x260f26,
  black = 0x331936
const sides = [-1, 1]
export const players = [
  [-1.962, 1.045, -6.588],
  [1.962, 0.891, -6.588],
]
function turtle(root, coat, kind) {
  const p = new Jade()
  p.oval([0, 0.794, -0.163], [0.658, 0.779, 0.49], teal)
  p.oval([0, 0.813, -0.171], [0.609, 0.725, 0.525], 0x405939)
  // Raised scutes on the shell and an ivory plastron.
  for (let j = 0; j < 10; j++) {
    const a = (tau * j) / 10
    p.oval(
      [sin(a) * 0.49, 0.816 + cos(a) * 0.63, -0.282],
      [0.187, 0.194, 0.268],
      j % 2 ? 0x648443 : 0x86a742,
      -a,
      0,
      9,
    )
  }
  p.oval([0, 0.826, 0.042], [0.55, 0.677, 0.512], 0xd69d43)
  p.oval([0, 0.853, 0.094], [0.497, 0.603, 0.489], ivory)
  for (const s of sides) {
    p.oval([s * 0.326, 0.198, 0.19], [0.211, 0.189, 0.32], green)
    for (let j = 0; j < 3; j++)
      p.oval(
        [s * (0.219 + j * 0.103), 0.151, 0.482 - 0.022 * (j - 1) ** 2],
        [0.036, 0.043, 0.06],
        ivory,
        0,
        0,
        7,
      )
    p.stroke(
      [
        [s * 0.27, 1.22, 0.394, 0.161],
        [s * 0.055, 1.033, 0.54, 0.114],
        [s * -0.381, 0.799, 0.437, 0.067],
      ],
      0.103,
      coat,
    )
  }
  p.oval([0, 0.943, 0.574], [0.097, 0.097, 0.055], gold, 0, 3)
  p.rim([0, 1.208, 0.032], 0.393, 0.073, coat, 0, 26)
  p.mesh(root)
  const head = group(root, 0, 1.639, 0.102)
  const face = new Jade()
  face.oval([0, 0.026, 0.058], [0.563, 0.472, 0.519], moss, 0, 0, 26)
  face.oval([0, -0.09, 0.304], [0.527, 0.295, 0.415], 0x8ecc68, 0, 0, 24)
  face.oval([0, -0.218, 0.332], [0.456, 0.204, 0.379], ivory, 0, 0, 20)
  const eyes = []
  for (const s of sides) {
    const eye = group(head, s * 0.272, 0.067, 0.49, s * 0.25)
    const e = new Jade()
    e.oval([0, 0.005, 0], [0.115, 0.135, 0.088], 0xeae88e)
    e.oval([0, 0, 0.032], [0.094, 0.114, 0.085], dark, 0, 2)
    e.oval([-0.031, 0.045, 0.112], [0.031, 0.035, 0.018], 0xfffee6, 0, 1, 9)
    e.oval([0.029, -0.039, 0.111], [0.018, 0.014, 0.012], 0xffe3c8, 0, 2, 7)
    e.mesh(eye)
    eyes.push(eye)
    face.oval([s * 0.079, -0.014, 0.709], [0.019, 0.023, 0.014], 0x3d4520, 0, 2, 9)
    face.oval([s * 0.383, -0.105, 0.573], [0.076, 0.039, 0.029], 0xfc986b, s * 0.165, 0, 11)
    for (let i = 0; i < 3; i++)
      face.oval(
        [s * (0.407 + 0.046 * i), 0.176 - i * 0.046, 0.347 - i * 0.035],
        [0.035, 0.034, 0.03],
        0x479755,
        0,
        0,
        8,
      )
  }
  face.stroke(
    [
      [-0.225, -0.126, 0.664],
      [-0.139, -0.165, 0.693],
      [0, -0.189, 0.719],
      [0.139, -0.165, 0.693],
      [0.225, -0.126, 0.664],
    ],
    0.014,
    0x643126,
    6,
    2,
  )
  face.pot(
    [0, 0.414, 0.054],
    [
      [0, 0.362],
      [0.067, 0.387],
      [0.111, 0.314],
      [0.18, 0.242],
      [0.24, 0],
    ],
    coat,
    22,
  )
  face.rim([0, 0.468, 0.054], 0.362, 0.028, gold, 0, 20)
  face.oval([0, 0.678, 0.054], [0.084, 0.079, 0.084], gold, 0, 3)
  if (kind === 'qin' || kind === 'flute') {
    for (const s of sides) {
      face.oval([s * 0.46, 0.519, 0.042], [0.234, 0.092, 0.077], coat, s * 0.24)
      face.oval([s * 0.59, 0.538, 0.095], [0.044, 0.029, 0.013], gold, 0, 3)
    }
  }
  face.mesh(head)
  const arms = sides.map((s) => {
    const pivot = group(root, s * 0.454, 1.076, 0.237)
    const a = new Jade()
    a.oval([s * 0.076, -0.059, 0.236], [0.181, 0.173, 0.392], coat, -s * 0.27)
    a.oval([s * 0.034, -0.027, 0.552], [0.163, 0.141, 0.178], green)
    if (kind === 'drum' || (kind === 'bell' && s > 0)) {
      const end = s * (kind === 'bell' ? -0.033 : -0.328)
      a.stroke(
        [
          [s * 0.133, -0.183, 0.48],
          [end, 0.41, 1.088],
        ],
        kind === 'bell' ? 0.049 : 0.035,
        amber,
        8,
      )
      a.oval([end, 0.41, 1.088], [0.091, 0.117, 0.091], kind === 'bell' ? coral : ivory)
    }
    a.mesh(pivot)
    return pivot
  })
  shadow(root, 0, 0.005, 0, 1.8, 1.27)
  return (t, beat, pulse) => {
    head.rotation.x = 0.06 * sin(1.68 * t) + 0.161 * pulse
    head.rotation.z = 0.082 * sin(t * 2.4) + 0.048 * cos(beat * PI)
    const blink = Math.max(0.071, 1 - 10 * Math.max(0, sin(t * 1.682) - 0.906))
    for (const eye of eyes) eye.scale.y = blink
    for (const [i, arm] of arms.entries()) {
      if (kind === 'qin') {
        arm.rotation.y = (i ? -0.58 : 0.47) + 0.143 * sin(t * 2.81)
        arm.rotation.x = 0.234 + 0.076 * sin(beat * tau + i * PI)
      } else if (kind === 'flute') {
        arm.rotation.x = -0.638 + 0.022 * cos(beat * PI)
      } else if (kind === 'drum') {
        const alternate = (Math.floor(beat + 0.23) + i) % 2
        arm.rotation.x =
          0.035 + 0.097 * sin(beat * PI + i * PI) + (alternate ? 0.353 : 0.07) * pulse
      } else {
        arm.rotation.x = i ? -0.452 + 0.812 * pulse : 0.539
      }
    }
  }
}
function bell(parent) {
  const frame = new Jade()
  for (const s of sides) {
    frame.stroke(
      [
        [s * 0.747, 0.009, 0],
        [s * 0.747, 2.115, 0],
      ],
      0.071,
      red,
      9,
    )
    for (const y of [0.146, 1.84]) frame.rim([s * 0.747, y, 0], 0.117, 0.033, gold, 0, 10)
    frame.box([s * 0.748, 0.094, 0], [0.38, 0.168, 0.381], black)
    frame.oval([s * 0.748, 2.199, 0], [0.093, 0.113, 0.094], gold, 0, 3)
  }
  frame.stroke(
    [
      [-0.93, 2.184, 0, 0.036],
      [-0.74, 2.069, 0],
      [0, 2.049, 0],
      [0.74, 2.069, 0],
      [0.93, 2.184, 0, 0.036],
    ],
    0.079,
    black,
    8,
  )
  frame.arc([0, 1.87, 0], 0.126, 0.041, gold, 0, 16, 1.57)
  frame.mesh(parent)
  const p = new Jade()
  p.pot(
    [0, 0, 0],
    [
      [-1.331, 0.609],
      [-1.271, 0.608],
      [-1.106, 0.515],
      [-0.51, 0.432],
      [-0.336, 0.41],
      [-0.17, 0.322],
      [-0.062, 0.134],
      [-0.04, 0],
    ],
    0xd68d34,
    28,
  )
  for (const [h, r] of [
    [-1.294, 0.596],
    [-1.168, 0.544],
    [-1.039, 0.491],
    [-0.552, 0.444],
    [-0.361, 0.407],
    [-0.211, 0.352],
  ])
    p.rim([0, h, 0], r, 0.039, gold, 0, 28)
  for (let i = 0; i < 14; i++) {
    const a = (tau * i) / 14
    p.oval([sin(a) * 0.461, -0.723, cos(a) * 0.461], [0.04, 0.067, 0.042], 0x8f481e, 0, 0, 8)
    p.oval([sin(a) * 0.486, -0.919, cos(a) * 0.486], [0.048, 0.059, 0.049], gold, 0, 3, 8)
  }
  p.arc([0, -0.789, 0.451], 0.218, 0.026, 0xffd66b)
  p.oval([0, -0.793, 0.457], [0.169, 0.169, 0.073], teal)
  p.oval([0, -0.793, 0.51], [0.105, 0.105, 0.05], 0xffcd5b, 0, 3)
  p.oval([0, -1.346, 0], [0.111, 0.16, 0.111], gold)
  const b = p.mesh(parent)
  b.position.y = 1.875
  return (age) => (b.rotation.z = 0.312 * Math.exp(-age * 2.8) * sin(age * 12))
}
function drum(parent) {
  const p = new Jade()
  p.pot(
    [0, 0, 0],
    [
      [0, 0.468],
      [0.12, 0.396],
      [0.187, 0.266],
      [0.4, 0.336],
      [0.492, 0.546],
    ],
    black,
    20,
  )
  p.rim([0, 0.108, 0], 0.41, 0.032, gold)
  p.mesh(parent)
  const body = new Jade()
  body.pot(
    [0, 0, 0],
    [
      [-0.42, 0.573],
      [-0.267, 0.681],
      [0, 0.709],
      [0.267, 0.68],
      [0.419, 0.573],
    ],
    red,
    24,
  )
  for (const s of sides) {
    body.pot(
      [0, 0.424 * s, 0],
      [
        [0, 0.618],
        [0.038 * s, 0.59],
        [0.04 * s, 0],
      ],
      ivory,
      28,
    )
    body.rim([0, 0.412 * s, 0], 0.609, 0.041, black, 0, 24)
    body.rim([0, 0.285 * s, 0], 0.666, 0.026, gold, 0, 24)
    for (let i = 0; i < 24; i++) {
      const a = (tau * i) / 24
      body.oval([0.644 * sin(a), s * 0.337, 0.644 * cos(a)], [0.034, 0.034, 0.034], gold, 0, 3, 8)
    }
  }
  body.arc([0, 0, 0.702], 0.171, 0.035, gold)
  body.oval([0, 0, 0.708], [0.11, 0.11, 0.04], gold)
  const model = body.mesh(parent)
  model.position.y = 0.867
  model.rotation.x = 0.297
  return (age) => (model.scale.y = 1 - 0.121 * Math.exp(-age * 13) * sin(age * 21))
}

function zither(root) {
  const p = new Jade()
  for (const s of sides) {
    p.box([s * 0.565, 0.399, 0.863], [0.146, 0.771, 0.481], red)
    p.box([s * 0.64, 0.163, 0.863], [0.31, 0.074, 0.47], gold)
  }
  p.box([0, 0.735, 0.868], [1.58, 0.153, 0.627], 0x652437)
  p.box([0, 0.737, 1.19], [1.53, 0.031, 0.02], gold)
  for (const s of sides) p.box([s * 0.748, 0.765, 0.879], [0.093, 0.219, 0.612], amber)
  for (let i = 0; i < 7; i++)
    p.stroke(
      [
        [-0.758, 0.878, 0.637 + 0.074 * i],
        [0.758, 0.878, 0.637 + 0.074 * i],
      ],
      0.008,
      ivory,
      4,
      1,
    )
  return p.mesh(root)
}
function flute(root) {
  const p = new Jade()
  p.stroke(
    [
      [-0.591, 0, 0],
      [0.84, 0, 0],
    ],
    0.067,
    gold,
    12,
  )
  for (let i = 0; i < 7; i++)
    p.oval([-0.385 + i * 0.155, 0, 0.064], [0.031, 0.031, 0.013], dark, 0, 2, 7)
  p.stroke(
    [
      [0.79, -0.036, 0],
      [0.79, -0.24, 0],
      [0.79, -0.45, 0, 0.063],
    ],
    0.019,
    coral,
  )
  p.oval([0.79, -0.249, 0.02], [0.041, 0.046, 0.042], gold)
  const f = p.mesh(root)
  f.position.set(0.097, 1.458, 0.885)
  return f
}
// Bubbles answer the rests. At most three can be in flight at once.
function countingBubbles(scene) {
  const sphere = new T.SphereGeometry(1, 18, 12)
  const glass = new T.ShaderMaterial({
    vertexShader: `
      varying vec3 n;
      void main(){
        n=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 n;
      void main(){
        vec3 v=normalize(n);
        float rim=1.-smoothstep(.01,.39,abs(v.z));
        float gleam=1.-smoothstep(.03,.256,distance(v.xy,vec2(-.4,.52)));
        gl_FragColor=vec4(vec3(.38,.91,1.)*(.079+.876*rim+1.46*gleam),1.);
      }`,
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  })
  const pool = Array.from({ length: 3 }, () => {
    const orb = new T.Mesh(sphere, glass)
    scene.add(orb)
    return orb
  })
  return (time, starts = []) => {
    for (const orb of pool) orb.visible = false
    if (time < 0) return
    for (const [i, start] of starts.entries()) {
      const age = time - start
      if (age < 0) break
      if (age >= 1.94) continue
      const orb = pool[i % pool.length]
      orb.visible = true
      const side = i % 2 ? 1 : -1
      orb.position.set(
        side * (0.18 + 0.53 * age + 0.074 * sin(age * 5)),
        1.135 + age * 1.244,
        -4.944 + 0.21 * sin(3 * age),
      )
      orb.scale.setScalar(
        (0.089 + 0.096 * age) *
          T.MathUtils.smoothstep(age, 0, 0.082) *
          (1 - T.MathUtils.smoothstep(age, 1.69, 1.94)),
      )
    }
  }
}
export function orchestra(scene) {
  const count = countingBubbles(scene)
  const root = group(scene)
  const band = []
  const p = new Jade(),
    lights = []
  for (const s of sides) {
    const kind = s < 0 ? 'bell' : 'drum'
    const front = group(root, 1.962 * s, 0.052, players[0][2])
    const level = s < 0 ? 0.824 : 0.115
    const seat = group(front, s * 0.269, level, -1.05, -s * 0.285)
    p.pot(
      [s * 2.231, 0.039, -7.638],
      [
        [0, 0.778],
        [level, 0.76],
        [level + 0.016, 0],
      ],
      lapis,
      18,
    )
    p.rim([s * 2.231, level + 0.024, -7.638], 0.75, 0.041, gold, 0, 18)
    const play = turtle(seat, s < 0 ? teal : red, kind)
    const hit = s < 0 ? bell(front) : drum(front)
    shadow(front, 0, 0.009, 0, 2.11, 1.68)
    const ringPaint = new Jade()
    ringPaint.arc([0, 0, 0], 0.467, 0.022, s < 0 ? 0xffd854 : 0xff8760, 1)
    const wave = ringPaint.mesh(front)
    wave.position.set(0, s < 0 ? 1.048 : 0.957, 0.751)
    band.push((t, beat, ages) => {
      const age = ages[s < 0 ? 0 : 1]
      play(t + s * 1.086, beat, Math.exp(-age * 5.487))
      hit(age)
      wave.visible = age < 0.478
      if (wave.visible) {
        wave.scale.setScalar(0.357 + age * 3.41)
        wave.scale.z = 1 - age * 2
        wave.position.z = 0.76 + age * 0.64
      }
    })
    const height = s < 0 ? 0.295 : 1.061
    const back = group(root, 0.819 * s, height, -8.204, -s * 0.133)
    const musician = turtle(back, s < 0 ? 0xa22648 : 0x254782, s < 0 ? 'qin' : 'flute')
    const instrument = s < 0 ? zither(back) : flute(back)
    band.push((t, beat) => {
      const pulse = 0.5 + 0.5 * cos(beat * tau)
      musician(t - 0.73 * s, beat, pulse * 0.62)
      if (s > 0) instrument.rotation.z = 0.068 * sin(t * 2.4)
    })
    p.pot(
      [s * 0.819, 0, -8.204],
      [
        [0, 0.952],
        [height - 0.032, 0.945],
        [height, 0.98],
        [height, 0],
      ],
      lapis,
      16,
    )
    p.rim([s * 0.819, height - 0.06, -8.204], 0.956, 0.042, gold, 0, 16)
    for (let j = 0; j < 3; j++) {
      const x = s * (3.51 + j * 0.764),
        z = -7.783 - 0.91 * j,
        h = 1.204 + 0.628 * j
      p.pot(
        [x, 0, z],
        [
          [0, 0.281],
          [0.193, 0.181],
          [h - 0.351, 0.112],
          [h - 0.217, 0.249],
          [h, 0.116],
        ],
        teal,
        10,
      )
      p.oval([x, h, z], [0.291, 0.364, 0.291], j % 2 ? 0xff7744 : 0xffdb70, 0, 1)
      lights.push([x, h, z, 2.134, 0xbb4f19])
    }
  }
  p.mesh(root)
  halos(root, lights)
  return (t, { beat, ages, play: time, bubbles }) => {
    count(time, bubbles)
    for (const play of band) play(t, beat, ages)
  }
}
