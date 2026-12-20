# CompanyEnrich OpenAPI specifications

The OpenAPI 3.0 specifications for the [CompanyEnrich API](https://companyenrich.com): company and people enrichment, filter, semantic and lookalike search, workforce data, and work emails.

| File | What it is |
| --- | --- |
| [`v2.yaml`](v2.yaml) | The V2 API. Use this one for new integrations. |
| [`v2.json`](v2.json) | The same V2 specification as JSON, byte for byte as the API serves it. |
| [`v1.yaml`](v1.yaml), [`v1.json`](v1.json) | The V1 API, for existing integrations. V1 is available to accounts created before December 1, 2026. |

The files mirror `https://api.companyenrich.com/openapi/v2.json` and `https://api.companyenrich.com/openapi/v1.json`. A scheduled job compares them with the API every day and commits any change, so the [commit history](https://github.com/CompanyEnrich/companyenrich-openapi/commits/main) shows how the API contract changed.

Every operation has a summary and a tag, and its description covers credit costs where the API states them. The rendered reference is at [docs.companyenrich.com](https://docs.companyenrich.com/api-reference/v2/overview).

## Quick start

Create an API key at [app.companyenrich.com/access-keys](https://app.companyenrich.com/access-keys) and save it in an environment variable:

```bash
export COMPANYENRICH_API_KEY="paste-your-key-here"
```

This request checks that the key works and shows your credit balance. It is free.

```bash
curl https://api.companyenrich.com/v2/me \
  -H "Authorization: Bearer $COMPANYENRICH_API_KEY"
```

This one enriches a company from its domain and uses credits:

```bash
curl "https://api.companyenrich.com/v2/companies/enrich?domain=stripe.com" \
  -H "Authorization: Bearer $COMPANYENRICH_API_KEY"
```

Every request sends `Authorization: Bearer <key>` to `https://api.companyenrich.com`. V2 paths start with `/v2`. V1 paths have no version prefix. See [authentication](https://docs.companyenrich.com/authentication) and [credits](https://docs.companyenrich.com/docs/credits).

## Use the specification

**Postman, Insomnia, or Bruno.** Import the specification by URL:

```text
https://raw.githubusercontent.com/CompanyEnrich/companyenrich-openapi/main/v2.yaml
```

**Typed requests.** Generate TypeScript types with [openapi-typescript](https://openapi-ts.dev):

```bash
npx openapi-typescript https://raw.githubusercontent.com/CompanyEnrich/companyenrich-openapi/main/v2.yaml -o companyenrich.d.ts
```

For other languages, point any OpenAPI 3.0 generator at the same URL.

**Official SDKs.** If your language has one, use it instead of generating a client: [TypeScript and JavaScript](https://github.com/CompanyEnrich/companyenrich-js-sdk), [Python](https://github.com/CompanyEnrich/companyenrich-python-sdk), [Ruby](https://github.com/CompanyEnrich/companyenrich-ruby-sdk), and [PHP](https://github.com/CompanyEnrich/companyenrich-php-sdk).

**AI agents.** Load the specification as tool definitions, or connect the [MCP server](https://docs.companyenrich.com/docs/mcp-server), which exposes the same API as ready-made tools. The documentation is also available as [llms.txt](https://docs.companyenrich.com/llms.txt).

**Terminal.** The [CompanyEnrich CLI](https://github.com/CompanyEnrich/companyenrich-cli) covers every V2 endpoint.

## Endpoints

Each endpoint links to its page in the API reference, which shows parameters, response schemas, and billing.

<!-- BEGIN GENERATED ENDPOINTS: run `npm run sync` to update -->

### V2

38 operations. [`v2.yaml`](v2.yaml), [`v2.json`](v2.json), [API V2 reference](https://docs.companyenrich.com/api-reference/v2/overview).

| Endpoint | What it does | Group |
| --- | --- | --- |
| `GET /v2/companies/{companyId}` | [Get a company by ID](https://docs.companyenrich.com/api-reference/v2/get-companies-companyid) | Company / Enrichment |
| `GET /v2/companies/enrich` | [Enrich a company by domain](https://docs.companyenrich.com/api-reference/v2/get-companies-enrich) | Company / Enrichment |
| `POST /v2/companies/enrich` | [Enrich a company by properties](https://docs.companyenrich.com/api-reference/v2/post-companies-enrich) | Company / Enrichment |
| `POST /v2/companies/enrich/batch` | [Enrich companies by domain in batch](https://docs.companyenrich.com/api-reference/v2/post-companies-enrich-batch) | Company / Enrichment |
| `GET /v2/companies/autocomplete` | [Autocomplete companies](https://docs.companyenrich.com/api-reference/v2/get-companies-autocomplete) | Company / Enrichment |
| `GET /v2/companies/workforce` | [Get company workforce insights](https://docs.companyenrich.com/api-reference/v2/get-companies-workforce) | Company / Enrichment |
| `POST /v2/companies/enrich/bulk` | [Enrich company domains asynchronously](https://docs.companyenrich.com/api-reference/v2/post-companies-enrich-bulk) | Company / Bulk Enrichment |
| `GET /v2/companies/enrich/bulk/{id}/results` | [Download company enrichment results](https://docs.companyenrich.com/api-reference/v2/get-companies-enrich-bulk-id-results) | Company / Bulk Enrichment |
| `POST /v2/companies/search` | [Search companies](https://docs.companyenrich.com/api-reference/v2/post-companies-search) | Company / Search |
| `POST /v2/companies/search/count` | [Count matching companies](https://docs.companyenrich.com/api-reference/v2/post-companies-search-count) | Company / Search |
| `POST /v2/companies/search/preview` | [Preview matching companies](https://docs.companyenrich.com/api-reference/v2/post-companies-search-preview) | Company / Search |
| `POST /v2/companies/search/export` | [Export a company search asynchronously](https://docs.companyenrich.com/api-reference/v2/post-companies-search-export) | Company / Search Export |
| `GET /v2/companies/search/export/{id}/results` | [Download company search export results](https://docs.companyenrich.com/api-reference/v2/get-companies-search-export-id-results) | Company / Search Export |
| `POST /v2/people/search` | [Search people](https://docs.companyenrich.com/api-reference/v2/post-people-search) | People / Search |
| `POST /v2/people/search/count` | [Count matching people](https://docs.companyenrich.com/api-reference/v2/post-people-search-count) | People / Search |
| `POST /v2/people/search/preview` | [Preview matching people](https://docs.companyenrich.com/api-reference/v2/post-people-search-preview) | People / Search |
| `POST /v2/people/search/export` | [Export a people search asynchronously](https://docs.companyenrich.com/api-reference/v2/post-people-search-export) | People / Search Export |
| `GET /v2/people/search/export/{id}/results` | [Download people search export results](https://docs.companyenrich.com/api-reference/v2/get-people-search-export-id-results) | People / Search Export |
| `GET /v2/people/{personId}` | [Get a person by ID](https://docs.companyenrich.com/api-reference/v2/get-people-personid) | People / Enrichment |
| `POST /v2/people/enrich` | [Enrich a person by email](https://docs.companyenrich.com/api-reference/v2/post-people-enrich) | People / Enrichment |
| `GET /v2/people/{personId}/email` | [Find a person's work email](https://docs.companyenrich.com/api-reference/v2/get-people-personid-email) | People / Enrichment |
| `POST /v2/job-postings/search` | [Search job postings](https://docs.companyenrich.com/api-reference/v2/post-job-postings-search) | Job Postings |
| `POST /v2/job-postings/search/count` | [Count matching job postings](https://docs.companyenrich.com/api-reference/v2/post-job-postings-search-count) | Job Postings |
| `GET /v2/job-postings/{id}` | [Get a job posting by ID](https://docs.companyenrich.com/api-reference/v2/get-job-postings-id) | Job Postings |
| `GET /v2/batches` | [List batches](https://docs.companyenrich.com/api-reference/v2/get-batches) | Batches |
| `GET /v2/batches/{id}` | [Get batch status](https://docs.companyenrich.com/api-reference/v2/get-batches-id) | Batches |
| `POST /v2/batches/{id}/cancel` | [Cancel remaining batch requests](https://docs.companyenrich.com/api-reference/v2/post-batches-id-cancel) | Batches |
| `GET /v2/batches/{id}/results` | [Download raw batch results](https://docs.companyenrich.com/api-reference/v2/get-batches-id-results) | Batches |
| `GET /v2/geo/regions` | [Get regions](https://docs.companyenrich.com/api-reference/v2/get-geo-regions) | Geo |
| `GET /v2/geo/countries/{countryCode}` | [Get country by code](https://docs.companyenrich.com/api-reference/v2/get-geo-countries-countrycode) | Geo |
| `POST /v2/geo/countries` | [Search countries](https://docs.companyenrich.com/api-reference/v2/post-geo-countries) | Geo |
| `POST /v2/geo/states` | [Search states](https://docs.companyenrich.com/api-reference/v2/post-geo-states) | Geo |
| `POST /v2/geo/cities` | [Search cities](https://docs.companyenrich.com/api-reference/v2/post-geo-cities) | Geo |
| `GET /v2/industries` | [List industries](https://docs.companyenrich.com/api-reference/v2/get-industries) | Industries |
| `GET /v2/keywords/autocomplete` | [Lookup keywords](https://docs.companyenrich.com/api-reference/v2/get-keywords-autocomplete) | Keywords |
| `GET /v2/technologies/autocomplete` | [Lookup technologies](https://docs.companyenrich.com/api-reference/v2/get-technologies-autocomplete) | Technologies |
| `GET /v2/positions/autocomplete` | [Lookup positions](https://docs.companyenrich.com/api-reference/v2/get-positions-autocomplete) | Positions |
| `GET /v2/me` | [Get current user information](https://docs.companyenrich.com/api-reference/v2/get-me) | User |

### V1

48 operations. [`v1.yaml`](v1.yaml), [`v1.json`](v1.json), [API V1 reference](https://docs.companyenrich.com/api-reference/v1/overview).

| Endpoint | What it does | Group |
| --- | --- | --- |
| `GET /companies/enrich` | [Enrich by domain](https://docs.companyenrich.com/api-reference/v1/get-companies-enrich) | Company / Enrichment |
| `POST /companies/enrich` | [Enrich by properties](https://docs.companyenrich.com/api-reference/v1/post-companies-enrich) | Company / Enrichment |
| `POST /companies/enrich/batch` | [Batch enrich](https://docs.companyenrich.com/api-reference/v1/post-companies-enrich-batch) | Company / Enrichment |
| `GET /companies/workforce` | [Workforce](https://docs.companyenrich.com/api-reference/v1/get-companies-workforce) | Company / Enrichment |
| `GET /companies/autocomplete` | [Autocomplete](https://docs.companyenrich.com/api-reference/v1/get-companies-autocomplete) | Company / Enrichment |
| `POST /companies/enrich/bulk` | [Create job](https://docs.companyenrich.com/api-reference/v1/post-companies-enrich-bulk) | Company / Bulk Enrichment |
| `GET /companies/enrich/bulk/{jobId}` | [Get job status](https://docs.companyenrich.com/api-reference/v1/get-companies-enrich-bulk-jobid) | Company / Bulk Enrichment |
| `GET /companies/enrich/bulk/jobs` | [List jobs](https://docs.companyenrich.com/api-reference/v1/get-companies-enrich-bulk-jobs) | Company / Bulk Enrichment |
| `POST /companies/search` | [Search](https://docs.companyenrich.com/api-reference/v1/post-companies-search) | Company / Search |
| `POST /companies/search/preview` | [Preview](https://docs.companyenrich.com/api-reference/v1/post-companies-search-preview) | Company / Search |
| `POST /companies/search/count` | [Count](https://docs.companyenrich.com/api-reference/v1/post-companies-search-count) | Company / Search |
| `POST /companies/search/scroll` | [Scroll](https://docs.companyenrich.com/api-reference/v1/post-companies-search-scroll) | Company / Search |
| `GET /companies` | [Get by ID](https://docs.companyenrich.com/api-reference/v1/get-companies) | Company / Search |
| `POST /companies/search/async` | [Create export job](https://docs.companyenrich.com/api-reference/v1/post-companies-search-async) | Company / Export |
| `GET /companies/search/async/{jobId}` | [Get export job status](https://docs.companyenrich.com/api-reference/v1/get-companies-search-async-jobid) | Company / Export |
| `GET /companies/search/async/jobs` | [List export jobs](https://docs.companyenrich.com/api-reference/v1/get-companies-search-async-jobs) | Company / Export |
| `POST /companies/similar` | [Find similar](https://docs.companyenrich.com/api-reference/v1/post-companies-similar) | Company / Similar |
| `POST /companies/similar/preview` | [Preview](https://docs.companyenrich.com/api-reference/v1/post-companies-similar-preview) | Company / Similar |
| `POST /companies/similar/count` | [Count](https://docs.companyenrich.com/api-reference/v1/post-companies-similar-count) | Company / Similar |
| `POST /companies/similar/scroll` | [Scroll](https://docs.companyenrich.com/api-reference/v1/post-companies-similar-scroll) | Company / Similar |
| `POST /people/lookup` | [Lookup person](https://docs.companyenrich.com/api-reference/v1/post-people-lookup) | People / Search |
| `GET /people` | [Get by ID](https://docs.companyenrich.com/api-reference/v1/get-people) | People / Search |
| `POST /people/search` | [Search](https://docs.companyenrich.com/api-reference/v1/post-people-search) | People / Search |
| `POST /people/search/scroll` | [Scroll](https://docs.companyenrich.com/api-reference/v1/post-people-search-scroll) | People / Search |
| `GET /people/email` | [Email](https://docs.companyenrich.com/api-reference/v1/get-people-email) | People / Enrichment |
| `POST /people/email/bulk` | [Create bulk email enrichment job](https://docs.companyenrich.com/api-reference/v1/post-people-email-bulk) | People / Enrichment |
| `GET /people/email/bulk/{jobId}` | [Get bulk email enrichment job status](https://docs.companyenrich.com/api-reference/v1/get-people-email-bulk-jobid) | People / Enrichment |
| `GET /people/education` | [Education](https://docs.companyenrich.com/api-reference/v1/get-people-education) | People / Enrichment |
| `POST /people/search/async` | [Create export job](https://docs.companyenrich.com/api-reference/v1/post-people-search-async) | People / Export |
| `GET /people/search/async/{jobId}` | [Get export job status](https://docs.companyenrich.com/api-reference/v1/get-people-search-async-jobid) | People / Export |
| `GET /people/search/async/jobs` | [List export jobs](https://docs.companyenrich.com/api-reference/v1/get-people-search-async-jobs) | People / Export |
| `GET /jobs` | [List all jobs](https://docs.companyenrich.com/api-reference/v1/get-jobs) | Jobs |
| `GET /jobs/{jobId}` | [Get job details](https://docs.companyenrich.com/api-reference/v1/get-jobs-jobid) | Jobs |
| `GET /lists/companies` | [Get all lists](https://docs.companyenrich.com/api-reference/v1/get-lists-companies) | Company / Lists |
| `POST /lists/companies` | [Create list](https://docs.companyenrich.com/api-reference/v1/post-lists-companies) | Company / Lists |
| `GET /lists/companies/{id}` | [Get a list by id](https://docs.companyenrich.com/api-reference/v1/get-lists-companies-id) | Company / Lists |
| `PUT /lists/companies/{id}` | [Update list](https://docs.companyenrich.com/api-reference/v1/put-lists-companies-id) | Company / Lists |
| `DELETE /lists/companies/{id}` | [Delete list](https://docs.companyenrich.com/api-reference/v1/delete-lists-companies-id) | Company / Lists |
| `GET /geo/regions` | [Get regions](https://docs.companyenrich.com/api-reference/v1/get-geo-regions) | Geo |
| `GET /geo/countries/{countryCode}` | [Get country by code](https://docs.companyenrich.com/api-reference/v1/get-geo-countries-countrycode) | Geo |
| `POST /geo/countries` | [Search countries](https://docs.companyenrich.com/api-reference/v1/post-geo-countries) | Geo |
| `POST /geo/states` | [Search states](https://docs.companyenrich.com/api-reference/v1/post-geo-states) | Geo |
| `POST /geo/cities` | [Search cities](https://docs.companyenrich.com/api-reference/v1/post-geo-cities) | Geo |
| `GET /industries` | [List industries](https://docs.companyenrich.com/api-reference/v1/get-industries) | Industries |
| `GET /keywords/autocomplete` | [Lookup keywords](https://docs.companyenrich.com/api-reference/v1/get-keywords-autocomplete) | Keywords |
| `GET /technologies/autocomplete` | [Lookup technologies](https://docs.companyenrich.com/api-reference/v1/get-technologies-autocomplete) | Technologies |
| `GET /positions/autocomplete` | [Lookup positions](https://docs.companyenrich.com/api-reference/v1/get-positions-autocomplete) | Positions |
| `GET /me` | [Get current user information](https://docs.companyenrich.com/api-reference/v1/get-me) | User |

<!-- END GENERATED ENDPOINTS -->

## How this repository stays current

Do not edit the specification files by hand. They are downloaded from the API, so a change made here would be overwritten by the next sync.

- **To report a problem** with a schema or description, [open an issue](https://github.com/CompanyEnrich/companyenrich-openapi/issues). The fix is made in the API and arrives here with the next sync.
- **The sync job** runs daily. It stores each JSON file exactly as served, rebuilds the YAML copy and the endpoint list above, lints both specifications, and commits only when something changed.
- **A publication guard** stops the job before it writes anything if a downloaded specification contains something that does not belong in public documentation, such as an internal route, a private host, or a string shaped like a credential.

To run the same steps locally with Node.js 20 or newer:

```bash
npm ci
npm run sync         # download both specifications and rebuild the generated files
npm run check        # verify the files agree with each other, then lint
npm run check:links  # check the links to the API reference
```

## License

The specification files and scripts are available under the [MIT License](LICENSE). Use of the API itself is covered by the [CompanyEnrich terms](https://companyenrich.com/terms-and-conditions).
