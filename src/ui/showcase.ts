import { caseStudies, type Study } from '../content/cases'
import { snapshot, day, syncStatus, status, median, fresh } from '../content/status'
import { t, projects, git, fa, profilePage } from '../content/profile'
import { action, link, icon } from './common'
import type { World } from '../world/engine'
import './showcase.css'

const controls = (entries: string[], active: number, key: string) =>
  entries
    .map((s, i) => `<button data-${key}="${i}" aria-pressed="${active === i}">${s}</button>`)
    .join('')
const snippet = 'export const Card = props => <button {...props}>OK</button>'
// A browser reproduction of the two Python completeness rules for a single file.
// Inputs are treated as text. Full JSON and file path validation stay in the CLI.
function compare(source: string) {
  const marker = source.includes('/* TRUNCATED */') || source.includes('// CONTINUED IN NEXT SEGMENT')
  const balanced = Math.abs(source.split('{').length - source.split('}').length) <= 1
  const explicit = t('Truncation marker', 'نشانه کد ناقص')
  const original = marker
    ? explicit
    : source.includes('...')
      ? t('Found “...”', 'وجود «...»')
      : !source.includes('export')
        ? t('Missing export', 'بدون export')
        : !balanced
          ? t('Unbalanced braces', 'آکولاد نامتوازن')
          : ''
  return [original, !source.trim() ? t('Empty file', 'فایل خالی') : marker ? explicit : '']
}
function experiment(v: Study, area: HTMLElement) {
  if (v.id === 'agent-uiEnhancer') {
    area.innerHTML = `<h3>${t('Would this JSX pass?', 'این JSX پذیرفته می‌شود؟')}</h3>
    <p>${t('Edit the snippet to compare the two completeness rules. This simulation never runs your code.', 'برای مقایسه دو قاعده، نمونه را ویرایش کن. کد اجرا نمی‌شود.')}</p>
    <div class="presets">${controls([t('Spread props', 'پراپ‌ها'), t('Truncated', 'ناقص'), t('Plain JSX', 'ساده')], 0, 'sample')}</div>
    <textarea spellcheck="false" aria-label="JSX" dir="ltr" maxlength="2400"></textarea>
    <div class="checks" aria-live="polite"></div>
    <div class="source-pair">${link(git + '/agent-uiEnhancer/blob/f037295aaefbe215a94a45224b077722bf7972a8/agent/ui_agent/output_validator.py', t('Original Python ↗', 'نسخه اولیه پایتون ↗'))}
    ${link(git + '/agent-uiEnhancer/blob/main/agent/ui_agent/output_validator.py', t('Current Python ↗', 'نسخه فعلی پایتون ↗'))}</div>`
    const input = area.querySelector('textarea')!
    const redraw = (active = -1) => {
      area
        .querySelectorAll('[data-sample]')
        .forEach((b, i) => b.setAttribute('aria-pressed', String(active === i)))
      area.querySelector('.checks')!.innerHTML = compare(input.value)
        .map(
          (reason, i) =>
            `<div class="${reason ? 'fail' : 'pass'}"><small>${i ? t('Current check', 'بررسی فعلی') : t('Original check', 'بررسی اولیه')}</small>
       <strong>${!reason ? t('Accepted', 'پذیرفته شد') : t('Rejected', 'رد شد')}</strong>
       <code>${reason || t('No truncation detected', 'کد ناقص تشخیص داده نشد')}</code></div>`,
        )
        .join('')
    }
    const set = (i: number) => {
      input.value = [
        snippet,
        'export const Card = () => /* TRUNCATED */',
        'export const Card = () => <button>OK</button>',
      ][i]
      redraw(i)
    }
    area.querySelectorAll('button').forEach((b, i) => (b.onclick = () => set(i)))
    input.oninput = () => redraw()
    set(0)
  } else if (v.id === 'MPM12') {
    const states = [
      [
        t('Audio uploaded', 'فایل صوتی ثبت شد'),
        t('Transcript missing. Queue the first task.', 'متن موجود نیست. کار اول را به صف اضافه کن.'),
        t('Transcribe', 'رونویسی'),
      ],
      [
        t('Transcript ready', 'متن آماده شد'),
        t(
          'The transcript is present and the summary is missing. The second task can now run.',
          'متن موجود است و خلاصه هنوز آماده نیست. کار دوم قابل اجراست.',
        ),
        t('Summarize', 'خلاصه کن'),
      ],
      [
        t('Summary ready', 'خلاصه آماده شد'),
        t(
          'Both fields have values. Neither task selects this episode again.',
          'هر دو فیلد تکمیل شدند. این قسمت دوباره انتخاب نمی‌شود.',
        ),
        t('Reset', 'شروع دوباره'),
      ],
    ]
    const draw = (i: number) => {
      const [name, hint, next] = states[i]
      area.innerHTML = `<small>${t('Processing model · sample episode', 'مدل پردازش · قسمت نمونه')}</small><h3>${name}</h3>
       <ol>${states.map(([label], n) => `<li class="${n <= i ? 'on' : ''}">${label}</li>`).join('')}</ol>
       <p aria-live="polite">${hint}</p><button class="apply">${next} →</button>`
      area.querySelector('button')!.onclick = () => draw((i + 1) % 3)
    }
    draw(0)
  } else if (v.id === 'library-manager') {
    const books = [
      ['Frankenstein', 'Mary Shelley', '1818', 'Gothic'],
      ['Persuasion', 'Jane Austen', '1817', 'Romance'],
      ['Dracula', 'Bram Stoker', '1897', 'Gothic'],
    ]
    const prompt = t('Search title, author, year or category', 'عنوان، نویسنده، سال یا دسته‌بندی')
    area.innerHTML = `<h3>${t('Sample library', 'کتابخانه نمونه')}</h3><label>${prompt}<input type="search" placeholder="1818 / Shelley / Gothic"></label><div class="records" dir="ltr" aria-live="polite"></div>`
    const input = area.querySelector('input')!
    function search() {
      const results = books.filter((r) =>
        r.some((val) => val.toLowerCase().includes(input.value.trim().toLowerCase())),
      )
      area.querySelector('.records')!.innerHTML =
        results
          .map(
            ([name, author, year, cat]) =>
              `<div><strong>${name}</strong> · ${author} <small>${year} / ${cat}</small></div>`,
          )
          .join('') || t('No matching books', 'کتابی پیدا نشد')
    }
    input.oninput = search
    search()
  } else if (v.id === 'moonlit') {
    const tracks = ['Blue hour', 'Rain study', 'Window lights']
    const ids = [0, 1]
    function show(message = '') {
      area.innerHTML = `<small>${v.tag}</small><h3>${t('Playlist lab', 'فهرست پخش')}</h3><div class="presets" dir="ltr">${tracks.map((s, i) => `<button data-add="${i}">+ ${s}</button>`).join('')}</div>
     <div class="records" dir="ltr">${ids.map((id, n) => `<div>${n + 1}. ${tracks[id]} ${n ? `<button data-up="${n}" aria-label="${t('Move up', 'بالا بردن')} ${tracks[id]}">↑</button>` : ''}</div>`).join('')}</div>
     <p aria-live="polite">${message || t('Choose a track to add it. Try selecting it twice.', 'یک قطعه را دو بار انتخاب کن.')}</p>`
      area.querySelectorAll<HTMLButtonElement>('[data-add]').forEach(
        (b, i) =>
          (b.onclick = () => {
            if (ids.includes(i))
              return show(t('Already added. No duplicate created.', 'این قطعه تکراری است.'))
            ids.push(i)
            show(t('Added to playlist.', 'افزوده شد.'))
          }),
      )
      area.querySelectorAll<HTMLButtonElement>('[data-up]').forEach(
        (b) =>
          (b.onclick = () => {
            const i = Number(b.dataset.up)
            ids.splice(i - 1, 0, ids.splice(i, 1)[0])
            show(t('Order updated.', 'ترتیب تغییر کرد.'))
          }),
      )
    }
    show()
  } else {
    area.innerHTML = `<h3>${t('Explore the apartment', 'گردش در خانه')}</h3><p>${t('Choose a destination. Open the room guide to return to the workstation.', 'مقصدی انتخاب کن. با راهنمای خانه به میز کار بازگرد.')}</p><div class="presets">${action('go:piano', v.demo)}${action('go:board', t('Career timeline', 'مسیر شغلی'))}${action('go:kitchen', t('Make pasta', 'پخت پاستا'))}</div>`
  }
}
function preview(v: Study) {
  if (!v.image) return '<div class="vinyl" dir="ltr">Moonlit<small>' + v.tag + '</small></div>'
  const img = (file: string) => `<img src="./media/${file}" alt="${v.alt}">`
  return (v.id === 'MPM12' ? img('case-discover.webp') : '') + img(v.image)
}
function outcome(state: string) {
  if (state === 'success') return t('Passed', 'موفق')
  if (state === 'failure' || state === 'error') return t('Failed', 'ناموفق')
  return t('Pending or unavailable', 'در انتظار یا نامشخص')
}
function dashboard(area: HTMLElement, world: World) {
  const { contributions, through, repositories, languages, daily } = snapshot
  const count = (v: number) => v.toLocaleString(fa ? 'fa-IR' : 'en')
  const published = t('Portfolio deployment', 'انتشار سایت')
  const cell = (label: string, value: string) =>
    `<div><small>${label}</small><strong dir="ltr">${value}</strong></div>`
  area.innerHTML = `<div class="telemetry">
 <section><h3>${link(git, 'GitHub ↗')}</h3>
 <div class="statline">${cell(t('Contributions · 365 days', 'مشارکت · ۳۶۵ روز'), count(contributions))}${cell(t('Public repositories', 'مخازن عمومی'), count(repositories))}</div>
 <div class="heat" dir="ltr">${daily.map((n, i) => `<i title="${day(Date.parse(through) - (daily.length - i - 1) * 86400000)} · ${n}" class="${n > 1 ? 'hot' : n ? 'on' : ''}"></i>`).join('')}</div>
 <small>${t('Last 12 weeks through', '۱۲ هفته تا')} <bdi>${through}</bdi></small>
 <h4>${t('Primary language · public originals', 'زبان اصلی · مخازن عمومی اصلی')}</h4>
 ${Object.entries(languages)
   .sort((a, b) => b[1] - a[1])
   .map(
     ([k, n]) =>
       `<div class="bars" dir="ltr">${k}<meter min="0" max="${Math.max(...Object.values(languages))}" value="${n}"></meter>${n}</div>`,
   )
   .join('')}
 </section>
 <section><h3>${t('Room performance', 'عملکرد اتاق')}</h3>
 <div class="statline" data-render></div>
 <small>${t('Median interval · up to 240 recent frames', 'میانه زمان حداکثر ۲۴۰ فریم اخیر')}</small>
 <div data-outcomes></div>
 </section></div>`
  const render = () => {
    const s = world.stats
    const canvas = document.querySelector<HTMLCanvasElement>('#world')!
    area.querySelector('[data-render]')!.innerHTML =
      cell(t('Frame time', 'زمان فریم'), median(s.frames).toFixed(1) + ' ms') +
      cell(t('Draw calls', 'فراخوانی ترسیم'), count(s.calls)) +
      cell(t('Triangles', 'مثلث‌ها'), count(s.triangles)) +
      cell(t('Resolution', 'وضوح'), canvas.width + ' × ' + canvas.height)
  }
  function refresh() {
    const { tests, deployment } = status
    area.querySelector('[data-outcomes]')!.innerHTML = `
    <h4>${link(git + '/agent-uiEnhancer/actions/runs/' + tests.run, 'UI Enhancer · ' + t('Tests ↗', 'آزمون ↗'))}</h4>
    <p>${outcome(tests.state)} · <bdi>${day(tests.at)}</bdi></p>
    <h4>${link(git + '/portfolio/actions/workflows/pages.yml', published + ' ↗')}</h4>
    <p>${deployment.state === 'success' ? t('Deployed', 'منتشر شد') : outcome(deployment.state)} · <bdi>${day(deployment.at)}</bdi></p>
    <small>${fresh() ? t('Checked within 30 minutes', 'بررسی در ۳۰ دقیقه اخیر') : t('Saved results', 'نتایج ذخیره‌شده')} · UTC</small>`
  }
  refresh()
  void syncStatus().then(refresh)
  render()
  const interval = window.setInterval(render, 1500)
  return () => clearInterval(interval)
}

