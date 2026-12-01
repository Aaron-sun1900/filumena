#!/usr/bin/env node
/**
 * Ensures en and zh-CN locale packs share the same key tree.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', 'locales');
const locales = ['zh-CN', 'en'];
const namespaces = ['app', 'common', 'menu'];

function flatten(obj, prefix = '', out = {}) {
  if (Array.isArray(obj)) {
    out[prefix] = `array(${obj.length})`;
    return out;
  }
  if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      const next = prefix ? `${prefix}.${k}` : k;
      flatten(v, next, out);
    }
    return out;
  }
  out[prefix] = typeof obj;
  return out;
}

let failed = false;
for (const ns of namespaces) {
  const maps = {};
  for (const lng of locales) {
    const file = path.join(root, lng, `${ns}.json`);
    const json = JSON.parse(fs.readFileSync(file, 'utf8'));
    maps[lng] = flatten(json);
  }
  const keysA = Object.keys(maps['zh-CN']).sort();
  const keysB = Object.keys(maps.en).sort();
  const missingInEn = keysA.filter((k) => !maps.en[k]);
  const missingInZh = keysB.filter((k) => !maps['zh-CN'][k]);
  if (missingInEn.length || missingInZh.length) {
    failed = true;
    console.error(`[${ns}] key mismatch`);
    if (missingInEn.length) console.error('  missing in en:', missingInEn.join(', '));
    if (missingInZh.length) console.error('  missing in zh-CN:', missingInZh.join(', '));
  } else {
    console.log(`[${ns}] OK (${keysA.length} keys)`);
  }
}

if (failed) {
  process.exit(1);
}

console.log('i18n verify passed; default locale zh-CN');
