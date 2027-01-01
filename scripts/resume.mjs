import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { loadProfile } from './reader.mjs'

const {
  name,
  title,
  email,
  linkedin,
  git,
  portfolioUrl,
  resumeSkills,
  featuredProjects,
  experience,
  jobDates,
} = await loadProfile()
const link = (url, label) => '<a href="' + url + '">' + label + '</a>'
const site = new URL(portfolioUrl)
const short = (url) => url.replace('https://', '').replace(/\/$/, '')
const projectLink = (id) => new URL('profile.html#' + id, site).href
const apartment = {
  name: 'Tehran after dark',
  id: 'apartment',
  stack: 'TypeScript · Three.js · Web Audio · Playwright',
  source: git + '/portfolio',
  live: site.href,
  summary: [
    'Developed a 3D portfolio in English and Persian with adaptive graphics and a playable piano. Automated tests cover keyboard and touch controls, slow connections and a WebGL-free profile.',
  ],
}
function entry(p) {
  const references = [p.source ? link(p.source, 'Code') : '', p.live ? link(p.live, 'Demo') : '']
    .filter(Boolean)
    .join(' &nbsp;·&nbsp; ')
  return `<section><h3><small>${references}</small>${link(projectLink(p.id), p.name)} <span> &nbsp; / &nbsp; ${p.stack}</span></h3><p>${p.summary[0]}</p></section>`
}
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${name()} | ${title()}</title>
<style>
@page{size:A4;margin:15mm 16mm}
*{box-sizing:border-box}
body{margin:0;font:10.6pt/1.435 Arial,sans-serif;color:#232f38;-webkit-print-color-adjust:exact}
header{border-top:3px solid #175760;padding-top:9px}
h1{margin:0 0 3px;color:#142d3c;font: bold 29pt/1.1 Georgia,serif;letter-spacing:-.6pt}
.role{color:#176366;font-size:13pt;font-weight:bold}
.city{color:#52606a;font-size:10.8pt;font-weight:normal}
nav{display:flex;justify-content:space-between;align-items:baseline;font-size:9.6pt;margin:8px 0 9px;gap:10px}
h2{margin:16px 0 8px;font:bold 10.5pt Arial;text-transform:uppercase;letter-spacing:1.35pt;color:#155358;border-bottom:1px solid #bdcfd0;padding-bottom:4px}
h3{font-size:11.3pt;margin:0;color:#142d3c}
h3 span{font-size:9.6pt;font-weight:normal;color:#405462}
p{margin:2px 0 0}
section{break-inside:avoid}
section+section{margin-top:10px}
a{color:#174e61;text-decoration:underline;text-underline-offset:2.1px}
small{float:right;font-size:9.8pt;font-weight:normal;color:#395965}
strong{color:#152f3d}
</style></head>
<body>
<header>
<h1>${name()}</h1>
<div class="role">${title()} <span class="city"> &nbsp;·&nbsp; Tehran, Iran</span></div>
<nav>${link('mailto:' + email, email)} ${link(site.href, short(site.href))} ${link(git, 'GitHub')} ${link(linkedin, 'LinkedIn')}</nav>
</header>
<p>I build web applications with React, TypeScript, Python and Node.js. My work spans user interfaces, backend services, API integrations and relational databases.</p>
<h2>Experience</h2>
<h3><small>${jobDates()}</small>Software Developer &nbsp;·&nbsp; ISIRAN</h3>
<p>${experience()}</p>
<h2>Selected projects</h2>
${[apartment, ...featuredProjects].map(entry).join('')}
<h2>Technical skills</h2>
${resumeSkills.map((s) => '<p><strong>' + s[0] + '</strong> &nbsp; ' + s[2] + '</p>').join('')}
<h2>Education</h2>
<p><small>2023–Present</small><strong>Computer Science</strong> · Islamic Azad University, Science and Research Branch</p>
<p><small>2024–2025</small><strong>Front-End Development</strong> · Parnian IT Institute · Graduated with highest honors</p>
<h2>Languages</h2>
<p>Persian (native) &nbsp;·&nbsp; English (fluent) &nbsp;·&nbsp; French (beginner)</p>
</body></html>`
const channel =
  process.env.CHROME_CHANNEL || (!existsSync(chromium.executablePath()) ? 'chrome' : undefined)
const browser = await chromium.launch({ channel })
try {
  const page = await browser.newPage()
  await page.setContent(html)
  const file = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true })
  if (file.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length !== 1)
    throw Error('Review the résumé pagination before publishing.')
  await writeFile('public/Alikia-Torkashvand.pdf', file)
  console.log('Tagged single-page PDF generated.')
} finally {
  await browser.close()
}
