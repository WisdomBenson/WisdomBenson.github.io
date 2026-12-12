// Run after pnpm build. No camera access or external browser session needed.
import assert from "node:assert/strict"
import { chromium } from "playwright"
import { origin, server } from "./export-server.mjs"

let browser
try {
  browser = await chromium.launch({ channel: process.env.GAZE_CHROME_CHANNEL ?? "chrome" })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" })
  page.setDefaultTimeout(8000)
  const errors = []
  page.on("pageerror", error => errors.push(error.message))
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()) })
  page.on("request", request => { if (request.url().includes("/vendor/mediapipe/")) errors.push(request.url()) })
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      console.error("Unexpected camera request")
      throw new Error("Camera disabled during UI checks")
    }
  })

  const menu = page.getByRole("button", { name: "Open navigation" })
  const dialog = page.getByRole("dialog")
  const cv = page.locator("header").getByRole("link", { name: "CV", exact: true })
  const tab = () => page.keyboard.press("Tab")
  const focused = locator => locator.evaluate(el => el === document.activeElement)
  const resize = (width, height) => page.setViewportSize({ width, height })

  async function checkSection(id) {
    await page.waitForURL(origin + "/#" + id)
    await dialog.waitFor({ state: "detached" })
    await page.waitForFunction(id => {
      const top = document.getElementById(id)?.getBoundingClientRect().top
      return top >= document.querySelector("header").offsetHeight && top < 100
    }, id)
  }

  async function checkCV() {
    await checkSection("cv")
    await tab()
    assert.ok(await focused(page.getByRole("link", { name: "Download CV" })))
  }

  async function checkDialog(trigger) {
    await trigger.press("Enter")
    await dialog.waitFor()
    assert.ok(await dialog.evaluate(el => {
      const box = el.getBoundingClientRect()
      return box.top >= 0 && box.bottom <= innerHeight && el.scrollWidth <= el.clientWidth &&
        (el.scrollHeight <= el.clientHeight || getComputedStyle(el).overflowY === "auto")
    }), "Dialog must fit the viewport and allow scrolling to any overflowing controls")
    await page.keyboard.press("Escape")
    await dialog.waitFor({ state: "detached" })
    await trigger.and(page.locator(":focus")).waitFor()
  }

  await page.goto(origin, { waitUntil: "networkidle" })
  await page.locator("header").getByRole("link", { name: "Research", exact: true }).press("Enter")
  await checkSection("research")
  await cv.press("Enter")
  await checkCV()
  await page.goBack()
  await checkSection("research")
  await page.goForward()
  await checkSection("cv")
  console.log("PASS desktop section navigation, keyboard continuation and history")

  await resize(640, 280)
  await checkDialog(menu)
  await menu.press("Enter")
  await dialog.waitFor()
  await resize(1024, 768)
  await dialog.waitFor({ state: "detached" })
  await page.locator("header nav a:focus").waitFor()
  await resize(375, 667)
  await menu.press("Enter")
  await dialog.getByRole("link", { name: "CV & recognition" }).press("Enter")
  await checkCV()
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Shift+Tab")
    assert.ok(await page.evaluate(() =>
      document.activeElement.getBoundingClientRect().top >= document.querySelector("header").offsetHeight - 1
    ), "Reverse Tab must clear the sticky header")
  }
  console.log("PASS mobile navigation, resize focus and reverse tabbing")

  await resize(568, 320)
  await checkDialog(page.getByRole("button", { name: "Cite / BibTeX" }).first())
  await resize(320, 480)
  await checkDialog(page.getByRole("button", { name: "Enlarge figure" }).first())
  await resize(1024, 260)
  await page.goto(origin + "/thought-lab/gaze-lab/")
  await checkDialog(page.getByRole("button", { name: "Start gaze lab" }))
  console.log("PASS short dialogs, Escape and focus return without starting gaze tracking")

  for (const [width, height] of [[375, 812], [1440, 900]]) {
    await resize(width, height)
    await page.goto(origin, { waitUntil: "networkidle" })
    const hero = page.locator("#top")
    assert.equal(await hero.locator("h1").innerText(), "Wisdom Benson")
    assert.equal(await hero.locator("a[download]").getAttribute("href"), "/wisdom-benson-resume.pdf")
    assert.ok(await page.locator("#research img").first().evaluate(img => img.getBoundingClientRect().top < innerHeight))

    await hero.getByRole("link", { name: "Research" }).press("Enter")
    await checkSection("research")
    const figures = page.getByRole("button", { name: "Enlarge figure" })
    assert.equal(await figures.count(), 2)
    for (const trigger of await figures.all()) {
      await checkDialog(trigger)
    }
    await hero.getByRole("link", { name: "Publications" }).press("Enter")
    await checkSection("publications")
    const records = page.locator("#publications article")
    assert.equal(await records.count(), 7)
    assert.ok(await records.first().getByText("Copy DOI").evaluate(el => el.getBoundingClientRect().bottom < innerHeight))
    await page.locator("#publications [role=tab]").first().press("ArrowRight")
    await page.getByRole("tab", { name: /Journal Articles/, selected: true }).waitFor()
    assert.equal(await records.count(), 4)
    const doi = await records.first().getByRole("link", { name: /^10\./ }).innerText()
    await page.getByRole("searchbox").fill(doi)
    await page.getByText("1 record shown", { exact: true }).waitFor({ state: "attached" })
    assert.equal(await records.count(), 1)
    await checkDialog(records.getByText("Cite / BibTeX"))

    await page.locator('#cv a[href="#recognition"]').press("Enter")
    const certificates = page.locator("#cv").getByRole("link", { name: /Certificate \(PDF\)/ })
    assert.equal(await certificates.count(), 4)
    await tab()
    assert.ok(await focused(certificates.first()))
    assert.match(await certificates.first().getAttribute("href"), /elsevier-jpcs-reviewer-recognition/)

    await hero.getByRole("link", { name: "Essays" }).press("Enter")
    await page.waitForURL(origin + "/thought-lab/")
    await page.locator('a[href="/thought-lab/ai-utopia-or-dystopia/"]').press("Enter")
    if (width < 1024) {
      const toggle = page.getByRole("button", { name: "On this page" })
      await toggle.waitFor()
      assert.equal(await toggle.getAttribute("aria-expanded"), "false")
      await toggle.press("Space")
    }
    const contents = page.getByRole("navigation", { name: "Table of contents" })
    await contents.getByRole("link").first().press("Enter")
    await page.waitForFunction(() => document.getElementById(location.hash.slice(1))?.matches("h2,h3"))

    await page.goto(origin + "/thought-lab/romantic-exclusivity/")
    const pdf = page.getByRole("link", { name: "Read the full article (PDF)" })
    assert.equal(await pdf.getAttribute("href"), "/assets/articles/philosophies-10-00102.pdf")
    const contrast = await pdf.evaluate(el => {
      function luminance(rgb) {
        const [r, g, b] = rgb.match(/\d+/g).map(value => {
          const channel = Number(value) / 255
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
        })
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
      }
      const style = getComputedStyle(el)
      const text = luminance(style.color)
      const fill = luminance(style.backgroundColor)
      return (Math.max(text, fill) + 0.05) / (Math.min(text, fill) + 0.05)
    })
    assert.ok(contrast >= 4.5, "Article PDF button must meet normal-text contrast")
    console.log("PASS homepage paths, research, bibliography, certificates, contents and PDF at", width)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  await new Promise(done => server.close(done))
}
