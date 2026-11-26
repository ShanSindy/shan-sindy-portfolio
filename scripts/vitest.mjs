// Starts Vitest from the repository root with an uppercase drive letter.
// On Windows, Vitest fails ("failed to find the runner") when its paths use a
// lowercase drive letter (c:\ rather than C:\), which some terminals use.
// Usage: node scripts/vitest.mjs [vitest arguments]
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const upperDrive = (path) => path.replace(/^[a-z]:/, (drive) => drive.toUpperCase())
export const root = upperDrive(join(dirname(fileURLToPath(import.meta.url)), '..'))
const vitest = join(root, 'node_modules', 'vitest', 'vitest.mjs')

/** Runs Vitest with the given arguments and returns its exit status. */
export function runVitest(args, env = process.env) {
  const result = spawnSync(process.execPath, [vitest, ...args], { cwd: root, stdio: 'inherit', env })
  if (result.error) throw result.error
  return result.status ?? 1
}

if (process.argv[1] && upperDrive(fileURLToPath(import.meta.url)) === upperDrive(process.argv[1])) {
  process.exit(runVitest(process.argv.slice(2)))
}
