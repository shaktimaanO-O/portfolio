// Usage: put originals in photos-src/ (hero.jpg …), run `npm run images`.
// Outputs resized WebP files (800/1280/1920 px wide) to src/assets/photos/ for responsive srcset loading.
import sharp from 'sharp'
import fs from 'node:fs'
import path from 'node:path'
const src = 'photos-src', out = 'src/assets/photos', widths = [800, 1280, 1920]
fs.mkdirSync(out, { recursive: true })
const files = fs.existsSync(src) ? fs.readdirSync(src).filter((f) => /\.(jpe?g|png|tiff?|webp|avif)$/i.test(f)) : []
if (!files.length) { console.log('No images found. Add photos to photos-src/ (e.g. hero.jpg) and re-run.'); process.exit(0) }
for (const f of files) {
  const name = path.parse(f).name
  for (const w of widths) await sharp(path.join(src, f)).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 72, effort: 5 }).toFile(`${out}/${name}-${w}.webp`)
  console.log('optimized', f)
}
