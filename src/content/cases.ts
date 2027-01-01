// Shared by the two static profiles and the workstation. No browser or GPU dependencies.
type Translate = (en: string, fa: string) => string
type Project = {
  id: string
  name: string
  stack: string
  source?: string
  live?: string
  summary: [string, string]
}
export function caseStudies(t: Translate, projects: Project[], git: string) {
  const project = (id: string) => {
    const p = projects.find((p) => p.id === id)!
    return {
      id: p.id,
      title: p.name,
      stack: p.stack,
      source: p.source,
      live: p.live,
      summary: t(...p.summary),
    }
  }
  return [
    {
      ...project('agent-uiEnhancer'),
      image: 'case-ui.webp',
      tag: t('Developer tool', 'ابزار توسعه'),
      alt: t(
        'Before and after views of the same editable React task',
        'دو نسخه از یک کارت قابل ویرایش ری‌اکت',
      ),
      challenge: t(
        'How can a developer review a proposed redesign without overwriting the working component?',
        'چطور می‌شود طرح پیشنهادی را قبل از تغییر نسخه اصلی بررسی کرد؟',
      ),
      approach: t(
        'I built a CLI and Flask API around one validator. They check file paths and JSON fields before export to an empty folder. A React comparison lets you try the same actions in both designs.',
        'خط فرمان و API فلاسک را به یک اعتبارسنج مشترک متصل کردم. مسیر و ساختار فایل‌ها پیش از ذخیره در پوشه‌ای خالی بررسی می‌شود. در دموی ری‌اکت می‌شود هر دو طرح را آزمایش کرد.',
      ),
      tradeoff: t(
        'The original check mistook JSX spread syntax for missing code. I replaced that rule with explicit truncation markers and a completion check. Structural checks alone cannot prove the app works.',
        'بررسی قبلی سه نقطه در JSX را کد ناقص می‌دانست. اکنون نشانه‌های صریح قطع کد و وضعیت تکمیل پاسخ بررسی می‌شوند. بررسی ساختار به تنهایی درستی برنامه را ثابت نمی‌کند.',
      ),
      proof: t(
        '19 Python tests passed, including a regression test for {...props}. Browser checks cover editing, cancellation, restoration and the CSS download.',
        '۱۹ آزمون پایتون، از جمله آزمون {...props}، موفق شدند. آزمون مرورگر ویرایش، لغو، بازیابی و دانلود CSS را پوشش می‌دهد.',
      ),
      metric: t('19 Python tests', '۱۹ آزمون پایتون'),
      path: [
        'CLI / Flask',
        t('Project brief', 'شرح پروژه'),
        'JSON',
        t('Validator', 'اعتبارسنج'),
        t('Export', 'خروجی'),
      ],
      demo: t('Compare checks', 'مقایسه بررسی‌ها'),
    },
    {
      id: 'apartment',
      title: t('Tehran after dark', 'تهران پس از غروب'),
      tag: t('Interactive portfolio', 'نمونه‌کار تعاملی'),
      stack: 'TypeScript · Three.js · Web Audio · Playwright',
      image: 'case-room.webp',
      alt: t('Piano and workstation overlooking Tehran at night', 'پیانو و میز کار رو به تهران در شب'),
      source: git + '/portfolio',
      live: './?visit=piano',
      summary: t(
        'I built a 3D apartment you can walk through, with a playable grand piano and a separate, lightweight portfolio in English and Persian.',
        'آپارتمانی سه‌بعدی با پیانوی قابل نواختن و نسخه‌ای سبک به انگلیسی و فارسی ساختم.',
      ),
      challenge: t(
        'How can a room feel responsive to a piano player and still work for someone who only needs a résumé?',
        'چطور می‌شود هم نواختن پیانو را روان کرد و هم دسترسی به رزومه را سریع نگه داشت؟',
      ),
      approach: t(
        'I grouped nearby geometry, adjusted drawing resolution to frame timing and built static pages from the same project data. The keyboard, touch controls and 3D keys share one note map.',
        'هندسه‌های نزدیک را گروه‌بندی کردم و وضوح تصویر را با زمان فریم تنظیم کردم. صفحات ایستا از همان اطلاعات پروژه ساخته می‌شوند. لمس و کیبورد از جدول مشترک نت‌ها استفاده می‌کنند.',
      ),
      tradeoff: t(
        'Two fingers can hold the same note. Releasing one must leave the key down, and the sustain pedal can keep the sound ringing after both lift.',
        'دو انگشت می‌توانند یک نت را نگه دارند. با برداشتن یکی، کلید باید پایین بماند و پدال می‌تواند پس از رها شدن هر دو، صدا را حفظ کند.',
      ),
      proof: t(
        'Playwright checks desktop and touch controls, a two-finger chord and a cold load at 5 Mbps. Both reading pages work with JavaScript disabled.',
        'آزمون‌های پلی‌رایت کنترل با لمس و صفحه‌کلید، آکورد دو انگشتی و بارگیری اولیه با سرعت ۵ مگابیت را بررسی می‌کنند. هر دو صفحه بدون جاوااسکریپت کار می‌کنند.',
      ),
      metric: t('2 languages · 0 scripts in reader', '۲ زبان · بدون اسکریپت در نسخه سبک'),
      path: [
        t('Touch / keys', 'لمس و کلید'),
        t('Held notes', 'نت‌ها'),
        t('Sustain', 'پدال'),
        'Web Audio',
      ],
      demo: t('Play piano', 'نواختن پیانو'),
    },
    {
      ...project('MPM12'),
      source: 'https://github.com/Revisto/MPM12',
      image: 'case-pod.webp',
      tag: t('Sharif University · Team project', 'دانشگاه شریف · پروژه گروهی'),
      alt: t(
        'Persian episode list and an expanded summary above the player',
        'فهرست فارسی اپیزودها و خلاصه بالای پخش‌کننده',
      ),
      challenge: t(
        'Can a listener decide what to play without spending half the episode reading about it?',
        'چطور می‌شود بدون صرف زمان زیاد، اپیزود مناسب را پیدا کرد؟',
      ),
      approach: t(
        'I contributed to the mobile interface and backend. Our team paired a Persian Cordova client with a Django REST API. A listener can read a summary without losing the player.',
        'در رابط موبایل و بک‌اند مشارکت کردم. تیم ما برنامه فارسی کوردووا را به API جنگو متصل کرد. هنگام مطالعه خلاصه، پخش‌کننده در دسترس است.',
      ),
      tradeoff: t(
        'An episode may be ready before its transcript. One Celery task looks for missing transcripts. Another summarizes only episodes with text and no summary.',
        'ممکن است اپیزود پیش از متن آن آماده باشد. یک کار سلری متن‌های ناقص را پیدا می‌کند و کار دیگر فقط اپیزودهای دارای متن و بدون خلاصه را پردازش می‌کند.',
      ),
      proof: t(
        'The interactive model exercises three processing states for 1–5 minute episodes. The two reference screens come from the team repository. No production usage figures are claimed.',
        'مدل تعاملی سه وضعیت پردازش اپیزودهای ۱ تا ۵ دقیقه‌ای را نشان می‌دهد. دو تصویر از مخزن تیم هستند.',
      ),
      metric: t('2 background tasks', '۲ کار پس‌زمینه'),
      path: ['Cordova', 'Django REST', t('Transcript', 'رونویسی'), t('Summary', 'خلاصه')],
      demo: t('Try episode flow', 'آزمایش جریان اپیزود'),
    },
    {
      ...project('library-manager'),
      image: 'site0.webp',
      tag: t('Browser application', 'برنامه مرورگر'),
      alt: t('Book catalog and search form', 'فهرست کتاب‌ها و فرم جست‌وجو'),
      challenge: t(
        'A reader may remember the year or author but forget the title.',
        'گاهی خواننده فقط سال انتشار یا نام نویسنده را به یاد دارد.',
      ),
      approach: t(
        'I built one search field that checks titles, authors, publication years and categories. The catalog is stored in this browser.',
        'یک کادر جست‌وجو برای عنوان، نویسنده، سال و دسته‌بندی ساختم. اطلاعات در مرورگر ذخیره می‌شود.',
      ),
      tradeoff: t(
        'Local storage removes the need for an account but cannot synchronize the catalog between devices.',
        'ذخیره محلی نیازی به حساب ندارد، اما فهرست را بین دستگاه‌ها همگام نمی‌کند.',
      ),
      proof: t(
        'After saving and reloading a test book, four searches found it and an unrelated query returned zero matches.',
        'پس از ذخیره و بارگیری دوباره، هر چهار جست‌وجو کتاب را پیدا کردند و عبارت نامرتبط هیچ نتیجه‌ای نداشت.',
      ),
      metric: t('5 search checks', '۵ بررسی جست‌وجو'),
      path: [t('Record', 'رکورد'), 'localStorage', t('Filter', 'فیلتر'), t('Matches', 'نتایج')],
      demo: t('Try search', 'امتحان جست‌وجو'),
    },
    {
      ...project('moonlit'),
      image: '',
      tag: t('Private project · Sample only', 'پروژه خصوصی · نمونه'),
      alt: t(
        'Fictional playlist used to illustrate duplicate detection',
        'فهرست ساختگی برای نمایش تشخیص تکرار',
      ),
      challenge: t(
        'What should happen if a playlist contains the same track twice?',
        'اگر قطعه‌ای دوباره به فهرست اضافه شود چه اتفاقی می‌افتد؟',
      ),
      approach: t(
        'This separate example uses invented track titles. You can add or reorder them without accessing private music or data.',
        'این نمونه جداگانه از نام‌های ساختگی استفاده می‌کند. بدون دسترسی به اطلاعات خصوصی، ترتیب قطعات را تغییر بده.',
      ),
      tradeoff: t(
        'The sample compares track IDs. Identical titles alone would wrongly group different recordings.',
        'نمونه شناسه‌ها را مقایسه می‌کند. عنوان یکسان به‌تنهایی می‌تواند دو ضبط متفاوت را یکی در نظر بگیرد.',
      ),
      proof: t(
        'Sample check only. Adding the same ID twice leaves one entry. The original application and repository are private.',
        'در نمونه، افزودن دوباره یک شناسه تنها یک مورد ثبت می‌کند. برنامه و مخزن اصلی خصوصی هستند.',
      ),
      metric: t('Fictional playlist', 'فهرست ساختگی'),
      path: [t('Sample input', 'ورودی نمونه'), t('Check ID', 'بررسی شناسه'), t('Playlist', 'فهرست')],
      demo: t('Try sample', 'آزمایش نمونه'),
    },
  ]
}
export type Study = ReturnType<typeof caseStudies>[number]
