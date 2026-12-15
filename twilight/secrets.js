import * as T from 'three'
import { camera, uniforms } from './render.js'
import { butterfly, charm, pearl } from './relics.js'
import { cue, replay } from './audio.js'
import { crane } from './crane.js'

// Each object has a visible position and a nearby stretch of path where the player can examine it.
const memories = {
  wings: {
    place: [-3, 2.23, 7.27],
    radius: 3.45,
    prompt: 'Follow the butterflies',
    mark: '蝶',
    chapter: 27,
    hint: 'At the first bend, look for two flashes of green above the rail.',
    title: 'Baochai’s butterflies',
    note: 'Baochai takes out her fan to catch two jade-coloured butterflies. They lead her to Dripping Emerald Pavilion, where she overhears a private conversation.',
    line: 'Two voices behind the paper screen.\n“Did you give him the handkerchief?”',
  },
  jade: {
    place: [-10.84, 2.39, -5.59],
    radius: 3.42,
    prompt: 'Turn the jade over',
    mark: '玉',
    chapter: 8,
    hint: 'A red cord hangs inside Qinfang Pavilion.',
    title: 'Baoyu’s jade',
    note: 'Baoyu was born with a piece of jade in his mouth. When Baochai reads its inscription aloud, her maid recognises the rhythm of a second inscription.',
    line: '莫失莫忘，仙壽恆昌\nNever lose me. Never forget me.',
  },
  crane: {
    place: [1.5, 3.1, -6],
    radius: 1.95,
    prompt: 'Toss a pebble into the pond',
    mark: '鶴',
    chapter: 76,
    hint: 'From the top of the moon bridge, look for a shadow in the water.',
    title: 'A crane at Mid-Autumn',
    note: 'Daiyu thinks she sees a ghost. Xiangyun throws a pebble into the pond. A white crane flies up, giving Xiangyun the next line of their poem. Daiyu answers it.',
    line: '寒塘渡鶴影\nA crane’s shadow crosses the cold pond.',
  },
  kite: {
    place: [14.96, 3.06, -7.84],
    radius: 3.77,
    prompt: 'Free the kite',
    mark: '鳶',
    chapter: 70,
    hint: 'Through the round gate, a thread is tangled in the bamboo.',
    title: 'A stranger’s kite',
    note: 'A butterfly kite catches in the bamboo. Daiyu wants it taken away. Whoever let it fly may have sent their misfortune with it. Soon the others are letting go of their own kites.',
    line: 'Someone tied their bad luck to that thread.\nLet the wind take it.',
  },
  gold: {
    place: [13.17, 2.38, 6.38],
    radius: 3.04,
    prompt: 'Read the gold lock',
    mark: '金',
    chapter: 8,
    hint: 'Before you reach the teapot, look under the eaves.',
    title: 'Baochai’s lock',
    note: 'A monk gave Baochai eight auspicious words. She wears them on a gold lock. Read them beside the words on the jade and you can hear why the household takes the match so seriously.',
    line: '不離不棄，芳齡永繼\nNever leave me. Never forsake me.',
  },
  tears: {
    place: [-0.76, 1.36, 14.25],
    radius: 3.05,
    prompt: 'Return a drop of dew',
    mark: '淚',
    chapter: 1,
    hint: 'Go back to the pavilion where you began. Something has taken root.',
    title: 'Crimson Pearl',
    note: 'The Divine Attendant waters a plant with sweet dew. When he descends to earth, Crimson Pearl follows him. She will repay each drop with a lifetime of tears.',
    line: 'You watered me with dew.\nI have only tears to give you.',
  },
}
const discovered = new Set()
const book = document.querySelector('#book')
const pages = document.querySelector('#pages')
const entries = document.querySelector('#entries')
const close = document.querySelector('#close-book')
let active = null,
  nearby = null
// The crane is a side story. Keep the original ending available without it.
const ready = () => ['wings', 'jade', 'kite', 'gold'].every((id) => discovered.has(id))

function writeBook() {
  entries.replaceChildren()
  for (const [key, m] of Object.entries(memories)) {
    if (key === 'tears' && !ready()) continue
    const row = document.createElement('section')
    const found = discovered.has(key)
    row.classList.toggle('read', found)
    const seal = document.createElement(found ? 'button' : 'span')
    seal.className = 'stamp'
    if (found) {
      const label = 'Play music for ' + m.title
      seal.setAttribute('aria-label', label)
      seal.title = label
      seal.onclick = () => replay(key)
    }
    seal.textContent = found ? m.mark : '·'
    const text = document.createElement('div')
    if (found) {
      const title = document.createElement('h3')
      title.textContent = m.title + '  ·  Ch. ' + m.chapter
      text.append(title)
    }
    const detail = document.createElement('p')
    detail.textContent = found ? m.note : m.hint
    text.append(detail)
    row.append(seal, text)
    entries.append(row)
  }
}
book.onclick = () => {
  writeBook()
  book.classList.remove('new')
  document.querySelector('#replay-hint').hidden = !discovered.size
  pages.showModal()
  pages.scrollTop = 0
}
close.onclick = () => pages.close()
export const reading = () => pages.open
export function occupied() {
  return !!active || reading()
}

