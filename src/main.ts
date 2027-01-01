import './base.css'
import './game.css'
import { profilePage, pdf, language, fa, t, title, places, label, type Place } from './content/profile'
import { action as b, arrow, icon, $, notify } from './ui/common'
import { renderReport } from './ui/renderReport'
import { socials, resume } from './ui/resume'
import { sound } from './audio/sound'
import { activities, progress, remember, nightSwitch } from './ui/activities'
import type { World } from './world/engine'

const home = $('#home'),
  header = $('#header'),
  play = $('#play'),
  canvas = $<HTMLCanvasElement>('#world'),
  modal = $<HTMLDialogElement>('#modal')
let game: World | undefined, act: ReturnType<typeof activities> | undefined
let inGame = false,
  loading = 4,
  waiting = false,
  failed = false,
  dialog = '',
  nav = 0,
  wheelAt = 0,
  wheelDistance = 0,
  wheelFired = false,
  quietUntil = 0,
  walkPointer = -1
const settings = {
  quality: localStorage.quality || 'auto',
  motion: localStorage.motion
    ? localStorage.motion === 'true'
    : !matchMedia('(prefers-reduced-motion: reduce)').matches,
  lightning: localStorage.flash !== 'false',
  speed: +(localStorage.speed || 1),
}
let config = settings
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Tehran',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
})
const close = () => b('close', icon('X'), 'round close', t('Close', 'بستن'))
const musicButton = () =>
  b(
    'sound',
    '<span class="wave">' +
      [6, 14, 21, 11, 16, 7]
        .map((h, j) => '<i style="--h:' + h + 'px;--d:-' + j * 0.17 + 's"></i>')
        .join('') +
      '</span><span class="sound-label">' +
      (sound.enabled ? t('Sound on', 'صدا روشن') : t('Sound off', 'صدا خاموش')) +
      '</span>',
    sound.enabled ? 'audible' : '',
    t('Toggle sound', 'تغییر صدا'),
  )
