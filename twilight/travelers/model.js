import { Paint, group, halos, shadow, tau } from '../market/art.js'

const fabric = {
  scholar: [0x2679ad, 0x1d3d70, 0x90e1eb, 0xec3f2e, 0xffd081],
  poet: [0xef6e61, 0x933053, 0xffdcaa, 0xb52c32, 0xffd584],
  wanderer: [0x27837a, 0x134e54, 0xccdd96, 0xef9533, 0xffce6e],
}
const hair = 0x231d33,
  highlight = 0x352943,
  ink = 0x161527,
  cream = 0xffefd0,
  skin = 0xf7b280
const origin = [0, 0, 0]

function clothing(body, [robe, hem, lining, sash, edge]) {
  const b = new Paint()
  const belt = (y, w, d, c, h = 0.022) =>
    b.pot(
      origin,
      [
        [y, w, d],
        [y + h, w, d],
      ],
      c,
      32,
    )
  b.pot(
    origin,
    [
      [0.245, 0, 0.001],
      [0.26, 0.324, 0.249],
      [0.33, 0.327, 0.239],
      [0.48, 0.303, 0.232],
      [0.72, 0.211, 0.157],
      [0.84, 0.187, 0.142],
      [1, 0.212, 0.141],
      [1.108, 0.232, 0.148],
      [1.162, 0.11, 0.109],
      [1.18, 0.02],
    ],
    robe,
    32,
  )
  belt(0.271, 0.333, 0.251, hem, 0.062)
  belt(0.279, 0.336, 0.253, edge, 0.012)
  belt(0.334, 0.328, 0.24, lining, 0.015)
  belt(0.785, 0.204, 0.153, hem, 0.115)
  belt(0.814, 0.209, 0.158, sash, 0.055)
  belt(0.863, 0.209, 0.159, edge, 0.01)
  b.pot(
    origin,
    [
      [1.083, 0.244, 0.158],
      [1.134, 0.227, 0.16],
      [1.184, 0.094, 0.08],
    ],
    lining,
    28,
  )
  b.pot(
    origin,
    [
      [1.126, 0.234, 0.167],
      [1.15, 0.213, 0.144],
      [1.188, 0.098, 0.09],
    ],
    cream,
    28,
  )
  b.oval([0, 1.205, 0], [0.112, 0.162, 0.09], skin)
  // Woven fans on the hem, layered strips at the waist
  for (const s of [-1, 1]) {
    b.stroke(
      [
        [s * 0.068, 0.818, 0.15, 0.029],
        [s * 0.088, 0.692, 0.185],
        [s * 0.125, 0.551, 0.213],
        [s * 0.15, 0.434, 0.236, 0.014],
      ],
      0.027,
      hem,
    )
    b.stroke(
      [
        [s * 0.052, 0.811, 0.16, 0.013],
        [s * 0.076, 0.692, 0.195],
        [s * 0.113, 0.551, 0.223],
        [s * 0.15, 0.442, 0.249, 0.006],
      ],
      0.01,
      edge,
    )
    for (let k = 0; k < 3; k++) {
      const a = 0.52 + k * 0.38
      b.oval(
        [s * 0.31 * Math.sin(a), 0.395, 0.238 * Math.cos(a)],
        [0.022, 0.032, 0.011],
        lining,
        -s * 0.5,
      )
    }
    b.oval([s * 0.108, 0.85, 0.163], [0.104, 0.048, 0.044], sash, s * 0.36)
    b.oval([s * 0.105, 0.86, 0.2], [0.064, 0.009, 0.012], edge, s * 0.36)
  }
  b.oval([0, 0.83, 0.184], [0.052, 0.049, 0.042], edge)
  b.oval([0, 0.835, 0.208], [0.023, 0.024, 0.031], lining)
  // Crossed lapels and a jade pendant on the front of the belt.
  b.stroke(
    [
      [-0.13, 1.146, -0.115],
      [0, 1.023, -0.144],
    ],
    0.024,
    cream,
    9,
  )
  b.stroke(
    [
      [0.129, 1.15, -0.116],
      [0.053, 1.067, -0.157],
      [-0.054, 0.973, -0.153],
      [-0.13, 0.882, -0.121],
    ],
    0.022,
    cream,
    9,
  )
  b.stroke(
    [
      [0.145, 1.144, -0.105],
      [0.079, 1.061, -0.155],
      [-0.031, 0.959, -0.149],
      [-0.097, 0.898, -0.133],
    ],
    0.009,
    edge,
    8,
  )
  b.stroke(
    [
      [0.105, 0.825, -0.142],
      [0.133, 0.76, -0.137],
      [0.135, 0.644, -0.169],
    ],
    0.01,
    sash,
    7,
  )
  b.oval([0.133, 0.635, -0.173], [0.037, 0.045, 0.018], 0x80daae)
  b.oval([0.133, 0.636, -0.189], [0.013, 0.016, 0.006], edge)
  b.pot(
    [0.133, 0.584, -0.186],
    [
      [-0.066, 0.025, 0.014, 0, -0.013],
      [0.013, 0.01, 0.009],
    ],
    sash,
    9,
  )
  b.mesh(body)
}

