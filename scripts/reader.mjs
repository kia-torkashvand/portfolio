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
  const { t, name, title, portrait, git, linkedin, email, pdf, projects, skills, evidence, demo } =
    await loadProfile(fa)
  const contact =
    'https://mail.google.com/mail/?' + new URLSearchParams({ view: 'cm', fs: '1', to: email })
  const anchor = (url, label, cls = '') => '<a class="' + cls + '" href="' + url + '">' + label + '</a>'
  const lang = fa ? 'fa' : 'en'
  const visit = (id, label) =>
    anchor('./?visit=' + id + '&amp;lang=' + lang, label + ' <span aria-hidden="true">↗</span>')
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
        visit('desk', t('Try the editor', 'ویرایشگر')),
        visit('piano', t('Play piano', 'نواختن پیانو')),
        visit('archive', t('Open the archive', 'بایگانی')),
      ],
    },
    {
      id: 'MPM12',
      kind: t('Sharif University · Team project', 'دانشگاه شریف · پروژه گروهی'),
      title: t('Mini Podcasts', 'مینی پادکست'),
      tools: 'Django REST Framework · Celery · Redis · Cordova',
      text: t(
        'I took part in Sharif University’s mobile app design marathon. Our project explored how listeners could find one-to-five-minute podcasts and quickly decide what to play.',
        'در ماراتون طراحی اپلیکیشن موبایل دانشگاه شریف شرکت کردم. در پروژه گروهی ما، شنونده می‌تواند پادکست‌های یک تا پنج دقیقه‌ای پیدا کند و برای انتخاب قسمت مناسب از خلاصه آن کمک بگیرد.',
      ),
      detail: t(
        'The team documented a Python API, background tasks and an Android client. The repository describes how transcription, summaries and tags support discovery.',
        'مستندات تیم شامل API پایتون، اجرای کارها در پس‌زمینه و برنامه اندروید است. در مخزن پروژه کاربرد تبدیل گفتار به متن، خلاصه و برچسب‌گذاری برای کشف محتوا توضیح داده شده است.',
      ),
      proof: t(
        'The shared repository includes the server, mobile client, screenshots and project overview. The technologies listed here describe the team’s stack.',
        'مخزن مشترک شامل کد سرور، نسخه موبایل، تصاویر و معرفی پروژه است. فناوری‌های این بخش مربوط به کل تیم است.',
      ),
      links: [
        anchor(git + '/MPM12', t('Project repository', 'مخزن پروژه')),
        anchor('https://github.com/Revisto/MPM12', t('Original team repository', 'مخزن اصلی تیم')),
      ],
    },
    {
      id: 'library-manager',
      kind: t('Browser application', 'برنامه تحت وب'),
      title: t('Library Manager', 'مدیریت کتابخانه'),
      tools: 'JavaScript · HTML · CSS · localStorage',
      text: t(
        'I built a searchable book catalog. A single field matches titles, authors, publication years and categories.',
        'یک فهرست جست‌وجوپذیر کتاب ساختم که نام کتاب، نویسنده، سال انتشار و دسته‌بندی را در یک فیلد جست‌وجو می‌کند.',
      ),
      detail: t(
        'Browser storage keeps the catalog between visits with no account or server. It also ties the collection to one browser profile. Clearing site data removes the records.',
        'ذخیره‌سازی مرورگر، کتاب‌ها را بدون حساب کاربری یا سرور نگه می‌دارد. در نتیجه، فهرست به همان مرورگر وابسته است و با پاک کردن داده‌های سایت حذف می‌شود.',
      ),
      proof: t(
        'Add a sample book, reload the demo and search for its author. The record should still appear.',
        'یک کتاب آزمایشی وارد کن، صفحه را دوباره بارگذاری کن و نام نویسنده را جست‌وجو کن. کتاب باید همچنان در فهرست باشد.',
      ),
      links: [
        anchor(demo(projects[0][1]), t('Live demo', 'اجرای برنامه')),
        anchor(git + '/library-manager/blob/main/index.html', t('Read the code', 'مشاهده کد')),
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
 <div class="line"><h3>${t('Software Developer', 'توسعه‌دهنده نرم‌افزار')}</h3><small>${t('ISIRAN · Current', 'ایزایران · شاغل')}</small></div>
 <p>${evidence()[4][1]}</p>
 </section>
 <section><h2>${t('Selected projects', 'پروژه‌های منتخب')}</h2>
 ${cases
   .map(
     (v, i) => `<article id="${v.id}">
 <div class="label">0${i + 1} <i></i> ${v.kind}</div>
 <h3><a href="#${v.id}">${v.title}</a></h3>
 <bdi class="tools">${v.tools}</bdi><p>${v.text}</p>
 <details ${i === 0 ? 'open' : ''}><summary>${t('Engineering notes', 'جزئیات فنی')}</summary><div><p>${v.detail}</p><p>${v.proof}</p></div></details>
 <nav>${v.links.join('')}</nav></article>`,
   )
   .join('')}
 </section>
 <section><h2>${t('Skills', 'مهارت‌ها')}</h2>
 <dl>${skills.map((s) => '<dt>' + s[fa ? 1 : 0] + '</dt><dd><bdi>' + s[2] + '</bdi></dd>').join('')}</dl></section>
 <section><h2>${t('Education', 'تحصیلات')}</h2>
 <p>${t('Computer science at Islamic Azad University, Science and Research Branch, since 2023.', 'دانشجوی علوم کامپیوتر دانشگاه آزاد اسلامی واحد علوم و تحقیقات از ۲۰۲۳.')}</p>
 <p>${t('Graduated with highest honors from Parnian IT Institute’s front-end program, 2024–2025.', 'فارغ‌التحصیل دوره فرانت‌اند پارنیان با رتبه ممتاز، ۲۰۲۴ تا ۲۰۲۵.')}</p></section>
 <footer>${anchor('#top', t('Back to top', 'بازگشت به بالا') + ' ↑')}${anchor(contact, t('Contact me', 'ارتباط با من') + ' ↗')}</footer>
 </div></main>`
}
