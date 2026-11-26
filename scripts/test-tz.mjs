// Runs the unit tests once per time zone, each in its own process, because
// Node reads TZ only at startup. GitHub's calendar uses UTC dates, so results
// must be identical west of UTC (Chicago, with US daylight saving time) and
// east of UTC (Auckland). Each run also checks that it really used its zone.
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

// On Windows, Vitest fails ("failed to find the runner") when its paths use a
// lowercase drive letter (c:\ rather than C:\), so normalise the drive letter.
const upperDrive = (path) => path.replace(/^[a-z]:/, (drive) => drive.toUpperCase())
const root = upperDrive(join(dirname(fileURLToPath(import.meta.url)), '..'))
const vitest = join(root, 'node_modules', 'vitest', 'vitest.mjs')
const zones = ['UTC', 'America/Chicago', 'Pacific/Auckland']

for (const zone of zones) {
  console.log(`\nUnit tests with TZ=${zone}`)
  const result = spawnSync(process.execPath, [vitest, 'run'], {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, TZ: zone, EXPECTED_TZ: zone },
  })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}
