// Copy the pinned source bytes directly into public; no bundler URL rewriting.
import { mkdir, readFile, writeFile, copyFile } from "node:fs/promises"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"

const require = createRequire(import.meta.url)
const target = new URL("../public/assets/portfolio-fonts-v1/", import.meta.url)
await mkdir(target, { recursive: true })

const families = [
  ["@fontsource-variable/plus-jakarta-sans", "plus-jakarta-sans", ["cyrillic-ext", "latin-ext", "vietnamese", "latin"].map(subset => `plus-jakarta-sans-${subset}-wght-normal.woff2`)],
  ["@fontsource/newsreader", "newsreader", [400, 500, 600].flatMap(weight =>
    ["normal", "italic"].map(style => `newsreader-latin-${weight}-${style}.woff2`))],
]

await Promise.all(families.map(async ([packageName, family, names]) => {
  const root = dirname(require.resolve(`${packageName}/package.json`))
  await copyFile(join(root, "LICENSE"), new URL(`${family}-OFL.txt`, target))
  await Promise.all(names.map(async name => {
    const bytes = await readFile(join(root, "files", name))
    if (bytes.length < 48 || bytes.toString("ascii", 0, 4) !== "wOF2" || bytes.readUInt32BE(8) !== bytes.length) {
      throw new Error(`Invalid or incomplete WOFF2: ${name}`)
    }
    await writeFile(new URL(name, target), bytes)
  }))
}))
