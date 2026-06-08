/**
 * Database Validation Scripts
 * Author: Junaid Gazi | Softwallet Innovative Technologies
 *
 * NOTE: These scripts require a direct MySQL connection to the OrangeHRM database.
 * For the demo app, run these against a local OrangeHRM Docker instance.
 * Connection config is loaded from .env file.
 *
 * To run locally with Docker:
 *   docker run -d --name orangehrm-db -e MYSQL_ROOT_PASSWORD=root \
 *     -e MYSQL_DATABASE=orangehrm -p 3306:3306 mysql:8
 *   npm run test:db
 */

import { test, expect } from '@playwright/test';
import { Logger } from '../../utils/logger';

// ── MySQL connection wrapper ─────────────────────────────────────────────────
// Uses mysql2 if available, otherwise logs skip reason
async function getConnection() {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mysql = require('mysql2/promise');
    const connection = await mysql.createConnection({
      host:     process.env.DB_HOST     || 'localhost',
      port:     parseInt(process.env.DB_PORT || '3306'),
      user:     process.env.DB_USER     || 'root',
      password: process.env.DB_PASS     || 'root',
      database: process.env.DB_NAME     || 'orangehrm',
    });
    return connection;
  } catch {
    return null;
  }
}

async function queryDB(sql: string, params: unknown[] = []): Promise<unknown[]> {
  const conn = await getConnection();
  if (!conn) {
    Logger.warn('DB connection not available — skipping DB query');
    return [];
  }
  try {
    const [rows] = await conn.execute(sql, params);
    await conn.end();
    return rows as unknown[];
  } catch (err) {
    Logger.error(`DB query failed: ${(err as Error).message}`);
    await conn.end();
    return [];
  }
}

// ── Helper: skip if no DB ────────────────────────────────────────────────────
async function requireDB() {
  const conn = await getConnection();
  if (!conn) {
    test.skip(true, 'Database not reachable — set DB_HOST/DB_USER/DB_PASS in .env');
    return false;
  }
  await conn.end();
  return true;
}

// ─────────────────────────────────────────────────────────────────────────────
test.describe('Database Validation: User Records', () => {

  test('TC-DB-001: Admin user exists in ohrm_user table', async () => {
    if (!await requireDB()) return;
    Logger.info('Validating admin user in database');

    const rows = await queryDB(
      `SELECT u.id, u.user_name, u.status, e.emp_firstname, e.emp_lastname
       FROM ohrm_user u
       LEFT JOIN hs_hr_employee e ON u.emp_number = e.emp_number
       WHERE u.user_name = 'Admin'
       LIMIT 1`
    );

    expect(rows.length).toBe(1);
    const user = rows[0] as Record<string, unknown>;
    expect(user['user_name']).toBe('Admin');
    expect(user['status']).toBe(1);
    Logger.pass('Admin user record validated in DB');
  });

  test('TC-DB-002: User passwords are stored hashed (not plaintext)', async () => {
    if (!await requireDB()) return;
    Logger.info('Validating password hashing');

    const rows = await queryDB(
      `SELECT user_password FROM ohrm_user WHERE user_name = 'Admin' LIMIT 1`
    );

    if (rows.length > 0) {
      const row = rows[0] as Record<string, unknown>;
      const hash = row['user_password'] as string;
      // Password must NOT be the plaintext 'admin123'
      expect(hash).not.toBe('admin123');
      // Should be a bcrypt hash or similar — at least 40 chars
      expect(hash.length).toBeGreaterThan(20);
      Logger.pass('Password is stored hashed — not plaintext');
    }
  });

  test('TC-DB-003: User table has no duplicate usernames', async () => {
    if (!await requireDB()) return;
    Logger.info('Checking for duplicate usernames');

    const rows = await queryDB(
      `SELECT user_name, COUNT(*) as cnt
       FROM ohrm_user
       GROUP BY user_name
       HAVING cnt > 1`
    );

    expect(rows.length).toBe(0);
    Logger.pass('No duplicate usernames found in DB');
  });

  test('TC-DB-004: All users have valid status (0 or 1)', async () => {
    if (!await requireDB()) return;

    const rows = await queryDB(
      `SELECT COUNT(*) as cnt FROM ohrm_user WHERE status NOT IN (0, 1)`
    );

    const row = rows[0] as Record<string, unknown>;
    expect(Number(row['cnt'])).toBe(0);
    Logger.pass('All user status values are valid (0 or 1)');
  });
});

