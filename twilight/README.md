# Garden of Dreams at twilight

A short first-person interpretation of Grand View Garden from *Dream of the Red Chamber*. The player can explore a loop around a lotus pond or take a guided walk of roughly 95 seconds. The route, buildings, trees, water, and music were made for this experiment. The two Chinese lines come from Lin Daiyu’s *Song of the Burial of Flowers* in chapter 27. The English rendering is original.

## Play

Open `dist/Garden of Dreams.html` in a WebGL 2 browser. To build it from source, use Node 22 and run `npm ci` and `npm run build` in this directory. The resulting file works offline. For development use `npm run dev`.

| Control | Action |
| --- | --- |
| WASD or up/down arrows | Walk |
| Drag or left/right arrows | Look around |
| Shift | Move faster |
| E or the on-screen prompt | Investigate a discovery or interact with the garden |
| Book icon or B | Read clues and chapter notes |
| Follow the path or G | Start, pause or resume the guided walk |
| M | Toggle audio |

On touchscreens, move with the left thumb and look with the right. Sound starts on the first gesture. You can look around during a guided walk or take over by walking manually. Reload to reset the encounters.

## Garden notes

Look for the star beside an optional prompt, even during a guided walk. The book contains a clue for each unopened entry. Finding an object replaces its clue with a chapter note. The game pauses while the book is open.

<details>
<summary>Literary references and spoilers</summary>

- [Chapter 27](https://zh.wikisource.org/zh-hant/紅樓夢/第027回) pairs Baochai’s pursuit of two butterflies with Daiyu’s burial of flowers. The overheard question in the game is imagined dialogue.
- [Chapter 8](https://zh.wikisource.org/zh-hant/紅樓夢/第008回) gives the inscriptions on Baoyu’s jade and Baochai’s gold lock. Inspect both in either order to see them side by side.
- [Chapter 70](https://zh.wikisource.org/zh-hant/紅樓夢/第070回) describes a butterfly kite in the bamboo and the custom of letting kites carry away misfortune.
- [Chapter 1](https://zh.wikisource.org/zh-hant/紅樓夢/第001回) tells of Crimson Pearl’s debt of tears. After the other four discoveries, return to the starting pavilion.

The encounters rearrange these events and use original English dialogue and condensed translations.
</details>

## Scope and verification

The layout takes liberties with the novel. It covers one circuit and two side paths. Distant buildings are scenery. The visitor is a painted silhouette on a plane. The lighting uses baked vertex colors, and the water uses a second camera. On slower devices the renderer reduces resolution.

The [Godot case study](../docs/godot-case-study.md) compares the first view and bridge approach and documents the archived project.

Run `npm test` for path clearance, bridge height, blocking and camera rotation. Run `npm run smoke` with Chrome installed for a deterministic walkthrough, pause and resume, return to manual control, and viewport captures in `captures/`. This test advances the simulation independently of real time. It does not measure frame rate or test physical phone hardware.
