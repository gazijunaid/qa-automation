import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  readonly welcomeMessage: Locator;
  readonly userDropdown: Locator;
  readonly logoutMenuItem: Locator;
  readonly navMenu: Locator;
  readonly dashboardHeader: Locator;
  readonly sidebarMenu: Locator;
  readonly quickLaunchItems: Locator;

  constructor(page: Page) {
    super(page);
    this.welcomeMessage  = page.locator('.oxd-userdropdown-name');
    this.userDropdown    = page.locator('.oxd-userdropdown-tab');
    this.logoutMenuItem  = page.getByRole('menuitem', { name: 'Logout' });
    this.navMenu         = page.locator('.oxd-main-menu');
    this.dashboardHeader = page.locator('.oxd-topbar-header-breadcrumb h6');
    this.sidebarMenu     = page.locator('.oxd-main-menu-item-wrapper');
    this.quickLaunchItems = page.locator('.oxd-quick-launch-card');
  }

  async assertDashboardLoaded(): Promise<void> {
    await expect(this.navMenu.first()).toBeVisible({ timeout: 15000 });
    await this.assertURL(/dashboard/);
  }

  async logout(): Promise<void> {
    await this.clickElement(this.userDropdown);
    await this.clickElement(this.logoutMenuItem);
    await this.page.waitForURL('**/auth/login', { timeout: 15000 });
  }

  async getLoggedInUsername(): Promise<string> {
    await this.page.waitForSelector('.oxd-userdropdown-name', { state: 'attached', timeout: 15000 });
    return (await this.welcomeMessage.first().textContent())?.trim() || '';
  }

  async navigateTo(menuItem: string): Promise<void> {
    const item = this.page.locator('.oxd-main-menu-item').filter({ hasText: menuItem });
    await this.clickElement(item);
    await this.page.waitForLoadState('networkidle');
  }

  async assertMenuItemVisible(menuItem: string): Promise<void> {
    const item = this.page.locator('.oxd-main-menu-item').filter({ hasText: menuItem });
    await expect(item).toBeVisible();
  }
}
