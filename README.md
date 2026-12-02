# Testing Project - Playwright Automation Framework

**Course:** CS 494 - Software Testing & Quality Assurance
**Application under test:** Shady Meadows B&B (Restful-booker-platform demo) - <https://automationintesting.online/>

## 1. Tool used
- **Playwright Test** (`@playwright/test`) with **TypeScript**, the stack used in our course labs.
- Framework type: **Hybrid** = Modular (Page Object Model) + Data-Driven (JSON files in `test-data/`).
- Excel (`test-cases/`) holds the 25 manual test cases (10 Positive, 10 Negative, 5 BVA) and the execution results.

## 2. Prerequisites
- Node.js 18 or newer and npm
- VS Code (optional) with the *Playwright Test for VS Code* extension
- Python 3 + `pip install openpyxl` (optional - only for the Excel auto-update helper)

## 3. Setup
```bash
npm install
npx playwright install chromium   # only Chromium is used in playwright.config.ts
```

## 4. How to run
| Goal | Command |
|---|---|
| Run all 25 tests | `npx playwright test` |
| Run one file | `npx playwright test tests/contact-form.spec.ts` |
| Run one test by title / ID | `npx playwright test -g "TC_05"` |
| See the browser | `npx playwright test --headed` |
| UI mode / debug mode | `npx playwright test --ui` / `npx playwright test --debug` |
| One browser project | `npx playwright test --project=chromium` |
| Single worker | `npx playwright test --workers=1` |
| Open the HTML report | `npx playwright show-report reports/html-report` |

Shortcuts are also available: `npm test`, `npm run test:contact`, `npm run report`, etc. (see `package.json`).
To test another URL: `BASE_URL=http://localhost:8080 npx playwright test` (Windows PowerShell: `$env:BASE_URL="..."; npx playwright test`).

## 5. Updating the Excel file after execution
1. Run `npx playwright test` - this also writes `reports/results.json` (custom reporter).
2. Run `npm run update:excel` (or `python utils/update_excel.py`).
3. Open `test-cases/AutomationInTesting_TestCases_Executed.xlsx` - **Actual Result**, **Status** (Pass/Fail) and **Remarks** are filled for all 25 cases and the *Summary* sheet counts update.
4. If a test fails, open the HTML report (screenshot + trace), check whether it is a real defect or a changed locator/message, and write your conclusion in *Remarks*.

## 6. Folder structure
```
automationintesting-playwright/
├── config/        env.config.ts - base URL, admin credentials, timeouts (one place to change settings)
├── fixtures/      test-fixtures.ts - custom `test` that injects page objects into every test
├── pages/         Page Object Model - BasePage, HomePage (nav + contact form), AdminPage, ReservationPage
├── test-data/     JSON input data and expected validation messages (data-driven tests)
├── tests/         Spec files - home-navigation, contact-form, admin, booking
├── utils/         dataLoader, dataGenerator, testHelpers, resultsReporter.ts, update_excel.py
├── reports/       HTML report, results.json, screenshots/videos/traces (generated)
├── test-cases/    Excel workbook with the manual test cases and execution results
├── playwright.config.ts   Runner configuration (timeouts, retries, reporters, browser project)
└── package.json / tsconfig.json / .gitignore
```

## 7. Test case to script mapping
| Spec file | Test cases |
|---|---|
| `tests/home-navigation.spec.ts` | TC_01 - TC_04 |
| `tests/contact-form.spec.ts` | TC_05, TC_11 - TC_15, TC_21 - TC_25 (BVA) |
| `tests/admin.spec.ts` | TC_07, TC_08, TC_09, TC_16, TC_17, TC_18 |
| `tests/booking.spec.ts` | TC_06, TC_10, TC_19, TC_20 |

Each test title starts with its Excel Test Case ID, which is how results are matched back to the sheet.

## 8. Design notes
- **Page objects hold locators and actions only; assertions stay in the specs.**
- Locators prefer `getByTestId`, `getByRole`, `getByText`, `getByPlaceholder` (Playwright's recommended built-ins), with CSS ids as fallback via `.or()`.
- Expected validation messages live in `test-data/contact.data.json`. If the live site wording differs, edit that file only.
- Tests are independent and atomic; booking tests use random future dates; the admin-message test uses a unique, timestamped subject.
- The site is a shared public demo that resets periodically. Tests submit messages and bookings, so only run them against this demo.
- Config: 1 retry, 60 s test timeout, 10 s expect timeout, 2 workers, screenshot/video on failure, trace on first retry.
- If a locator ever breaks, fix it once in `pages/` - no spec changes needed.
