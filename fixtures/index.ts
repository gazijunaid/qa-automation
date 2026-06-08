import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { EmployeePage } from '../pages/EmployeePage';
import { UserManagementPage } from '../pages/UserManagementPage';
import { LeaveManagementPage } from '../pages/LeaveManagementPage';
import { ApiHelper } from '../utils/apiHelper';
import { Logger } from '../utils/logger';

type QAFixtures = {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  employeePage: EmployeePage;
  userManagementPage: UserManagementPage;
  leaveManagementPage: LeaveManagementPage;
  apiHelper: ApiHelper;
};

export const test = base.extend<QAFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },

  employeePage: async ({ page }, use) => {
    await use(new EmployeePage(page));
  },

  userManagementPage: async ({ page }, use) => {
    await use(new UserManagementPage(page));
  },

  leaveManagementPage: async ({ page }, use) => {
    await use(new LeaveManagementPage(page));
  },

  apiHelper: async ({ request }, use) => {
    await use(new ApiHelper(request));
  },
});

export { expect } from '@playwright/test';

// ── Hooks ─────────────────────────────────────────────────────────
// eslint-disable-next-line no-empty-pattern
test.beforeEach(async ({}, testInfo) => {
  Logger.testStart(testInfo.title);
});

// eslint-disable-next-line no-empty-pattern
test.afterEach(async ({}, testInfo) => {
  const status = testInfo.status === 'passed' ? 'passed' : 'failed';
  Logger.testEnd(testInfo.title, status);
});
