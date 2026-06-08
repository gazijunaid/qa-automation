import { test as setup, expect } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';

const authFile = 'playwright/.auth/user.json';

setup('authenticate', async ({ page }) => {
  // Ensure directory exists
  const authDir = path.dirname(authFile);
  if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true });
  }

  const username = process.env.ADMIN_USERNAME || 'Admin';
  const password = process.env.ADMIN_PASSWORD || 'admin123';

  await page.goto('/web/index.php/auth/login');
  await page.waitForLoadState('networkidle');

  await page.locator('input[name="username"]').fill(username);
  await page.locator('input[name="password"]').fill(password);
  await Promise.all([
    page.waitForURL('**/dashboard/index', { timeout: 30000 }),
    page.getByRole('button', { name: 'Login' }).click(),
  ]);

  await expect(page.locator('.oxd-main-menu').first()).toBeVisible();

  await page.context().storageState({ path: authFile });
  console.log('✅ Auth state saved to', authFile);
});
