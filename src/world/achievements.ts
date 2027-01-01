import * as T from 'three'
import { Kit, canvas, picture, iron, cream, black, walnut, gold, type V } from './kit'
import { shelfHeight } from './layout'
import { Props, bulb } from './props'

const half = Math.PI / 2
const front: V = [half, 0, 0]
const metal = new T.MeshPhongMaterial({ color: '#dc9d46', specular: '#ffebbf', shininess: 22 })
const bronze = new T.MeshPhongMaterial({ color: '#72411c', specular: '#cb8c4a', shininess: 25 })

function caption(text: string, num: number) {
  return picture(
    canvas(768, 84, (c) => {
      c.fillStyle = '#122224'
      c.fillRect(0, 0, 768, 84)
      c.strokeStyle = '#c19456'
      c.lineWidth = 3
      c.strokeRect(5, 5, 758, 74)
      c.fillStyle = '#eace97'
      c.textBaseline = 'middle'
      c.textAlign = 'center'
      c.font = 'bold 26px monospace'
      c.fillText('0' + num, 58, 44)
      c.fillRect(100, 17, 2, 50)
      c.font = 'bold 31px Georgia'
      c.fillText(text, 429, 44, 605)
    }),
  )
}

function honors(k: Kit, g: T.Group) {
  const trophy = k.group([-0.164, 0, 0.325], 0, g)
  k.soft(trophy, [0, 0.058, 0], [0.348, 0.112, 0.226], iron)
  k.b(trophy, [0, 0.061, 0.114], [0.26, 0.055, 0.003], gold)
  k.plane(
    trophy,
    [0, 0.061, 0.117],
    0.246,
    0.046,
    picture(
      canvas(380, 72, (c) => {
        c.fillStyle = '#dcb977'
        c.fillRect(0, 0, 380, 72)
        c.fillStyle = '#241a14'
        c.font = 'bold 36px Georgia'
        c.textAlign = 'center'
        c.fillText('PARNIAN', 190, 48)
      }),
    ),
  )
  const profile = [
    [0.01, 0.108],
    [0.124, 0.11],
    [0.124, 0.131],
    [0.076, 0.145],
    [0.028, 0.192],
    [0.028, 0.252],
    [0.087, 0.273],
    [0.126, 0.305],
    [0.163, 0.379],
    [0.172, 0.475],
    [0.18, 0.504],
    [0.17, 0.521],
    [0.158, 0.502],
    [0.145, 0.395],
    [0.093, 0.327],
    [0.001, 0.306],
  ]
  k.mesh(
    trophy,
    new T.LatheGeometry(
      profile.map(([r, h]) => new T.Vector2(r, h)),
      48,
    ),
    [0, 0, 0],
    [1, 1, 1],
    metal,
  )
  for (let j = 0; j < 30; j++) {
    const a = (j * 2 * Math.PI) / 30
    k.bar(
      trophy,
      [0.123 * Math.sin(a), 0.304, 0.123 * Math.cos(a)],
      [0.165 * Math.sin(a), 0.395, 0.165 * Math.cos(a)],
      0.005,
      bronze,
    )
  }
  for (const [r, y] of [
    [0.178, 0.496],
    [0.063, 0.255],
    [0.041, 0.2],
    [0.122, 0.133],
  ])
    k.mesh(trophy, new T.TorusGeometry(r, 0.008, 6, 40), [0, y, 0], [1, 1, 1], bronze, front)
  for (const s of [-1, 1]) {
    const handle = new T.CatmullRomCurve3(
      [
        [0.169, 0.46],
        [0.25, 0.51],
        [0.284, 0.452],
        [0.248, 0.366],
        [0.129, 0.31],
      ].map(([x, y]) => new T.Vector3(s * x, y, 0)),
    )
    k.mesh(trophy, new T.TubeGeometry(handle, 18, 0.014, 8), [0, 0, 0], [1, 1, 1], metal)
  }
  const scroll = k.group([0.252, 0.296, 0.164], -0.14, g)
  scroll.rotation.x = -0.099
  k.b(scroll, [0, 0, 0], [0.36, 0.54, 0.038], walnut)
  k.b(scroll, [0, 0, 0.022], [0.341, 0.518, 0.012], metal)
  const record = canvas(376, 560, (c) => {
    c.fillStyle = '#e9ddbd'
    c.fillRect(0, 0, 376, 560)
    c.strokeStyle = '#a78756'
    c.lineWidth = 3
    c.strokeRect(13, 13, 350, 534)
    c.strokeRect(21, 21, 334, 518)
    c.fillStyle = '#412e20'
    c.textAlign = 'center'
    c.font = '22px monospace'
    c.fillText('2024  /  2025', 188, 70)
    c.font = 'bold 39px Georgia'
    c.fillText('Front-End', 188, 144)
    c.fillText('Development', 188, 193)
    c.fillRect(77, 227, 222, 2)
    c.font = 'italic 34px Georgia'
    c.fillText('Highest honors', 188, 286)
    c.beginPath()
    c.arc(188, 377, 48, 0, Math.PI * 2)
    c.stroke()
    c.font = '43px Georgia'
    c.fillText('AT', 188, 391)
    c.font = 'bold 22px Georgia'
    c.fillText('Parnian IT Institute', 188, 493)
  })
  k.plane(scroll, [0, 0, 0.03], 0.32, 0.485, picture(record))
}

