import { snapshot, status, median, type Metrics } from '../content/status'

export function monitorHome(c: CanvasRenderingContext2D) {
  const g = c.createLinearGradient(0, 40, 950, 540)
  g.addColorStop(0, '#122634')
  g.addColorStop(1, '#13161e')
  c.fillStyle = g
  c.fillRect(0, 0, 960, 540)
  const line = (s: string, x: number, y: number, f: string, col = '#e9eceb') => {
    c.fillStyle = col
    c.font = f
    c.fillText(s, x, y)
  }
  line('AT    /    PROJECTS', 44, 56, 'bold 21px monospace', '#e5b980')
  line('01 — 05', 798, 56, '21px monospace', '#85babf')
  line('Selected work', 42, 142, '65px Georgia')
  ;['UI Enhancer', 'Tehran after dark', 'Mini Podcasts', 'Library Manager', 'Moonlit'].forEach(
    (n, i) => {
      const y = 208 + 62 * i
      c.fillStyle = i ? '#38505b' : '#275869'
      c.fillRect(42, y - 38, 869, i ? 1 : 54)
      line('0' + (i + 1), 60, y, '20px monospace', '#f1cc9f')
      line(n, 130, y, 'bold 28px sans-serif')
      line(
        [
          'Python  /  React',
          'Three.js  /  Audio',
          'Django  /  Cordova',
          'JavaScript',
          'Next.js  /  Supabase',
        ][i],
        515,
        y,
        '21px monospace',
        '#a1cbd7',
      )
      line('↗', 848, y, '28px sans-serif')
    },
  )
}
export function laptopScreen(c: CanvasRenderingContext2D, metrics?: Metrics) {
  c.fillStyle = '#0c1b24'
  c.fillRect(0, 0, 640, 384)
  const line = (s: string, x: number, y: number, size = 22, tint = '#dfebf0') => {
    c.fillStyle = tint
    c.font = 'bold ' + size + 'px monospace'
    c.fillText(s, x, y)
  }
  line('ENGINEERING', 24, 42, 25, '#efc785')
  line('github / kia-torkashvand', 340, 40, 18)
  line(String(snapshot.contributions), 24, 113, 45)
  line(String(snapshot.repositories), 257, 113, 45)
  const ms = median(metrics?.frames ?? [])
  line(ms ? ms.toFixed(1) + 'ms' : '—', 446, 113, 38, '#77d7c2')
  line('Year contributions', 24, 144, 17)
  line('Repositories', 256, 144, 17)
  line('Median frame', 445, 144, 17)
  snapshot.daily.forEach((count, i) => {
    c.fillStyle = count > 1 ? '#efbc77' : count ? '#6ce4ca' : '#24434c'
    c.fillRect(26 + Math.floor(i / 7) * 36, 174 + (i % 7) * 17, 30, 13)
  })
  Object.keys(snapshot.languages).forEach((s, i) => line(s, 486, 190 + i * 29, 18, '#9cd1dc'))
  line(
    'Tests   ' + status.tests.state,
    26,
    347,
    22,
    status.tests.state === 'success' ? '#7be0bf' : '#efbc77',
  )
  line(
    'Pages   ' + status.deployment.state,
    342,
    347,
    22,
    status.deployment.state === 'success' ? '#7be0bf' : '#efbc77',
  )
}
