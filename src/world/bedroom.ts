import * as T from 'three'
import { Kit, canvas, picture, gold, iron, black, cream, walnut, rand, type V } from './kit'
import { Circuit, Props } from './props'

// Three panels share one painted skyline so the ridges run across the frames.
function mountainPrint(k: Kit, wall: T.Group) {
  const map = canvas(1152, 432, (c) => {
    const sunset = c.createLinearGradient(0, 0, 0, 432)
    sunset.addColorStop(0, '#283541')
    sunset.addColorStop(0.32, '#bc7456')
    sunset.addColorStop(0.58, '#f5c27f')
    sunset.addColorStop(1, '#263740')
    c.fillStyle = sunset
    c.fillRect(0, 0, 1152, 432)
    c.fillStyle = '#ffe1a2'
    c.beginPath()
    c.arc(643, 153, 88, 0, Math.PI * 2)
    c.fill()
    for (let i = 0; i < 5; i++) {
      c.fillStyle = ['#aa6551', '#815554', '#5a4546', '#29393e', '#111f26'][i]
      c.beginPath()
      c.moveTo(0, 432)
      for (let x = 0; x <= 1152; x += 2) {
        const height =
          181 +
          43 * i +
          Math.sin(0.009 * x + i) * 38 +
          Math.cos(x * 0.024 + i * 4) * 13 +
          Math.sin(x * 0.056) * 3
        c.lineTo(x, height + rand() * 7)
      }
      c.lineTo(1152, 432)
      c.fill()
    }
    c.strokeStyle = '#211c19'
    c.lineWidth = 3
    for (let i = 0; i < 9; i++) {
      const x = 125 + i * 24 + rand() * 54,
        y = 73 + rand() * 65
      c.beginPath()
      c.moveTo(x - 9, y - 4)
      c.lineTo(x, y)
      c.lineTo(x + 9, y - 6)
      c.stroke()
    }
    for (let i = 0; i < 12500; i++) {
      c.fillStyle = i % 2 ? '#ffdda512' : '#36110722'
      c.fillRect(rand() * 1152, rand() * 432, rand() * 4, 2)
    }
  })
  for (const s of [-1, 0, 1]) {
    const x = s * 0.742,
      y = 2.183
    k.b(wall, [x, y, 0.081], [0.71, 0.847, 0.066], walnut)
    k.b(wall, [x, y, 0.117], [0.687, 0.82, 0.008], gold)
    k.b(wall, [x, y, 0.123], [0.676, 0.809, 0.009], cream)
    const geo = new T.PlaneGeometry(0.618, 0.744),
      uv = geo.getAttribute('uv')
    for (let n = 0; n < uv.count; n++) uv.setX(n, (uv.getX(n) + s + 1) / 3)
    k.mesh(wall, geo, [x, y, 0.13], [1, 1, 1], picture(map))
  }
}

function textile(throwRug: boolean) {
  const map = canvas(512, 256, (c) => {
    c.fillStyle = throwRug ? '#883d23' : '#21404a'
    c.fillRect(0, 0, 512, 256)
    if (throwRug) {
      for (let j = 0; j < 5; j++)
        for (const side of [-1, 1]) {
          c.fillStyle = j % 2 ? '#d99849' : '#3f1e1b'
          c.fillRect(0, 128 + side * (82 + 8 * j), 512, 4)
        }
      for (let j = -1; j < 12; j++) {
        c.save()
        c.translate(24 + j * 48, 128)
        c.scale(1, 1.69)
        c.rotate(Math.PI / 4)
        for (const [i, color] of ['#47231a', '#dda258', '#391f1a', '#f5d194', '#974924'].entries()) {
          const r = 27 - i * 5
          c.fillStyle = color
          c.fillRect(-r, -r, r * 2, r * 2)
        }
        c.restore()
      }
    } else {
      for (let i = 0; i < 512; i += 64) {
        c.fillStyle = '#0b222b'
        c.fillRect(i, 0, 2, 256)
        c.fillStyle = '#b8beb348'
        for (let y = 0; y < 256; y += 4) c.fillRect(i + 3, y, 1, 2)
      }
    }
    for (let j = 0; j < 256; j += 2) {
      c.fillStyle = j % 4 ? '#fff3bf12' : '#0b101629'
      c.fillRect(0, j, 512, 1)
    }
    for (let x = 0; x < 512; x += 3) {
      c.fillStyle = '#e8d2b509'
      c.fillRect(x, 0, 1, 256)
    }
  })
  return new T.MeshPhongMaterial({ map, side: T.DoubleSide, specular: '#161315', shininess: 6 })
}

