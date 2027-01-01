import * as T from 'three'
import { black, canvas, cream, gold, iron, Kit, picture, plaque, walnut, type V } from './kit'
import { Props } from './props'

const half = Math.PI / 2
const across: V = [0, 0, half]

function keyboard(k: Kit, base: T.Group) {
  const rows = ['1234567890-⌫', 'QWERTYUIOP', 'ASDFGHJKL;↵', 'ZXCVBNM,./']
  const letters = rows.join('').split('')
  const atlas = canvas(1024, 512, (c) => {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold 43px Georgia,serif'
    rows.forEach((row, j) =>
      [...row].forEach((letter, i) => {
        const x = 64 + i * 80,
          y = 76 + 120 * j
        c.beginPath()
        c.arc(x, y, 38, 0, Math.PI * 2)
        c.fillStyle = letter === '⌫' || letter === '↵' ? '#923c2a' : '#f0ddb3'
        c.fill()
        c.strokeStyle = '#907046'
        c.lineWidth = 2
        c.beginPath()
        c.arc(x, y, 32, 0, Math.PI * 2)
        c.stroke()
        c.fillStyle = letter === '⌫' || letter === '↵' ? '#fff0c9' : '#251c14'
        c.fillText(letter, x, y + 1, 57)
      }),
    )
  })
  // The key tops share an atlas and a single position buffer. Their metal
  // rims use the same travel distances as their corresponding letters.
  const rims = new T.InstancedMesh(
    new T.CylinderGeometry(0.026, 0.024, 0.016, 20),
    new T.MeshPhongMaterial({ color: '#be9052', specular: '#efc983' }),
    letters.length,
  )
  const geo = new T.BufferGeometry(),
    xyz: number[] = [],
    uv: number[] = [],
    indices: number[] = []
  const coords: V[] = []
  const sides = 20
  rows.forEach((row, j) =>
    [...row].forEach((_, i) => {
      const x = (i - (row.length - 1) / 2) * 0.058 + (j === 1 ? -0.019 : j === 3 ? 0.025 : 0)
      const y = 1.09 - j * 0.031,
        z = 0.087 + j * 0.07
      coords.push([x, y, z])
      k.cyl(base, [x, y - 0.03, z], 0.008, 0.066, gold)
      const first = xyz.length / 3
      for (let n = 0; n < sides; n++) {
        const a = (n * Math.PI * 2) / sides,
          cos = Math.cos(a),
          sin = Math.sin(a)
        xyz.push(x + 0.023 * cos, y + 0.009, z - 0.023 * sin)
        uv.push((64 + i * 80 + 37 * cos) / 1024, 1 - (76 + 120 * j - 37 * sin) / 512)
        if (n >= 2) indices.push(first, first + n - 1, first + n)
      }
    }),
  )
  const position = new T.Float32BufferAttribute(xyz, 3).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position', position)
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  const tops = new T.Mesh(geo, picture(atlas))
  const space = k.group([0, 0.953, 0.368], 0, base)
  k.soft(space, [0, 0, 0], [0.417, 0.032, 0.059], black)
  k.b(space, [0, 0.017, 0], [0.359, 0.003, 0.006], gold)
  k.batch(space)
  base.add(rims, tops)
  const matrix = new T.Matrix4()
  function setKey(i: number, depth: number) {
    const [x, y, z] = coords[i]
    rims.setMatrixAt(i, matrix.makeTranslation(x, y - depth, z))
    for (let n = i * sides; n < (i + 1) * sides; n++) position.setY(n, y + 0.009 - depth)
    position.needsUpdate = rims.instanceMatrix.needsUpdate = true
  }
  coords.forEach((_, i) => setKey(i, 0))
  let active = -1
  function press(key: string, depth: number) {
    const index = letters.indexOf(key.toUpperCase())
    if (active >= 0 && active !== index) setKey(active, 0)
    if (index >= 0) setKey(index, depth)
    space.position.y = 0.953 - (key === ' ' ? depth : 0)
    active = index
  }
  return { press, rims, letters, space }
}

