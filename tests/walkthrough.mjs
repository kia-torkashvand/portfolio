import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { preview } from 'vite'
import assert from 'node:assert/strict'
const server = await preview({ preview: { host: '127.0.0.1', port: 4281 } })
const url = server.resolvedUrls.local[0] + '?profile'
const browser = await chromium.launch({
  channel:
    process.env.CHROME_CHANNEL || (!existsSync(chromium.executablePath()) ? 'chrome' : undefined),
})
const errors = []
await mkdir('artifacts', { recursive: true })
async function test(mobile = false) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    hasTouch: mobile,
    isMobile: mobile,
    reducedMotion: mobile ? 'reduce' : 'no-preference',
  })
  page.setDefaultTimeout(10000)
  page.on('pageerror', (err) => errors.push(String(err)))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 200))
  })
  const cmd = (id) => page.locator('[data-do="' + id + '"]:visible').last()
  const click = async (id) => {
    await cmd(id).click()
  }
  const wait = (ms) => page.waitForTimeout(ms)
  const shot = (id) =>
    page.screenshot({ path: 'artifacts/' + (mobile ? 'mobile-' : '') + id + '.jpg', quality: 89 })
  const visit = async (id) => {
    await click('map')
    await click('go:' + id)
    await page.locator('#activity .panel').waitFor()
    const [x, y, z] = await page.evaluate(() => window.portfolioStats.pose)
    assert(Math.abs(x) < 10 && Math.abs(z) < 9 && y > 0 && y < 6, id + ' camera went out of bounds')
  }
  try {
    await page.goto(url)
    await page.waitForFunction(() => window.portfolioStats)
    await shot('start')
    assert.equal(await page.locator('#home .lead, #work, [data-do="work"]').count(), 0)
    const recipient = 'a.kia.torkashvand@gmail.com'
    const mailLink = '.socials a[href^="https://mail.google.com/"]'
    assert.equal(
      new URL(await page.locator(mailLink).first().getAttribute('href')).searchParams.get('to'),
      recipient,
    )
    await click('resume')
    await page.locator('.cv-head img').evaluate((img) => img.decode())
    assert.equal(await page.locator('.cv-head img').evaluate((img) => img.naturalWidth), 640)
    await shot('resume')
    assert.match(await page.locator('.cv').textContent(), /ISIRAN/)
    await click('close')
    if (mobile) {
      await click('fa')
      assert.equal(await page.locator('html').getAttribute('dir'), 'rtl')
      await shot('persian')
    }
    await click('enter')
    if (!mobile) await click('skip')
    await page.locator('.directions').waitFor()
    await wait(mobile ? 660 : 4200)
    const results = await page.evaluate(() => {
      const { frames, ...stats } = window.portfolioStats
      const s = frames.slice(3).sort((a, b) => a - b)
      const gl = document.querySelector('#world').getContext('webgl2')
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      const bytes = performance.getEntriesByType('resource').reduce((a, x) => a + x.encodedBodySize, 0)
      return {
        device: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
        bytes,
        ...stats,
        frames: s.length,
        p50: s[Math.floor(s.length * 0.5)],
        p95: s[Math.floor(s.length * 0.95)],
      }
    })
    console.log(mobile ? 'Touch viewport' : 'Desktop viewport', results)
    assert(results.frames > 4)
    await shot('loft')
    if (!mobile) {
      await page.mouse.move(430, 490)
      const angles = () => page.evaluate(() => window.portfolioStats.angles)
      const beforeLook = await angles()
      await page.mouse.move(510, 490, { steps: 6 })
      await wait(155)
      assert.deepEqual(await angles(), beforeLook, 'hovering should leave the camera still')
      await page.mouse.down()
      await page.mouse.move(590, 490, { steps: 6 })
      await wait(155)
      assert((await angles())[0] < beforeLook[0] - 0.04, 'dragging should rotate the camera')
      const beforeWarp = await angles()
      await page.mouse.move(13, 457)
      await wait(115)
      assert.deepEqual(await angles(), beforeWarp, 'ignore discontinuous mouse jumps')
      await page.mouse.up()
      await page.mouse.move(110, 460, { steps: 6 })
      await wait(115)
      assert.deepEqual(await angles(), beforeWarp, 'releasing the mouse should end rotation')
      await page.keyboard.press('f')
      await page.waitForFunction(() => document.pointerLockElement?.id === 'world')
      await wait(180)
      await page.mouse.move(210, 460, { steps: 6 })
      await wait(155)
      assert.notDeepEqual(await angles(), beforeWarp, 'F enables turning without dragging')
      await page.keyboard.press('f')
      await page.waitForFunction(() => !document.pointerLockElement)
      await page.mouse.wheel(0, 8)
      await wait(220)
      assert.equal(await page.locator('#activity .panel').count(), 0)
      const marker = page.locator('[data-do="go:desk"]').first()
      const before = await marker.boundingBox()
      await page.keyboard.down('w')
      await wait(380)
      await page.keyboard.up('w')
      await wait(250)
      assert.notDeepEqual(before, await marker.boundingBox())
      await page.mouse.wheel(0, 200)
      await page.locator('#activity .panel').waitFor()
      assert.match(await page.locator('#activity').innerText(), /red thread/i)
      await shot('board')
      await page.mouse.wheel(0, 120)
      await wait(1050)
      await shot('evidence')
      for (let i = 1; i < 7; i++) {
        await click('next')
        await wait(985)
        assert.match(await page.locator('.caseTag').innerText(), new RegExp('0' + (i + 1)))
      }
      await shot('identity')
      await click('resume')
      await click('close')
      await click('leave')
      await wait(750)
      await page.keyboard.press('Escape')
      await page.locator('dialog[open]').waitFor()
      await click('settings')
      await page.locator('#motion').uncheck()
      await page.locator('#quality').selectOption('low')
      await click('close')
    }
    await visit('library')
    await click('skill:React')
    await click('unlock')
    await click('skill:Docker')
    await click('skill:Linux')
    await click('unlock')
    await cmd('skill:Docker').waitFor()
    assert.equal(await cmd('seal').count(), 0)
    await click('skill:Docker')
    await wait(600)
    await shot('book')
    await click('unlock')
    await page.waitForFunction(() => localStorage.discoveries.includes('secret'))
    await cmd('seal').waitFor()
    await wait(400)
    await shot('night-shift')
    // Tap the first connection on the physical screen. Use both the number
    // shortcuts and the accessible controls to finish the training circuit.
    if (mobile) await page.touchscreen.tap(117, 157)
    else await page.mouse.click(324, 271)
    assert.match(await page.locator('#turns').innerText(), /^1 /)
    for (const n of [2, 3, 3, 4, 6, 6, 6, 7, 7, 8, 9]) {
      if (mobile) await click('rotate:' + (n - 1))
      else await page.keyboard.press('Digit' + n)
    }
    await cmd('again').waitFor()
    assert.equal(await page.evaluate(() => localStorage.signalBest), '12')
    assert.equal(await page.evaluate(() => localStorage.afterHours), '1')
    await wait(580)
    await shot('signal-restored')
    await click('map')
    await click('night')
    assert.equal(await page.evaluate(() => localStorage.afterHours), '0')
    await click('close')
    await click('again')
    assert.match(await page.locator('#turns').innerText(), /^0 /)
    await click('seal')
    await cmd('skill:React').waitFor()
    await click('skill:React')
    await click('unlock')
    await cmd('skill:Docker').waitFor()
    await click('leave')
    await wait(300)
    const exit = await page.evaluate(() => window.portfolioStats.pose)
    assert(exit[0] < -4.77 && exit[0] > -6.2, 'library must exit into aisle')
    await page.keyboard.down('a')
    await wait(380)
    await page.keyboard.up('a')
    await wait(140)
    assert(
      Math.abs((await page.evaluate(() => window.portfolioStats.pose))[2] - exit[2]) > 0.15,
      'walk after reading',
    )
    await visit('archive')
    const entries = [
      'UI Enhancer',
      'Moonlit',
      'Library Manager',
      'Mini Podcasts',
      'Glint',
      'Parallax',
      'Pato Restaurant',
      'Card Input',
    ]
    for (const [i, title] of entries.entries()) {
      if (i) await click('next')
      assert.equal(await page.locator('#activity h2').textContent(), title)
      const links = await page.locator('#activity a').evaluateAll((list) => list.map((a) => a.href))
      if (title === 'Moonlit') {
        assert.equal(links.length, 1)
        assert.match(links[0], /profile(-fa)?\.html#moonlit$/)
      } else assert(links.some((href) => href.startsWith('https://github.com/kia-torkashvand/')))
      if (title === 'Library Manager') {
        assert.equal(await page.locator('#activity img').getAttribute('src'), './media/site0.webp')
        await wait(520)
        await shot('archive')
      }
    }
    await click('next')
    assert.equal(await page.locator('#activity h2').textContent(), entries[0])
    await visit('desk')
    await wait(420)
    await shot('workstation')
    const lampLabel = await cmd('lamp').innerText()
    await click('lamp')
    assert.notEqual(lampLabel, await cmd('lamp').innerText())
    await click('lamp')
    await click('code')
    await page.locator('#source').fill('<h1>Rendered</h1>')
    await click('run')
    await page.frameLocator('.monitors iframe').getByText('Rendered').waitFor()
    await shot('editor')
    await click('terminal')
    await page.locator('#cmd').fill('whoami')
    await page.locator('#cmd').press('Enter')
    assert.match(await page.locator('#history').textContent(), /Full-Stack/)
    await click('desktop')
    await click('map')
    await click('report')
    await shot('report')
    assert.equal(await page.locator('dl.capture dd').count(), 4)
    assert.match(await page.locator('dl.capture dd').last().textContent(), /ms$/)
    assert.equal(await page.locator('dialog a[href$="#apartment"]').count(), 1)
    await click('close')
    await visit('piano')
    await click('note:0')
    await wait(450)
    await shot('piano')
    if (mobile) {
      const touch = await page.context().newCDPSession(page)
      const touchPoints = await Promise.all(
        [0, 4].map(async (i) => {
          const box = await cmd('note:' + i).boundingBox()
          return { x: box.x + box.width * 0.5, y: box.y + box.height * 0.8, id: i + 1 }
        }),
      )
      await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints })
      assert.equal(await page.locator('#pitch').textContent(), 'C4  E4')
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      assert.equal(await page.locator('.notes button.down').count(), 0)
      await touch.detach()
    }
    await page.keyboard.down('KeyA')
    await page.keyboard.down('KeyD')
    assert.equal(await page.locator('.notes button.down').count(), 2)
    assert.equal(await page.locator('#pitch').textContent(), 'C4  E4')
    await page.keyboard.up('KeyA')
    await page.keyboard.up('KeyD')
    await page.keyboard.down('Space')
    assert.equal(await cmd('sustain').getAttribute('aria-pressed'), 'true')
    await page.keyboard.up('Space')
    assert.equal(await cmd('sustain').getAttribute('aria-pressed'), 'false')
    await click('sustain')
    assert.equal(await cmd('sustain').getAttribute('aria-pressed'), 'true')
    await click('sustain')
    await click('octave:1')
    assert.match(await page.locator('#pitch').textContent(), /C5/)
    await click('ivories')
    await wait(650)
    await shot('piano-close')
    const viewport = page.viewportSize()
    await page.mouse.move(viewport.width * 0.37, viewport.height * (mobile ? 0.37 : 0.55))
    await page.mouse.down()
    const heldName = await page.locator('#pitch').textContent()
    assert.match(heldName, /^[A-G]♯?\d$/)
    await page.mouse.move(viewport.width * 0.51, viewport.height * (mobile ? 0.37 : 0.55), {
      steps: 10,
    })
    assert.notEqual(await page.locator('#pitch').textContent(), heldName)
    await page.mouse.up()
    assert.match(await page.locator('#pitch').textContent(), /C5/)
    await click('ivories')
    await wait(430)
    await visit('kitchen')
    assert.equal(await page.locator('.recipe button').count(), 0)
    const swipe = async (dir) => {
      if (!mobile) {
        await page.mouse.wheel(0, dir * 110)
        await wait(225)
        return
      }
      const cdp = await page.context().newCDPSession(page)
      for (const [type, y] of [
        ['touchStart', 332],
        ['touchMove', 332 - dir * 124],
        ['touchEnd', 0],
      ]) {
        await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: y ? [{ x: 149, y }] : [] })
      }
      await cdp.detach()
    }
    await swipe(1)
    await page.waitForSelector('[data-recipe="1"]')
    await swipe(-1)
    await page.waitForSelector('[data-recipe="0"]')
    for (let i = 1; i <= 6; i++) {
      await swipe(1)
      await page.waitForSelector('[data-recipe="' + i + '"]')
    }
    assert((await page.evaluate(() => localStorage.discoveries)).includes('alfredo'))
    await wait(500)
    await shot('cooking')
    await visit('contact')
    await wait(450)
    const sender = mobile ? 'آزمایش' : 'Taylor & Co'
    const body = mobile ? 'سلام علی‌کیا!\nتست + پیام' : 'Are you free to chat?\nProject A & B + C #42'
    await page.locator('#letter input').fill(sender)
    await page.locator('#letter textarea').fill(body)
    await wait(450)
    await shot('writing')
    const context = page.context()
    await context.route('https://mail.google.com/**', (route) =>
      route.fulfill({ status: 200, contentType: 'text/html', body: '<title>Compose test</title>' }),
    )
    const draftRequest = context.waitForEvent('request', {
      predicate: (req) => req.url().startsWith('https://mail.google.com/mail/'),
      timeout: 5000,
    })
    const newTab = context.waitForEvent('page', { timeout: 5000 })
    await page.locator('#letter button').click()
    const [request, tab] = await Promise.all([draftRequest, newTab])
    const draft = new URL(request.url()).searchParams
    assert.equal(draft.get('view'), 'cm')
    assert.equal(draft.get('fs'), '1')
    assert.equal(draft.get('to'), recipient)
    assert.equal(draft.get('su'), 'Portfolio — ' + sender)
    assert.equal(draft.get('body').replace(/\r\n/g, '\n'), body + '\n\n' + sender)
    await tab.waitForLoadState()
    assert.equal(await tab.title(), 'Compose test')
    await tab.close()
    await page.bringToFront()
    console.log('Verified Gmail compose fields in intercepted tab')
    await click('map')
    assert.equal(
      await page.locator('dialog [data-do="go:balcony"],dialog [data-do="go:scope"]').count(),
      0,
    )
    await click('close')
    await visit('awards')
    await wait(450)
    await shot('awards')
    await click('award:0')
    await wait(740)
    await shot('honors')
    await click('next')
    await wait(730)
    assert.equal(await page.locator('#activity a[href$="/MPM12"]').count(), 1)
    await click('next')
    await wait(700)
    await click('award:-1')
    await wait(750)
    assert.equal(await page.locator('.honors-list button').count(), 3)
    for (const id of ['bedroom', 'bath']) {
      await visit(id)
      await wait(450)
      await shot(id)
      const on = await cmd('lights').innerText()
      await click('lights')
      assert.notEqual(await cmd('lights').innerText(), on)
      await click('lights')
    }
    await visit('tv')
    await wait(450)
    await shot('lounge')
    for (const view of [1, 2, 0]) {
      await click('rig:' + view)
      await wait(470)
      if (view) await shot(view === 1 ? 'console' : 'controller')
    }
    for (const i of [0, 1, 2]) {
      if (i) await visit('tv')
      await click('movie:' + i)
      await wait(640)
      await page.locator('.cinema canvas').waitFor()
      if (!mobile) await shot('movie-' + i)
      await click('minimize')
    }
    await click('menu')
    await click('home')
    await cmd('enter').waitFor()
    await page.close()
  } catch (e) {
    await shot('failed')
    console.log(await page.locator('body').innerText())
    throw e
  }
}
try {
  await test()
  await test(true)
  assert.deepEqual(errors, [])
  console.log('Walkthrough tests passed.')
} finally {
  await browser.close()
  server.httpServer.close()
}
