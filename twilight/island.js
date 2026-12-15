import { box, face, orb, rod, tint, between as r, pick, sin, cos, PI, plus } from './paint.js'
import { lantern, lamp } from './architecture.js'
import { deck } from './route.js'

// The boat is the only connection to this bank. Its ground is separate
// from the mainland so the guide never tries to walk across open water.
export const landing = [-19.5, 13.6]
export const tree = [-22.7, 17.55]
export const rocks = [-17.5, 17.7]
const shore = (x, z) => [-21 + 5.55 * x, 16.85 + 4.52 * z]
const edge = (a, radius = 1) => shore(cos(a) * radius, sin(a) * radius)
export function inland(x, z) {
  const inside = ((x + 21) / 5.22) ** 2 + ((z - 16.85) / 4.21) ** 2 < 1
  return (
    inside &&
    Math.hypot(x - tree[0], z - tree[1]) > 1.16 &&
    Math.hypot((x - rocks[0]) / 0.87, (z - rocks[1]) / 1.83) > 1 &&
    Math.hypot(x + 20.6, z - 13.02) > 0.49 &&
    Math.hypot(x + 18.6, z - 13.02) > 0.49
  )
}

function bank(tuft, lotus) {
  for (let i = 0; i < 64; i++) {
    const a = (i * PI) / 32
    const [x, z] = edge(a)
    const [u, v] = edge(a + PI / 32)
    face([-21, deck, 16.85], [x, deck, z], [u, deck, v], null, 0x35453c)
    face([x, deck, z], [x, -0.2, z], [u, -0.2, v], [u, deck, v], 0x3a3743)
    if (x > -20.85 && x < -18.1 && z < 14.5) continue
    orb(
      x,
      0.28,
      z,
      r(0.32, 0.66),
      r(0.38, 0.78),
      r(0.31, 0.62),
      pick([0x424451, 0x495e5e, 0x364650]),
      0,
      8,
      5,
      0.18,
    )
    for (let j = 0; j < 5; j++) {
      const sprig = [x + r(-0.38, 0.38), r(0.65, 0.92), z + r(-0.34, 0.34)]
      tuft(sprig, r(0.28, 0.66), tint(pick([0x427571, 0x659057, 0x306658]), r(0.55, 1.05)))
      if (j % 2) {
        const [lx, lz] = edge(a + r(-0.15, 0.15), r(1.12, 1.42))
        lotus(lx, lz, r(0.12, 0.4))
      }
    }
  }
  // An arc of worn stones runs between the landing, shade and wind holes.
  for (let i = 0; i < 19; i++) {
    const a = -1.52 - i * 0.26
    const x = -20.85 + 2.4 * cos(a),
      z = 16.7 + 2.65 * sin(a)
    orb(x, deck - 0.029, z, 0.52, 0.058, 0.47, pick([0x817468, 0x696264, 0x897a65]), 0, 9, 4, 0.09)
  }
  for (let j = 0; j < 640; j++) {
    const [x, z] = edge(r(0, PI * 2), Math.sqrt(r(0, 0.94)))
    const l = r(0.025, 0.092),
      a = r(0, PI * 2),
      p = [x, deck + 0.035, z]
    face(
      p,
      plus(p, [sin(a) * l, 0.012, cos(a) * l]),
      plus(p, [l, 0.018, -l]),
      null,
      pick([0xe7882f, 0xffc756, 0xdab260, 0x92542a]),
    )
  }
  for (let j = 0; j < 9; j++)
    box(-19.6, 0.715, 12.54 + j * 0.17, 2.38, 0.15, 0.164, j % 2 ? 0x876452 : 0x805b4c)
  for (const x of [-20.6, -18.6]) {
    rod([x, 0, 12.58], [x, 0.79, 12.58], 0.11, 0x423038)
    lamp(x, 13.02)
  }
}