function face(head, style, [, hem, , sash, edge]) {
  const p = new Paint()
  const poet = style === 'poet'
  p.oval([0, -0.028, -0.056], [0.256, 0.248, 0.221], skin, 0, 0, 26)
  p.oval([0, 0.013, 0.02], [0.276, 0.261, 0.265], hair, 0, 0, 28)
  p.oval([0, 0.118, -0.097], [0.263, 0.163, 0.192], hair, 0, 0, 24)
  for (const s of [-1, 1]) {
    p.oval([s * 0.25, -0.06, -0.038], [0.045, 0.071, 0.049], skin)
    p.oval([s * 0.232, -0.016, -0.126], [0.052, 0.133, 0.055], hair, s * 0.19)
    p.oval([s * 0.104, -0.029, -0.263], [0.021, 0.035, 0.016], ink)
    p.oval([s * 0.11, -0.017, -0.277], [0.006, 0.009, 0.006], cream)
    p.oval([s * 0.151, -0.073, -0.233], [0.038, 0.016, 0.014], 0xeb806b)
    p.oval([s * 0.084, 0.111, -0.244], [0.106, 0.063, 0.064], hair, s * 0.57)
    p.oval([s * 0.123, 0.042, 0.191], [0.116, 0.209, 0.063], hair, -s * 0.28, 0, 22)
    p.stroke(
      [
        [s * 0.2, 0.05, 0.179, 0.004],
        [s * 0.163, 0.122, 0.202, 0.008],
        [s * 0.07, 0.209, 0.164, 0.004],
      ],
      0.01,
      highlight,
    )
  }
  p.stroke(
    [
      [-0.041, -0.106, -0.265],
      [0, -0.115, -0.264],
      [0.041, -0.106, -0.265],
    ],
    0.006,
    0x913443,
  )
  const bun = (x, y, z, r) => {
    p.oval([x, y, z], [r, r * 0.99, r], highlight, 0, 0, 22)
    p.oval([x, y + 0.005, z + 0.014], [r * 0.99, r * 0.96, r], hair, 0, 0, 20)
    p.pot(
      [x, y, z],
      [
        [-0.065, r * 0.94],
        [-0.025, r * 1.03],
      ],
      sash,
    )
    p.stroke(
      [
        [x - r * 1.62, y - 0.064, z + 0.05],
        [x + r * 1.53, y + 0.031, z + 0.03],
      ],
      0.011,
      edge,
    )
    p.oval([x + r * 1.53, y + 0.031, z + 0.03], [0.029, 0.031, 0.029], edge)
  }
  if (style !== 'wanderer') {
    if (poet) {
      bun(-0.218, 0.18, 0.035, 0.11)
      bun(0.218, 0.18, 0.035, 0.11)
    } else bun(0, 0.289, 0.027, 0.131)
    for (const s of [-1, 1]) {
      const x = poet ? s * 0.28 : s * 0.08
      p.stroke(
        [
          [x, 0.228, 0.11, 0.022],
          [s * 0.225, 0.172, 0.176],
          [s * 0.258, 0.04, 0.105],
          [s * 0.305, -0.167, 0.125, 0.021],
          [s * 0.332, -0.23, 0.164, 0.004],
        ],
        0.019,
        sash,
      )
      if (poet)
        for (let k = 0; k < 5; k++)
          p.oval(
            [x + 0.038 * Math.sin((k * tau) / 5), 0.194 + 0.038 * Math.cos((k * tau) / 5), 0.16],
            [0.028, 0.026, 0.017],
            cream,
          )
      if (poet) p.oval([x, 0.196, 0.18], [0.023, 0.023, 0.023], edge)
    }
  } else {
    const brim = [0, 0.048, 0]
    p.pot(
      brim,
      [
        [0.073, 0],
        [0.074, 0.458],
        [0.095, 0.475],
        [0.167, 0.349],
        [0.332, 0.105],
        [0.349, 0.03],
        [0.349, 0],
      ],
      0xe7a75b,
      36,
    )
    p.pot(
      brim,
      [
        [0.067, 0.462],
        [0.08, 0.482],
        [0.098, 0.477],
      ],
      0x863f28,
      36,
    )
    p.pot(
      brim,
      [
        [0.265, 0.218],
        [0.293, 0.168],
      ],
      hem,
      32,
    )
    for (let i = 0; i < 32; i++) {
      const a = (i * tau) / 32
      p.stroke(
        [
          [0.048 * Math.cos(a), 0.395, 0.048 * Math.sin(a)],
          [0.36 * Math.cos(a), 0.214, 0.36 * Math.sin(a)],
          [0.469 * Math.cos(a), 0.14, 0.469 * Math.sin(a)],
        ],
        0.004,
        i % 2 ? 0xffda87 : 0xb8743a,
      )
    }
    p.oval([0, 0.396, 0], [0.051, 0.035, 0.051], 0x7f492d)
  }
  p.mesh(head)
}

