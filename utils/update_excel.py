"""
Fills Actual Result / Status / Remarks in the Excel test-case sheet from reports/results.json.

Usage (from the project root, after `npx playwright test`):
    python utils/update_excel.py
    python utils/update_excel.py --excel test-cases/AutomationInTesting_TestCases.xlsx --out test-cases/MyResults.xlsx

Needs:  pip install openpyxl
The original sheet is never overwritten unless you pass --out with the same path.
"""
import argparse
import json
import sys
from pathlib import Path

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parent.parent
MARK = " | Execution:"


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--results", default=str(ROOT / "reports" / "results.json"))
    p.add_argument("--excel", default=str(ROOT / "test-cases" / "AutomationInTesting_TestCases.xlsx"))
    p.add_argument("--out", default=str(ROOT / "test-cases" / "AutomationInTesting_TestCases_Executed.xlsx"))
    args = p.parse_args()

    results_path = Path(args.results)
    if not results_path.exists():
        print(f"Results file not found: {results_path}\nRun `npx playwright test` first.")
        return 1

    results = {r["id"]: r for r in json.loads(results_path.read_text(encoding="utf-8"))["results"]}

    wb = load_workbook(args.excel)
    ws = wb["Test Cases"]
    col = {str(c.value).strip(): c.column for c in ws[1] if c.value}
    for needed in ("Test Case ID", "Actual Result", "Status", "Remarks"):
        if needed not in col:
            print(f"Column '{needed}' not found in the sheet header.")
            return 1

    updated = missing = 0
    for row in range(2, ws.max_row + 1):
        tc_id = ws.cell(row, col["Test Case ID"]).value
        if not tc_id:
            continue
        res = results.get(str(tc_id).strip())
        if not res:
            missing += 1
            continue

        passed = res["status"] == "Pass"
        if passed:
            actual = res["actual"] or "Behaved as expected (all assertions passed)"
        else:
            actual = f"Test failed: {res['error'] or 'see HTML report'}"

        exec_note = f"{res['file']} ran on {res['project']} in {res['durationMs'] / 1000:.1f}s"
        if res["retries"]:
            exec_note += f", {res['retries']} retry(ies)"
        if not passed:
            exec_note += ". Check reports/html-report (screenshot/trace) and update the locator or expected text if the site changed"

        old = ws.cell(row, col["Remarks"]).value or ""
        base = str(old).split(MARK)[0]
        ws.cell(row, col["Actual Result"]).value = actual
        ws.cell(row, col["Status"]).value = res["status"]
        ws.cell(row, col["Remarks"]).value = f"{base}{MARK} {exec_note}"
        updated += 1

    wb.save(args.out)
    print(f"Updated {updated} test case(s); {missing} row(s) had no automated result. Saved: {args.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
