# Garden of Dreams at twilight

A short interpretation of Grand View Garden from *Dream of the Red Chamber*. The player can explore a loop around a lotus pond or take a guided walk of roughly 95 seconds. The route, buildings, trees, water, and music were made for this experiment. The two lines at the flower mound and lantern release come from Lin Daiyu’s *Song of the Burial of Flowers* in chapter 27. The English renderings are original.

[Web game index](docs/README.md) · [Release guide](docs/release.md)

## Play

Open `dist/Garden of Dreams.html` in a WebGL 2 browser. To build it from source, use Node 22 and run `npm ci` and `npm run build` in this directory. The resulting file works offline. For development use `npm run dev`.

| Control | Action |
| --- | --- |
| WASD or up/down arrows | Walk |
| Drag or left/right arrows | Look around |
| Shift | Move faster |
| E or the on-screen prompt | Investigate a discovery or interact with the garden |
| Book icon or B | Choose a traveler, read clues and replay music |
| Home icon beside the book or H | End the current route and return to all four destinations |
| Red seal in the book | Play a chapter piece or stop it by tapping the same seal again |
| V | Cycle through the Scholar, Poet, Wanderer and first-person view |
| Follow the path or G | Start, pause or resume the guided walk |
| M | Toggle audio, including while reading |
| Circular arrow beside bilingual dialogue | Replay the Mandarin line and turn sound on |
| Tap or sweep across the chimes, or press 1–9 | Play a phrase at the bamboo grove |
| E or Escape at the chimes | Resume the walk |
| Sail in a gourd | Follow the boardwalk to the boat and cross the pond |
| WASD and drag while dreaming | Steer the butterfly. Look up or down as you fly to change height |
| Tap a hollow or press 1–3 | Play a note on the island |
| Sail back or G on the island | Return to the same place on the boardwalk |
| Visit the fox market or N at the bamboo grove | Enter the night market |
| E or tap a fox | Approach a stall and speak to its owner |
| 1 or 2 at a stall | Pick an offer |
| Escape during a conversation | Step away |
| Leave market or G | Return to the garden |
| Dive to the palace or P on the moon bridge | Visit the Dragon King |
| Tap an instrument or press 1, 2 or 3 | Add a bell, drum or rest to a four-beat pattern |
| Undo or Backspace | Remove the last beat |
| R when prompted | Keep exploring or play another concert |
| Leave palace or G | Return to the opening screen or the moon bridge |

On touchscreens, move with the left thumb and look with the right. Sound starts on the first gesture. You can look around during a guided walk or take over by walking manually. Choose **Home** to return to the opening pavilion. Each route starts from the beginning. You keep your traveler, discoveries, trades and sound setting until you reload the page.

## Travelers

Start walking as the Scholar. To change, open the book in the garden or fox market. Choose the Poet with a folded parasol, the Wanderer with a straw hat or **First-person view**. Choosing from the opening book starts the guided walk. Changing during a walk keeps your place. The selection lasts until you reload.

Pause the guide and drag to see your traveler’s face. On a phone, drag on the right. The camera moves in for conversations, discoveries and instruments. The island and palace use their own views. When you return to the path, your traveler returns too.

## The island

Choose **Sail in a gourd** at the start, or board from the first straight stretch of the western walk just after the butterflies. The island is optional. A guided walk resumes after you sail back. If you boarded on foot, you keep manual control.

Rest under the tree. Let the butterfly circle the garden or steer it yourself. Choose **Wake under the tree** to come back. You can also walk straight to the perforated stone on the other side of the landing. Listen, then play all three openings in any order. Choose **Follow the wind**. The zither plays the three pitches in the order you first sounded them, an octave lower. When the bird spreads its wings the flute takes up your phrase. The seal in the book remembers the last version you heard.

## Fox Spirit Night Market

The [market](docs/areas/market.md) is an original story inspired by Pu Songling’s *Strange Tales from a Chinese Studio*. Trade for moonlight, a stolen dream and a memory. After meeting Auntie Bai you can visit the capybaras across the street. Change your choices and the musician plays a different arrangement. Follow the lantern up to the red panda’s teahouse.

## Dragon King’s Crystal Palace

Choose **Dive to the palace** or take the [route through the moon bridge](docs/areas/palace.md). Open the shell and feed the carp, or head straight to the orchestra. Choose four beats and **Call the four seas**. The Dragon King will lead you to a banquet above the roofs.

## Garden notes

Look for the star beside an optional prompt, even during a guided walk. The book contains a clue for each unopened entry. Finding an object replaces its clue with a chapter note. Walking pauses while the book is open. Tap a red seal to turn sound on and play that discovery’s music once. Tap the same seal again or choose **Stop music** at the bottom of the book to end the piece early. The background music continues. Choosing another seal switches pieces. Closing the book ends the replay.

<details>
<summary>Literary references and spoilers</summary>

