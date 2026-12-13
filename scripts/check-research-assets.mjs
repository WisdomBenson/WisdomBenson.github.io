import assert from "node:assert/strict"

const plates = [
  "zno-qd-coordinate-map-1400",
  "raman-spectrum-488nm-rt-1400",
]

async function checkImage(image, source) {
  await image.scrollIntoViewIfNeeded()
  await image.evaluate(img => img.decode())
  const asset = await image.evaluate(img => ({
    complete: img.complete,
    width: img.naturalWidth,
    path: new URL(img.currentSrc).pathname,
  }))
  assert.ok(asset.complete && asset.width > 0, JSON.stringify(asset))
  if (source) assert.equal(asset.path, source)
}

export async function checkResearchAssets(page, origin, { fallback = false } = {}) {
  if (fallback) {
    // Simulate a successful HTTP response whose body Chromium cannot decode.
    await page.route(/\/assets\/(zno-qd-coordinate-map|raman-spectrum-488nm-rt)-1400\.webp$/, route =>
      route.fulfill({ status: 200, contentType: "image/webp", body: "not a decodable WebP" })
    )
  }

  await page.goto(origin + "/#research")
  const images = page.locator("#research img")
  const dialogs = page.getByRole("dialog")
  const triggers = page.getByRole("button", { name: /Enlarge figure/ })
  assert.equal(await images.count(), plates.length)
  assert.equal(await triggers.count(), plates.length)
  for (const [i, plate] of plates.entries()) {
    const source = `/assets/${plate}.${fallback ? "png" : "webp"}`
    // An intentionally broken initial source may reject decode before the fallback is applied.
    const pageImage = images.nth(i)
    await pageImage.scrollIntoViewIfNeeded()
    await page.locator(`#research img[src$="${source}"]`).waitFor()
    await checkImage(pageImage, source)
    await triggers.nth(i).click()
    const dialogImage = dialogs.locator(`img[src$="${source}"]`)
    await dialogImage.waitFor()
    await checkImage(dialogImage, source)
    const fullImage = dialogs.getByRole("link", { name: "Open full-resolution image" })
    assert.equal(await fullImage.getAttribute("href"), `/assets/${plate}.png`)
    await page.keyboard.press("Escape")
    await dialogs.waitFor({ state: "detached" })
  }
}
