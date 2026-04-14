import { Page, Locator, expect } from "@playwright/test";

/**
 * Page Object for the Typing Test page.
 * Encapsulates all selectors and common actions for the typing engine.
 */
export class TypingTestPage {
  readonly page: Page;

  // Settings bar
  readonly timeSelect: Locator;
  readonly wordCountSelect: Locator;
  readonly languageSelect: Locator;

  // Live stats
  readonly timeLeftDisplay: Locator;
  readonly liveWpmDisplay: Locator;
  readonly keystrokesDisplay: Locator;
  readonly refreshButton: Locator;

  // Typing area
  readonly wordsContainer: Locator;
  readonly typingInput: Locator;

  // Results
  readonly resultsSection: Locator;

  constructor(page: Page) {
    this.page = page;

    // Settings — select elements
    this.timeSelect = page.locator("select").nth(0);
    this.wordCountSelect = page.locator("select").nth(1);
    this.languageSelect = page.locator("select").nth(2);

    // Live stats bar — use text content selectors
    this.timeLeftDisplay = page.locator("text=Time Left").locator("..");
    this.liveWpmDisplay = page.locator("text=Live WPM").locator("..");
    this.keystrokesDisplay = page.locator("text=Keystrokes").locator("..");
    this.refreshButton = page.locator("button:has(svg)").last();

    // Typing area
    this.wordsContainer = page.locator(".h-\\[76px\\]");
    this.typingInput = page.locator('input[placeholder="Start typing here..."]');

    // Results cards
    this.resultsSection = page.locator("text=Accuracy").locator("../..");
  }

  async goto(locale: string = "vi") {
    await this.page.goto(`/${locale}/typing-test`);
    await expect(this.typingInput).toBeVisible();
  }

  /** Get all visible words from the word bank */
  async getWords(): Promise<string[]> {
    const spans = this.wordsContainer.locator("span.inline-block");
    const count = await spans.count();
    const words: string[] = [];
    for (let i = 0; i < count; i++) {
      words.push((await spans.nth(i).textContent()) ?? "");
    }
    return words;
  }

  /** Get the current (highlighted) word */
  async getCurrentWord(): Promise<string> {
    const active = this.wordsContainer.locator('span[style*="background"]').first();
    return (await active.textContent()) ?? "";
  }

  /** Type a single word followed by space — simulating real user typing */
  async typeWord(word: string) {
    await this.typingInput.pressSequentially(word, { delay: 30 });
    await this.typingInput.press("Space");
  }

  /** Type N words correctly from the visible word list */
  async typeWordsCorrectly(count: number) {
    const words = await this.getWords();
    const toType = words.slice(0, count);
    for (const word of toType) {
      await this.typeWord(word);
    }
  }

  /** Get the time left number */
  async getTimeLeft(): Promise<number> {
    const text = await this.timeLeftDisplay.locator("span.text-3xl").textContent();
    return parseInt(text?.replace("s", "") ?? "0", 10);
  }

  /** Get the live WPM number */
  async getLiveWpm(): Promise<number> {
    const text = await this.liveWpmDisplay.locator("span.text-3xl").textContent();
    return parseInt(text ?? "0", 10);
  }

  /** Set duration via dropdown */
  async setDuration(seconds: number) {
    await this.timeSelect.selectOption(String(seconds));
  }

  /** Set language via dropdown */
  async setLanguage(language: string) {
    await this.languageSelect.selectOption(language);
  }

  /** Wait for results to appear (timer finished or all words typed) */
  async waitForResults() {
    await expect(this.page.locator("text=Accuracy")).toBeVisible({ timeout: 15_000 });
  }

  /** Get final WPM from results */
  async getResultWpm(): Promise<number> {
    const wpmCard = this.page.locator("text=WPM").last().locator("..");
    const text = await wpmCard.locator(".text-xl").textContent();
    return parseInt(text ?? "0", 10);
  }

  /** Get final accuracy from results */
  async getResultAccuracy(): Promise<number> {
    const text = await this.page
      .locator("text=Accuracy")
      .last()
      .locator("..")
      .locator(".text-xl")
      .textContent();
    return parseInt(text?.replace("%", "") ?? "0", 10);
  }
}