export function showcase(world: World, host: () => HTMLElement) {
  let dispose: (() => void) | undefined
  let current = 0
  const reset = () => {
    dispose?.()
    dispose = undefined
    document.body.classList.remove('studying')
  }
  function open(engineering: boolean, id?: string, interactive = false) {
    if (world.here !== 'desk' || world.busy) return
    reset()
    const studies = caseStudies(t, projects, git)
    if (id)
      current = Math.max(
        0,
        studies.findIndex((v) => v.id === id),
      )
    host().replaceChildren()
    document.body.classList.add('studying')
    world.monitor(engineering, () => {
      if (world.here !== 'desk' || !document.body.classList.contains('studying')) return
      const items = [t('Case studies', 'مطالعات موردی'), t('Engineering', 'مهندسی')]
      host().innerHTML = `<section aria-label="${items[Number(engineering)]}" class="workbench ${engineering ? 'secondary' : ''}">
     <div class="window"><div class="desk-tabs">${controls(items, Number(engineering), 'mode')}</div>${action('desktop', icon('X', 19), '', t('Back to desk', 'بازگشت به میز'))}</div>
     <div class="surface"></div></section>`
      const root = host().querySelector<HTMLElement>('.workbench')!
      root.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach(
        (b, i) =>
          (b.onclick = () => {
            if (Boolean(i) !== engineering) open(!!i)
          }),
      )
      const surface = root.querySelector<HTMLElement>('.surface')!
      root.querySelector<HTMLElement>('[data-mode][aria-pressed=true]')?.focus({ preventScroll: true })
      if (engineering) {
        dispose = dashboard(surface, world)
        return
      }
      function draw(tab = 0) {
        const v = studies[current],
          code = v.source
            ? link(v.source, (v.id === 'MPM12' ? t('Team GitHub', 'گیت‌هاب تیم') : 'GitHub') + ' ↗')
            : ''
        const live =
          v.live && v.id !== 'apartment' ? link(v.live, t('Live demo ↗', 'اجرای زنده ↗')) : ''
        const labels = [t('Overview', 'معرفی'), t('Architecture', 'معماری'), v.demo]
        surface.innerHTML = `<div class="project-list">${controls(
          studies.map((s) => s.title),
          current,
          'project',
        )}</div>
         <label class="picker">${t('Project', 'پروژه')}<select dir="ltr">${studies.map((s, i) => '<option value="' + i + '" ' + (i === current ? 'selected' : '') + '>' + (i + 1) + ' / ' + studies.length + '  ·  ' + s.title + '</option>').join('')}</select></label>
         <div class="project-view" tabindex="0">
         <div class="project-heading"><h2>${v.title}</h2><div>${live}${code}</div></div>
         <small dir="ltr">${v.stack}</small>
         <div class="subtabs">${controls(labels, tab, 'tab')}</div>
         ${
           tab === 0
             ? `<div class="overview"><div class="case-art">${preview(v)}</div><div><small>${v.tag}</small><p>${v.summary}</p><b>${v.metric}</b><p>${link(profilePage() + '#' + v.id, t('Read full case ↗', 'شرح کامل ↗'))}</p></div></div>`
             : tab === 1
               ? `<h3>${v.challenge}</h3><ol>${v.path.map((n) => '<li><bdi>' + n + '</bdi></li>').join('')}</ol><p>${v.approach}</p><h4>${t('Technical challenge', 'چالش فنی')}</h4><p>${v.tradeoff}</p><h4>${t('Verification', 'بررسی نتیجه')}</h4><p>${v.proof}</p>`
               : '<div class="experiment"></div>'
         }
         </div>`
        if (tab === 2) experiment(v, surface.querySelector('.experiment')!)
        const picker = surface.querySelector('select')!
        picker.onchange = () => {
          current = Number(picker.value)
          draw()
          surface.querySelector('select')?.focus()
        }
        surface.querySelectorAll<HTMLButtonElement>('[data-project]').forEach(
          (b, i) =>
            (b.onclick = () => {
              current = i
              draw()
              surface.querySelector<HTMLElement>('[data-project][aria-pressed=true]')?.focus()
            }),
        )
        surface.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach(
          (b, i) =>
            (b.onclick = () => {
              draw(i)
              surface.querySelector<HTMLElement>('[data-tab][aria-pressed=true]')?.focus()
            }),
        )
      }
      draw(interactive ? 2 : 0)
    })
  }
  return { open, reset }
}
