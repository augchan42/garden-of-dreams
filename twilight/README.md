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

## Comparison

I built the Three.js version before inspecting the Godot project. These captures use the same 1410 × 600 viewport. Godot 4.7.2 ran the First Reading demo from commit `ebf4c392` in a temporary copy. This excludes uncommitted work in the other checkout. The Three.js frames come from Chrome.

### Opening the garden

![Godot map](comparison/godot-map.jpg)

![Three.js opening view](comparison/twilight.jpg)

The map shows the relationship between the three named destinations immediately. In the new view, the bridge and the parasol give the player a reason to head across the water. The player has to walk to find out what lies behind the pavilion.

### Qinfang and the view from the bridge

![Godot Qinfang Pavilion](comparison/godot-pavilion.jpg)

![The approach to the bridge in Three.js](comparison/approach.jpg)

![Looking back from the bridge in Three.js](comparison/bridge.jpg)

Godot shows the covered passages and roof construction clearly. Its table offers a reading and explicit choices. In the new garden, walking changes the composition. The bridge hides the far bank, the figure disappears on approach, and the view from the crest reveals the starting pavilion across the pond.

For the walking experience I would keep the eye-level camera, a destination visible across water, and the return to the same view after the garden has changed. For navigation across the larger estate I would keep the map available on demand. A useful engine comparison would put both cameras on the same route with matched lighting and assets. This experiment changes all three.

### Scope and verification

The new layout takes liberties with the novel. It covers one circuit and two side paths. Distant buildings are scenery. It omits the original project's wider set of sites, command interface, and readings. The visitor is a painted silhouette on a plane. The lighting uses baked vertex colors, and the water uses a second camera. On slower devices the renderer reduces resolution.

Run `npm test` for path clearance, bridge height, blocking and camera rotation. Run `npm run smoke` with Chrome installed for a deterministic walkthrough, pause and resume, return to manual control, and viewport captures in `captures/`. This test advances the simulation independently of real time. It does not measure frame rate or test physical phone hardware.
