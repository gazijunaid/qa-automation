-- ═══════════════════════════════════════════════════════════════
-- OrangeHRM Database Validation SQL Scripts
-- Author: Junaid Gazi | Softwallet Innovative Technologies
-- Assignment: Enterprise QA Automation
-- ═══════════════════════════════════════════════════════════════
-- Run against: MySQL 8 / OrangeHRM database
-- Usage: mysql -u root -p orangehrm < docs/db-validation-scripts.sql
-- ═══════════════════════════════════════════════════════════════

-- ── Section 1: User Record Validations ──────────────────────────

-- TC-DB-001: Admin user exists with correct status
SELECT
    u.id,
    u.user_name,
    u.status,
    ur.name AS role,
    e.emp_firstname,
    e.emp_lastname
FROM ohrm_user u
LEFT JOIN ohrm_user_role ur ON u.user_role_id = ur.id
LEFT JOIN hs_hr_employee e  ON u.emp_number   = e.emp_number
WHERE u.user_name = 'Admin';
-- Expected: 1 row, status = 1 (Enabled), role = Admin

-- TC-DB-002: Passwords are NOT stored as plaintext
SELECT
    user_name,
    CASE
        WHEN LENGTH(user_password) > 20 THEN 'HASHED ✓'
        ELSE 'PLAINTEXT ✗'
    END AS password_status
FROM ohrm_user
LIMIT 10;
-- Expected: All rows show 'HASHED ✓'

-- TC-DB-003: No duplicate usernames
SELECT user_name, COUNT(*) AS cnt
FROM ohrm_user
GROUP BY user_name
HAVING cnt > 1;
-- Expected: 0 rows returned

-- TC-DB-004: All users have valid status (0=Disabled, 1=Enabled)
SELECT COUNT(*) AS invalid_status_count
FROM ohrm_user
WHERE status NOT IN (0, 1);
-- Expected: 0

-- TC-DB-005: User count matches expected minimum
SELECT COUNT(*) AS total_users FROM ohrm_user;
-- Expected: >= 1

-- ── Section 2: Employee Record Validations ───────────────────────

-- TC-DB-006: Employee records exist
SELECT COUNT(*) AS total_employees FROM hs_hr_employee;
-- Expected: > 0

-- TC-DB-007: No employees with NULL required fields
SELECT COUNT(*) AS missing_required_fields
FROM hs_hr_employee
WHERE emp_firstname IS NULL
   OR emp_lastname  IS NULL
   OR emp_number    IS NULL;
-- Expected: 0

-- TC-DB-008: Employee IDs are unique (no duplicates)
SELECT employee_id, COUNT(*) AS cnt
FROM hs_hr_employee
WHERE employee_id IS NOT NULL
GROUP BY employee_id
HAVING cnt > 1;
-- Expected: 0 rows

-- TC-DB-009: No orphan users (user references non-existent employee)
SELECT u.id, u.user_name
FROM ohrm_user u
LEFT JOIN hs_hr_employee e ON u.emp_number = e.emp_number
WHERE u.emp_number IS NOT NULL
  AND e.emp_number IS NULL;
-- Expected: 0 rows

-- TC-DB-010: Employee full details view
SELECT
    e.emp_number,
    e.employee_id,
    e.emp_firstname,
    e.emp_middlename,
    e.emp_lastname,
    e.emp_work_email,
    e.emp_mobile,
    e.termination_id,
    jt.jt_title AS job_title
FROM hs_hr_employee e
LEFT JOIN ohrm_job_title jt ON e.job_title_code = jt.id
ORDER BY e.emp_number
LIMIT 10;

-- ── Section 3: Leave Record Validations ─────────────────────────

-- TC-DB-011: Leave types exist
SELECT id, name, operational_country, leave_quota
FROM ohrm_leave_type
WHERE deleted = 0
ORDER BY name;
-- Expected: > 0 rows

-- TC-DB-012: Leave requests reference valid employees
SELECT COUNT(*) AS orphan_leave_requests
FROM ohrm_leave l
LEFT JOIN hs_hr_employee e ON l.emp_number = e.emp_number
WHERE e.emp_number IS NULL;
-- Expected: 0

-- TC-DB-013: Leave status values are valid (1=Pending, 2=Approved, 3=Rejected, 4=Cancelled)
SELECT status, COUNT(*) AS cnt
FROM ohrm_leave
GROUP BY status;
-- Expected: status values only in (1,2,3,4)

-- TC-DB-014: Leave entitlement records exist
SELECT COUNT(*) AS entitlement_count FROM ohrm_leave_entitlement;
-- Expected: > 0

-- ── Section 4: Job / Org Structure Validations ──────────────────

-- TC-DB-015: Job titles exist and are not all deleted
SELECT id, jt_title, is_deleted
FROM ohrm_job_title
WHERE is_deleted = 0
ORDER BY jt_title;
-- Expected: > 0 rows

-- TC-DB-016: Subunit (department) records exist
SELECT id, name, unit_id, description
FROM ohrm_subunit
ORDER BY lft;
-- Expected: > 0 rows

-- TC-DB-017: Nationalities exist
SELECT COUNT(*) AS nationality_count FROM ohrm_nationality;
-- Expected: > 0 (should be ~190+ countries)

-- ── Section 5: Data Consistency Checks ──────────────────────────

-- TC-DB-018: UI profile data matches DB (example: verify name after update)
-- Replace 'John' and 'Doe' with values you updated via UI
SELECT emp_firstname, emp_lastname, emp_mobile, emp_work_email
FROM hs_hr_employee
WHERE emp_firstname = 'John'
  AND emp_lastname  = 'Doe';
-- Expected: Row with updated values matches what was set in UI

-- TC-DB-019: Terminated employees do not have active user accounts
SELECT u.user_name, e.emp_firstname, e.termination_id, u.status
FROM ohrm_user u
INNER JOIN hs_hr_employee e ON u.emp_number = e.emp_number
WHERE e.termination_id IS NOT NULL
  AND u.status = 1;
-- Expected: 0 rows (terminated employees should have disabled accounts)

-- TC-DB-020: Config table has required system settings
SELECT name, value
FROM hs_hr_config
WHERE name IN (
    'admin.localization.default_language',
    'admin.localization.default_date_format',
    'instance.identifier'
);
-- Expected: 3 rows with non-null values

-- ── Section 6: Referential Integrity ────────────────────────────

-- TC-DB-021: All user roles referenced by users exist
SELECT DISTINCT u.user_role_id
FROM ohrm_user u
LEFT JOIN ohrm_user_role ur ON u.user_role_id = ur.id
WHERE ur.id IS NULL;
-- Expected: 0 rows

-- TC-DB-022: Performance review records (if applicable)
SELECT COUNT(*) AS review_count FROM ohrm_performance_review;

-- ── Summary Query ────────────────────────────────────────────────
SELECT
    (SELECT COUNT(*) FROM ohrm_user)                           AS total_users,
    (SELECT COUNT(*) FROM hs_hr_employee)                      AS total_employees,
    (SELECT COUNT(*) FROM ohrm_leave_type WHERE deleted = 0)   AS active_leave_types,
    (SELECT COUNT(*) FROM ohrm_leave)                          AS total_leave_requests,
    (SELECT COUNT(*) FROM ohrm_job_title WHERE is_deleted = 0) AS active_job_titles,
    (SELECT COUNT(*) FROM ohrm_subunit)                        AS departments,
    (SELECT COUNT(*) FROM ohrm_nationality)                    AS nationalities;
