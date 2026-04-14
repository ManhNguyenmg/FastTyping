import { test, expect } from "@playwright/test";
import { TypingTestPage } from "./pages/TypingTestPage";

test.describe("Typing Test — Happy Path", () => {
  let typingPage: TypingTestPage;

  test.beforeEach(async ({ page }) => {
    typingPage = new TypingTestPage(page);
    await typingPage.goto();
  });

  test("page loads with word bank, input, and stats bar", async ({ page }) => {
    await test.step("Settings bar is visible", async () => {
      await expect(typingPage.timeSelect).toBeVisible();
      await expect(typingPage.wordCountSelect).toBeVisible();
      await expect(typingPage.languageSelect).toBeVisible();
    });

    await test.step("Words container has content", async () => {
      const words = await typingPage.getWords();
      expect(words.length).toBeGreaterThan(0);
    });

    await test.step("Input is enabled and focused", async () => {
      await expect(typingPage.typingInput).toBeEnabled();
    });

    await test.step("Time starts at selected duration", async () => {
      const timeLeft = await typingPage.getTimeLeft();
      expect(timeLeft).toBe(60); // default 60s
    });
  });

  test("typing first character starts the timer", async ({ page }) => {
    const timeBefore = await typingPage.getTimeLeft();
    expect(timeBefore).toBe(60);

    // Type a single character
    await typingPage.typingInput.pressSequentially("a", { delay: 50 });

    // Wait a moment for timer to tick
    await page.waitForTimeout(1200);

    const timeAfter = await typingPage.getTimeLeft();
    expect(timeAfter).toBeLessThan(timeBefore);
  });

  test("typing correct words updates keystrokes and WPM", async ({ page }) => {
    await test.step("Type 3 words correctly", async () => {
      await typingPage.typeWordsCorrectly(3);
    });

    await test.step("Keystrokes counter increments", async () => {
      // Green keystrokes should be > 0
      const greenKs = typingPage.keystrokesDisplay.locator(".text-emerald-600").first();
      const value = await greenKs.textContent();
      expect(parseInt(value ?? "0")).toBeGreaterThan(0);
    });

    await test.step("Live WPM shows a value", async () => {
      await page.waitForTimeout(600); // let WPM timer tick
      const wpm = await typingPage.getLiveWpm();
      expect(wpm).toBeGreaterThan(0);
    });
  });

  test("complete test with 10s timer shows results", async ({ page }) => {
    await test.step("Set 10s timer", async () => {
      await typingPage.setDuration(10);
      // Component remounts with key change
      await expect(typingPage.typingInput).toBeVisible();
    });

    await test.step("Type words for 10s", async () => {
      const words = await typingPage.getWords();
      // Type words until timer runs out (test timeout will catch if it hangs)
      for (let i = 0; i < Math.min(words.length, 50); i++) {
        const timeLeft = await typingPage.getTimeLeft();
        if (timeLeft <= 0) break;
        await typingPage.typeWord(words[i]);
      }
    });

    await test.step("Results appear after timer expires", async () => {
      await typingPage.waitForResults();

      const wpm = await typingPage.getResultWpm();
      const accuracy = await typingPage.getResultAccuracy();

      expect(wpm).toBeGreaterThanOrEqual(0);
      expect(accuracy).toBeGreaterThanOrEqual(0);
      expect(accuracy).toBeLessThanOrEqual(100);
    });

    await test.step("Input is disabled after test ends", async () => {
      await expect(typingPage.typingInput).toBeDisabled();
    });
  });

  test("changing language updates word bank", async ({ page }) => {
    const wordsBefore = await typingPage.getWords();

    await typingPage.setLanguage("Vietnamese");
    // Wait for component remount (key changes)
    await page.waitForTimeout(300);

    const wordsAfter = await typingPage.getWords();

    // At least some words should be different
    const different = wordsAfter.some((w, i) => w !== wordsBefore[i]);
    expect(different).toBe(true);
  });

  test("refresh button resets the test", async ({ page }) => {
    // Type a few words first
    await typingPage.typeWordsCorrectly(2);
    await page.waitForTimeout(500);

    const wpmBefore = await typingPage.getLiveWpm();

    // Click refresh
    await typingPage.refreshButton.click();
    await page.waitForTimeout(300);

    // Time should reset
    const timeAfter = await typingPage.getTimeLeft();
    expect(timeAfter).toBe(60);
  });
});
