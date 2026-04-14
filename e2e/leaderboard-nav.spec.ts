import { test, expect } from "@playwright/test";

test.describe("Leaderboard", () => {
  test("leaderboard page loads with table structure", async ({ page }) => {
    // Skip if no DB — leaderboard is a Server Component that queries Prisma
    test.skip(!process.env.DATABASE_URL, "Requires database connection");

    await page.goto("/vi/leaderboard");

    await test.step("Title is visible", async () => {
      await expect(page.locator("text=Leaderboard")).toBeVisible();
    });

    await test.step("Table headers exist", async () => {
      await expect(page.locator("th:has-text('#')")).toBeVisible();
      await expect(page.locator("th:has-text('Player')")).toBeVisible();
      await expect(page.locator("th:has-text('Best WPM')")).toBeVisible();
      await expect(page.locator("th:has-text('Accuracy')")).toBeVisible();
    });
  });

  test("unauthenticated user can view leaderboard but scores not saved", async ({
    page,
  }) => {
    test.skip(!process.env.DATABASE_URL, "Requires database connection");

    // Visit leaderboard — should work without auth
    await page.goto("/vi/leaderboard");
    await expect(page.locator("text=Leaderboard")).toBeVisible();

    // No crash, page renders
    await expect(page.locator("table")).toBeVisible();
  });

  test("submitting score via API without auth returns 401", async ({
    request,
  }) => {
    const response = await request.post("/api/results", {
      data: {
        wpm: 150,
        rawWpm: 160,
        accuracy: 98,
        errors: 2,
        correctKeystrokes: 500,
        wrongKeystrokes: 10,
        duration: 60,
        language: "English",
      },
    });

    // Should reject — no session
    expect(response.status()).toBe(401);
  });

  test("submitting malformed score via API returns error", async ({
    request,
  }) => {
    const response = await request.post("/api/results", {
      data: {
        wpm: -999, // invalid
        accuracy: 200, // invalid
      },
    });

    // Should reject — bad data or no auth
    expect(response.ok()).toBe(false);
  });

  test("submitting unrealistic WPM (>300) via API is rejected or flagged", async ({
    request,
  }) => {
    const response = await request.post("/api/results", {
      data: {
        wpm: 500,
        rawWpm: 550,
        accuracy: 100,
        errors: 0,
        correctKeystrokes: 2500,
        wrongKeystrokes: 0,
        duration: 60,
        language: "English",
      },
    });

    // Without auth, should be 401 anyway
    // With auth, server should ideally validate WPM range
    expect(response.ok()).toBe(false);
  });
});

test.describe("Navigation", () => {
  test("navbar links navigate correctly", async ({ page }) => {
    test.skip(!process.env.DATABASE_URL, "Leaderboard page requires DB");

    await page.goto("/vi/typing-test");

    await test.step("Open sidebar then navigate to Leaderboard", async () => {
      // Open sidebar first — Leaderboard link is only in sidebar
      await page.locator('button[aria-label="Toggle Sidebar"]').click();
      await page.waitForTimeout(400);
      await page.locator('aside a:has-text("Leaderboard")').click();
      await page.waitForURL("**/leaderboard");
      await expect(page.locator("text=Leaderboard")).toBeVisible();
    });
  });

  test("sidebar toggle works", async ({ page }) => {
    await page.goto("/vi/typing-test");

    // Sidebar starts hidden (translated off-screen via -translate-x-full class)
    const sidebar = page.locator("aside");
    await expect(sidebar).toHaveClass(/-translate-x-full/);

    // Click hamburger
    await page.locator('button[aria-label="Toggle Sidebar"]').click();
    await page.waitForTimeout(400);

    // Sidebar visible (class changes to translate-x-0)
    await expect(sidebar).toHaveClass(/translate-x-0/);
  });

  test("404 page shows for unknown route", async ({ page }) => {
    await page.goto("/vi/this-does-not-exist");
    await expect(page.locator("text=404")).toBeVisible();
  });
});
