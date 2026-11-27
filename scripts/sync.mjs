// Mirrors the published CompanyEnrich OpenAPI specifications into this repository.
//
//   node scripts/sync.mjs          Download both specifications, then rebuild the YAML copies
//                                  and the endpoint list in README.md.
//   node scripts/sync.mjs --check  Verify, without network access, that the files in the
//                                  repository agree with each other.
//
// The JSON files are stored byte for byte as the API serves them. Change descriptions in the
// API itself; do not edit the specification files here.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { parse, stringify } from 'yaml';
import { apiOrigin, findExposures, methods } from './guard.mjs';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const check = process.argv.includes('--check');
const docsOrigin = 'https://docs.companyenrich.com';
const versions = ['v2', 'v1'];
const begin = '<!-- BEGIN GENERATED ENDPOINTS: run `npm run sync` to update -->';
const end = '<!-- END GENERATED ENDPOINTS -->';

// Fail if a specification has references that do not resolve inside the same file.
function validateRefs(file, spec) {
  (function walk(value) {
    if (!value || typeof value !== 'object') return;
    if (typeof value.$ref === 'string') {
      if (!value.$ref.startsWith('#/')) throw new Error(`${file}: external reference ${value.$ref}`);
      const target = value.$ref.slice(2).split('/').reduce((node, part) =>
        node?.[part.replace(/~1/g, '/').replace(/~0/g, '~')], spec);
      if (target === undefined) throw new Error(`${file}: unresolved ${value.$ref}`);
    }
    Object.values(value).forEach(walk);
  })(spec);
}

// The documentation site generates one page per operation with this same rule
// (scripts/sync-openapi.mjs in CompanyEnrich/companyenrich-docs). `npm run check:links`
// reports any link that stops resolving.
function docsPage(version, method, path) {
  const slug = `${method}-${path.replace(/^\/v2\//, '/').slice(1).replaceAll('/', '-').replace(/[{}]/g, '').toLowerCase()}`;
  return `${docsOrigin}/api-reference/${version}/${slug}`;
}

function endpointTable(version, spec) {
  const tagOrder = (spec.tags ?? []).map((tag) => tag.name);
  const rank = (tag) => (tagOrder.includes(tag) ? tagOrder.indexOf(tag) : tagOrder.length);
  const rows = [];
  for (const [path, operations] of Object.entries(spec.paths)) {
    for (const [method, operation] of Object.entries(operations)) {
      if (!methods.has(method)) continue;
      const tag = operation.tags?.[0] ?? 'Endpoints';
      const summary = (operation.summary || `${method.toUpperCase()} ${path}`).replaceAll('|', '\\|');
      const note = operation.deprecated ? ' (deprecated)' : '';
      rows.push({ tag, line: `| \`${method.toUpperCase()} ${path}\` | [${summary}](${docsPage(version, method, path)})${note} | ${tag} |` });
    }
  }
  // Array.prototype.sort is stable, so operations keep the specification's order inside a group.
  rows.sort((a, b) => rank(a.tag) - rank(b.tag));
  return [
    `### ${version.toUpperCase()}`,
    '',
    `${rows.length} operations. [\`${version}.yaml\`](${version}.yaml), [\`${version}.json\`](${version}.json), [API ${version.toUpperCase()} reference](${docsOrigin}/api-reference/${version}/overview).`,
    '',
    '| Endpoint | What it does | Group |',
    '| --- | --- | --- |',
    ...rows.map((row) => row.line),
  ].join('\n');
}

const inputs = await Promise.all(versions.map(async (version) => {
  const file = `${version}.json`;
  let text;
  if (check) {
    text = await readFile(file, 'utf8');
  } else {
    const response = await fetch(`${apiOrigin}/openapi/${file}`, { signal: AbortSignal.timeout(30_000) });
    if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
    text = await response.text();
  }
  const spec = JSON.parse(text);
  if (!spec.openapi?.startsWith('3.') || !Object.keys(spec.paths ?? {}).length) {
    throw new Error(`${file}: expected a nonempty OpenAPI 3 specification`);
  }
  validateRefs(file, spec);
  // lineWidth 0 keeps long descriptions on one line. The 1.1 schema quotes strings such as the
  // country code NO, which YAML 1.1 parsers (PyYAML, Ruby) would otherwise read as booleans.
  const yaml = stringify(spec, { lineWidth: 0, version: '1.1' });
  if (!isDeepStrictEqual(parse(yaml), spec)) throw new Error(`${version}.yaml does not parse back to ${file}`);
  return { version, file, text, spec, yaml };
}));

// Run the publication guard (scripts/guard.mjs) on every version before writing any file.
const exposures = inputs.flatMap(({ file, version, spec }) =>
  findExposures(version, spec).map((finding) => `${file}: ${finding}`));
if (exposures.length) {
  console.error(`Refusing to publish. ${exposures.length} finding(s):`);
  for (const finding of exposures.slice(0, 50)) console.error(`  ${finding}`);
  process.exit(1);
}

const readme = await readFile('README.md', 'utf8');
const start = readme.indexOf(begin);
const stop = readme.indexOf(end);
if (start === -1 || stop === -1 || stop < start) throw new Error('README.md: generated endpoint markers are missing');
const block = `${begin}\n\n${inputs.map(({ version, spec }) => endpointTable(version, spec)).join('\n\n')}\n\n`;
const nextReadme = readme.slice(0, start) + block + readme.slice(stop);

for (const { version, file, text, spec, yaml } of inputs) {
  if (check) {
    if (await readFile(`${version}.yaml`, 'utf8') !== yaml) {
      throw new Error(`${version}.yaml is out of sync with ${file}; run npm run sync`);
    }
  } else {
    await writeFile(file, text);
    await writeFile(`${version}.yaml`, yaml);
  }
  const count = Object.values(spec.paths).flatMap((item) => Object.keys(item).filter((key) => methods.has(key))).length;
  console.log(`${version}: ${count} operations ${check ? 'verified' : 'written'} (OpenAPI ${spec.openapi})`);
}
if (check) {
  if (nextReadme !== readme) throw new Error('README.md endpoint list is out of sync; run npm run sync');
} else if (nextReadme !== readme) {
  await writeFile('README.md', nextReadme);
}
console.log(check ? 'Specifications, YAML copies and README agree.' : 'Specifications stored as published.');
