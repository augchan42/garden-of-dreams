// Render the browser's actual mixer without waiting for the full walk.
// Open captures/garden.wav to audition the mix including the loop boundary.
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { createServer } from 'vite'
import { chromium } from 'playwright'

const route = ['cast', 'voices', 'palace', 'market', 'island'].find((name) =>
  process.argv.includes('--' + name),
)
const tour = route ?? (process.argv.includes('--cues') ? 'garden' : null)
const server = await createServer({ server: { host: '127.0.0.1' } })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  const chunks = []
  await page.exposeFunction('save', (chunk) => chunks.push(Buffer.from(chunk, 'base64')))
  await page.route('**/sound-check', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<title>Audio</title>' }),
  )
  await page.goto(server.resolvedUrls.local[0] + 'sound-check')
  const { peak, low, high, width } = await page.evaluate(async (tour) => {
    const { loadNotes, ensemble } = await import('/ensemble.js')
    const { duration, northernTheme } = await import('/score.js')
    const { courtDuration, fourSeas } = await import('/palace/score.js')
    const { marketDuration, nineShadows, tradeTheme } = await import('/market/score.js')
    const rate = 44100
    const cast = []
    let cursor = 0.15
    if (tour === 'cast') {
      const { takes } = await import('/voices/timing.js')
      for (const take of takes) {
        cast.push({ at: cursor, take })
        cursor += take.zh[1] + 0.32
      }
    }
    const seconds = {
      cast: Math.ceil(cursor * rate) / rate,
      garden: duration + 6,
      island: 96,
      market: marketDuration + 6,
      palace: courtDuration + 6,
      voices: 24,
    }[tour ?? 'garden']
    const ctx = new OfflineAudioContext(2, seconds * rate, rate)
    const band = ensemble(ctx, ctx.destination, await loadNotes(ctx))
    if (tour === 'market' || tour === 'palace') band.changeScore(tour)
    if (tour === 'cast') {
      const { recordings } = await import('/voices/recordings.js')
      const load = recordings(ctx)
      for (const { at, take } of cast) {
        const clip = await load(take)
        if (!clip) throw Error('Missing recording ' + take.line)
        ctx.suspend(at).then(() => {
          band.voices.speak(take.actor, take.line, clip)
          ctx.resume()
        })
      }
    } else if (tour === 'voices') {
      const { stalls } = await import('/market/trades.js')
      const { behindScreen, wakingQuestion } = await import('/voices/lines.js')
      const lines = [
        [0.24, 'moon', stalls[0].ask],
        [2.8, 'dream', stalls[1].ask],
        [4.72, 'memory', stalls[2].ask],
        [
          7.47,
          'shadows',
          '“My shadows each want a tune. Bring me moonlight, a dream and a memory.”',
        ],
        [9.95, 'skyTea', '“Hear the rain? Your little friend came in to dry off.”'],
        [12.35, 'jelly', '“The banquet! I’ve overslept.”'],
        [13.99, 'carp', '“Only eleven? I counted twelve cakes.”'],
        [16.11, 'king', '“Did you bring her from the bridge?”'],
        [18.7, 'wings', behindScreen],
        [21.36, 'zhou', wakingQuestion],
      ]
      for (const [at, id, words] of lines)
        ctx.suspend(at).then(() => {
          band.voices.speak(id, words)
          ctx.resume()
        })
    } else band.schedule(0, seconds)
    if (tour && tour !== 'voices' && tour !== 'cast') {
      // Each route has its own listening pass so no call cuts the next one short.
      const island = [
        [9.57, 'gourd'],
        [26, 'shade'],
        [30.26, 'dreaming'],
        [49.11, 'wind'],
        [55.2, 1],
        [56.15, 0],
        [57.23, 2],
        [58.52, 'peng'],
        [82.45, 'return'],
      ]
      const garden = [
        [5, 'wings'],
        [18, 'jade'],
        [30, 'flowers'],
        [44, 'bridge'],
        [46, 'crane'],
        [61, 'kite'],
        [69, 'bamboo'],
        [85, 'pair'],
        [94, 'tea'],
        [96, 'lanterns'],
        [108, 'tears'],
        [123, 'gold'],
        [132, 'chimes'],
      ]
      const invitation = [0, 1, 2, 0]
      const palace = [
        [1.54, 'tide'],
        [12.72, 'jelly'],
        [23.92, 'carp'],
        [37.5, 0],
        [38.25, 1],
        [39.75, 0],
        [42, 'fourSeas'],
        [69.35, 'procession'],
        [93.81, 'moonGuest'],
      ]
      const market = [
        [11.5, 'moon'],
        [17.7, 'bath'],
        [27, 'dream'],
        [36, 'memory'],
        [42, 'shadows'],
        [61, 'rise'],
        [71.68, 'skyTea'],
      ]
      const choices = { moon: 0, dream: 1, memory: 0 }
      const events = { palace, market, island, garden }
      for (const [at, name] of events[tour]) {
        ctx.suspend(at).then(() => {
          if (name === 'fourSeas') band.cue(name, fourSeas(invitation).phrase)
          else if (tour === 'palace' && typeof name === 'number') band.strikePalace(name)
          else if (name === 'chimes') {
            band.chime(69, 0.1)
            band.answer([66, 69, 71, 74])
          } else if (name === 'peng') band.cue(name, northernTheme([1, 0, 2]))
          else if (name === 'shadows') band.cue(name, nineShadows(choices))
          else if (name in choices) band.cue(name, tradeTheme(name, choices[name]))
          else if (typeof name === 'number') band.blow(name)
          else band.cue(name)
          ctx.resume()
        })
      }
    }
    const buffer = await ctx.startRendering()
    const l = buffer.getChannelData(0)
    const r = buffer.getChannelData(1)
    for (const { at, take } of cast) {
      const end = Math.floor((at + take.zh[1]) * rate)
      const line = l.subarray(Math.ceil((at + 0.12) * rate), end)
      if (!line.some((v) => Math.abs(v) > 0.05)) {
        throw Error('Silent recording ' + take.line)
      }
    }
    let peak = 0,
      low = 1,
      high = 0,
      width = 0
    const data = new Int16Array(l.length * 2)
    // Measure the whole render in roughly three-second windows. A spoken
    // script can end between bars, so never add a silent bar to fill one.
    const windows = Math.max(1, Math.round(l.length / (rate * 3)))
    for (let n = 0; n < windows; n++) {
      const start = Math.round((n * l.length) / windows)
      const end = Math.round(((n + 1) * l.length) / windows)
      let power = 0
      for (let i = start; i < end; i++) {
        peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i]))
        power += l[i] ** 2 + r[i] ** 2
        width += (l[i] - r[i]) ** 2
        data[i * 2] = l[i] * 32767
        data[i * 2 + 1] = r[i] * 32767
      }
      const rms = Math.sqrt(power / (2 * (end - start)))
      low = Math.min(low, rms)
      high = Math.max(high, rms)
    }
    const bytes = new Uint8Array(data.buffer)
    for (let i = 0; i < bytes.length; i += 32768)
      await window.save(btoa(String.fromCharCode(...bytes.subarray(i, i + 32768))))
    return { peak, low, high, width: Math.sqrt(width / l.length) }
  }, tour)
  console.log({ peak, low, high, width })
  const pcm = Buffer.concat(chunks)
  const header = Buffer.alloc(44)
  header.write('RIFF')
  header.writeUInt32LE(pcm.length + 36, 4)
  header.write('WAVEfmt ', 8)
  header.writeUInt32LE(16, 16)
  header.writeUInt16LE(1, 20)
  header.writeUInt16LE(2, 22)
  header.writeUInt32LE(44100, 24)
  header.writeUInt32LE(176400, 28)
  header.writeUInt16LE(4, 32)
  header.writeUInt16LE(16, 34)
  header.write('data', 36)
  header.writeUInt32LE(pcm.length, 40)
  await mkdir('captures', { recursive: true })
  await writeFile('captures/' + (route ?? 'garden') + '.wav', Buffer.concat([header, pcm]))
  assert.ok(peak < 0.96 && peak > 0.2, 'check headroom')
  assert.ok(low > 0.009 && high < 0.23, 'check quiet passages and loudest bars')
  assert.ok(width > 0.005, 'check stereo field')
} finally {
  await browser.close()
  await server.close()
}
