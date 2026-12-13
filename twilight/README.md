# Garden of Dreams at twilight

A short first-person interpretation of Grand View Garden from *Dream of the Red Chamber*. The player can explore a loop around a lotus pond or take a guided walk of roughly 95 seconds. The route, buildings, trees, water, and music were made for this experiment. The two Chinese lines come from Lin Daiyu’s *Song of the Burial of Flowers* in chapter 27. The English rendering is original.

## Play

Open `dist/Garden of Dreams.html` in a WebGL 2 browser. To build it from source, use Node 22 and run `npm ci` and `npm run build` in this directory. The resulting file works offline. For development use `npm run dev`.

| Control | Action |
| --- | --- |
| WASD or up/down arrows | Walk |
| Drag or left/right arrows | Look around |
| Shift | Move faster |
| E or the on-screen prompt | Interact at the flower mound, chimes or tea table |
| Follow the path or G | Start, pause or resume the guided walk |
| M | Toggle audio |

On touchscreens, move with the left thumb and look with the right. Sound starts on the first gesture. You can look around during a guided walk or take over by walking manually. Reload to reset the encounters.

## Scope and verification

The layout takes liberties with the novel. It covers one circuit and two side paths. Distant buildings are scenery. The visitor is a painted silhouette on a plane. The lighting uses baked vertex colors, and the water uses a second camera. On slower devices the renderer reduces resolution.

The [Godot case study](../docs/godot-case-study.md) compares the first view and bridge approach and documents the archived project.

Run `npm test` for path clearance, bridge height, blocking and camera rotation. Run `npm run smoke` with Chrome installed for a deterministic walkthrough, pause and resume, return to manual control, and viewport captures in `captures/`. This test advances the simulation independently of real time. It does not measure frame rate or test physical phone hardware.
