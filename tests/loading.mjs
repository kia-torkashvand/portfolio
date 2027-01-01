import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import { preview } from 'vite'
import assert from 'node:assert/strict'

const server = await preview({ preview: { host: '127.0.0.1', port: 4291 } })
const url = server.resolvedUrls.local[0]
const browser = await chromium.launch({
  channel:
    process.env.CHROME_CHANNEL || (!existsSync(chromium.executablePath()) ? 'chrome' : undefined),
})
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } })
  const session = await page.context().newCDPSession(page)
  await session.send('Network.enable')
  await session.send('Network.setCacheDisabled', { cacheDisabled: true })
  await session.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 100,
    downloadThroughput: 5e6 / 8,
    uploadThroughput: 1e6 / 8,
  })
  let ready = false
  const late = [],
    audioDownloads = []
  await page.addInitScript(() => {
    window.decodedClips = 0
    const decode = AudioContext.prototype.decodeAudioData
    AudioContext.prototype.decodeAudioData = async function (...args) {
      const result = await decode.apply(this, args)
      window.decodedClips++
      return result
    }
  })
  page.on('request', (req) => {
    if (/\.(mp3|ogg|m4a)(\?|$)/i.test(req.url())) audioDownloads.push(req.url())
    if (ready && req.url().startsWith(url)) late.push(req.url())
  })
  await page.goto(url + '?profile', { waitUntil: 'domcontentloaded' })
  await page.locator('.enter').waitFor()
  assert.match(await page.locator('.enter').innerText(), /Enter Apartment/i)
  assert.equal(await page.locator('.recruiter').getAttribute('href'), './profile.html')
  assert.equal(
    await page.locator('.actions a[download]').getAttribute('href'),
    './Alikia-Torkashvand.pdf',
  )
  await page.click('[data-do="resume"]')
  await page.locator('.cv').waitFor()
  const resumeTime = await page.evaluate(() => performance.now())
  await page.click('[data-do="close"]')
  await page.click('.enter')
  await page.waitForFunction(() => window.portfolioStats)
  const roomTime = await page.evaluate(() => performance.now())
  console.log('Simulated 5 Mbps, 100 ms latency, cold cache', {
    resumeOpenMs: Math.round(resumeTime),
    entryMs: Math.round(roomTime),
  })
  ready = true
  await page.locator('.directions').waitFor()
  await page.locator('[data-do="map"]').click()
  await page.locator('dialog [data-do="go:archive"]').click()
  await page.getByRole('heading', { name: 'UI Enhancer' }).waitFor()
  await page.locator('[data-do=next]').click()
  await page.getByRole('heading', { name: 'Moonlit' }).waitFor()
  await page.locator('[data-do=next]').click()
  await page.locator('.preview').waitFor()
  await page.waitForTimeout(750)
  assert.deepEqual(late, [])
  assert.deepEqual(audioDownloads, [])
  assert(await page.evaluate(() => window.decodedClips >= 4))
  console.log('All four audio clips decoded with no media download requests.')
  console.log('No network requests during intro and archive visit.')
  await page.close()
  for (const [file, lang, width] of [
    ['profile.html', 'en', 1280],
    ['profile-fa.html', 'fa', 390],
  ]) {
    const reader = await browser.newPage({ javaScriptEnabled: false, viewport: { width, height: 844 } })
    const downloads = []
    reader.on('request', (request) => downloads.push(request.url()))
    await reader.goto(url + file)
    assert.equal(await reader.locator('article').count(), 5)
    assert.equal(await reader.locator('article details ol').count(), 5)
    assert.equal(await reader.locator('article .art img').count(), 5)
    assert.equal(await reader.locator('a[href*="case=engineering"]').count(), 1)
    for (const item of await reader.locator('article details').all())
      await item.evaluate((n) => (n.open = true))
    assert.equal(await reader.locator('#moonlit nav a').count(), 1)
    assert.equal(
      await reader.locator('#moonlit nav a').getAttribute('href'),
      './?visit=desk&lang=' + lang + '&case=moonlit',
    )
    assert.equal(await reader.locator('a[href*="github.com/kia-torkashvand/Moonlit" i]').count(), 0)
    assert.equal(await reader.locator('#agent-uiEnhancer nav a').count(), 3)
    assert.equal(await reader.locator('html').getAttribute('lang'), lang)
    assert.equal(
      await reader.locator('#apartment nav a[href="./?visit=piano&lang=' + lang + '"]').count(),
      1,
    )
    assert(await reader.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert(!downloads.some((s) => s.endsWith('.js') || s.includes('apartment.webp')))
    await reader.screenshot({ path: 'artifacts/reader-' + lang + '.jpg' })
    await reader.close()
  }
  console.log('English and Persian profiles work without JavaScript or the game.')
  const linked = await browser.newPage()
  await linked.goto(url + '?visit=piano&lang=fa')
  await linked.locator('#pitch').waitFor()
  assert.match(await linked.locator('#pitch').textContent(), /C4/)
  assert.equal(await linked.locator('html').getAttribute('dir'), 'rtl')
  await linked.close()
  console.log('Direct link to the piano opened the instrument.')
  const fallback = await browser.newPage()
  await fallback.addInitScript(() =>
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }),
  )
  await fallback.goto(url)
  await fallback.locator('.enter').filter({ hasText: 'Preview résumé' }).click()
  await fallback.locator('.cv').waitFor()
  assert.equal((await fallback.request.get(url + 'Alikia-Torkashvand.pdf')).status(), 200)
  assert.equal(
    (await fallback.request.get(url + 'alikia-torkashvand-resume.pdf'))
      .headers()
      ['content-type'].includes('application/pdf'),
    false,
  )
  console.log('WebGL fallback and public PDF checks passed.')
} finally {
  await browser.close()
  server.httpServer.close()
}
