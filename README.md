# A Little Universe For You

A private birthday adventure with fifteen connected garden stops, an animated companion and a birthday performance of *My Favorite Person*.

## Personal media for this public source edition

Before testing or building the personalized experience, copy the original song to `public/audio/song.mp3` and the converted birthday-girl model to `public/models/girl.glb`. The owner-private source download includes both. These paths are ignored by Git. The licensed companion and its MIT notice are included here.

## Run locally

Install Node.js 22 or newer, then run `npm ci` and `npm start`. Visit the address printed by Next.js. Run `npm test` for the interaction suite and `npm run build` for the static production export in `out/`.

Choose **Open Your Surprise**. Walk with WASD or arrows, run with Shift, jump with Space and drag to orbit. Use E at a landmark. The chapter journal offers direct travel, including on touchscreens. If the browser cannot create a WebGL context, use the journal and chapter prompt to reach the song, letters and activities.

Content and asset paths live in `public/universe.json`. The included guides cover customization, media provenance, animation, hosting and verification.
