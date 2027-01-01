import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { loadProfile } from './reader.mjs'
const { name, title, email, linkedin, git, skills, projects } = await loadProfile()
// Set this only once the static site has a public HTTPS address.
const destination = process.env.PORTFOLIO_URL
function projectTitle() {
  const text = 'Tehran after dark'
  if (!destination) return text
  const site = new URL(destination)
  if (site.protocol !== 'https:' || site.username || site.password || site.hash || site.search)
    throw new Error('Use an HTTPS site root for PORTFOLIO_URL.')
  if (!site.pathname.endsWith('/')) site.pathname += '/'
  return '<a href="' + new URL('profile.html#apartment', site).href + '">' + text + '</a>'
}
const library = projects.find(([, repo]) => repo === 'library-manager')
const podcast = projects.find(([, repo]) => repo === 'MPM12')
const channel =
  process.env.CHROME_CHANNEL || (!existsSync(chromium.executablePath()) ? 'chrome' : undefined)
const browser = await chromium.launch({ channel })
try {
  const page = await browser.newPage()
  await page.setContent(`<!doctype html>
<html lang="en"><title>${name()} | ${title()}</title>
<style>
@page{size:A4;margin:14mm 16mm}
body{margin:0;color:#222c36;font:10.5pt/1.4 Arial,sans-serif}
h1{margin:0;font:bold 31pt/1.2 Georgia;color:#142739}
h2{font:700 15pt Georgia;margin:16px 0 8px;color:#163e50;border-bottom:1px solid #b3bfc7;padding-bottom:5px}
h3,p{margin:4px 0}
h3{font-size:11pt}
.role{font-weight:600;font-size:13pt;color:#804727;margin:4px 0 8px}
.links{font-size:10pt;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
a{color:#184c62;text-decoration:underline;text-underline-offset:3px}
small{font:10pt Arial;float:right;color:#5a6873}
b{color:#26343e}
.projects p{font-size:10.25pt;margin-bottom:8px}
.projects b{font-size:10.75pt}
</style>
<h1>${name()}</h1><div class="role">${title()} &nbsp; · &nbsp; Tehran, Iran</div>
<div class="links"><a href="mailto:${email}">${email}</a><a href="${git}">github.com/kia-torkashvand</a><a href="${linkedin}">LinkedIn</a></div>
<h2>Profile</h2>
<p>I build web interfaces with React and TypeScript and work with Express, Django REST Framework and relational databases. I also build interactive 3D experiences for the web.</p>
<h2>Experience</h2>
<h3>Software Developer &nbsp;·&nbsp; ISIRAN <small>Current position</small></h3>
<p>For the past year, I have worked on nationwide software projects for Iran’s Ministry of Education.</p>
<h2>Technical skills</h2>
${skills.map((s) => '<p><b>' + s[0] + '</b> &nbsp; ' + s[2] + '</p>').join('')}
<h2>Selected projects</h2>
<div class="projects">
<p><b>${projectTitle()} · TypeScript, Three.js, Web Audio</b><br>Built a bilingual 3D portfolio with a playable piano and adaptive rendering. Playwright tests check desktop and touch controls, slow connections and access without WebGL.</p>
<p><b><a href="${git}/${podcast[1]}">${podcast[0]}</a> · Sharif University mobile app design marathon</b><br>Worked on a team project for discovering short podcasts. The team paired an Android client with Django REST Framework, Celery and Redis.</p>
<p><b><a href="${git}/${library[1]}">${library[0]}</a> · JavaScript, HTML, CSS</b><br>Built a searchable book catalog that keeps records in browser storage across visits. One search field matches titles, authors, categories and publication years.</p>
</div>
<h2>Education</h2>
<h3>Computer Science <small>2023 – Present</small></h3><p>Islamic Azad University, Science and Research Branch</p>
<h3>Front-End Development <small>2024 – 2025</small></h3><p>Parnian IT Institute · Graduated with highest honors</p>
<h2>Languages</h2><p>Persian (native) &nbsp; · &nbsp; English (fluent) &nbsp; · &nbsp; French (beginner)</p>
</html>`)
  const file = await page.pdf({
    path: resolve('public/Alikia-Torkashvand.pdf'),
    preferCSSPageSize: true,
    printBackground: true,
    tagged: true,
  })
  const pages = file.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length
  if (pages !== 1) throw Error('Review the résumé pagination before publishing.')
  console.log('Tagged single-page PDF generated.')
} finally {
  await browser.close()
}
