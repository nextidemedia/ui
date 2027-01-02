import { test } from "@e2e-dev/web"
import { expect } from "e2e"

test(
  "keyboard controls expose validation and restore dialog focus",
  { platforms: ["web"] },
  async ({ app, screen, browser }) => {
    await app.open("/qualification")
    const name = screen.getByRole("textbox", "Project name")
    const region = screen.getByRole("combobox", "Delivery region")
    await expect(region).toHaveAttribute("aria-invalid", "true")
    const description = await region.getAttribute("aria-describedby")
    expect(description).toBeTruthy()
    await expect(browser.locator(`[id="${description}"]`)).toHaveText(
      "Choose a delivery region."
    )
    await name.fill("Campaign launch")
    await name.press("Tab")
    await expect(region).toBeFocused()
    await region.press("Enter")
    await expect(screen.getByRole("listbox")).toBeVisible()
    await expect(screen.getByRole("option", "Europe")).toBeFocused()
    await browser.keyboard.press("Home")
    await browser.keyboard.press("ArrowDown")
    await expect(screen.getByRole("option", "Americas")).toBeFocused()
    await browser.keyboard.press("Enter")
    await expect(region).toContainText("Americas")
    await expect(region).toHaveAttribute("aria-invalid", "false")
    await expect(region).toBeFocused()
    await region.press("Tab")
    const summary = screen.getByRole("checkbox", "Include a weekly summary")
    await expect(summary).toBeFocused()
    await summary.press("Space")
    await expect(summary).toBeChecked()
    await summary.press("Tab")
    const review = screen.getByRole("button", "Review settings")
    await expect(review).toBeFocused()
    await review.press("Enter")
    await expect(screen.getByRole("dialog", "Project review")).toBeVisible()
    await browser.keyboard.press("Escape")
    await expect(screen.getByRole("dialog", "Project review")).toBeHidden()
    await expect(review).toBeFocused()
    const overview = screen.getByRole("tab", "Overview")
    const activity = screen.getByRole("tab", "Activity")
    await overview.focus()
    await overview.press("ArrowRight")
    await expect(activity).toBeFocused()
    await activity.press("Enter")
    await expect(activity).toHaveAttribute("aria-selected", "true")
    await expect(screen.getByText("Recent activity is ready.")).toBeVisible()
  }
)

test(
  "a reviewer opens and dismisses project review",
  { platforms: ["web"] },
  async ({ app, screen }) => {
    await app.open("/qualification")
    await screen.getByRole("button", "Review settings").click()
    await expect(screen.getByRole("dialog", "Project review")).toBeVisible()
    await screen.getByRole("dialog", "Project review").press("Escape")
    await expect(screen.getByRole("button", "Review settings")).toBeFocused()
  }
)

test(
  "currency typing preserves cents and large decimal strings",
  { platforms: ["web"] },
  async ({ app, screen, browser }) => {
    await app.open("/?view=report")
    await screen.getByRole("button", /Primitives/).tap()
    const budget = screen.getByRole("textbox", "Budget (USD)")
    await budget.fill("")
    await budget.pressSequentially("1234.05")
    await expect(budget).toHaveValue("$1,234.05")
    // The formatter can restore the previous caret after its value has settled.
    await expect
      .poll(async () => {
        await budget.press("Home")
        await budget.press("ArrowRight")
        await budget.press("ArrowRight")
        return browser.evaluate(() => {
          const input =
            document.querySelector<HTMLInputElement>("#primitive-budget")
          return [input?.selectionStart ?? null, input?.selectionEnd ?? null]
        })
      })
      .toEqual([2, 2])
    await budget.pressSequentially("9")
    await expect(budget).toHaveValue("$19,234.05")
    await budget.press("Backspace")
    await expect(budget).toHaveValue("$1,234.05")
    await budget.fill("9007199254740993.01")
    await budget.press("Tab")
    await expect(budget).toHaveValue("$9,007,199,254,740,993.01")
    await budget.fill(".05")
    await budget.press("Tab")
    await expect(budget).toHaveValue("$0.05")
    await expect
      .poll(() =>
        browser.evaluate(
          () => document.documentElement.scrollWidth - innerWidth
        )
      )
      .toBeLessThanOrEqual(1)
  }
)

