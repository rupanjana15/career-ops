// tests/tracker-links.test.mjs — normalizeReportLink must rewrite report links
// relative to the tracker's own directory, idempotently, and leave every
// non-report link untouched (issue #760).
import { join } from 'path';
import { pathToFileURL } from 'url';
import { pass, fail, ROOT } from './helpers.mjs';

console.log('\ntracker-links: normalizeReportLink');

const { normalizeReportLink } = await import(pathToFileURL(join(ROOT, 'tracker-links.mjs')).href);

const repo = join(ROOT, 'fixture-root');
const dataDir = join(repo, 'data');

function check(name, actual, expected) {
  if (actual === expected) pass(name);
  else fail(`${name}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}

check(
  'root-relative link gets ../ when tracker is in data/',
  normalizeReportLink('[12](reports/012-acme-2026-01-01.md)', dataDir, repo),
  '[12](../reports/012-acme-2026-01-01.md)',
);
check(
  'root-relative link is unchanged when tracker is at repo root',
  normalizeReportLink('[12](reports/012-acme-2026-01-01.md)', repo, repo),
  '[12](reports/012-acme-2026-01-01.md)',
);
check(
  'already-normalized link is idempotent (no double ../)',
  normalizeReportLink('[12](../reports/012-acme-2026-01-01.md)', dataDir, repo),
  '[12](../reports/012-acme-2026-01-01.md)',
);
check(
  'link written with extra ../ is collapsed when tracker is at repo root',
  normalizeReportLink('[12](../reports/012-acme-2026-01-01.md)', repo, repo),
  '[12](reports/012-acme-2026-01-01.md)',
);
check(
  'non-report links are left untouched',
  normalizeReportLink('[JD](https://example.com/job) [x](docs/a.md)', dataDir, repo),
  '[JD](https://example.com/job) [x](docs/a.md)',
);
check(
  'every report link in a field is rewritten',
  normalizeReportLink('[1](reports/a.md) and [2](reports/b.md)', dataDir, repo),
  '[1](../reports/a.md) and [2](../reports/b.md)',
);
check('empty field returns empty string', normalizeReportLink('', dataDir, repo), '');
