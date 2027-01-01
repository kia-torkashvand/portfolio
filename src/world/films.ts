import { Kit, canvas } from './kit'
import { crossing } from './crossing'
import { sound } from '../audio/sound'
export const films = ['Midnight Run', 'Dust & Dawn', 'The Crossing']
export function television(k: Kit) {
  const screen = canvas(960, 540, () => {}),
    c = screen.image.getContext('2d') as CanvasRenderingContext2D
  screen.generateMipmaps = false
  const spill = k.point(k.staticRoot, [5.99, 1.7, 1.22], 2.8, 4.87, '#649dff')
  function glow(x: number, y: number, r: number, color: string) {
    const grad = c.createRadialGradient(x, y, 0, x, y, r)
    grad.addColorStop(0, color)
    grad.addColorStop(1, color.slice(0, 7) + '00')
    c.fillStyle = grad
    c.fillRect(x - r, y - r, r * 2, r * 2)
  }
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  const circle = (x: number, y: number, r: number, color: string, ry = r) => {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, r, ry, 0, 0, 7)
    c.fill()
  }
  const path = (color: string, ...points: number[]) => {
    c.fillStyle = color
    c.beginPath()
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
    c.fill()
  }
  function sky(a: string, b: string) {
    const g = c.createLinearGradient(0, 0, 0, 384)
    g.addColorStop(0, a)
    g.addColorStop(1, b)
    c.fillStyle = g
    c.fillRect(0, 0, 960, 540)
  }
  function hills(t: number) {
    for (let j = 0; j < 4; j++) {
      const h = 240 + 45 * j
      c.beginPath()
      c.moveTo(0, 540)
      for (let i = 0; i <= 961; i += 3)
        c.lineTo(
          i,
          h +
            Math.sin(i * 0.009 + j * 1.4 + t * 0.06) * 32 +
            Math.cos(i * 0.027 + j) * 11 +
            Math.sin(i * 0.25) * 2,
        )
      c.lineTo(960, 540)
      c.fillStyle = ['#ac5e4d', '#873b34', '#582834', '#301b27'][j]
      c.fill()
    }
  }
  function road(t: number) {
    sky('#31165d', '#ff874d')
    glow(480, 260, 420, '#ffa06090')
    circle(480, 268, 128, '#ffdb88')
    for (let i = 0; i < 13; i++) rect(325, 160 + i * 13, 306, i * 0.38, '#fc87646b')
    c.save()
    c.translate(124 + t * 42, 113 - 26 * Math.sin(t * 0.3))
    c.rotate(-0.071)
    path('#241534', -67, 0, 8, 5, 18, -2, 42, 1, 50, 10, 38, 17, 13, 16, -60, 5)
    rect(-67, -10, 6, 17, '#241534')
    rect(21, -8, 3, 15, '#241534')
    rect(-21, -8, 88, 2, '#241534')
    path('#fff5cf37', 39, 10, 215, 190, 131, 192)
    circle(46, 10, 3, '#fff0c0')
    c.restore()
    for (let i = 0; i < 48; i++) {
      const h = 30 + Math.sin(i * 31) * 31 + Math.cos(i * 12) * 23
      rect(i * 21, 301 - h, 21, 100 + h, '#492552')
      for (let j = 0; j < 8; j++) {
        if (Math.sin(i * 19 + j * 4) > -0.4)
          rect(i * 21 + 3, 304 - h + j * 7, 3 + Math.abs(Math.cos(i) * 11), 2, '#ff9f8c88')
      }
    }
    rect(0, 315, 960, 240, '#261c38')
    for (const s of [-1, 1]) {
      path('#f49592', 480 + s * 23, 315, 480 + s * 521, 540, 480 + s * 561, 540)
      for (let j = 0; j < 13; j++) {
        const z = ((j + t * 3) % 13) / 13,
          scale = z * z,
          x = 480 + s * (30 + 777 * scale),
          y = 315 + 230 * scale
        c.save()
        c.translate(x, y)
        c.scale(scale + 0.047, scale + 0.047)
        rect(-9, -750, 18, 750, '#1b1630')
        c.translate(0, -750)
        for (let r = 0; r < 10; r++) {
          c.save()
          c.scale(r % 2 ? 1 : -1, 1)
          c.rotate(((r % 5) - 2) * 0.49)
          c.fillStyle = '#19132b'
          c.beginPath()
          c.moveTo(0, 0)
          c.quadraticCurveTo(124, -107, 237, 55)
          c.quadraticCurveTo(125, -34, 0, 12)
          c.fill()
          for (let b = 0; b < 11; b++) {
            let a = b * 17
            path(
              '#19132b',
              a,
              -a * 0.53 + 0.0033 * a * a,
              a + 14,
              14 + a * 0.12,
              a + 15,
              -a * 0.56 + 0.003 * a * a,
            )
          }
          c.restore()
        }
        c.restore()
        rect(480 + s * (16 + 202 * scale), y, 8 * scale, 60 * scale, '#d1a4bb')
      }
    }
    c.save()
    c.translate(480 + Math.sin((t * Math.PI * 2) / 3) * 137, 430 + 3 * Math.sin(34 * t))
    c.rotate(Math.sin(t * 2) * 0.05)
    circle(0, 43, 214, '#110f23', 29)
    for (const i of [-170, 122]) rect(i, -28, 48, 76, '#100c19')
    path(
      '#f66837',
      -178,
      -16,
      -168,
      -61,
      -112,
      -70,
      -71,
      -116,
      74,
      -116,
      114,
      -70,
      166,
      -59,
      178,
      22,
      153,
      39,
      -152,
      39,
    )
    path('#281e38', -99, -71, -66, -109, 65, -109, 102, -71)
    for (const x of [-42, 42]) circle(x, -83, 15, '#0d101b')
    path('#3d1d32', -164, -54, -109, -66, 111, -66, 164, -54)
    rect(-174, -46, 348, 31, '#211524')
    rect(-157, 16, 315, 15, '#2b192e')
    rect(-43, -7, 86, 26, '#ffdb88')
    c.fillStyle = '#120d32'
    c.font = 'bold 16px monospace'
    c.fillText('AT • 06', -34, 12)
    for (let i of [-1, 1]) {
      circle(i * 135, 26, 13, '#0b0b1d')
      circle(i * 135, 26, 8, '#74557e')
    }
    c.shadowBlur = 24
    c.shadowColor = '#ff1600'
    for (let i = -152; i < 150; i += 250) rect(i, -41, 57, 12, '#ff2f3d')
    c.restore()
    for (const side of [-1, 1]) {
      const pulse = (Math.sin(7 * t + side * 1.57) + 1) * 0.5
      c.globalAlpha = 0.13 + 0.67 * pulse
      glow(480 + side * 454, 489, 307, side > 0 ? '#2255ffb5' : '#ff173fa6')
    }
    c.globalAlpha = 1
    spill.color.set(Math.sin(7 * t) > 0 ? '#7880ff' : '#ff635f')
  }
  function west(t: number) {
    sky('#603c56', '#ffbd64')
    glow(691, 217, 420, '#ffb24bbf')
    circle(691, 259 - 68 * Math.sin((Math.PI * t) / 12), 107, '#ffe3a1')
    hills(t)
    for (let j = 0; j < 12; j++) {
      const x = 750 + Math.sin(j * 127) * 82 - t * 7,
        y = 113 + Math.cos(j * 90) * 38
      path('#43212e', x - 8, y, x, y + Math.sin(t * 5 + j) * 4, x + 8, y - 1, x, y + 3)
    }
    for (let j = 0; j < 70; j++)
      circle((j * 46 + 40 * t) % 960, 385 + Math.sin(j * 48 + t) * 33, 1.7, '#fac8918a')
    c.save()
    c.translate(168 + t * 33, 346 + 4 * Math.sin(t * 5))
    c.scale(1.41, 1.41)
    const dark = '#1c131b'
    circle(0, 0, 63, dark, 26)
    path(dark, 20, -9, 64, -62, 91, -54, 53, 4)
    c.save()
    c.translate(88, -51)
    c.rotate(0.86)
    circle(0, 0, 27, dark, 12)
    circle(15, -3, 12, dark, 11)
    c.restore()
    path(dark, 64, -58, 71, -79, 83, -54, 92, -72, 91, -49)
    for (let j = 0; j < 4; j++) {
      let x = j < 2 ? -43 : 42,
        m = Math.sin(5 * t + j * 3) * 13
      path(dark, x - 8, 2, x + 9, 0, x + m, 48, x + m * 1.6, 85, x + m * 1.6 - 9, 85, x + m - 9, 46)
    }
    for (let j = 0; j < 11; j++) {
      c.strokeStyle = dark
      c.lineWidth = 3
      c.beginPath()
      c.moveTo(-45, -8)
      c.bezierCurveTo(-90, -27, -62, 27 + j, -112, 36 + Math.sin(t * 5) * 5 + j)
      c.stroke()
    }
    path(dark, -24, -62, -54, -21, -79, -28, -66, -17, -19, -7)
    path(dark, -24, -8, -16, -73, 10, -79, 31, -7, 8, 36, -2, 33, 1, 0)
    circle(1, -89, 16, dark, 20)
    circle(0, -105, 42, dark, 5)
    rect(-22, -121, 43, 18, dark)
    path(dark, 5, -74, 44, -40, 69, -50, 49, -34, 3, -45)
    c.strokeStyle = '#3c1e1d'
    c.lineWidth = 2
    c.beginPath()
    c.moveTo(41, -39)
    c.quadraticCurveTo(84, -14, 99, -38)
    c.stroke()
    path('#97372a', -16, -77, 14, -81, 9, -75, -8, -72, -42, -62, -68, -68)
    c.restore()
    path('#1b1119', 0, 452, 250, 446, 710, 457, 960, 446, 960, 540, 0, 540)
    for (let i = 0; i < 340; i++) {
      const x = i * 3
      path('#1b1119', x, 464, x + Math.sin(i) * 14, 418 + Math.sin(i * 2) * 33, x + 6, 463)
    }
    spill.color.set('#ff9654')
  }
  const chase = crossing(c, k.textures.crossing.image)
  let film = -1,
    start = 0,
    last = -100
  function draw(now: number) {
    if (now - last < 42 || film < 0) return
    last = now
    const elapsed = ((now - start) / 1000) % 12
    if (film === 2) spill.color.set('#8ebfac')
    ;[road, west, chase][film](elapsed)
    const vignette = c.createRadialGradient(480, 270, 159, 480, 270, 583)
    vignette.addColorStop(0, '#110a0a00')
    vignette.addColorStop(1, '#04081ac1')
    c.fillStyle = vignette
    c.fillRect(0, 0, 960, 540)
    if (film === 1) {
      const f = Math.min(1, elapsed * 3, (12 - elapsed) * 2)
      rect(0, 0, 960, 540, 'rgba(17,11,18,' + (1 - f) + ')')
    }
    rect(0, 0, 960, 29, '#07090a')
    rect(0, 511, 960, 29, '#07090a')
    screen.needsUpdate = true
  }
  function play(i: number) {
    start = performance.now()
    film = i
    last = -100
    sound.film(['road', 'west', 'guitar'][i] || '')
    if (i < 0) {
      c.drawImage(k.textures.city.image, 0, 0, 960, 540)
      const shade = c.createLinearGradient(0, 0, 0, 540)
      shade.addColorStop(0, '#06132188')
      shade.addColorStop(0.39, '#11294210')
      shade.addColorStop(1, '#050d1dee')
      c.fillStyle = shade
      c.fillRect(0, 0, 960, 540)
      c.font = 'bold 22px monospace'
      c.fillStyle = '#f9d6a1'
      c.fillText('A / T      CINEMA', 46, 57)
      c.fillText('03   FILMS', 757, 57)
      rect(46, 78, 862, 2, '#ffffff52')
      c.fillStyle = '#fff6d3'
      c.font = '63px Georgia'
      c.fillText('After dark', 145, 377)
      c.font = '20px monospace'
      c.fillStyle = '#ffcf8f'
      c.fillText('PERSONAL COLLECTION', 148, 304)
      for (let i = 0; i < 3; i++) {
        const x = 145 + 253 * i
        rect(x, 431, 229, 3, ['#e991a8', '#ffc577', '#9bdecb'][i])
        c.font = 'bold 22px sans-serif'
        c.fillStyle = '#ffffff'
        c.fillText(films[i], x, 481)
      }
      screen.needsUpdate = true
    }
  }
  play(-1)
  return {
    draw,
    play,
    screen,
    get current() {
      return film
    },
  }
}
