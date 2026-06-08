/**
 * Module 2: User Registration & Profile Management (Admin > User Management + PIM)
 * Author: Junaid Gazi | Softwallet Innovative Technologies
 */

import { test, expect } from '../../fixtures/index';
import { UserManagementPage } from '../../pages/UserManagementPage';
import { EmployeePage } from '../../pages/EmployeePage';
import { RandomData } from '../../utils/randomData';
import { Logger } from '../../utils/logger';

test.describe('Module 2: User Registration & Profile Management', () => {

  test.describe('User Management (Admin)', () => {

    test('TC-015: Admin can navigate to User Management page', async ({ page }) => {
      await page.goto('/web/index.php/admin/viewSystemUsers');
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveURL(/viewSystemUsers/);
      await expect(page.locator('.oxd-table-header')).toBeVisible();
      Logger.pass('User Management page loaded successfully');
    });

    test('TC-016: System users list displays table with records', async ({ page }) => {
      const userPage = new UserManagementPage(page);
      await userPage.goto();
      const count = await userPage.getRowCount();
      expect(count).toBeGreaterThan(0);
      Logger.pass(`User table loaded with ${count} records`);
    });

    test('TC-017: Search for existing user "Admin" returns results', async ({ page }) => {
      const userPage = new UserManagementPage(page);
      await userPage.goto();
      await userPage.searchUser('Admin');

      const count = await userPage.getRowCount();
      expect(count).toBeGreaterThanOrEqual(1);
      Logger.pass(`Search returned ${count} records for "Admin"`);
    });

    test('TC-018: Search for non-existent user returns no records', async ({ page }) => {
      const userPage = new UserManagementPage(page);
      await userPage.goto();
      await userPage.searchUser(`ZZNONEXISTENT${Date.now()}`);
      await userPage.assertNoRecordsFound();
      Logger.pass('No Records Found shown for invalid search');
    });

    test('TC-019: Add User button is visible and navigates to add form', async ({ page }) => {
      const userPage = new UserManagementPage(page);
      await userPage.goto();
      await expect(userPage.addUserButton).toBeVisible();
      await userPage.addUserButton.click();
      await expect(page).toHaveURL(/saveSystemUser/);
      Logger.pass('Add User form navigation successful');
    });

    test('TC-020: Save without required fields shows validation errors', async ({ page }) => {
      await page.goto('/web/index.php/admin/saveSystemUser');
      await page.waitForLoadState('networkidle');
      await page.getByRole('button', { name: 'Save' }).click();

      const errors = page.locator('.oxd-input-field-error-message');
      const count = await errors.count();
      expect(count).toBeGreaterThan(0);
      Logger.pass(`${count} validation errors shown on empty form submit`);
    });
  });

  test.describe('Employee / Profile Management (PIM)', () => {

    test('TC-021: Employee list loads with data', async ({ page }) => {
      const empPage = new EmployeePage(page);
      await empPage.goto();
      await expect(page).toHaveURL(/viewEmployeeList/);
      const count = await empPage.getTableRowCount();
      expect(count).toBeGreaterThan(0);
      Logger.pass(`Employee list loaded with ${count} records`);
    });

    test('TC-022: Add Employee navigates to add form', async ({ page }) => {
      const empPage = new EmployeePage(page);
      await empPage.goto();
      await empPage.clickElement(empPage.addEmployeeButton);
      await expect(page).toHaveURL(/addEmployee/);
      await expect(empPage.firstNameInput).toBeVisible();
      Logger.pass('Add Employee form loaded successfully');
    });

    test('TC-023: Add new employee successfully', async ({ page }) => {
      const empPage = new EmployeePage(page);
      const firstName = `Auto${RandomData.number(1000, 9999)}`;
      const lastName  = `Test${RandomData.number(1000, 9999)}`;

      await empPage.goto();
      await empPage.addEmployee({ firstName, lastName });

      // Should land on personal details page after save
      await expect(page).toHaveURL(/viewPersonalDetails/, { timeout: 20000 });
      Logger.pass(`Employee "${firstName} ${lastName}" created successfully`);
    });

    test('TC-024: Employee form — first name required validation', async ({ page }) => {
      await page.goto('/web/index.php/pim/addEmployee');
      await page.waitForLoadState('networkidle');

      const lastName = page.locator('input[name="lastName"]');
      await lastName.fill('TestLast');
      await page.getByRole('button', { name: 'Save' }).click();

      const errors = page.locator('.oxd-input-field-error-message');
      await expect(errors.first()).toBeVisible({ timeout: 5000 });
      Logger.pass('First name required validation working');
    });

    test('TC-025: Search employee by name returns results', async ({ page }) => {
      const empPage = new EmployeePage(page);
      await empPage.goto();
      await empPage.searchEmployee('Admin');

      const count = await empPage.getTableRowCount();
      expect(count).toBeGreaterThan(0);
      Logger.pass(`Search returned ${count} employee records`);
    });

    test('TC-026: Search with invalid name shows no records', async ({ page }) => {
      const empPage = new EmployeePage(page);
      await empPage.goto();
      await empPage.searchEmployee(`ZZZNOMATCH${Date.now()}`);
      await empPage.assertNoRecordsFound();
      Logger.pass('No records found for invalid employee search');
    });

    test('TC-027: Reset search clears filters and reloads list', async ({ page }) => {
      const empPage = new EmployeePage(page);
      await empPage.goto();
      await empPage.searchEmployee('Admin');
      await empPage.resetSearch();

      const count = await empPage.getTableRowCount();
      expect(count).toBeGreaterThan(0);
      Logger.pass('Search reset successful — full list restored');
    });

    test('TC-028: Edit employee link opens edit form', async ({ page }) => {
      const empPage = new EmployeePage(page);
      await empPage.goto();
      await empPage.clickEditOnFirstRow();
      await expect(page).toHaveURL(/viewPersonalDetails/);
      Logger.pass('Edit employee form opened successfully');
    });
  });
});
