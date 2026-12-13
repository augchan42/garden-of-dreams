# Why the Godot garden fell short

The original garden met a demanding production goal. It assembled fourteen sites, let a player travel between them, and supported a complete offline reading at Qinfang Pavilion. It fell short on the question that decided the next version. **What makes someone want to take the next few steps when the game has given them nothing to do?**

We chose [the Three.js walk](https://garden-of-dreams-twilight.vercel.app/) as the starting point for further development. This was a judgment about the experience. The two versions use different layouts, cameras, art and interactions, so these results cannot rank the engines.

## What changed the decision

### The first view

![The Godot map with three named destinations](../twilight/comparison/godot-map.jpg)

The Godot map answers “Where is Qinfang?” Three labels and the stream make the answer immediate. The overhead view also reveals the boundaries of the set. From here the most obvious action is to select a label.

![The view from the starting pavilion in Three.js](../twilight/comparison/twilight.jpg)

In the new opening, two lamps mark a path that turns out of sight. Across the water, someone is crossing the bridge. The player can see a destination and has a reason to wonder how to get there.

### The walk to Qinfang

![The original Godot arrival and reading controls](../twilight/comparison/godot-pavilion.jpg)

The Godot arrival shows the connections between buildings and gives the player a clear choice at the table. The railings, roofs and distant buildings have similar visual weight. The reading panel covers the foreground where the water and the next stretch of path could draw the eye.

A later [Godot walking prototype](https://garden-of-dreams-walk.vercel.app/) tried an eye-level path, drifting petals and a verse. Its covered passage frames the Qinfang sign well. The dark lattice and underside of the roof occupy much of the view, with little water visible between them. Lowering the camera alone left the composition problem in place.

![The approach from Qinfang in Three.js](../twilight/comparison/approach.jpg)

In the Three.js walk, the bridge hides the far bank. By the time the player reaches the crest, the figure has gone. Turning around reveals the starting pavilion reflected in the pond. The same building now tells the player how far they have come.

![The return view across the pond](../twilight/comparison/bridge.jpg)

The captures above use a 1410 × 600 viewport. The Godot frames come from the First Reading demo at `ebf4c392` in Godot 4.7.2. The later walking prototype is a separate web experiment. The Three.js frames come from Chrome. The new walk covers one loop and two side paths. It has no equivalent of the full estate or the reading system.

## What to keep

| Material | First use worth testing |
| --- | --- |
| [Qinfang site sheet](sites/qinfang-ting.md), [Blender sites](../blender/sites/) and [individual GLBs](../export/sites/) | Try the six-post pavilion and bronze table at the current waterline. Check the bridge sightline from the opening and the return view before adding more buildings. |
| [Bamboo court notes](sites/xiaoxiang-guan.md) and [site research](sites/) | Put one lit window behind the bamboo. Check that the player notices it from the path, then loses sight of it as the stems overlap. |
| [Offline cast](../godot/runtime/local_cast.gd), [catalog](../godot/data/hexagrams.json) and [tests](../godot/tests/test_local_cast.gd) | Use the existing coin cases to check a browser implementation. Offer a reading when the player approaches the table. Keep the pond visible until they choose it. |
| [Garden map](../godot/runtime/garden_overview.gd) and [map artwork](../godot/runtime/garden_overview_art.gd) | If the garden grows beyond one loop, try an optional map that returns the player to their previous view. |
| [Demo guide](demo-run-guide.md) and [acceptance tests](../godot/tests/demo_release_acceptance.gd) | Retain keyboard, pointer, replay and return checks when adding interactions. Test the approach to each site as well as the destination. |

For the first reuse test, change only the Qinfang model. Capture the opening, the turn onto the bridge and the view back from the crest with the same camera and light. Keep the model if its detail improves the close view while the distant figure and the route remain easy to see.

## Recover the original project

The annotated tag [archive/godot-case-study](https://github.com/augchan42/garden-of-dreams/tree/archive/godot-case-study) points to [79f4972b](https://github.com/augchan42/garden-of-dreams/commit/79f4972bbd42c75fd882c937940666c65a83419e), the last main commit before the handoff. It includes the merged garden map, the original [build instructions](https://github.com/augchan42/garden-of-dreams/blob/79f4972bbd42c75fd882c937940666c65a83419e/README.md), asset pointers and recovery tooling. The separate walking experiment and unpublished local changes are outside the tag.

```sh
GIT_LFS_SKIP_SMUDGE=1 git clone --branch archive/godot-case-study https://github.com/augchan42/garden-of-dreams.git garden-godot
cd garden-godot
```

Follow [asset setup](asset-storage.md) before opening the project. The binary assets require the existing R2 reader configuration. Run `python3 scripts/check_asset_checkout.py --profile active` to check the checkout. Then open `godot/project.godot` for the full garden or `godot/runtime/first_reading_demo.tscn` for the guided reading. See [recovery instructions](asset-storage-recovery.md) for a restore from a local backup.
