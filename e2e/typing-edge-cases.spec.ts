import { test, expect } from "@playwright/test";
import { TypingTestPage } from "./pages/TypingTestPage";

test.describe("Typing Test — Edge Cases", () => {
  let typingPage: TypingTestPage;

  test.beforeEach(async ({ page }) => {
    typingPage = new TypingTestPage(page);
    await typingPage.goto();
  });

  test("backspace mid-word corrects character display", async ({ page }) => {
    await test.step("Type wrong char then backspace", async () => {
      const currentWord = await typingPage.getCurrentWord();
      // Type a definitely-wrong character
      const wrongChar = currentWord[0] === "z" ? "a" : "z";
      await typingPage.typingInput.press(wrongChar);

      // Check the char is highlighted red
      const redChar = typingPage.wordsContainer.locator(
        'span[style*="color: rgb(220, 53, 69)"]'
      );
      await expect(redChar.first()).toBeVisible();

      // Backspace to fix
      await typingPage.typingInput.press("Backspace");

      // Red should be gone
      await expect(redChar).toHaveCount(0);
    });
  });

  test("rapid backspace clears input without crash", async ({ page }) => {
    // Type a few characters
    await typingPage.typingInput.pressSequentially("hello", { delay: 20 });

    // Mash backspace rapidly
    for (let i = 0; i < 10; i++) {
      await typingPage.typingInput.press("Backspace");
    }

    // Input should be empty, no crash
    await expect(typingPage.typingInput).toHaveValue("");
    // Words should still be visible
    const words = await typingPage.getWords();
    expect(words.length).toBeGreaterThan(0);
  });

  test("paste attack is blocked by anti-cheat", async ({ page }) => {
    const words = await typingPage.getWords();
    const firstThreeWords = words.slice(0, 3).join(" ") + " ";

    // Try to paste multiple words at once
    await typingPage.typingInput.focus();
    await page.evaluate(
      (text) => navigator.clipboard.writeText(text),
      firstThreeWords
    ).catch(() => {
      // Clipboard API may not work in test — use fill() as fallback
    });

    // Use fill() to simulate paste (sets value directly, like paste)
    await typingPage.typingInput.fill(firstThreeWords);

    // Fire input event
    await typingPage.typingInput.dispatchEvent("input");

    await page.waitForTimeout(300);

    // Should NOT have advanced 3 words — anti-cheat should reject the jump
    // Current word index should still be 0 (no words submitted via paste)
    const currentWord = await typingPage.getCurrentWord();
    expect(currentWord).toBe(words[0]);
  });

  test("wrong words increase error counter and red keystrokes", async ({ page }) => {
    await test.step("Type 3 intentionally wrong words", async () => {
      for (let i = 0; i < 3; i++) {
        await typingPage.typeWord("zzzzz"); // almost certainly wrong
      }
    });

    await test.step("Red keystrokes > 0", async () => {
      const redKs = typingPage.keystrokesDisplay.locator(".text-red-500");
      const value = await redKs.textContent();
      expect(parseInt(value ?? "0")).toBeGreaterThan(0);
    });
  });

  test("typing after timer expires does nothing", async ({ page }) => {
    await typingPage.setDuration(10);
    await expect(typingPage.typingInput).toBeVisible();

    // Type words until test finishes
    const words = await typingPage.getWords();
    for (let i = 0; i < Math.min(words.length, 60); i++) {
      const timeLeft = await typingPage.getTimeLeft();
      if (timeLeft <= 0) break;
      await typingPage.typeWord(words[i]);
    }

    // Wait for results
    await typingPage.waitForResults();

    // Input should be disabled
    await expect(typingPage.typingInput).toBeDisabled();
  });

  test("empty space press does not advance word", async ({ page }) => {
    const wordBefore = await typingPage.getCurrentWord();

    // Press space without typing anything
    await typingPage.typingInput.press("Space");

    const wordAfter = await typingPage.getCurrentWord();
    expect(wordAfter).toBe(wordBefore);
  });
});