- [Chapter 27](https://zh.wikisource.org/zh-hant/紅樓夢/第027回) pairs Baochai’s pursuit of two butterflies with Daiyu’s burial of flowers. The overheard question in the game is imagined dialogue.
- [Chapter 8](https://zh.wikisource.org/zh-hant/紅樓夢/第008回) gives the inscriptions on Baoyu’s jade and Baochai’s gold lock. Inspect both in either order to see them side by side.
- [Chapter 70](https://zh.wikisource.org/zh-hant/紅樓夢/第070回) describes a butterfly kite in the bamboo and the custom of letting kites carry away misfortune.
- [Chapter 1](https://zh.wikisource.org/zh-hant/紅樓夢/第001回) tells of Crimson Pearl’s debt of tears. After finding the butterflies, jade, kite and lock, return to the starting pavilion.
- [Chapter 76](https://zh.wikisource.org/zh-hant/紅樓夢/第076回) gives Xiangyun and Daiyu’s Mid-Autumn couplet. Toss a pebble from the moon bridge to see the crane. This encounter is optional even for the Crimson Pearl ending.

The island has its own pages in the book. These two sources supply the stories and the short Chinese passages.

- [逍遙遊, Inner Chapter 1](https://zh.wikisource.org/zh-hant/莊子/逍遙遊) opens with Kun and Peng. Near the end Huizi puzzles over the uses of a great gourd and a crooked tree.
- [齊物論, Inner Chapter 2](https://zh.wikisource.org/zh-hant/莊子/齊物論) opens with wind sounding through hollows and ends with Zhuang Zhou’s butterfly dream.

The island, the instrument and its effect on the pond are inventions for this game.
The encounters rearrange these events and use original English dialogue and condensed translations.
</details>

## Dialogue

Listen for two whispers behind the paper screen and a question when you wake under the crooked tree. All three market merchants and the Dragon King also speak Mandarin. Traditional Chinese appears above the English translation. Gold follows each syllable. Teal follows the corresponding English phrase. The circular arrow plays the same line again without making a choice. Both captions stay visible when sound is off.

Lady Ying, the red panda, Pearl and the carp use short, wordless brass sounds. Each speaker’s mouth follows the sound. Answering, walking away or opening the book ends the line. M mutes voices and music together.

The standalone file includes the [Mandarin recordings](voices/mandarin.mp3) generated with ElevenLabs. Playback and [brass synthesis](speech.js) work offline. See [dialogue and timing](docs/dialogue.md) for the script, audio checks and caption tests.

## Music

*A crane over the pond* is an original 48-bar score in 4/4 at 80 bpm. The zither and flute trade phrases over harp, cello and violin. Discoveries briefly lower the melody while their own themes play. Each browser schedules music locally on its audio clock. The music continues while reading and pauses in a hidden tab.

*The fox who sold the moon* is a 72-bar market score in 6/8 at 96 dotted quarter notes per minute. The opening borrows the garden melody. Short zither strokes and slides on the violin use the same sample bank as the garden. The woodblock is synthesized. Each trade has two musical phrases. The musician plays the three you chose in one of eight arrangements.

*A seat for the moon* has 40 bars in 3/4 at 75 bpm. A filtered zither plays the lower part and the flute answers. The bell, drum and bubbles are synthesized. The turtles play your rhythm in a separate 24-second piece. The chapter notes let you hear the most recent performance again.

At the bamboo grove, choose **Play the chimes**. Play three or more notes and pause for a second. The flute plays back up to the last five pitches. Leaving the chimes resumes the route.

The standalone file embeds 21 individual CC0 samples in `instruments.mp3`. They are trimmed, levelled and arranged in four-second mono slots at 32 kHz. The source order matches `ensemble.js`.

| Library | Instrument and source files in order |
| --- | --- |
| [Versilian Community Sample Library](https://github.com/sgossner/VCSL/tree/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Chordophones/Zithers/Dan%20Tranh/Normal) | Đàn tranh, D♯2 C♯3 F♯3 B3 D♯4 F♯4, `_mf_1` |
| [VS Chamber Orchestra Community Edition](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e) | Flute susvib E3 A3 C4 E4, cello section susvib E1 B1 D2 A2, violin section susVib A2 D3 A3 (all v1, first take), harp D2 A2 E3 B3 (mf) |

VSCO recordings by Sam Gossner and Simon Dalzell, sample cutting by Elan Hickler/Soundemote. [Versilian Studios](https://versilian-studios.com/vsco-community/) publishes both libraries.

## Scope and verification

The layout takes liberties with the novel. The [area guides](docs/README.md) list the playable routes. Distant buildings are scenery. The figure crossing the bridge is a painted silhouette on a plane. The three playable travelers use 3D models with a shared walk cycle. The lighting uses baked vertex colors. The water reflects a second camera. During the first part of Kun’s ascent a separate layer shows the swimming fish beneath the waves. On slower devices the renderer reduces resolution.

The [Godot case study](../docs/godot-case-study.md) compares the first view and bridge approach and documents the archived project.

Run `npm test` for movement, audio, market choices, all 81 palace rhythms and documentation checks. With Chrome installed, run `npm run listen` to render the score through the Web Audio mixer to `captures/garden.wav`, including six seconds after the repeat. Add `-- --cues` to hear the walking route’s themes. Run `npm run listen -- --island` for the 96-second island mix in `captures/island.wav`. Run `npm run listen -- --market` for the market mix. Run `npm run listen -- --palace` to hear the dive, concert, procession and banquet in `captures/palace.wav`. Run `npm run smoke` with Chrome installed for a deterministic walkthrough of each area, music replay and viewport captures in `captures/`. Add `-- --portrait` to check the takeoff, opening screen, market and palace in portrait. Run `npm run smoke -- --market --portrait` to focus on the market or `npm run smoke -- --palace --portrait` for the palace. This test advances the simulation independently of real time. It does not measure frame rate or test physical phone hardware.