// Bend the fabric over the mattress edges. Independent folds over the sides
// keep the cover and the woven runner in contact even in a grazing view.
function drape(k: Kit, g: T.Group, runner = false) {
  const cloth = new T.PlaneGeometry(1, 1, 72, runner ? 16 : 40),
    pos = cloth.getAttribute('position'),
    uv = cloth.getAttribute('uv')
  for (let i = 0; i < pos.count; i++) {
    const a = uv.getX(i) * 2 - 1,
      b = 1 - uv.getY(i)
    const fold = Math.max(0, Math.abs(a) - 0.815) / 0.185
    const end = runner ? 0 : Math.max(0, b - 0.86) / 0.14
    const x = Math.sign(a) * (Math.min(0.815, Math.abs(a)) * 1.345 + 0.123 * Math.sin(fold * 1.58))
    const z = runner ? 1.856 + b * 0.484 : 0.83 + Math.min(0.86, b) * 1.8 + 0.125 * Math.sin(end * 1.57)
    const wave =
      0.013 * Math.sin(x * 12 + z * 3) +
      0.009 * Math.sin(x * 23 - z * 4) +
      0.006 * Math.cos(31 * x + 9 * z)
    const raised = runner ? 0.047 : 0.078 * Math.exp(-b * b * 87)
    const y =
      0.879 +
      raised +
      wave -
      0.337 * fold ** 2 -
      0.26 * end ** 2 +
      0.17 * fold * end +
      0.016 * Math.cos(a * 8 * Math.PI) -
      0.009 * Math.cos(a * 8 * Math.PI) ** 2
    pos.setXYZ(i, x * (runner ? 1.025 : 1), y, z + 0.019 * Math.cos(x * 7.5))
  }
  cloth.computeVertexNormals()
  k.mesh(g, cloth, [0, 0, 0], [1, 1, 1], textile(runner))
  if (runner) {
    for (let i = 0; i <= 72; i++) {
      const n = 16 * 73 + i,
        x = pos.getX(n),
        y = pos.getY(n),
        z = pos.getZ(n)
      k.bar(
        g,
        [x, y, z],
        [x + 0.009 * Math.sin(i), y - 0.04, z + 0.049 + rand() * 0.04],
        0.0045,
        i % 4 ? cream : '#a77749',
      )
    }
  }
}

