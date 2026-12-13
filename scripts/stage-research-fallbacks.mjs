// Generate lossless alternative encodings from the current research plates.
import { writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const plateNames = [
  "zno-qd-coordinate-map-1400",
  "raman-spectrum-488nm-rt-1400",
]

await Promise.all(plateNames.map(async name => {
  const source = new URL(`../public/assets/${name}.webp`, import.meta.url)
  const target = new URL(`../public/assets/${name}.png`, import.meta.url)
  const asset = sharp(fileURLToPath(source), { failOn: "error" })
  const { format, width, height } = await asset.metadata()
  if (format !== "webp" || !width || !height) {
    throw new Error(`Invalid WebP research plate: ${source.pathname}`)
  }
  const output = await asset.keepIccProfile().png({ compressionLevel: 9 }).toBuffer()
  await writeFile(target, output)
}))
