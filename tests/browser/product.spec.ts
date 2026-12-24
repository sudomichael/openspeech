import { test, expect } from "@playwright/test";

test("calculator quotes job minimums and hands off only the selected model", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/calculator");
  const script = "private-script-" + "x".repeat(86);
  await page.getByLabel("Your script", { exact: true }).fill(script);
  await page.getByLabel("Separate recordings of this script").fill("10");
  await expect(page.getByLabel("Total recording price")).toHaveText("$0.10");
  await page.getByRole("button", { name: "Copy script", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Script copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(script);
  const link = page.getByRole("link", { name: "Open Kokoro-82M studio" });
  const destination = new URL((await link.getAttribute("href"))!);
  expect(destination.searchParams.get("model")).toBe("kokoro-82m");
  expect(destination.searchParams.get("voice")).toBe("af_bella");
  expect(destination.href).not.toContain("private-script");
  const events = await page.evaluate(() => (window as unknown as { auditEvents: unknown[] }).auditEvents);
  expect(JSON.stringify(events)).not.toContain("private-script");
  await page.getByLabel("Your script", { exact: true }).fill("🎤".repeat(1001));
  await expect(page.getByRole("alert").filter({ hasText: "exceeds the selected preset’s" })).toBeVisible();
  await expect(link).toHaveCount(0);
});

test("Kokoro library plays matching samples and links every exact voice to the studio", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/voices/kokoro");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://www.openspeech.dev/voices/kokoro");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await page.getByRole("button", { name: "Play Bella Neutral", exact: true }).click();
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('audio')].filter(a => !a.paused).length)).toBe(1);
  await page.getByRole("button", { name: "Play Emma Neutral", exact: true }).click();
  await expect(page.getByRole("button", { name: "Play Bella Neutral", exact: true })).toBeVisible();
  for (const [id, name] of Object.entries({ af_bella: "Bella", af_nicole: "Nicole", am_michael: "Michael", am_adam: "Adam", bf_emma: "Emma", bm_george: "George", af_sky: "Sky", am_onyx: "Onyx" })) {
    const link = page.getByRole("link", { name: `Use ${name} in the paid studio →`, exact: true });
    const url = new URL((await link.getAttribute("href"))!);
    expect(url.searchParams.get("voice")).toBe(id);
    expect(url.searchParams.get("model")).toBe("kokoro-82m");
    expect(url.searchParams.get("utm_source")).toBe("directory");
  }
  await page.screenshot({ path: "/tmp/openspeech-kokoro-library-mobile.png", fullPage: true });
});

test.beforeEach(async ({ page }) => {
  await page.route("https://gizmoanalytics.io/**", (route) =>
    route.fulfill({ body: "" }),
  );
  await page.addInitScript(() => {
    Object.assign(window, { auditEvents: [] });
    window.gizmo = (name, properties) => {
      (window as unknown as { auditEvents: unknown[] }).auditEvents.push({
        name,
        properties,
      });
    };
  });
});

test("model landing page has instant audio, comparisons, working copy, and signup success tracking", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.route("**/api/waitlist", async (route) => {
    expect(route.request().postDataJSON()).toEqual({
      email: "test@example.com",
      model: "kokoro-82m",
    });
    await route.fulfill({ json: { ok: true } });
  });
  await page.goto("/models/kokoro-82m");
  await expect(
    page.getByRole("heading", { name: "Hear Kokoro-82M" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Play Neutral", exact: true })
    .first()
    .click();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          [...document.querySelectorAll("audio")].filter((a) => !a.paused)
            .length,
      ),
    )
    .toBe(1);
  await expect
    .poll(() =>
      page.evaluate(() =>
        (
          window as unknown as { auditEvents: { name: string }[] }
        ).auditEvents.some((event) => event.name === "sample_play"),
      ),
    )
    .toBeTruthy();
  await page.getByRole("button", { name: "Copy instructions" }).first().click();
  await expect(
    page.getByRole("status").filter({ hasText: "Copied" }),
  ).toBeVisible();
  await page.getByText("Need an unavailable capability?", { exact: true }).click();
  await page.getByLabel("Email for launch updates").fill("test@example.com");
  await page.getByRole("button", { name: "Join the Cloud waitlist" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "You’re on the list" }),
  ).toBeVisible();
  const events = await page.evaluate(
    () =>
      (
        window as unknown as {
          auditEvents: { name: string; properties: unknown }[];
        }
      ).auditEvents,
  );
  expect(events.some((e) => e.name === "waitlist_signup")).toBeTruthy();
  expect(events.some((e) => e.name === "sample_play")).toBeTruthy();
  expect(JSON.stringify(events)).not.toContain("test@example.com");
});

