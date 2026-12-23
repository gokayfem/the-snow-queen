# The Snow Queen • Northern Lights Edition

Forty short performances based on Hans Christian Andersen's story. The WebGL 2 book and the Atelier share 17 characters and 26 objects. The films have instrumental scores and sound effects. The optional SRT file follows the eight-minute edition.

## Playback

Open the offline HTML files together in a modern desktop browser. The reader accepts links such as `The-Snow-Queen.html#35`. The Atelier accepts links such as `Atelier.html?from=36#gerda`. The standalone builds contain the artwork, fonts, music and code. A static website build loads assets by URL. The 3D edition requires WebGL 2. A simpler illustrated reader is available when the graphics context cannot start.

Press C for illustrated contents, K to pause, T to replay, P for automatic playback, R for large type and optional device speech, G for snow and S for a postcard. Z switches between the spread and the close-up. Drag the close-up to orbit. Replay restores the directed camera. On narrow screens the scene appears above the text. When the device requests reduced motion, pages open on a still pose without transitions. Use the play control to see the performance.

Postcards save at 1080 × 1350. Still images use the current pose. Animated postcards render the complete scene in 315 frames, with one of three stereo excerpts from the score. The camera follows the scene even if the still image used a custom angle. Trigger Snow before opening Postcard to include snow in the clip. Video encoding needs a secure context and WebCodecs with H.264. Web Share, speech and persistent storage depend on browser support. Device speech is available in large type and uses the selected device voice. Word highlighting requires speech boundary events.

## Rebuild

Use Node.js with npm. Install Google Chrome for the browser checks or film capture. Use FFmpeg and ffprobe to finish the films. The included atlas files and prerecorded music are sufficient to build the app.

```sh
npm ci
npm run build
npm run web
npm test
```

The offline files are in `output/`. To serve the website, deploy the contents of `web/` together on a static HTTPS host. Keep the relative paths. The verification commands use a local test server and do not publish anything. `npm run verify` checks the reader, scene links, geometry, poses and neck continuity. `npm run postcards` checks the export path in Chrome. The web checks include reduced motion and the fallback without WebGL. To regenerate the visual index after staging changes, run `node tools/miniatures.cjs` and rebuild. When changing the cast, run `node tools/book.cjs` after building, copy `checks/pages.json` to `src/pages.json` and rebuild.

## Render the films

Use Python 3 with NumPy and SciPy for the music. OpenCV is only needed for optional diagnostics. The eight-minute film uses 1920 × 1080 at 30 fps, 40 chapters, stereo sound and switchable English subtitles. The 24-second trailer is 1080 × 1920 at 48 fps.

```sh
npm run preview:film
npm run render
python3 tools/music.py
bash tools/finish.sh
npm run vertical
python3 tools/music.py --vertical
ffmpeg -r 48 -i film/vertical/cut.h264 -i film/vertical/score.wav -c:v copy -c:a aac -ar 48000 -b:a 224k -movflags +faststart output/Northern-Lights.mp4
```

The earlier 60-second landscape edit can also be rendered with `npm run reel`, `python3 tools/music.py --reel` and `bash tools/finish.sh --reel`.

## Animation and assets

- src/direction.js sets the accent, camera movement and character reaction for each scene. src/wonder.js draws light trails, wind, droplets and snow in three dimensions. src/sound.js creates live effects. src/clip.js uses WebCodecs and mp4-muxer to encode animated postcards in the browser. The muxer is pinned in the lockfile and its MIT notice is included in the builds.
- catalog.json contains the original design prompts. shapes contains the processed Seedream 5.5 pigment atlases and view rectangles. The build is local. Unseen angles are interpretations. The Kay and Little Angel rigs resolve conflicting directions in the reference drawings.
- src/carver.js builds parametric surfaces. The portrait, costume, animal, object and lily modules construct the models. Gerda uses her own articulated hierarchy. The others use shader skinning and individually placed arm and face landmarks.
- src/storyboard.js contains the action cues for all 40 scenes. src/acting.js solves limb chains and samples Kestrel-localized poses at 120 Hz. src/company.js handles stage placement, linked palms, handheld objects and changes in camera distance. src/theatre.js builds the set and the seated royal figures. src/effects.js handles the ropes, clouds, tears, ice puzzle and other scene effects.
- src/paint.glsl and src/enamel.glsl animate the painted facial features. The gestures are stylized. Surface contact and fabric are hand-directed approximations, so extreme viewpoints can show small intersections.
- tools/show.cjs directs the cameras for both films. tools/music.py synthesizes the score, room reflections and sound cues. tools/pages.mjs creates the timed text and chapter index.
- tools/continuity.cjs follows connected silhouette pixels across the neck in 60 directions at rest, during the original gesture and during a story performance. This check does not measure expression quality or costume intersections. tools/blocking.cjs renders strips of timed poses for visual review. The optional commands `python3 tools/block.py` and `python3 tools/motion.py output/The-Snow-Queen-Animated.mp4` check for dark blocks and repeated frames.

## Credits

The story is a condensed English retelling of Hans Christian Andersen’s [The Snow Queen](https://www.gutenberg.org/ebooks/17860). The score is an original synthesized waltz.

Motion uses code from Kevin Ngo’s [Nightglass Kestrel](https://github.com/kevintngo/nightglass-kestrel/tree/ef3206a4ddedcd1707c52556d246a53dffc05e6f). Other credits include [Three.js](https://threejs.org/), [Shader Skills](https://github.com/gokayfem/shader-skills) and [GLSL Studies](https://github.com/gokayfem/glsl-studies). Notices are included in the builds.

Poly Haven supplied [rosewood](https://polyhaven.com/a/rosewood_veneer_02), [brown leather](https://polyhaven.com/a/brown_leather), [quatrefoil jacquard](https://polyhaven.com/a/quatrefoil_jacquard_fabric) and [snow](https://polyhaven.com/a/snow_02) materials. EB Garamond and Cinzel Decorative are distributed under the SIL Open Font License.

