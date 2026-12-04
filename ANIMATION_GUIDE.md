# Character animation

Export each character as a skinned glTF 2.0 binary with embedded textures and in-place clips from Blender. Face positive Z in glTF coordinates. Use the clip names listed in ASSET_REQUIREMENTS. Put each action into an exported animation track before exporting.

The engine uses one AnimationMixer per character. Walking and running blend over 0.22 seconds, while movement is controlled by the player’s world position. Sing, Sit, Clap, Dance and Wave clips drive performance, ride and photo modes. The models are scaled to consistent heights at load time.

For a replacement character, check feet at ground level, knee bends during walking, elbow pose at the microphone and facial deformation. Inspect the GLB independently and test the stage close-up before sharing.

## Concert revision
The concert camera and lighting now share the audio playback clock. The shot schedule in src/concert.ts is an editable staging draft for the supplied recording. Its timestamps have not been annotated as verified vocal or musical section boundaries. Prepared vocal stems and manually reviewed viseme timings are still needed for precise singing. Existing clips provide a seated audience pose. Authored entrance, seating, microphone manipulation and paired bouquet handoff clips remain required for the complete cinematic brief.
