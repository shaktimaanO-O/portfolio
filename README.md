# Veer Bhadra Singh — Developer Portfolio

React, Vite, TypeScript and Tailwind. The portfolio follows an illustrated trekker through a trail journal, hands-on project stations, contest standings, and expandable goals. The summit includes a message box that opens an email draft.

## Setup

```bash
npm install
npm run dev
npm run build
npm run preview
```

Requires Node 20.9 or later in the 20.x line, or Node 22 or later. Static hosts can serve the production build from `dist`.

## Make it yours

- Edit the profile, links, projects and milestones in `src/data/portfolio.ts`.
- The résumé links use `public/Veer_Bhadra_Singh_Resume.pdf`. Update `profile.resume` if the filename changes.
- Day and night colors are controlled by the CSS variables in `src/index.css`.

## Photographic expedition

The page visits a green valley at Base Camp, a rocky pass at the snowline, and the snowy 4,200 m summit. A taller peak beyond the summit closes the route. The original elevation markers and section links provide navigation through the page.

`src/components/PhotoBackdrop.tsx` moves across one continuous panorama from the green valley to the snowline and summit. The camera moves closer at the pass before pulling back for the summit. On desktops with a mouse, the foreground responds a little more to the pointer than the distant ridges. Clouds drift independently, and mist and sparse windblown snow build near the pass and clear at the summit. The day and star-filled night variants share the same framing. Their WebP files and the transparent foreground layer are in `src/assets/photos/expedition/`. Reduced motion jumps to still viewpoints within the panorama, with still clouds and mist, no pointer tracking, and no snowfall animation.

The previous terrain prototype and its verification tools are available in the workspace. The photographic portfolio uses standard browser images and CSS.

## ImageGen prompts

The built-in ImageGen tool generated the expedition imagery and the transparent cloud. Image variants use the same scene, camera direction and responsive focal area.

**Continuous daytime panorama**

> Photorealistic-natural, a single ultra-wide 3:1 panoramic photographic matte for a scroll-driven alpine trekking website. A continuous geographically connected Himalayan mountain slope seen in an oblique ground-level perspective from alongside a long ridgeline. Show one uninterrupted trail that runs diagonally from lower left to middle right across connected terrain. Compose for three overlapping detailed viewport crops. In the left third, a lush green alpine valley with conifers, textured grassy nearby slope and a dirt trail starts low in frame. In the middle third, that same slope visibly rises and gently loses grass, with tan and grey slate, scree, and patches of snow on a rough mountain pass; the path continues across it. In the far-right third, the path and near rocky ridge climb to a wholly snow-covered lower summit, with a much taller majestic steep snowy peak beyond the glacial gap near x=84% of the frame. The distant tall peak belongs to the ridge system and is clear against the sky. Maintain a mostly clear open blue sky in the upper quarter along the entire width. Large photographic foreground details, natural crisp sunlight and distant atmospheric perspective. Vary geology and elevation seamlessly. Horizontal composition, width three times height, panoramic image runs off both sides. One continuous landscape with one coherent perspective and one color grade. No panel divisions or compositions pasted side-by-side, no lettering, flags, people, buildings, clouds, frame or watermark.


**Night version of the panorama**

> Lighting-weather edit. Preserve this exact ultra-wide 3:1 panorama without cropping, shifting the mountains, or changing the geography. Keep every element at the same place and scale including the continuous trail, left green valley, gray center pass, the white lower summit and the taller distant snowy mass on the far right. Change the time to clear midnight with a deep navy star-filled sky. Natural small bright stars across the entire width, limited to the real sky above the ridges. Off-frame moonlight reveals the path, cool snow, forest and dark terrain in readable, realistic midtones. Real mountain astrophotography, no moon disk, no clouds, no text, frame or extra objects.


**Depth layer for the nearest terrain**

