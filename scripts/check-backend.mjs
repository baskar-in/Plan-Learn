// Loads every backend module (without starting the server) so syntax and import errors fail the check.
import { readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const root = resolve('backend');
const files = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.js') && full !== join(root, 'server.js')) files.push(full);
  }
};
walk(root);
let failed = 0;
for (const file of files.sort()) {
  try {
    await import(pathToFileURL(file).href);
    console.log(`ok    ${file.slice(root.length + 1)}`);
  } catch (error) {
    failed++;
    console.error(`FAIL  ${file.slice(root.length + 1)}: ${error.message}`);
  }
}
console.log(`${files.length - failed}/${files.length} modules loaded`);
process.exit(failed ? 1 : 0);
