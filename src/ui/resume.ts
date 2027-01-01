import {
  experience,
  jobDates,
  fa,
  git,
  linkedin,
  email,
  name,
  pdf,
  profilePage,
  portrait,
  featuredProjects,
  resumeSkills,
  t,
  title,
} from '../content/profile'
import { icon, link } from './common'
import { composeUrl } from './gmail'
export const socials = () =>
  `<nav class="socials">${link(git, icon('Github', 20), '', 'GitHub')}${link(linkedin, icon('Linkedin', 20), '', 'LinkedIn')}${link(composeUrl, icon('Mail', 21), '', t('Email Alikia in Gmail', 'ارسال ایمیل به علی‌کیا در جیمیل'))}</nav>`
export function resume() {
  return `<article class="cv">
 <div class="cv-head"><img src="${portrait}" width="108" height="108" alt="${name()}"><div><div class="eyebrow">${title()}</div><h2>${name()}</h2></div></div>
 <div class="line">${link(composeUrl, email)}${link(git, 'GitHub ' + icon('ExternalLink', 14))}${link(linkedin, 'LinkedIn ' + icon('ExternalLink', 14))}${link(profilePage(), t('Project notes', 'شرح پروژه‌ها') + ' ' + icon('ExternalLink', 14))}</div>
 <p>${t('I build web applications in Tehran with TypeScript, Python and Node.js. My projects range from a music dashboard to a 3D portfolio with a playable piano.', 'در تهران با تایپ‌اسکریپت، پایتون و نود برنامه‌های وب می‌سازم. از پروژه‌هایم می‌توان به پنل مدیریت موسیقی و نمونه‌کار سه‌بعدی با پیانوی قابل نواختن اشاره کرد.')}</p>
 <h3>${t('Experience', 'سابقه کاری')}</h3>
 <b>${t('Software Developer · ISIRAN', 'توسعه‌دهنده نرم‌افزار · ایزایران')} · ${jobDates()}</b>
 <p>${experience()}</p>
 <h3>${t('Selected projects', 'پروژه‌های منتخب')}</h3>
 <p>${link(profilePage() + '#apartment', t('Tehran after dark', 'تهران پس از غروب') + ' ' + icon('ExternalLink', 14))} &nbsp; ${t('A bilingual Three.js apartment with a playable piano, adaptive graphics and Playwright tests.', 'آپارتمان سه‌بعدی دوزبانه با Three.js، پیانوی قابل نواختن، گرافیک تطبیقی و آزمون‌های پلی‌رایت.')}</p>
 ${featuredProjects
   .map((project) => {
     const title = link(profilePage() + '#' + project.id, project.name + ' ' + icon('ExternalLink', 14))
     const source = project.source ? link(project.source, 'GitHub ' + icon('ExternalLink', 13)) : ''
     const live = project.live
       ? link(project.live, t('Live demo', 'نمایش زنده') + ' ' + icon('ExternalLink', 13))
       : ''
     return `<p>${title} &nbsp; <bdi>${project.stack}</bdi><br>${t(...project.summary)} ${source} ${live}</p>`
   })
   .join('')}
 <h3>${t('Skills', 'مهارت‌ها')}</h3>
 ${resumeSkills.map((s) => `<p><b>${s[fa ? 1 : 0]}</b> &nbsp; <bdi>${s[2]}</bdi></p>`).join('')}
 <h3>${t('Education', 'تحصیلات')}</h3>
 <p>${t('Computer Science · Islamic Azad University, Science and Research Branch · 2023 – Present', 'علوم کامپیوتر · دانشگاه آزاد اسلامی واحد علوم و تحقیقات · ۲۰۲۳ تاکنون')}</p>
 <p>${t('Front-End Development · Parnian IT Institute · 2024 – 2025 · Highest honors', 'توسعه فرانت‌اند · آموزشگاه پارنیان · ۲۰۲۴ تا ۲۰۲۵ · رتبه ممتاز')}</p>
 <h3>${t('Languages', 'زبان‌ها')}</h3>
 <p>${t('Persian (native), English (fluent), French (beginner)', 'فارسی (زبان مادری)، انگلیسی (مسلط)، فرانسه (مقدماتی)')}</p>
 <div class="download"><a class="primary" href="${pdf}" download>${icon('Download')}${t('Download PDF', 'دانلود PDF انگلیسی')}</a>${link(composeUrl, t('Contact me', 'ارتباط با من'), 'plain')}</div></article>`
}
