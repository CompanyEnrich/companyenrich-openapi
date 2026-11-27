// Publication guard.
//
// A commit to a public repository cannot be taken back, and the sync job commits without a
// person reading the change first. So the job refuses to write anything when a downloaded
// specification contains something that does not look like public API documentation: an
// internal route, a private host, a staff address, or a string shaped like a credential.
//
// If a finding is a false positive, widen the matching rule below in a reviewed commit and add
// a case to guard.test.mjs.
import { isDeepStrictEqual } from 'node:util';

export const apiOrigin = 'https://api.companyenrich.com';
export const methods = new Set(['get', 'post', 'put', 'patch', 'delete', 'head', 'options', 'trace']);

const publicCompanyHosts = new Set([
  'companyenrich.com',
  'www.companyenrich.com',
  'api.companyenrich.com',
  'app.companyenrich.com',
  'docs.companyenrich.com',
]);
const publicCompanyEmails = new Set(['support@companyenrich.com']);
const internalName = /(^|[^a-z])(admin|internal|debug|private|staff|impersonat[a-z]*|backoffice)([^a-z]|$)/i;
const infrastructureHost = /(^|\.)(amazonaws\.com|azurewebsites\.net|cloudapp\.net|windows\.net|run\.app|appspot\.com|herokuapp\.com|vercel\.app|netlify\.app|workers\.dev|pages\.dev|fly\.dev|onrender\.com|railway\.app|ngrok\.io|ngrok-free\.app|supabase\.co|elastic-cloud\.com|es\.io|mongodb\.net|upstash\.io)$/i;
const localHost = /^(localhost|.*\.(internal|local|lan|corp|test))$/i;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const secretPatterns = [
  ['JSON Web Token', /eyJ[\w-]{10,}\.[\w-]{10,}/],
  ['private key block', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['provider secret key', /\b(?:sk|rk|pk)_(?:live|test)_[A-Za-z0-9]{8,}|\b(?:ghp|gho|ghs|github_pat)_[A-Za-z0-9_]{20,}|\bxox[abprs]-[A-Za-z0-9-]{10,}|\bAKIA[0-9A-Z]{16}\b/],
  ['long hexadecimal string', /\b[a-f0-9]{32,}\b/i],
  // Four dotted numbers that are not part of a longer dotted number, so a sentence-ending
  // period after the address still matches.
  ['IPv4 address', /(?<!\d)(?<!\d\.)(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)(?!\d)(?!\.\d)/],
];

// Returns a list of findings. An empty list means the specification may be published.
export function findExposures(version, spec) {
  const findings = [];
  const servers = (spec.servers ?? []).map((server) => server.url);
  if (!isDeepStrictEqual(servers, [apiOrigin])) {
    findings.push(`servers is ${JSON.stringify(servers)}, expected only ${apiOrigin}`);
  }
  const tags = new Set((spec.tags ?? []).map((tag) => tag.name));
  for (const [path, operations] of Object.entries(spec.paths ?? {})) {
    if (internalName.test(path)) findings.push(`path looks internal: ${path}`);
    if (version === 'v2' && !path.startsWith('/v2/')) findings.push(`V2 path outside /v2: ${path}`);
    for (const [method, operation] of Object.entries(operations)) {
      if (methods.has(method)) (operation.tags ?? []).forEach((tag) => tags.add(tag));
    }
  }
  for (const tag of tags) if (internalName.test(tag)) findings.push(`tag looks internal: ${tag}`);

  function inspect(text, where) {
    for (const [, address, domain] of text.matchAll(/\b([\w.%+-]+@([a-z0-9-]+(?:\.[a-z0-9-]+)+))/gi)) {
      if (/(^|\.)companyenrich\.com$/i.test(domain) && !publicCompanyEmails.has(address.toLowerCase())) {
        findings.push(`company email address that is not a public contact, at ${where}`);
      }
    }
    for (const [, authority] of text.matchAll(/\bhttps?:\/\/([^\s/"'`<>)\]}?#]+)/gi)) {
      const host = authority.replace(/^.*@/, '').replace(/:\d+$/, '').toLowerCase();
      if (/(^|\.)companyenrich\.com$/.test(host)) {
        if (!publicCompanyHosts.has(host)) findings.push(`unlisted company host ${host}, at ${where}`);
      } else if (infrastructureHost.test(host) || localHost.test(host)) {
        findings.push(`infrastructure host ${host}, at ${where}`);
      }
    }
    for (const [name, pattern] of secretPatterns) {
      if (pattern.test(text)) findings.push(`${name}, at ${where}`);
    }
    for (const [token] of text.matchAll(/[A-Za-z0-9_-]{32,}/g)) {
      const digits = token.replace(/\D/g, '').length;
      const letters = token.replace(/[^A-Za-z]/g, '').length;
      if (digits >= 4 && letters >= 4 && !uuid.test(token)) findings.push(`long random-looking token, at ${where}`);
    }
  }
  (function walk(node, where) {
    if (typeof node === 'string') inspect(node, where);
    if (!node || typeof node !== 'object') return;
    for (const [key, value] of Object.entries(node)) {
      const child = `${where}/${key}`;
      if (!Array.isArray(node)) {
        if (/^x-(internal|private|hidden)/i.test(key)) findings.push(`extension ${key}, at ${child}`);
        inspect(key, child);
      }
      walk(value, child);
    }
  })(spec, '#');
  return findings;
}
