import { readFile } from 'node:fs/promises'
import { transformWithEsbuild } from 'vite'

// One data source for the apartment, PDF and both language versions of the
// standalone profile. No game runtime or client script is needed to read it.
export async function loadProfile(fa = false) {
  const source = await readFile('src/content/profile.ts', 'utf8')
  const { code } = await transformWithEsbuild(source, 'profile.ts', { loader: 'ts' })
  const data = await import(
    'data:text/javascript;base64,' + Buffer.from(code).toString('base64') + (fa ? '#fa' : '#en')
  )
  data.language(fa)
  return data
}
export function reader() {
  return {
    name: 'standalone-profile',
    transformIndexHtml: async (html, context) => {
      if (!html.includes('<!--PROFILE-->')) return html
      const fa = context.filename.endsWith('profile-fa.html')
      return html.replace('<!--PROFILE-->', await content(fa))
    },
  }
}
async function content(fa) {
  const {
    t,
    name,
    title,
    portrait,
    git,
    linkedin,
    email,
    pdf,
    projects,
    resumeSkills,
    experience,
    jobDates,
  } = await loadProfile(fa)
  const contact =
    'https://mail.google.com/mail/?' + new URLSearchParams({ view: 'cm', fs: '1', to: email })
  const anchor = (url, label, cls = '') => '<a class="' + cls + '" href="' + url + '">' + label + '</a>'
  const lang = fa ? 'fa' : 'en'
  const visit = (id, label) =>
    anchor('./?visit=' + id + '&amp;lang=' + lang, label + ' <span aria-hidden="true">↗</span>')
  const feature = (id) => {
    const project = projects.find((p) => p.id === id)
    const { name: title, stack: tools, summary, source, live } = project
    return {
      id,
      title,
      tools,
      text: t(...summary),
      links: [
        ...(source ? [anchor(source, t('View source', 'مشاهده کد'))] : []),
        ...(live ? [anchor(live, t('Live demo', 'اجرای برنامه'))] : []),
      ],
    }
  }
  const cases = [
    {
      id: 'apartment',
      kind: t('Personal portfolio', 'نمونه‌کار شخصی'),
      title: t('Tehran after dark', 'تهران پس از غروب'),
      tools: 'TypeScript · Three.js · Web Audio · Playwright',
      text: t(
        'I wanted visitors to hear a piano, open a project drawer and explore my work from inside a rainy Tehran apartment. Anyone in a hurry can read this page without downloading the 3D scene.',
        'می‌خواستم مهمان‌هایم در یک آپارتمان بارانی در تهران پیانو بنوازند و کشوی پروژه‌هایم را باز کنند. برای مرور سریع‌تر می‌توان همین صفحه را بدون بارگیری محیط سه‌بعدی خواند.',
      ),
      detail: t(
        'Repeated objects share geometry. The renderer groups them by location so it can skip an entire set of objects outside the camera view. The trade-off is more draw calls when several areas are visible together.',
        'اشیای تکراری از هندسه مشترک استفاده می‌کنند. گروه‌بندی مکانی اجازه می‌دهد اشیای بیرون کادر یک‌جا کنار گذاشته شوند. هزینه این کار افزایش تعداد فراخوانی‌های رندر هنگام نمایش هم‌زمان چند بخش است.',
      ),
      proof: t(
        'Playwright walks through the room on desktop and touch layouts. A separate test throttles the network and checks that opening the archive after entry makes no new requests to the site.',
        'با پلی‌رایت مسیرهای دسکتاپ و لمسی بررسی می‌شوند. یک آزمون جدا با محدود کردن سرعت شبکه بررسی می‌کند که باز کردن بایگانی پس از ورود، درخواست تازه‌ای به سایت نفرستد.',
      ),
      links: [
        anchor(git + '/portfolio', t('Source code', 'کد منبع')),
        visit('desk', t('Try the editor', 'ویرایشگر')),
        visit('piano', t('Play piano', 'نواختن پیانو')),
        visit('archive', t('Open the archive', 'بایگانی')),
      ],
    },
    {
      ...feature('agent-uiEnhancer'),
      kind: t('Developer tool', 'ابزار توسعه'),
      detail: t(
        'The tool reads a project brief and collects relevant source files while skipping dependencies and build output. It checks every proposed edit for a file type, path, language and nonempty content.',
        'ابزار توضیحات پروژه و فایل‌های مرتبط را می‌خواند و از وابستگی‌ها و خروجی ساخت می‌گذرد. سپس نوع فایل، مسیر، زبان و محتوای هر تغییر پیشنهادی را بررسی می‌کند.',
      ),
      proof: t(
        'The repository includes a React task card before and after the changes. Compare the two components or inspect the validation rules directly.',
        'مخزن شامل دو نسخه از یک کارت وظیفه در ری‌اکت است. می‌توانید دو نسخه را مقایسه کنید یا قواعد اعتبارسنجی را بخوانید.',
      ),
      links: [
        ...feature('agent-uiEnhancer').links,
        anchor(
          git + '/agent-uiEnhancer/tree/main/agent/examples',
          t('Compare examples', 'مقایسه نمونه‌ها'),
        ),
        anchor(
          git + '/agent-uiEnhancer/blob/main/agent/ui_agent/output_validator.py',
          t('Read validator', 'اعتبارسنجی'),
        ),
      ],
    },
    {
      ...feature('moonlit'),
      kind: t('Private project', 'پروژه خصوصی'),
    },
    {
      ...feature('library-manager'),
      kind: t('Browser application', 'برنامه تحت وب'),
      detail: t(
        'Browser storage makes this catalog usable without an account or server. Clearing the browser’s site data also clears the records.',
        'ذخیره‌سازی در مرورگر به حساب کاربری یا سرور نیاز ندارد. پاک کردن داده‌های سایت، فهرست کتاب‌ها را هم حذف می‌کند.',
      ),
      proof: t(
        'Add a book, reload the demo and search for part of its author’s name. Then search by year or category to find the same record.',
        'یک کتاب اضافه کن، صفحه را دوباره بارگذاری کن و بخشی از نام نویسنده، سال یا دسته‌بندی را جست‌وجو کن.',
      ),
    },
    {
      ...feature('MPM12'),
      kind: t('Sharif University · Team project', 'دانشگاه شریف · پروژه گروهی'),
      detail: t(
        'The team built an Android client in Cordova and used Django REST Framework for the API. Background jobs handle transcription and summaries.',
        'تیم برای برنامه اندروید از کوردووا و برای API از جنگو رست استفاده کرد. تبدیل گفتار به متن و خلاصه‌سازی در پس‌زمینه اجرا می‌شوند.',
      ),
      proof: t(
        'The shared project includes the mobile interface, API and screenshots. The stack here describes the team’s work.',
        'مخزن مشترک شامل رابط موبایل، API و تصاویر است. فناوری‌های این بخش مربوط به کل تیم است.',
      ),
      links: [
        anchor('https://github.com/Revisto/MPM12', t('Team repository', 'مخزن تیم')),
        anchor(git + '/MPM12/tree/master/screenshots', t('Screenshots', 'تصاویر')),
      ],
    },
  ]
  return `<header id="top">
 <a class="monogram" href="./" aria-label="${t('Home', 'خانه')}"><img src="./mark.svg" width="48" height="44" alt="AT"></a>
 <nav>${anchor(fa ? './profile.html' : './profile-fa.html', fa ? 'English' : 'فارسی')}${anchor('./?lang=' + lang, t('Explore apartment', 'بازدید از خانه') + ' ↗')}${anchor(pdf, t('Résumé PDF', 'رزومه PDF'), 'gold')}</nav></header>
 <main>
 <aside>
 <img class="photo" src="${portrait}" width="122" height="122" alt="${name()}">
 <p class="label">${title()}</p><h1>${name()}</h1>
 <p>${t('Tehran, Iran', 'تهران، ایران')}</p>
 <p class="summary">${t('I build web applications with TypeScript, Python and Node.js. Away from the screen, I play piano and make fresh pasta by hand.', 'با تایپ‌اسکریپت، پایتون و نود برنامه‌های وب می‌سازم. در اوقات فراغت پیانو می‌زنم و پاستای دست‌ساز درست می‌کنم.')}</p>
 ${anchor(contact, '<bdi>' + email + '</bdi>', 'mail')}
 <nav>${anchor(git, 'GitHub ↗')}${anchor(linkedin, 'LinkedIn ↗')}</nav>
 </aside>
 <div class="work">
 <section><h2>${t('Experience', 'تجربه کاری')}</h2>
 <div class="line"><h3>${t('Software Developer', 'توسعه‌دهنده نرم‌افزار')}</h3><small>${t('ISIRAN', 'ایزایران')} · ${jobDates()}</small></div>
 <p>${experience()}</p>
 </section>
 <section><h2>${t('Selected projects', 'پروژه‌های منتخب')}</h2>
 ${cases
   .map(
     (v, i) => `<article id="${v.id}">
 <div class="label">0${i + 1} <i></i> ${v.kind}</div>
 <h3><a href="#${v.id}">${v.title}</a></h3>
 <bdi class="tools">${v.tools}</bdi><p>${v.text}</p>
 ${v.detail ? `<details ${i === 0 ? 'open' : ''}><summary>${t('Engineering notes', 'جزئیات فنی')}</summary><div><p>${v.detail}</p><p>${v.proof}</p></div></details>` : ''}
 ${v.links.length ? '<nav>' + v.links.join('') + '</nav>' : ''}</article>`,
   )
   .join('')}
 </section>
 <section><h2>${t('Earlier web projects', 'پروژه‌های قبلی وب')}</h2>
 ${projects
   .filter((p) => !p.featured)
   .map(
     (p) =>
       `<p>${anchor(p.source, p.name)} · <bdi>${p.stack}</bdi> · ${anchor(p.live, t('Live demo', 'نمایش زنده'))}</p>`,
   )
   .join('')}
 </section>
 <section><h2>${t('Skills', 'مهارت‌ها')}</h2>
 <dl>${resumeSkills.map((s) => '<dt>' + s[fa ? 1 : 0] + '</dt><dd><bdi>' + s[2] + '</bdi></dd>').join('')}</dl></section>
 <section><h2>${t('Education', 'تحصیلات')}</h2>
 <p>${t('Computer science at Islamic Azad University, Science and Research Branch, since 2023.', 'دانشجوی علوم کامپیوتر دانشگاه آزاد اسلامی واحد علوم و تحقیقات از ۲۰۲۳.')}</p>
 <p>${t('Graduated with highest honors from Parnian IT Institute’s front-end program, 2024–2025.', 'فارغ‌التحصیل دوره فرانت‌اند پارنیان با رتبه ممتاز، ۲۰۲۴ تا ۲۰۲۵.')}</p></section>
 <footer>${anchor('#top', t('Back to top', 'بازگشت به بالا') + ' ↑')}${anchor(contact, t('Contact me', 'ارتباط با من') + ' ↗')}</footer>
 </div></main>`
}