test(
  "duration edits confirm on blur and Enter with bounded values",
  { platforms: ["web"] },
  async ({ app, screen, browser }) => {
    await app.open("/?view=report")
    await screen.getByRole("button", /Primitives/).tap()
    const picker = browser.locator('[data-slot="duration-picker"]')
    const edit = picker.getByRole("button", "Edit duration")
    await edit.tap()
    const days = picker.getByRole("textbox", "Days")
    await expect(days).toBeFocused()
    await days.fill("4")
    await screen.getByRole("textbox", "Report name").tap()
    await expect(
      browser.locator('[data-slot="duration-picker-output"]')
    ).toHaveText("4 d 2 hr 33 min")
    await edit.press("Enter")
    await days.fill("999")
    await expect(days).toHaveValue("365")
    await picker.getByRole("textbox", "Hours").fill("4")
    const minutes = picker.getByRole("textbox", "Minutes")
    await minutes.fill("61")
    await expect(minutes).toHaveValue("59")
    await minutes.press("Enter")
    await expect(
      browser.locator('[data-slot="duration-picker-output"]')
    ).toHaveText("365 d 4 hr 59 min")
    await expect(edit).toBeFocused()
  }
)

test(
  "money edits confirm, Escape keeps the amount, and Enter takes a suggestion",
  { platforms: ["web"] },
  async ({ app, screen, browser }) => {
    await app.open("/?view=report")
    await screen.getByRole("button", /Primitives/).tap()
    const picker = browser.locator('[data-slot="money-picker"]').first()
    const output = browser.locator('[data-slot="money-picker-output"]')
    const edit = picker.getByRole("button", "Edit fee")
    const amount = picker.getByRole("textbox", "Fee")
    await edit.tap()
    await expect(amount).toBeFocused()
    await amount.fill("")
    await amount.pressSequentially("1250000")
    await expect(amount).toHaveValue("1,250,000")
    await amount.press("Enter")
    await expect(output).toHaveText("1250000")
    await expect(edit).toBeFocused()
    await edit.press("Enter")
    await amount.pressSequentially("9")
    await amount.press("Escape")
    await expect(amount).toHaveValue("1,250,000")
    await expect(output).toHaveText("1250000")
    await edit.tap()
    await amount.fill("42")
    await screen.getByRole("textbox", "Report name").tap()
    await expect(output).toHaveText("42")
    await screen.getByRole("button", "Edit fee for Aydan").tap()
    const suggested = screen.getByRole("textbox", "Fee for Aydan")
    await expect(suggested).toHaveValue("")
    await expect(suggested).toHaveAttribute("placeholder", "2,400")
    await suggested.press("Enter")
    await expect(suggested).toHaveValue("2,400")
    await expect(
      browser.locator(
        '[data-slot="money-picker-field"][data-tone="set"]:has([aria-label="Fee for Aydan"])'
      )
    ).toBeVisible()
  }
)

test(
  "pasted money keeps its decimals and leaves grouping to the locale",
  { platforms: ["web"] },
  async ({ app, screen, browser }) => {
    await app.open("/?view=report")
    await screen.getByRole("button", /Primitives/).tap()
    const source = screen.getByRole("textbox", "Report name")
    const pickers = browser.locator('[data-slot="money-picker"]')
    const confirmPaste = async (index: number, name: string, text: string) => {
      await source.fill(text)
      await source.press("ControlOrMeta+a")
      await source.press("ControlOrMeta+c")
      const picker = pickers.nth(index)
      const fields = picker.getByRole("textbox")
      await picker.getByRole("button", "Edit " + name).tap()
      await fields.first().press("ControlOrMeta+a")
      await fields.first().press("ControlOrMeta+v")
      await browser.locator(":focus").press("Enter")
      return fields
    }

    for (const [text, whole] of [
      ["12,50", "12"],
      ["1,234", "1,234"],
      // Anything but one complete amount is read as if it were typed.
      ["12.34 USD 5,67", "12"],
      ["1.2,50", "1"],
    ]) {
      const fee = await confirmPaste(0, "fee", text)
      await expect(fee).toHaveValue(whole)
    }

    // Both budgets start with cents that the paste has to replace.
    for (const [text, whole, cents] of [
      ["12,75", "12", "75"],
      ["1.234,56", "1,234", "56"],
      ["1,234.25", "1,234", "25"],
    ]) {
      const budget = await confirmPaste(1, "budget", text)
      await expect(budget.first()).toHaveValue(whole)
      await expect(budget.last()).toHaveValue(cents)
    }
    for (const [text, whole, cents] of [
      ["1234.56", "1.234", "56"],
      ["1.234,25", "1.234", "25"],
      // Three digits after the dot stay grouping, and the cents stay as they were.
      ["5.678", "5.678", "25"],
      [".50", "0", "50"],
    ]) {
      const euros = await confirmPaste(2, "budget in euros", text)
      await expect(euros.first()).toHaveValue(whole)
      await expect(euros.last()).toHaveValue(cents)
    }
  }
)

