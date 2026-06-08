import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class LeaveManagementPage extends BasePage {
  readonly applyLeaveButton: Locator;
  readonly leaveTypeDropdown: Locator;
  readonly fromDateInput: Locator;
  readonly toDateInput: Locator;
  readonly commentInput: Locator;
  readonly applyButton: Locator;
  readonly cancelButton: Locator;
  readonly myLeaveListRows: Locator;
  readonly leaveListTab: Locator;
  readonly myLeaveTab: Locator;
  readonly entitlementsMenu: Locator;
  readonly noRecordsText: Locator;

  constructor(page: Page) {
    super(page);
    this.applyLeaveButton  = page.getByRole('button', { name: 'Apply' }).first();
    this.leaveTypeDropdown = page.locator('.oxd-select-text').first();
    this.fromDateInput     = page.locator('input[placeholder="yyyy-dd-mm"]').first();
    this.toDateInput       = page.locator('input[placeholder="yyyy-dd-mm"]').last();
    this.commentInput      = page.locator('textarea.oxd-textarea');
    this.applyButton       = page.getByRole('button', { name: 'Apply' });
    this.cancelButton      = page.getByRole('button', { name: 'Cancel' });
    this.myLeaveListRows   = page.locator('.oxd-table-body .oxd-table-row');
    this.leaveListTab      = page.locator('.oxd-main-menu-item').filter({ hasText: 'Leave List' });
    this.myLeaveTab        = page.locator('.oxd-main-menu-item').filter({ hasText: 'My Leave' });
    this.entitlementsMenu  = page.locator('.oxd-main-menu-item').filter({ hasText: 'Entitlements' });
    this.noRecordsText     = page.getByText('No Records Found');
  }

  async gotoApply(): Promise<void> {
    await this.page.goto('/web/index.php/leave/applyLeave');
    await this.page.waitForLoadState('networkidle');
  }

  async gotoMyLeave(): Promise<void> {
    await this.page.goto('/web/index.php/leave/viewMyLeaveList');
    await this.page.waitForLoadState('networkidle');
  }

  async gotoLeaveList(): Promise<void> {
    await this.page.goto('/web/index.php/leave/viewLeaveList');
    await this.page.waitForLoadState('networkidle');
  }

  async getLeaveRowCount(): Promise<number> {
    await this.page.waitForTimeout(1500);
    return this.myLeaveListRows.count();
  }

  async assertLeaveListLoaded(): Promise<void> {
    await expect(this.page.locator('.oxd-table-header')).toBeVisible({ timeout: 10000 });
  }

  async assertPageTitle(title: string): Promise<void> {
    const header = this.page.locator('.oxd-topbar-header-breadcrumb h6');
    await expect(header).toContainText(title, { timeout: 8000 });
  }
}
