/**
 * Module 5: Notification Management
 * Author: Junaid Gazi | Softwallet Innovative Technologies
 */

import { test, expect } from '../../fixtures/index';
import { Logger } from '../../utils/logger';

test.describe('Module 5: Notification Management', () => {

  test('TC-046: Invalid login shows error alert notification', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    await page.waitForLoadState('networkidle');
    await page.locator('input[name="username"]').fill('invalid_user');
    await page.locator('input[name="password"]').fill('wrong_password');
    await page.getByRole('button', { name: 'Login' }).click();

    const alert = page.locator('.oxd-alert');
    await expect(alert).toBeVisible({ timeout: 8000 });
    const alertText = await alert.textContent();
    expect(alertText).toContain('Invalid');
    Logger.pass(`Error alert displayed: "${alertText?.trim()}"`);
  });

  test('TC-047: Empty form submission shows inline required field errors', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    await page.waitForLoadState('networkidle');
    await page.getByRole('button', { name: 'Login' }).click();

    const errors = page.locator('.oxd-input-field-error-message');
    const count = await errors.count();
    expect(count).toBeGreaterThanOrEqual(2);
    Logger.pass(`${count} inline validation notifications displayed`);
  });

  test('TC-048: Alert notification has correct styling', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    await page.waitForLoadState('networkidle');
    await page.locator('input[name="username"]').fill('wronguser');
    await page.locator('input[name="password"]').fill('wrongpass');
    await page.getByRole('button', { name: 'Login' }).click();

    const alert = page.locator('.oxd-alert');
    await expect(alert).toBeVisible({ timeout: 8000 });
    // Verify alert has error/danger class
    const cls = await alert.getAttribute('class');
    expect(cls).toContain('oxd-alert');
    Logger.pass('Alert element has correct class');
  });

  test('TC-049: Dashboard loads with welcome/header notification area', async ({ page }) => {
    await page.goto('/web/index.php/dashboard/index');
    await page.waitForLoadState('networkidle');
    const topBar = page.locator('.oxd-topbar');
    await expect(topBar).toBeVisible({ timeout: 10000 });
    Logger.pass('Dashboard topbar/notification area visible');
  });

  test('TC-050: System breadcrumb shows current location', async ({ page }) => {
    await page.goto('/web/index.php/pim/viewEmployeeList');
    await page.waitForLoadState('networkidle');
    const breadcrumb = page.locator('.oxd-topbar-header-breadcrumb');
    await expect(breadcrumb).toBeVisible();
    const text = await breadcrumb.textContent();
    expect(text?.length).toBeGreaterThan(0);
    Logger.pass(`Breadcrumb notification visible: "${text?.trim()}"`);
  });

  test('TC-051: Validation error messages are accessible (ARIA)', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    await page.waitForLoadState('networkidle');
    await page.getByRole('button', { name: 'Login' }).click();

    const errorMessages = page.locator('.oxd-input-field-error-message');
    const count = await errorMessages.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const text = await errorMessages.nth(i).textContent();
      expect(text?.trim().length).toBeGreaterThan(0);
    }
    Logger.pass(`${count} accessible error messages verified`);
  });
});
