import type { FullConfig, FullResult, Reporter, Suite } from '@playwright/test/reporter';
import * as fs from 'fs';
import * as path from 'path';

interface ReporterOptions {
  outputFile?: string;
}

/**
 * Custom reporter.
 * After the run it writes reports/results.json with one entry per automated test case,
 * keyed by the Test Case ID at the start of the test title (e.g. TC_05_Contact_Submit_Valid).
 * utils/update_excel.py reads this file to fill Actual Result / Status / Remarks in the Excel sheet.
 */
class ResultsReporter implements Reporter {
  private suite!: Suite;
  private readonly outputFile: string;

  constructor(options: ReporterOptions = {}) {
    this.outputFile = options.outputFile ?? 'reports/results.json';
  }

  onBegin(_config: FullConfig, suite: Suite): void {
    this.suite = suite;
  }

  onEnd(_result: FullResult): void {
    const results = [];

    for (const test of this.suite.allTests()) {
      const match = test.title.match(/^(TC_\d{2}_[A-Za-z0-9_]+)/);
      if (!match) continue;

      const attempts = test.results;
      const last = attempts[attempts.length - 1];
      const outcome = test.outcome(); // expected | unexpected | flaky | skipped

      const status =
        outcome === 'skipped' ? 'Not Run' : outcome === 'unexpected' ? 'Fail' : 'Pass';

      const actual = test.annotations.find((a) => a.type === 'actual-result')?.description ?? '';
      const errorMessage = last?.error?.message ? firstLines(stripAnsi(last.error.message), 3) : '';

      results.push({
        id: match[1],
        title: test.title,
        file: path.basename(test.location.file),
        project: test.parent.project()?.name ?? '',
        status,
        outcome,
        retries: Math.max(0, attempts.length - 1),
        durationMs: attempts.reduce((sum, r) => sum + r.duration, 0),
        actual,
        error: errorMessage,
      });
    }

    results.sort((a, b) => a.id.localeCompare(b.id));

    fs.mkdirSync(path.dirname(this.outputFile), { recursive: true });
    fs.writeFileSync(
      this.outputFile,
      JSON.stringify({ generatedAt: new Date().toISOString(), results }, null, 2),
      'utf-8'
    );

    const pass = results.filter((r) => r.status === 'Pass').length;
    const fail = results.filter((r) => r.status === 'Fail').length;
    console.log(`\n[ResultsReporter] ${results.length} test cases -> Pass: ${pass}, Fail: ${fail}`);
    console.log(`[ResultsReporter] Saved ${this.outputFile}  (next: npm run update:excel)\n`);
  }
}

function stripAnsi(text: string): string {
  return text.replace(/\u001b\[[0-9;]*m/g, '');
}

function firstLines(text: string, count: number): string {
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, count)
    .join(' | ');
}

export default ResultsReporter;
