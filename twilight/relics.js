import * as T from 'three'
import { scene } from './render.js'

// Painted silk on articulated wings. The kite uses the same pattern at a different scale.
function paint(draw) {
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = 512
  const ctx = sheet.getContext('2d')
  draw(ctx)
  const map = new T.CanvasTexture(sheet)
  return new T.MeshBasicMaterial({ map, side: T.DoubleSide, transparent: true, depthWrite: false })
}
const colors = { aqua: 0x97ffee, red: 0xc5221b, gold: 0xffbd49 }
function silk(kite) {
  return paint((c) => {
    const grad = c.createLinearGradient(16, 280, 444, 50)
    grad.addColorStop(0, kite ? '#9d1d0f' : '#257267')
    grad.addColorStop(0.64, kite ? '#ff6333' : '#67ffda')
    grad.addColorStop(1, '#fff2b1')
    const path = new Path2D(
      'M0 261Q76 127 334 36Q522 -11 463 127Q417 254 228 268Q359 260 341 341Q329 421 255 406L251 491L201 410Q97 408 0 261Z',
    )
    c.lineWidth = 14
    c.strokeStyle = kite ? '#551124' : '#113940'
    c.fillStyle = grad
    c.fill(path)
    c.stroke(path)
    c.clip(path)
    for (let i = 0; i < 10; i++) {
      c.beginPath()
      c.moveTo(0, 266)
      c.quadraticCurveTo(287, 50 * i, 516, 56 * i - 54)
      c.lineWidth = i === 4 ? 8 : 4
      c.stroke()
    }
    for (const [x, y, size] of [
      [328, 137, 70],
      [213, 338, 39],
      [391, 74, 16],
      [120, 223, 14],
    ]) {
      for (const [ratio, color] of [
        [1, '#ffe599'],
        [0.82, '#250e21'],
        [0.54, kite ? '#27c4af' : '#d6ffe7'],
        [0.3, '#153242'],
      ]) {
        c.fillStyle = color
        c.beginPath()
        c.arc(x, y, size * ratio, 0, Math.PI * 2)
        c.fill()
      }
    }
  })
}
function bead(parent, x, y, z, w, h, color) {
  const mesh = new T.Mesh(new T.SphereGeometry(1, 18, 12), new T.MeshBasicMaterial({ color }))
  mesh.position.set(x, y, z)
  mesh.scale.set(w, h, w)
  parent.add(mesh)
  return mesh
}
function thread(parent, color) {
  const line = new T.Line(
    new T.BufferGeometry().setFromPoints(Array.from({ length: 25 }, () => new T.Vector3())),
    new T.LineBasicMaterial({ color }),
  )
  line.frustumCulled = false
  parent.add(line)
  return (point) => {
    const a = line.geometry.attributes.position
    for (let i = 0; i < a.count; i++) a.setXYZ(i, ...point(i / (a.count - 1)))
    a.needsUpdate = true
  }
}
export function butterfly(kite = false) {
  const obj = new T.Group(),
    wings = []
  const wingsilk = silk(kite)
  for (const side of [-1, 1]) {
    const wing = new T.Mesh(new T.PlaneGeometry(0.56, 0.68).translate(0.28, 0, 0), wingsilk)
    wing.scale.x = side
    wings.push(wing)
    obj.add(wing)
    thread(obj, 0xffe693)((v) => [side * (0.12 * v - 0.055 * v * v), 0.09 + 0.14 * v, 0])
  }
  bead(obj, 0, 0, 0, 0.02, 0.145, 0x341417)
  bead(obj, 0, 0.119, 0, 0.03, 0.03, colors.gold)
  const ribbons = kite ? [-1, 1].map(() => thread(obj, colors.gold)) : []
  const line = kite ? thread(obj, 0xffe1a3) : null
  obj.scale.setScalar(kite ? 1.14 : 0.36)
  scene.add(obj)
  function flap(t) {
    obj.rotation.z = 0.22 * Math.sin(t * 2.4)
    wings.forEach(
      (w, i) => (w.rotation.y = (i ? 1 : -1) * (kite ? 0.19 : 0.75 + 0.67 * Math.sin(t * 13))),
    )
    ribbons.forEach((tail, i) =>
      tail((v) => [
        (i ? 1 : -1) * (0.24 + 0.05 * v) + v * 0.23 * Math.sin(t * 3 - v * 6),
        -0.17 - v * 0.91,
        0.18 * v * Math.cos(t * 3 - v * 4),
      ]),
    )
    if (line) line((v) => [v * 0.35 * Math.sin(t - v * 3), -1.52 * v, -0.58 * v])
  }
  return { obj, flap }
}

