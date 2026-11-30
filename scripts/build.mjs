// Builds every demo into build/<name>/, ready to upload to the web root.
import { execSync } from 'node:child_process';
import { cpSync, rmSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const outputs = { react: 'dist', vue: 'dist', next: 'out', angular: 'dist/browser' };
const env = { ...process.env, NEXT_TELEMETRY_DISABLED: '1', NG_CLI_ANALYTICS: 'false' };

rmSync(path.join(root, 'build'), { recursive: true, force: true });

for (const [name, output] of Object.entries(outputs)) {
  execSync('npm run build', { cwd: path.join(root, name), stdio: 'inherit', env });
  cpSync(path.join(root, name, output), path.join(root, 'build', name), { recursive: true });
}

console.log(`\nDone. Upload the folders in build/ (${Object.keys(outputs).join(', ')}) to the web root.`);
