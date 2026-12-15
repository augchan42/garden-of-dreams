import { captionTrack } from './timing.js'

function row(lang, name, parts) {
  const line = document.createElement('span')
  line.lang = lang
  line.className = name
  let group = line
  for (const part of parts) {
    // Prefer line breaks between Chinese phrases, keeping punctuation attached.
    if (part.newPhrase) {
      group = document.createElement('span')
      line.append(group)
    }
    if (lang === 'en' && line.childNodes.length) line.append(' ')
    const span = document.createElement('span')
    span.textContent = part.text
    group.append(span)
    part.node = span
  }
  return line
}

export function mountCaptions(target, take, replay) {
  const { syllables, words, progress } = captionTrack(take)
  const button = document.createElement('button')
  button.className = 'replay-line'
  button.title = 'Replay in Mandarin'
  button.setAttribute('aria-label', button.title)
  button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
    stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 8a9 9 0 1 1-.6 6M4 3v5h5"/><path d="m10 8 6 4-6 4z" fill="currentColor" stroke="none"/>
  </svg>`
  button.onclick = replay
  target.dataset.line = take.line
  target.classList.add('bilingual')
  target.replaceChildren(
    row('zh-Hant', 'mandarin', syllables),
    row('en', 'translation', words),
    button,
  )

  if (take.setting) {
    const label = document.createElement('span')
    label.className = 'setting'
    label.textContent = take.setting
    target.prepend(label)
  }

  // Advance both rows from the same audio sample. Leave the live region's
  // text alone so a screen reader only announces the line once.
  const parts = [...syllables, ...words]
  let previous = 0
  function draw(seconds) {
    const position = seconds == null ? 0 : progress(seconds)
    if (position === previous) return
    previous = position
    for (const part of parts) {
      const { node, start, end } = part
      const state = position <= start ? '' : position >= end ? 'sung' : 'current'
      if (state !== part.state) {
        part.state = state
        node.className = state
        if (!state) node.style.removeProperty('--fill')
      }
      if (state === 'current') {
        node.style.setProperty('--fill', (100 * (position - start)) / (end - start) + '%')
      }
    }
  }
  function remove() {
    target.classList.remove('bilingual')
    delete target.dataset.line
    target.replaceChildren()
  }
  return { draw, remove }
}
