// The Crossing. Figures, splashes, rain and foreground vegetation are drawn
// independently of the distant city. All distances below are film pixels.
export function crossing(c: CanvasRenderingContext2D, city: HTMLImageElement) {
  const tau = 2 * Math.PI,
    ink = '#0b181d',
    shade = '#102126'
  const shape = (d: string, color: string) => {
    c.fillStyle = color
    c.fill(new Path2D(d))
  }
  function line(x: number, y: number, u: number, v: number, color: string, w: number) {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.lineWidth = w
    c.strokeStyle = color
    c.stroke()
  }
  // Running foot contacts are in world space. During stance the planted
  // boot travels at road speed. The bent knee is solved from hip and ankle.
  function leg(phase: number, h: number, near: boolean, leap: number) {
    const swing = Math.max(0, (phase - 0.33) / 0.67)
    let x = phase < 0.33 ? 27 - (55 * phase) / 0.33 : -28 + 55 * swing - 26 * Math.sin(swing * tau)
    let y = h - 7 - 36 * Math.sin(Math.PI * swing) ** 1.35
    x += leap * (near ? 32 : -27)
    y -= leap * 23
    const dist = Math.min(91, Math.hypot(x, y)),
      knee = Math.acos(dist / 92)
    const hip = Math.atan2(x, y) + knee
    const dark = near ? '#172328' : '#091419'
    c.save()
    c.rotate(-hip)
    shape('M-10 -5 Q1 -14 12 -5 L13 13 8 36 6 49 -6 50 -7 40 -12 24Z', dark)
    shape('M11 0L10 21 5 34 6 19Z', '#54503e')
    shape('M-7 14L4 13 5 28 -6 29Z', '#273134')
    c.translate(0, 46)
    c.rotate(knee * 2)
    shape('M-6 -6L6 -4 7 19 4 44 -5 45 -8 18Z', dark)
    line(-6, 12, -4, 30, '#36413a', 1.8)
    c.translate(0, 46)
    c.rotate(hip - knee * 2 + 1.16 * Math.sin(swing * Math.PI))
    shape('M-6 -9L6 -9 7 0 17 4 18 9 -6 8Z', ink)
    line(-6, 7, 16, 8, '#524235', 2)
    c.restore()
  }
  function arm(stride: number, infected: boolean, near: boolean) {
    c.save()
    c.translate(0, -49)
    const reach = infected ? 1.13 + 0.64 * stride : 0.95 * stride - 0.12
    c.rotate(-reach)
    shape('M-8 -3 Q0 -13 8 -4 L9 10 6 34 -5 35 -8 19Z', near ? '#233335' : ink)
    shape('M-7 0Q-1 -12 6 -5L8 4 5 0Z', '#815c39')
    c.translate(0, 32)
    c.rotate(infected ? -0.49 + 0.42 * stride : -1.5 + 0.18 * stride)
    shape('M-5 -5L5 -3 5 12 3 29 -4 30 -6 9Z', infected ? '#463b2f' : shade)
    line(3, 3, 3, 22, '#5c5846', 1.6)
    if (infected) {
      for (let i = 0; i < 4; i++) line(-3 + i * 2, 26, -6 + i * 4, 40 - i, '#221c1c', 1.9)
    } else {
      shape('M-4 26L5 25 7 34 3 39 -4 36Z', '#3c302a')
      line(-4, 24, 4, 24, '#a48155', 2)
    }
    c.restore()
  }
  function figure(x: number, floor: number, t: number, infected = false, scale = 1, jump = 0) {
    const cycle = (t * (infected ? 1.996 : 1.82)) % 1,
      angle = cycle * tau
    const h = 86 - 4 * Math.cos(2 * angle - 1.6)
    c.save()
    c.translate(x, floor)
    c.scale(scale, scale)
    c.fillStyle = '#05100fc2'
    c.beginPath()
    c.ellipse(0, 1, 68, 5, 0, 0, tau)
    c.fill()
    c.translate(0, -h - jump * 86)
    leg((cycle + 0.5) % 1, h, false, jump)
    c.save()
    c.rotate(infected ? 0.63 + 0.06 * Math.sin(angle) : 0.32 + 0.04 * Math.sin(angle))
    arm(Math.cos(angle), infected, false)
    shape('M-13 4L-16 -19 -14 -42Q-14 -65 6 -58L15 -46 12 -27 16 -9 12 5Z', shade)
    shape('M-12 -11L10 -18 0 -12 13 -11 -10 -4Z', '#2b3835')
    shape(
      'M-6 -52L-4 -69 -10 -75Q-10 -90 5 -89Q16 -88 16 -78L20 -71 17 -69 15 -61 8 -60 6 -51Z',
      '#1b2222',
    )
    shape('M13 -84L16 -78 20 -71 16 -70 16 -73Z', '#ae7443')
    if (infected) {
      shape('M-11 -12L-19 17 -7 10 -4 6 1 18 5 1Z', '#282d29')
      for (let i = 0; i < 9; i++) {
        const dx = Math.sin(i * 8),
          dy = Math.cos(i * 8)
        const cx = -3 + dx * 14,
          cy = -80 + dy * 9
        line(cx, cy, cx + dx * 6, cy + dy * 9, '#1b251f', 2)
        line(cx, cy, cx + 3, cy + 5, i % 2 ? '#674231' : '#312a23', 7)
      }
      line(16, -69, 12, -67, '#d27a4e', 1.6)
    } else {
      // Hood, old canvas kit bag, rolled blanket and trailing scarf.
      shape('M-9 -57Q-25 -72 -10 -86 Q1 -98 18 -83L9 -80 4 -70 8 -61Z', ink)
      shape('M-13 -79Q2 -100 18 -83Q5 -89 -13 -79', '#8a6948')
      shape('M-13 -56Q-36 -59 -39 -45L-35 -16 -16 -13 -9 -24Z', '#15211f')
      shape('M-36 -43L-23 -44 -24 -31 -36 -31Z', '#3a3d31')
      line(-36, -53, -16, -51, '#50493b', 7)
      line(-31, -54, -31, -50, '#141718', 3)
      line(-20, -53, -20, -49, '#141718', 3)
      line(-39, -35, -39, -18, '#64553b', 2)
      const tail = 5 * Math.sin(angle)
      c.fillStyle = '#8c3421'
      c.beginPath()
      c.moveTo(10, -63)
      c.lineTo(11, -56)
      c.quadraticCurveTo(-13, -50, -33, -51 + tail)
      c.lineTo(-74, -37 - tail)
      c.lineTo(-32, -57 + tail)
      c.fill()
      line(8, -60, -10, -58, '#da6930', 2)
    }
    arm(-Math.cos(angle), infected, true)
    c.restore()
    leg(cycle, h, true, jump)
    c.restore()
    if (jump === 0) {
      const age = (cycle * 2) % 1
      for (let i = 0; i < 10; i++) {
        const dx = x + scale * (25 - age * (77 + i * 6)),
          dy = floor - 4 * age * (1 - age) * scale * ((i % 4) * 4 + 1)
        line(dx, dy, dx - 3, dy + 1, '#b6dece80', 1.3)
      }
    }
  }
  // Foreground silhouettes move faster than the far plate.
  function thicket(x: number, y: number, seed: number) {
    c.save()
    c.translate(x, y)
    for (let i = 0; i < 23; i++) {
      const dx = Math.cos(i * 17 + seed) * 117,
        dy = Math.sin(i * 3.76) * 40 - 58
      c.fillStyle = i % 2 ? '#081613' : '#0d1c19'
      c.beginPath()
      c.moveTo(i, 0)
      c.quadraticCurveTo(0.36 * dx, dy, dx, dy)
      c.quadraticCurveTo(0.4 * dx, dy + 20, i, 0)
      c.fill()
    }
    c.restore()
  }
  return (t: number) => {
    c.save()
    const distance = t * 316,
      floor = 421 + 1.8 * Math.sin(t * 22)
    const width = (568 * city.width) / city.height
    c.drawImage(city, (-(width - 960) * t) / 12, -24 + Math.sin(t * 5) * 2, width, 568)
    const mist = c.createLinearGradient(0, 146, 0, 484)
    mist.addColorStop(0, '#e5f5db00')
    mist.addColorStop(0.63, '#bedac584')
    mist.addColorStop(0.71, '#3244414d')
    mist.addColorStop(1, '#061212d9')
    c.fillStyle = mist
    c.fillRect(0, 0, 960, 540)
    for (let i = 0; i < 44; i++) {
      const x = 1100 - ((i * 39 + distance) % 1280),
        y = 410 + ((i * 21) % 114)
      line(x, y, x + (i % 8) * 10, y, '#c0e5cf47', (i % 3) + 1)
    }
    const runner = 575 + Math.sin(1.31 * t) * 90 + Math.max(0, t - 9.2) ** 2 * 64
    const leap = Math.max(0, 1 - ((t - 6.75) / 0.43) ** 2)
    figure(runner - 394 + 129 * Math.sin(0.7 * t), floor - 18, t + 0.23, true, 0.84)
    figure(runner - 225 - 84 * Math.cos(t * 1.12), floor + 4, t, true, 1.22)
    figure(runner, floor, t, false, 1.23, leap)
    c.save()
    c.translate(625 + (6.75 - t) * 316, floor)
    shape('M-70 3L-56 -19 -41 -17 -35 -48 20 -54 47 -38 58 1Z', '#0e1c1c')
    line(-35, -48, 20, -54, '#866546', 3)
    c.restore()
    for (let i = 0; i < 5; i++) {
      const x = 1300 - ((distance * 1.41 + 867 * i + 119) % 4400)
      c.fillStyle = '#071214'
      c.fillRect(x, -10, 26, 533)
      line(x, 309, x + 167, 0, '#091719', 14)
      thicket(x, 513, i)
      thicket(x + 384, 555, i + 2)
    }
    c.beginPath()
    for (let i = 0; i < 220; i++) {
      const x = 1040 - ((i * 39.85 + t * 173) % 1110),
        y = (i * 31.97 + t * (360 + (i % 10) * 18)) % 570
      c.moveTo(x, y)
      c.lineTo(x - 6, y + 17)
    }
    c.strokeStyle = '#c7edf03b'
    c.lineWidth = 0.8
    c.stroke()
    c.fillStyle = 'rgba(4,10,12,' + (1 - Math.min(1, t * 3, (12 - t) * 2)) + ')'
    c.fillRect(0, 0, 960, 540)
    c.restore()
  }
}
