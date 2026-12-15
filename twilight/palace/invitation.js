import { names } from './score.js'

export const invitation = []
export const greeting = '“We saved a seat for the moon.”'
export const question = '“Did you bring her from the bridge?”'
export function palaceNotes() {
  const rhythm = invitation.map((i) => names[i].toLowerCase()).join(', ')
  return {
    tide: {
      mark: '海',
      chapter: 3,
      title: 'The Crystal Palace',
      hint: 'Stand at the top of the moon bridge. Look into the water.',
      note: 'In Journey to the West, a visitor dives from a bridge and walks along the seabed. Ao Guang, the Dragon King of the Eastern Sea, comes out to greet him.',
    },
    jelly: {
      mark: '珠',
      title: 'Pearl the conductor',
      hint: 'Something stirs in the pink shell on the left.',
      note: 'Pearl has mistaken the velvet cushion for a bed. She wakes up just in time to conduct the rehearsal.',
    },
    carp: {
      mark: '鯉',
      title: 'A missing cake',
      hint: 'Take a cake to the gap in the right railing.',
      note: 'The carp swears it was only counting the cakes. There were twelve. Now it counts eleven.',
    },
    fourSeas: {
      mark: '鐘',
      chapter: 3,
      title: 'A call to four seas',
      hint: 'Choose four beats at the palace doors and cue the orchestra.',
      note:
        'Ao Guang calls his three brothers with a bell and a drum. The turtles played ' +
        rhythm +
        '.',
    },
    procession: {
      mark: '龍',
      title: 'The royal procession',
      hint: 'When the king bows, follow his whiskers over the roofs.',
      note: 'At the banquet the king set a place for the moon. She was right under the bridge all along.',
    },
    moonGuest: {
      mark: '月',
      title: 'A seat for the moon',
      hint: 'Offer the king the moon’s reflection.',
      note: 'The moon can dine in all four seas at once. On the bridge, look for a guest on the way home.',
    },
  }
}

export function writeBeat(notes, i) {
  if (notes.length >= 4 || !Number.isInteger(i) || i < 0 || i >= names.length) return false
  notes.push(i)
  return true
}

// A conductor can play entirely by touch or use 1, 2, 3 and Backspace.
// Keep the finished bar visible while the invitation awaits confirmation.
export function baton(input, undo) {
  const panel = document.querySelector('#signal')
  const back = document.querySelector('#undo')
  const pads = [...panel.querySelectorAll('#instruments button')]
  const slots = [...panel.querySelectorAll('li')]
  const groups = panel.querySelector('#instruments')
  const progress = document.querySelector('#beats')
  pads.forEach((pad, i) => {
    pad.onclick = () => input(i)
  })
  back.onclick = undo
  return {
    hide() {
      panel.hidden = true
    },
    show(notes) {
      panel.hidden = false
      back.disabled = notes.length === 0
      groups.hidden = notes.length === 4
      panel.classList.toggle('ready', groups.hidden)
      for (const [index, slot] of slots.entries()) {
        const k = notes[index]
        slot.textContent = names[k] ?? '·'
        slot.className = k == null ? '' : names[k].toLowerCase()
      }
      progress.setAttribute(
        'aria-label',
        notes.length + ' of 4 beats. ' + notes.map((i) => names[i]).join(', '),
      )
    },
  }
}
