import { build } from 'esbuild';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { writeFile, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';

const root = fileURLToPath(new URL('..', import.meta.url));
const output = root + 'tests/.formatter-test.cjs';
try {
  const result = await build({
    entryPoints: [root + 'vendor/jsonview/src/jsonformatter.test.ts'],
    bundle: true, platform: 'node', format: 'cjs', write: false,
  });
  await writeFile(output, result.outputFiles[0].text);
  execFileSync(process.execPath, ['--test', fileURLToPath(pathToFileURL(output))], { stdio: 'inherit' });
} finally {
  await rm(output, { force: true });
}
