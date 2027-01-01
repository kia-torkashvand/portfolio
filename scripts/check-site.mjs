import assert from 'node:assert/strict'
import { readFile, stat } from 'node:fs/promises'
import { resolve, sep } from 'node:path'

const root = resolve('dist')
const files = new Set(['Alikia-Torkashvand.pdf', 'media/tehran.webp', 'media/portrait.jpg'])
for (const name of ['index.html', 'profile.html', 'profile-fa.html']) {
  const page = await readFile(resolve(root, name), 'utf8')
  if (name.startsWith('profile')) {
    assert.match(page, /<article id="apartment">/)
    assert.match(page, /visit=piano/)
    assert.equal(Array.from(page.matchAll(/<article id=/g)).length, 5)
    assert.match(page, /case=engineering/)
    assert.match(page, /case=agent-uiEnhancer/)
    assert.doesNotMatch(page, /github\.com\/kia-torkashvand\/moonlit/i)
    assert.match(page, /download href="\.\/Alikia-Torkashvand\.pdf"/)
    assert(!page.includes('<!--PROFILE-->'))
    assert(!page.includes('<script'))
  }
  for (const [, value] of page.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(?:https:|mailto:|#)/.test(value)) continue
    assert(!value.startsWith('/'), name + ' has a root-relative path: ' + value)
    const target = value.split(/[?#]/)[0]
    if (target && target !== './') files.add(target)
  }
}
for (const file of files) {
  const target = resolve(root, file)
  assert(target.startsWith(root + sep))
  assert((await stat(target)).size > 0, file + ' is empty')
}
console.log('Verified', files.size, 'local assets and links under the deployment subdirectory.')
