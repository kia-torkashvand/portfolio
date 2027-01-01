import * as T from 'three'
import { varnish, dress } from './finish'
import {
  Kit,
  canvas,
  black,
  cream,
  gold,
  iron,
  oak,
  picture,
  plaque,
  rand,
  walnut,
  type V,
} from './kit'
import { sleepingArea } from './bedroom'
import { achievements } from './achievements'
import { writingDesk } from './typewriter'
import { cabinetry, prep } from './kitchen'
import { pastaLesson } from './pasta'
import { bathroom } from './bathroom'
import { Circuit, Props, amber, blue, bulb } from './props'
import { weather } from './weather'
import { study } from './study'
import { loungeDetails } from './lounge'
import { television } from './films'
const right = Math.PI / 2
function shell(k: Kit, p: Props) {
  const g = k.staticRoot
  const floor = varnish(k.textures.floor, k.textures.city)
  const brick = new T.MeshPhongMaterial({
    color: '#9b7460',
    map: k.textures.brick,
    bumpMap: k.textures.brick,
    bumpScale: 0.12,
  })
  k.b(g, [-1.24, -0.085, 0.5], [16.61, 0.17, 13.11], floor)
  k.b(g, [0, 3.2, 7.08], [14.2, 6.4, 0.16], brick)
  k.b(g, [7.08, 3.2, 0.49], [0.16, 6.4, 13.1], brick)
  for (const [y, z, h, d] of [
    [1.6, -5.78, 3.2, 0.56],
    [1.6, 2.69, 3.2, 8.65],
    [4.8, 0.5, 3.2, 13],
  ])
    k.b(g, [-7.08, y, z], [0.16, h, d], brick)
  k.b(g, [0, 6.5, 0.5], [14.1, 0.2, 13], k.wood)
  for (let i = 0; i < 8; i++) {
    const z = -5.94 + i * 1.838
    k.b(g, [0, 6.19, z], [14, 0.38, 0.24], iron)
    k.b(g, [0, 5.99, z], [14, 0.04, 0.38], iron)
    for (const x of [-6.93, 6.93]) {
      if ((i === 1 && x < 0) || (x > 0 && i < 6)) continue
      k.b(g, [x, 3.13, z], [0.18, 6.3, 0.135], iron)
    }
  }
  for (let j = 0; j < 4; j++)
    k.bar(
      g,
      [-6.83, 5.49 - j * 0.134, -5.98],
      [-6.83, 5.49 - j * 0.134, 7],
      j === 0 ? 0.118 : 0.047,
      j % 2 ? gold : iron,
    )
  // mezzanine and stair treads
  k.b(g, [0, 3, 5.02], [14, 0.2, 4], k.wood)
  for (let j = 0; j < 18; j++) {
    const y = (3.1 * (j + 1)) / 18,
      z = -1.19 + j * 0.248
    k.b(g, [-6.16, y - 0.055, z], [1.64, 0.11, 0.271], k.wood)
    k.b(g, [-6.16, y - 0.029, z - 0.13], [1.66, 0.017, 0.014], gold)
    k.b(g, [-5.41, y + 0.44, z], [0.029, 0.953, 0.029], iron)
  }
  k.bar(g, [-5.41, 1.07, -1.23], [-5.41, 4.04, 3.08], 0.045, oak)
  for (const x of [-6.78, -5.56]) k.bar(g, [x, 0.014, -1.16], [x, 2.99, 3.19], 0.12, iron)
  for (let j = 0; j < 58; j++) k.b(g, [-5.41 + j * 0.216, 3.58, 3.07], [0.035, 0.94, 0.036], iron)
  k.b(g, [0.8, 4.061, 3.07], [12.51, 0.083, 0.085], k.wood)
  k.b(g, [0.8, 3, 3.011], [12.51, 0.2, 0.083], iron)
  k.b(g, [0.8, 2.933, 2.962], [12.51, 0.018, 0.014], amber)
  // entry
  k.b(g, [0, 1.19, 6.95], [1.82, 2.38, 0.14], black)
  for (let j = -4; j <= 4; j++) k.b(g, [j * 0.186, 1.15, 6.86], [0.18, 2.3, 0.07], k.wood)
  k.b(g, [-0.59, 1.12, 6.758], [0.23, 0.036, 0.16], gold)
  // Inset door hardware and a ribbed runner at the entry.
  k.b(g, [0, 1.62, 6.816], [0.472, 0.127, 0.009], gold)
  k.cyl(g, [0, 1.43, 6.813], 0.024, 0.031, gold, [Math.PI / 2, 0, 0])
  k.cyl(g, [0, 1.43, 6.795], 0.013, 0.008, black, [Math.PI / 2, 0, 0])
  for (const y of [0.2, 1.14, 2.095]) {
    k.b(g, [0.824, y, 6.818], [0.071, 0.133, 0.012], gold)
    k.cyl(g, [0.854, y, 6.803], 0.013, 0.148, iron)
  }
  k.b(g, [0, 0.016, 6.344], [1.409, 0.024, 0.754], '#482e23')
  for (let i = -11; i <= 11; i++)
    k.b(g, [0.055 * i, 0.03, 6.344], [0.038, 0.008, 0.685], i % 3 ? '#99643f' : '#b7814e')
  k.plane(g, [0, 1.62, 6.81], 0.45, 0.105, plaque('TEHRAN', true), [0, Math.PI, 0])
  for (let i = 0; i < 4; i++)
    k.oval(g, [0.2 * i + 0.24, 0.08, 6.52], [0.16, 0.143, 0.35], i < 2 ? iron : walnut, [0, -0.24, 0])
  p.plant(g, 1.32, 0, 6.3, 0.83)
  p.rug(g, 0.19, 0.12, 3.1, 4.48)
  p.plant(g, 5.67, 0, -5.26, 1.6)
  p.plant(g, 4.55, 0, -5.47, 1)
  p.plant(g, -5.82, 0, -5.48, 1.31)
  p.plant(g, -2.47, 0, -5.55, 0.79)
  for (const x of [5.3, -4.2, 0]) p.pendant(x, x === 0 ? 4.7 : 3.73, 0.62)
  const pendant = k.point(g, [0.1, 4, 0.67], 8.6, 7.3)
  const fill = k.point(g, [-5, 3, 1.4], 6.4, 5)
  return { pendant, fill }
}
function music(k: Kit, p: Props) {
  const g = k.group([-3.45, 0, -3.78])
  const enamel = new T.MeshPhongMaterial({ color: '#121215', specular: '#8498af', shininess: 31 })
  p.rug(g, 0, -0.35, 2.63, 3.12)
  const shape = new T.Shape()
  shape.moveTo(-0.893, 0.15)
  shape.lineTo(-0.893, -1.48)
  shape.bezierCurveTo(-0.84, -2.21, -0.03, -2.08, 0.14, -1.35)
  shape.bezierCurveTo(0.28, -0.67, 0.92, -1.16, 0.893, 0.09)
  shape.closePath()
  const lid = new T.ExtrudeGeometry(shape, {
    depth: 0.04,
    bevelSegments: 1,
    bevelThickness: 0.008,
    bevelSize: 0.008,
  })
  k.mesh(g, lid, [0, 0.838, 0], [1, 1, 4], enamel, [right, 0, 0])
  k.mesh(g, lid, [-0.108, 1.348, -0.362], [1, 1, 1], enamel, [right, 0.59, 0])
  k.bar(g, [0.58, 0.82, -0.28], [0.52, 1.68, -0.28], 0.017, gold)
  // The rim sits above the carcass. Keep the strings above the rim and
  // shorten the treble courses to match the curved side of the instrument.
  k.mesh(g, lid, [0.001, 0.876, -0.03], [0.921, 0.933, 0.29], '#684021', [right, 0, 0])
  for (let i = 0; i < 52; i++) {
    const x = -0.75 + i * 0.0289,
      back = -0.681 + 0.25 * Math.sin(4.1 * x) + Math.min(0, 0.47 * x)
    k.bar(
      g,
      [x, 0.904, -0.116],
      [x - 0.042, 0.904, back],
      i < 11 ? 0.0038 : 0.0026,
      i % 4 ? gold : cream,
    )
    k.cyl(g, [x, 0.9, -0.139], 0.005, 0.027, iron)
  }
  for (const x of [-0.58, -0.307, 0.221, 0.536])
    k.bar(g, [x, 0.889, -0.058], [x - 0.077, 0.909, x < 0 ? -1.13 : -0.553], 0.019, gold)
  k.bar(g, [-0.798, 0.894, -0.077], [0.781, 0.894, -0.077], 0.021, gold)
  k.b(g, [0, 0.956, 0.076], [1.733, 0.009, 0.009], gold)
  k.b(g, [0, 0.691, 0.425], [1.797, 0.008, 0.008], gold)
  k.b(g, [0, 0.773, 0.079], [1.555, 0.012, 0.009], '#b8262c')
  for (const s of [-1, 1]) {
    k.b(g, [s * 0.84, 0.837, 0.253], [0.078, 0.004, 0.27], '#3c2f29')
    k.cyl(g, [0.112 * s, 0.407, 0.033], 0.011, 0.447, gold)
  }
  k.b(g, [0, 0.164, 0.053], [0.31, 0.084, 0.091], enamel)
  const rest = k.group([-0.142, 1.021, 0.015], 0, g)
  rest.rotation.x = -0.196
  k.b(rest, [0, 0.14, 0], [0.71, 0.316, 0.016], enamel)
  k.b(rest, [0, -0.009, 0.026], [0.743, 0.022, 0.078], k.wood)
  k.b(rest, [0, -0.004, 0.069], [0.741, 0.006, 0.006], gold)
  const paper = canvas(512, 624, (c) => {
    const page = c.createLinearGradient(0, 0, 512, 0)
    page.addColorStop(0, '#ba945b')
    page.addColorStop(0.18, '#f5e4bd')
    page.addColorStop(1, '#efd9ab')
    c.fillStyle = page
    c.fillRect(0, 0, 512, 624)
    c.fillStyle = '#533828'
    c.textAlign = 'center'
    c.font = 'italic 43px Georgia'
    c.fillText('Piano Journal', 256, 67)
    c.font = '18px Georgia'
    c.fillText('T E H R A N   /   A. T.', 256, 101)
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 5; j++) c.fillRect(48, 148 + i * 74 + j * 8, 417, 1.75)
    for (let i = 0; i < 3; i++) c.fillRect(48, 148 + i * 148, 3, 106)
  })
  for (const s of [-1, 1]) {
    const leaf = k.group([s * 0.124, 0.148, 0.028], s * 0.084, rest)
    k.b(leaf, [0, 0, 0], [0.247, 0.293, 0.017], cream)
    k.plane(leaf, [0, 0, 0.01], 0.243, 0.29, picture(paper))
    k.b(leaf, [s * 0.086, 0.149, 0.009], [0.008, 0.026, 0.026], gold)
  }
  k.b(rest, [0.032, 0.099, 0.043], [0.019, 0.37, 0.005], '#892a20')
  // Brass metronome and black lacquer base.
  const tempo = k.group([0.629, 1.004, 0.039], 0, g)
  k.soft(tempo, [0, 0.022, 0], [0.128, 0.042, 0.1], walnut)
  k.mesh(tempo, new T.CylinderGeometry(0.038, 0.078, 0.189, 4), [0, 0.13, 0], [1, 1, 1], walnut, [
    0,
    Math.PI / 4,
    0,
  ])
  k.b(tempo, [0, 0.134, 0.046], [0.045, 0.161, 0.009], cream, [-0.14, 0, 0])
  for (let j = 0; j < 9; j++)
    k.b(tempo, [0, 0.073 + j * 0.016, 0.064 - 0.0023 * j], [0.027, 0.002, 0.002], iron)
  k.bar(tempo, [0, 0.04, 0.068], [-0.052, 0.217, 0.068], 0.004, iron)
  k.b(tempo, [-0.033, 0.158, 0.068], [0.034, 0.021, 0.012], gold, [0, 0, 0.26])
  k.cyl(tempo, [0.069, 0.063, 0], 0.022, 0.03, gold, [0, 0, right])
  k.b(g, [0, 0.679, 0.203], [1.8, 0.11, 0.435], enamel)
  k.b(g, [0, 0.902, 0.041], [1.796, 0.207, 0.056], enamel)
  k.plane(g, [0, 0.907, 0.074], 0.385, 0.062, plaque('ALIKIA', true))
  for (const x of [-0.84, 0.84]) k.b(g, [x, 0.771, 0.225], [0.109, 0.13, 0.38], enamel)
  for (const [x, z] of [
    [-0.78, 0.22],
    [0.78, 0.22],
    [-0.49, -1.49],
  ]) {
    k.cyl(g, [x, 0.388, z], 0.063, 0.637, enamel)
    k.cyl(g, [x, 0.103, z], 0.072, 0.103, gold)
    k.cyl(g, [x, 0.063, z], 0.048, 0.072, iron, [right, 0, 0])
    k.cyl(g, [x, 0.613, z], 0.08, 0.031, gold)
    k.cyl(g, [x, 0.153, z], 0.068, 0.012, walnut)
    k.shade(g, x, z, 0.27, 0.24, 0.018)
  }
  for (let i = -1; i < 2; i++) k.b(g, [i * 0.069, 0.137, 0.12], [0.041, 0.03, 0.2], gold)
  k.b(g, [0, 0.392, 0], [0.25, 0.528, 0.064], enamel)
  const keys = new T.Group()
  keys.position.copy(g.position)
  k.root.add(keys)
  const keysList: T.Mesh[] = [],
    white = new T.MeshPhongMaterial({ color: '#fff6dd' })
  for (let i = 0; i < 52; i++) {
    const x = -0.76 + i * 0.0297
    keysList.push(k.b(keys, [x, 0.745, 0.245], [0.028, 0.042, 0.324], white))
    if ([0, 2, 3, 5, 6].includes(i % 7) && i !== 51)
      keysList.push(k.b(keys, [x + 0.015, 0.786, 0.176], [0.017, 0.05, 0.203], enamel))
  }
  p.table(g, 0, 0.917, 0.89, 0.372, 0.418)
  k.soft(g, [0, 0.45, 0.917], [0.93, 0.125, 0.403], walnut)
  for (let i = -3; i <= 3; i++) k.cyl(g, [i * 0.11, 0.514, 0.915], 0.013, 0.01, black)
  k.shade(g, 0, -0.23, 2, 1.81, 0.017)
  k.point(g, [-1.55, 1.78, 0.25], 5.23, 4.6)
  const t = k.group([0.1, 0, -5.13])
  for (const x of [-1, 0, 1]) k.bar(t, [x * 0.45, 0, x === 0 ? 0.43 : -0.26], [0, 1.21, 0], 0.026, oak)
  k.cyl(t, [0, 1.218, 0], 0.102, 0.172, iron)
  k.bar(t, [0, 1.24, 0], [0, 1.47, 0], 0.035, gold)
  for (let j = 0; j < 7; j++)
    k.cyl(
      t,
      [0, 1.46 + 0.031 * j, 0.278 - 0.123 * j],
      j < 2 ? 0.044 : 0.092,
      0.147,
      j % 2 ? iron : gold,
      [1.82, 0, 0],
    )
  k.cyl(t, [0, 1.691, -0.573], 0.109, 0.13, iron, [1.82, 0, 0])
  k.cyl(t, [0, 1.707, -0.636], 0.099, 0.012, '#29607c', [1.82, 0, 0])
  k.cyl(t, [0, 1.434, 0.355], 0.052, 0.018, black, [1.82, 0, 0])
  k.cyl(t, [0, 1.43, 0.367], 0.031, 0.007, '#34647b', [1.82, 0, 0])
  for (let i = 0; i < 3; i++) {
    const a = 2.094 * i,
      b = a + 2.094
    k.bar(
      t,
      [0.284 * Math.sin(a), 0.576, 0.284 * Math.cos(a)],
      [0.284 * Math.sin(b), 0.576, 0.284 * Math.cos(b)],
      0.011,
      gold,
    )
    k.cyl(t, [i === 1 ? -0.45 : i === 2 ? 0.45 : 0, 0.041, i ? -0.26 : 0.43], 0.031, 0.079, iron)
  }
  k.bar(t, [0, 1.238, 0], [0.25, 1.036, 0.365], 0.017, gold)
  k.oval(t, [0.25, 1.036, 0.365], [0.064, 0.071, 0.069], iron)
  k.cyl(t, [0.128, 1.247, 0], 0.067, 0.051, gold, [0, 0, right])
  k.cyl(t, [0.164, 1.247, 0], 0.046, 0.035, iron, [0, 0, right])
  const piano = new T.InstancedMesh(
    keysList[0].geometry,
    new T.MeshPhongMaterial({ specular: '#928583' }),
    keysList.length,
  )
  const tint = new T.Color()
  keysList.forEach((m, i) => {
    m.updateMatrix()
    piano.setMatrixAt(i, m.matrix)
    piano.setColorAt(i, tint.set(m.material === white ? '#fff6dd' : '#0a0c0f'))
  })
  keys.clear()
  keys.add(piano)
  return piano
}
function lounge(k: Kit, p: Props) {
  const g = k.group([6.84, 0, 1.22], -right),
    tv = television(k)
  k.b(g, [0, 1.62, 0.062], [2.99, 1.714, 0.085], black)
  k.plane(g, [0, 1.62, 0.111], 2.919, 1.643, picture(tv.screen))
  k.b(g, [0, 0.297, 0.253], [3.24, 0.44, 0.6], k.wood)
  for (let j = -1; j <= 1; j++) {
    k.b(g, [j * 1.056, 0.289, 0.566], [1.01, 0.379, 0.06], walnut)
    k.b(g, [j * 1.056, 0.413, 0.619], [0.26, 0.031, 0.048], gold)
  }
  k.b(g, [0, 0.546, 0.39], [0.9, 0.074, 0.155], iron)
  for (const s of [-1, 1]) {
    k.b(g, [s * 1.51, 1.45, 0.054], [0.022, 1.47, 0.026], blue)
    k.halo(g, [s * 1.505, 1.44, 0.114], 1.6, '#4390fe')
  }
  p.rug(g, 0, 2.56, 3.46, 4.01)
  p.table(g, 0, 2.75, 1.93, 0.927, 0.424)
  p.mug(g, 0.49, 0.431, 2.88)
  loungeDetails(k, g, p)
  const leather = '#573125'
  k.soft(g, [0, 0.31, 4.674], [2.84, 0.51, 0.99], walnut)
  for (let j = -1; j <= 1; j++) {
    k.soft(g, [j * 0.79, 0.501, 4.53], [0.79, 0.275, 0.848], leather)
    k.soft(g, [j * 0.79, 0.884, 4.998], [0.81, 0.84, 0.266], leather, [0.16, 0, 0])
    for (let i = -2; i <= 2; i++)
      k.oval(g, [0.79 * j + i * 0.134, 0.98, 4.87], [0.027, 0.027, 0.028], walnut)
  }
  for (const s of [-1, 1]) {
    k.soft(g, [s * 1.31, 0.613, 4.65], [0.325, 0.524, 1.044], leather)
    k.soft(g, [s * 0.948, 0.886, 4.634], [0.48, 0.452, 0.227], s === 1 ? '#af6935' : '#344951', [
      0.09,
      s * 0.4,
      0.27,
    ])
  }
  k.shade(g, 0, 4.68, 3.2, 1.35)
  return tv
}
function kitchen(k: Kit, p: Props) {
  const g = k.group([4.07, 0, 6.91], Math.PI)
  const stone = new T.MeshPhongMaterial({ map: k.textures.stone, color: '#827a72', shininess: 35 })
  for (let i = 0; i < 6; i++) {
    const x = i * 0.7 - 1.69
    for (const y of [0.46, 2.16]) {
      k.b(g, [x, y, 0.284], [0.689, 0.891, 0.576], iron)
      k.b(g, [x, y, 0.576], [0.671, 0.852, 0.047], k.wood)
      k.b(g, [x, y, 0.607], [0.58, 0.757, 0.017], walnut)
      k.b(g, [x + 0.307, y, 0.649], [0.016, 0.236, 0.063], gold)
    }
    for (let j = 0; j < 6; j++) k.b(g, [x, 1.021 + 0.118 * j, 0.068], [0.69, 0.111, 0.055], '#465452')
  }
  k.b(g, [0, 0.948, 0.387], [4.25, 0.094, 0.822], stone)
  k.b(g, [0.067, 1.7, 0.49], [4.18, 0.023, 0.13], bulb)
  k.soft(g, [-2.53, 1.11, 0.493], [0.936, 2.22, 0.983], '#737b81')
  k.b(g, [-2.56, 0.826, 1], [0.912, 0.024, 0.04], black)
  k.b(g, [-2.19, 1.48, 1.008], [0.046, 0.744, 0.091], iron)
  k.soft(g, [1.167, 1, 0.449], [0.78, 0.07, 0.517], iron)
  k.cyl(g, [1.17, 1.178, 0.26], 0.026, 0.39, gold)
  k.bar(g, [1.17, 1.37, 0.26], [1.17, 1.37, 0.508], 0.027, gold)
  cabinetry(k, g)
  k.b(g, [-1.34, 1, 0.434], [1, 0.055, 0.693], black)
  k.cyl(g, [-1.34, 1.182, 0.43], 0.223, 0.293, oak)
  for (const s of [-1, 1]) k.b(g, [-1.34 + s * 0.26, 1.248, 0.43], [0.154, 0.034, 0.045], iron)
  k.cyl(g, [-1.34, 1.331, 0.43], 0.23, 0.027, gold)
  k.cyl(g, [-1.34, 1.367, 0.43], 0.056, 0.074, black)
  for (let j = 0; j < 3; j++) p.pendant(2.7 + j * 1.03, 2.35, 4.68, 3.03)
  const island = k.group([3.73, 0, 4.68])
  k.b(island, [0, 0.469, 0], [2.74, 0.932, 0.909], k.wood)
  for (let i = 0; i < 34; i++)
    k.b(island, [-1.336 + 0.081 * i, 0.487, -0.47], [0.036, 0.811, 0.058], walnut)
  k.b(island, [0, 0.975, 0], [2.96, 0.116, 1.13], stone)
  k.b(island, [0, 1.061, 0], [1.29, 0.056, 0.707], k.wood)
  prep(k, island)
  p.plant(island, -1.082, 1.035, 0.182, 0.526)
  k.point(g, [0.23, 1.65, 1.5], 4.6, 4.66)
  return pastaLesson(k)
}
export function apartment(k: Kit) {
  const props = new Props(k)
  const { pendant, fill } = shell(k, props)
  const rain = weather(k),
    desk = study(k, props),
    piano = music(k, props),
    tv = lounge(k, props),
    food = kitchen(k, props)
  const bedroom = new Circuit(),
    bath = bathroom(k, props)
  dress(k, props, bedroom)
  sleepingArea(k, props, bedroom)
  const writer = writingDesk(k, props)
  const medal = achievements(k, props)
  k.batch()
  const hemi = new T.HemisphereLight('#b5cff7', '#af816f', 0.95)
  const rim = new T.DirectionalLight('#97bcff', 1.53)
  rim.position.set(1, 4, -7)
  k.root.add(hemi, rim)
  // A reversible lighting preset, earned on the radio bench.
  function night(on: boolean) {
    hemi.color.set(on ? '#918afa' : '#b5cff7')
    hemi.groundColor.set(on ? '#a14c8f' : '#af816f')
    rim.color.set(on ? '#4ef8ff' : '#97bcff')
    pendant.color.set(on ? '#ff4dce' : '#ffb059')
    fill.color.set(on ? '#717aff' : '#ffb059')
    pendant.intensity = on ? 23 : 8.6
    fill.intensity = on ? 14 : 6.4
    amber.color.set(on ? '#fe61d2' : '#ffb052')
    blue.color.set(on ? '#60ffe2' : '#4abbee')
  }
  medal.visible = localStorage.signalBest !== undefined
  night(medal.visible && localStorage.afterHours === '1')
  return { rain, desk, piano, tv, food, bedroom, bath, writer, night, medal }
}
