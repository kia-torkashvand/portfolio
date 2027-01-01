import {
  t,
  label,
  evidence,
  jobDates,
  name,
  email,
  git,
  skills,
  fa,
  projects,
  profilePage,
  tracks,
  type Place,
} from '../content/profile'
import { showcase } from './showcase'
import { instrument } from './piano'
import { gmail, composeUrl, configureDraft } from './gmail'
import { sound } from '../audio/sound'
import { action as b, icon, arrow, link, $, escapeHTML, notify } from './common'
import type { World } from '../world/engine'

export const progress = new Set<string>(JSON.parse(localStorage.discoveries || '[]'))
export function remember(id: string) {
  progress.add(id)
  localStorage.discoveries = JSON.stringify([...progress])
}
export function nightSwitch() {
  if (!localStorage.signalBest) return ''
  return b(
    'night',
    icon('CloudRain') +
      (localStorage.afterHours === '1'
        ? t('Restore warm lighting', 'نور گرم خانه')
        : t('After Hours lighting', 'نور نیمه‌شب')),
    'plain',
  )
}
const filmNames = ['Midnight Run', 'Dust & Dawn', 'The Crossing']
export function activities(
  world: World,
  visit: (id: Place) => void,
  modal: (key: string) => void,
  previews: HTMLImageElement[],
  onSound: () => void,
) {
  const piano = instrument(world, onSound)
  window.addEventListener('blur', piano.release)
  window.addEventListener('keyup', piano.keyup)
  let index = -1,
    camReady = false,
    recipeTarget = 0,
    keyShift = false,
    sample =
      '<!doctype html>\n<style>\n  body { background:#101c29; color:#eed7af;\n    display:grid; place-content:center;\n    height:90vh; text-align:center }\n  h1 { font: 48px Georgia }\n</style>\n<h1>Tehran</h1>\n<time></time>\n<script>\n  setInterval(()=>document.querySelector("time")\n    .textContent = new Date().toLocaleTimeString(\n      "en-GB",{timeZone:"Asia/Tehran"}),100)\n</script>'
  let message = '',
    sender = '',
    timer = 0,
    terminal: string[] = [],
    editorTab = 'code',
    selectedBook = ''
  const hasKey = () => world.here === 'library' && selectedBook === 'Docker'
  const view = () => $('#activity')
  const workbench = showcase(world, view)
  const entry = new URLSearchParams(location.search)
  let entryCase = entry.get('visit') === 'desk' ? entry.get('case') : null
  const prev = () => icon(fa ? 'ChevronRight' : 'ChevronLeft'),
    next = () => icon(fa ? 'ChevronLeft' : 'ChevronRight')
  const recipes = () => [
    [
      t('Crack the eggs', 'تخم‌مرغ‌ها را بشکن'),
      t(
        'I start with a well in the flour. Crack both eggs into the center. The flour keeps the yolks in place.',
        'وسط آرد یک گودی درست می‌کنم. هر دو تخم‌مرغ را داخل آن می‌شکنم تا آرد دور زرده‌ها را بگیرد.',
      ),
    ],
    [
      t('Knead and rest', 'ورز دادن'),
      t(
        'Draw in the flour with a fork, then knead until smooth. Let the dough rest before rolling.',
        'آرد را با چنگال به مواد اضافه کن. خمیر را ورز بده تا صاف شود، سپس بگذار استراحت کند.',
      ),
    ],
    [
      t('Roll it thin', 'خمیر را باز کن'),
      t(
        'Dust the board with flour. Roll from the center out to a thin sheet.',
        'روی تخته آرد بپاش و خمیر را از وسط به اطراف باز کن.',
      ),
    ],
    [
      t('Cut the ribbons', 'برش نوارها'),
      t(
        'Fold the sheet loosely. Slice into ribbons about 6 mm wide and gently unfold.',
        'خمیر را شل تا کن. نوارهای شش میلی‌متری ببر و به آرامی باز کن.',
      ),
    ],
    [
      t('Into the pot', 'داخل قابلمه'),
      t(
        'Drop the pasta into salted boiling water. Keep a cup of the starchy cooking water.',
        'پاستا را در آب جوش نمک‌دار بریز و یک فنجان از آب آن نگه دار.',
      ),
    ],
    [
      t('Finish the Alfredo', 'سس آلفردو'),
      t(
        'Toss with butter, finely grated Parmesan and a splash of pasta water until glossy.',
        'با کره، پنیر پارمزان رنده شده و کمی آب پاستا هم بزن تا براق شود.',
      ),
    ],
    [
      t('Dinner is ready', 'شام آماده است'),
      t(
        'Handmade fettuccine Alfredo. My favorite thing to make from scratch.',
        'فتوچینی آلفردوی دست‌ساز، غذای مورد علاقه‌ام برای آشپزی از صفر.',
      ),
    ],
  ]
  function step(max: number, i = index) {
    return `<div class="pager">${b('prev', prev(), 'round', t('Previous', 'قبلی'))}<span dir="ltr">${String(i + 1).padStart(2, '0')} &nbsp; / &nbsp; 0${max}</span>${b('next', next(), 'round', t('Next', 'بعدی'))}</div>`
  }
  function panel(content: string, cl = '') {
    view().innerHTML = `<section class="panel ${cl}">${content}</section>`
  }
  function heading(id: Place) {
    return '<div class="eyebrow">' + label(id) + '</div>'
  }
  const radio = world.model.desk.radio
  function studio() {
    const { won, turns, live } = radio.state
    const best = localStorage.signalBest
    const hint = t(
      'Turn the tiles to connect IN to OUT through all nine. Tap a tile or press its number.',
      'هر ۹ خانه را از ورودی تا خروجی به هم وصل کن. خانه را لمس کن یا شماره‌اش را بزن.',
    )
    panel(
      '<div class="eyebrow">' +
        icon(won ? 'Check' : 'Gamepad2') +
        t('Hidden studio found', 'استودیو مخفی پیدا شد') +
        '</div><h2>' +
        t(won ? 'Signal restored' : 'Night Shift', won ? 'سیگنال وصل شد' : 'شیفت شب') +
        '</h2>' +
        '<p>' +
        (won
          ? t(
              'You earned a brass medal and unlocked After Hours lighting. Change the lights any time in the room guide.',
              'مدال برنجی و نور نیمه‌شب را به دست آوردی. هر وقت خواستی از راهنمای خانه نور را عوض کن.',
            )
          : hint) +
        '</p>' +
        '<div class="signal-stats" aria-live="polite"><span id="connected">' +
        live.size +
        ' / 9 ' +
        t('lit', 'روشن') +
        '</span><span id="turns">' +
        turns +
        ' ' +
        t('turns', 'چرخش') +
        '</span>' +
        (best ? '<span>' + t('Best', 'رکورد') + ' ' + Number(best) + '</span>' : '') +
        '</div>' +
        (won
          ? b('go:awards', t('See my medal', 'دیدن مدال') + arrow(), 'primary') +
            nightSwitch() +
            b('again', icon('RotateCcw', 16) + t('Play again', 'بازی مجدد'), 'hint')
          : '<div class="signal-tiles" dir="ltr">' +
            radio.state.tiles
              .map((_, n) =>
                b('rotate:' + n, String(n + 1), '', t('Turn tile ', 'چرخش خانه ') + (n + 1)),
              )
              .join('') +
            '</div>' +
            (best
              ? nightSwitch()
              : '<small>' + t('Prize · After Hours lighting', 'جایزه · نور نیمه‌شب') + '</small>')) +
        b('seal', t('Close the bookshelf', 'بستن کتابخانه'), 'plain'),
      'arcade',
    )
    refreshTiles()
  }
  function refreshTiles() {
    const state = radio.state
    if (!$('#turns')) return
    $('#turns').textContent = state.turns + ' ' + t(state.turns === 1 ? 'turn' : 'turns', 'چرخش')
    $('#connected').textContent = state.live.size + ' / 9 ' + t('lit', 'روشن')
    const dirs = [t('up', 'بالا'), t('right', 'راست'), t('down', 'پایین'), t('left', 'چپ')]
    document.querySelectorAll<HTMLButtonElement>('.signal-tiles button').forEach((btn, i) => {
      btn.classList.toggle('lit', state.live.has(i))
      btn.setAttribute(
        'aria-label',
        btn.title + ' · ' + dirs.filter((_, j) => state.tiles[i] & (1 << j)).join(', '),
      )
    })
  }
  function rotateTile(i: number) {
    if (world.here !== 'secret' || !camReady || radio.state.won || !(i >= 0 && i < 9)) return
    radio.turn(i)
    sound.click(radio.state.won ? 1340 : 339 + radio.state.live.size * 75)
    if (!radio.state.won) {
      refreshTiles()
      return
    }
    const first = !localStorage.signalBest
    localStorage.signalBest = String(
      Math.min(Number(localStorage.signalBest) || Infinity, radio.state.turns),
    )
    remember('night-shift')
    world.model.medal.visible = true
    if (first) {
      localStorage.afterHours = '1'
      world.model.night(true)
    }
    studio()
  }
  function show() {
    const id = world.here
    if (!id) return
    const h = heading(id)
    if (id === 'secret') return studio()
    if (id === 'board') {
      const info = evidence()[index]
      const type = [
        t('Location photograph', 'عکس محل'),
        t('Academic record', 'سوابق آموزشی'),
        t('System diagram', 'نمودار سیستم'),
        t('Team project', 'پروژه گروهی'),
        t('Field report', 'گزارش کاری'),
        t('Personal projects', 'پروژه‌های شخصی'),
        t('Identity confirmed', 'هویت تأیید شد'),
      ][index]
      const links: (Place | null)[] = [null, 'awards', 'library', 'desk', null, 'archive', null]
      const jump = links[index]
      const tag = [
        t('Tehran · 2023', 'تهران · ۲۰۲۳'),
        t('2024–25 · Highest honors', '۲۰۲۴ تا ۲۰۲۵ · رتبه ممتاز'),
        t('UI → API → SQL', 'UI → API → SQL'),
        t('Sharif University · 2024', 'دانشگاه شریف · ۲۰۲۴'),
        t('ISIRAN · ', 'ایزایران · ') + jobDates(),
        t('Three.js · Python', 'تری‌جی‌اس · پایتون'),
        t('Case closed', 'پرونده بسته شد'),
      ][index]
      const milestones = [
        t('Computer science', 'علوم کامپیوتر'),
        t('Parnian Institute', 'آموزشگاه پارنیان'),
        t('Programming journey', 'مسیر برنامه‌نویسی'),
        t('Sharif marathon', 'ماراتون شریف'),
        t('ISIRAN', 'ایزایران'),
        t('Personal projects', 'پروژه‌های شخصی'),
        t('Résumé', 'رزومه'),
      ]
      const thread =
        '<div class="thread">' +
        milestones
          .map((s, i) => b('clue:' + i, '0' + (i + 1), i === index ? 'active' : '', s))
          .join('') +
        '</div>'
      const dates = ['2023', '2024–25', 'UI → SQL', '2024', jobDates(), 'Web', 'PDF']
      const timeline =
        '<div class="career">' +
        milestones
          .map((label, i) => b('clue:' + i, '<span>' + label + '</span><bdi>' + dates[i] + '</bdi>'))
          .join('') +
        '</div>'
      panel(
        (index < 0 ? h : `<div class="caseTag"><b dir="ltr">AT — 0${index + 1}</b>${type}</div>`) +
          (index < 0
            ? `<h2>${t('Career timeline', 'مسیر شغلی')}</h2><p>${t('Follow the red thread. Scroll through the clues or choose a file.', 'نخ قرمز را با اسکرول دنبال کن یا یک پرونده را انتخاب کن.')}</p>${timeline}${b('next', t('Investigate', 'شروع بررسی') + arrow(), 'primary')}`
            : `<h2>${info[0]}</h2><p>${info[1]}</p><div class="caseMeta"><small>${tag}</small>${jump ? b('go:' + jump, label(jump) + arrow(), 'hint') : ''}</div>${index === 6 ? b('resume', icon('FileText') + t('Open dossier', 'مشاهده رزومه'), 'primary') : ''}${thread}${step(7)}`),
        'evidence ' + (index >= 0 ? 'file file' + index : ''),
      )
    } else if (id === 'library') {
      const category = skills[index],
        names = category[2].split(', ')
      panel(
        h +
          `<h2>${category[fa ? 1 : 0]}</h2><div class="books">${names.map((s) => b('skill:' + s, s, 'plain')).join('')}</div><p id="book">${t('Pick a volume to read its notes. Look for the key to the studio.', 'یک کتاب انتخاب کن و دنبال کلید استودیو بگرد.')}</p>${step(4)}${b('unlock', hasKey() ? t('Enter hidden studio', 'ورود به استودیو') : icon('Lock', 15) + t('Find the book about containers', 'کتاب مربوط به کانتینرها را پیدا کن'), 'hint')}`,
      )
    } else if (id === 'archive') {
      const project = projects[index]
      const preview = project.thumbnail == null ? undefined : previews[project.thumbnail]
      const source = project.source
        ? link(project.source, 'GitHub ' + icon('ExternalLink', 15), 'plain')
        : ''
      const live = project.live
        ? link(project.live, t('Live demo', 'نمایش زنده') + icon('ExternalLink', 15), 'primary')
        : ''
      const notes = project.featured
        ? link(
            profilePage() + '#' + project.id,
            t('Project notes', 'شرح پروژه') + icon('ExternalLink', 14),
            live ? 'hint' : 'primary',
          )
        : ''
      panel(
        h +
          `<h2>${project.name}</h2>${preview ? '<span id="screen-grab"></span>' : ''}<small><bdi>${project.stack}</bdi></small><p>${t(...project.summary)}</p><div class="line">${source}${live}${notes}</div>${step(projects.length)}`,
      )
      if (preview) {
        preview.alt = project.name
        preview.className = 'preview'
        $('#screen-grab').replaceWith(preview)
      }
    } else if (id === 'desk') {
      panel(
        h +
          `<h2>${t('Choose a screen', 'یک نمایشگر انتخاب کن')}</h2>
        ${b('showcase', icon('Monitor') + t('Project case studies', 'بررسی پروژه‌ها'), 'primary')}
        ${b('engineering', t('Engineering dashboard', 'داشبورد مهندسی') + arrow(), 'plain')}
        <div class="grid">${b('code', icon('Keyboard') + t('Editor', 'ویرایشگر'), 'plain')}${b('terminal', icon('Terminal') + t('Terminal', 'ترمینال'), 'plain')}${b('go:archive', t('Archive', 'بایگانی'), 'plain')}${b('resume', t('Résumé', 'رزومه'), 'plain')}</div>
        ${b('lamp', world.model.desk.lamp.on ? t('Turn lamp off', 'خاموش کردن چراغ') : t('Turn lamp on', 'روشن کردن چراغ'), 'hint')}`,
        'desk-panel',
      )
    } else if (id === 'piano') {
      panel(h + piano.panel(), 'bottom instrument')
      piano.bind()
    } else if (id === 'tv') {
      const setup = b(
        'rig:' + ((index + 1) % 3),
        icon('Gamepad2') +
          [
            t('Inspect console', 'دیدن کنسول'),
            t('Inspect controller', 'دیدن دسته'),
            t('Back to TV', 'بازگشت به تلویزیون'),
          ][index],
        'plain',
      )
      if (index > 0) {
        panel(
          h +
            '<h2>' +
            (index === 1 ? t('The console', 'کنسول') : t('On the coffee table', 'روی میز جلو مبلی')) +
            '</h2>' +
            setup +
            (index === 1 ? b('rig:0', t('Back to TV', 'بازگشت به تلویزیون'), 'hint') : ''),
        )
        return
      }
      panel(
        h +
          `<h2>${t('My collection', 'مجموعه من')}</h2><p>${t('Three original shorts inspired by my favorite games.', 'سه فیلم کوتاه با الهام از بازی‌های محبوبم.')}</p><div class="filmList">${filmNames.map((s, i) => b('movie:' + i, icon('Play', 16) + '<span>' + s + '<small>' + ['GTA VI', 'Red Dead Redemption 2', 'The Last of Us Part II'][i] + '</small></span>', 'plain')).join('')}${world.model.tv.current >= 0 ? b('tvOff', t('Stop playback', 'توقف پخش'), 'plain') : ''}</div>${setup}`,
      )
    } else if (id === 'kitchen') {
      const recipe = world.model.food.step
      const [title, desc] = recipes()[recipe]
      const hint = matchMedia('(pointer:coarse)').matches
        ? t('Swipe up to cook · Swipe down to rewind', 'برای پخت به بالا و برای بازگشت به پایین بکش')
        : t(
            'Scroll down to cook · Scroll up to rewind',
            'برای پخت به پایین و برای بازگشت به بالا اسکرول کن',
          )
      panel(
        `<div class="eyebrow">${t('Fettuccine Alfredo', 'فتوچینی آلفردو')} · 0${recipe + 1} / 07</div>
        <div class="recipeTrack" dir="ltr">${Array.from({ length: 7 }, (_, i) => '<i class="' + (i <= recipe ? 'filled' : '') + '"></i>').join('')}</div>
        <h2 aria-live="polite" data-recipe="${recipe}">${title}</h2><p>${desc}</p>
        <small>${recipe === 6 ? t('↑ Scroll back to replay', '↑ برای تکرار به بالا اسکرول کن') : hint}</small>`,
        'recipe',
      )
    } else if (id === 'contact') {
      contactForm()
    } else if (id === 'awards') {
      const displays = [
        {
          title: t('Highest honors', 'رتبه ممتاز'),
          place: t('Parnian IT Institute', 'آموزشگاه پارنیان'),
          tag: t('Front-end development · 2024 – 2025', 'توسعه فرانت‌اند · ۲۰۲۴ تا ۲۰۲۵'),
          body: t(
            'I graduated with highest honors from Parnian’s front-end program. My library covers the tools I use today, from JavaScript and TypeScript to React and Next.js.',
            'دوره فرانت‌اند پارنیان را با رتبه ممتاز تمام کردم. در کتابخانه می‌توانی ابزارهایی مثل جاوااسکریپت، تایپ‌اسکریپت، ری‌اکت و نکست را ببینی.',
          ),
          action: b('go:library', t('Browse my skills', 'کتابخانه مهارت‌ها') + arrow(), 'plain'),
        },
        {
          title: t('Design marathon', 'ماراتون طراحی'),
          place: t('Sharif University', 'دانشگاه شریف'),
          tag: t('Mobile app design · MPM12', 'طراحی اپلیکیشن موبایل · MPM12'),
          body: t(
            'I took part in Sharif University’s mobile app design marathon. The project, MPM12, explores how to discover and listen to short podcasts on a phone.',
            'در ماراتون طراحی اپلیکیشن موبایل دانشگاه شریف شرکت کردم. پروژه MPM12 برای پیدا کردن و گوش دادن به پادکست‌های کوتاه روی گوشی طراحی شد.',
          ),
          action: link(
            git + '/MPM12',
            t('Explore MPM12', 'مشاهده MPM12') + icon('ExternalLink', 15),
            'plain',
          ),
        },
        {
          title: t('Computer science', 'علوم کامپیوتر'),
          place: t('Islamic Azad University', 'دانشگاه آزاد اسلامی'),
          tag: t(
            'Science and Research Branch · 2023 – Present',
            'واحد علوم و تحقیقات · از ۲۰۲۳ تاکنون',
          ),
          body: t(
            'I began studying computer science in Tehran in 2023. Since 2025 I’ve combined my studies with full-stack development at ISIRAN.',
            'از سال ۲۰۲۳ در تهران علوم کامپیوتر می‌خوانم. از آذر ۱۴۰۴ در کنار تحصیل، در ایزایران به عنوان توسعه‌دهنده فول‌استک مشغول به کارم.',
          ),
          action: b('resume', icon('FileText') + t('View résumé', 'مشاهده رزومه'), 'plain'),
        },
      ]
      const item = displays[index]
      panel(
        h +
          (item
            ? `<h2>${item.title}</h2><div class="distinction"><b>${item.place}</b><small>${item.tag}</small></div><p>${item.body}</p>${item.action}
       ${step(displays.length)}${b('award:-1', t('All shelves', 'همه قفسه‌ها'), 'hint')}`
            : `<h2>${t('Milestones', 'نقاط عطف')}</h2>${localStorage.signalBest ? '<small>' + icon('Check', 14) + t(' Night Shift medal · ', ' مدال شیفت شب · ') + Number(localStorage.signalBest) + ' ' + t('turns', 'چرخش') + '</small>' : ''}<p>${t('Select a shelf or scroll to take a closer look.', 'یک قفسه را انتخاب کن یا با اسکرول از نزدیک ببین.')}</p>
       <div class="honors-list">${displays.map(({ title, place }, i) => b('award:' + i, '<span>0' + (i + 1) + '</span><div><b>' + title + '</b><small>' + place + '</small></div>' + arrow())).join('')}</div>`),
        'honors',
      )
    } else {
      const cards = {
        bedroom: [
          t('The mezzanine', 'نیم‌طبقه'),
          t(
            'I play piano and make fettuccine Alfredo with pasta I roll by hand.',
            'پیانو می‌نوازم و برای فتوچینی آلفردو خمیر پاستا را با دست باز می‌کنم.',
          ),
          'bath',
        ],
        bath: [
          t('The washroom', 'حمام'),
          t(
            'Try the lights around the mirror, or head back across the landing.',
            'روشنایی خانه را تغییر بده یا به پاگرد برگرد.',
          ),
          'bedroom',
        ],
      } as const
      const [title, desc, other] = cards[id]
      panel(
        h +
          `<h2>${title}</h2><p>${desc}</p>${b('lights', world.model[id].on ? t('Turn lights off', 'خاموش کردن چراغ‌ها') : t('Turn lights on', 'روشن کردن چراغ‌ها'), 'plain')}${b('go:' + other, label(other) + arrow(), 'primary')}`,
      )
    }
  }
  let letterField: HTMLTextAreaElement | HTMLInputElement | undefined
  function typeKey(key: string) {
    const field = letterField
    if (!field) return
    const a = field.selectionStart ?? 0,
      b = field.selectionEnd ?? a
    if (key === '↵' && field.tagName === 'INPUT') {
      $<HTMLTextAreaElement>('#letter textarea').focus()
      return
    }
    const erase = key === '⌫',
      char = erase ? '' : key === '↵' ? '\n' : key.toLowerCase()
    const begin = erase && a === b ? a - (Array.from(field.value.slice(0, a)).pop()?.length ?? 0) : a
    if (field.value.length - (b - begin) + char.length > field.maxLength) return
    field.setRangeText(char, begin, b, 'end')
    field.dispatchEvent(
      new InputEvent('input', {
        bubbles: true,
        data: char,
        inputType: erase ? 'deleteContentBackward' : 'insertText',
      }),
    )
  }
  function contactForm() {
    panel(
      heading('contact') +
        `<h2>${t('Write to me', 'برایم بنویس')}</h2>
         <a class="recipient" href="${composeUrl}" target="_blank" rel="noopener noreferrer">${icon('Mail', 16)}<bdi>${email}</bdi></a>
         <form id="letter" method="get" action="${gmail}" target="_blank" rel="noopener noreferrer">
           <label>${t('Your name', 'نام شما')}<input autocomplete="name" dir="auto" maxlength="65" required></label>
           <label>${t('Message', 'پیام')}<textarea dir="auto" required maxlength="1300" rows="4"></textarea></label>
           <button type="submit" class="primary">${t('Open draft in Gmail', 'باز کردن پیش‌نویس در جیمیل')}${icon('ExternalLink', 16)}</button>
         </form>`,
      'letter-panel',
    )
    const form = $<HTMLFormElement>('#letter'),
      who = form.querySelector('input')!,
      msg = form.querySelector('textarea')!
    who.value = sender
    msg.value = message
    configureDraft(form, who, msg)
    letterField = msg
    who.onfocus = () => {
      letterField = who
    }
    msg.onfocus = () => {
      letterField = msg
    }
    const renderLetter = (stroke = '') => world.model.writer.type(message, sender, fa, stroke)
    renderLetter()
    form.oninput = (event) => {
      sound.click(768)
      sender = who.value
      message = msg.value
      const input = event as InputEvent
      renderLetter(input.data?.slice(-1) || (input.inputType?.includes('delete') ? '⌫' : '↵'))
    }
  }
  world.model.food.onStep((step) => {
    if (step === 6) remember('alfredo')
    if (camReady && world.here === 'kitchen') show()
  })
  function start(id: Place) {
    index = id === 'board' || id === 'awards' ? -1 : 0
    camReady = true
    if (id === 'archive') world.drawer(index)
    if (id === 'kitchen') world.model.food.seek(recipeTarget)
    show()
    if (id === 'desk' && entryCase) {
      const target = entryCase
      entryCase = null
      workbench.open(target === 'engineering', target, true)
    }
  }
  function advance(delta: number) {
    if (!camReady || world.busy) return
    const id = world.here
    if (id === 'kitchen') {
      recipeTarget = Math.min(6, Math.max(0, recipeTarget + delta))
      world.model.food.seek(recipeTarget)
      return
    }
    if (id === 'awards') {
      selectAward(index < 0 ? (delta > 0 ? 0 : 2) : (index + 3 + delta) % 3)
      return
    }
    if (id === 'board') {
      if (index === 6 && delta > 0) {
        modal('resume')
        return
      }
      index = Math.max(-1, Math.min(6, index + delta))
      world.board(index)
    } else if (id === 'archive') {
      index = (index + projects.length + delta) % projects.length
      world.drawer(index)
    } else if (id === 'library') {
      selectedBook = ''
      world.book('')
      index = (index + 4 + delta) % 4
    } else return
    show()
  }
  function runCommand(command: string) {
    const cmd = command.trim().toLowerCase(),
      info: Record<string, string> = {
        help: 'whoami · skills · projects · experience · education · github · resume · contact · clear · secrets',
        whoami: name() + ' — Full-Stack Developer',
        skills: skills.map((s) => s[2]).join('\n'),
        projects: projects
          .map((p) => p.source ?? p.name + ' · ' + t('Private project', 'پروژه خصوصی'))
          .join('\n'),
        experience: evidence()[4][1],
        education: evidence()[0][1],
        github: git,
        contact: email,
        secrets: t('Find the book about containers.', 'کتاب مربوط به کانتینرها را پیدا کن.'),
      }
    if (cmd === 'clear') terminal = []
    else if (cmd === 'resume') modal('resume')
    else terminal.push('~ $ ' + command, info[cmd] || 'Try help')
    terminal = terminal.slice(-80)
    $('#history').textContent = terminal.join('\n')
    $('#history').scrollTop = 99999
  }
  function editor(tab: string) {
    editorTab = tab
    world.edit(true)
    keyShift = false
    view().innerHTML = `<div class="os" dir="ltr"><nav>${b('code', '&lt;/&gt; ' + t('Editor', 'ویرایشگر'), tab === 'code' ? 'selected' : '')}${b('terminal', icon('Terminal', 15) + t('Terminal', 'ترمینال'), tab === 'terminal' ? 'selected' : '')}${b('run', icon('Play', 14) + t('Run', 'اجرا'))}${b('desktop', icon('X', 18), '', t('Close', 'بستن'))}</nav><div class="monitors">${tab === 'code' ? '<textarea id="source" spellcheck="false" aria-label="HTML CSS JS"></textarea>' : '<div class="cli"><pre id="history"></pre><label>~ $ <input autocomplete="off" id="cmd" aria-label="Command"></label></div>'}<iframe sandbox="allow-scripts" title="Preview" referrerpolicy="no-referrer"></iframe></div></div>`
    const field = $<HTMLTextAreaElement>('#source,#cmd')
    if (tab === 'code') field.value = sample
    else {
      if (!terminal.length) runCommand('help')
      else $('#history').textContent = terminal.join('\n')
    }
    const syncMonitor = () =>
      world.model.desk.edit(
        tab === 'code' ? field.value : [...terminal, '~ $ ' + field.value].join('\n'),
        tab === 'terminal',
      )
    syncMonitor()
    field.oninput = () => {
      syncMonitor()
      if (tab === 'code') {
        sample = field.value
        clearTimeout(timer)
        timer = window.setTimeout(renderCode, 490)
      }
    }
    field.onkeydown = (e) => {
      if (tab === 'terminal' && e.key === 'Enter') {
        e.preventDefault()
        runCommand(field.value)
        field.value = ''
        syncMonitor()
      }
      if (tab === 'code' && e.key === 'Tab') {
        e.preventDefault()
        virtual('Tab')
      }
    }
    field.focus({ preventScroll: true })
    renderCode()
  }
  function renderCode() {
    const iframe = $<HTMLIFrameElement>('.monitors iframe')
    if (iframe)
      iframe.srcdoc =
        `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; form-action 'none'; base-uri 'none'">` +
        sample
  }
  function virtual(key: string) {
    if (key === 'Esc') {
      world.edit(false)
      show()
      return
    }
    const field = $<HTMLTextAreaElement>('#source,#cmd')
    if (!field) return
    field.focus()
    sound.click()
    world.model.desk.press(key)
    if (key === 'Shift' || key === 'Caps') {
      keyShift = !keyShift
      return
    }
    if (key === 'Enter' && editorTab === 'terminal') {
      runCommand(field.value)
      field.value = ''
      field.dispatchEvent(new Event('input'))
      return
    }
    const start = field.selectionStart,
      end = field.selectionEnd
    if (key === 'Backspace')
      field.setRangeText('', end === start ? Math.max(0, start - 1) : start, end, 'end')
    else {
      const special: Record<string, string> = { Tab: '  ', Enter: '\n', Space: ' ' }
      if (key.length > 1 && !(key in special)) return
      field.setRangeText(special[key] ?? (keyShift ? key : key.toLowerCase()), start, end, 'end')
    }
    field.dispatchEvent(new Event('input'))
  }
  function keydown(e: KeyboardEvent) {
    if (document.body.classList.contains('studying')) return
    if (world.here === 'secret' && !radio.state.won && !e.altKey && !e.metaKey && !e.ctrlKey) {
      const num = e.code.match(/^(?:Digit|Numpad)([1-9])$/)
      const d = ({ ArrowUp: -3, ArrowDown: 3, ArrowLeft: -1, ArrowRight: 1 } as Record<string, number>)[
        e.key
      ]
      if (
        num ||
        d ||
        ((e.code === 'Space' || e.key === 'Enter') && !(e.target as Element).closest('button'))
      ) {
        e.preventDefault()
        if (d) {
          radio.select((radio.selection + d + 9) % 9)
          ;(document.activeElement as HTMLElement)?.blur()
        } else if (!e.repeat) rotateTile(num ? Number(num[1]) - 1 : radio.selection)
        return
      }
    }
    if (world.here === 'desk' && $('#source,#cmd')) {
      const key =
        (
          {
            ' ': 'Space',
            Control: 'Ctrl',
            CapsLock: 'Caps',
            ArrowRight: '→',
            ArrowLeft: '←',
            ArrowDown: '↓',
            ArrowUp: '↑',
          } as Record<string, string>
        )[e.key] ?? (e.key.length === 1 ? e.key.toUpperCase() : e.key)
      world.model.desk.press(key)
      if (!e.repeat) sound.click()
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyS') {
        e.preventDefault()
        renderCode()
        notify(t('Preview updated', 'پیش‌نمایش به‌روز شد'))
      }
    }
    if (world.here === 'piano') return piano.keydown(e)
    if (['INPUT', 'TEXTAREA'].includes((e.target as Element).tagName)) return
    if (world.here === 'kitchen' && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault()
      advance(e.key === 'ArrowUp' ? -1 : 1)
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') advance(e.key === 'ArrowLeft' ? -1 : 1)
  }
  function selectAward(i: number) {
    if (world.here !== 'awards' || i < -1 || i > 2) return
    index = i
    world.award(i)
    show()
  }
  function click(x: number, y: number) {
    const which = world.pick(x, y)
    if (document.body.classList.contains('studying')) return
    if (typeof which === 'string') virtual(which)
    else if (typeof which === 'number') piano.tap(which)
    else if (which?.kind === 'projects') workbench.open(false)
    else if (which?.kind === 'dashboard') workbench.open(true)
    else if (which?.kind === 'signal' && which.index != null) rotateTile(which.index)
    else if (which?.kind === 'award' && which.index != null) selectAward(which.index)
    else if (which?.kind === 'type' && which.key) typeKey(which.key)
    else if (which?.kind === 'book' && which.title) handle('skill', which.title)
    else if (which?.kind === 'evidence' && which.index != null) {
      index = which.index
      world.board(index)
      show()
    } else if (which?.kind === 'drawer' && which.index != null) {
      index = which.index
      world.drawer(index)
      show()
    }
  }
  function handle(action: string, arg: string) {
    const i = Number(arg)
    switch (action) {
      case 'clue':
        if (world.here === 'board' && Number.isInteger(i) && i >= 0 && i < 7) {
          index = i
          world.board(index)
          show()
        }
        break
      case 'showcase':
        workbench.open(false)
        break
      case 'engineering':
        workbench.open(true)
        break
      case 'rotate':
        rotateTile(i)
        break
      case 'again':
        if (world.here === 'secret') {
          radio.again()
          studio()
        }
        break
      case 'night':
        if (localStorage.signalBest) {
          const on = localStorage.afterHours !== '1'
          localStorage.afterHours = on ? '1' : '0'
          world.model.night(on)
          document.querySelectorAll('[data-do="night"]').forEach((el) => {
            el.outerHTML = nightSwitch()
          })
          notify(
            on
              ? t('After Hours lighting on', 'نور نیمه‌شب روشن شد')
              : t('Warm lighting restored', 'نور گرم برگشت'),
          )
        }
        break
      case 'award':
        selectAward(i)
        break
      case 'prev':
        advance(-1)
        break
      case 'next':
        advance(1)
        break
      case 'skill': {
        const group = skills.findIndex((s) => s[2].split(', ').includes(arg))
        if (group < 0 || world.here !== 'library') return
        selectedBook = arg
        index = group
        world.book(arg)
        show()
        if (hasKey()) {
          $('#book').textContent = t(
            'A brass key falls out. The hidden studio is unlocked.',
            'یک کلید برنجی افتاد. استودیو باز شد.',
          )
        } else
          $('#book').textContent =
            arg +
            ' — ' +
            [
              t('Building responsive browser interfaces.', 'ساخت رابط‌های واکنش‌گرا.'),
              t('Handling requests and serving APIs.', 'پردازش درخواست و ارائه API.'),
              t('Organizing, querying and connecting data.', 'سازمان‌دهی و واکشی داده.'),
              t('Development environments and collaboration.', 'محیط توسعه و همکاری.'),
            ][group]
        break
      }
      case 'unlock':
        if (hasKey()) {
          visit('secret')
        } else {
          selectedBook = ''
          world.book('')
          index = 3
          show()
        }
        break
      case 'ivories':
      case 'sustain':
      case 'octave':
      case 'note':
        piano.handle(action, i)
        if (action === 'ivories') show()
        break
      case 'track':
        sound.toggle(true)
        sound.recording(sound.music === tracks[i] ? '' : tracks[i])
        show()
        break
      case 'seal':
        visit('library')
        break
      case 'lamp':
        world.model.desk.lamp.toggle()
        show()
        break
      case 'lights':
        if (world.here === 'bedroom' || world.here === 'bath') world.model[world.here].toggle()
        show()
        break
      case 'code':
      case 'terminal':
        editor(action)
        break
      case 'run':
        renderCode()
        break
      case 'desktop':
        workbench.reset()
        world.model.desk.home()
        world.edit(false)
        show()
        break
      case 'rig':
        if (world.here === 'tv') {
          index = i
          if (!i) visit('tv')
          else {
            world.lounge(i)
            show()
          }
        }
        break
      case 'movie': {
        const tv = world.model.tv
        sound.toggle(true)
        tv.play(i)
        view().innerHTML = `<div class="cinema">${b('minimize', icon('Minimize') + t('Return to room', 'بازگشت به اتاق'), 'plain')}</div>`
        $('.cinema').prepend(tv.screen.image)
        if (world.motion)
          $('.cinema').animate(
            [
              { transform: 'scale(.36)', opacity: 0.25 },
              { transform: 'scale(1)', opacity: 1 },
            ],
            { duration: 610, easing: 'cubic-bezier(.17,.8,.32,1)' },
          )
        break
      }
      case 'tvOff':
        world.model.tv.play(-1)
        show()
        break
    }
  }
  function reset() {
    camReady = false
    workbench.reset()
    if (world.here === 'desk') world.model.desk.home()
    piano.reset()
    letterField = undefined
    selectedBook = ''
    view().replaceChildren()
    clearTimeout(timer)
  }
  return {
    release: piano.release,
    pianoSurface: piano.surface,
    hasKey,
    start,
    advance,
    keydown,
    handle,
    click,
    contactForm,
    reset,
    show,
  }
}
