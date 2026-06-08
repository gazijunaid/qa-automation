import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  // Locators
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorAlert: Locator;
  readonly usernameError: Locator;
  readonly passwordError: Locator;
  readonly forgotPasswordLink: Locator;
  readonly pageTitle: Locator;
  readonly brandLogo: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput     = page.locator('input[name="username"]');
    this.passwordInput     = page.locator('input[name="password"]');
    this.loginButton       = page.getByRole('button', { name: 'Login' });
    this.errorAlert        = page.locator('.oxd-alert-content-text, .oxd-alert-content, .oxd-toast-content-text, .oxd-toast-content');
    this.usernameError     = page.locator('.oxd-input-field-error-message').first();
    this.passwordError     = page.locator('.oxd-input-field-error-message').last();
    this.forgotPasswordLink = page.getByText('Forgot your password?');
    this.pageTitle         = page.locator('.orangehrm-login-title');
    this.brandLogo         = page.locator('.orangehrm-login-branding img');
  }

  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/auth/login');
    await this.page.waitForLoadState('networkidle');
  }

  async login(username: string, password: string): Promise<void> {
    await this.fillInput(this.usernameInput, username);
    await this.fillInput(this.passwordInput, password);
    await this.clickElement(this.loginButton);
  }

  async loginAndWaitForDashboard(username: string, password: string): Promise<void> {
    await Promise.all([
      this.page.waitForURL('**/dashboard/index', { timeout: 30000 }),
      this.login(username, password),
    ]);
    await this.page.waitForLoadState('domcontentloaded');
  }

  async getErrorMessage(): Promise<string> {
    const alert = this.errorAlert.first();
    await alert.waitFor({ state: 'visible', timeout: 10000 });
    return (await alert.textContent()) || '';
  }

  async getUsernameValidationError(): Promise<string> {
    await this.usernameError.waitFor({ state: 'visible', timeout: 5000 });
    return (await this.usernameError.textContent()) || '';
  }

  async getPasswordValidationError(): Promise<string> {
    await this.passwordError.waitFor({ state: 'visible', timeout: 5000 });
    return (await this.passwordError.textContent()) || '';
  }

  async assertLoginPageLoaded(): Promise<void> {
    await expect(this.usernameInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.loginButton).toBeVisible();
  }

  async clickForgotPassword(): Promise<void> {
    await this.clickElement(this.forgotPasswordLink);
  }

  async clearUsername(): Promise<void> {
    await this.usernameInput.clear();
  }

  async clearPassword(): Promise<void> {
    await this.passwordInput.clear();
  }
}
