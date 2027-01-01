export let fa = typeof localStorage !== 'undefined' && localStorage.lang === 'fa'
export function language(persian: boolean) {
  fa = persian
  if (typeof document === 'undefined') return
  localStorage.lang = fa ? 'fa' : 'en'
  document.documentElement.lang = localStorage.lang
  document.documentElement.dir = fa ? 'rtl' : 'ltr'
}
export const t = (en: string, ir: string) => (fa ? ir : en)
export const name = () => t('Alikia Torkashvand', 'علی‌کیا ترکاشوند')
export const title = () => t('Full-Stack Developer', 'توسعه‌دهنده فول‌استک')
export const git = 'https://github.com/kia-torkashvand'
export const linkedin = 'https://www.linkedin.com/in/kia-torkashvand-23b98b332/'
export const email = 'a.kia.torkashvand@gmail.com'
export const portrait = './media/portrait.jpg'
export const pdf = './Alikia-Torkashvand.pdf'
export const skills = [
  [
    'Front end',
    'رابط کاربری',
    'JavaScript, TypeScript, React, Next.js, HTML, CSS, Sass, Tailwind, Bootstrap',
  ],
  ['Back end', 'سمت سرور', 'Node.js, Express, Python, Django, Django REST Framework, REST APIs'],
  ['Data', 'داده‌ها', 'SQL, PostgreSQL, MySQL, Prisma, Sequelize'],
  ['Tools', 'ابزارها', 'Docker, Linux, Git, GitHub'],
]
export const demo = (repo: string) => 'https://kia-torkashvand.github.io/' + repo + '/'
export const projects = [
  [
    'Library Manager',
    'library-manager',
    'A JavaScript library manager that stores book records locally between visits.',
    'مدیریت کتابخانه با جاوااسکریپت و ذخیره اطلاعات کتاب‌ها در حافظه محلی مرورگر.',
  ],
  [
    'Pato Restaurant',
    'group-project-pato-restaurant',
    'A restaurant site built as a team using HTML and CSS.',
    'پروژه گروهی طراحی رابط کاربری یک رستوران.',
  ],
  [
    'Glint',
    'first-tailwind-project-glint',
    'A multi-section agency landing page styled with Tailwind CSS.',
    'اولین تجربه من در پیاده‌سازی طرح با تیلویند.',
  ],
  [
    'Parallax',
    'parallax-project',
    'Layered images move at different speeds as you scroll through a film-inspired site.',
    'آزمایشی برای ایجاد حس عمق با اسکرول.',
  ],
  [
    'Card Input',
    'card-input-js',
    'An interactive card form and visual preview in JavaScript.',
    'تمرین جاوااسکریپت برای ورود اطلاعات کارت.',
  ],
  [
    'Mini Podcasts',
    'MPM12',
    'A short-form podcast platform from Sharif University’s mobile app design marathon.',
    'پلتفرم پادکست کوتاه در ماراتون طراحی اپلیکیشن موبایل دانشگاه شریف.',
  ],
]
export const evidence = () => [
  [
    t('Beginnings', 'شروع مسیر'),
    t(
      'I’m Alikia, a developer in Tehran. I started studying computer science at the Science and Research Branch of Islamic Azad University in 2023.',
      'من علی‌کیا هستم، برنامه‌نویسی در تهران. از سال ۲۰۲۳ در دانشگاه آزاد اسلامی واحد علوم و تحقیقات، علوم کامپیوتر می‌خوانم.',
    ),
  ],
  [
    t('The interface', 'رابط کاربری'),
    t(
      'From 2024 to 2025 I studied front-end development at Parnian IT Institute and graduated with highest honors. I build interfaces with TypeScript, React and Next.js.',
      'از ۲۰۲۴ تا ۲۰۲۵ در آموزشگاه پارنیان، فرانت‌اند یاد گرفتم و با رتبه ممتاز فارغ‌التحصیل شدم. با تایپ‌اسکریپت، ری‌اکت و نکست کار می‌کنم.',
    ),
  ],
  [
    t('Behind the screen', 'پشت صحنه'),
    t(
      'My back-end toolkit includes Express, Django REST Framework, PostgreSQL and MySQL. I work with SQL, Prisma and Sequelize.',
      'برای توسعه سمت سرور از اکسپرس، جنگو رست، پستگرس و مای‌اس‌کیوال استفاده می‌کنم. با SQL، پریزما و سیکوئلایز کار می‌کنم.',
    ),
  ],
  [
    t('The workshop', 'کارگاه'),
    t(
      'My projects include a library manager, a restaurant site built with a team, and experiments in scroll-driven design. The archive drawers hold the source links.',
      'مدیریت کتابخانه، وب‌سایت گروهی رستوران و آزمایش‌های پارالاکس از کارهای من هستند. پیوندهای کد در بایگانی است.',
    ),
  ],
  [
    t('Across Iran', 'در سراسر ایران'),
    t(
      'I work at ISIRAN, where I’ve spent a year developing nationwide software projects for Iran’s Ministry of Education.',
      'در ایزایران مشغول کارم و یک سال است که روی توسعه پروژه‌های کشوری وزارت آموزش و پرورش کار می‌کنم.',
    ),
  ],
  [
    t('Off the clock', 'خارج از ساعت کار'),
    t(
      'When I close my laptop, I play piano, get lost in story-driven games, or roll fresh pasta by hand for fettuccine Alfredo.',
      'وقتی لپ‌تاپم را می‌بندم پیانو می‌زنم، بازی‌های داستانی می‌کنم یا برای فتوچینی آلفردو خمیر تازه درست می‌کنم.',
    ),
  ],
  [
    name(),
    t(
      'Full-stack developer based in Tehran, working across interfaces, APIs and databases. Open my résumé or send me a message at the writing desk.',
      'توسعه‌دهنده فول‌استک در تهران. رزومه‌ام را باز کنید یا پشت میز تحریر برایم پیام بگذارید.',
    ),
  ],
]
export const spaces = {
  board: ['Investigation board', 'تابلوی سرنخ‌ها'],
  desk: ['Workstation', 'میز کار'],
  archive: ['Project archive', 'بایگانی پروژه‌ها'],
  library: ['Skills library', 'کتابخانه مهارت‌ها'],
  piano: ['Grand piano', 'پیانوی گرند'],
  tv: ['Gaming lounge', 'اتاق بازی'],
  kitchen: ['Kitchen', 'آشپزخانه'],
  contact: ['Writing desk', 'میز تحریر'],
  awards: ['Achievements', 'دستاوردها'],
  bedroom: ['Bedroom', 'اتاق خواب'],
  bath: ['Bathroom', 'حمام'],
  secret: ['Hidden studio', 'استودیوی مخفی'],
} as const
export type Place = keyof typeof spaces
export const places = Object.keys(spaces) as Place[]
export const label = (id: Place) => spaces[id][fa ? 1 : 0]
declare const __PIANO_FILES__: string[]
export const tracks = typeof __PIANO_FILES__ === 'undefined' ? [] : __PIANO_FILES__
export const profilePage = () => (fa ? './profile-fa.html' : './profile.html')
