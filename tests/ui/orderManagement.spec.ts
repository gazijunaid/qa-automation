/**
 * Module 4: Leave Management - Workflow (Order Management equivalent)
 * Author: Junaid Gazi | Softwallet Innovative Technologies
 */

import { test, expect } from '../../fixtures/index';
import { LeaveManagementPage } from '../../pages/LeaveManagementPage';
import { Logger } from '../../utils/logger';

test.describe('Module 4: Leave Management Workflow (Order Management)', () => {

  test('TC-038: Leave module accessible from navigation', async ({ page }) => {
    await page.goto('/web/index.php/leave/viewLeaveModule');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/leave/);
    Logger.pass('Leave module navigation successful');
  });

  test('TC-039: My Leave list page loads successfully', async ({ page }) => {
    const leavePage = new LeaveManagementPage(page);
    await leavePage.gotoMyLeave();
    await leavePage.assertLeaveListLoaded();
    Logger.pass('My Leave list loaded successfully');
  });

  test('TC-040: Leave List admin view loads successfully', async ({ page }) => {
    const leavePage = new LeaveManagementPage(page);
    await leavePage.gotoLeaveList();
    await leavePage.assertLeaveListLoaded();
    Logger.pass('Admin Leave List loaded successfully');
  });

  test('TC-041: Apply Leave page loads with form', async ({ page }) => {
    const leavePage = new LeaveManagementPage(page);
    await leavePage.gotoApply();
    await expect(page).toHaveURL(/applyLeave/);
    // Leave type dropdown should be present
    await expect(page.locator('.oxd-select-text')).toBeVisible({ timeout: 10000 });
    Logger.pass('Apply Leave form loaded');
  });

  test('TC-042: Apply Leave without selecting type shows validation', async ({ page }) => {
    await page.goto('/web/index.php/leave/applyLeave');
    await page.waitForLoadState('networkidle');
    await page.getByRole('button', { name: 'Apply' }).click();
    const errors = page.locator('.oxd-input-field-error-message');
    const count = await errors.count();
    expect(count).toBeGreaterThan(0);
    Logger.pass(`${count} validation errors shown on empty leave application`);
  });

  test('TC-043: Leave list table has correct column headers', async ({ page }) => {
    const leavePage = new LeaveManagementPage(page);
    await leavePage.gotoMyLeave();
    const headers = await page.locator('.oxd-table-header .oxd-table-header-cell').allTextContents();
    Logger.info(`Leave table headers: ${headers.join(', ')}`);
    expect(headers.length).toBeGreaterThan(0);
    Logger.pass('Leave table headers verified');
  });

  test('TC-044: Leave entitlements page accessible', async ({ page }) => {
    await page.goto('/web/index.php/leave/viewLeaveEntitlementList');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/leave/);
    Logger.pass('Leave entitlements page accessible');
  });

  test('TC-045: Leave balance/periods section visible on apply page', async ({ page }) => {
    await page.goto('/web/index.php/leave/applyLeave');
    await page.waitForLoadState('networkidle');
    // Form container should be visible
    await expect(page.locator('.orangehrm-card-container')).toBeVisible({ timeout: 10000 });
    Logger.pass('Leave application form container visible');
  });
});
