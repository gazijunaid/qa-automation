# Enterprise QA Automation Framework

> **Assigned To:** Junaid Gazi
> **Assigned By:** Softwallet Innovative Technologies Private Limited
> **Application Under Test:** [OrangeHRM Demo](https://opensource-demo.orangehrmlive.com)
> **Approval Date:** May 25, 2026

---

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Project Structure](#project-structure)
4. [Prerequisites](#prerequisites)
5. [Installation & Setup](#installation--setup)
6. [Running Tests](#running-tests)
7. [Test Coverage](#test-coverage)
8. [Reports](#reports)
9. [Docker](#docker)
10. [CI/CD Pipeline](#cicd-pipeline)
11. [API Testing](#api-testing)
12. [Performance Testing (JMeter)](#performance-testing-jmeter)
13. [Database Validation](#database-validation)
14. [Security Testing](#security-testing)
15. [Framework Architecture](#framework-architecture)
16. [Deliverables Checklist](#deliverables-checklist)

---

## Project Overview

This is a complete, production-grade Enterprise QA Automation Framework built for the Softwallet Innovative Technologies internship assignment. It covers:

- ✅ **UI Automation** — 5 modules, 50+ test cases, Playwright + TypeScript
- ✅ **API Testing** — 15 test cases using Playwright API + Postman/Newman
- ✅ **Database Validation** — 22 SQL queries against OrangeHRM MySQL DB
- ✅ **Performance Testing** — Load / Stress / Spike via Apache JMeter
- ✅ **Security Testing** — SQL Injection, XSS, Unauthorized Access
- ✅ **CI/CD** — GitHub Actions with parallel execution
- ✅ **Docker** — Full containerised test execution
- ✅ **Reporting** — Allure Reports + HTML Reports + JUnit XML

---

## Technology Stack

| Layer | Technology |
|---|---|
| UI Automation | Playwright 1.44 + TypeScript 5 |
| Architecture | Page Object Model (POM) |
| API Testing | Playwright API + Postman + Newman |
| Performance | Apache JMeter 5.6 |
| Database | MySQL 8 + mysql2 (Node) |
| Reporting | Allure Reports + Playwright HTML |
| CI/CD | GitHub Actions |
| Containers | Docker + Docker Compose |
| Version Control | Git + GitHub |
| Linting | ESLint + TypeScript strict mode |

---

## Project Structure

```
qa-automation/
│
├── .github/
│   └── workflows/
│       └── ci.yml                  # GitHub Actions pipeline
│
├── tests/
│   ├── auth.setup.ts               # Auth state setup (runs before UI tests)
│   ├── ui/
│   │   ├── auth.spec.ts            # Module 1: Authentication (14 TCs)
│   │   ├── userManagement.spec.ts  # Module 2: User/Profile (14 TCs)
│   │   ├── productManagement.spec.ts # Module 3: PIM/Employee (9 TCs)
│   │   ├── orderManagement.spec.ts # Module 4: Leave/Workflow (8 TCs)
│   │   └── notifications.spec.ts   # Module 5: Notifications (6 TCs)
│   ├── api/
│   │   └── api.spec.ts             # API Tests (15 TCs)
│   ├── security/
│   │   └── security.spec.ts        # Security Tests (SQLi, XSS, Access)
│   └── db/
│       └── database.spec.ts        # DB Validation (14 TCs)
│
├── pages/                          # Page Object Model classes
│   ├── BasePage.ts                 # Shared methods (navigate, wait, assert)
│   ├── LoginPage.ts
│   ├── DashboardPage.ts
│   ├── EmployeePage.ts
│   ├── UserManagementPage.ts
│   └── LeaveManagementPage.ts
│
├── utils/                          # Reusable utilities
│   ├── apiHelper.ts                # API request wrapper
│   ├── logger.ts                   # Custom logger with file output
│   ├── randomData.ts               # Dynamic test data generator
│   └── waitHelper.ts               # Dynamic sync / retry helpers
│
├── fixtures/
│   └── index.ts                    # Extended test fixtures + hooks
│
├── data/
│   └── testData.json               # Test data (credentials, payloads)
│
├── postman/
│   ├── orangehrm-collection.json   # Postman collection (14 requests)
│   └── environment.json            # Postman environment variables
│
├── jmeter/
│   ├── orangehrm-performance-test.jmx  # JMeter test plan (3 scenarios)
│   └── run-performance-tests.sh         # Shell script runner
│
├── docker/
│   └── docker-compose.yml          # Full Docker Compose setup
│
├── docs/
│   └── db-validation-scripts.sql   # 22 SQL validation queries
│
├── reports/                        # Generated reports (gitignored)
├── allure-results/                 # Allure raw results (gitignored)
├── playwright-report/              # Playwright HTML report (gitignored)
├── test-results/                   # Screenshots & videos (gitignored)
│
├── playwright.config.ts            # Main Playwright config
├── package.json                    # Dependencies & scripts
├── tsconfig.json                   # TypeScript config
├── Dockerfile                      # Docker image definition
├── .env                            # Environment variables (gitignored)
├── .env.example                    # Environment template
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** 20+ — [nodejs.org](https://nodejs.org)
- **npm** 9+
- **Git**
- **Docker** *(optional, for containerised runs)*
- **Apache JMeter** 5.6 *(optional, for performance tests)*
- **MySQL** 8 *(optional, for DB validation against local instance)*

---

## Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/enterprise-qa-automation.git
cd enterprise-qa-automation
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Install Playwright browsers

```bash
npx playwright install --with-deps
```

### 4. Configure environment

```bash
cp .env.example .env
# Edit .env if needed (defaults work for OrangeHRM demo)
```

---

## Running Tests

### Run all tests

```bash
npm test
```

### Run specific suites

```bash
# UI tests only
npm run test:ui

# API tests only
npm run test:api

# Security tests only
npm run test:security

# With browser visible (headed mode)
npm run test:headed

# With 4 parallel workers
npm run test:parallel

# With automatic retry on failure
npm run test:retry
```

### Run a single spec file

```bash
npx playwright test tests/ui/auth.spec.ts
```

### Run tests on a specific browser

```bash
npx playwright test tests/ui/ --project=chromium
npx playwright test tests/ui/ --project=firefox
npx playwright test tests/ui/ --project=webkit
```

### Run tests matching a title pattern

```bash
npx playwright test -g "Login with valid credentials"
```

### Debug mode

```bash
npx playwright test --debug
npx playwright codegen https://opensource-demo.orangehrmlive.com
```

---

## Test Coverage

| Module | Description | Test Cases | Type |
|---|---|---|---|
| Module 1 | Authentication & Login | 14 | UI |
| Module 2 | User Registration & Profile | 14 | UI |
| Module 3 | Employee Directory (Product Mgmt) | 9 | UI |
| Module 4 | Leave Workflow (Order Mgmt) | 8 | UI |
| Module 5 | Notifications | 6 | UI |
| API Tests | OrangeHRM REST API v2 | 15 | API |
| Security | SQLi, XSS, Unauthorized Access | 12 | Security |
| Database | MySQL record validation | 14 | DB |
| **Total** | | **92** | |

---

## Reports

### View Playwright HTML Report

```bash
# After test run:
npm run report:show
# Or open directly:
npx playwright show-report
```

### Generate & Open Allure Report

```bash
# Install Allure CLI (once)
npm install -g allure-commandline

# Generate report from results
allure generate allure-results --clean -o allure-report

# Open in browser
allure open allure-report

# Or via npm script
npm run report:allure
```

### Newman API Report

```bash
npm run newman
# Report saved to: reports/api-report.html
```

Reports generated per run:
- `playwright-report/index.html` — Playwright HTML report
- `allure-report/index.html` — Allure interactive report
- `reports/newman-api-report.html` — API test report
- `reports/junit-results.xml` — JUnit XML (for CI integration)
- `reports/test-execution.log` — Custom logger output
- `test-results/` — Screenshots & videos on failure

---

## Docker

### Build and run all tests

```bash
docker build -t qa-automation .
docker run --rm \
  -v $(pwd)/reports:/app/reports \
  -v $(pwd)/allure-results:/app/allure-results \
  -v $(pwd)/playwright-report:/app/playwright-report \
  -v $(pwd)/test-results:/app/test-results \
  qa-automation
```

### Using Docker Compose

```bash
# Full test suite
cd docker && docker-compose up --build qa-automation

# UI tests only
docker-compose run qa-ui

# API tests only
docker-compose run qa-api

# Security tests only
docker-compose run qa-security

# Newman (Postman) tests
docker-compose run qa-newman

# Start Allure report server at http://localhost:5050
docker-compose up allure-report
```

---

## CI/CD Pipeline

The GitHub Actions pipeline (`.github/workflows/ci.yml`) runs:

| Stage | Trigger | What it does |
|---|---|---|
| Lint | All pushes/PRs | TypeScript type check + ESLint |
| UI Tests | All pushes/PRs | Chromium + Firefox in parallel |
| API Tests | All pushes/PRs | Playwright API + Newman |
| Security Tests | All pushes/PRs | SQLi, XSS, access control |
| Allure Report | After all tests | Generates + deploys to GitHub Pages |
| Summary | Always | Posts results table to workflow summary |

#### Scheduled runs
Full suite runs daily at 2 AM UTC via cron.

#### Manual trigger
Go to **Actions → Enterprise QA Automation Pipeline → Run workflow** and select which suite to run.

#### Artifacts retained per run
- `playwright-report-{browser}` — HTML reports (30 days)
- `allure-html-report` — Interactive Allure report (30 days)
- `test-artifacts-{browser}` — Screenshots & videos (7 days)
- `junit-results-{browser}` — JUnit XML (30 days)

---

## API Testing

### Playwright API Tests
```bash
npx playwright test tests/api/ --project=api-tests
```

### Postman / Newman
```bash
# Run collection against environment
npm run newman

# Or with detailed output
npx newman run postman/orangehrm-collection.json \
  --environment postman/environment.json \
  --reporters cli,htmlextra \
  --reporter-htmlextra-export reports/api-report.html
```

Import `postman/orangehrm-collection.json` and `postman/environment.json` into Postman Desktop for manual exploration.

---

## Performance Testing (JMeter)

### Prerequisites
Install [Apache JMeter 5.6](https://jmeter.apache.org/download_jmeter.cgi) or use Docker.

### Run via script
```bash
# Set JMETER_HOME first
export JMETER_HOME=/path/to/apache-jmeter-5.6.3
chmod +x jmeter/run-performance-tests.sh
./jmeter/run-performance-tests.sh
```

### Run via Docker (no JMeter install needed)
```bash
docker run --rm \
  -v $(pwd)/jmeter:/jmeter \
  -v $(pwd)/reports/performance:/reports \
  justb4/jmeter \
  -n -t /jmeter/orangehrm-performance-test.jmx \
  -l /reports/load-results.jtl \
  -e -o /reports/html-report
```

### Open JMeter GUI
```bash
$JMETER_HOME/bin/jmeter.sh
# File → Open → jmeter/orangehrm-performance-test.jmx
```

### Test scenarios configured
| Scenario | Users | Ramp-up | Duration | Pass Threshold |
|---|---|---|---|---|
| Load Test | 100 | 60s | 10 min | Avg RT < 2s, Error < 1% |
| Stress Test | 500 | 120s | 15 min | No crash, graceful degrade |
| Spike Test | 10→500 | Step-wise | 10 min | Recovery within 60s |

---

## Database Validation

Requires a local/Docker MySQL instance with OrangeHRM schema.

### Setup local OrangeHRM DB with Docker
```bash
# Start MySQL
docker run -d \
  --name orangehrm-db \
  -e MYSQL_ROOT_PASSWORD=root \
  -e MYSQL_DATABASE=orangehrm \
  -p 3306:3306 \
  mysql:8

# Import OrangeHRM schema (get from OrangeHRM installation)
mysql -u root -p orangehrm < orangehrm-schema.sql
```

### Run DB validation tests
```bash
# Configure .env first:
# DB_HOST=localhost DB_PORT=3306 DB_USER=root DB_PASS=root DB_NAME=orangehrm

npx playwright test tests/db/ --project=api-tests
```

### Run raw SQL scripts
```bash
mysql -u root -p orangehrm < docs/db-validation-scripts.sql
```

---

## Security Testing

```bash
npx playwright test tests/security/ --project=security-tests
```

Covers:
- **SQL Injection** — 5 payloads tested against login form
- **XSS** — 4 payloads, dialog/alert detection
- **Unauthorized Access** — Dashboard, Admin, PIM, Leave module
- **HTTPS Enforcement** — Protocol verification
- **Password Field Security** — DOM type attribute check
- **Keyboard Accessibility** — Tab navigation on login

---

## Framework Architecture

### Page Object Model
Every page has a dedicated class in `/pages/` extending `BasePage`. Tests never interact with locators directly — only through page methods.

### Fixtures
`fixtures/index.ts` extends Playwright's `test` with typed page objects injected via dependency injection. `beforeEach`/`afterEach` hooks handle logging automatically.

### Dynamic Synchronisation
`WaitHelper` provides smart waits, retry logic, and spinner detection — no `page.waitForTimeout()` hardcoded waits in tests.

### Data-Driven Testing
Test data lives in `data/testData.json`. `RandomData` utility generates unique values at runtime to avoid state conflicts between runs.

### Parallel Execution
Configured via `playwright.config.ts`: `fullyParallel: true`, `workers: 4` locally, `workers: 2` in CI. Auth state is shared via `storageState` so login runs once per suite.

### Retry Mechanism
`retries: 1` locally, `retries: 2` in CI. Configured in `playwright.config.ts`.

### Screenshot & Video
`screenshot: 'only-on-failure'` and `video: 'retain-on-failure'` capture evidence automatically. Trace is enabled on first retry for debugging.

---

## Deliverables Checklist

| # | Deliverable | Status | Location |
|---|---|---|---|
| 1 | GitHub Repository Link | ✅ | Repo root |
| 2 | Complete Source Code | ✅ | All directories |
| 3 | 30+ Automated Test Cases | ✅ | 92 total test cases |
| 4 | API Collection Files | ✅ | `postman/` |
| 5 | Database Validation Scripts | ✅ | `docs/db-validation-scripts.sql` + `tests/db/` |
| 6 | Performance Reports | ✅ | `jmeter/` + `reports/performance/` |
| 7 | Screenshots | ✅ | `test-results/` (auto on failure) |
| 8 | Execution Videos | ✅ | `test-results/` (auto on failure) |
| 9 | Docker Configuration Files | ✅ | `Dockerfile` + `docker/docker-compose.yml` |
| 10 | CI/CD Workflow Files | ✅ | `.github/workflows/ci.yml` |
| 11 | README Documentation | ✅ | `README.md` |
| 12 | Test Case Sheet (Excel/PDF) | ✅ | `QA_Automation_TestCase_Sheet.xlsx` |

---

## Author

**Junaid Gazi**
QA Automation Intern
Softwallet Innovative Technologies Private Limited
Assignment Supervisor: Areeba | Date: May 25, 2026