function limbs(root, body, [robe, hem, , , edge]) {
  const sleeves = [],
    feet = []
  for (const s of [-1, 1]) {
    const arm = group(body, s * 0.204, 1.055, 0)
    arm.rotation.z = s * 0.147
    const m = new Paint()
    m.pot(
      origin,
      [
        [-0.4, 0.089, 0.109],
        [-0.372, 0.127, 0.15],
        [-0.322, 0.139, 0.151],
        [-0.08, 0.11, 0.118],
        [0.05, 0.092, 0.116],
        [0.105, 0.015, 0.03],
      ],
      robe,
      18,
    )
    m.pot(
      origin,
      [
        [-0.409, 0.095, 0.108],
        [-0.366, 0.135, 0.16],
        [-0.316, 0.143, 0.157],
      ],
      hem,
      20,
    )
    m.pot(
      origin,
      [
        [-0.353, 0.139, 0.162],
        [-0.337, 0.142, 0.165],
      ],
      edge,
      20,
    )
    m.pot(
      origin,
      [
        [-0.436, 0.078, 0.087],
        [-0.401, 0.089, 0.105],
      ],
      cream,
    )
    m.oval([0, -0.455, -0.015], [0.066, 0.076, 0.066], skin)
    m.mesh(arm)
    sleeves.push(arm)
    const leg = group(root, s * 0.121, 0.43, 0),
      f = new Paint()
    f.pot(
      origin,
      [
        [-0.33, 0.068, 0.08],
        [-0.276, 0.067, 0.087],
        [-0.21, 0.095, 0.093],
        [0, 0.083, 0.092],
      ],
      hem,
    )
    f.oval([0, -0.364, -0.052], [0.079, 0.063, 0.14], ink)
    f.pot(
      [0, -0.415, -0.048],
      [
        [-0.012, 0.073, 0.13],
        [0.014, 0.081, 0.143],
      ],
      0xc6915c,
    )
    f.pot(
      origin,
      [
        [-0.323, 0.076, 0.081],
        [-0.279, 0.076, 0.087],
      ],
      cream,
    )
    f.mesh(leg)
    feet.push(leg)
  }

  return { sleeves, feet }
}
function accessory(sleeve, poet, [, , , sash, edge]) {
  const gear = group(sleeve, 0, -0.46, 0),
    q = new Paint()
  if (poet) {
    gear.rotation.x = 0.24
    gear.rotation.z = -0.54
    q.pot(
      origin,
      [
        [-0.15, 0.015],
        [1.08, 0.015],
      ],
      0x66412a,
    )
    q.pot(
      origin,
      [
        [0.158, 0.098],
        [0.245, 0.113],
        [0.48, 0.074],
        [0.88, 0.048],
        [0.985, 0.017],
      ],
      0xe82937,
      16,
    )
    for (let k = 0; k < 12; k++) {
      const a = (k * tau) / 12
      q.stroke(
        [
          [0.103 * Math.cos(a), 0.166, 0.103 * Math.sin(a)],
          [0.116 * Math.cos(a), 0.245, 0.116 * Math.sin(a)],
          [0.05 * Math.cos(a), 0.88, 0.05 * Math.sin(a)],
        ],
        0.005,
        0xff9263,
      )
    }
    q.pot(
      origin,
      [
        [0.212, 0.116],
        [0.241, 0.119],
      ],
      edge,
    )
    q.pot(
      origin,
      [
        [0.56, 0.079],
        [0.61, 0.075],
      ],
      0x751d2f,
    )
    q.oval([0, 1.04, 0], [0.024, 0.04, 0.024], edge)
  } else {
    q.stroke(
      [
        [-0.02, 0, 0.03],
        [0.053, 0.018, 0.105],
        [0.097, -0.064, 0.132],
        [0.094, -0.09, 0.133],
      ],
      0.012,
      0x59382c,
    )
    const c = [0.094, -0.203, 0.134]
    q.pot(
      c,
      [
        [-0.112, 0.052],
        [-0.076, 0.093],
        [0, 0.105],
        [0.083, 0.088],
        [0.112, 0.055],
      ],
      0xffaa36,
      14,
      1,
    )
    q.pot(
      c,
      [
        [-0.064, 0.102],
        [0.006, 0.108],
        [0.069, 0.099],
      ],
      0xffdd79,
      14,
      1,
    )
    for (const s of [-1, 1])
      q.pot(
        c,
        [
          [s * 0.116, 0.07],
          [s * 0.099, 0.07],
        ],
        0x893124,
      )
    q.stroke(
      [
        [0.096, -0.324, 0.141],
        [0.098, -0.394, 0.139],
      ],
      0.014,
      sash,
    )
    halos(gear, [[...c, 1.25, [0.79, 0.24, 0.035]]])
  }
  q.mesh(gear)

  return gear
}

