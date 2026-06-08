import { Page, Locator, expect } from '@playwright/test';

export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ── Navigation ────────────────────────────────────────────────
  async navigate(path: string = ''): Promise<void> {
    await this.page.goto(path || '/web/index.php/auth/login');
    await this.page.waitForLoadState('networkidle');
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }

  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  // ── Waiting ───────────────────────────────────────────────────
  async waitForElement(locator: Locator, timeout = 10000): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
  }

  async waitForURL(urlPattern: string | RegExp): Promise<void> {
    await this.page.waitForURL(urlPattern, { timeout: 30000 });
  }

  async waitForNetworkIdle(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  // ── Actions ───────────────────────────────────────────────────
  async clickElement(locator: Locator): Promise<void> {
    await this.waitForElement(locator);
    await locator.click();
  }

  async fillInput(locator: Locator, value: string): Promise<void> {
    await this.waitForElement(locator);
    await locator.clear();
    await locator.fill(value);
  }

  async selectDropdown(locator: Locator, value: string): Promise<void> {
    await this.waitForElement(locator);
    await locator.click();
    await this.page.getByRole('option', { name: value }).click();
  }

  // ── Assertions ────────────────────────────────────────────────
  async assertVisible(locator: Locator): Promise<void> {
    await expect(locator).toBeVisible();
  }

  async assertText(locator: Locator, text: string): Promise<void> {
    await expect(locator).toHaveText(text);
  }

  async assertURL(pattern: string | RegExp): Promise<void> {
    await expect(this.page).toHaveURL(pattern);
  }

  async assertNotVisible(locator: Locator): Promise<void> {
    await expect(locator).not.toBeVisible();
  }

  // ── Toast / Notifications ────────────────────────────────────
  async getToastMessage(): Promise<string> {
    const toast = this.page.locator('.oxd-toast-content, .oxd-alert-content-text');
    await toast.waitFor({ state: 'visible', timeout: 8000 });
    return (await toast.textContent()) || '';
  }

  async assertSuccessToast(expectedText?: string): Promise<void> {
    const toast = this.page.locator('.oxd-toast--success, .oxd-toast-content');
    await expect(toast).toBeVisible({ timeout: 8000 });
    if (expectedText) {
      await expect(toast).toContainText(expectedText);
    }
  }

  async assertErrorToast(expectedText?: string): Promise<void> {
    const toast = this.page.locator('.oxd-toast--error, .oxd-alert');
    await expect(toast).toBeVisible({ timeout: 8000 });
    if (expectedText) {
      await expect(toast).toContainText(expectedText);
    }
  }

  // ── Screenshot ───────────────────────────────────────────────
  async takeScreenshot(name: string): Promise<void> {
    await this.page.screenshot({
      path: `test-results/screenshots/${name}-${Date.now()}.png`,
      fullPage: true,
    });
  }

  // ── Keyboard ─────────────────────────────────────────────────
  async pressTab(): Promise<void> {
    await this.page.keyboard.press('Tab');
  }

  async pressEnter(): Promise<void> {
    await this.page.keyboard.press('Enter');
  }

  async pressEscape(): Promise<void> {
    await this.page.keyboard.press('Escape');
  }
}