test("comparison stops cross-script playback and skips missing samples", async ({
  page,
}) => {
  await page.goto("/compare?ids=megatts3,kokoro-82m,chatterbox");
  const playAll = page.getByRole("button", { name: "Play all back-to-back" });
  await playAll.first().click();
  await expect(
    page.getByRole("button", { name: "Pause Kokoro-82M neutral" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Play Chatterbox emotional" }).click();
  await expect(
    page.getByRole("button", { name: "Play Kokoro-82M neutral" }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          [...document.querySelectorAll("audio")].filter((a) => !a.paused)
            .length,
      ),
    )
    .toBe(1);
  await page
    .getByRole("button", { name: "Pause Chatterbox emotional" })
    .click();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          [...document.querySelectorAll("audio")].filter((a) => !a.paused)
            .length,
      ),
    )
    .toBe(0);
});

test("custom text moves to paid Cloud and directory API cannot incur provider costs", async ({
  page,
  request,
}) => {
  await page.goto("/compare");
  await expect(
    page.getByRole("link", { name: "Create with Bella (paid)" }),
  ).toHaveAttribute("href", /^https:\/\/app\.openspeech\.dev\/studio\/voiceover\?model=kokoro-82m/);
  const response = await request.post("/api/generate", {
    data: { model: "kokoro-82m", text: "No unpaid generation" },
  });
  expect(response.status()).toBe(402);
  expect((await response.json()).studio).toBe(
    "https://app.openspeech.dev/studio",
  );
});

test("new models and model pages fit mobile and link to live Cloud", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["/", "/new-models", "/models/xtts-v2", "/compare"]) {
    await page.goto(path);
    await expect(page.locator("h1")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
  }
  await page.goto("/new-models");
  await expect(
    page.getByRole("heading", { name: "Chatterbox Turbo", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Paid voiceover studio" }),
  ).toBeVisible();
  await page.screenshot({
    path: "/tmp/openspeech-mobile-new-models.png",
    fullPage: true,
  });
});

test("directory filters work on mobile without hiding the results behind a long form", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/directory");
  await expect(page.getByLabel("Search models")).toBeVisible();
  await page.getByLabel("Search models").fill("Chatterbox Turbo");
  await expect(
    page.getByRole("heading", { name: "Chatterbox Turbo", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Filter models +" }).click();
  await expect(page.getByLabel("With audio samples")).toBeVisible();
  await page.getByLabel("Search models").fill("not-a-model");
  await page.getByRole("button", { name: "Clear all filters" }).click();
  await expect(page.getByLabel("Search models")).toHaveValue("");
});
test("named comparison has its own canonical and carries the chosen models into custom text", async ({
  page,
}) => {
  await page.goto("/compare/orpheus-vs-chatterbox-turbo");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://www.openspeech.dev/compare/orpheus-vs-chatterbox-turbo",
  );
  await expect(page.locator("h1")).toHaveText("Orpheus vs Chatterbox Turbo");
  const destination = new URL((await page.getByRole("link", { name: "Record with Orpheus TTS (paid)" }).getAttribute("href"))!);
  expect(destination.origin + destination.pathname).toBe("https://app.openspeech.dev/studio");
  expect(destination.searchParams.get("model")).toBe("orpheus-tts");
  expect(destination.searchParams.get("utm_source")).toBe("directory");
  expect(destination.searchParams.get("utm_campaign")).toBe("paid_cloud");
});

test('benchmark evidence is playable, downloadable and fits mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/benchmarks');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.openspeech.dev/benchmarks');
  await page.getByRole('button', { name: 'Play Kokoro paragraph', exact: true }).click();
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('audio')].filter(a => !a.paused).length)).toBe(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const data = await page.request.get('/data/open-model-benchmark.json');
  expect(data.ok()).toBe(true); expect((await data.json()).results).toHaveLength(12);
});

test("front page is silent until a model is pressed, then plays it, counts it and answers paid work", async ({ page }) => {
  const paused = () => page.evaluate(() => [...document.querySelectorAll("audio")].every((a) => a.paused));
  const events = () => page.evaluate(() => (window as unknown as { auditEvents: { name: string; properties: Record<string, string> }[] }).auditEvents);
  await page.goto("/");
  await page.waitForTimeout(800);
  expect(await paused()).toBe(true);
  const main = page.locator("main");
  await main.locator("label").filter({ has: page.locator('input[value="xtts-v2"]') }).click();
  await expect(main.getByText("Not for paid work.", { exact: true })).toBeVisible();
  await expect(main.getByRole("link", { name: "Source", exact: true })).toHaveAttribute("href", /huggingface\.co\/coqui/);
  await expect.poll(async () => (await events()).some((e) => e.name === "sample_play" && e.properties.model === "xtts-v2" && e.properties.source === "hero")).toBe(true);
  await main.getByRole("button", { name: /^Play all/ }).click();
  await expect.poll(async () => (await events()).filter((e) => e.properties?.source === "hero_all").length, { timeout: 15000 }).toBeGreaterThan(1);
  await main.getByRole("button", { name: "Stop" }).click();
  expect(await paused()).toBe(true);
});

test("a recording that differs from its script says so", async ({ page }) => {
  await page.goto("/models/moss-tts-nano");
  await expect(page.getByRole("button", { name: "Play Emotional, extra words" }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Recordings that differ from the script" })).toBeVisible();
});
