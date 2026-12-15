import { halos, tau } from '../carving.js'
import { tint } from '../paint.js'
import { Jade } from './depths.js'

const { sin, cos } = Math
function stacks(scene, rand) {
  // The outer ring rises above the roof line, the inner ring shelters the coral.
  const p = new Jade()
  for (let i = 0; i < 126; i++) {
    const a = i * 2.39996
    const far = i < 61
    const r = far ? 36 + rand() * 23 : 19 + rand() * 19
    const h = far ? 4 + rand() ** 2 * 28 : rand() ** 1.6 * 14 + 1
    const w = far ? 3.3 + rand() * 6 : 1.76 + rand() * 4.11
    const x = sin(a) * r,
      z = cos(a) * r
    const dir = (rand() - 0.5) * w
    const c = rand() > 0.6 ? 0x0e566c : 0x164664
    const facets = Array.from({ length: 11 }, () => 0.83 + rand() * 0.36)
    p.surface(
      7,
      11,
      (j, angle) => {
        const k = j / 6
        const s =
          w * [1.24, 1, 0.97, 0.899, 0.792, 0.64, 0.026][j] * facets[Math.round((angle * 11) / tau)]
        return [
          x + sin(angle) * s + dir * k,
          -2.34 +
            h * ([0, 0.24, 0.51, 0.825, 0.92, 0.978, 1][j] + 0.027 * sin(a + angle * 3 + k * 4.1)),
          z + cos(angle) * s,
        ]
      },
      (j, m) => tint(c, 0.48 + facets[m] * 0.41 + 0.175 * sin(j * 2.55) + (0.39 * j) / 6),
      0,
    )
  }
  p.mesh(scene)
}
function coral(p, rand, x, y, z, height, c) {
  // A fan grows in successive forks, with a soft tip on each branch.
  function fork(a, b, d, angle, w, length, depth) {
    const u = a + sin(angle) * length,
      v = b + cos(angle) * length,
      f = d + (rand() - 0.5) * length * 0.61
    const next = depth ? w * 0.766 : w * 0.779
    p.stroke(
      [
        [a, b, d, w],
        [u, v, f, next],
      ],
      w,
      tint(c, 1.226 - 0.118 * depth),
      6,
    )
    if (!depth) {
      p.oval([u, v, f], [next * 1.15, next * 1.29, next * 1.15], tint(c, 1.65), -angle, 0, 6)
      return
    }
    fork(
      u,
      v,
      f,
      angle * 0.92 + 0.372 + rand() * 0.407,
      next,
      length * (0.68 + 0.29 * rand()),
      depth - 1,
    )
    fork(
      u,
      v,
      f,
      angle * 0.9 - 0.32 - rand() * 0.433,
      next,
      length * (0.6 + 0.44 * rand()),
      depth - 1,
    )
  }
  for (const sign of [-1, 0, 1])
    fork(x, y, z, sign * 0.85, 0.069 * height, height * (0.265 + rand() * 0.072), 3)
}
function seaweed(p, rand, x, y, z, scale) {
  for (let i = 0; i < 17; i++) {
    const a = (i * tau) / 17
    const w = 0.057 + rand() * 0.09,
      h = scale * (0.42 + rand() * 0.89),
      lean = h * (0.1 + rand() * 0.39)
    const tone = [0x15ad86, 0x499c5b, 0x1ba999, 0x99b85a][i % 4]
    p.surface(
      8,
      4,
      (j, t) => {
        const u = j / 7
        const r = 0.27 + lean * u ** 1.7 + 0.1 * sin(u * 6)
        const span = w * Math.pow(1 - u + 0.005, 0.5) * cos(t)
        const d = r + 0.029 * sin(t)
        return [x + sin(a) * d + span * cos(a), y + u * h, z + cos(a) * d - span * sin(a)]
      },
      (j) => tint(tone, 0.4 + j * 0.115),
      -1 * (0.27 + rand() * 0.45),
    )
    // Only the blade tips bend in the current.
    for (let j = 0; j < 32; j++) p.lights[p.lights.length - 32 + j] *= Math.floor(j / 4) / 7
  }
}
function crystal(p, rand, x, y, z, h, c) {
  const w = h * 0.131,
    a = (rand() - 0.5) * h * 0.49,
    b = (rand() - 0.5) * h * 0.37
  const point = (i, k, size = 1) => [
    x + a * k + w * size * sin((i * tau) / 6),
    y + k * h,
    z + b * k + w * size * cos((i * tau) / 6),
  ]
  for (let i = 0; i < 6; i++) {
    const j = i + 1
    p.face(
      point(i, 0),
      point(j, 0),
      point(j, 0.771, 0.873),
      point(i, 0.771, 0.873),
      tint(c, 0.63 + 0.098 * i),
      0,
    )
    p.face(
      point(i, 0.771, 0.873),
      point(j, 0.771, 0.873),
      point(i, 1, 0),
      null,
      tint(c, 0.95 + 0.073 * i),
      1,
    )
  }
}
function patch(scene, rand, i) {
  const p = new Jade()
  const lights = []
  for (let j = 0; j < 14; j++) {
    const a = j * 2.4,
      r = rand() * 1.36
    const x = r * sin(a),
      z = r * cos(a),
      w = 0.43 + rand() * 0.53
    p.oval([x, -0.18, z], [w, w * 0.72, w * 0.782], j % 3 ? 0x20436a : 0x22666d, 0.6 * sin(a), 0, 7)
  }
  const color = [0xff4635, 0xf55475, 0xe03060, 0xff6338, 0xff9477, 0xff3733][i]
  coral(p, rand, 0, 0.058, 0, 1.25 + rand() * 1.438, color)
  coral(p, rand, 1, 0.041, 0.72, 0.79 + rand() * 0.687, i % 2 ? 0xffb43a : 0xfa6f53)
  seaweed(p, rand, -0.92, -0.18, 0.047, 1.95 + rand() * 0.743)
  seaweed(p, rand, 0.396, -0.12, 1.14, 1.18)
  for (let j = 0; j < 11; j++) {
    const a = (j * tau) / 11,
      x = -0.76 + 0.437 * sin(a),
      z = 0.86 + 0.47 * cos(a),
      h = 0.45 + rand() * 1.17
    crystal(p, rand, x, 0, z, h, i % 2 ? 0x57e6d6 : 0x91bdfc)
  }
  for (let j = 0; j < 7; j++) {
    const x = 1.39 + rand() * 0.5,
      z = -0.87 + rand(),
      h = 0.2 + rand() * 0.84,
      w = 0.068 + rand() * 0.094
    p.pot(
      [x, 0, z],
      [
        [0, w * 0.72],
        [h, w],
        [h + 0.08, 0.91 * w],
        [h + 0.062, 0.63 * w],
        [h - 0.234, 0.55 * w],
      ],
      j % 2 ? 0xb370dd : 0xffb659,
      9,
    )
    p.rim([x, h + 0.073, z], w * 0.868, 0.025, 0xffcaa7, 1, 10)
  }
  p.oval([-0.96, 0.675, 0.851], [0.119, 0.119, 0.119], 0xf4e8ff, 0, 1, 10)
  lights.push([-0.955, 0.795, 0.883, 2.64, 0x65acdc])
  const model = p.mesh(scene)
  halos(model, lights)
  return model
}
export function reef(scene, rand) {
  stacks(scene, rand)
  const beds = Array.from({ length: 6 }, (_, i) => patch(scene, rand, i))
  let count = 0
  for (const s of [-1, 1]) {
    const rock = new Jade()
    for (let j = 0; j < 24; j++) {
      const row = Math.floor(j / 8),
        z = -10.1 + (j % 8) * 4.11 + rand() * 1.33
      const x = s * (4.79 + row * 2.74 + rand() * 0.96)
      const h = row === 0 ? -0.73 + rand() * 0.746 : rand() * 1.75 - 1.51
      if (
        row === 0 &&
        ((s < 0 && Math.abs(z - 9.21) < 2.48) || (s > 0 && Math.abs(z - 3.23) < 2.915))
      )
        continue
      const base = beds[(count * 5) % beds.length]
      const model = count < 6 ? base : base.clone()
      if (count >= 6) scene.add(model)
      model.position.set(x, h, z)
      model.rotation.y = -s * (0.35 + rand() * 0.98)
      model.scale.setScalar(row === 0 ? 0.61 + 0.389 * rand() : 0.69 + 0.84 * rand())
      rock.oval(
        [x, -1.865, z],
        [2.32, h + 2.173, 2.37],
        j % 2 ? 0x144863 : 0x1b3b56,
        0.11 * sin(j),
        0,
        9,
      )
      count++
    }
    rock.mesh(scene)
  }
}
