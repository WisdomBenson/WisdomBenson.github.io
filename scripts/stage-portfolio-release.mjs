import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { cp, mkdir, readFile, readdir, writeFile } from "node:fs/promises"
import { resolve, sep } from "node:path"
import { portfolioReleasePrefix } from "./portfolio-release.mjs"

const out = resolve("out")
const prefix = portfolioReleasePrefix()
const source = resolve(out, "_next/static")
const target = resolve(out, "." + prefix, "_next/static")
const staticItems = await readdir(source, { recursive: true, withFileTypes: true })
const chunks = staticItems.filter(item => item.isFile() && /\.(?:css|js)$/.test(item.name))
assert.ok(chunks.some(item => item.name.endsWith(".css")), "The export must contain CSS")
assert.ok(chunks.some(item => item.name.endsWith(".js")), "The export must contain JS")
await mkdir(target, { recursive: true })
await cp(source, target, { recursive: true })

const digest = bytes => createHash("sha256").update(bytes).digest("hex")
const assets = await Promise.all(chunks.map(async item => {
  const file = resolve(item.parentPath, item.name)
  const bytes = await readFile(file)
  assert.ok(bytes.length, `Empty build file: ${item.name}`)
  const url = `${prefix}/_next/static/${file.slice(source.length + 1).split(sep).join("/")}`
  return { url, size: bytes.length, sha256: digest(bytes) }
}))
const publicAssets = [
  ...(await readdir(resolve(out, "assets/portfolio-fonts-v1")))
    .filter(name => name.endsWith(".woff2"))
    .map(name => `/assets/portfolio-fonts-v1/${name}`),
  ...["zno-qd-coordinate-map", "raman-spectrum-488nm-rt"].flatMap(name =>
    ["webp", "png"].map(extension => `/assets/${name}-1400.${extension}`)),
]
assert.ok(publicAssets.some(url => url.endsWith(".woff2")), "The export must contain the portfolio fonts")
for (const url of publicAssets) {
  const bytes = await readFile(resolve(out, "." + url))
  assert.ok(bytes.length, `Empty build file: ${url}`)
  assets.push({ url, size: bytes.length, sha256: digest(bytes) })
}
assets.sort((a, b) => a.url.localeCompare(b.url))
const home = await readFile(resolve(out, "index.html"), "utf8")
const urls = [...home.matchAll(/(?:href|src)="([^"]*\/_next\/static\/[^"]+\.(?:css|js))"/g)].map(match => match[1])
assert.ok(urls.some(url => url.endsWith(".css")) && urls.some(url => url.endsWith(".js")))
assert.ok(urls.every(url => assets.some(asset => asset.url === url)), "Homepage references missing or unversioned assets")
const manifest = JSON.stringify({ prefix, assets }) + "\n"
await writeFile(resolve(out, "." + prefix, "manifest.json"), manifest)
if (process.env.GITHUB_OUTPUT) {
  await writeFile(process.env.GITHUB_OUTPUT, `manifest_sha=${digest(manifest)}\n`, { flag: "a" })
}
console.log(`Staged ${assets.length} non-empty critical assets for ${prefix}`)