> Exact-position foreground extraction for 2D depth compositing. Maintain the same ultra-wide 3:1 canvas, framing, camera perspective, left-to-right arrangement, and placement of the original terrain. Preserve only the nearest mountain ground that touches the bottom of the original photo: green grasses, stones and near pine tips on the left; rough rocky ground on the central lower margin; a small snowy near rim on the right. Keep the nearest foreground confined to the lower 30 percent overall, with a natural irregular silhouette and the walking path visible behind it. Completely remove the sky, valleys, middle slopes, background mountain peaks, and all scenery above the nearby foreground to true transparent alpha. The foreground runs off the bottom edge and fades into tiny soft natural edges only at its upper silhouette. Keep the same original lighting, texture and colors. No frame, text, extra trees, or new elements.


**Base Camp foreground**

> Background extraction for a photorealistic scrolling mountain website. Use the reference as the exact source for light, perspective and palette. Create an isolated near-foreground cutout of the dark green alpine meadow with textured grass, a few rough stones, and a small pine growing on the far left edge. The piece is a wide, low strip with an uneven silhouette. The deepest terrain is on the left and right edges, and the center is much lower, leaving an opening for the original walking trail and distant mountain. The grass and rock occupy the very bottom of the frame; most of the top must be fully transparent. Let the opaque terrain continue all the way off the left and bottom canvas edges with no flat stray edges above. Keep it realistic and understated. Remove the sky, distant valley, mountains, and other backgrounds to true transparent alpha. No text, watermark, clouds, photo frame, or scenery behind the foreground.


**Snowline foreground**

> Background extraction for a photorealistic scrolling mountain website. Use the reference for the exact texture and lighting. Isolated broad, low strip of the nearest weathered slate rocks, sparse tufts of alpine grass, and a little patch of old snow along the bottom edge. Build an irregular natural silhouette with some higher rocks at the left edge and a lower opening in the center for the original hiking path. Top at least half is entirely transparent. Keep the texture and restrained gray-green and tan tones of the source, viewed naturally from standing eye level. Opaque ground continues beyond the bottom edge. Remove all sky, far slopes, mountains and backdrop to true alpha transparency. No isolated floating boulders or manufactured objects, letters, watermarks, or framing.


**Summit foreground**

> Background extraction for a photorealistic scrolling mountain website. Isolate a low panoramic strip of the nearest wind-carved white snow crest, with a few dark rock tips and detailed blue-gray shadows, matching the reference photograph's light, textures and standing-height perspective. The snowbank continues off the bottom and left edges; its irregular top edge slopes down toward the right, leaving a clear view of the mountains behind it. Top half of the image is fully transparent. Preserve a soft, believable natural edge on the snow without artificial outlines or a rectangular cutout line. Remove all distant mountains, valleys, and sky to true transparent alpha. No text, climbing gear, watermark, person, moon or clouds.


**Base Camp daylight**

> Photorealistic-natural. Wide 16:9 editorial mountain photograph for an expedition portfolio opening. A lush green Himalayan valley in early summer, a narrow dirt walking trail entering from the lower middle and curving through meadow, a ribbon river far below and scattered dark conifers. Rugged snow-dusted high peaks sit on the distant horizon; the foreground and middle valley are richly green. Airy, bright but natural morning light, subtle atmospheric depth, authentic textures, restrained color, full-frame 28 mm landscape photography. The most distinctive distant peak and the winding valley sit just right of center so a portrait crop can keep both. The left foreground is darker quiet grass and rock for text overlap. Keep the upper 30% predominantly open blue sky with no or very few faint clouds. No people, buildings, flags, text or watermark.

**Snowline reference**

> Photorealistic-natural. Wide 16:9 editorial landscape photo from the middle of a high Himalayan trek. Ground-level view along a well-worn path on a rugged grey saddle crossing into the snowline, damp slate and patches of rock, late-season snow in hollows, a little sparse alpine grass fading behind, and bright upper snow ridges visible ahead. Leave a believable open blue sky above the ridge, with nearly clear air. Directional soft morning light, natural stone detail, restrained tones, unprocessed 28 mm travel photography. Make the path and visible snowy saddle center-right and preserve them in a portrait crop. No people, huts, graphics or watermark.