function pillows(k: Kit, g: T.Group) {
  // Pinch the perimeter on a rounded rectangular profile.
  const pillow = new T.SphereGeometry(1, 36, 16),
    pos = pillow.getAttribute('position')
  const pow = (x: number, n: number) => Math.sign(x) * Math.abs(x) ** n
  for (let i = 0; i < pos.count; i++) {
    const x = pow(pos.getX(i), 0.47),
      z = pow(pos.getZ(i), 0.47),
      y = pos.getY(i)
    const gather = 0.06 * Math.sin(19 * x + 7 * z) * Math.pow(Math.abs(z), 5)
    pos.setXYZ(i, x * 0.5, (pow(y, 0.73) + gather) * 0.5, z * 0.5)
  }
  pillow.computeVertexNormals()
  const edge = new T.TorusGeometry(0.5, 0.007, 5, 44),
    ring = edge.getAttribute('position')
  for (let i = 0; i < ring.count; i++) {
    const a = Math.atan2(ring.getY(i), ring.getX(i))
    ring.setXYZ(
      i,
      ring.getX(i) + 0.5 * (pow(Math.cos(a), 0.47) - Math.cos(a)),
      ring.getY(i) + 0.5 * (pow(Math.sin(a), 0.47) - Math.sin(a)),
      ring.getZ(i),
    )
  }
  edge.computeVertexNormals()
  const add = (at: V, size: V, rot: V, color: string, cord: string) => {
    const p = k.group(at, 0, g)
    p.rotation.set(...rot)
    p.scale.set(...size)
    k.mesh(p, pillow, [0, 0, 0], [1, 1, 1], color)
    k.mesh(p, edge, [0, 0, 0], [1, 1, 1], cord, [Math.PI / 2, 0, 0])
  }
  for (const s of [-1, 1]) {
    add(
      [s * 0.536, 1.06, 0.527],
      [1.038, 0.325, 0.679],
      [0.967, -0.057 * s, s * 0.026],
      '#f2d7ad',
      '#b78151',
    )
    add(
      [s * 0.597, 1.065, 0.863],
      [0.582, 0.262, 0.53],
      [1.05, 0.166 * s, s * 0.113],
      s < 0 ? '#963c22' : '#235051',
      '#e2a465',
    )
  }
  add([0.01, 1.006, 1.086], [0.749, 0.259, 0.329], [0.975, -0.054, 0.039], '#bd8041', '#6e361f')
}

function nightstands(k: Kit, p: Props, g: T.Group, lights: Circuit) {
  for (const side of [-1, 1]) {
    const x = side * 1.636
    const tbl = k.group([x, 0, 0.564], 0, g)
    k.shade(tbl, 0, 0.022, 0.97, 0.882)
    for (const i of [-1, 1])
      for (const j of [-1, 1]) k.cyl(tbl, [i * 0.268, 0.116, j * 0.26], 0.024, 0.226, gold)
    k.b(tbl, [0, 0.379, 0], [0.702, 0.428, 0.662], walnut)
    for (let i = 0; i < 2; i++) {
      k.b(tbl, [0, 0.283 + i * 0.197, 0.344], [0.652, 0.184, 0.041], k.wood)
      k.b(tbl, [0, 0.296 + i * 0.197, 0.393], [0.17, 0.021, 0.049], gold)
    }
    k.soft(tbl, [0, 0.623, 0], [0.77, 0.082, 0.728], k.wood)
    p.lamp(tbl, side * 0.195, 0.666, -0.15, -side, lights, 1.85)
    if (side < 0) {
      p.stack(tbl, 0.088, 0.666, 0.141, 2)
      p.mug(tbl, 0.084, 0.772, 0.156)
    } else {
      const clock = k.group([-0.089, 0.82, 0.126], -0.18, tbl)
      k.cyl(clock, [0, 0, 0], 0.14, 0.094, gold, [Math.PI / 2, 0, 0])
      k.cyl(clock, [0, 0, 0.048], 0.121, 0.008, '#171d21', [Math.PI / 2, 0, 0])
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6
        k.b(clock, [Math.sin(a) * 0.103, Math.cos(a) * 0.103, 0.054], [0.006, 0.018, 0.004], cream, [
          0,
          0,
          -a,
        ])
      }
      for (const s of [-1, 1]) {
        k.bar(clock, [0, 0, 0.061], [s * 0.06, 0.043, 0.061], 0.004, cream)
        k.bar(clock, [s * 0.057, -0.12, 0], [s * 0.075, -0.158, 0], 0.011, gold)
        k.oval(clock, [s * 0.093, 0.109, 0], [0.105, 0.062, 0.09], gold, [0, 0, -s * 0.62])
      }
      k.oval(clock, [0, 0, 0.06], [0.019, 0.019, 0.018], '#b33f25')
    }
  }
}

