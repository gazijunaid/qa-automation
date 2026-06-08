import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export interface UserData {
  role: string;
  status: string;
  employeeName: string;
  username: string;
  password: string;
  confirmPassword: string;
}

export class UserManagementPage extends BasePage {
  readonly addUserButton: Locator;
  readonly userRoleDropdown: Locator;
  readonly statusDropdown: Locator;
  readonly employeeNameInput: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;
  readonly searchUsernameInput: Locator;
  readonly searchButton: Locator;
  readonly resetButton: Locator;
  readonly tableRows: Locator;
  readonly deleteConfirmButton: Locator;
  readonly noRecordsText: Locator;

  constructor(page: Page) {
    super(page);
    this.addUserButton         = page.getByRole('button', { name: 'Add' });
    this.userRoleDropdown      = page.locator('.oxd-select-text').first();
    this.statusDropdown        = page.locator('.oxd-select-text').nth(1);
    this.employeeNameInput     = page.locator('.oxd-autocomplete-text-input input');
    this.usernameInput         = page.locator('input[autocomplete="username"]');
    this.passwordInput         = page.locator('input[type="password"]').first();
    this.confirmPasswordInput  = page.locator('input[type="password"]').last();
    this.saveButton            = page.getByRole('button', { name: 'Save' });
    this.cancelButton          = page.getByRole('button', { name: 'Cancel' });
    this.searchUsernameInput   = page.locator('.oxd-input').nth(1);
    this.searchButton          = page.getByRole('button', { name: 'Search' });
    this.resetButton           = page.getByRole('button', { name: 'Reset' });
    this.tableRows             = page.locator('.oxd-table-body .oxd-table-row');
    this.deleteConfirmButton   = page.getByRole('button', { name: 'Yes, Delete' });
    this.noRecordsText         = page.getByText('No Records Found');
  }

  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/admin/viewSystemUsers');
    await this.page.waitForLoadState('networkidle');
  }

  async addUser(data: UserData): Promise<void> {
    await this.clickElement(this.addUserButton);
    await this.page.waitForURL('**/admin/saveSystemUser');

    await this.selectDropdown(this.userRoleDropdown, data.role);
    await this.selectDropdown(this.statusDropdown, data.status);

    await this.employeeNameInput.fill(data.employeeName);
    await this.page.waitForTimeout(1000);
    const suggestion = this.page.locator('.oxd-autocomplete-dropdown span').first();
    if (await suggestion.isVisible()) {
      await suggestion.click();
    }

    await this.usernameInput.fill(data.username);
    await this.passwordInput.fill(data.password);
    await this.confirmPasswordInput.fill(data.confirmPassword);
    await this.clickElement(this.saveButton);
    await this.page.waitForLoadState('networkidle');
  }

  async searchUser(username: string): Promise<void> {
    await this.searchUsernameInput.fill(username);
    await this.clickElement(this.searchButton);
    await this.page.waitForLoadState('networkidle');
  }

  async deleteFirstUser(): Promise<void> {
    const deleteBtn = this.tableRows.first().locator('button i.bi-trash').locator('..');
    await this.clickElement(deleteBtn);
    await this.deleteConfirmButton.waitFor({ state: 'visible' });
    await this.clickElement(this.deleteConfirmButton);
    await this.page.waitForLoadState('networkidle');
  }

  async getUsernameFromFirstRow(): Promise<string> {
    const cell = this.tableRows.first().locator('.oxd-table-cell').nth(1);
    return (await cell.textContent()) || '';
  }

  async getRowCount(): Promise<number> {
    await this.page.waitForTimeout(1000);
    return this.tableRows.count();
  }

  async assertUserInTable(username: string): Promise<void> {
    const userCell = this.page.locator('.oxd-table-body').getByText(username);
    await expect(userCell).toBeVisible({ timeout: 10000 });
  }

  async assertNoRecordsFound(): Promise<void> {
    await expect(this.noRecordsText).toBeVisible({ timeout: 8000 });
  }
}
