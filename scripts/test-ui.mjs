// Run after pnpm build. No camera access or external browser session needed.
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { chromium } from "playwright"
import { origin, server } from "./export-server.mjs"

let browser
try {
  browser = await chromium.launch({ channel: process.env.GAZE_CHROME_CHANNEL ?? "chrome" })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" })
  page.setDefaultTimeout(8000)
  const essaysExport = await readFile(new URL("../out/thought-lab/index.html", import.meta.url), "utf8")
  assert.match(essaysExport, /<title>[^<]+<\/title>/, "Thought Lab export needs a title")
  assert.match(essaysExport, /<h1[^>]*>Essays<\/h1>/, "Thought Lab body must be rendered, not a client shell")
  const errors = []
  page.on("pageerror", error => errors.push(error.message))
  const missingURL = origin + "/missing-portfolio-page/"
  page.on("console", message => {
    if (message.type() !== "error" && !/Failed to decode downloaded font|OTS parsing error/i.test(message.text())) return
    if (message.location().url === missingURL && /404/.test(message.text())) return
    errors.push(`${message.location().url}: ${message.text()}`)
  })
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

  async function checkDialog(trigger, onOpen) {
    await trigger.press("Enter")
    await dialog.waitFor()
    assert.ok(await dialog.evaluate(el => {
      const box = el.getBoundingClientRect()
      return box.top >= 0 && box.bottom <= innerHeight && el.scrollWidth <= el.clientWidth &&
        (el.scrollHeight <= el.clientHeight || getComputedStyle(el).overflowY === "auto")
    }), "Dialog must fit the viewport and allow scrolling to any overflowing controls")
    await onOpen?.()
    await page.keyboard.press("Escape")
    await dialog.waitFor({ state: "detached" })
    await trigger.and(page.locator(":focus")).waitFor()
  }

  async function checkEssayNavigation(width, current) {
    const isMobile = width < 1024
    if (isMobile) {
      await menu.click()
      await dialog.waitFor()
    }
    const navigation = page.getByRole("navigation", { name: isMobile ? "Mobile navigation" : "Primary navigation" })
    const link = navigation.getByRole("link", { name: "Essays" })
    assert.equal(await link.getAttribute("aria-current"), current)
    assert.ok(await link.evaluate(el => el.classList.contains("text-primary") &&
      getComputedStyle(el).textDecorationLine.includes("underline")))
    if (isMobile) {
      await page.keyboard.press("Escape")
      await dialog.waitFor({ state: "detached" })
    }
  }

  async function checkTabSpacing(section) {
    const tabs = page.locator(`${section} [role=tab]`)
    assert.ok(await tabs.evaluateAll(elements => {
      const boxes = elements.map(el => el.getBoundingClientRect())
      return boxes.every((a, i) => boxes.slice(i + 1).every(b => {
        if (Math.abs(a.top - b.top) < 2) return a.right <= b.left + 1 || b.right <= a.left + 1
        return a.bottom + 2 <= b.top || b.bottom + 2 <= a.top
      }))
    }), `Wrapped tabs must leave room for underlines in ${section}`)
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
    assert.ok(await hero.getByRole("img", { name: "Portrait of Wisdom Benson" }).evaluate(img =>
      getComputedStyle(img.parentElement).boxShadow !== "none"), "The portrait should have a visible warm frame")
    assert.equal(await hero.locator("a[download]").getAttribute("href"), "/wisdom-benson-resume.pdf")
    assert.ok(await page.locator("#research img").first().evaluate(img => img.getBoundingClientRect().top < innerHeight))

    await hero.getByRole("link", { name: "Research" }).press("Enter")
    await checkSection("research")
    const figures = page.getByRole("button", { name: "Enlarge figure" })
    assert.equal(await figures.count(), 2)
    const frames = page.locator('#research span[class~="ring-border/50"]')
    assert.equal(await frames.count(), 2)
    assert.ok(await frames.evaluateAll(elements => elements.every(el => getComputedStyle(el).boxShadow !== "none")))
    for (const trigger of await figures.all()) {
      await checkDialog(trigger, async () => {
        const figure = dialog.getByRole("img")
        await figure.evaluate(img => img.decode())
        assert.ok(await figure.evaluate(img => img.naturalWidth > 0 &&
          img.getBoundingClientRect().height <= innerHeight * 0.62 + 1), "The figure must fit the 62dvh limit")
        assert.ok(await dialog.evaluate(el => el.scrollHeight <= el.clientHeight + 1), "No inner scroll in standard desktop/mobile views")
        assert.ok(await dialog.getByRole("link", { name: /Open full-resolution image/ }).evaluate(link => {
          const box = link.getBoundingClientRect()
          return box.top >= 0 && box.bottom <= innerHeight
        }), "Full-resolution link must be inside the viewport")
      })
    }
    await hero.getByRole("link", { name: "Publications" }).press("Enter")
    await checkSection("publications")
    await checkTabSpacing("#publications")
    await checkTabSpacing("#cv")
    const records = page.locator("#publications article")
    assert.equal(await records.count(), 7)
    assert.ok(await records.first().getByText("Copy DOI").evaluate(el => el.getBoundingClientRect().bottom < innerHeight))
    for (const name of ["Copy DOI", "Cite / BibTeX"]) {
      assert.ok(await records.first().getByRole("button", { name }).evaluate(el =>
        el.getBoundingClientRect().height >= 36 &&
        parseFloat(getComputedStyle(el).paddingTop) >= 6 &&
        parseFloat(getComputedStyle(el).paddingBottom) >= 6), `${name} must have comfortable tap padding`)
    }
    const clearSearch = page.getByRole("button", { name: "Clear publication search" })
    assert.equal(await clearSearch.count(), 0)
    await page.locator("#publications [role=tab]").first().press("ArrowRight")
    await page.getByRole("tab", { name: /Journal Articles/, selected: true }).waitFor()
    assert.equal(await records.count(), 4)
    const doi = await records.first().getByRole("link", { name: /^10\./ }).innerText()
    await page.getByRole("searchbox").fill(doi)
    await page.getByText("1 record shown", { exact: true }).waitFor({ state: "attached" })
    assert.equal(await records.count(), 1)
    await checkDialog(records.getByText("Cite / BibTeX"))
    await clearSearch.press("Enter")
    assert.equal(await page.getByRole("searchbox").evaluate(input => input.value), "")
    assert.ok(await focused(page.getByRole("searchbox")))
    await page.getByText("4 records shown", { exact: true }).waitFor({ state: "attached" })
    assert.equal(await records.count(), 4)
    assert.equal(await clearSearch.count(), 0)

    await page.locator('#cv a[href="#recognition"]').press("Enter")
    const certificates = page.locator("#cv").getByRole("link", { name: /Certificate \(PDF\)/ })
    assert.equal(await certificates.count(), 4)
    await tab()
    assert.ok(await focused(certificates.first()))
    assert.match(await certificates.first().getAttribute("href"), /elsevier-jpcs-reviewer-recognition/)
    await page.locator('#cv a[href="#professional-development"]').press("Enter")
    await checkSection("professional-development")
    const development = page.locator('#cv section[aria-labelledby="professional-development"]')
    await development.getByRole("heading", { name: "Professional development" }).waitFor()
    assert.match(await development.innerText(), /AI-assisted learning/)
    const cuda = development.getByRole("link", { name: "Learning record (PDF) for CUDA" })
    const course = development.getByRole("article").filter({ hasText: "OCaml Programming: Beginner to Advanced" })
    const ocaml = course.getByRole("link", { name: "Learning record (PDF) for OCaml" })
    const ocamlPath = "/assets/certificates/ocaml-programming-learning-2026.pdf"
    assert.equal(await cuda.getAttribute("href"), "/assets/certificates/cuda-scientific-gpu-learning-2026.pdf")
    assert.equal(await ocaml.getAttribute("href"), ocamlPath)
    assert.equal(await course.getByRole("heading").innerText(), "OCaml Programming: Beginner to Advanced")
    assert.match(await course.innerText(), /Self-directed learning with ChatGPT · December 2026 · 180 lessons/)
    for (const link of [cuda, ocaml]) {
      await tab()
      assert.ok(await focused(link))
    }
    for (const link of [hero.locator("a[download]"), ...(await certificates.all()), cuda, ocaml]) {
      const asset = await page.request.get(origin + await link.getAttribute("href"))
      assert.equal(asset.status(), 200)
      assert.match(asset.headers()["content-type"], /^application\/pdf\b/)
      const body = await asset.body()
      assert.equal(body.subarray(0, 5).toString(), "%PDF-")
      if (link === ocaml) assert.deepEqual(body, await readFile(new URL("../public" + ocamlPath, import.meta.url)))
    }

    await hero.getByRole("link", { name: "Essays" }).press("Enter")
    await page.waitForURL(origin + "/thought-lab/")
    assert.equal(await page.getByRole("heading", { level: 1 }).innerText(), "Essays")
    assert.match(await page.title(), /Essays.*Wisdom Benson/)
    assert.equal(await page.locator("main article").count(), 4)
    await checkEssayNavigation(width, "page")
    const gazeEntry = page.getByRole("link", { name: /Interactive lab: Gaze-assisted reading/ })
    assert.equal(await gazeEntry.isVisible(), width >= 1024)
    await page.locator('a[href="/thought-lab/ai-utopia-or-dystopia/"]').press("Enter")
    await page.waitForURL(origin + "/thought-lab/ai-utopia-or-dystopia/")
    await checkEssayNavigation(width, "location")
    if (width < 1024) {
      const toggle = page.getByRole("button", { name: "On this page" })
      await toggle.waitFor()
      assert.equal(await toggle.getAttribute("aria-expanded"), "false")
      await toggle.press("Space")
    }
    const contents = page.getByRole("navigation", { name: "Table of contents" })
    const links = contents.getByRole("link")
    for (const link of [links.first(), links.last(), links.nth(1)]) {
      const hash = await link.getAttribute("href")
      await link.press("Enter")
      await page.waitForFunction(hash => {
        const heading = document.getElementById(hash.slice(1))
        if (location.hash !== hash || !heading?.matches("h2,h3")) return false
        const box = heading.getBoundingClientRect()
        return box.top >= document.querySelector("header").offsetHeight && box.bottom <= innerHeight
      }, hash)
      await link.and(page.locator('[aria-current="location"]')).waitFor()
    }

    await page.goto(origin + "/thought-lab/romantic-exclusivity/")
    // A forced refresh would strand readers when the PDF viewer fails.
    assert.equal(await page.locator('meta[http-equiv="refresh" i]').count(), 0)
    const publisher = page.getByRole("link", { name: "Publisher record and DOI" })
    assert.equal(await publisher.getAttribute("href"), "https://doi.org/10.3390/philosophies10050102")
    const pdf = page.getByRole("link", { name: "Read the full article (PDF)" })
    assert.equal(await pdf.getAttribute("href"), "/assets/articles/philosophies-10-00102.pdf")
    const pdfResponse = await page.request.get(origin + await pdf.getAttribute("href"))
    assert.equal(pdfResponse.status(), 200)
    assert.match(pdfResponse.headers()["content-type"], /^application\/pdf\b/)
    assert.equal((await pdfResponse.body()).subarray(0, 5).toString(), "%PDF-")

    const contrast = () => pdf.evaluate(el => {
      const context = document.createElement("canvas").getContext("2d")
      const paint = color => {
        context.fillStyle = color
        context.fillRect(0, 0, 1, 1)
        return context.getImageData(0, 0, 1, 1).data
      }
      const luminance = rgba => [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
        const v = rgba[i] / 255
        return sum + weight * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
      }, 0)
      const style = getComputedStyle(el)
      paint(getComputedStyle(document.body).backgroundColor)
      const fill = luminance(paint(style.backgroundColor))
      const text = luminance(paint(style.color))
      return (Math.max(text, fill) + 0.05) / (Math.min(text, fill) + 0.05)
    })
    assert.ok(await contrast() >= 4.5, "PDF label must meet default contrast")
    await pdf.hover()
    await pdf.evaluate(async el => Promise.all(el.getAnimations().map(a => a.finished)))
    assert.ok(await contrast() >= 4.5, "PDF label must remain readable on hover")
    await page.mouse.move(0, 0)
    for (let i = 0; i < 30 && !(await focused(pdf)); i++) await tab()
    assert.ok(await focused(pdf), "The fallback PDF must be reachable with Tab")
    assert.ok(await pdf.evaluate(el => el.matches(":focus-visible") && getComputedStyle(el).boxShadow !== "none"))
    assert.ok(await contrast() >= 4.5, "PDF label must remain readable with keyboard focus")

    const missing = await page.goto(missingURL)
    assert.equal(missing.status(), 404)
    await page.getByRole("heading", { name: "Page not found" }).waitFor()
    assert.equal(await page.getByRole("link", { name: "Back to home" }).getAttribute("href"), "/")
    await page.getByRole("link", { name: "Browse essays" }).press("Enter")
    await page.waitForURL(origin + "/thought-lab/")
    console.log("PASS homepage, research, bibliography, certificates, essays, PDF states and 404 at", width)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  await new Promise(done => server.close(done))
}
