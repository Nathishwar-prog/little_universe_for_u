# Architecture

Next.js App Router exports static HTML. The title screen is pre-rendered. React loads the Three.js engine after garden entry. No account, application server or remote database is required by the game.

| Module | Responsibility |
| --- | --- |
| Adventure | Title, settings, touch controls, chapter travel, resume and journal |
| story and config | Chapter metadata, validated content defaults, browser-local persistence |
| engine | Renderer lifecycle, GLB loading, mixers, player and companion movement, gravity, camera interpolation, poses and PNG capture |
| world and landmarks | Seeded garden geometry, instanced scenery, stars, collectible parcels, confetti, Ferris wheel, lanterns and finale particles |
| Activity | State transitions for each chapter, local microphone analysis, wish deletion and keepsakes |
| Arcade, ArcadeProps and Props | Arcade rules, animated 3D game objects, gift and cake interaction previews |
| ambience | Web Audio music and interaction cues |

Movement uses a kinematic ground-and-obstacle controller. Rendering, lighting and animation use Three.js directly. The React components use local state and shared configuration. Settings dialogs pause world time and chapter exits release audio and microphone resources.
