import { readdir, readFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { join } from 'node:path'
let bytes = 0
for (const path of await readdir('dist', { recursive: true, withFileTypes: true })) {
  if (!path.isFile()) continue
  if (path.name === 'alikia-torkashvand-resume.pdf') throw Error('Private PDF in deployment')
  const data = await readFile(join(path.parentPath, path.name))
  if (!path.name.endsWith('.pdf') && !path.name.endsWith('.txt'))
    bytes += /\.(js|css|html|svg)$/.test(path.name) ? gzipSync(data).byteLength : data.byteLength
}
console.log(
  'Estimated compressed experience size including all sound, textures and fonts — ' +
    (bytes / 1024 / 1024).toFixed(2) +
    ' MiB',
)
if (bytes > 2700000)
  console.warn('Size over 2.7 MB. Review asset sizes, particularly new music recordings.')
