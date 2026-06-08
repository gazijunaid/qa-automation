import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export interface EmployeeData {
  firstName: string;
  middleName?: string;
  lastName: string;
  employeeId?: string;
}

export class EmployeePage extends BasePage {
  readonly addEmployeeButton: Locator;
  readonly firstNameInput: Locator;
  readonly middleNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly employeeIdInput: Locator;
  readonly saveButton: Locator;
  readonly searchFirstNameInput: Locator;
  readonly searchLastNameInput: Locator;
  readonly searchEmployeeIdInput: Locator;
  readonly searchButton: Locator;
  readonly resetButton: Locator;
  readonly tableRows: Locator;
  readonly deleteConfirmButton: Locator;
  readonly noRecordsFound: Locator;

  constructor(page: Page) {
    super(page);
    this.addEmployeeButton     = page.getByRole('button', { name: 'Add' });
    this.firstNameInput        = page.locator('input[name="firstName"]');
    this.middleNameInput       = page.locator('input[name="middleName"]');
    this.lastNameInput         = page.locator('input[name="lastName"]');
    this.employeeIdInput       = page.locator('.orangehrm-employee-container .oxd-input').first();
    this.saveButton            = page.getByRole('button', { name: 'Save' });
    this.searchFirstNameInput  = page.locator('.oxd-input').nth(1);
    this.searchLastNameInput   = page.locator('.oxd-input').nth(2);
    this.searchEmployeeIdInput = page.locator('.oxd-input').nth(3);
    this.searchButton          = page.getByRole('button', { name: 'Search' });
    this.resetButton           = page.getByRole('button', { name: 'Reset' });
    this.tableRows             = page.locator('.oxd-table-body .oxd-table-row');
    this.deleteConfirmButton   = page.getByRole('button', { name: 'Yes, Delete' });
    this.noRecordsFound        = page.getByText('No Records Found');
  }

  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/pim/viewEmployeeList');
    await this.page.waitForLoadState('networkidle');
  }

  async addEmployee(data: EmployeeData): Promise<void> {
    await this.clickElement(this.addEmployeeButton);
    await this.page.waitForURL('**/pim/addEmployee');
    await this.firstNameInput.fill(data.firstName);
    if (data.middleName) await this.middleNameInput.fill(data.middleName);
    await this.lastNameInput.fill(data.lastName);
    await this.clickElement(this.saveButton);
    await this.page.waitForURL('**/pim/viewPersonalDetails**', { timeout: 15000 });
    await this.page.waitForLoadState('networkidle');
  }

  async searchEmployee(firstName?: string, lastName?: string, employeeId?: string): Promise<void> {
    if (firstName) {
      await this.searchFirstNameInput.fill(firstName);
    }
    if (lastName) {
      await this.searchLastNameInput.fill(lastName);
    }
    if (employeeId) {
      await this.searchEmployeeIdInput.fill(employeeId);
    }
    await this.clickElement(this.searchButton);
    await this.page.waitForLoadState('networkidle');
  }

  async getTableRowCount(): Promise<number> {
    await this.page.waitForTimeout(1500);
    return this.tableRows.count();
  }

  async clickEditOnFirstRow(): Promise<void> {
    const editButton = this.page.locator('.oxd-table-body .oxd-table-row').first()
      .locator('button i.bi-pencil-fill');
    await this.clickElement(editButton);
    await this.page.waitForLoadState('networkidle');
  }

  async clickDeleteOnFirstRow(): Promise<void> {
    const deleteButton = this.page.locator('.oxd-table-body .oxd-table-row').first()
      .locator('button i.bi-trash');
    await this.clickElement(deleteButton);
  }

  async confirmDelete(): Promise<void> {
    await this.deleteConfirmButton.waitFor({ state: 'visible', timeout: 5000 });
    await this.clickElement(this.deleteConfirmButton);
    await this.page.waitForLoadState('networkidle');
  }

  async assertEmployeeInTable(name: string): Promise<void> {
    const row = this.page.locator('.oxd-table-body').getByText(name);
    await expect(row).toBeVisible({ timeout: 10000 });
  }

  async assertNoRecordsFound(): Promise<void> {
    await expect(this.noRecordsFound).toBeVisible({ timeout: 8000 });
  }

  async resetSearch(): Promise<void> {
    await this.clickElement(this.resetButton);
    await this.page.waitForLoadState('networkidle');
  }

  async updatePersonalDetails(firstName: string, lastName: string): Promise<void> {
    await this.firstNameInput.clear();
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.clear();
    await this.lastNameInput.fill(lastName);
    await this.clickElement(this.saveButton);
  }
}