export function sleepingArea(k: Kit, p: Props, lights: Circuit) {
  const g = k.group([0.24, 3.1, 6.94], Math.PI)
  p.rug(g, 0, 1.612, 4.542, 2.874)
  k.shade(g, 0, 1.38, 2.655, 2.517, 0.016)
  for (const s of [-1, 1]) {
    k.b(g, [s * 1.055, 0.168, 1.349], [0.092, 0.314, 2.142], walnut)
    k.b(g, [s * 1.164, 0.337, 1.349], [0.031, 0.016, 2.163], gold)
  }
  k.soft(g, [0, 0.382, 1.33], [2.365, 0.232, 2.389], k.wood)
  k.soft(g, [0, 0.643, 1.301], [2.196, 0.328, 2.245], cream)
  k.soft(g, [0, 0.805, 1.56], [2.205, 0.04, 1.719], '#213439')
  k.b(g, [0, 1.006, 0.129], [2.454, 1.128, 0.168], walnut)
  k.b(g, [0, 1.57, 0.133], [2.49, 0.026, 0.198], gold)
  for (let i = -5; i <= 5; i++) {
    k.soft(g, [i * 0.215, 1.011, 0.237], [0.21, 1.028, 0.104], i % 2 ? '#573029' : '#603327')
    for (const y of [0.934, 1.398]) k.oval(g, [i * 0.215, y, 0.283], [0.03, 0.03, 0.021], gold)
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 9; j++)
      k.b(g, [s * (1.283 + j * 0.096), 1.445, 0.057], [0.058, 2.766, 0.081], k.wood)
    const light = lights.face('#fbb772')
    k.b(g, [s * 1.236, 1.686, 0.108], [0.011, 2.18, 0.015], light)
    lights.connect(null, k.halo(g, [s * 1.236, 1.396, 0.138], 0.481))
  }
  mountainPrint(k, g)
  drape(k, g)
  drape(k, g, true)
  pillows(k, g)
  nightstands(k, p, g, lights)
  // A half-read paperback with a bookmark and folded reading glasses.
  const book = k.group([0.52, 0.904, 1.53], -0.29, g)
  const rims = new T.TorusGeometry(0.033, 0.0022, 4, 22)
  for (const s of [-1, 1]) {
    const page = k.group([0, 0, 0], 0, book)
    page.rotation.z = s * 0.102
    k.b(page, [s * 0.097, 0, 0], [0.193, 0.012, 0.259], '#863e27')
    k.b(page, [s * 0.093, 0.021, 0], [0.181, 0.031, 0.248], '#f7dda9')
    for (let i = 0; i < 16; i++)
      k.b(
        page,
        [s * 0.093, 0.037, -0.096 + i * 0.012],
        [i % 5 === 4 ? 0.079 : 0.137, 0.001, 0.002],
        '#896749',
      )
    k.mesh(book, rims, [s * 0.04, 0.051, 0.041], [1, 0.86, 1], iron, [Math.PI / 2, 0, 0])
    k.bar(book, [s * 0.073, 0.053, 0.042], [-s * 0.042, 0.057, 0.021], 0.0025, gold)
  }
  k.bar(book, [-0.01, 0.052, 0.043], [0.01, 0.052, 0.043], 0.003, gold)
  k.b(book, [0, 0.035, 0.048], [0.014, 0.004, 0.223], '#92291b')
  // Recessed wardrobe fronts, brass pulls and a reading nook.
  for (let i = 0; i < 3; i++) {
    const x = 2.384 + i * 0.49
    k.b(g, [x, 1.264, 0.391], [0.484, 2.525, 0.707], walnut)
    k.b(g, [x, 1.28, 0.758], [0.449, 2.404, 0.043], k.wood)
    k.b(g, [x, 1.29, 0.783], [0.379, 2.277, 0.012], '#503024')
    k.b(g, [x - 0.144, 1.254, 0.82], [0.021, 0.335, 0.054], gold)
  }
  k.b(g, [2.864, 2.55, 0.408], [1.504, 0.066, 0.778], k.wood)
  const nook = k.group([-2.462, 0, 0.481], 0, g)
  p.table(nook, 0, 0, 0.745, 0.614, 0.724)
  p.plant(nook, 0.027, 0.73, -0.036, 0.605)
  p.stack(nook, 0, 0.025, 0.019, 5)
}
