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
  const cv = page.getByRole("link", { name: "CV", exact: true })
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
  await page.getByRole("link", { name: "Research", exact: true }).press("Enter")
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
  await dialog.getByRole("link", { name: "CV" }).press("Enter")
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
  assert.deepEqual(errors, [])
  console.log("PASS short dialogs, Escape and focus return without starting gaze tracking")
} finally {
  await browser?.close()
  await new Promise(done => server.close(done))
}