function marathon(k: Kit, g: T.Group) {
  // A miniature podcast player and headphones stand for the marathon project.
  const phone = k.group([-0.22, 0.317, 0.361], 0.16, g)
  phone.rotation.x = -0.115
  k.soft(phone, [0, 0, 0], [0.277, 0.526, 0.043], iron)
  const display = canvas(284, 576, (c) => {
    const grad = c.createLinearGradient(0, 0, 284, 576)
    grad.addColorStop(0, '#93452a')
    grad.addColorStop(1, '#111522')
    c.fillStyle = grad
    c.fillRect(0, 0, 284, 576)
    c.fillStyle = '#ffe8be'
    c.textAlign = 'center'
    c.font = 'bold 19px monospace'
    c.fillText('MINI PODCASTS', 142, 58)
    for (let i = 0; i < 28; i++) {
      const a = 13 + 61 * Math.abs(Math.sin(i * 0.532) * Math.cos(0.23 * i))
      c.fillRect(30 + i * 8, 192 - a, 4, a * 2)
    }
    c.font = 'bold 44px Georgia'
    c.fillText('MPM12', 142, 342)
    c.fillStyle = '#edb471'
    c.fillRect(25, 382, 110, 4)
    c.fillStyle = '#f6e2c4'
    c.fillRect(135, 382, 123, 4)
    c.beginPath()
    c.arc(142, 466, 41, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#3e2623'
    c.beginPath()
    c.moveTo(132, 446)
    c.lineTo(161, 466)
    c.lineTo(132, 486)
    c.fill()
    c.fillStyle = '#edb471'
    c.fillRect(89, 549, 106, 4)
  })
  k.plane(phone, [0, 0, 0.022], 0.249, 0.488, picture(display))
  k.soft(phone, [0, 0.228, 0.025], [0.088, 0.012, 0.006], black)
  k.soft(g, [-0.225, 0.043, 0.364], [0.338, 0.076, 0.182], walnut)
  k.b(g, [-0.225, 0.064, 0.457], [0.294, 0.012, 0.007], gold)
  const h = k.group([0.182, 0, 0.282], -0.19, g)
  k.cyl(h, [0, 0.021, 0], 0.154, 0.037, black)
  k.cyl(h, [0, 0.296, 0], 0.019, 0.534, metal)
  k.soft(h, [0, 0.547, 0], [0.22, 0.042, 0.133], walnut)
  for (const [r, s] of [
    [0.204, 0.019],
    [0.234, 0.012],
  ])
    k.mesh(
      h,
      new T.TorusGeometry(r, s, 8, 36, Math.PI),
      [0, 0.37, 0],
      [1, 1, 1],
      r > 0.22 ? metal : iron,
    )
  for (const s of [-1, 1]) {
    k.bar(h, [s * 0.218, 0.372, 0], [s * 0.192, 0.238, 0], 0.018, gold)
    const ear = k.group([s * 0.164, 0.226, 0], s * 0.15, h)
    ear.rotation.z = s * 0.197
    k.soft(ear, [-s * 0.045, 0, 0], [0.083, 0.208, 0.153], '#392b24')
    k.cyl(ear, [0, 0, 0], 0.107, 0.077, iron, [0, 0, half])
    k.cyl(ear, [s * 0.043, 0, 0], 0.078, 0.013, gold, [0, 0, half])
    k.cyl(ear, [s * 0.051, 0, 0], 0.068, 0.01, black, [0, 0, half])
  }
}

function science(k: Kit, g: T.Group, p: Props) {
  p.stack(g, 0.207, 0.002, 0.334, 4)
  const book = k.group([0.212, 0.33, 0.257], -0.11, g)
  book.rotation.x = -0.22
  k.b(book, [0, 0, 0], [0.305, 0.37, 0.036], '#1d4542')
  k.b(book, [-0.126, 0, 0.024], [0.007, 0.344, 0.005], metal)
  const cover = canvas(316, 384, (c) => {
    c.fillStyle = '#153836'
    c.fillRect(0, 0, 316, 384)
    c.textAlign = 'center'
    c.strokeStyle = '#d8b476'
    c.strokeRect(16, 16, 284, 352)
    c.fillStyle = '#eed9a6'
    c.font = 'bold 36px Georgia'
    c.fillText('Computer', 158, 95)
    c.fillText('Science', 158, 138)
    c.font = 'bold 62px monospace'
    c.fillText('{ }', 158, 240)
    c.font = '21px monospace'
    c.fillText('2023 —', 158, 325)
  })
  k.plane(book, [0, 0, 0.026], 0.249, 0.33, picture(cover))
  const orbit = k.group([-0.205, 0.324, 0.308], -0.217, g)
  k.cyl(orbit, [0, -0.279, 0], 0.17, 0.081, iron)
  k.cyl(orbit, [0, -0.232, 0], 0.138, 0.014, metal)
  k.cyl(orbit, [0, -0.12, 0], 0.012, 0.223, gold)
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3
    k.mesh(orbit, new T.TorusGeometry(0.202, 0.008, 6, 44), [0, 0, 0], [1, 0.435, 1], metal, [0, 0, a])
    k.oval(orbit, [0.202 * Math.cos(a), 0.202 * Math.sin(a), 0], [0.047, 0.047, 0.047], cream)
  }
  k.oval(orbit, [0, 0, 0], [0.156, 0.156, 0.156], metal)
}

