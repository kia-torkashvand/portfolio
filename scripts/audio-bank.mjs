import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const recordings = 'src/audio/piano'
export const pianoFiles = existsSync(recordings)
  ? readdirSync(recordings)
      .filter((name) => /\.(mp3|m4a|ogg)$/i.test(name))
      .sort()
  : []

// Some download managers automatically save every audio URL that a page preloads.
// Web Audio can decode these small sound banks directly from the JS bundle.
export function audioBanks() {
  const files = {
    'virtual:loft-sounds': ['rain', 'road'],
    'virtual:film-sounds': ['west', 'guitar'],
    'virtual:piano-recordings': pianoFiles,
  }
  return {
    name: 'loft-audio-banks',
    resolveId(id) {
      if (Object.hasOwn(files, id)) return '\0' + id
    },
    load(id) {
      const name = id.slice(1)
      if (!id.startsWith('\0') || !Object.hasOwn(files, name)) return
      const entries = files[name].map((track) => {
        const path =
          name === 'virtual:piano-recordings'
            ? join(recordings, track)
            : join('src/audio/clips', track + '.mp3')
        return [track, readFileSync(path).toString('base64')]
      })
      return 'export default ' + JSON.stringify(Object.fromEntries(entries))
    },
  }
}
