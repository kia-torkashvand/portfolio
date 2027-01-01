import * as T from 'three'
import {
  Kit,
  light,
  canvas,
  picture,
  rand,
  plaque,
  walnut,
  iron,
  gold,
  black,
  cream,
  oak,
  type V,
} from './kit'
import { Circuit, Props, colors, bulb, blue } from './props'
import { keyboard, workstation } from './workstation'
import { receiver } from './signal'
import { investigation } from './investigation'
import { drawerBase, drawerPitch } from './layout'
import { projects, skills } from '../content/profile'
function library(k: Kit, p: Props) {
  const shelf = k.group([-6.77, 0, -3.62], Math.PI / 2, k.root),
    labels = skills.flatMap((s) => s[2].split(', '))
  k.b(shelf, [0, 1.53, -0.118], [3.8, 3.06, 0.075], walnut)
  for (let j = 0; j < 4; j++) k.b(shelf, [-1.88 + j * 1.254, 1.54, 0.07], [0.074, 3.08, 0.42], k.wood)
  for (let j = 0; j < 8; j++) {
    const y = 0.11 + j * 0.414
    k.b(shelf, [0, y, 0.08], [3.82, 0.06, 0.435], k.wood)
    k.b(shelf, [0, y + 0.012, 0.299], [3.829, 0.008, 0.005], gold)
    if (j === 7) break
    for (let m = 0; m < 3; m++) {
      let x = -1.82 + 1.254 * m
      const display = (m === 1 && j === 1) || (m === 0 && j === 5) || (m === 2 && j === 2)
      if (display) {
        p.stack(shelf, x + 0.175, y + 0.032, 0.157, 4)
        const end = k.group([x + 0.388, y + 0.03, 0.196], 0, shelf)
        k.b(end, [0, 0.115, 0], [0.011, 0.229, 0.167], gold)
        k.b(end, [0.043, 0.009, 0], [0.09, 0.018, 0.16], gold)
        k.bar(end, [0, 0.166, 0], [0.079, 0.016, 0], 0.006, gold)
        x += 0.495
      }
      for (let i = 0; i < 16 && x < -0.761 + 1.254 * m; i++) {
        const featured = (j === 3 || j === 4) && i < 4,
          w = featured ? 0.117 : 0.046 + rand() * 0.042,
          h = featured ? 0.33 : 0.22 + rand() * 0.12
        const b = k.group([x + w / 2, y + 0.03 + h / 2, 0.13 + rand() * 0.026], 0, shelf)
        k.b(b, [0, 0, 0], [w - 0.005, h, 0.221], colors[Math.floor(rand() * colors.length)])
        for (const s of [-1, 1]) k.b(b, [0, s * h * 0.377, 0.113], [w - 0.011, 0.006, 0.004], gold)
        if (featured) {
          const title = labels[(j - 3) * 12 + m * 4 + i] ?? 'A.T.'
          k.label(
            b,
            [0, 0, 0.114],
            h * 0.665,
            0.067,
            title,
            [0, 0, Math.PI / 2],
            title === 'Docker' ? '#163759' : '#152326',
          )
          if (title === 'Docker')
            k.b(b, [0.008, 0.112, 0.117], [0.026, 0.026, 0.004], gold, [0, 0, Math.PI / 4])
        } else {
          k.b(b, [0, h / 2 + 0.002, -0.01], [w - 0.013, 0.005, 0.201], cream)
          if (i % 3 === 0)
            k.b(b, [0, 0.024, 0.114], [w * 0.62, h * 0.416, 0.005], i % 2 ? walnut : iron)
          if (i % 2) k.b(b, [0, -h * 0.264, 0.115], [0.015, 0.015, 0.005], gold, [0, 0, Math.PI / 4])
          else k.b(b, [0, h * 0.23, 0.117], [w * 0.442, 0.005, 0.004], cream)
        }
        x += w
      }
    }
  }
  k.b(shelf, [0, 3.12, 0.08], [3.94, 0.128, 0.52], k.wood)
  for (let j = 0; j < 4; j++) {
    const x = -1.88 + j * 1.254
    k.b(shelf, [x, 1.55, 0.301], [0.059, 3.029, 0.055], walnut)
    for (const s of [-1, 1]) k.b(shelf, [x + 0.023 * s, 1.56, 0.331], [0.006, 2.972, 0.003], gold)
    for (let a = 0; a < 8; a++)
      k.b(shelf, [x, 0.112 + a * 0.414, 0.335], [0.024, 0.024, 0.006], gold, [0, 0, Math.PI / 4])
  }
  for (let i = 0; i < 3; i++) {
    const x = -1.253 + i * 1.254
    k.b(shelf, [x, 2.966, 0.268], [1.16, 0.013, 0.047], bulb)
    k.label(shelf, [x, 3.117, 0.341], 0.421, 0.086, ['THE STACK', 'REFERENCE', 'SYSTEMS'][i])
  }
  k.batch(shelf)
  k.point(k.staticRoot, [-5.24, 2.48, -3.7], 4.6, 4.3)
  return shelf
}
export function study(k: Kit, p: Props) {
  const board = investigation(k)
  const shelf = library(k, p),
    desk = k.group([2.4, 0, -4.62])
  p.table(desk, 0, 0, 2.96, 1.13, 0.81)
  const drawer = k.group([6.59, 0, -1.11], -Math.PI / 2, k.root),
    pulls: T.Group[] = []
  for (let i = 0; i < projects.length; i++) {
    const y = drawerBase + (i + 0.5) * drawerPitch,
      dr = k.group([0, y, 0], 0, drawer)
    dr.scale.y = drawerPitch / 0.245
    pulls.push(dr)
    k.b(dr, [0, -0.103, 0], [1.01, 0.03, 0.505], k.wood)
    for (const s of [-1, 1]) {
      k.b(dr, [s * 0.483, -0.012, 0], [0.038, 0.201, 0.505], k.wood)
      k.b(dr, [s * 0.455, 0, 0.286], [0.006, 0.159, 0.009], gold)
      k.b(dr, [s * 0.128, -0.058, 0.307], [0.02, 0.019, 0.056], gold)
    }
    for (let j = 0; j < 7; j++) {
      const z = -0.204 + j * 0.066
      k.b(dr, [0, -0.006, z], [0.893, 0.166, 0.043], ['#ab855e', '#a07546', '#957044'][j % 3])
      k.b(dr, [0, 0.081, z], [0.851, 0.004, 0.032], cream)
      k.b(dr, [((j % 3) - 1) * 0.264, 0.088, z + 0.024], [0.207, 0.026, 0.006], gold)
    }
    k.b(dr, [0, 0, 0.27], [0.97, 0.2, 0.031], walnut)
    k.b(dr, [0, 0, 0.296], [0.31, 0.084, 0.016], gold)
    k.plane(dr, [0, 0.004, 0.308], 0.26, 0.054, plaque('FILE  0' + (i + 1)))
    k.bar(dr, [-0.15, -0.057, 0.332], [0.15, -0.057, 0.332], 0.013, gold)
    for (const s of [-1, 1]) {
      k.cyl(dr, [s * 0.352, 0.007, 0.297], 0.035, 0.017, gold, [Math.PI / 2, 0, 0])
      k.cyl(dr, [s * 0.352, 0.007, 0.311], 0.021, 0.012, iron, [Math.PI / 2, 0, 0])
      k.b(dr, [s * 0.352, 0.007, 0.318], [0.004, 0.032, 0.004], gold)
    }
    k.label(dr, [0, 0.079, 0.291], 0.43, 0.048, projects[i].name)
    k.batch(dr)
  }
  for (const s of [-1, 1]) {
    k.b(drawer, [s * 0.531, 0.764, 0.012], [0.047, 1.519, 0.589], k.wood)
    k.b(drawer, [s * 0.53, 0.765, 0.31], [0.012, 1.48, 0.008], gold)
  }
  k.b(drawer, [0, 0.037, 0], [1.104, 0.074, 0.61], walnut)
  k.b(drawer, [0, 1.55, 0], [1.11, 0.064, 0.674], k.wood)
  p.stack(drawer, -0.2, 1.584, 0.03)
  p.plant(drawer, 0.26, 1.58, 0, 0.44)
  k.batch(drawer)
  for (const sign of [-1, 1]) {
    const x = 1.12 * sign
    k.b(desk, [x, 0.385, 0], [0.54, 0.76, 0.94], walnut)
    for (let i = 0; i < 3; i++) {
      k.b(desk, [x, 0.162 + i * 0.224, 0.481], [0.502, 0.204, 0.035], k.wood)
      k.b(desk, [x, 0.168 + i * 0.224, 0.53], [0.163, 0.022, 0.052], gold)
    }
  }
  const lamp = new Circuit()
  p.lamp(desk, -1.16, 0.81, -0.16, 1, lamp, 3.5)
  p.mug(desk, 1.05, 0.81, 0.31)
  p.stack(desk, -1.09, 0.811, 0.21, 2)
  p.plant(desk, 1.21, 0.813, -0.203, 0.56)
  const hardware = workstation(k, desk)
  const chair = k.group([0, 0, 1.37], -0.21, desk)
  k.cyl(chair, [0, 0.28, 0], 0.056, 0.462, iron)
  for (let j = 0; j < 5; j++) {
    const a = j * 1.256,
      r = 0.372
    k.bar(chair, [0, 0.167, 0], [Math.cos(a) * r, 0.098, Math.sin(a) * r], 0.026, iron)
    k.oval(chair, [Math.cos(a) * r, 0.06, Math.sin(a) * r], [0.105, 0.11, 0.075], black)
  }
  k.soft(chair, [0, 0.525, 0], [0.683, 0.151, 0.662], '#342726')
  k.soft(chair, [0, 0.937, 0.312], [0.684, 0.869, 0.167], '#302627', [0.12, 0, 0])
  for (let j = 0; j < 5; j++)
    k.soft(chair, [0, 0.72 + j * 0.134, 0.19 + j * 0.016], [0.54, 0.118, 0.075], walnut, [0.12, 0, 0])
  for (const a of [-1, 1]) k.soft(chair, [a * 0.332, 0.716, 0], [0.075, 0.071, 0.446], walnut)
  for (const s of [-1, 1]) {
    k.bar(chair, [s * 0.301, 0.512, -0.108], [s * 0.334, 0.704, -0.135], 0.021, iron)
    k.bar(chair, [s * 0.301, 0.512, 0.136], [s * 0.334, 0.704, 0.176], 0.021, iron)
    k.b(chair, [s * 0.221, 0.931, 0.402], [0.035, 0.686, 0.014], iron)
    for (const y of [0.65, 1.195])
      k.cyl(chair, [s * 0.221, y, 0.415], 0.011, 0.022, gold, [Math.PI / 2, 0, 0])
    k.b(chair, [s * 0.281, 0.947, 0.393], [0.006, 0.685, 0.008], '#bc8654', [0.12, 0, 0])
  }
  k.soft(chair, [0, 1.37, 0.34], [0.448, 0.192, 0.171], walnut)
  k.label(chair, [0, 1.369, 0.429], 0.164, 0.039, 'A / T')
  k.cyl(chair, [0, 0.213, 0], 0.062, 0.077, gold)
  return { board, lamp, radio: receiver(k, p), drawer: pulls, shelf, ...hardware, ...keyboard(k, desk) }
}
