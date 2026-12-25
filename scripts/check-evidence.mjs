// Online checks for src/data/evidence.json. Read-only: it reports, never edits,
// and never prints anything from a private repository beyond its short commit.
// Needs the GitHub CLI signed in. Run: npm run check:evidence
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const MAX_AGE_DAYS = 60
const records = JSON.parse(readFileSync(new URL('../src/data/evidence.json', import.meta.url), 'utf8'))
let problems = 0
const report = (slug, message) => {
  console.log(`${slug}: ${message}`)
  problems += 1
}

for (const [slug, record] of Object.entries(records)) {
  const age = Math.floor((Date.now() - Date.parse(record.checkedOn)) / 86_400_000)
  if (age > MAX_AGE_DAYS) report(slug, `evidence was checked ${age} days ago`)
  if (!record.repository) {
    console.log(`${slug}: private repository, check by hand`)
    continue
  }
  const response = await fetch(`https://github.com/${record.repository}`, { method: 'HEAD' })
  if (!response.ok) report(slug, `public link returns ${response.status}`)
  try {
    const head = execFileSync('gh', ['api', `repos/${record.repository}/commits/HEAD`, '--jq', '.sha'], {
      encoding: 'utf8',
    }).trim()
    if (!head.startsWith(record.commit)) report(slug, `repository has moved past ${record.commit} (now ${head.slice(0, 8)})`)
  } catch {
    report(slug, 'could not read the repository with gh')
  }
}

console.log(problems ? `${problems} item(s) to review` : 'evidence is current')
process.exitCode = problems ? 1 : 0