export function writingDesk(k: Kit, p: Props) {
  const work = k.group([-3.65, 0, 6.274], Math.PI)
  p.table(work, 0, 0, 2.19, 1.075)
  const enamel = new T.MeshPhongMaterial({ color: '#1f524e', shininess: 54, specular: '#9eae9f' })
  const brass = new T.MeshPhongMaterial({ color: '#dca34e', specular: '#fff1bc', shininess: 27 })
  k.soft(work, [0, 0.81, 0.03], [1.25, 0.018, 0.953], '#492315')
  for (const s of [-1, 1]) {
    k.b(work, [s * 0.601, 0.82, 0.03], [0.002, 0.002, 0.901], gold)
    k.b(work, [0, 0.82, 0.03 + s * 0.448], [1.2, 0.002, 0.002], gold)
  }
  p.lamp(work, -0.858, 0.806, -0.22)
  p.stack(work, 0.79, 0.81, -0.27, 4)
  p.mug(work, 0.817, 0.81, 0.074)
  // Sealed envelopes and a brass fountain pen.
  const mail = k.group([-0.778, 0.816, 0.203], 0.32, work)
  for (let i = 0; i < 3; i++)
    k.b(mail, [0, i * 0.007, 0], [0.328, 0.006, 0.202], cream, [0, i * 0.08, 0])
  for (const s of [-1, 1]) k.bar(mail, [s * 0.15, 0.018, -0.095], [0, 0.018, 0.016], 0.0018, '#966d48')
  k.cyl(mail, [0, 0.022, 0.012], 0.031, 0.011, '#842316')
  k.cyl(mail, [0, 0.029, 0.012], 0.022, 0.004, '#aa3220')
  k.bar(work, [0.514, 0.838, 0.224], [0.881, 0.838, 0.383], 0.012, black)
  k.bar(work, [0.777, 0.838, 0.338], [0.818, 0.838, 0.356], 0.013, gold)
  k.bar(work, [0.475, 0.838, 0.208], [0.519, 0.838, 0.226], 0.007, gold)
  k.shade(work, 0, 0.048, 1, 0.79, 0.822)
  k.soft(work, [0, 0.859, 0.046], [0.877, 0.072, 0.744], black)
  k.soft(work, [0, 0.889, 0.044], [0.865, 0.051, 0.735], enamel)
  k.b(work, [0, 0.872, 0.416], [0.804, 0.006, 0.004], brass)
  k.soft(work, [0, 0.977, 0.181], [0.75, 0.035, 0.395], iron, [0.413, 0, 0])
  k.soft(work, [0, 1.016, -0.118], [0.837, 0.244, 0.287], enamel)
  for (const s of [-1, 1]) {
    k.soft(work, [s * 0.394, 0.98, 0.178], [0.076, 0.095, 0.429], enamel, [0.41, 0, 0])
    k.b(work, [s * 0.395, 1.028, 0.189], [0.036, 0.007, 0.393], brass, [0.41, 0, 0])
    k.soft(work, [s * 0.393, 1.089, -0.09], [0.082, 0.156, 0.282], enamel)
    // Two open ribbon spools with perforated brass flanges.
    const x = s * 0.269
    k.cyl(work, [x, 1.155, -0.076], 0.077, 0.044, black)
    k.cyl(work, [x, 1.177, -0.076], 0.081, 0.006, brass)
    k.cyl(work, [x, 1.184, -0.076], 0.018, 0.009, iron)
    for (let j = 0; j < 7; j++)
      k.cyl(
        work,
        [x + 0.052 * Math.cos((j * 6.283) / 7), 1.181, -0.076 + 0.052 * Math.sin((j * 6.283) / 7)],
        0.014,
        0.003,
        iron,
      )
    k.b(work, [s * 0.135, 1.165, -0.096], [0.274, 0.02, 0.002], '#42131c', [0, s * 0.447, 0])
  }
  // Fan of type bars behind the name plate.
  for (let i = -14; i <= 14; i++) {
    const a = i * 0.088
    k.bar(
      work,
      [0.166 * Math.sin(a), 1.141, 0.025 - 0.084 * Math.cos(a)],
      [i * 0.0024, 1.18, -0.145],
      0.0032,
      i % 4 ? iron : brass,
    )
  }
  k.plane(work, [0, 1.103, 0.028], 0.269, 0.047, plaque('A L I K I A', true))
  const keys = keyboard(k, work)
  const striker = k.group([0, 1.149, -0.005], 0, work)
  k.bar(striker, [0, 0, 0], [0, 0.011, -0.138], 0.0045, gold)
  k.b(striker, [0, 0.014, -0.133], [0.024, 0.018, 0.02], iron)
  k.batch(striker)
  const carriage = k.group([0, 0, 0], 0, work)
  k.cyl(carriage, [0, 1.214, -0.217], 0.062, 0.846, black, across)
  k.cyl(carriage, [0, 1.214, -0.217], 0.064, 0.568, cream, across)
  k.bar(carriage, [-0.46, 1.151, -0.196], [0.46, 1.151, -0.196], 0.011, brass)
  for (const s of [-1, 1]) {
    k.cyl(carriage, [s * 0.426, 1.214, -0.217], 0.064, 0.017, brass, across)
    k.cyl(carriage, [s * 0.469, 1.214, -0.217], 0.019, 0.084, iron, across)
    k.cyl(carriage, [s * 0.507, 1.214, -0.217], 0.059, 0.055, black, across)
    k.cyl(carriage, [s * 0.514, 1.214, -0.217], 0.06, 0.006, brass, across)
    k.b(carriage, [s * 0.367, 1.226, -0.148], [0.037, 0.135, 0.036], enamel)
    k.cyl(carriage, [s * 0.23, 1.243, -0.146], 0.015, 0.047, iron, across)
  }
  k.bar(carriage, [-0.367, 1.245, -0.158], [0.367, 1.245, -0.158], 0.005, gold)
  k.bar(carriage, [-0.399, 1.24, -0.205], [-0.468, 1.326, -0.138], 0.008, brass)
  k.bar(carriage, [-0.468, 1.326, -0.138], [-0.523, 1.326, 0.006], 0.008, brass)
  k.soft(carriage, [-0.52, 1.326, 0.016], [0.074, 0.017, 0.061], black)
  k.b(carriage, [0, 1.181, -0.149], [0.67, 0.028, 0.012], brass)
  for (let i = -32; i <= 32; i++)
    k.b(carriage, [i * 0.01, 1.186, -0.141], [0.0019, i % 5 ? 0.009 : 0.018, 0.002], iron)
  const page = canvas(640, 560, () => {})
  k.b(carriage, [0, 1.471, -0.231], [0.568, 0.494, 0.006], cream, [-0.144, 0, 0])
  k.plane(carriage, [0, 1.471, -0.225], 0.565, 0.49, picture(page), [-0.144, 0, 0])
  k.batch(carriage)

  let stroke = '',
    strikeTime = 0,
    offset = 0
  function type(message: string, sender: string, rtl: boolean, key = '') {
    const c = page.image.getContext('2d') as CanvasRenderingContext2D
    const parchment = c.createLinearGradient(0, 0, 0, 560)
    parchment.addColorStop(0, '#fff0ce')
    parchment.addColorStop(0.9, '#eedebc')
    parchment.addColorStop(1, '#b39b77')
    c.fillStyle = parchment
    c.fillRect(0, 0, 640, 560)
    c.fillStyle = '#ab8861'
    c.fillRect(36, 65, 568, 2)
    c.fillStyle = '#7d4831'
    c.textAlign = 'left'
    c.direction = 'ltr'
    c.font = 'bold 21px monospace'
    c.fillText('A / T     ·     TEHRAN', 38, 46)
    c.fillText('01', 563, 46)
    const write = (s: string, y: number, right: boolean) => {
      c.direction = right ? 'rtl' : 'ltr'
      c.textAlign = right ? 'right' : 'left'
      c.fillText(s, right ? 598 : 42, y, 554)
    }
    c.fillStyle = '#272019'
    c.font = 'bold 31px monospace,Vazir'
    write(rtl ? 'علی‌کیای عزیز،' : 'Dear Alikia,', 111, rtl)
    c.font = '28px monospace,Vazir'
    const lines: string[] = []
    for (const paragraph of message.split('\n')) {
      let line = ''
      for (const char of paragraph) {
        if (c.measureText(line + char).width > 552) {
          lines.push(line)
          line = ''
        }
        line += char
      }
      lines.push(line)
    }
    lines
      .slice(-8)
      .forEach((line, n) => write(line, 158 + 38 * n, /^[\s\d]*[\u0600-\u06ff]/.test(line)))
    c.font = 'italic 30px Georgia,Vazir'
    c.fillStyle = '#69412f'
    if (sender) write(sender, 486, !rtl)
    page.needsUpdate = true
    offset = message ? (rtl ? -1 : 1) * (0.05 - 0.1 * Math.min(1, (lines.at(-1)?.length || 0) / 33)) : 0
    stroke = key
    strikeTime = key ? performance.now() : 0
  }
  type('', '', false)
  function update(now: number, motion: boolean) {
    if (!strikeTime && Math.abs(carriage.position.x - offset) < 0.0001) return
    const u = motion && strikeTime ? T.MathUtils.clamp((now - strikeTime) / 176, 0, 1) : 1
    const depth = Math.sin(Math.PI * Math.sqrt(u))
    carriage.position.x = motion ? T.MathUtils.lerp(carriage.position.x, offset, 0.28) : offset
    keys.press(stroke, 0.016 * depth)
    striker.rotation.x = 0.52 * depth
    if (u >= 1) strikeTime = 0
  }
  return { type, update, keys }
}
