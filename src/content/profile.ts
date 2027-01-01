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
export const portfolioUrl = 'https://kia-torkashvand.github.io/portfolio/'
export const demo = (repo: string) => 'https://kia-torkashvand.github.io/' + repo + '/'

// A source link is always explicit. Private work has a public summary only.
export interface Project {
  id: string
  name: string
  stack: string
  summary: [string, string]
  source?: string
  live?: string
  thumbnail?: number
  featured?: boolean
}
export const projects: Project[] = [
  {
    id: 'agent-uiEnhancer',
    name: 'UI Enhancer',
    stack: 'Python · Flask · React',
    source: git + '/agent-uiEnhancer',
    live: demo('agent-uiEnhancer'),
    featured: true,
    summary: [
      'Built a Python CLI and Flask API to validate proposed React edits before export. Added 19 Python tests, a live React comparison and browser checks in GitHub Actions.',
      'برای بررسی تغییرات ری‌اکت پیش از ذخیره، خط فرمان پایتون و API فلاسک ساختم. ۱۹ آزمون پایتون و مقایسه تعاملی را با آزمون مرورگر همراه کردم.',
    ],
  },
  {
    id: 'moonlit',
    name: 'Moonlit',
    stack: 'Next.js · TypeScript · Supabase',
    featured: true,
    summary: [
      'Built a private music dashboard with track uploads, duplicate detection, drag-and-drop playlist ordering and listening statistics.',
      'یک پنل خصوصی مدیریت موسیقی برای بارگذاری آهنگ، شناسایی موارد تکراری، مرتب‌سازی فهرست‌های پخش و مرور آمار شنیدن ساختم.',
    ],
  },
  {
    id: 'library-manager',
    name: 'Library Manager',
    stack: 'JavaScript · HTML · CSS · localStorage',
    source: git + '/library-manager',
    live: demo('library-manager'),
    thumbnail: 0,
    featured: true,
    summary: [
      'Implemented a search across titles, authors, years and categories in a browser-based book catalog. Saved records locally so readers can return without signing in.',
      'فهرست کتابی ساختم که نام کتاب، نویسنده، سال و دسته‌بندی را با یک جست‌وجو بررسی می‌کند و داده‌ها را در مرورگر نگه می‌دارد.',
    ],
  },
  {
    id: 'MPM12',
    name: 'Mini Podcasts',
    stack: 'Django REST Framework · Celery · Redis · Cordova',
    source: git + '/MPM12',
    featured: true,
    summary: [
      'I worked on the mobile interface and backend for a short-form podcast app at Sharif University’s mobile app design marathon. Our team paired Cordova with Django REST Framework.',
      'در ماراتون طراحی اپلیکیشن دانشگاه شریف روی رابط موبایل و بک‌اند برنامه پادکست کوتاه کار کردم. تیم ما کوردووا را به API جنگو متصل کرد.',
    ],
  },
  {
    id: 'first-tailwind-project-glint',
    name: 'Glint',
    stack: 'Tailwind CSS · HTML',
    source: git + '/first-tailwind-project-glint',
    live: demo('first-tailwind-project-glint'),
    thumbnail: 2,
    summary: [
      'Built a responsive agency page with Tailwind CSS. The project grid and navigation adapt to the available screen width.',
      'یک صفحه معرفی آژانس با تیلویند ساختم که چیدمان پروژه‌ها و پیمایش آن متناسب با عرض نمایشگر تغییر می‌کند.',
    ],
  },
  {
    id: 'parallax-project',
    name: 'Parallax',
    stack: 'JavaScript · CSS',
    source: git + '/parallax-project',
    live: demo('parallax-project'),
    thumbnail: 3,
    summary: [
      'An early experiment in scroll-driven depth. JavaScript scales background layers and moves the text independently.',
      'آزمایشی برای ایجاد حس عمق هنگام اسکرول با تغییر مقیاس لایه‌های زمینه و حرکت جداگانه متن در جاوااسکریپت.',
    ],
  },
  {
    id: 'group-project-pato-restaurant',
    name: 'Pato Restaurant',
    stack: 'HTML · CSS Grid',
    source: git + '/group-project-pato-restaurant',
    live: demo('group-project-pato-restaurant'),
    thumbnail: 1,
    summary: [
      'Our team built a restaurant website with CSS Grid, image galleries and animated transitions.',
      'در یک پروژه گروهی، وب‌سایت رستورانی با چیدمان گرید، گالری عکس و انیمیشن‌های سی‌اس‌اس ساختیم.',
    ],
  },
  {
    id: 'card-input-js',
    name: 'Card Input',
    stack: 'JavaScript · HTML · CSS',
    source: git + '/card-input-js',
    live: demo('card-input-js'),
    thumbnail: 4,
    summary: [
      'An interactive form that updates a card preview as you type. Try it with fictional details only.',
      'فرمی که پیش‌نمایش کارت را هم‌زمان با تایپ تغییر می‌دهد. فقط از اطلاعات ساختگی استفاده کنید.',
    ],
  },
]
export const featuredProjects = projects.filter((p) => p.featured)
export const resumeSkills = [
  [
    'Front end',
    'رابط کاربری',
    'TypeScript, JavaScript, React, Next.js, HTML, CSS, Tailwind CSS, Three.js',
  ],
  ['Back end', 'سمت سرور', 'Python, Django, Django REST Framework, Flask, Node.js, Express, REST APIs'],
  ['Data', 'داده‌ها', 'SQL, PostgreSQL, MySQL, Supabase, Prisma, Sequelize'],
  ['Tools', 'ابزارها', 'Git, Docker, Linux, Playwright, GitHub Actions'],
]
export const jobDates = () => t('2025–Present', 'آذر ۱۴۰۴ تاکنون')
export const experience = () =>
  t(
    'Built full-stack software from scratch and support nationwide systems now in use.',
    'نرم‌افزارهای فول‌استک را از پایه توسعه داده‌ام و از سامانه‌های سراسری در حال استفاده پشتیبانی می‌کنم.',
  )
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
    t('From browser to database', 'از مرورگر تا پایگاه داده'),
    t(
      'My back-end toolkit includes Express, Django REST Framework, PostgreSQL and MySQL. I work with SQL, Prisma and Sequelize.',
      'برای توسعه سمت سرور از اکسپرس، جنگو رست، پستگرس و مای‌اس‌کیوال استفاده می‌کنم. با SQL، پریزما و سیکوئلایز کار می‌کنم.',
    ),
  ],
  [
    t('Mini Podcasts', 'مینی پادکست'),
    t(
      'At Sharif University’s mobile app design marathon, I worked on both the mobile interface and backend. Our team built a Persian podcast app for episodes lasting one to five minutes.',
      'در ماراتون طراحی اپلیکیشن دانشگاه شریف، در توسعه رابط موبایل و بک‌اند مشارکت کردم. تیم ما برنامه‌ای فارسی برای پادکست‌های یک تا پنج دقیقه‌ای ساخت.',
    ),
  ],
  [t('Software Developer · ISIRAN', 'توسعه‌دهنده نرم‌افزار · ایزایران'), experience()],
  [
    t('Personal projects', 'پروژه‌های شخصی'),
    t(
      'I built UI Enhancer to review changes to React components. I also brought my piano into this apartment with Three.js, Web Audio and controls for chords and sustain.',
      'ابزار UI Enhancer را برای بررسی تغییرات ری‌اکت ساختم. برای این خانه نیز پیانویی با Three.js و Web Audio و امکان نواختن آکورد طراحی کردم.',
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