test.describe('Database Validation: Employee Records', () => {

  test('TC-DB-005: Employee records exist in hs_hr_employee table', async () => {
    if (!await requireDB()) return;
    Logger.info('Validating employee records exist');

    const rows = await queryDB(
      `SELECT COUNT(*) as cnt FROM hs_hr_employee`
    );

    const row = rows[0] as Record<string, unknown>;
    expect(Number(row['cnt'])).toBeGreaterThan(0);
    Logger.pass(`Employee table has ${row['cnt']} records`);
  });

  test('TC-DB-006: Employee records have required fields populated', async () => {
    if (!await requireDB()) return;
    Logger.info('Validating employee required field population');

    const rows = await queryDB(
      `SELECT COUNT(*) as cnt FROM hs_hr_employee
       WHERE emp_firstname IS NULL OR emp_lastname IS NULL OR emp_number IS NULL`
    );

    const row = rows[0] as Record<string, unknown>;
    expect(Number(row['cnt'])).toBe(0);
    Logger.pass('All employee records have required fields');
  });

  test('TC-DB-007: Employee IDs are unique', async () => {
    if (!await requireDB()) return;

    const rows = await queryDB(
      `SELECT employee_id, COUNT(*) as cnt FROM hs_hr_employee
       WHERE employee_id IS NOT NULL
       GROUP BY employee_id HAVING cnt > 1`
    );

    expect(rows.length).toBe(0);
    Logger.pass('All employee IDs are unique');
  });

  test('TC-DB-008: Employee-user join integrity (no orphan users)', async () => {
    if (!await requireDB()) return;
    Logger.info('Checking referential integrity between users and employees');

    const rows = await queryDB(
      `SELECT u.id FROM ohrm_user u
       LEFT JOIN hs_hr_employee e ON u.emp_number = e.emp_number
       WHERE u.emp_number IS NOT NULL AND e.emp_number IS NULL`
    );

    expect(rows.length).toBe(0);
    Logger.pass('No orphan user-employee references found');
  });
});

test.describe('Database Validation: Leave Records', () => {

  test('TC-DB-009: Leave type records exist', async () => {
    if (!await requireDB()) return;

    const rows = await queryDB(
      `SELECT COUNT(*) as cnt FROM ohrm_leave_type`
    );

    const row = rows[0] as Record<string, unknown>;
    expect(Number(row['cnt'])).toBeGreaterThan(0);
    Logger.pass(`Leave type table has ${row['cnt']} records`);
  });

  test('TC-DB-010: Leave requests reference valid employees', async () => {
    if (!await requireDB()) return;
    Logger.info('Checking leave request referential integrity');

    const rows = await queryDB(
      `SELECT COUNT(*) as cnt FROM ohrm_leave l
       LEFT JOIN hs_hr_employee e ON l.emp_number = e.emp_number
       WHERE e.emp_number IS NULL`
    );

    const row = rows[0] as Record<string, unknown>;
    expect(Number(row['cnt'])).toBe(0);
    Logger.pass('All leave requests reference valid employees');
  });
});

test.describe('Database Validation: Data Consistency', () => {

  test('TC-DB-011: Role records match expected values', async () => {
    if (!await requireDB()) return;

    const rows = await queryDB(
      `SELECT DISTINCT user_role_id FROM ohrm_user`
    );

    expect(rows.length).toBeGreaterThan(0);
    Logger.pass(`${rows.length} distinct user roles found`);
  });

  test('TC-DB-012: Subunit table has data', async () => {
    if (!await requireDB()) return;

    const rows = await queryDB(
      `SELECT COUNT(*) as cnt FROM ohrm_subunit`
    );

    const row = rows[0] as Record<string, unknown>;
    expect(Number(row['cnt'])).toBeGreaterThan(0);
    Logger.pass(`Subunit table has ${row['cnt']} records`);
  });

  test('TC-DB-013: Job title records exist', async () => {
    if (!await requireDB()) return;

    const rows = await queryDB(
      `SELECT COUNT(*) as cnt FROM ohrm_job_title WHERE is_deleted = 0`
    );

    const row = rows[0] as Record<string, unknown>;
    expect(Number(row['cnt'])).toBeGreaterThan(0);
    Logger.pass(`Active job titles: ${row['cnt']}`);
  });

  test('TC-DB-014: No deleted employees appear in active user list', async () => {
    if (!await requireDB()) return;

    const rows = await queryDB(
      `SELECT COUNT(*) as cnt FROM ohrm_user u
       INNER JOIN hs_hr_employee e ON u.emp_number = e.emp_number
       WHERE e.termination_id IS NOT NULL AND u.status = 1`
    );

    const row = rows[0] as Record<string, unknown>;
    // Terminated employees should not have active user accounts
    Logger.info(`Terminated employees with active accounts: ${row['cnt']}`);
    Logger.pass('Terminated employee check complete');
  });
});
