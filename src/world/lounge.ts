import * as T from 'three'
import { Kit, black, iron, walnut, cream, gold, canvas, picture, rand, type V } from './kit'
import { Props, blue, amber } from './props'

const front: V = [Math.PI / 2, 0, 0],
  up: V = [-Math.PI / 2, 0, 0],
  white = '#e1e6ec'
const titles = ['MIDNIGHT RUN', 'DUST & DAWN', 'THE CROSSING']
// Silkscreen-style sleeve art, shared between the wall prints and cases.
function print(index: number) {
  return canvas(256, 352, (c) => {
    const sky = c.createLinearGradient(0, 0, 0, 235)
    sky.addColorStop(0, ['#472c68', '#893320', '#213b41'][index])
    sky.addColorStop(1, ['#f86583', '#ffba57', '#86af90'][index])
    c.fillStyle = sky
    c.fillRect(0, 0, 256, 352)
    c.fillStyle = '#ffe5ac'
    c.beginPath()
    c.arc(136, 103, 54, 0, Math.PI * 2)
    c.fill()
    for (let j = 0; j < 4; j++) {
      const color = ['#3a212c55', '#321f3299', '#19222bea', '#0a121a'][j]
      c.fillStyle = color
      c.beginPath()
      c.moveTo(0, 352)
      for (let x = 0; x <= 256; x += 3) {
        const y = 135 + 34 * j + Math.sin(x * 0.041 + j) * 14 + Math.cos(x * 0.02) * 16
        c.lineTo(x, y + rand() * 4)
      }
      c.lineTo(256, 352)
      c.fill()
      for (let i = 0; i < 11; i++) {
        const x = rand() * 256,
          h = rand() * 106
        if (index === 0) {
          c.fillStyle = color
          c.fillRect(x, 214 - h + j * 10, 22, h + 36)
          c.fillStyle = '#ffdf7e'
          for (let n = 0; n < 10; n++)
            if (rand() > 0.5) c.fillRect(x + 4, 220 - h + n * 8 + j * 10, 9, 2)
        } else if (index === 2) {
          c.fillStyle = color
          c.beginPath()
          c.moveTo(x, 220 + j * 19 - h * 1.32)
          c.lineTo(x - 14, 245 + j * 19)
          c.lineTo(x + 14, 245 + j * 19)
          c.fill()
        } else if (i % 4 === 1) {
          c.fillRect(x, 185 - h / 2 + j * 18, 35, h)
        }
      }
    }
    c.fillStyle = '#0a121a'
    c.fillRect(0, 247, 256, 105)
    c.fillStyle = '#fadeae'
    c.font = 'bold 12px monospace'
    c.textAlign = 'center'
    c.fillText('A / T     •     0' + (index + 1), 128, 278)
    c.font = 'bold 26px Georgia'
    c.fillText(titles[index], 128, 322, 218)
    c.strokeStyle = '#f7da9766'
    c.strokeRect(8, 8, 240, 336)
    for (let i = 0; i < 3300; i++) {
      c.fillStyle = '#ffe4c81f'
      c.fillRect(rand() * 256, rand() * 352, 1, 2)
    }
  })
}
export function loungeDetails(k: Kit, g: T.Group, p: Props) {
  // Acoustic slats and recessed backlighting behind the display.
  for (let i = -24; i <= 24; i++)
    k.b(g, [i * 0.065, 1.574, -0.033], [0.039, 2.213, 0.081], i % 3 ? walnut : '#694437')
  for (let s of [-1, 1]) {
    k.b(g, [0, 1.62 + 0.853 * s, 0.112], [2.988, 0.011, 0.008], '#616970')
    k.b(g, [s * 1.487, 1.62, 0.112], [0.009, 1.686, 0.008], '#616970')
    k.b(g, [s * 1.55, 1.53, 0.055], [0.007, 1.939, 0.017], blue)
    k.b(g, [s * 1.511, 0.055, 0.351], [0.083, 0.11, 0.36], iron)
  }
  k.b(g, [0, 0.087, 0.543], [2.97, 0.021, 0.039], blue)
  k.b(g, [1.39, 0.78, 0.113], [0.012, 0.007, 0.005], blue)
  k.label(g, [0, 0.782, 0.114], 0.122, 0.026, 'A / T')
  for (let j = -1; j <= 1; j++) {
    for (let i = -8; i <= 8; i++)
      k.b(g, [j * 1.056 + i * 0.055, 0.259, 0.599], [0.026, 0.263, 0.016], k.wood)
    for (const s of [-1, 1]) k.b(g, [j * 1.056 + s * 0.106, 0.412, 0.604], [0.017, 0.028, 0.053], gold)
    const art = picture(print(j + 1))
    const frame = k.group([j * 0.627, 3.055, -0.025], 0, g)
    k.b(frame, [0, 0, 0], [0.578, 0.782, 0.063], iron)
    k.b(frame, [0, 0, 0.033], [0.546, 0.748, 0.008], cream)
    k.plane(frame, [0, 0, 0.04], 0.491, 0.684, art)
    k.b(
      g,
      [0.882 + j * 0.051, 0.682, 0.285],
      [0.048, 0.328, 0.24],
      ['#683c45', '#685137', '#294147'][j + 1],
    )
    k.label(g, [0.882 + j * 0.051, 0.682, 0.408], 0.287, 0.039, titles[j + 1], [0, 0, Math.PI / 2])
    // Slightly fanned cases on the low table.
    const box = k.group([-0.602, 0.442 + (j + 1) * 0.034, 2.659], j * 0.164, g)
    k.soft(box, [0, 0, 0], [0.239, 0.034, 0.334], '#214272')
    k.plane(box, [0, 0.0177, 0], 0.222, 0.298, art, up)
    k.b(box, [0, 0.017, 0.156], [0.218, 0.002, 0.015], blue)
  }
  p.plant(g, 1.314, 0.519, 0.303, 0.446)
  const amp = k.group([0, 0.587, 0.359], 0, g)
  k.soft(amp, [0, 0, 0], [1.124, 0.136, 0.23], '#272931')
  const grille = canvas(768, 86, (c) => {
    c.fillStyle = '#30333d'
    c.fillRect(0, 0, 768, 86)
    c.fillStyle = '#0c1016'
    for (let y = 2; y < 85; y += 5) for (let x = 2; x < 767; x += 5) c.fillRect(x + (y % 2), y, 3, 3)
    c.fillStyle = '#98edff'
    c.font = 'bold 22px monospace'
    c.fillText('PCM   48', 336, 52)
  })
  k.plane(amp, [0, 0, 0.117], 1.065, 0.108, picture(grille))
  for (const x of [-0.44, 0.44]) k.cyl(amp, [x, 0, 0.117], 0.037, 0.028, iron, front)
  for (const s of [-1, 1]) {
    const x = s * 0.665
    k.soft(g, [x, 0.677, 0.261], [0.187, 0.317, 0.228], iron)
    for (const [h, r] of [
      [0.615, 0.072],
      [0.757, 0.043],
    ]) {
      k.cyl(g, [x, h, 0.379], r, 0.019, '#b27c46', front)
      k.cyl(g, [x, h, 0.388], r * 0.89, 0.021, black, front)
      k.oval(g, [x, h, 0.397], [r * 0.88, r * 0.88, 0.042], '#44424c')
    }
  }
  // Vent channels and continuous swept side plates on the console.
  const console = k.group([-1.19, 0.547, 0.341], 0.168, g)
  k.cyl(console, [0, -0.014, 0], 0.181, 0.032, black)
  k.soft(console, [0, 0.292, 0], [0.155, 0.565, 0.335], black)
  const panel = new T.PlaneGeometry(1, 1, 4, 24),
    v = panel.attributes.position
  for (let i = 0; i < v.count; i++) {
    const u = panel.attributes.uv.getX(i),
      t = panel.attributes.uv.getY(i)
    v.setXYZ(
      i,
      0.085 + 0.081 * (t - 0.346) ** 2 + 0.016 * Math.sin(u * Math.PI),
      0.007 + 0.575 * t + u * 0.061 * t,
      (0.5 - u) * (0.348 + 0.043 * t),
    )
  }
  panel.computeVertexNormals()
  const shell = new T.MeshPhongMaterial({
    color: white,
    side: T.DoubleSide,
    specular: '#758997',
    emissive: '#192234',
  })
  for (const s of [-1, 1]) {
    k.mesh(console, panel, [0, 0, 0], [1, 1, 1], shell, [0, s < 0 ? Math.PI : 0, 0])
    for (let j = 0; j < 20; j++)
      k.b(console, [s * 0.077, 0.575, -0.132 + 0.014 * j], [0.03, 0.032, 0.007], iron)
    k.b(console, [s * 0.073, 0.303, 0.167], [0.005, 0.484, 0.004], blue)
  }
  k.b(console, [-0.013, 0.228, 0.168], [0.024, 0.01, 0.003], '#61616b')
  k.b(console, [-0.013, 0.19, 0.168], [0.012, 0.007, 0.003], blue)
  k.b(console, [0.04, 0.192, 0.168], [0.004, 0.261, 0.004], '#706958')
  k.cyl(console, [0, 0.062, 0.169], 0.008, 0.006, blue, front)
  k.shade(g, -1.19, 0.351, 0.471, 0.41, 0.52)
  // Wireless controller with stacked thumbsticks, triggers and a touch surface.
  const control = k.group([-0.07, 0.487, 2.879], -0.207, g)
  k.shade(control, 0, 0.03, 0.412, 0.259, -0.061)
  k.soft(control, [0, 0, 0], [0.299, 0.069, 0.147], white)
  k.soft(control, [0, 0.031, 0.015], [0.184, 0.026, 0.118], iron)
  k.soft(control, [0, 0.049, -0.024], [0.116, 0.009, 0.067], '#343942')
  k.b(control, [0, 0.05, 0.015], [0.104, 0.003, 0.004], blue)
  const grip = new T.SphereGeometry(0.5, 24, 14)
  const points = grip.attributes.position
  for (let j = 0; j < points.count; j++) {
    const z = points.getZ(j)
    points.setXYZ(j, points.getX(j) * (1.163 - z * 0.494), points.getY(j) * (1.1 - z * 0.24), z)
  }
  grip.computeVertexNormals()
  for (const s of [-1, 1]) {
    k.mesh(control, grip, [s * 0.115, -0.008, 0.05], [0.095, 0.091, 0.214], white, [0.196, s * 0.34, 0])
    k.soft(control, [s * 0.099, 0.004, -0.077], [0.084, 0.057, 0.037], black)
    k.cyl(control, [s * 0.049, 0.047, 0.061], 0.025, 0.017, black)
    k.cyl(control, [s * 0.049, 0.063, 0.061], 0.013, 0.018, iron)
    k.cyl(control, [s * 0.049, 0.076, 0.061], 0.024, 0.01, '#292a30')
    k.cyl(control, [s * 0.049, 0.082, 0.061], 0.0225, 0.003, black)
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2,
        x = s * 0.109 + 0.022 * Math.sin(a),
        z = -0.014 + 0.022 * Math.cos(a)
      k.cyl(control, [x, 0.037, z], 0.011, 0.01, iron)
      if (s === 1)
        k.cyl(control, [x, 0.043, z], 0.006, 0.002, ['#7dcef1', '#eb9c94', '#89cdb9', '#ddb4de'][i])
      else k.b(control, [x, 0.044, z], [0.013, 0.006, 0.018], black, [0, a, 0])
    }
  }
  for (let i = -2; i <= 2; i++) k.cyl(control, [0.009 * i, 0.045, 0.035], 0.002, 0.003, '#818997')
  const remote = k.group([0.592, 0.443, 2.582], -0.32, g)
  k.soft(remote, [0, 0, 0], [0.095, 0.036, 0.331], black)
  for (let y = 0; y < 7; y++)
    for (let x = -1; x <= 1; x++)
      k.cyl(
        remote,
        [x * 0.024, 0.02, y * 0.033 - 0.12],
        0.009,
        0.005,
        y === 0 && x === -1 ? '#c54033' : '#656775',
      )
  k.cyl(remote, [0, 0.019, 0.105], 0.032, 0.006, iron)
  k.cyl(remote, [0, 0.022, 0.105], 0.02, 0.008, blue)
  k.shade(g, 0.592, 2.582, 0.157, 0.36, 0.425)
  k.cyl(g, [0.49, 0.428, 2.88], 0.117, 0.009, walnut)
  for (let j = -1; j <= 1; j++) {
    for (const side of [-1, 1]) {
      k.b(g, [j * 0.79 + side * 0.365, 0.641, 4.537], [0.006, 0.004, 0.707], '#986341')
      k.b(g, [j * 0.79 + side * 0.368, 0.919, 4.863], [0.005, 0.669, 0.005], '#a86b4e', [0.16, 0, 0])
    }
    k.b(g, [j * 0.79, 0.619, 4.122], [0.671, 0.008, 0.008], '#bf8056')
    k.b(g, [j * 0.79, 1.241, 4.92], [0.711, 0.008, 0.008], '#9a6342')
  }
  // A ribbed throw over the armrest, following the soft roll at the edge.
  for (let i = 0; i < 15; i++) {
    const z = 4.394 + i * 0.035,
      col = i % 5 === 1 ? '#b0a184' : '#425e62'
    k.b(g, [1.328, 0.882, z], [0.358, 0.023, 0.034], col)
    k.b(g, [1.491, 0.664, z], [0.023, 0.455 + 0.032 * Math.sin(i), 0.034], col)
    k.bar(g, [1.495, 0.45, z], [1.5, 0.38 + 0.014 * Math.cos(i), z], 0.005, cream)
  }
}
