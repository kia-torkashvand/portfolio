import snapshot from './engineering.json'
export { snapshot }
type Outcome = { state: string; at: string }
type Status = { time: number; deployment: Outcome; tests: Outcome & { run: number } }
const key = 'engineering-v1'
const usable = (o?: Outcome) => !!o && typeof o.state === 'string' && Number.isFinite(Date.parse(o.at))
function cached(): Status {
  try {
    const data = JSON.parse(localStorage.getItem(key) || 'null') as Status | null
    if (
      data &&
      data.time > Date.parse(snapshot.updated) &&
      usable(data.deployment) &&
      usable(data.tests) &&
      Number.isSafeInteger(data.tests.run)
    )
      return data
  } catch {
    /* Storage is optional. */
  }
  return { time: 0, deployment: snapshot.deployment, tests: snapshot.tests }
}
export let status = cached()
let pending: Promise<void> | undefined
let lastAttempt = 0
export const fresh = () => Date.now() - status.time < 30 * 60 * 1000
// Never block entry or the render loop. Fetch only when a visitor opens the laptop.
export function syncStatus() {
  if (fresh() || Date.now() - lastAttempt < 60000) return pending ?? Promise.resolve()
  lastAttempt = Date.now()
  const github = async (path: string) => {
    const r = await fetch('https://api.github.com/repos/kia-torkashvand/' + path, {
      signal: AbortSignal.timeout(6500),
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    })
    if (!r.ok) throw Error('GitHub status unavailable')
    return r.json()
  }
  pending = Promise.all([
    github('portfolio/deployments?environment=github-pages&per_page=1').then(async (ds) => {
      const [s] = await github('portfolio/deployments/' + Number(ds[0].id) + '/statuses')
      return { state: s.state, at: s.created_at }
    }),
    github('agent-uiEnhancer/actions/workflows/pages.yml/runs?branch=main&per_page=1').then(
      async (rs) => {
        const run = Number(rs.workflow_runs[0].id)
        const jobs = await github('agent-uiEnhancer/actions/runs/' + run + '/jobs')
        const j = jobs.jobs.find((job: { name: string }) => job.name === 'test')
        return { state: j.conclusion || j.status, at: j.completed_at || j.started_at, run }
      },
    ),
  ])
    .then(([deployment, tests]) => {
      if (!usable(deployment) || !usable(tests) || !Number.isSafeInteger(tests.run)) return
      status = { deployment, tests, time: Date.now() }
      localStorage.setItem(key, JSON.stringify(status))
    })
    .catch(() => {
      /* Keep showing the last dated results when offline or rate limited. */
    })
  return pending
}
export type Metrics = { calls: number; triangles: number; frames: number[] }
export function median(frames: number[]) {
  if (!frames.length) return 0
  const f = frames.slice().sort((a, b) => a - b),
    i = f.length >> 1
  return f.length % 2 ? f[i] : (f[i - 1] + f[i]) / 2
}
export const day = (date: string | number) => new Date(date).toISOString().slice(0, 10)
