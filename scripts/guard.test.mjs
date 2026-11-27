import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { apiOrigin, findExposures } from './guard.mjs';

// A small specification that is safe to publish. Each case below changes one thing.
function cleanSpec() {
  return {
    openapi: '3.0.4',
    info: {
      title: 'Company Enrich API v2',
      version: '2.0.0',
      contact: { url: 'https://companyenrich.com/', email: 'support@companyenrich.com' },
    },
    servers: [{ url: apiOrigin }],
    tags: [{ name: 'Company / Enrichment' }],
    paths: {
      '/v2/companies/enrich': {
        get: {
          tags: ['Company / Enrichment'],
          summary: 'Enrich a company by domain',
          description: 'See https://docs.companyenrich.com/docs/credits for billing.',
          responses: { 200: { description: 'OK' } },
        },
      },
    },
    components: { schemas: { CompanyType: { type: 'string', enum: ['private', 'public'] } } },
  };
}
const withDescription = (text) => {
  const spec = cleanSpec();
  spec.paths['/v2/companies/enrich'].get.description = text;
  return spec;
};

test('a clean specification has no findings', () => {
  assert.deepEqual(findExposures('v2', cleanSpec()), []);
});

test('the committed specifications have no findings', async () => {
  for (const version of ['v2', 'v1']) {
    const file = new URL(`../${version}.json`, import.meta.url);
    assert.deepEqual(findExposures(version, JSON.parse(await readFile(file, 'utf8'))), []);
  }
});

const blocked = {
  'a second server': (spec) => spec.servers.push({ url: 'https://staging-api.companyenrich.com' }),
  'a different server': (spec) => { spec.servers = [{ url: 'http://localhost:5000' }]; },
  'an admin route': (spec) => { spec.paths['/v2/admin/users'] = { get: { responses: {} } }; },
  'an internal route': (spec) => { spec.paths['/v2/internal/reindex'] = { post: { responses: {} } }; },
  'an impersonation route': (spec) => { spec.paths['/v2/users/{id}/impersonate'] = { post: { responses: {} } }; },
  'a V2 route outside /v2': (spec) => { spec.paths['/billing/invoices'] = { get: { responses: {} } }; },
  'an internal tag': (spec) => { spec.paths['/v2/companies/enrich'].get.tags = ['Internal']; },
  'an x-internal extension': (spec) => { spec.paths['/v2/companies/enrich'].get['x-internal'] = true; },
};
for (const [name, change] of Object.entries(blocked)) {
  test(`blocks ${name}`, () => {
    const spec = cleanSpec();
    change(spec);
    assert.notDeepEqual(findExposures('v2', spec), []);
  });
}

// The credential-shaped fixtures are made up and assembled from parts, so secret scanners do
// not mistake this test file for a leak.
const blockedText = {
  'a staff email address': 'Ask jane.doe@companyenrich.com for access.',
  'an unlisted company host': 'Dashboard: https://grafana.companyenrich.com/d/api',
  'a cloud storage host': 'Results are stored at https://ce-exports.s3.eu-west-1.amazonaws.com/jobs/',
  'a localhost URL': 'Try it at http://localhost:8080/v2/me',
  'an internal hostname in a URL': 'Proxied to http://search.internal:9200/companies',
  'an IP address': 'The origin is 10.12.0.7.',
  'a JSON Web Token': `Authorization: Bearer ${['eyJ', 'EXAMPLEHEADER0'].join('')}.${['eyJ', 'EXAMPLEPAYLOAD'].join('')}.sig`,
  'a private key': ['-----BEGIN RSA', 'PRIVATE KEY-----'].join(' '),
  'a provider secret key': `Key ${['sk', 'live', 'EXAMPLE0EXAMPLE0EXAMPLE0'].join('_')}`,
  'a long hexadecimal string': `Example token: ${'0123456789abcdef'.repeat(4)}`,
  'a long random-looking token': `Example token: ${['ce', 'EXAMPLE1example2EXAMPLE3example4'].join('_')}`,
};
for (const [name, text] of Object.entries(blockedText)) {
  test(`blocks ${name}`, () => {
    assert.notDeepEqual(findExposures('v2', withDescription(text)), []);
  });
}

const allowedText = {
  'the public support address': 'Contact support@companyenrich.com.',
  'public company hosts': 'See https://app.companyenrich.com/access-keys and https://docs.companyenrich.com/quickstart.',
  'example companies and profiles': 'For example https://stripe.com or https://www.linkedin.com/in/example.',
  'an example person email': 'Look up jane@example.com or founder@acme.io.',
  'a UUID': 'Example id: 8d1f3c52-7b0e-4c1a-9f6d-2e5a4b3c1d90.',
  'a long schema name': 'Returns CursorListWithMetadataOfCompanyInfoAndScrollSimilarMetadata2.',
  'version numbers': 'Uses OpenAPI 3.0.4 and TLS 1.2.',
  'the word private as data': 'Filter by type `private` or by internal company identifiers.',
};
for (const [name, text] of Object.entries(allowedText)) {
  test(`allows ${name}`, () => {
    assert.deepEqual(findExposures('v2', withDescription(text)), []);
  });
}
