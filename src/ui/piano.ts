import { sound } from '../audio/sound'
import { t, tracks } from '../content/profile'
import type { World } from '../world/engine'
import { action as button, icon, escapeHTML, $ } from './common'

const keys = 'awsedftgyhujkolp;'
const nameOf = (n: number) =>
  ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'][(n + 9) % 12] +
  Math.floor((n + 9) / 12)
const code = (e: KeyboardEvent) =>
  e.code === 'Semicolon'
    ? ';'
    : e.code?.startsWith('Key')
      ? e.code.slice(3).toLowerCase()
      : e.key.toLowerCase()
export function instrument(world: World, onSound: () => void) {
  let base = 39,
    close = false,
    latched = false,
    pedal = false
  const held = new Map<string, number>(),
    voices = new Map<number, () => void>()
  const label = () => t('Sustain', 'پدال')
  function panel() {
    const phrase = matchMedia('(pointer:coarse)').matches
      ? t(
          'Hold keys to play. Tap several together for chords.',
          'کلیدها را نگه دار. چند کلید را با هم لمس کن تا آکورد بنوازی.',
        )
      : t(
          'Play with A–K and the black keys above. Hold Space to sustain.',
          'با کلیدهای A تا K و ردیف بالای آن بنواز. فاصله را برای پدال نگه دار.',
        )
    return (
      '<h2>' +
      t('At the keys', 'پشت پیانو') +
      '</h2><p>' +
      phrase +
      '</p>' +
      '<div class="register" dir="ltr">' +
      button('octave:-1', '−', '', t('Octave down', 'یک اکتاو پایین')) +
      '<output id="pitch"></output>' +
      button('octave:1', '+', '', t('Octave up', 'یک اکتاو بالا')) +
      button('sustain', label(), 'plain') +
      '</div>' +
      '<div class="notes" dir="ltr">' +
      [...keys]
        .map((s, i) =>
          button(
            'note:' + i,
            s.toUpperCase(),
            [1, 3, 6, 8, 10, 13, 15].includes(i) ? 'ebony' : 'ivory',
          ),
        )
        .join('') +
      '</div>' +
      button(
        'ivories',
        icon(close ? 'Minimize' : 'Maximize', 15) +
          (close ? t('Full piano', 'نمای پیانو') : t('Closer view', 'نمای نزدیک')),
        'hint',
      ) +
      tracks
        .map((s, i) =>
          button(
            'track:' + i,
            (s === sound.music ? icon('Pause') : icon('Play')) + escapeHTML(s.replace(/\.[^.]+$/, '')),
            'plain',
          ),
        )
        .join('')
    )
  }
  function surface(e: PointerEvent) {
    const id = 'surface' + e.pointerId
    const initial = e.type === 'pointerdown'
    if (!initial && !held.has(id)) return false
    if (e.type === 'pointerup' || e.type === 'pointercancel' || e.type === 'lostpointercapture') {
      up(id)
      return true
    }
    const note = world.pick(e.clientX, e.clientY)
    if (typeof note === 'number' && held.get(id) !== note) {
      up(id)
      down(id, note)
    } else if (typeof note !== 'number' && !initial) {
      up(id)
      // Keep tracking across the thin gaps between neighboring keys.
      held.set(id, -1)
    }
    return held.has(id)
  }
  function feedback() {
    const el = $('#pitch')
    if (!el) return
    const down = new Set([...held.values()].filter((n) => n >= 0))
    el.textContent = down.size
      ? [...down]
          .sort((a, b) => a - b)
          .map(nameOf)
          .join('  ')
      : nameOf(base) + ' – ' + nameOf(base + keys.length - 1)
    document.querySelectorAll<HTMLButtonElement>('.notes button').forEach((el, i) => {
      el.classList.toggle('down', down.has(base + i))
      el.setAttribute('aria-label', nameOf(base + i) + ' · ' + keys[i].toUpperCase())
    })
    $('[data-do="sustain"]').setAttribute('aria-pressed', String(latched || pedal))
    $<HTMLButtonElement>('[data-do="octave:-1"]').disabled = base < 12
    $<HTMLButtonElement>('[data-do="octave:1"]').disabled = base + keys.length + 12 > 88
  }
  function bind() {
    feedback()
    // Mouse clicks leave Space free for the pedal. Tab navigation keeps normal button semantics.
    document.querySelectorAll<HTMLButtonElement>('.instrument button').forEach((button) => {
      button.onmousedown = (e) => e.preventDefault()
    })
    document.querySelectorAll<HTMLButtonElement>('.notes button').forEach((el, i) => {
      el.onpointerdown = (e) => {
        if (e.button !== 0) return
        e.preventDefault()
        el.setPointerCapture(e.pointerId)
        down('pointer' + e.pointerId, base + i)
      }
      el.onlostpointercapture = (e) => up('pointer' + e.pointerId)
      el.onpointerup = el.onpointercancel = (e) => up('pointer' + e.pointerId)
      // Keyboard and assistive activation arrive as detail-zero clicks.
      el.onclick = (e) => {
        if (e.detail) e.stopPropagation()
      }
    })
  }
  function up(id: string) {
    const n = held.get(id)
    if (n === undefined) return
    held.delete(id)
    if (n >= 0 && ![...held.values()].includes(n)) {
      world.playKey(n, false)
      if (!latched && !pedal) {
        voices.get(n)?.()
        voices.delete(n)
      }
    }
    feedback()
  }
  function down(id: string, n: number) {
    if (held.has(id) || n < 0 || n >= 88) return
    if (!sound.enabled) {
      sound.toggle(true)
      onSound()
    }
    sound.resume()
    voices.get(n)?.()
    voices.set(n, sound.pianoKey(n))
    held.set(id, n)
    world.playKey(n, true)
    feedback()
  }
  let pulse = 0
  function tap(n: number) {
    const id = 'tap' + pulse++
    down(id, n)
    setTimeout(() => up(id), 258)
  }
  function damp() {
    if (!latched && !pedal) {
      const down = new Set(held.values())
      for (const [n, stop] of voices)
        if (!down.has(n)) {
          stop()
          voices.delete(n)
        }
    }
    feedback()
  }
  function release() {
    pedal = latched = false
    for (const id of [...held.keys()]) up(id)
    damp()
  }
  function handle(action: string, i: number) {
    if (action === 'note') tap(base + i)
    if (action === 'sustain') {
      latched = !latched
      damp()
    }
    if (action === 'octave') {
      const n = base + 12 * i
      if (n >= 0 && n + keys.length <= 88) {
        release()
        base = n
        feedback()
      }
    }
    if (action === 'ivories') {
      close = !close
      world.pianoView(close)
    }
  }
  function keydown(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.code === 'Space' && !(e.target as HTMLElement).closest('button')) {
      e.preventDefault()
      pedal = true
      feedback()
    }
    const i = keys.indexOf(code(e))
    if (i < 0 || e.repeat) return
    down(e.code, base + i)
  }
  function keyup(e: KeyboardEvent) {
    if (e.code === 'Space') {
      pedal = false
      damp()
    }
    up(e.code)
  }
  return {
    panel,
    bind,
    surface,
    tap,
    keydown,
    keyup,
    handle,
    release,
    reset() {
      release()
      close = false
      base = 39
    },
  }
}
