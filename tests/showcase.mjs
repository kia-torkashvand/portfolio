import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import { mkdir, readFile } from 'node:fs/promises'
import { preview } from 'vite'
import assert from 'node:assert/strict'
const server = await preview({ preview: { host: '127.0.0.1', port: 4294 } })
const url = server.resolvedUrls.local[0]
const browser = await chromium.launch({
  channel:
    process.env.CHROME_CHANNEL || (!existsSync(chromium.executablePath()) ? 'chrome' : undefined),
})
await mkdir('artifacts', { recursive: true })

async function exercise(mobile) {
  const lang = mobile ? 'fa' : 'en'
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    hasTouch: mobile,
    isMobile: mobile,
    reducedMotion: mobile ? 'reduce' : 'no-preference',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const { deployment, tests } = JSON.parse(await readFile('src/content/engineering.json', 'utf8'))
  let requests = 0
  await page.route('https://api.github.com/**', (route) => {
    requests++
    if (!mobile) return route.abort()
    // Replay the dated public results as API responses, without a network dependency.
    const path = new URL(route.request().url()).pathname
    const json = path.endsWith('/deployments')
      ? [{ id: 1 }]
      : path.endsWith('/statuses')
        ? [{ state: deployment.state, created_at: deployment.at }]
        : path.endsWith('/runs')
          ? { workflow_runs: [{ id: tests.run }] }
          : { jobs: [{ name: 'test', conclusion: tests.state, completed_at: tests.at }] }
    return route.fulfill({ json })
  })
  const shot = (name) =>
    page.screenshot({ path: 'artifacts/' + lang + '-' + name + '.jpg', quality: 88 })
  const click = (selector) => page.locator(selector).click()
  const action = (id) => click('[data-do="' + id + '"]:visible')
  const tab = (i) => click('[data-tab="' + i + '"]')
  const project = (i) =>
    mobile
      ? page.locator('.picker select').selectOption(String(i))
      : click('[data-project="' + i + '"]')
  const checkLayout = async () => {
    const overflow = await page.evaluate(() =>
      Array.from(document.querySelectorAll('.workbench,.project-view,.telemetry,.panel'))
        .filter((n) => n.scrollWidth > n.clientWidth + 2)
        .map((n) => [n.className, n.scrollWidth, n.clientWidth]),
    )
    assert.deepEqual(overflow, [])
  }
  try {
    await page.goto(url + '?profile&visit=desk&case=agent-uiEnhancer&lang=' + lang)
    await page.locator('.checks .pass').waitFor()
    assert.equal(requests, 0)
    await checkLayout()
    await shot('checks')
    assert.equal(await page.locator('.checks .fail').count(), 1)
    await click('[data-sample="1"]')
    assert.equal(await page.locator('.checks .fail').count(), 2)
    await click('[data-sample="2"]')
    assert.equal(await page.locator('.checks .pass').count(), 2)
    await page.locator('.experiment textarea').fill('export const x=()=> <span {...props}/>')
    assert.equal(await page.locator('.checks .pass').count(), 1)
    await tab(0)
    await shot('cases')
    for (let i = 0; i < 5; i++) {
      await project(i)
      assert.equal(await page.locator('.overview').count(), 1)
      for (const img of await page.locator('.case-art img').all())
        assert(
          await img.evaluate(async (i) => {
            await i.decode()
            return i.naturalWidth > 0
          }),
        )
      await checkLayout()
      await tab(1)
      assert((await page.locator('.project-view ol li').count()) >= 3)
      await checkLayout()
      if (i === 2) await shot('architecture')
      await tab(2)
      if (i === 2) {
        await click('.apply')
        await click('.apply')
        assert.equal(await page.locator('li.on').count(), 3)
      } else if (i === 3) {
        for (const [q, n] of [
          ['Frankenstein', 1],
          ['shelley', 1],
          ['1818', 1],
          ['gothic', 2],
          ['qxyz', 0],
        ]) {
          await page.locator('.experiment input').fill(q)
          assert.equal(await page.locator('.records>div').count(), n)
        }
      } else if (i === 4) {
        assert.equal(await page.locator('.project-heading a').count(), 0)
        await click('[data-add="2"]')
        await click('[data-add="2"]')
        assert.equal(await page.locator('.records>div').count(), 3)
        await click('[data-up="2"]')
        assert.match(await page.locator('.records>div').nth(1).innerText(), /Window lights/)
      }
      await checkLayout()
    }
    await click('[data-mode="1"]')
    await page.locator('.telemetry').waitFor()
    await page.waitForTimeout(450)
    await shot('dashboard')
    await checkLayout()
    assert.equal(await page.locator('.heat i').count(), 84)
    assert.equal(await page.locator('[data-render] strong').count(), 4)
    assert.equal(await page.locator('[data-outcomes] a').count(), 2)
    assert.match(await page.locator('[data-outcomes]').innerText(), /20\d\d-\d\d-\d\d/)
    const seen = requests
    assert.equal(seen, mobile ? 4 : 2)
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('engineering-v1')))
    if (mobile) assert.deepEqual(saved.tests, tests)
    else assert.equal(saved, null)
    await click('[data-mode="0"]')
    await page.locator('.overview').waitFor()
    await click('[data-mode="1"]')
    await page.locator('.telemetry').waitFor()
    assert.equal(requests, seen)
    await page.keyboard.press('Escape')
    await page.locator('.desk-panel').waitFor()
    await page.waitForTimeout(850)
    await shot('desk')
    if (!mobile) {
      await page.mouse.click(830, 439)
      await page.locator('.telemetry').waitFor({ timeout: 5000 })
      await action('desktop')
      await page.waitForTimeout(750)
      await page.mouse.click(405, 335)
    } else await action('showcase')
    await page.locator('.overview').waitFor()
    await project(1)
    await tab(2)
    await click('.experiment [data-do="go:board"]')
    await page.locator('.career').waitFor()
    assert.equal(await page.locator('.career button').count(), 7)
    await shot('timeline')
    await action('clue:3')
    await page.waitForTimeout(1000)
    assert.equal(await page.locator('.thread button').count(), 7)
    await shot('marathon')
    await action('clue:4')
    if (!mobile)
      assert(
        (await page.locator('.evidence p').innerText()).includes(
          'Built full-stack software from scratch and support nationwide systems now in use.',
        ),
      )
    await checkLayout()
    assert.deepEqual(errors, [])
    console.log(lang, 'workstation, case demos, cached engineering data and timeline passed')
  } catch (e) {
    console.error(errors)
    await shot('failure')
    throw e
  } finally {
    await page.close()
  }
}
try {
  await exercise(false)
  await exercise(true)
} finally {
  await browser.close()
  server.httpServer.close()
}
