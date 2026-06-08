import { Page, Locator } from '@playwright/test';

export class WaitHelper {
  static async forElement(locator: Locator, timeout = 10000): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
  }

  static async forElementHidden(locator: Locator, timeout = 10000): Promise<void> {
    await locator.waitFor({ state: 'hidden', timeout });
  }

  static async forURL(page: Page, pattern: string | RegExp, timeout = 30000): Promise<void> {
    await page.waitForURL(pattern, { timeout });
  }

  static async forNetworkIdle(page: Page): Promise<void> {
    await page.waitForLoadState('networkidle');
  }

  static async forDOMContentLoaded(page: Page): Promise<void> {
    await page.waitForLoadState('domcontentloaded');
  }

  static async sleep(ms: number): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, ms));
  }

  static async forSpinnerToDisappear(page: Page, timeout = 15000): Promise<void> {
    const spinner = page.locator('.oxd-loading-spinner, .spinner');
    try {
      await spinner.waitFor({ state: 'visible', timeout: 3000 });
      await spinner.waitFor({ state: 'hidden', timeout });
    } catch {
      // Spinner may not appear — that's fine
    }
  }

  static async retryAction(
    action: () => Promise<void>,
    retries: number = 3,
    delay: number = 1000
  ): Promise<void> {
    let lastError: Error | undefined;
    for (let i = 0; i < retries; i++) {
      try {
        await action();
        return;
      } catch (err) {
        lastError = err as Error;
        if (i < retries - 1) {
          await WaitHelper.sleep(delay);
        }
      }
    }
    throw lastError;
  }
}
