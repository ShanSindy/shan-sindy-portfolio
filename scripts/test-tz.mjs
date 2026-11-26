// Runs the unit tests once per time zone, each in its own process, because
// Node reads TZ only at startup. GitHub's calendar uses UTC dates, so results
// must be identical west of UTC (Chicago, with US daylight saving time) and
// east of UTC (Auckland). Each run also checks that it really used its zone.
// The UTC run also measures coverage, so the coverage thresholds are enforced.
import { runVitest } from './vitest.mjs'

const zones = ['UTC', 'America/Chicago', 'Pacific/Auckland']

for (const zone of zones) {
  console.log(`\nUnit tests with TZ=${zone}`)
  const args = zone === 'UTC' ? ['run', '--coverage'] : ['run']
  const status = runVitest(args, { ...process.env, TZ: zone, EXPECTED_TZ: zone })
  if (status !== 0) process.exit(status)
}