export function charm(lock) {
  const obj = new T.Group()
  const ink = paint((c) => {
    c.translate(256, 253)
    const plate = new Path2D(
      lock
        ? 'M-122 -91Q0 -154 122 -91C265 -150 266 73 178 48Q146 157 0 134Q-146 157 -178 48C-266 73 -265 -150 -122 -91Z'
        : 'M0 -189C98 -189 178 -100 165 10Q155 175 0 187Q-155 175 -165 10C-178 -100 -98 -189 0 -189Z',
    )
    const grad = c.createRadialGradient(-52, -46, 26, 0, 0, 199)
    grad.addColorStop(0, lock ? '#fff3a8' : '#ffebc6')
    grad.addColorStop(0.78, lock ? '#eda13c' : '#ff8053')
    grad.addColorStop(1, lock ? '#994413' : '#922822')
    c.fillStyle = grad
    c.fill(plate)
    c.strokeStyle = '#70250d'
    c.lineWidth = 16
    c.stroke(plate)
    c.strokeStyle = '#ffe9a1'
    c.lineWidth = 9
    c.stroke(plate)
    c.save()
    c.scale(0.88, 0.88)
    c.lineWidth = 3
    c.stroke(plate)
    c.restore()
    c.fillStyle = '#481714'
    c.textAlign = 'center'
    c.font = 'bold 81px "Kaiti TC", "Songti TC", serif'
    c.fillText(lock ? '不離' : '莫失', 0, -5)
    c.fillText(lock ? '不棄' : '莫忘', 0, 84)
  })
  const tablet = new T.Mesh(new T.PlaneGeometry(0.6, 0.6), ink)
  tablet.position.z = 0.024
  obj.add(tablet)
  if (lock) {
    const hoop = new T.Mesh(
      new T.TorusGeometry(0.106, 0.011, 8, 48),
      new T.MeshBasicMaterial({ color: colors.gold }),
    )
    hoop.position.y = 0.128
    obj.add(hoop)
  }
  for (const s of [-1, 1]) {
    thread(obj, colors.red)((v) => [s * 0.021 * Math.sin(v * 3.14), 0.207 + v * 0.8, 0])
    for (let j = 0; j < 6; j++)
      thread(
        obj,
        j % 3 === 1 ? colors.gold : colors.red,
      )((v) => [s * v * 0.005 * j, -0.19 - 0.24 * v, 0])
  }
  for (const y of [0.226, -0.23, -0.27])
    bead(obj, 0, y, 0.01, 0.028, 0.027, y === -0.23 ? colors.aqua : colors.gold)
  obj.scale.setScalar(0.78)
  scene.add(obj)
  return obj
}

export function pearl() {
  const flower = new T.Group()
  const petals = []
  const shape = new T.Shape()
  shape.moveTo(0, 0)
  shape.bezierCurveTo(-0.09, 0.08, -0.115, 0.18, 0, 0.34)
  shape.bezierCurveTo(0.115, 0.18, 0.09, 0.08, 0, 0)
  for (let i = 0; i < 21; i++) {
    const group = new T.Group()
    group.rotation.y = i * 2.4
    const surface = new T.ShapeGeometry(shape)
    const tones = []
    const pos = surface.attributes.position
    for (let j = 0; j < pos.count; j++) {
      const h = pos.getY(j) / 0.34
      const fold = Math.abs(pos.getX(j)) / 0.09
      pos.setZ(j, h * h * 0.055 - fold * 0.036)
      tones.push(
        0.58 + h * 0.37 + i * 0.005,
        0.025 + 0.225 * h * h + i * 0.003,
        0.085 + 0.19 * h + i * 0.007,
      )
    }
    surface.setAttribute('color', new T.Float32BufferAttribute(tones, 3))
    const petal = new T.Mesh(
      surface,
      new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
    )
    group.add(petal)
    petal.scale.setScalar(1.3 - i * 0.034)
    petals.push(petal)
    flower.add(group)
  }
  const drop = bead(flower, 0, 0, 0, 0.046, 0.063, 0xaafffc)
  bead(drop, -0.43, 0.27, 0.78, 0.22, 0.22, 0xffffff)
  scene.add(flower)
  return {
    obj: flower,
    open(t) {
      petals.forEach(
        (p, i) => (p.rotation.x = 0.14 + Math.min(1, Math.max(0, t - 0.077 * i)) * (1.42 - i * 0.042)),
      )
      drop.position.y = 0.077 + Math.min(0.48, Math.max(0, t - 1.2) * 0.24)
      drop.position.y -= Math.max(0, t - 3.8) ** 2
      drop.visible = t > 0 && t < 4.6
    },
  }
}
