# Singing and mouth timing

Start the song with the performance player. A local Web Audio analyser estimates an opening amount from the recording and animates the companion’s open-vowel morph. Instrumental accompaniment affects this estimate.

For authored timings, use a clean, time-aligned vocal stem. Convert a copy with `ffmpeg -i vocals.wav -ac 1 vocals-mono.wav`. Run `rhubarb -f json -o cues.json vocals-mono.wav`. Place cues.json in public/audio and set lipSync to /audio/cues.json. The visible audio player should still point to the original song.

The reader uses mouthCues entries with start and end in seconds and Rhubarb letter values. The engine maps closed lips, narrow vowels, rounded vowels and open vowels to Rocketbox facial targets. X relaxes the mouth. Playback time comes from the media element so scrubbing keeps the mouth aligned. To show timed lyrics, add an original WebVTT file under public/audio and set captions to its /audio/ path.
