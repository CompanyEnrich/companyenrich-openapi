// Checks that every documentation link in README.md resolves.
//
//   node scripts/check-links.mjs           Report broken links as warnings and exit 0.
//   node scripts/check-links.mjs --strict  Exit 1 if any link is broken.
//
// A broken link usually means the API has an operation that the documentation site has not
// published yet. Refresh CompanyEnrich/companyenrich-docs to fix it.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const strict = process.argv.includes('--strict');
const readme = await readFile('README.md', 'utf8');
const urls = [...new Set(readme.match(/https:\/\/docs\.companyenrich\.com\/[^\s)]*/g) ?? [])];
const broken = [];
const queue = [...urls];

async function worker() {
  for (let url = queue.shift(); url; url = queue.shift()) {
    try {
      const response = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(30_000) });
      if (!response.ok) broken.push(`${url} (HTTP ${response.status})`);
      await response.body?.cancel();
    } catch (error) {
      broken.push(`${url} (${error.name})`);
    }
  }
}
await Promise.all(Array.from({ length: 6 }, worker));

const annotate = process.env.GITHUB_ACTIONS === 'true';
for (const link of broken.sort()) {
  console.log(annotate ? `::warning title=Broken documentation link::${link}` : `broken: ${link}`);
}
console.log(`${urls.length - broken.length} of ${urls.length} documentation links resolve.`);
if (broken.length && strict) process.exit(1);
