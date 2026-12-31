import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export function editorialOnly(paths) {
  return (
    paths.length > 0 &&
    paths.every((path) =>
      /^src\/(?:content\/posts\/[\w-]+\.md|assets\/images\/[\w.-]+\.(?:jpg|jpeg|png|webp|avif))$/.test(
        path
      )
    )
  );
}

// Match the pinned Lychee Markdown report. Require every reported error
// to be accounted for so mixed failures and format changes stay blocking.
export function temporaryProbesOnly(report) {
  const total = report.match(/^\|\s*🚫 Errors\s*\|\s*(\d+)\s*\|/m);
  const errors = report.split('\n').filter((line) => line.startsWith('* ['));
  return (
    errors.length > 0 &&
    errors.length === Number(total?.[1]) &&
    errors.every((line) => /^\* \[(403|429|500|502|503|504)\] \[https?:\/\//.test(line))
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv[2] === 'scope') {
    const { BASE_SHA, GITHUB_SHA } = process.env;
    const paths =
      BASE_SHA && !/^0+$/.test(BASE_SHA)
        ? execFileSync('git', ['diff', '--no-renames', '--name-only', '-z', BASE_SHA, GITHUB_SHA], {
            encoding: 'utf8',
          })
            .split('\0')
            .filter(Boolean)
        : [];
    console.log('editorial=' + editorialOnly(paths));
  } else if (process.argv[2] === 'links') {
    const { EXIT_CODE, OUTCOME } = process.env;
    if (EXIT_CODE === '2' && temporaryProbesOnly(readFileSync('lychee/out.md', 'utf8'))) {
      console.log(
        '::warning::External sources refused the probe or were unavailable. Review the Lychee report. Weekly Link Audit tracks persistent failures.'
      );
    } else if (EXIT_CODE !== '0' || OUTCOME !== 'success') {
      throw new Error('Link check failed. Inspect the Lychee report and runner logs.');
    }
  } else {
    throw new Error('Expected scope or links');
  }
}
