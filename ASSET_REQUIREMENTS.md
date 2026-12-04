# Character and media assets

The supplied Blender birthday-girl scene included separate body, clothing, hair and facial meshes, a metarig beside the model, and no animation clips or skin weights. The browser conversion aligns the 29-bone armature, adds blended vertex weights, restores the face texture path, converts the face material, and embeds texture maps and in-place animation. Her head and face are rigged to move together.

The guide uses Microsoft Rocketbox Male Adult 01. The supplied male scene is a native Cinema 4D file; Blender cannot directly convert that format. To use the intended appearance, open `proyecto/pose t.c4d` in Cinema 4D, relink the included textures, and export GLB, or export a skinned FBX and convert it with Blender. Include rest pose, skin weights, animation and facial shapes in the export. Verify texture paths and usage rights before replacing the guide.

## Drop-in model contract

- Replace `public/models/girl.glb` or `public/models/boy.glb` with a single binary glTF 2.0 file including textures. Keep textures within 2048 pixels per side for mobile.
- Use Y up, front toward positive Z, feet centered at the origin, and height in meters. Export in-place locomotion so the game controls movement.
- Name animation clips `Idle`, `Walk`, `Run`, `Sing`, `Wave`, `Clap`, `Dance`, `Sit`, `Stand`, `Gift`, `Smile`, `Surprise`, `Jump`, `Land` and `Turn`. The shipped files include all fifteen. Several clips have subtle body-only poses suitable for blending.
- The companion has 80 joints and ten facial targets. Open vowels use `AA_VI_10_aa`, `AA_VI_12_I`, and `AA_VI_13_O`. Lip closure uses `AA_VI_01_PP`. Eye blink and smile targets are present. Map equivalent targets when replacing the guide.
- The opening of the mouth driven by a music envelope is approximate because the full song contains instruments. A vocal stem plus timed mouth cues improves lip movement.

## Personal media

No recipient name, sender name, private photographs, voice clips, personal movie, dated memories or final personal letter came with the upload. Use the personalization guide to replace the authored defaults with your own material. Keep personal footage compressed, use local relative paths, and preview each item with audio playback enabled.
