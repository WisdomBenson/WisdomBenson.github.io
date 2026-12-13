import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { setTimeout } from "node:timers/promises"
import { portfolioReleasePrefix } from "./portfolio-release.mjs"

const origin = process.env.PORTFOLIO_VERIFY_ORIGIN ?? "https://wisdombenson.github.io"
const prefix = portfolioReleasePrefix()
const expected = process.env.PORTFOLIO_MANIFEST_SHA
assert.match(expected ?? "", /^[0-9a-f]{64}$/, "An independently supplied manifest hash is required")
const digest = bytes => createHash("sha256").update(bytes).digest("hex")
async function get(path, mime) {
  const response = await fetch(origin + path, { signal: AbortSignal.timeout(10000), redirect: "error" })
  assert.equal(response.status, 200, `${path}: HTTP ${response.status}`)
  assert.match(response.headers.get("content-type") ?? "", mime, `${path}: unexpected content type`)
  const bytes = Buffer.from(await response.arrayBuffer())
  assert.ok(bytes.length, `${path}: HTTP 200 returned an empty body`)
  return bytes
}

async function verify() {
  const manifest = await get(prefix + "/manifest.json", /application\/json/)
  assert.equal(digest(manifest), expected, "The public manifest differs from the tested release")
  const { assets } = JSON.parse(manifest)
  const home = (await get("/", /text\/html/)).toString()
  assert.ok(home.includes(`${prefix}/_next/static/`), "The live homepage still points to another release")
  for (let i = 0; i < assets.length; i += 6) {
    await Promise.all(assets.slice(i, i + 6).map(async ({ url, size, sha256 }) => {
      assert.ok(url.startsWith(prefix + "/_next/static/") || url.startsWith("/assets/"))
      const mime = url.endsWith(".css") ? /text\/css/ : url.endsWith(".js") ? /javascript/
        : url.endsWith(".woff2") ? /font\/woff2/ : url.endsWith(".webp") ? /image\/webp/ : /image\/png/
      const bytes = await get(url, mime)
      assert.equal(bytes.length, size, `${url}: incorrect body length`)
      assert.equal(digest(bytes), sha256, `${url}: body differs from the tested release`)
    }))
  }
  console.log(`Live homepage and all ${assets.length} critical assets verified byte for byte`)
}
const required = process.env.PORTFOLIO_VERIFY_ORIGIN ? 1 : 2
let consecutive = 0
for (let i = 0; ; i++) {
  try {
    await verify()
    if (++consecutive === required) break
    await setTimeout(2000)
  } catch (error) {
    consecutive = 0
    if (i >= 4 || process.env.PORTFOLIO_VERIFY_ORIGIN) throw error
    console.warn(`Public verification attempt ${i + 1}: ${error.message}`)
    await setTimeout(8000)
  }
}