export function achievements(k: Kit, p: Props) {
  const g = k.group([-2.02, 0, 6.9], Math.PI)
  k.b(g, [0, 1.326, 0], [1.036, 2.652, 0.104], k.wood)
  for (let j = 0; j < 18; j++)
    k.b(g, [-0.468 + j * 0.055, 1.34, 0.063], [0.049, 2.464, 0.026], j % 2 ? '#2d2623' : '#362b21')
  for (const s of [-1, 1]) {
    k.b(g, [s * 0.509, 1.344, 0.263], [0.059, 2.558, 0.546], k.wood)
    k.b(g, [s * 0.51, 1.359, 0.541], [0.014, 2.533, 0.011], metal)
    for (const z of [0.115, 0.481]) k.cyl(g, [s * 0.418, 0.064, z], 0.042, 0.13, metal)
  }
  const labels = ['Highest honors', 'Design marathon', 'Computer science']
  for (let j = 0; j <= 3; j++) {
    const y = shelfHeight(j) + 0.767
    k.b(g, [0, y, 0.289], [1.094, 0.089, 0.602], k.wood)
    k.b(g, [0, y + 0.041, 0.589], [1.09, 0.006, 0.007], gold)
    if (j === 3) break
    const shelf = k.group([0, shelfHeight(j), 0], 0, g)
    k.b(shelf, [0, 0.709, 0.382], [0.855, 0.012, 0.049], bulb)
    k.halo(shelf, [0, 0.699, 0.388], 0.552, '#efac53')
    k.shade(shelf, 0, 0.315, 0.79, 0.35, 0.003)
    k.plane(shelf, [0, -0.047, 0.596], 0.646, 0.071, caption(labels[j], j + 1))
    if (j === 0) honors(k, shelf)
    else if (j === 1) marathon(k, shelf)
    else science(k, shelf, p)
  }
  k.point(g, [0.05, 1.714, 0.926], 2.01, 2.76, '#ffd9a1')
  const medal = k.group([-2.449, 2.48, 6.272], Math.PI, k.root)
  for (const s of [-1, 1])
    k.b(medal, [s * 0.027, 0.041, 0], [0.046, 0.139, 0.015], '#058783', [0, 0, -s * 0.34])
  k.cyl(medal, [0, -0.029, 0.012], 0.081, 0.023, metal, front)
  k.cyl(medal, [0, -0.029, 0.026], 0.068, 0.012, '#123340', front)
  for (let i = 0; i < 4; i++)
    k.b(medal, [(i - 1.5) * 0.019, -0.03, 0.039], [0.008, [0.034, 0.068, 0.048, 0.027][i], 0.006], bulb)
  k.batch(medal)
  return medal
}
