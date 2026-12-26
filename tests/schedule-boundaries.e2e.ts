import { test } from "@e2e-dev/web"
import { expect } from "e2e"

type Browser = Parameters<Parameters<typeof test>[2]>[0]["browser"]

const campaignLabelOverlaps = (browser: Browser) =>
  browser.evaluate(() => {
    const visibleText = (selector: string) =>
      [...document.querySelectorAll(selector)]
        .filter(
          (node) =>
            !node.childElementCount &&
            node.textContent &&
            getComputedStyle(node).visibility === "visible"
        )
        .map((node) => {
          const range = document.createRange()
          range.selectNodeContents(node)
          return { text: node.textContent, box: range.getBoundingClientRect() }
        })
    const labels = visibleText(
      '[data-slot^="campaign-"][data-slot$="-marker"] *'
    )
    const header = visibleText('[data-slot="campaign-schedule-top-legend"] *')
    if (labels.length !== 2 || !header.length) return ["missing header text"]
    const timeline = document.querySelector(
      '[aria-label="Campaign schedule timeline"]'
    )!
    if (
      timeline
        .getAnimations({ subtree: true })
        .some((animation) => animation.playState === "running")
    )
      return ["timeline still moving"]
    return labels.flatMap((label, index) =>
      [...labels.slice(index + 1), ...header]
        .filter(
          ({ box }) =>
            label.box.left < box.right &&
            label.box.right > box.left &&
            label.box.top < box.bottom &&
            label.box.bottom > box.top
        )
        .map(({ text }) => `${label.text} covers ${text}`)
    )
  })

test(
  "overlapping creatives remain individually selectable and editable",
  { platforms: ["web"] },
  async ({ app, screen, browser }) => {
    await app.open("/?view=web-mining")
    await screen.getByRole("button", "Show creative overlaps").tap()
    await screen.getByRole("button", "3 overlapping creatives").tap()
    await screen.getByRole("button", "Creative C").last().tap()
    const selected = browser.locator('[data-booking-id="creative-c"]')
    await selected
      .getByRole("button", "Resize end of Creative C")
      .press("ArrowRight")
    await browser.keyboard.press("Enter")
    await expect(selected).toHaveAttribute("data-end-index", "29")
    await browser
      .locator('[data-booking-id="creative-a"]')
      .getByRole("button", "Resize end of Creative A")
      .press("ArrowLeft")
    await browser.keyboard.press("Enter")
    await expect(
      browser.locator('[data-booking-id="creative-a"]')
    ).toHaveAttribute("data-end-index", "23")
    await expect(selected).toHaveAttribute("data-end-index", "29")
  }
)

test(
  "zoom changes scale while preserving edited dates and readable one-day endpoints",
  { platforms: ["web"] },
  async ({ app, screen, browser }) => {
    await app.open("/?view=web-mining")
    await screen.getByRole("button", "Show four weeks").tap()
    const booking = browser.locator('[data-booking-id="booking-1"]')
    const timeline = screen.getByRole("region", "Campaign schedule timeline")
    const weekWidth = (await booking.boundingBox())!.width
    await screen.getByRole("button", "Zoom out").tap()
    await expect(timeline).toHaveAttribute("data-zoom", "month")
    await expect
      .poll(async () => (await booking.boundingBox())!.width)
      .toBeLessThan(weekWidth * 0.75)
    await booking
      .getByRole("button", "Resize end of Launch read")
      .press("ArrowRight")
    await browser.keyboard.press("Enter")
    await screen.getByRole("button", "Zoom in").tap()
    await expect(timeline).toHaveAttribute("data-zoom", "week")
    await expect(booking).toHaveAttribute("data-end-index", "19")
    await screen.getByRole("button", "Show one day").tap()
    await expect.poll(() => campaignLabelOverlaps(browser)).toEqual([])
    await screen.getByRole("button", "Zoom out").tap()
    await expect(timeline).toHaveAttribute("data-zoom", "month")
    await expect.poll(() => campaignLabelOverlaps(browser)).toEqual([])
    await expect(booking).toHaveAttribute("data-start-index", "4")
    await expect(booking).toHaveAttribute("data-end-index", "4")
  }
)

test(
  "an empty schedule restores editable creators and reorder cancellation preserves order",
  { platforms: ["web"] },
  async ({ app, screen, browser }) => {
    await app.open("/?view=web-mining")
    await screen.getByRole("button", "Clear creators").tap()
    await expect(
      browser.locator('[data-slot="campaign-schedule-booking"]')
    ).toHaveCount(0)
    await screen.getByRole("button", "Restore creators").tap()
    await expect(
      browser.locator('[data-slot="campaign-schedule-booking"]')
    ).toHaveCount(4)
    const legends = browser.locator(
      '[data-slot="campaign-schedule-creator-legend"]'
    )
    const handle = screen.getByRole("button", "Reorder Mina Vale")
    await handle.press("ArrowDown")
    await handle.press("Escape")
    await expect(legends.first()).toContainText("Mina Vale")
    await handle.press("ArrowDown")
    await handle.press("Enter")
    await expect(legends.first()).toContainText("Ren Kade")
    const booking = browser.locator('[data-booking-id="booking-1"]')
    await booking.getByRole("button", "Launch read").press("ArrowRight")
    await browser.keyboard.press("Escape")
    await expect(booking).toHaveAttribute("data-start-index", "4")
  }
)
