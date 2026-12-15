# Mandarin dialogue and captions

[Web game index](README.md) · [Market](areas/market.md) · [Palace](areas/palace.md)

| Speaker | Lines | Source |
| --- | --- | --- |
| Auntie Bai | Greeting, two replies, two exchanges | [Moon stall](../market/trades.js) |
| Old Shen | Greeting, two replies, two exchanges | [Memory stall](../market/trades.js) |
| Dragon King | Invitation and question at the table | [Banquet](../palace/invitation.js) |

The [recording](../voices/mandarin.mp3) contains twelve Mandarin lines generated with ElevenLabs. Auntie Bai uses Lily. Old Shen and the Dragon King use separate Voice Design performances. The [loader](../voices/recordings.js) decodes the embedded audio on the first spoken line. The browser makes no speech service requests.

## Other voices by area

- [Grand View Garden](../secrets.js) uses brass for the question behind the paper screen. The poems and inscriptions appear as text.
- [The island](../voyage.js) uses text for the butterfly dream, the question on waking and the transformation of Kun into Peng. The wind, music and player’s notes provide the sound.
- [The market](../market/visit.js) uses brass for [Little Lu’s stall](../market/trades.js), Lady Ying and the red panda at the teahouse. The bath has bubbles and a caption.
- [The palace](../palace/visit.js) uses brass for Pearl and the carp. The rabbit arrives without speaking.

## Editing a line

1. Find the line by speaker and English text. Update its [phrases](../voices/takes.json) along with the story. The English fragments joined with spaces and surrounded by curly quotes must match the dialogue exactly. A missing match falls back to the speaker’s brass voice.
2. Keep the Traditional Chinese transcript in spoken order. Each phrase has Chinese text, an English translation, one onset per spoken character and the end of the last syllable. Times are hundredths of a second from the start of the clip. Punctuation shares the preceding syllable. Listen for pauses and correct the timing against the final audio.
3. The two numbers in `zh` give the start and duration in seconds within the recording. Leave 0.2 seconds of silence before, between and after clips. If the audio changes, check the offsets of later lines.

[Timing](../voices/timing.js) divides each English phrase among its words by length. Translation can change word order. The [captions](../voices/captions.js) and [mouth movements](../speech.js) use the audio clock. The [mixer](../ensemble.js) lowers the instruments during a recording. Muting, opening the book or switching tabs stops the voice. The text stays in place until the player moves on. Replay restarts the current line and enables sound.

## Checking a change

- Run `npm test` for [script coverage and timing](../recordings.test.js) and [brass voices](../speech.test.js).
- Run `npm run listen -- --cast` for all Mandarin lines in `captures/cast.wav` and `npm run listen -- --voices` for the nine brass voices in `captures/voices.wav`. Six characters always use brass. The other three can use it if decoding fails.
- Run `npm run build` and `npm run smoke -- --portrait`. Check [the market](../market-walk.mjs) and [the palace](../palace-walk.mjs) in Chrome. Try answering mid-sentence, replaying, muting and reading the book. A reply should replace both captions. The previous voice should stay silent.
