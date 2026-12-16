# ADR-002 · Show the player while walking

**Accepted on 16 December 2026 for the Three.js web game**

## Context

A first-person walk made it hard for players to see who they were controlling. The opening screen already offers four paths. A character creation step would delay the first walk, especially on small screens.

## Decision

Start with the Scholar and offer the Poet and Wanderer in the existing book. Give each a distinct silhouette and share the walking animation. Keep the choice for the current play session. Players can always choose first person. A stationary traveler holds their heading while the player turns the camera.

Show travelers on foot in [Grand View Garden](../areas/garden.md) and [Fox Spirit Night Market](../areas/market.md). Use the existing close views for conversations, discoveries, instruments and places where the lens cannot fit. The island flight and palace sequence keep their own cameras.

## Consequences

The original eye remains at the player's location. Use that position for collisions, footsteps, boarding and encounter distances. Use the displayed camera to render the scene and reflections and to locate a tapped stall. Moving the lens while walking must never move an interaction zone.

Check phone and desktop framing, pause and resume, switching in the book, the bamboo gate and pointing at a fox in the [walkthrough](../../smoke.mjs). Keep the portraits embedded in the [offline build](../release.md).