**Summit reference**

> Photorealistic-natural. Wide 16:9 mountain expedition landscape photograph from the snow-covered summit of a lower Himalayan mountain. In the near foreground a distinct lower, rounded wind-scoured snow ridge leads to the lip and drops into a wide glacial gap. Beyond the gap stands one far larger, dramatically taller, steep snow-covered Himalayan peak, with a distinctive asymmetric ridged silhouette and realistic snowy and rocky texture. The huge farther summit sits slightly right of center and has a clean silhouette against blue sky. Show broad clear sky above it and layers of quieter ranges receding at either side. Bright clean alpine daylight with natural shadows and neutral snow, 28 mm field photography, deep focus. Keep the near ridge and main taller peak together in a portrait crop. No text, climbing gear, structures or people.

**Cloud layer**

> Photorealistic-natural atmospheric cutout for a lightweight 2D mountain website. Single broad, elongated thin high-altitude white cirrus and soft small cumulus cloud bank, natural feathered wispy edges, airy semi-transparent density, width at least four times the height, a little texture in the interior. Pure isolation on true transparent alpha, with all edges and wisps fully within the asset. No sky, ground, text, shadows or backdrop. Cloud wisps are diffuse bright pearl white and gently taper at both ends. Neutral daylight so the same layer can be dimmed and composited into a moonlit scene.
 
**Base Camp at night**

> Lighting-weather edit. Preserve the input photograph's exact 16:9 landscape framing, camera, trail, green valley, river and mountain silhouettes. Transform the time to a clear deep-blue night, realistic mountain astrophotography. Many distinct tiny white stars of subtly varied brightness visible only in open sky. Cool soft off-frame moonlight still shows the green meadow shapes, pines, the winding path and the snowy ridge, with readable midtones. Keep stars natural, no clouds, obvious Milky Way, text or moon disk. This is a wide horizontal image, width 16 to height 9.

**Snowline daylight panorama**

> Create a wide horizontal 16:9 cinematic landscape version of the reference photograph, width significantly greater than height. Use the reference scene and palette. Recompose as a wider shot with more terrain on either side, preserving the rocky trekking trail in the foreground, steep slate faces, patches of white snow along the saddle and blue sky. Frame the sky in the upper third, the snowline across the middle and the trail curling from the bottom into the middle-right. Daylight and naturally detailed 28 mm camera photography. No words, watermarks, buildings or people.

**Snowline at night**

> Use the input as a composition reference for a wide horizontal 16:9 landscape-format trekking photograph, width significantly greater than height. Same narrow rocky Himalayan path, bare slate, snow patches and snowy saddle, with more terrain on both sides. Upper third is deep clear midnight navy sky filled with visible small white stars of natural size, rocky trail and patches of snow still visible below in soft cool moonlight. The trail curls from foreground into the middle-right. Realistic mountain astrophotography, dim but readable land, no clouds, text, watermark or people.

**Summit daylight panorama**

> Recompose the reference scene as a wide horizontal landscape photograph with 16:9 aspect, width much greater than height. Keep its confident towering asymmetric Himalayan peak and snowy lower viewpoint. Use a wider camera field of view so the wind-sculpted foreground snow crest is visible across the lower quarter, the much taller rugged peak on the other side of the glacial gap sits a little right of center, and the top 25% is open bright blue sky. Include extra quieter peaks at the sides. This is a realistic 28 mm landscape image in natural crisp daylight. No text, flags, people or watermark.

**Summit at night**

> Use the input as reference for a wider natural 16:9 landscape-format astrophotograph. Width must be significantly greater than height. Keep the near low snow-covered crest across the bottom, the wide glacial gap, and the obviously taller asymmetric snowy peak just right of center. Add extra quieter ridges on both sides and leave 25–35% of the top as deep midnight-blue sky with very clear fine stars. Moonlight from out of frame still illuminates snow faces and crust detail, with deep navy shadows. Believable mountain photography, restrained colors. No moon disk, clouds, text, people or watermark.
