// The order here is the suggested walk. The visitor may deal with any fox first.
export const stalls = [
  {
    key: 'moon',
    mark: '月',
    board: '瓶中月',
    goods: 'Bottled moonlight',
    seller: 'Auntie Bai',
    side: -1,
    z: 6.5,
    hint: 'At the first stall, look for a moon small enough to put in a bottle.',
    ask: '“Your lantern wants to stay up past dawn. One yawn buys a refill. Which moon?”',
    offers: [
      {
        label: 'A thin crescent',
        name: 'a crescent',
        hue: 0x91e9ff,
        reply: '“Mind the cork. That one picks locks.”',
        note: 'Auntie Bai caught the crescent on a fish hook. Listen for the pluck that frees it.',
      },
      {
        label: 'The full moon',
        name: 'a full moon',
        hue: 0xffcb65,
        reply: '“Hold it level, dear. The tides are still in there.”',
        note: 'Auntie Bai filled a bottle at high tide. A roll of strings follows the swell of the water.',
      },
    ],
  },
  {
    key: 'dream',
    mark: '夢',
    board: '拾夢齋',
    goods: 'Stolen dreams',
    seller: 'Little Lu',
    side: 1,
    z: 2,
    hint: 'The little fox across the street sells dreams he insists he found.',
    ask: '“Stolen? I found them on the clothesline. You can have one if you keep quiet.”',
    offers: [
      {
        label: 'Fly as a swallow',
        name: 'a swallow’s dream',
        hue: 0xfd8db8,
        reply: '“If you see a red scarf on a roof, that’s mine. I had a bad landing.”',
        note: 'Little Lu took a swallow’s dream down from the line. The flute dips once under the eaves.',
      },
      {
        label: 'Swim as a carp',
        name: 'a carp’s dream',
        hue: 0x63f8bc,
        reply: '“Keep your mouth shut when you wake up. I spat out a whole pond.”',
        note: 'Little Lu kept waking up with duckweed in his whiskers. The low strings swim under the tune.',
      },
    ],
  },
  {
    key: 'memory',
    mark: '憶',
    board: '舊時聲',
    goods: 'Memories',
    seller: 'Old Shen',
    side: -1,
    z: -2.5,
    hint: 'Beyond the two bright stalls an old fox repairs memories by ear.',
    ask: '“Your lantern came in yesterday. Asked for the sound of home. Which one was it?”',
    offers: [
      {
        label: 'Rain on the tiles',
        name: 'rain on the tiles',
        hue: 0xbdaaff,
        reply: '“Ah, yes. One cracked tile above the kitchen. Hear it?”',
        note: 'Old Shen kept a record of the leaky roof. Several little taps fall just before the beat.',
      },
      {
        label: 'The tea kettle',
        name: 'a singing kettle',
        hue: 0xff8948,
        reply: '“That’s the one. Watch its feet when I whistle.”',
        note: 'The lantern danced when Old Shen whistled. A high flute calls twice for tea.',
      },
    ],
  },
]
export function offerQuestion(stall, choice) {
  const offer = stall.offers[choice]
  return offer ? '“You have ' + offer.name + '. Have you come for an exchange?”' : stall.ask
}
export const stage = { key: 'shadows', z: -9.55, side: 0, goods: 'The nine shadows' }
export const bathStop = { key: 'bath', side: 1, z: 6.5, goods: 'Visit the capybaras' }
export const stops = [...stalls, bathStop, stage]
export const counterX = 3.3
export const teaHeight = 9
export const teaZ = -19
export const nextStop = (choices) => stalls.find(({ key }) => choices[key] == null) ?? stage
export const selection = (choices) => stalls.map(({ key, offers }) => offers[choices[key]])
export function marketNotes(choices) {
  const notes = {}
  for (const { key, mark, goods, hint, offers } of stalls) {
    const item = offers[choices[key]]
    notes[key] = { mark, title: item?.label ?? goods, hint, note: item?.note }
  }
  notes.bath = {
    mark: '橘',
    title: 'The citrus bath',
    hint: 'Across from Auntie Bai, two capybaras share a cedar bath. Look for the tangerine.',
    note: 'The little capybara nudged the fruit across the water. Its mother let you balance it on her head. Listen for three bubbles.',
  }
  notes.shadows = {
    mark: '影',
    title: 'Nine shadows',
    hint: 'Bring three trades to the musician at the far end of the street.',
    note: 'A single player sits before nine paper screens. Each shadow takes its turn. This seal plays the last arrangement you heard.',
  }
  notes.skyTea = {
    mark: '茶',
    title: 'The red panda’s teahouse',
    hint: 'After the performance, follow the paper lantern up to the teahouse.',
    note: 'In Pu Songling’s “A Fox Dream” (狐夢), a guest wakes from a feast with wine still on his breath. In our garden, check the second cup after you get back.',
  }
  return notes
}
