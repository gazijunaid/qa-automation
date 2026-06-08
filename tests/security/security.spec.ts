/**
 * Security Testing: SQL Injection, XSS, Unauthorized Access
 * Author: Junaid Gazi | Softwallet Innovative Technologies
 */

import { test, expect } from '@playwright/test';
import { Logger } from '../../utils/logger';
import testData from '../../data/testData.json';

const BASE_URL = process.env.BASE_URL || 'https://opensource-demo.orangehrmlive.com';

test.describe('Security Testing', () => {

  test.describe('SQL Injection Testing', () => {

    for (const payload of testData.sqlInjectionPayloads) {
      test(`TC-SEC: SQL injection blocked — payload: ${payload.substring(0, 30)}`, async ({ page }) => {
        Logger.info(`Testing SQL injection payload: ${payload}`);
        await page.goto(`${BASE_URL}/web/index.php/auth/login`);
        await page.waitForLoadState('networkidle');

        await page.locator('input[name="username"]').fill(payload);
        await page.locator('input[name="password"]').fill(payload);
        await Promise.all([
          page.waitForLoadState('domcontentloaded'),
          page.getByRole('button', { name: 'Login' }).click(),
        ]);

        // Should NOT be on dashboard — injection must be blocked
        const url = page.url();
        expect(url).not.toContain('dashboard');

        // No DB errors should appear in the page
        const body = await page.locator('body').innerText();
        const sqlErrorPatterns = [
          'SQL syntax',
          'mysql_fetch',
          'ORA-',
          'SQLite',
          'SQLSTATE',
          'database error',
          'DB Error',
          'syntax error',
          'mysql_num_rows',
        ];
        for (const pattern of sqlErrorPatterns) {
          expect(body.toLowerCase()).not.toContain(pattern.toLowerCase());
        }
        Logger.pass(`SQL injection blocked for payload: ${payload.substring(0, 30)}`);
      });
    }
  });

  test.describe('Cross-Site Scripting (XSS)', () => {

    for (const payload of testData.xssPayloads) {
      test(`TC-XSS: XSS payload not executed — ${payload.substring(0, 30)}`, async ({ page }) => {
        Logger.info(`Testing XSS payload: ${payload}`);

        let alertFired = false;
        page.on('dialog', async dialog => {
          alertFired = true;
          Logger.warn(`⚠️ Dialog fired: ${dialog.message()}`);
          await dialog.dismiss();
        });

        await page.goto(`${BASE_URL}/web/index.php/auth/login`);
        await page.waitForLoadState('networkidle');

        await page.locator('input[name="username"]').fill(payload);
        await page.locator('input[name="password"]').fill('somepassword');
        await page.getByRole('button', { name: 'Login' }).click();
        await page.waitForTimeout(2000);

        expect(alertFired).toBe(false);
        Logger.pass('XSS payload did not execute any script');
      });
    }
  });

  test.describe('Unauthorized Access', () => {

    test('TC-SEC-UA-001: Dashboard inaccessible without login', async ({ page }) => {
      Logger.info('Testing direct URL access to dashboard without auth');
      // Clear cookies first
      await page.context().clearCookies();
      await page.goto(`${BASE_URL}/web/index.php/dashboard/index`);
      await page.waitForLoadState('networkidle');

      const url = page.url();
      // Should redirect to login
      expect(url).toContain('auth/login');
      Logger.pass('Unauthenticated dashboard access correctly redirected to login');
    });

    test('TC-SEC-UA-002: Admin panel inaccessible without login', async ({ page }) => {
      Logger.info('Testing admin panel access without auth');
      await page.context().clearCookies();
      await page.goto(`${BASE_URL}/web/index.php/admin/viewSystemUsers`);
      await page.waitForLoadState('networkidle');

      const url = page.url();
      expect(url).toContain('auth/login');
      Logger.pass('Admin panel correctly redirected to login');
    });

    test('TC-SEC-UA-003: PIM module inaccessible without login', async ({ page }) => {
      Logger.info('Testing PIM module access without auth');
      await page.context().clearCookies();
      await page.goto(`${BASE_URL}/web/index.php/pim/viewEmployeeList`);
      await page.waitForLoadState('networkidle');

      const url = page.url();
      expect(url).toContain('auth/login');
      Logger.pass('PIM module correctly redirected to login');
    });

    test('TC-SEC-UA-004: Leave module inaccessible without login', async ({ page }) => {
      await page.context().clearCookies();
      await page.goto(`${BASE_URL}/web/index.php/leave/viewLeaveList`);
      await page.waitForLoadState('networkidle');
      expect(page.url()).toContain('auth/login');
      Logger.pass('Leave module access correctly blocked');
    });

    test('TC-SEC-UA-005: HTTPS enforced — login page served over HTTPS', async ({ page }) => {
      Logger.info('Verifying HTTPS enforcement');
      await page.goto(`${BASE_URL}/web/index.php/auth/login`);
      const url = page.url();
      expect(url.startsWith('https://')).toBeTruthy();
      Logger.pass('HTTPS correctly enforced');
    });

    test('TC-SEC-UA-006: Password field does not expose value in DOM', async ({ page }) => {
      Logger.info('Testing password field DOM security');
      await page.goto(`${BASE_URL}/web/index.php/auth/login`);
      await page.waitForLoadState('networkidle');

      const passwordInput = page.locator('input[name="password"]');
      await passwordInput.fill('SuperSecretPassword123!');

      const inputType = await passwordInput.getAttribute('type');
      expect(inputType).toBe('password');
      Logger.pass('Password field type is "password" — value not exposed');
    });
  });

  test.describe('Accessibility Security', () => {

    test('TC-SEC-ACC-001: Login form has accessible labels', async ({ page }) => {
      await page.goto(`${BASE_URL}/web/index.php/auth/login`);
      await page.waitForLoadState('networkidle');

      const usernameLabel = page.locator('label').filter({ hasText: /username/i });
      const passwordLabel = page.locator('label').filter({ hasText: /password/i });

      await expect(usernameLabel).toBeVisible();
      await expect(passwordLabel).toBeVisible();
      Logger.pass('Login form has accessible labels');
    });

    test('TC-SEC-ACC-002: Keyboard navigation — Tab moves between username and password', async ({ page }) => {
      await page.goto(`${BASE_URL}/web/index.php/auth/login`);
      await page.waitForLoadState('networkidle');

      await page.locator('input[name="username"]').focus();
      await page.keyboard.press('Tab');

      const focusedElement = page.locator(':focus');
      const tagName = await focusedElement.evaluate(el => el.tagName.toLowerCase());
      expect(['input', 'button', 'a']).toContain(tagName);
      Logger.pass('Keyboard Tab navigation working on login page');
    });
  });
});
