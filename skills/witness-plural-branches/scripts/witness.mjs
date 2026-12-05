import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const categories = new Set(['zero', 'one', 'two', 'few', 'many', 'other']);
const maxValue = 1_000_000;

function validInteger(n) {
  return Number.isInteger(n) && n >= 0 && n <= maxValue;
}

function candidateValues(domain) {
  if (!domain || !validInteger(domain.min) || !validInteger(domain.max) || domain.max < domain.min || domain.max - domain.min >= 100_000) {
    throw new Error('Use an inclusive integer interval of 1 to 100000 values between 0 and 1000000.');
  }
  const extras = domain.decimals ?? [];
  if (!Array.isArray(extras) || extras.length > 1000) throw new Error('Supply up to 1000 explicit extra decimal samples.');
  for (const n of extras) {
    if (!Number.isFinite(n) || n < 0 || n > maxValue || Number(n.toFixed(6)) !== n) throw new Error('Decimal samples must have at most six fraction digits between 0 and 1000000.');
  }
  const values = new Set();
  for (let n = domain.min; n <= domain.max; n++) values.add(n);
  for (const n of extras) values.add(n);
  return [...values].sort((a,b) => a-b);
}

export function witness(spec) {
  if (!spec || typeof spec.locale !== 'string' || !spec.locale.trim() || !Intl.PluralRules.supportedLocalesOf([spec.locale], {localeMatcher:'lookup'}).length) throw new Error('This runtime must support the requested BCP 47 locale.');
  const type = spec.type ?? 'cardinal';
  if (!['cardinal','ordinal'].includes(type)) throw new Error('type must be cardinal or ordinal.');
  const offset = spec.offset ?? 0;
  if (!validInteger(offset)) throw new Error('offset must be a supported nonnegative integer.');
  if (!Array.isArray(spec.selectors) || !spec.selectors.includes('other') || new Set(spec.selectors).size !== spec.selectors.length) throw new Error('Use distinct selectors including other.');
  const exact = new Map();
  const branches = new Map();
  for (const selector of spec.selectors) {
    if (typeof selector !== 'string') throw new Error('Selectors must be strings.');
    if (!categories.has(selector)) {
      if (!/^=(?:0|[1-9]\d*)(?:\.\d{1,6})?$/.test(selector)) throw new Error('Unsupported selector: '+selector);
      const n = Number(selector.slice(1));
      if (n > maxValue || exact.has(n)) throw new Error('Duplicate numeric selector or value outside supported range.');
      exact.set(n,selector);
    }
    branches.set(selector,null);
  }
  const values = candidateValues(spec.domain);
  const rules = new Intl.PluralRules(spec.locale,{type, maximumFractionDigits:6});
  for (const input of values) {
    const adjusted = Number((input - offset).toFixed(6));
    const category = rules.select(adjusted);
    const match = exact.get(input);
    const branch = match ?? (branches.has(category) ? category : 'other');
    if (branches.get(branch) === null) {
      branches.set(branch,{input,adjusted,category,via:match ? 'exact' : branch === category ? 'category' : 'fallback'});
    }
  }
  return {
    locale:spec.locale, resolvedLocale:rules.resolvedOptions().locale, icu:process.versions.icu, type, offset,
    domain:spec.domain, candidatesChecked:values.length,
    branches:[...branches].map(([selector,sample])=>({selector,status:sample?'witness':'no-witness-in-domain',sample}))
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    if (process.argv.length !== 3) throw new Error('Usage: node witness.mjs SPEC.json');
    const spec = JSON.parse(readFileSync(process.argv[2],'utf8'));
    console.log(JSON.stringify(witness(spec),null,2));
  } catch (error) {
    console.error(error.message);
    process.exitCode=2;
  }
}
