import assert from "node:assert/strict"
import { chromium } from "playwright"
import { checkResearchAssets } from "./check-research-assets.mjs"

const live = process.env.PORTFOLIO_TEST_ORIGIN
const local = live ? undefined : await import("./export-server.mjs")
const origin = live || local.origin
let browser

try {
  browser = await chromium.launch(process.env.CHROMIUM_EXECUTABLE
    ? { executablePath: process.env.CHROMIUM_EXECUTABLE }
    : { channel: process.env.GAZE_CHROME_CHANNEL ?? "chromium" })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.setDefaultTimeout(10000)
  const errors = []
  const failedRequests = []
  page.on("pageerror", error => errors.push(error.message))
  page.on("requestfailed", request => {
    if (["image", "font"].includes(request.resourceType())) {
      failedRequests.push(`${request.failure()?.errorText}: ${request.url()}`)
    }
  })
  page.on("console", message => {
    const text = message.text()
    if (message.type() === "error" || /Failed to decode downloaded font|OTS parsing error/i.test(text)) {
      errors.push(text)
    }
  })

  await checkResearchAssets(page, origin)
  assert.equal(await page.title(), "Wisdom Benson | Physics & Philosophy")
  const contact = page.locator("#contact")
  const mailto = await contact.getByRole("link", { name: "Email me" }).getAttribute("href")
  assert.match(mailto ?? "", /^mailto:[^\s@]+@[^\s@]+$/)
  assert.ok(!(await contact.innerText()).includes(mailto.slice("mailto:".length)),
    "Contact address must not be printed on the page")
  assert.equal(await contact.getByRole("button", { name: "Copy email" }).count(), 0)
  const images = page.locator("img")
  assert.ok(await images.count() >= 3, "Expected the portrait and both research figures")
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded()
    const result = await image.evaluate(async img => {
      await img.decode()
      return { src: img.currentSrc, complete: img.complete, width: img.naturalWidth }
    })
    assert.ok(result.complete && result.width > 0, JSON.stringify(result))
  }

  const fonts = await page.evaluate(async () => {
    const requests = [
      ...[400, 500, 600].flatMap(weight => ["normal", "italic"].map(style =>
        [`${style} ${weight} 16px "Newsreader"`, "Newsreader"])),
      ['400 16px "Plus Jakarta Sans"', "Plus Jakarta Sans"],
      ['700 16px "Plus Jakarta Sans"', "Plus Jakarta Sans"],
    ]
    const results = await Promise.all(requests.map(async ([font, family]) => ({
      font,
      loaded: (await document.fonts.load(font, "Wisdom Benson")).some(face =>
        face.status === "loaded" && face.family.replace(/['"]/g, "") === family),
    })))
    await document.fonts.ready
    return results
  })
  assert.ok(fonts.every(font => font.loaded), JSON.stringify(fonts))
  assert.deepEqual(errors, [], "Unexpected browser errors or font decoding warnings")
  assert.deepEqual(failedRequests, [], "Asset requests failed")
  console.log(`PASS: ${await images.count()} homepage images, both lightboxes, both font families, zero browser errors`)

  if (!live) {
    const fallbackPage = await browser.newPage({ viewport: { width: 375, height: 667 } })
    fallbackPage.setDefaultTimeout(10000)
    await checkResearchAssets(fallbackPage, origin, { fallback: true })
    console.log("PASS: both plates and both lightboxes recover from corrupt WebP responses")
  }
} finally {
  await browser?.close()
  local?.server.close()
}
