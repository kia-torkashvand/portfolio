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
    git,
    linkedin,
    email,
    pdf,
    projects,
    resumeSkills,
    experience,
    jobDates,
    portrait,
  } = await loadProfile(fa)
  const source = await readFile('src/content/cases.ts', 'utf8')
  const { code } = await transformWithEsbuild(source, 'cases.ts', { loader: 'ts' })
  const { caseStudies } = await import(
    'data:text/javascript;base64,' + Buffer.from(code).toString('base64')
  )
  const cases = caseStudies(t, projects, git)
  const lang = fa ? 'fa' : 'en'
  const visit = (id, detail = '') => './?visit=' + id + '&amp;lang=' + lang + detail
  const jump = (href, caption, cls = '') =>
    `<a href="${href}" class="${cls}">${caption}<span aria-hidden="true">↗</span></a>`
  const download = `<a class="download" download href="${pdf}">${t('Download résumé', 'دانلود رزومه')} <svg aria-hidden="true" viewBox="0 0 20 20" width="17" height="17"><path d="M10 2v11m-5-5 5 5 5-5M3 13v4h14v-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></a>`
  const art = (v) => {
    const photo = (file, alt) => `<img loading="lazy" src="./media/${file}" alt="${alt}">`
    if (v.id === 'MPM12')
      return photo('case-discover.webp', t('Browse shows', 'مرور برنامه‌ها')) + photo(v.image, v.alt)
    if (v.image) return photo(v.image, v.alt)
    return `<div class="playlist" role="img" aria-label="${v.alt}" dir="ltr"><i></i><div><small>${v.tag}</small>Moonlit<span>01　Blue hour</span><span>02　Rain study</span></div></div>`
  }
  const projectsTitle = t('Selected projects', 'پروژه‌های منتخب')
  const item = (v) => {
    const room = v.id === 'apartment',
      preview = visit('desk', '&amp;case=' + v.id)
    return `<article id="${v.id}">
   <a class="art ${v.id}" href="${room ? visit('piano') : preview}" aria-label="${v.title} · ${v.demo}">${art(v)}</a>
   <section class="story"><small>${v.tag}</small><h3><a href="#${v.id}">${v.title}</a></h3>
   <bdi class="stack">${v.stack}</bdi>
   <p>${v.summary}</p>
   <nav class="project-links">
   ${room ? jump(visit('piano'), v.demo, 'run') : v.live ? jump(v.live, t('Live demo', 'اجرای زنده'), 'run') : ''}
   ${room ? jump(visit('desk'), t('Workstation', 'میز کار')) : jump(preview, v.demo, v.live ? '' : 'run')}
   ${v.source ? jump(v.source, v.id === 'MPM12' ? t('Team GitHub', 'گیت‌هاب تیم') : 'GitHub') : ''}</nav>
   <details><summary>${t('Engineering notes', 'جزئیات فنی')} <span>${v.metric}</span></summary>
    <div><h4>${t('Problem', 'مسئله')}</h4><p>${v.challenge}</p>
    <h4>${t('Implementation', 'پیاده‌سازی')}</h4><p>${v.approach}</p>
    <ol aria-label="${t('Architecture', 'معماری')}">${v.path.map((s) => '<li><bdi>' + s + '</bdi></li>').join('')}</ol>
    <h4>${t('Technical challenge', 'چالش فنی')}</h4><p>${v.tradeoff}</p>
    <h4>${t('Verification', 'بررسی نتیجه')}</h4><p>${v.proof}</p>
    ${room ? jump(visit('desk', '&amp;case=engineering'), t('Open the engineering dashboard', 'مشاهده داشبورد مهندسی')) : ''}
    ${v.id === 'agent-uiEnhancer' ? jump(git + '/agent-uiEnhancer/tree/main/tests', t('Read the tests', 'بررسی آزمون‌ها')) : ''}
    </div></details></section></article>`
  }
  return `<div class="cover" id="top">
 <header class="wrap"><a class="mark" href="./" aria-label="${t('Home', 'خانه')}"><img width="49" height="44" alt="AT" src="./mark.svg"></a>
 <nav><a href="#work">${t('Work', 'کارها')}</a><a href="#background">${t('Experience', 'تجربه')}</a><a href="#skills">${t('Skills', 'مهارت‌ها')}</a><a href="#contact">${t('Contact', 'تماس')}</a></nav>
 <a class="lang" href="${fa ? './profile.html' : './profile-fa.html'}" lang="${fa ? 'en' : 'fa'}">${fa ? 'English' : 'فارسی'}</a>
 ${jump('./?lang=' + lang, t('Enter apartment', 'ورود به خانه'), 'room')}</header>
 <section class="wrap intro">
   <div class="who"><img src="${portrait}" width="62" height="62" alt="${name()}"><div><strong>${title()}</strong><span>${t('Tehran, Iran', 'تهران، ایران')}</span></div></div>
   <h1>${name()}</h1>
   <p>${t('I build web applications with TypeScript, React and Python. My work spans browser interfaces, REST APIs and SQL databases.', 'با تایپ‌اسکریپت، ری‌اکت و پایتون برنامه‌های وب می‌سازم. کارم از رابط کاربری مرورگر تا طراحی API و پایگاه‌های داده SQL را در بر می‌گیرد.')}</p>
   <nav>${download}${jump(git, 'GitHub')}${jump(linkedin, 'LinkedIn')}${jump('mailto:' + email, t('Email', 'ایمیل'))}</nav>
 </section></div>
 <main class="wrap">
 <section id="work"><div class="section-top"><h2>${projectsTitle}</h2><a href="#background">${t('Skip to experience', 'تجربه کاری')} ↓</a></div>
 ${cases.map(item).join('')}
 <details class="more"><summary>${t('Earlier web projects', 'پروژه‌های قبلی وب')}</summary>
 ${projects
   .filter((p) => !p.featured)
   .map(
     (p) =>
       `<div><bdi>${p.name}</bdi>${jump(p.source, 'GitHub')}${jump(p.live, t('Demo', 'نمایش'))}</div>`,
   )
   .join('')}</details></section>
 <div class="history">
 <section id="background"><h2>${t('Experience & education', 'تجربه و تحصیلات')}</h2>
 <div class="timeline">
 <div><small>${jobDates()}</small><h4>${t('Software Developer · ISIRAN', 'توسعه‌دهنده نرم‌افزار · ایزایران')}</h4><p>${experience()}</p></div>
 <div><small>${t('2024–2025', '۲۰۲۴ تا ۲۰۲۵')}</small><h4>${t('Front-End Development', 'توسعه فرانت‌اند')}</h4><p>${t('Parnian IT Institute · Graduated with highest honors', 'آموزشگاه پارنیان · فارغ‌التحصیل با رتبه ممتاز')}</p></div>
 <div><small>${t('2024', '۲۰۲۴')}</small><h4>${t('Sharif University mobile app marathon', 'ماراتون اپلیکیشن دانشگاه شریف')}</h4><p>${t('Mini Podcasts · Mobile interface and backend, as part of a team', 'مینی پادکست · مشارکت در توسعه رابط کاربری و بک‌اند')}</p></div>
 <div><small>${t('2023–Present', '۲۰۲۳ تاکنون')}</small><h4>${t('Computer Science', 'علوم کامپیوتر')}</h4><p>${t('Islamic Azad University, Science and Research Branch', 'دانشگاه آزاد اسلامی، واحد علوم و تحقیقات')}</p></div>
 </div>${jump(visit('board'), t('Explore my timeline in 3D', 'مشاهده مسیر در فضای سه‌بعدی'))}</section>
 <section id="skills"><h2>${t('Skills', 'مهارت‌ها')}</h2><dl>${resumeSkills.map((s) => '<dt>' + s[fa ? 1 : 0] + '</dt><dd><bdi>' + s[2] + '</bdi></dd>').join('')}<dt>${t('Languages', 'زبان‌ها')}</dt><dd>${t('Persian (native), English (fluent), French (beginner)', 'فارسی (زبان مادری)، انگلیسی (مسلط)، فرانسه (مقدماتی)')}</dd></dl></section>
 </div>
 <section id="contact"><h2>${t('Get in touch', 'تماس با من')}</h2>${jump('mailto:' + email, '<bdi>' + email + '</bdi>')}${download}</section>
 </main><footer class="wrap">${name()}<a href="#top">${t('Back to top', 'بازگشت به بالا')} ↑</a></footer>`
}