// One rig for all three looks. The selected model is reused on later visits.
export function traveler(parent, style) {
  const cloth = fabric[style]
  const poet = style === 'poet'
  const root = group(parent)
  root.name = 'traveler-' + style
  root.scale.setScalar(0.89)
  const body = group(root),
    head = group(body, 0, 1.405, 0)
  const shade = shadow(root, 0, 0.015, 0, 1.24, 1.13)
  shade.rotation.order = 'YXZ'
  clothing(body, cloth)
  face(head, style, cloth)
  const { sleeves, feet } = limbs(root, body, cloth)
  const gear = accessory(sleeves[1], poet, cloth)
  function animate(phase, amount, t, incline) {
    // The shadow follows the bridge across the whole width, even during a turn.
    shade.rotation.y = -Math.PI / 2 - root.rotation.y
    shade.rotation.x = -Math.PI / 2 + incline
    const slope = -incline * Math.sin(root.rotation.y)
    const swing = Math.sin(phase) * amount
    body.position.y = 0.013 * Math.sin(t * 2) + 0.034 * (1 - Math.cos(phase * 2)) * 0.5 * amount
    body.rotation.y = 0.105 * swing
    body.rotation.z = 0.026 * swing
    head.rotation.y = -body.rotation.y * 0.7 + Math.sin(t * 1.17) * 0.071
    head.rotation.x = Math.sin(t * 1.4) * 0.035
    for (let i = 0; i < 2; i++) {
      const d = i ? 1 : -1
      // Alternate a planted foot with a lifted foot returning under the robe.
      const progress = (phase / tau + i * 0.5 + 0.75) % 1
      const plant = progress < 0.5
      const step = plant ? progress * 4 - 1 : Math.cos(tau * (progress - 0.5))
      const lift = plant ? 0 : Math.sin(tau * (progress - 0.5)) ** 2
      const z = step * 0.292 * amount
      feet[i].rotation.x = 0.145 * lift * amount + slope
      feet[i].position.z = z + 0.43 * Math.sin(feet[i].rotation.x)
      feet[i].position.y = 0.43 + 0.082 * lift * amount - slope * z
      sleeves[i].rotation.x = -0.36 * swing * d - 0.08
    }
    if (!poet) gear.rotation.x = -sleeves[1].rotation.x * 0.88
  }
  return { root, animate, lantern: poet ? null : gear }
}
