import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const [runNumber, releaseDir] = process.argv.slice(2);
if (!runNumber || !/^[1-9]\d*$/.test(runNumber) || !releaseDir) {
    throw new Error('Usage: node scripts/prepare-release.mjs <run-number> <output-directory>');
}

const bundle = await readFile(new URL('../dist/main.js', import.meta.url), 'utf8');
const header = bundle.match(/^\/\/ ==UserScript==\r?\n[\s\S]*?^\/\/ ==\/UserScript==$/m)?.[0];
const versionLine = /^(\/\/\s+@version[ \t]+)(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)[ \t]*$/m;
const match = header?.match(versionLine);
if (!match || !bundle.startsWith(header)) {
    throw new Error('Expected a userscript header with a major.minor.patch version at the start of dist/main.js');
}

const [, prefix, major, minor, patch] = match;
const version = `${major}.${minor}.${BigInt(patch) + BigInt(runNumber) - 1n}`;
const releaseHeader = header.replace(versionLine, `${prefix}${version}`);

await mkdir(releaseDir, { recursive: true });
await writeFile(join(releaseDir, 'zaizhexue.user.js'), releaseHeader + bundle.slice(header.length));
process.stdout.write(`v${version}\n`);
