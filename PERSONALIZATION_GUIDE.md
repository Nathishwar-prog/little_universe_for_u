# Make the garden yours

Edit `public/universe.json` before building. Paths such as `/audio/song.mp3` begin at the public directory. Put private media in this folder and use same-origin URLs for playback and portrait capture.

| Field | What to change |
| --- | --- |
| recipient, creator | Recipient’s name or nickname and your name. These appear in the reveal and credits. |
| girl, boy | Skinned GLB models. See ASSET_REQUIREMENTS and ANIMATION_GUIDE for axes, clips and morphs. |
| song, songTitle | Recording and display title. The included MP3 is the original upload. |
| lipSync | Optional Rhubarb JSON file. See LIPSYNC_GUIDE. |
| memories | Add objects with title, description, image and optional audio. The museum and fallback cinema use this array. |
| video, voice | Optional MP4 and voice recording. Empty paths select the garden slideshow and written greeting. |
| gifts, chest | Seven parcel rewards in order, followed by the all-gifts message. |
| letters, finalLetter | Tree notes and the final birthday letter. Use JSON newline escapes for paragraphs. |
| quiz | Each question has answers and a zero-based correct index. The first question also unlocks the secret room. |
| disabledChapters | Enter zero-based chapter indices 4 through 13 to omit optional activities from the journal and next-stop route. |

Use original personal material when available. The default gallery describes the garden itself. Reload after editing. Rebuild and redeploy after editing the source of a hosted copy. See DEPLOYMENT_GUIDE for recipient access.
