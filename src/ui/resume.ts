import {
  demo,
  evidence,
  fa,
  git,
  linkedin,
  email,
  name,
  pdf,
  profilePage,
  portrait,
  projects,
  skills,
  t,
  title,
} from '../content/profile'
import { icon, link } from './common'
import { composeUrl } from './gmail'
export const socials = () =>
  `<nav class="socials">${link(git, icon('Github', 20), '', 'GitHub')}${link(linkedin, icon('Linkedin', 20), '', 'LinkedIn')}${link(composeUrl, icon('Mail', 21), '', t('Email Alikia in Gmail', 'ارسال ایمیل به علی‌کیا در جیمیل'))}</nav>`
export function resume() {
  const clues = evidence()
  return `<article class="cv">
 <div class="cv-head"><img src="${portrait}" width="108" height="108" alt="${name()}"><div><div class="eyebrow">${title()}</div><h2>${name()}</h2></div></div>
 <div class="line">${link(composeUrl, email)}${link(git, 'GitHub ' + icon('ExternalLink', 14))}${link(linkedin, 'LinkedIn ' + icon('ExternalLink', 14))}${link(profilePage(), t('Project notes', 'شرح پروژه‌ها') + ' ' + icon('ExternalLink', 14))}</div>
 <p>${t('I build web applications in Tehran, from TypeScript interfaces to Python and Node.js APIs. Away from the keyboard, I play piano and make fresh pasta by hand.', 'در تهران برنامه‌های وب می‌سازم، از رابط کاربری تایپ‌اسکریپت تا API با پایتون و نود. در اوقات فراغت پیانو می‌زنم و پاستای دست‌ساز درست می‌کنم.')}</p>
 <h3>${t('Experience', 'سابقه کاری')}</h3>
 <b>${t('Software Developer · ISIRAN', 'توسعه‌دهنده نرم‌افزار · ایزایران')}</b>
 <p>${clues[4][1]}</p>
 <h3>${t('Skills', 'مهارت‌ها')}</h3>
 ${skills.map((s) => `<p><b>${s[fa ? 1 : 0]}</b> &nbsp; <bdi>${s[2]}</bdi></p>`).join('')}
 <h3>${t('Selected projects', 'پروژه‌های منتخب')}</h3>
 <p>${link(profilePage() + '#apartment', t('Tehran after dark', 'تهران پس از غروب') + ' ' + icon('ExternalLink', 14))} &nbsp; ${t('A bilingual Three.js apartment with a playable piano, adaptive graphics and Playwright tests.', 'آپارتمان سه‌بعدی دوزبانه با Three.js، پیانوی قابل نواختن، گرافیک تطبیقی و آزمون‌های پلی‌رایت.')}</p>
 ${[...projects]
   .sort((a, b) => Number(b[1] === 'MPM12') - Number(a[1] === 'MPM12'))
   .map(
     (p) =>
       `<p>${link(git + '/' + p[1], p[0] + ' ' + icon('ExternalLink', 14))} &nbsp; ${p[fa ? 3 : 2]} ${p[1] !== 'MPM12' ? link(demo(p[1]), t('Live demo', 'نمایش زنده') + ' ' + icon('ExternalLink', 13)) : ''}</p>`,
   )
   .join('')}
 <h3>${t('Education', 'تحصیلات')}</h3>
 <p>${t('Computer Science · Islamic Azad University, Science and Research Branch · 2023 – Present', 'علوم کامپیوتر · دانشگاه آزاد اسلامی واحد علوم و تحقیقات · ۲۰۲۳ تاکنون')}</p>
 <p>${t('Front-End Development · Parnian IT Institute · 2024 – 2025 · Highest honors', 'توسعه فرانت‌اند · آموزشگاه پارنیان · ۲۰۲۴ تا ۲۰۲۵ · رتبه ممتاز')}</p>
 <h3>${t('Languages', 'زبان‌ها')}</h3>
 <p>${t('Persian (native), English (fluent), French (beginner)', 'فارسی (زبان مادری)، انگلیسی (مسلط)، فرانسه (مقدماتی)')}</p>
 <div class="download"><a class="primary" href="${pdf}" download>${icon('Download')}${t('Download PDF', 'دانلود PDF انگلیسی')}</a>${link(composeUrl, t('Contact me', 'ارتباط با من'), 'plain')}</div></article>`
}
