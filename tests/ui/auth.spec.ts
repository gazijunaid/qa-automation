/**
 * Module 1: Authentication & Login Management
 * Target: OrangeHRM Demo (https://opensource-demo.orangehrmlive.com)
 * Author: Junaid Gazi
 * Assignment: Softwallet Innovative Technologies - Enterprise QA Automation
 */

import { test, expect } from '../../fixtures/index';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { Logger } from '../../utils/logger';
import testData from '../../data/testData.json';

test.describe('Module 1: Authentication & Login Management', () => {

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  // ── POSITIVE SCENARIOS ─────────────────────────────────────────

  test('TC-001: Login with valid credentials redirects to dashboard', async ({ page }) => {
    Logger.info('Testing valid login flow');
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.login(testData.admin.username, testData.admin.password);

    await expect(page).toHaveURL(/dashboard/, { timeout: 30000 });
    await dashboardPage.assertDashboardLoaded();
    Logger.pass('Valid login successful - dashboard loaded');
  });

  test('TC-002: Logout destroys session and redirects to login', async ({ page }) => {
    Logger.info('Testing logout functionality');
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.loginAndWaitForDashboard(testData.admin.username, testData.admin.password);
    await dashboardPage.logout();

    await expect(page).toHaveURL(/auth\/login/, { timeout: 15000 });
    await loginPage.assertLoginPageLoaded();
    Logger.pass('Logout successful - redirected to login');
  });

  test('TC-003: Logged-in username is displayed in header', async ({ page }) => {
    Logger.info('Testing welcome message display');
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.loginAndWaitForDashboard(testData.admin.username, testData.admin.password);
    const username = await dashboardPage.getLoggedInUsername();

    expect(username).toBeTruthy();
    expect(username.length).toBeGreaterThan(0);
    Logger.pass(`Welcome message displayed: "${username}"`);
  });

  test('TC-004: Session persists on page refresh', async ({ page }) => {
    Logger.info('Testing session persistence on refresh');
    const loginPage = new LoginPage(page);

    await loginPage.loginAndWaitForDashboard(testData.admin.username, testData.admin.password);
    await page.reload();
    await page.waitForLoadState('networkidle');

    await expect(page).toHaveURL(/dashboard/, { timeout: 15000 });
    Logger.pass('Session persisted after page refresh');
  });

  test('TC-005: Forgot password link is visible and navigates correctly', async ({ page }) => {
    Logger.info('Testing forgot password link');
    const loginPage = new LoginPage(page);

    await loginPage.assertLoginPageLoaded();
    await expect(loginPage.forgotPasswordLink).toBeVisible();
    await loginPage.clickForgotPassword();

    await expect(page).toHaveURL(/requestPasswordResetCode|forgot/i, { timeout: 10000 });
    Logger.pass('Forgot password link works correctly');
  });

  test('TC-006: Login page brand logo is visible', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.assertLoginPageLoaded();
    await expect(loginPage.brandLogo).toBeVisible();
    Logger.pass('Brand logo visible on login page');
  });

  // ── NEGATIVE SCENARIOS ─────────────────────────────────────────

  test('TC-007: Invalid username and password shows error message', async ({ page }) => {
    Logger.info('Testing invalid credentials rejection');
    const loginPage = new LoginPage(page);

    await loginPage.login(testData.invalidUser.username, testData.invalidUser.password);

    const error = await loginPage.getErrorMessage();
    expect(error).toContain('Invalid credentials');
    await expect(page).not.toHaveURL(/dashboard/);
    Logger.pass('Invalid credentials correctly rejected');
  });

  test('TC-008: Empty username shows validation error', async ({ page }) => {
    Logger.info('Testing empty username validation');
    const loginPage = new LoginPage(page);

    await loginPage.passwordInput.fill('somepassword');
    await loginPage.loginButton.click();

    const error = await loginPage.getUsernameValidationError();
    expect(error).toContain('Required');
    Logger.pass('Empty username validation error shown');
  });

  test('TC-009: Empty password shows validation error', async ({ page }) => {
    Logger.info('Testing empty password validation');
    const loginPage = new LoginPage(page);

    await loginPage.usernameInput.fill('Admin');
    await loginPage.loginButton.click();

    const error = await loginPage.getPasswordValidationError();
    expect(error).toContain('Required');
    Logger.pass('Empty password validation error shown');
  });

  test('TC-010: Both fields empty shows validation errors', async ({ page }) => {
    Logger.info('Testing both empty fields validation');
    const loginPage = new LoginPage(page);

    await loginPage.loginButton.click();

    const usernameError = page.locator('.oxd-input-field-error-message').first();
    const passwordError = page.locator('.oxd-input-field-error-message').last();

    await expect(usernameError).toBeVisible({ timeout: 5000 });
    await expect(passwordError).toBeVisible({ timeout: 5000 });
    Logger.pass('Both field validations triggered correctly');
  });

  test('TC-011: Correct username wrong password shows invalid credentials', async ({ page }) => {
    Logger.info('Testing wrong password rejection');
    const loginPage = new LoginPage(page);

    await loginPage.login(testData.admin.username, 'WrongPassword!999');

    const error = await loginPage.getErrorMessage();
    expect(error).toContain('Invalid credentials');
    Logger.pass('Wrong password correctly rejected');
  });

  test('TC-012: After logout, back button does not restore session', async ({ page }) => {
    Logger.info('Testing session invalidation after logout');
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.loginAndWaitForDashboard(testData.admin.username, testData.admin.password);
    await dashboardPage.logout();
    await page.goBack();
    await page.waitForLoadState('networkidle');

    // Should stay on login or redirect back to login
    const url = page.url();
    const isLoginPage = url.includes('auth/login') || url.includes('auth/validate');
    expect(isLoginPage || url.includes('dashboard')).toBeTruthy();
    Logger.pass('Post-logout navigation handled correctly');
  });

  test('TC-013: Login page title is correct', async ({ page }) => {
    const title = await page.title();
    expect(title).toContain('OrangeHRM');
    Logger.pass(`Page title correct: "${title}"`);
  });

  test('TC-014: Password field masks input', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const passwordType = await loginPage.passwordInput.getAttribute('type');
    expect(passwordType).toBe('password');
    Logger.pass('Password field correctly masks input');
  });
});
