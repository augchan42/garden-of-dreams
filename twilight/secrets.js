import * as T from 'three'
import { camera, uniforms } from './render.js'
import { butterfly, charm, pearl } from './relics.js'
import { cue, replay, stopReplay, holdingLine, stopSpeech } from './audio.js'
import { behindScreen } from './voices/lines.js'
import { palaceNotes } from './palace/invitation.js'
import { marketNotes } from './market/trades.js'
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
    line: behindScreen,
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
const wanderings = {
  gourd: {
    mark: '瓠',
    chapter: 1,
    title: 'The great gourd',
    hint: 'A gourd floats beside the first boardwalk, just past the butterflies.',
    note: 'Huizi grew a gourd so big he could hardly lift it full of water. Cut in two, it made a hopeless ladle. He broke it. Zhuangzi asked why he hadn’t taken it out on the rivers and lakes.',
  },
  shade: {
    mark: '樗',
    chapter: 1,
    title: 'The crooked tree',
    hint: 'On the far bank, stand beneath the golden leaves.',
    note: 'Huizi’s tree has a knotted trunk and twisted limbs. A carpenter walks straight past. Zhuangzi imagines a place where you could wander beside it and sleep in its shade. Who would ever cut it down?',
  },
  dreaming: {
    mark: '夢',
    chapter: 2,
    title: 'The butterfly’s dream',
    hint: 'Rest among the roots and look down at the garden in your sleep.',
    note: 'As a butterfly, Zhuang Zhou knew nothing of Zhou. When he woke he was unmistakably Zhou. Had Zhou dreamt he was a butterfly, or was a butterfly dreaming it was Zhou?',
  },
  peng: {
    mark: '鵬',
    chapter: 1,
    title: 'Kun and Peng',
    hint: 'Sound each hollow once, in any order. Follow the wind to the pond.',
    note: 'Kun changes into Peng, a bird with wings like clouds. It takes a great depth of wind to lift them. The zither and flute repeat the notes you played in the stone.',
  },
  wind: {
    mark: '竅',
    chapter: 2,
    title: 'The piping of the earth',
    hint: 'Listen at the three openings in the stone. Try each one.',
    note: 'Ziyou asks about the piping of the earth. His teacher describes wind in the hollows of the mountains and the holes of great trees. A single gust makes ten thousand different sounds.',
  },
}
export const marketChoices = {}
const discovered = new Set()
export const sharedTea = () => discovered.has('skyTea')
export const moonReturned = () => discovered.has('moonGuest')
const book = document.querySelector('#book')
const pages = document.querySelector('#pages')
const entries = document.querySelector('#entries')
const islandNotes = document.querySelector('#island-notes')
const close = document.querySelector('#close-book')
const stop = document.querySelector('#stop-music')
const chapters = document.querySelector('#chapters')
const piece = document.querySelector('#piece')
let active = null,
  nearby = null
// The crane is a side story. Keep the original ending available without it.
const ready = () => ['wings', 'jade', 'kite', 'gold'].every((id) => discovered.has(id))

export function remember(key) {
  if (discovered.has(key)) return
  discovered.add(key)
  book.classList.add('new')
}
function labelSeal(seal, title, playing = false) {
  seal.toggleAttribute('data-playing', playing)
  seal.title = (playing ? 'Stop' : 'Play') + ' music for ' + title
  seal.setAttribute('aria-label', seal.title)
}
function playSeal(seal, key, title) {
  const wasPlaying = seal.hasAttribute('data-playing')
  stopReplay()
  if (wasPlaying) return
  labelSeal(seal, title, true)
  piece.textContent = title
  stop.hidden = false
  // Keep the whole entry readable when the playback control takes up space.
  seal.closest('section').scrollIntoView({ block: 'nearest' })
  replay(key, () => {
    labelSeal(seal, title)
    if (document.activeElement === stop) seal.focus({ preventScroll: true })
    stop.hidden = true
    piece.textContent = ''
  })
}
stop.onclick = stopReplay
pages.oncancel = stopReplay
function writeBook(container, collection) {
  container.replaceChildren()
  for (const [key, m] of Object.entries(collection)) {
    if (key === 'tears' && !ready()) continue
    const row = document.createElement('section')
    const found = discovered.has(key)
    row.classList.toggle('read', found)
    const seal = document.createElement(found ? 'button' : 'span')
    seal.className = 'stamp'
    if (found) {
      labelSeal(seal, m.title)
      seal.onclick = () => playSeal(seal, key, m.title)
    }
    seal.textContent = found ? m.mark : '·'
    const text = document.createElement('div')
    if (found) {
      const title = document.createElement('h3')
      title.textContent = m.chapter ? m.title + '  ·  Ch. ' + m.chapter : m.title
      text.append(title)
    }
    const detail = document.createElement('p')
    detail.textContent = found ? m.note : m.hint
    text.append(detail)
    row.append(seal, text)
    container.append(row)
  }
}
book.onclick = () => {
  stopReplay()
  stopSpeech()
  writeBook(entries, memories)
  writeBook(islandNotes, wanderings)
  writeBook(document.querySelector('#market-notes'), marketNotes(marketChoices))
  writeBook(document.querySelector('#palace-notes'), palaceNotes())
  book.classList.remove('new')
  document.querySelector('#replay-hint').hidden = !discovered.size
  // Keep the picker on the notes page that opens for the current walk.
  const heading = document.body.classList.contains('market') ? '#market-title + h2' : '#notes-title'
  document.querySelector(heading).after(document.querySelector('#wardrobe'))
  pages.showModal()
  chapters.scrollTop = document.body.classList.contains('palace')
    ? document.querySelector('#palace-title').offsetTop
    : document.body.classList.contains('market')
      ? document.querySelector('#market-title').offsetTop
      : document.body.classList.contains('island')
        ? document.querySelector('#wander-title').offsetTop
        : 0
}
close.onclick = () => {
  stopReplay()
  pages.close()
}
export const reading = () => pages.open
export function occupied() {
  return !!active || reading()
}

export function dismissDiscovery() {
  active = nearby = null
}

export function discover(t) {
  if (!nearby || active) return false
  const key = nearby
  remember(key)
  const pair =
    (key === 'jade' || key === 'gold') && discovered.has('jade') && discovered.has('gold')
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
    if (active && t >= active.start + active.duration && !holdingLine(active.key)) active = null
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
    if (ready() && key && key !== 'tears' && key !== 'crane' && age > active.duration - 1.95) {
      // When the butterflies are the last discovery, let the whispers finish
      // before replacing them with the hint for Crimson Pearl.
      if (holdingLine(key)) active.duration = age + 1.95
      else line = 'A crimson bud opens where you first arrived.'
    }
    const voice = line === behindScreen ? 'wings' : undefined
    return { prompt: nearby ? memories[nearby].prompt : null, line, voice }
  }
}