// Split trunk, grain ridges, exposed roots and limbs long enough to
// shelter the landing. No two limbs have the same bend.
function crookedTree(tuft) {
  const bark = 0x482839
  function limb(points, radius, taper) {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i]
      rod(a, b, radius, bark, 10, radius * taper)
      orb(...b, radius * taper, radius * taper, radius * taper, bark, 0, 9, 6, 0.085)
      if (radius > 0.26)
        for (let j = 0; j < 11; j++) {
          const t = j * 2.4
          const offset = (s) => [cos(t) * s, 0.01, sin(t) * s]
          rod(
            plus(a, offset(radius * 0.91)),
            plus(b, offset(radius * taper * 0.94)),
            radius * 0.075,
            j % 3 ? 0x381f32 : 0x774439,
            4,
            radius * 0.04,
          )
        }
      radius *= taper
    }
  }
  const [x, z] = tree
  const base = [x, 0.72, z]
  for (let i = 0; i < 11; i++) {
    const a = (i * PI * 2) / 11,
      l = r(1.2, 2.15)
    limb(
      [
        plus(base, [0, 0.76, 0]),
        plus(base, [cos(a), 0.16, sin(a)]),
        plus(base, [l * cos(a + 0.4), -0.06, l * sin(a + 0.4)]),
      ],
      0.48,
      0.49,
    )
  }
  const knot = [x - 0.34, 3.84, z - 0.14]
  limb([base, [x - 0.49, 1.54, z + 0.2], [x - 0.85, 2.67, z - 0.09], knot], 1.05, 0.82)
  const gold = [0xf9962d, 0xffca4a, 0xf3b944, 0xff9a26, 0xf3dc67]
  function branches(at, a, len, h, w, depth) {
    const p = plus(at, [len * 0.44 * cos(a), h * 0.29, len * 0.44 * sin(a)])
    const end = plus(p, [len * 0.56 * cos(a + 0.42), h * 0.71, len * 0.56 * sin(a + 0.42)])
    limb([at, p, end], w, 0.69)
    if (depth) {
      for (const b of [-0.92, 0.16, 1.04])
        branches(end, a + b + r(-0.19, 0.19), len * r(0.52, 0.73), r(0.12, 1.47), w * 0.52, depth - 1)
    } else {
      for (let j = 0; j < 14; j++) {
        const y = r(-0.51, 0.72)
        tuft(
          plus(end, [r(-1.18, 1.18), y, r(-1.18, 1.18)]),
          r(0.9, 2.45),
          tint(pick(gold), 0.81 + 0.37 * y),
          0.63,
        )
      }
    }
  }
  for (let i = 0; i < 8; i++)
    branches(knot, i * 2.4, r(1.5, 3.55), i % 3 === 0 ? r(2.3, 4.45) : r(0.15, 1.9), r(0.26, 0.48), 2)
  // Three lamps hang at different heights above the resting place.
  for (const [dx, dz, y] of [
    [0.6, -1.65, 3.2],
    [1.38, -0.6, 3.66],
    [-1.86, -0.9, 3.01],
  ]) {
    rod([x + dx, y, z + dz], [x + dx, 5.83, z + dz], 0.012, 0x732634)
    lantern(x + dx, y, z + dz, 0.83)
  }
}

// Join irregular stone rings around three openings. The holes go all
// the way through, so the sky and the lanterns are visible inside them.
export const hollows = [
  [-17.4, 1.75, 16.8, 0.48],
  [-17.5, 2.89, 17.68, 0.69],
  [-17.63, 1.68, 18.65, 0.36],
]
function windStones() {
  for (const [x, y, z, s] of hollows) {
    const n = 19
    const widths = Array.from({ length: n }, () => r(0.29, 0.51))
    const at = (i, j) => {
      const a = (i * 2 * PI) / n,
        b = (j * PI) / 4
      const radius = s + (0.46 + cos(b)) * widths[i % n]
      return [
        x + sin(b) * 0.38 + 0.1 * sin(3 * a),
        y + radius * sin(a) * 1.21,
        z + radius * cos(a) * 0.86,
      ]
    }
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 8; j++)
        face(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), tint(0x788594, r(0.79, 1.13)))
    orb(x, 1, z, 0.51, 0.57, 0.65, 0x556677, 0, 9, 7, 0.19)
  }
  for (let i = 0; i < 14; i++) {
    const x = r(-17.84, -17.3),
      z = r(16.48, 19.28)
    orb(x, 0.96, z, 0.31, r(0.17, 0.39), 0.31, 0x444c54, 0, 7, 4, 0.2)
  }
  lantern(-18.23, 1.36, 17.56, 0.55)
}

export function island(tuft, lotus) {
  bank(tuft, lotus)
  crookedTree(tuft)
  windStones()
}
