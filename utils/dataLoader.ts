import * as fs from 'fs';
import * as path from 'path';

/**
 * Data-driven helper: reads a JSON file from /test-data so that
 * test scripts never contain hard-coded input values.
 */
export function loadTestData<T = any>(fileName: string): T {
  const filePath = path.resolve(__dirname, '..', 'test-data', fileName);
  return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as T;
}