test(
  "looped carousel wraps both ways and reordering preserves an edited draft",
  { platforms: ["web"] },
  async ({ app, screen, browser }) => {
    await app.open("/?view=report")
    await screen.getByRole("button", /Primitives/).tap()
    const waitForSettledSlide = (label: string) =>
      browser.evaluate((label) => {
        const viewport = document.querySelector(
          '[data-slot="carousel-viewport"]'
        )!
        const track = viewport.querySelector<HTMLElement>(
          '[data-slot="carousel-content"]'
        )!
        return new Promise<null>((resolve) => {
          const observer = new MutationObserver(check)
          const events = new AbortController()
          function check() {
            const left = viewport.getBoundingClientRect().left
            const shown = [...track.children].find(
              (slide) => Math.abs(slide.getBoundingClientRect().left - left) < 1
            )
            if (
              shown?.getAttribute("data-slot") !== "carousel-item" ||
              shown.textContent !== label ||
              track
                .getAnimations()
                .some(
                  (animation) =>
                    animation instanceof CSSTransition &&
                    animation.transitionProperty === "transform" &&
                    animation.playState !== "finished"
                )
            )
              return

            observer.disconnect()
            events.abort()
            resolve(null)
          }

          // The transform transition ends on a clone. The snap changes the track's style.
          observer.observe(track, {
            attributes: true,
            attributeFilter: ["style", "class"],
          })
          track.addEventListener(
            "transitionend",
            (event: TransitionEvent) => {
              if (event.target === track && event.propertyName === "transform")
                check()
            },
            { signal: events.signal }
          )
          check()
        })
      }, label)
    await screen.getByRole("button", "Previous slide").tap()
    await waitForSettledSlide("Safety review")
    await screen.getByRole("button", "Next slide").tap()
    await waitForSettledSlide("Campaign delivery")
    const slides = browser.locator(
      '[data-slot="carousel-content"] > [data-slot="carousel-item"]'
    )
    const note = slides.getByRole("textbox", "Campaign delivery note")
    await note.fill("Keep this draft")
    await screen.getByRole("button", "Reverse slides").tap()
    await expect(slides.first()).toContainText("Safety review")
    await expect(note).toHaveValue("Keep this draft")
  }
)

test(
  "a chosen card glows in its own tone without lifting and keeps keyboard focus visible",
  { platforms: ["web"] },
  async ({ app, screen, browser }) => {
    await app.open("/?view=report")
    await screen.getByRole("button", /Primitives/).tap()
    const optionA = screen.getByRole("button", /^Option A/)
    const optionB = screen.getByRole("button", /^Option B/)
    const read = () =>
      browser.evaluate(async () => {
        const node = [...document.querySelectorAll("button")].find((button) =>
          button.textContent?.startsWith("Option B")
        )!
        const shadowTransition = node
          .getAnimations()
          .find(
            (animation) =>
              animation instanceof CSSTransition &&
              animation.transitionProperty === "box-shadow"
          )
        await shadowTransition?.finished
        const style = getComputedStyle(node)
        const probe = document.createElement("span")
        probe.style.color = "var(--ring)"
        document.body.append(probe)
        const ring = getComputedStyle(probe).color
        probe.remove()
        const { top, left, width, height } = node.getBoundingClientRect()
        const group = node.parentElement!.getBoundingClientRect()
        return {
          box: [top - group.top, left - group.left, width, height],
          moved: [style.transform, style.translate, style.scale],
          shadow: style.boxShadow,
          ringed: style.boxShadow.includes(ring),
        }
      })
    const resting = await read()
    await optionB.tap()
    await expect(optionB).toHaveAttribute("aria-pressed", "true")
    await expect(optionA).toHaveAttribute("aria-pressed", "false")
    const chosen = await read()
    expect(chosen.box).toEqual(resting.box)
    expect(chosen.moved).toEqual(["none", "none", "none"])
    expect(chosen.shadow).not.toEqual(resting.shadow)
    expect(chosen.ringed).toBe(false)
    await optionB.press("Shift+Tab")
    await expect(optionA).toBeFocused()
    await optionA.press("Tab")
    await expect(optionB).toBeFocused()
    const focused = await read()
    expect(focused.ringed).toBe(true)
    expect(focused.box).toEqual(resting.box)
  }
)
