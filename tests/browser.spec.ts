import { test, expect } from "@playwright/test";

const routes = [
  "/",
  "/contact",
  "/contact?tab=offerte",
  "/prijzen",
  "/projecten",
  "/projecten/taxi-bornem",
  "/projecten/vteck",
  "/projecten/bloem-en-belofte",
  "/projecten/vteck/visualiser",
  "/projecten/bloem-en-belofte/decor-studio",
  "/projecten/futsalytix",
  "/over-ons",
  "/website-audit",
  "/privacy",
  "/algemene-voorwaarden",
  "/diensten/webdesign",
  "/diensten/lokale-seo",
  "/diensten/web-apps",
  "/diensten/ai-automatisaties",
  "/diensten/onderhoud-hosting",
];
const viewports = [
  { width: 1280, height: 800 },
  { width: 1366, height: 768 },
  { width: 1440, height: 900 },
  { width: 1536, height: 864 },
  { width: 1920, height: 1080 },
  { width: 390, height: 844 },
];
for (const viewport of viewports) {
  for (const route of routes) {
    test(`${viewport.width}x${viewport.height} ${route}`, async ({ page }, testInfo) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("main")).toBeVisible();
      const geometry = await page.evaluate(() => {
        const header = document.querySelector("header")!;
        const h1 = document.querySelector("h1")!;
        const headerRect = header.getBoundingClientRect();
        const h1Rect = h1.getBoundingClientRect();
        const clipped = Array.from(
          document.querySelectorAll<HTMLElement>(
            ".hero-copy h1, .hero-copy>p, .section-heading, .feature-copy, .step-card, .faq-item h3 button, .home-service-copy, .contact-flow",
          ),
        )
          .filter((element) => element.scrollWidth > element.clientWidth + 2)
          .map((element) => element.className);
        return {
          width: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
          headerHeight: headerRect.height,
          headerBackground: getComputedStyle(header).backgroundColor,
          headerImage: getComputedStyle(header).backgroundImage,
          titleTop: h1Rect.top,
          headerBottom: headerRect.bottom,
          clipped,
        };
      });
      expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.width + 1);
      expect(geometry.headerHeight).toBeLessThanOrEqual(96);
      expect(geometry.headerBackground).toBe("rgba(0, 0, 0, 0)");
      expect(geometry.headerImage).toBe("none");
      expect(geometry.titleTop).toBeGreaterThanOrEqual(geometry.headerBottom);
      expect(geometry.clipped).toEqual([]);
      // Trigger lazy assets before collecting screenshots and image failures.
      await page.evaluate(async () => {
        for (const img of document.images) {
          if (img.getBoundingClientRect().width > 0 && !img.closest("[inert]"))
            img.loading = "eager";
        }
        for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight) {
          window.scrollTo(0, y);
          await new Promise((resolve) => requestAnimationFrame(resolve));
        }
        await Promise.all(
          Array.from(document.images)
            .filter((img) => img.getBoundingClientRect().width > 0 && !img.closest("[inert]"))
            .map((img) => img.decode().catch(() => {})),
        );
        window.scrollTo(0, 0);
      });
      const broken = await page.evaluate(() =>
        Array.from(document.images)
          .filter((img) => img.getBoundingClientRect().width > 0 && !img.closest("[inert]"))
          .filter((img) => !img.complete || !img.naturalWidth)
          .map((img) => img.currentSrc),
      );
      expect(broken).toEqual([]);
      expect(errors).toEqual([]);
      await page.screenshot({ path: testInfo.outputPath("page.png"), fullPage: true });
      await testInfo.attach("geometry", {
        body: JSON.stringify(geometry, null, 2),
        contentType: "application/json",
      });
    });
  }
}

test("menu fits laptop and mobile screens", async ({ page }) => {
  for (const width of [390, 768, 1024, 1280, 1366, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/diensten/webdesign");
    if (width < 1100) {
      await page.locator(".mobile-toggle").click();
      await page.locator(".services-menu>button").click();
    } else {
      await page.locator(".services-menu>button").focus();
      await page.keyboard.press("Enter");
    }
    const menu = page.locator(".services-dropdown");
    await expect(menu).toBeVisible();
    const box = await menu.boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
  }
});

test("motion honours a live reduced-motion preference", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.locator(".home-services").scrollIntoViewIfNeeded();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect
    .poll(() =>
      page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length),
    )
    .toBe(0);
});

for (const width of [390, 1440]) {
  test(`scroll content stays visible without delayed entrances at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    for (const route of ["/", "/prijzen", "/diensten/webdesign"]) {
      await page.goto(route);
      await expect(page.locator("h1")).toBeVisible();
      const sections = page.locator(
        ".home-service-card, .feature-card, .faq-item, .prijs-card, [data-reveal]",
      );
      expect(await sections.count()).toBeGreaterThan(0);
      for (const element of await sections.all()) {
        await expect(element).toHaveCSS("opacity", "1");
        await expect(element).toHaveCSS("translate", "none");
      }
      await page.locator("footer").scrollIntoViewIfNeeded();
      await page.locator("h1").scrollIntoViewIfNeeded();
      for (const element of await sections.all()) {
        await expect(element).toHaveCSS("opacity", "1");
        await expect(element).toHaveCSS("translate", "none");
      }
    }
  });
}

for (const width of [320, 360, 430, 768]) {
  test(`mobile routes and readable pricing at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    }
    await page.goto("/prijzen");
    // "Bereken je prijs" in de hero opent de prijsberekenaar; kies eerst de dienst Website.
    await page.locator(".prijs-hero-actions a", { hasText: "Bereken je prijs" }).click();
    const wizard = page.locator("dialog.price-wizard");
    await wizard.locator('input[name="dienst"][value="website"]').locator("..").click();
    const next = wizard.locator(".pw-foot .sbtn-primary");
    await next.click();
    // Business Website met 3 extra pagina’s en onderhoud Maintenance: € 2.490 + 3 × € 125 = € 2.865.
    const pakket = wizard.locator('input[name="pakket"][value="business"]');
    await pakket.locator("..").click();
    await expect(pakket).toBeChecked();
    await next.click();
    await wizard.locator(".choice label", { hasText: "Extra websitepagina" }).click();
    for (let n = 0; n < 2; n++) await wizard.getByRole("button", { name: "Meer pagina’s" }).click();
    await expect(wizard.locator(".pw-stepper output").first()).toHaveText("3 pagina’s");
    await next.click();
    await wizard.locator('input[name="onderhoud"][value="maintenance"]').locator("..").click();
    await next.click();
    await expect(wizard.locator(".pw-total").first()).toContainText("Business Website");
    await expect(wizard.locator(".pw-total").first()).toContainText("€ 2.865");
    await expect(wizard.locator(".pw-total").nth(1)).toContainText("€ 99");
    await wizard.getByRole("link", { name: /Vraag deze offerte aan/ }).click();
    await expect(page).toHaveURL(/tab=offerte/);
    await expect(page.locator(".contact-context")).toContainText(
      "Je berekende prijs is overgenomen",
    );
    await expect(page.getByRole("heading", { name: "Hoe bereiken we je?" })).toBeVisible();
  });
}

test("mobile navigation closes on selection and restores focus with Escape", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/privacy");
  const toggle = page.locator(".mobile-toggle");
  await toggle.click();
  await page.locator(".services-menu > button").click();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await page.locator('.nav-links > a[href="/contact"]').click();
  await expect(page).toHaveURL(/\/contact$/);
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});
