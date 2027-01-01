// Snapshot public data at publish time so the room never depends on GitHub availability.
import { writeFile } from 'node:fs/promises'
const user = 'kia-torkashvand'
const api = 'https://api.github.com/'
const fetchData = async (path, raw = false) => {
  const r = await fetch(raw ? path : api + path, {
    headers: {
      'User-Agent': 'alikia-portfolio',
      ...(!raw && process.env.GITHUB_TOKEN
        ? { Authorization: 'Bearer ' + process.env.GITHUB_TOKEN }
        : {}),
    },
    signal: AbortSignal.timeout(15000),
  })
  if (!r.ok) throw Error(path + ' returned ' + r.status)
  return raw ? r.text() : r.json()
}
async function collect() {
  const [calendar, allRepos, runs, deploys] = await Promise.all([
    fetchData('https://github.com/users/' + user + '/contributions', true),
    fetchData('users/' + user + '/repos?type=owner&per_page=100'),
    fetchData(
      'repos/' + user + '/agent-uiEnhancer/actions/workflows/pages.yml/runs?branch=main&per_page=1',
    ),
    fetchData('repos/' + user + '/portfolio/deployments?environment=github-pages&per_page=1'),
  ])
  const repos = allRepos.filter((r) => r.visibility === 'public' && !r.private)
  const days = []
  for (const row of calendar.matchAll(
    /<td\b[^>]*data-date="([\d-]+)"[^>]*><\/td>\s*<tool-tip[^>]*>(No|[\d,]+) contributions? on /gi,
  )) {
    days.push([row[1], Number(row[2].replaceAll(',', '')) || 0])
  }
  const recent = days.sort(([a], [b]) => a.localeCompare(b)).slice(-365)
  if (recent.length !== 365 || !repos.length || allRepos.length === 100)
    throw Error('Review GitHub pagination or calendar format')
  const [status, jobs] = await Promise.all([
    fetchData('repos/' + user + '/portfolio/deployments/' + deploys[0].id + '/statuses'),
    fetchData('repos/' + user + '/agent-uiEnhancer/actions/runs/' + runs.workflow_runs[0].id + '/jobs'),
  ])
  const test = jobs.jobs.find((j) => j.name === 'test')
  if (!test?.conclusion || !status[0]?.state) throw Error('A workflow is still running')
  const languages = {}
  for (const r of repos)
    if (r.language && !r.fork) languages[r.language] = (languages[r.language] || 0) + 1
  const report = {
    updated: new Date().toISOString(),
    repositories: repos.length,
    languages,
    through: recent.at(-1)[0],
    contributions: recent.reduce((n, [, amount]) => n + amount, 0),
    daily: recent.slice(-84).map((d) => d[1]),
    tests: { state: test.conclusion, at: test.completed_at, run: runs.workflow_runs[0].id },
    deployment: { state: status[0].state, at: status[0].created_at },
  }
  await writeFile('src/content/engineering.json', JSON.stringify(report, null, 2) + '\n')
  console.log('Public GitHub snapshot', report.updated, report.contributions, 'contributions')
}
collect().catch((e) => {
  console.warn('Retaining the previous dated snapshot.', e.message)
  if (process.argv.includes('--strict')) process.exitCode = 1
})