function top() {
  header.innerHTML = `<div class="brand">${b(inGame ? 'menu' : 'about', '<img src="./mark.svg" alt="AT">', '', inGame ? t('Menu', 'منو') : t('About Alikia', 'درباره علی‌کیا'))}${inGame ? b('map', icon('Compass', 18) + t('Room guide', 'راهنمای خانه'), 'plain guide') : ''}</div>
 <div class="tools">${!inGame ? b('resume', icon('FileText', 18), 'round', t('Preview résumé', 'پیش‌نمایش رزومه')) : ''}${musicButton()}<div class="locale">${b('en', 'EN', fa ? '' : 'sel', 'English')}${b('fa', 'فا', fa ? 'sel' : '', 'فارسی')}</div>${b(inGame ? 'menu' : 'settings', icon(inGame ? 'Menu' : 'Settings', 21), 'round', inGame ? t('Menu', 'منو') : t('Settings', 'تنظیمات'))}</div>`
}
function updateClock() {
  const el = $('time')
  if (el && !inGame) el.textContent = clock.format(new Date())
}
setInterval(updateClock, 1000)
function entryText() {
  return (
    (failed
      ? t('Preview résumé', 'پیش‌نمایش رزومه')
      : waiting && loading < 100
        ? t('Preparing', 'آماده‌سازی') + ' ' + loading + '%'
        : t('Enter Apartment', 'ورود به خانه')) + arrow()
  )
}
function render() {
  language(fa)
  top()
  home.innerHTML = `<canvas id="drizzle"></canvas><section class="intro">
 <div class="eyebrow">${title()}</div>
 <h1>${t('Alikia<br>Torkashvand', 'علی‌کیا<br>ترکاشوند')}</h1>
 <div class="actions">${b('enter', entryText(), 'primary enter')}<a class="plain recruiter" href="${profilePage()}">${t('View Portfolio', 'مشاهده نمونه‌کارها')}${icon('ExternalLink', 16)}</a><a class="text-btn" download href="${pdf}">${icon('Download', 18)}${t('Download Résumé', 'دانلود رزومه')}</a></div>
 </section><footer>${socials()}<div class="time">${icon('CloudRain', 19)}<span>${t('Tehran, Iran', 'تهران، ایران')}</span><time></time></div></footer>`
  updateClock()
  if (inGame) hud()
}
function bar(n: number) {
  loading = n
  if (waiting) {
    const el = $('.enter')
    el.innerHTML = entryText()
    el.style.setProperty('--done', n + '%')
    el.classList.add('preparing')
  }
}
function rain() {
  const canvas = $<HTMLCanvasElement>('#drizzle')
  if (!canvas || inGame || document.hidden || !config.motion) return
  const w = innerWidth,
    h = innerHeight
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }
  const ctx = canvas.getContext('2d')!,
    ratio = Math.max(w / 1672, h / 941),
    left = (w - 1672 * ratio) * (w / h < 0.8 ? 0.72 : fa ? 1 : 0.5)
  ctx.clearRect(0, 0, w, h)
  ctx.save()
  ctx.translate(left, (h - 941 * ratio) / 2)
  ctx.scale(ratio, ratio)
  ctx.beginPath()
  ctx.moveTo(683, 0)
  ctx.lineTo(1370, 0)
  ctx.lineTo(1370, 387)
  ctx.lineTo(1080, 400)
  ctx.lineTo(1080, 517)
  ctx.lineTo(720, 517)
  ctx.lineTo(720, 362)
  ctx.lineTo(683, 362)
  ctx.clip()
  const now = performance.now() / 1000
  for (let j = 0; j < 210; j++) {
    const x = 675 + ((j * 127.7) % 710),
      y = (j * 127 + now * (j % 6 ? 39 + (j % 31) : 335)) % 562
    ctx.fillStyle = 'rgba(195,232,255,' + (0.05 + 0.13 * Math.abs(Math.sin(now * 0.7 + j))) + ')'
    ctx.fillRect(x, y, 0.75, j % 6 ? 4 : 23)
  }
  ctx.restore()
}
setInterval(rain, 50)
function soundSync() {
  const el = $('[data-do=sound]')
  if (el) el.outerHTML = musicButton()
}
function enter(skip = false) {
  if (failed) {
    openDialog('resume')
    return
  }
  if (!game) {
    waiting = true
    bar(loading)
    return
  }
  $('.enter').classList.remove('preparing')
  quietUntil = performance.now() + 700
  waiting = false
  inGame = true
  home.hidden = true
  play.hidden = false
  document.body.classList.add('in-game')
  sound.resume()
  nav = -1
  game.start(skip, () => {
    hud()
  })
  top()
  if (game.intro) {
    header.hidden = true
    play.innerHTML = `<div class="opening"><p>${t('I’m Alikia, a full-stack developer in Tehran.', 'من علی‌کیا هستم، توسعه‌دهنده فول‌استک در تهران.')}</p><p>${t('This is where I write code, play piano and make pasta by hand.', 'اینجا کد می‌نویسم، پیانو می‌زنم و پاستای دست‌ساز درست می‌کنم.')}</p>${b('skip', t('Skip', 'رد کردن') + icon('SkipForward', 16), 'plain')}</div>`
  }
}
function hud() {
  if (!game) return
  header.hidden = false
  top()
  play.innerHTML = `<div id="pins"></div>${localStorage.explored ? '' : '<div class="onboard">' + (matchMedia('(pointer:coarse)').matches ? t('Drag to look around or tap a gold diamond.', 'برای نگاه کردن بکش یا یک نشان طلایی را انتخاب کن.') : t('Click and drag to look around. Press F for continuous turning.', 'برای نگاه کردن کلیک کن و ماوس را بکش. برای چرخش پیوسته F را بزن.')) + '</div>'}<span class="reticle"></span><div id="activity"></div>
 <div class="directions"><div class="desktop">${b('controls', '<kbd>W A S D</kbd>' + t('Move', 'حرکت'))}${b('look', icon('Mouse', 17) + t('F · Lock mouse', 'F · قفل ماوس'))}${b('tour', icon('Move', 17) + t('Scroll to tour', 'اسکرول برای گردش'))}${b('controls', '<kbd>E</kbd>' + t('Inspect', 'بررسی'))}</div>
 <div id="stick"><i></i></div><div class="touch">${b('tour', t('Next stop', 'ایستگاه بعد') + arrow(), 'plain')}${b('controls', '?', 'round')}</div></div>
 ${b('leave', icon('ArrowLeft', 17) + t('Back to room', 'بازگشت به خانه'), 'plain back')}`
  game.markers.clear()
  for (const id of places) {
    const container = $('#pins')
    container.insertAdjacentHTML(
      'beforeend',
      b('go:' + id, '<i></i><span>' + label(id) + '</span>', 'pin', label(id)),
    )
    const pin = container.lastElementChild as HTMLElement
    pin.hidden = true
    game.markers.set(id, pin)
  }
  play.className = game.here ? 'focus' : ''
  if (game.here) act!.start(game.here)
}
function visit(id: Place) {
  if (!game || !inGame) return
  if (document.pointerLockElement) document.exitPointerLock()
  localStorage.explored = '1'
  $('.onboard')?.remove()
  game.clear()
  act?.reset()
  nav = places.indexOf(id)
  play.className = 'focus'
  remember(id)
  game.locate(id, game.here ? 1170 : 970, () => {
    if (game?.here === id) act?.start(id)
  })
}
function leave() {
  if (!game) return
  game.clear()
  act?.reset()
  quietUntil = performance.now() + 750
  game.leave()
  play.className = ''
}
function tour(dir = 1) {
  if (!game || game.busy || game.intro) return
  if (game.here) {
    if (['kitchen', 'library', 'board', 'archive', 'awards'].includes(game.here)) {
      act?.advance(dir)
      return
    }
    if (
      $('#source,#cmd,#letter,.cinema,.workbench') ||
      document.activeElement?.matches('textarea,input')
    )
      return
  }
  nav = (nav + dir + places.length - 1) % (places.length - 1)
  visit(places[nav])
}
function guide() {
  return `<h2>${t('Room guide', 'راهنمای خانه')}</h2>
 <p>${t('Jump to a room or follow the gold markers.', 'یک بخش را انتخاب کن یا نشان‌های طلایی را دنبال کن.')}</p>
 <div class="grid">${places.map((id) => b('go:' + id, '<span>' + (id === 'secret' && !act?.hasKey() ? icon('Lock', 15) + ' ' + t('Secret', 'راز') : label(id)) + '</span>' + (progress.has(id) ? icon('Check', 15) : arrow()), 'plain')).join('')}</div>
 ${nightSwitch()}${b('report', icon('Monitor') + t('How it runs', 'روش اجرا'), 'hint')}<div class="line">${b('controls', icon('Gamepad2') + t('Controls', 'کنترل‌ها'), 'plain')}${b('resume', icon('FileText') + t('Résumé', 'رزومه'), 'plain')}</div>`
}
function controls() {
  return `<h2>${t('Controls', 'کنترل‌ها')}</h2><p>${t('Click and drag to look around. Click a gold diamond to travel to an object, or aim at one and press E.', 'برای نگاه کردن کلیک کن و ماوس را بکش. برای رفتن به یک شیء، نشان طلایی را بزن یا به آن نگاه کن و E را فشار بده.')}</p>
 ${[
   ['W A S D', t('Walk · Hold Shift to run', 'حرکت · دویدن با شیفت')],
   ['↑ ↓ ← →', t('Look around', 'نگاه کردن')],
   ['F', t('Lock mouse for free look', 'نگاه آزاد با ماوس')],
   ['E', t('Inspect an object', 'بررسی اشیا')],
   [t('Scroll', 'اسکرول'), t('Visit stops · Browse clues and books', 'گردش در خانه و بررسی سرنخ‌ها')],
   ['M', t('Room guide', 'راهنمای خانه')],
   ['Esc', t('Release mouse · Go back · Menu', 'رها کردن ماوس · برگشت · منو')],
 ]
   .map((a) => '<div class="row"><kbd>' + a[0] + '</kbd>' + a[1] + '</div>')
   .join('')}
 <p>${t('On touchscreens use the left thumbstick to move, drag to look and tap a marker to investigate.', 'در نمایشگر لمسی، با دسته سمت چپ حرکت کن، برای نگاه کردن بکش و روی نشانه‌ها بزن.')}</p>`
}
function options() {
  return `<h2>${t('Settings', 'تنظیمات')}</h2>
 <label class="row">${t('Graphics', 'گرافیک')}<select id="quality">${['auto', 'low', 'medium', 'high'].map((s, i) => '<option value="' + s + '" ' + (s === config.quality ? 'selected' : '') + '>' + t(['Adaptive', 'Low', 'Medium', 'High'][i], ['خودکار', 'کم', 'متوسط', 'زیاد'][i]) + '</option>').join('')}</select></label>
 <label class="row">${t('Camera motion', 'حرکت دوربین')}<input id="motion" type="checkbox" ${config.motion ? 'checked' : ''}></label>
 <label class="row">${t('Distant lightning', 'آذرخش دوردست')}<input id="flash" type="checkbox" ${config.lightning ? 'checked' : ''}></label>
 <label class="row">${t('Look sensitivity', 'حساسیت ماوس')}<input id="speed" type="range" value="${config.speed}" min=".3" max="2" step=".1"></label>
 <label class="row">${t('Sound', 'صدا')}<input id="audio" type="checkbox" ${sound.enabled ? 'checked' : ''}></label>
 <label class="row">${t('Volume', 'بلندی صدا')}<input id="volume" type="range" value="${sound.level}" min="0" max="1" step=".01"></label>
 <div class="line">${b('controls', icon('Gamepad2') + t('Controls', 'کنترل‌ها'), 'plain')}${b('full', icon('Expand') + t('Fullscreen', 'تمام صفحه'), 'plain')}</div>`
}
function openDialog(key: string) {
  dialog = key
  act?.release()
  if (document.pointerLockElement) document.exitPointerLock()
  game?.pause(true)
  let content =
    key === 'resume' || key === 'about'
      ? resume()
      : key === 'controls'
        ? controls()
        : key === 'settings'
          ? options()
          : key === 'report' && game
            ? renderReport(game, canvas)
            : key === 'map'
              ? guide()
              : key === 'contact'
                ? ''
                : `<h2>${t('Pause', 'توقف')}</h2><div class="menu">${[
                    ['close', t('Resume exploration', 'ادامه گردش')],
                    ['map', t('Room guide', 'راهنمای خانه')],
                    ['controls', t('Controls', 'کنترل‌ها')],
                    ['settings', t('Settings', 'تنظیمات')],
                    ['resume', t('View résumé', 'مشاهده رزومه')],
                    ['contact', t('Write to me', 'پیام به من')],
                    ['home', t('Main screen', 'صفحه اصلی')],
                  ]
                    .map(([s, title]) => b(s, title + arrow(), 'plain'))
                    .join('')}</div>`
  modal.innerHTML = close() + content
  if (key === 'contact') {
    if (inGame) {
      shut()
      visit('contact')
      return
    }
    modal.innerHTML = close() + '<h2>' + t('Contact', 'ارتباط') + '</h2>' + socials()
  }
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
}
function shut() {
  dialog = ''
  modal.close()
  game?.pause(false)
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
}
modal.oncancel = (e) => {
  e.preventDefault()
  shut()
}
modal.oninput = (e) => {
  const target = e.target as HTMLInputElement
  switch (target.id) {
    case 'quality':
      config.quality = localStorage.quality = target.value
      game?.resize()
      break
    case 'motion':
      config.motion = target.checked
      localStorage.motion = String(config.motion)
      break
    case 'flash':
      config.lightning = target.checked
      localStorage.flash = String(config.lightning)
      break
    case 'speed':
      config.speed = +target.value
      localStorage.speed = target.value
      break
    case 'audio':
      sound.toggle(target.checked)
      soundSync()
      break
    case 'volume':
      sound.volume(+target.value)
      break
  }
}
function lock() {
  if (game?.here || !inGame) return
  if (document.pointerLockElement) {
    document.exitPointerLock()
    return
  }
  try {
    canvas
      .requestPointerLock()
      ?.catch(() =>
        notify(
          t(
            'Click and drag or use the arrow keys',
            'کلیک کن و ماوس را بکش یا از کلیدهای جهت استفاده کن',
          ),
        ),
      )
  } catch {
    notify(
      t('Click and drag or use the arrow keys', 'کلیک کن و ماوس را بکش یا از کلیدهای جهت استفاده کن'),
    )
  }
}
document.addEventListener('click', (e) => {
  const target = e.target as HTMLElement
  if (target === modal) {
    const r = modal.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) shut()
    return
  }
  const command = target.closest<HTMLElement>('[data-do]')?.dataset.do
  if (!command) return
  const [id, arg] = command.split(':')
  sound.resume()
  if (id !== 'note') sound.click()
  if (['en', 'fa'].includes(id)) {
    if (fa === (id === 'fa')) return
    language(id === 'fa')
    render()
    return
  }
  if (['resume', 'about', 'settings', 'controls', 'map', 'report', 'menu', 'contact'].includes(id)) {
    openDialog(id)
    return
  }
  switch (id) {
    case 'enter':
      enter()
      break
    case 'close':
      shut()
      break
    case 'home':
      shut()
      act?.reset()
      game?.stop()
      sound.film('')
      sound.recording('')
      inGame = false
      document.body.classList.remove('in-game')
      play.hidden = true
      home.hidden = false
      play.innerHTML = ''
      render()
      break
    case 'skip':
      game?.skip()
      break
    case 'leave':
    case 'minimize':
      leave()
      break
    case 'tour':
      tour()
      break
    case 'go':
      if (modal.open) shut()
      if (arg === 'secret' && !act?.hasKey()) {
        notify(t('Look for a book about containers.', 'کتابی درباره کانتینرها پیدا کن.'))
        visit('library')
      } else {
        visit(arg as Place)
      }
      break
    case 'sound':
      sound.toggle()
      soundSync()
      break
    case 'look':
      lock()
      break
    case 'full':
      if (document.fullscreenElement) void document.exitFullscreen()
      else document.documentElement.requestFullscreen?.().catch(() => {})
      break
    default:
      act?.handle(id, arg)
      if (['movie', 'note', 'track'].includes(id)) soundSync()
  }
})
document.addEventListener('pointerlockchange', () => {
  const el = $('[data-do="look"]')
  if (el)
    el.innerHTML =
      icon('Mouse', 17) +
      (document.pointerLockElement
        ? t('Esc to release', 'خروج با Esc')
        : t('F · Lock mouse', 'F · قفل ماوس'))
})
document.addEventListener('keydown', (e) => {
  if (modal.open || !inGame || !game) return
  if (game.intro) {
    if (e.code === 'Space' || e.key === 'Escape') game.skip()
    return
  }
  if (e.key === 'Escape') {
    e.preventDefault()
    if (e.repeat) return
    if ($('#activity .workbench')) act?.handle('desktop', '')
    else if (game.here) leave()
    else if (!document.pointerLockElement) openDialog('menu')
    return
  }
  if (game.here) {
    act?.keydown(e)
    if (game.here === 'piano') soundSync()
    return
  }
  if (e.code === 'KeyF' && !e.repeat) lock()
  if (e.code === 'KeyH' || e.code === 'KeyM') {
    openDialog('map')
    return
  }
  if (e.code === 'KeyE' && !e.repeat) {
    if (game.focus) visit(game.focus as Place)
    else notify(t('Aim at a gold marker or click it.', 'به نشان طلایی نگاه کن یا آن را بزن.'))
  }
  if (e.code === 'Space' && document.activeElement === document.body) {
    e.preventDefault()
    if (!e.repeat) tour()
    return
  }
  if (/^(Arrow(Left|Right|Up|Down)|Key[WASD]|ShiftLeft)$/.test(e.code)) game.held.add(e.code)
})
window.addEventListener('keyup', (e) => game?.held.delete(e.code))
window.addEventListener(
  'wheel',
  (e) => {
    if (
      !inGame ||
      modal.open ||
      !game ||
      game.intro ||
      e.ctrlKey ||
      Math.abs(e.deltaX) > Math.abs(e.deltaY)
    )
      return
    const now = performance.now()
    const d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1)
    if (now - wheelAt > 150 || d * wheelDistance < 0) {
      wheelDistance = 0
      wheelFired = false
    }
    wheelAt = now
    wheelDistance += d
    const browsing = ['board', 'archive', 'library', 'kitchen', 'awards'].includes(game.here || '')
    const target = (e.target as HTMLElement).closest('textarea,input,.os,.cinema,.panel,.workbench')
    if (
      target &&
      (!browsing ||
        (target.scrollHeight > target.clientHeight + 1 &&
          ((d > 0 && target.scrollTop + target.clientHeight < target.scrollHeight - 1) ||
            (d < 0 && target.scrollTop > 0))))
    )
      return
    if (wheelFired || game.busy || now < quietUntil || game.held.size || Math.abs(wheelDistance) < 42)
      return
    wheelFired = true
    if (!game.here || browsing) tour(Math.sign(d))
  },
  { passive: true },
)
let drag: null | { id: number; x: number; y: number; startX: number; startY: number } = null
play.onpointerdown = (e) => {
  if (!game || game.intro || (e.pointerType === 'mouse' && e.button !== 0)) return
  const el = e.target as HTMLElement
  if (el.closest('#stick')) {
    walkPointer = e.pointerId
    play.setPointerCapture(e.pointerId)
    return
  }
  if (el.closest('button, a, input, .panel:not(.recipe), .os, .cinema, .workbench')) return
  if (game.here === 'piano') {
    if (act?.pianoSurface(e)) {
      play.setPointerCapture(e.pointerId)
      e.preventDefault()
    }
    return
  }
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY }
  play.setPointerCapture(e.pointerId)
}
// Ignore cursor warps from pointer lock, tab switches and context menu restoration.
let ignoreLookUntil = 0
const resetLook = () => {
  ignoreLookUntil = performance.now() + 110
  drag = null
  walkPointer = -1
}
document.addEventListener('pointerlockchange', resetLook)
window.addEventListener('blur', resetLook)
window.addEventListener('focus', resetLook)
function mouseLook(e: MouseEvent, gain: number) {
  const size = Math.hypot(e.movementX, e.movementY)
  if (!size || size > 190 || performance.now() < ignoreLookUntil) return
  const scale = Math.min(1, 52 / size) * gain
  game?.look(e.movementX * scale, e.movementY * scale)
}
document.addEventListener('mousemove', (e) => {
  if (!inGame || !game || modal.open) return
  if (document.pointerLockElement === canvas) mouseLook(e, 1)
  if (game.here === 'desk') {
    const m = game.model.desk.mouse.position
    m.x = 2.895 + (e.clientX / innerWidth - 0.5) * 0.22
    m.z = -4.327 + (e.clientY / innerHeight - 0.5) * 0.126
  }
})
canvas.onmousedown = () => {
  if (game?.focus && document.pointerLockElement) visit(game.focus as Place)
}
play.onpointermove = (e) => {
  if (!game) return
  if (game.here === 'piano' && act?.pianoSurface(e)) return
  if (e.pointerId === walkPointer) {
    const el = $('#stick'),
      r = el.getBoundingClientRect()
    game.pad.x = Math.max(-1, Math.min(1, (e.clientX - r.x - r.width * 0.5) / 33))
    game.pad.y = Math.max(-1, Math.min(1, (e.clientY - r.y - r.height * 0.5) / 33))
    $('#stick i').style.transform = 'translate(' + game.pad.x * 24 + 'px,' + game.pad.y * 24 + 'px)'
    return
  }
  if (drag && drag.id === e.pointerId) {
    if (e.pointerType === 'mouse') {
      if (e.buttons & 1 && !document.pointerLockElement) mouseLook(e, 1.5)
    } else game.look((e.clientX - drag.x) * 1.5, (e.clientY - drag.y) * 1.5)
    drag.x = e.clientX
    drag.y = e.clientY
  }
}
play.onlostpointercapture = (e) => {
  act?.pianoSurface(e)
}
play.onpointercancel = play.onpointerup = (e) => {
  if (act?.pianoSurface(e)) return
  if (e.pointerId === walkPointer) {
    walkPointer = -1
    game?.clear()
    if ($('#stick i')) $('#stick i').style.transform = ''
    return
  }
  if (drag && e.pointerId === drag.id) {
    const dx = e.clientX - drag.startX,
      dy = e.clientY - drag.startY
    if (e.type === 'pointercancel') {
      drag = null
      return
    }
    if (game?.here === 'kitchen' && Math.abs(dy) > 42) act?.advance(-Math.sign(dy))
    else if (Math.hypot(dx, dy) < 6 && game?.here) {
      act?.click(e.clientX, e.clientY)
      soundSync()
    } else if (game?.here && Math.abs(dx) > 78) act?.advance(-Math.sign(dx))
    drag = null
  }
}
const entry = new URLSearchParams(location.search)
if (entry.get('lang') === 'fa' || entry.get('lang') === 'en') language(entry.get('lang') === 'fa')
render()
const entryStop = entry.get('visit') as Place | null
async function prepare() {
  try {
    if (!window.WebGL2RenderingContext) throw new Error('WebGL 2 unavailable')
    const audio = sound.prepare().catch(() => undefined)
    const engine = await import('./world/engine')
    Object.assign(engine.preferences, settings)
    config = engine.preferences
    bar(19)
    const grabs = Array.from({ length: 5 }, (_, n) => {
      const image = new Image()
      image.src = './media/site' + n + '.webp'
      return image
    })
    const cases = ['ui', 'room', 'pod', 'discover'].map((id) => {
      const image = new Image()
      image.src = './media/case-' + id + '.webp'
      return image
    })
    const previews = Promise.allSettled([...grabs, ...cases].map((image) => image.decode()))
    const typefaces = Promise.allSettled([
      document.fonts.load('500 32px Vazir', 'تهران'),
      document.fonts.load('500 32px Cormorant', 'Tehran'),
    ])
    const [world] = await Promise.all([
      engine.loadWorld(canvas, bar, grabs),
      audio,
      previews,
      typefaces,
    ])
    game = world
    act = activities(game, visit, openDialog, grabs, soundSync)
    if (import.meta.env.DEV || new URLSearchParams(location.search).has('profile'))
      Object.assign(window, { portfolioStats: world.stats })
    canvas.addEventListener('webglcontextlost', () => {
      act?.reset()
      game?.stop()
      failed = true
      inGame = false
      document.body.classList.remove('in-game')
      home.hidden = false
      play.hidden = true
      header.hidden = false
      render()
      openDialog('resume')
    })
    bar(100)
    if (
      !inGame &&
      !waiting &&
      !modal.open &&
      entryStop &&
      places.includes(entryStop) &&
      entryStop !== 'secret'
    ) {
      enter(true)
      visit(entryStop)
    } else if (waiting && !modal.open) enter()
    else if (waiting) {
      waiting = false
      $('.enter').classList.remove('preparing')
      $('.enter').innerHTML = entryText()
    }
  } catch (e) {
    console.error('3D environment unavailable', e)
    failed = true
    $('.enter').innerHTML = entryText()
    if (waiting) openDialog('resume')
  }
}
requestAnimationFrame(() => requestAnimationFrame(prepare))