export function discover(t) {
  if (!nearby || active) return false
  const key = nearby
  discovered.add(key)
  book.classList.add('new')
  const pair = (key === 'jade' || key === 'gold') && discovered.has('jade') && discovered.has('gold')
  cue(pair ? 'pair' : key)
  active = {
    key,
    pair,
    start: t,
    duration: key === 'crane' ? 8.6 : key === 'tears' ? 8 : pair ? 6 : 4.9,
  }
  nearby = null
  return true
}

const point = (x, y, z) =>
  new T.Vector3(x, y, z).applyQuaternion(camera.quaternion).add(camera.position)
const ease = (a, b, t) => T.MathUtils.smoothstep(t, a, b)
export function secrets() {
  const flight = crane()
  const insects = [butterfly(), butterfly()]
  const jade = charm(false),
    gold = charm(true),
    kite = butterfly(true),
    flower = pearl()
  const objects = { jade, gold, kite: kite.obj, tears: flower.obj }
  uniforms.tears = { value: 0 }
  return function animate(t) {
    if (active && t >= active.start + active.duration) active = null
    const key = active?.key,
      age = active ? t - active.start : 0
    const amount = active
      ? ease(0, 0.82, age) * (1 - ease(active.duration - 0.75, active.duration, age))
      : 0
    const pair = active?.pair
    flight(key === 'crane' ? age : null)
    nearby = null
    for (const [id, m] of Object.entries(memories)) {
      if (
        !active &&
        !discovered.has(id) &&
        (id !== 'tears' || ready()) &&
        Math.hypot(camera.position.x - m.place[0], camera.position.z - m.place[2]) < m.radius
      )
        nearby = id
      if (id === 'wings' || id === 'crane') continue
      const obj = objects[id],
        focus = key === id || (pair && (id === 'jade' || id === 'gold'))
      obj.visible = focus || (!discovered.has(id) && (id !== 'tears' || ready()))
      if (!obj.visible) continue
      obj.position.fromArray(m.place)
      obj.rotation.copy(camera.rotation)
      obj.rotation.z = 0.072 * Math.sin(t * 1.6)
      if (id === 'kite') {
        kite.flap(t)
        obj.position.y += 0.06 * Math.sin(t * 3)
        if (focus) {
          // Draw the kite close, then carry it above the bamboo.
          const flight = Math.max(0, age - 1.4)
          obj.position.lerp(
            point(
              0.22 * Math.sin(t * 2) + 0.12 * flight,
              0.24 + flight * flight * 0.64,
              -2.6 - flight * 1.1,
            ),
            ease(0, 1, age),
          )
        }
      } else if (id === 'tears') {
        flower.open(focus ? age : 0)
        if (focus) obj.position.lerp(point(0, -0.16, -1.45), amount)
        obj.rotation.y = t * 0.72
      } else if (focus) {
        const side = pair ? (id === 'jade' ? -1 : 1) : 0
        const depth = Math.max(1.18, (pair ? 1.18 : 0.62) / camera.aspect)
        obj.position.lerp(point(side * 0.263, 0.08, -depth), amount)
        obj.rotation.y += Math.PI * 2 * ease(0, 1.33, age)
      }
    }
    uniforms.tears.value = key === 'tears' ? amount : 0
    insects.forEach(({ obj, flap }, i) => {
      const side = i ? 1 : -1
      obj.visible = !discovered.has('wings') || key === 'wings'
      if (!obj.visible) return
      const phase = t * 1.9 + i * Math.PI
      obj.rotation.copy(camera.rotation)
      flap(t + i)
      obj.position.fromArray(memories.wings.place)
      obj.position.x += 0.47 * Math.sin(phase)
      obj.position.y += 0.37 * Math.cos(phase)
      obj.position.z += side * 0.31
      if (key === 'wings') {
        obj.position.lerp(
          point(
            side * 0.233 + 0.08 * Math.sin(phase),
            0.09 + 0.14 * Math.cos(phase),
            -1.51 - 0.11 * side,
          ),
          ease(0, 0.88, age),
        )
        obj.position.lerp(new T.Vector3(-11.6, 2.22 + 0.34 * side, -5 + side), ease(2.2, 4.9, age))
      }
    })
    let line = key ? memories[key].line : ''
    if (pair && age > 2.8) line = '莫失莫忘　不離不棄\nNever forget. Never forsake.'
    if (key === 'crane') {
      if (age < 1.3) line = 'A shadow moves under the bridge.'
      if (age > 4.7) line = '冷月葬花魂\nThe cold moon buries the soul of a flower.'
    }
    if (ready() && key && key !== 'tears' && key !== 'crane' && age > active.duration - 1.95)
      line = 'A crimson bud opens where you first arrived.'
    return { prompt: nearby ? memories[nearby].prompt : null, line }
  }
}
