import * as T from 'three'
import { Kit, canvas, picture, rand, gold, iron, walnut, light, oak, cream } from './kit'
import { bulb } from './props'
import { notes } from './layout'

function exhibit(k: Kit, i: number) {
  const [, , width, height] = notes[i]
  const h = Math.round((480 * height) / width)
  const paper = ['#f2ead7', '#e5d7b6', '#183846', '#2e2421', '#d7af74', '#e5ca7c', '#192729'][i]
  const ink = '#352e27',
    red = '#a73122',
    white = '#fae8c2'
  return picture(
    canvas(480, h, (c) => {
      const box = (x: number, y: number, w: number, h: number, color: string) => {
        c.fillStyle = color
        c.fillRect(x, y, w, h)
      }
      const text = (msg: string, x: number, y: number, font: string, color = ink, max = 428) => {
        c.font = font
        c.fillStyle = color
        c.fillText(msg, x, y, max)
      }
      const rule = (y: number, color = ink) => box(25, y, 430, 2, color)
      const stamp = (msg: string, x: number, y: number, color = red) => {
        c.save()
        c.translate(x, y)
        c.rotate(-0.145)
        c.strokeStyle = color
        c.lineWidth = 4
        c.strokeRect(0, 0, 184, 47)
        text(msg, 10, 33, 'bold 24px monospace', color, 166)
        c.restore()
      }
      box(0, 0, 480, h, paper)
      if (i === 0) {
        // A dated instant print of the city where the investigation starts.
        c.filter = 'sepia(54%) contrast(1.12)'
        c.drawImage(k.textures.city.image, 780, 5, 915, 810, 23, 24, 434, h - 143)
        c.filter = 'none'
        text('Tehran, autumn 2023', 26, h - 61, 'italic 37px Georgia')
        text('01    /    SCIENCE & RESEARCH', 27, h - 24, 'bold 18px monospace', red)
      } else if (i === 1) {
        c.strokeStyle = '#76563a'
        c.lineWidth = 2
        c.strokeRect(15, 15, 450, h - 30)
        text('02   /   ACADEMIC RECORD', 34, 60, 'bold 19px monospace', red)
        rule(82)
        text('Parnian Institute', 34, 148, 'bold 47px Georgia')
        text('Front‑End Development', 34, 189, 'italic 27px Georgia')
        for (let j = 0; j < 4; j++) {
          const y = 258 + j * 47
          text(['ENROLLED', 'COMPLETED', 'SUBJECT', 'RESULT'][j], 37, y, '18px monospace')
          text(['2024', '2025', 'Web interfaces', 'Highest honors'][j], 200, y, 'bold 21px monospace')
          rule(y + 14, '#6f604790')
        }
        stamp('HONORS', 242, h - 88)
        text('A.T.', 48, h - 48, 'italic 46px Georgia')
      } else if (i === 2) {
        for (let j = 0; j < 480; j += 18) {
          box(j, 0, 1, h, '#cdeedf22')
          box(0, j, 480, 1, '#cdeedf22')
        }
        text('03   /   SYSTEM PLAN', 24, 55, 'bold 22px monospace', white)
        text('Request path', 24, 112, 'bold 42px Georgia', white)
        const stages = ['UI', 'API', 'SQL']
        stages.forEach((s, j) => {
          c.strokeStyle = white
          c.lineWidth = 2
          c.strokeRect(26 + j * 158, 155, 106, 83)
          text(s, 53 + j * 158, 208, 'bold 28px monospace', white)
          if (j < 2) text('→', 135 + j * 158, 205, '34px Georgia', white)
        })
        text('Express    /    Django REST', 24, h - 68, '23px monospace', white)
        text('PostgreSQL    +    MySQL', 24, h - 28, '23px monospace', white)
      } else if (i === 3) {
        for (let n = 0; n < 19; n++) for (const y of [8, h - 19]) box(12 + n * 25, y, 13, 11, '#b18a59')
        text('04   /   SHARIF UNIVERSITY', 24, 62, 'bold 22px monospace', white)
        text('Mini Podcasts', 24, 127, 'bold 51px Georgia', white)
        for (let j = 0; j < 72; j++) {
          const amplitude = 3 + 37 * Math.abs(Math.sin(j * 0.37) * Math.cos(j * 0.21))
          box(25 + j * 6, 189 - amplitude, 4, 2 * amplitude, j < 41 ? '#f09960' : white)
        }
        text('MOBILE APP MARATHON  /  2024', 24, 266, 'bold 22px monospace', white)
        text('Mobile UI  +  backend', 24, h - 40, 'italic 27px Georgia', white)
      } else if (i === 4) {
        box(0, 0, 480, 74, '#a27a48')
        text('05    /    FIELD REPORT', 24, 50, 'bold 21px monospace', white)
        box(22, 94, 436, h - 117, '#ede1c2')
        text('ISIRAN', 40, 173, 'bold 62px Georgia')
        text('2025  /  Present', 40, 214, 'italic 32px Georgia')
        rule(232)
        text('REACH     NATIONWIDE', 40, 282, 'bold 23px monospace')
        text('ROLE      DEVELOPER', 40, 322, 'bold 23px monospace')
        stamp('ACTIVE', 234, h - 90)
      } else if (i === 5) {
        text('06  /  PERSONAL PROJECTS', 29, 62, 'bold 21px monospace', red)
        text('Tehran after dark', 30, 133, 'italic 51px Georgia')
        for (let j = 0; j < 12; j++) {
          const x = 32 + 34 * j
          box(x, 163, 32, 127, '#f9edc9')
          if (![0, 3, 7, 10].includes(j)) box(x - 10, 163, 17, 77, ink)
        }
        text('Three.js  /  Web Audio', 30, 352, 'italic 38px Georgia')
        text('UI Enhancer  /  Python', 30, 402, 'italic 36px Georgia')
        rule(423, red)
      } else {
        box(0, 0, 480, 14, '#ca8947')
        text('07    /    PERSON OF INTEREST', 30, 70, 'bold 20px monospace', white)
        rule(90, white)
        box(111, 100, 258, 258, '#e8d6b6')
        c.drawImage(k.textures.portrait.image, 119, 108, 242, 242)
        for (const x of [54, 413])
          for (let row = 0; row < 15; row++)
            box(x, 128 + row * 14, row % 5 === 0 ? 18 : 8, 2, '#aa9265')
        text('Alikia Torkashvand', 32, 404, 'bold 42px Georgia', white)
        text('FULL-STACK DEVELOPER', 32, 441, '19px monospace', white)
        stamp('IDENTIFIED', 242, h - 75, '#eeba76')
      }
      for (let j = 0; j < 4700; j++)
        box(rand() * 480, rand() * h, rand() * 3, 1.4, j % 2 ? '#fde2a419' : '#36170314')
    }),
  )
}

export function investigation(k: Kit) {
  const g = k.group([6.85, 1.64, -3.35], -Math.PI / 2)
  k.b(g, [0, 0, 0], [3.12, 1.94, 0.075], k.wood)
  const cork = canvas(1024, 640, (c) => {
    c.fillStyle = '#825034'
    c.fillRect(0, 0, 1024, 640)
    for (let i = 0; i < 71000; i++) {
      c.fillStyle = rand() < 0.5 ? '#ffc58850' : '#331a1455'
      c.fillRect(rand() * 1024, rand() * 640, rand() * 4, rand() * 3)
    }
  })
  k.plane(g, [0, 0, 0.04], 3, 1.82, new T.MeshPhongMaterial({ map: cork }))
  for (const s of [-1, 1]) {
    k.b(g, [0, s * 0.93, 0.05], [3.11, 0.028, 0.07], gold)
    k.b(g, [s * 1.519, 0, 0.05], [0.025, 1.88, 0.07], gold)
    for (const end of [-1, 1]) {
      const x = s * 1.514,
        y = end * 0.927
      k.b(g, [x, y, 0.089], [0.07, 0.069, 0.012], iron)
      k.cyl(g, [x, y, 0.097], 0.018, 0.013, gold, [Math.PI / 2, 0, 0])
      k.b(g, [x, y, 0.104], [0.021, 0.004, 0.002], walnut, [0, 0, end * s * 0.65])
    }
  }
  // Pinned receipts, index cards and strips of masking tape between the files.
  for (const [i, [x, y]] of [
    [-1.32, -0.02],
    [-0.83, 0.72],
    [-0.72, 0.15],
    [0.138, 0.68],
    [0.101, -0.31],
    [0.12, -0.647],
    [1.25, -0.32],
    [1.001, -0.732],
    [-0.918, -0.73],
    [1.099, -0.08],
    [-0.298, -0.06],
    [-0.124, -0.571],
  ].entries()) {
    const a = k.group([x, y, 0.051 + i * 0.0018], 0, g)
    a.rotation.z = (rand() - 0.5) * 0.69
    const w = 0.158 + rand() * 0.139,
      h = 0.13 + rand() * 0.16
    k.b(a, [0, 0, 0], [w, h, 0.003], i % 3 ? '#e9dbb5' : '#d48a3d')
    for (let l = 0; l < 6; l++)
      k.b(
        a,
        [0, -h * 0.3 + l * h * 0.112, 0.003],
        [w * (0.36 + rand() * 0.47), 0.003, 0.001],
        l === 4 ? '#932d20' : oak,
      )
    k.b(a, [0, h / 2 - 0.008, 0.006], [0.095, 0.023, 0.003], cream, [0, 0, -0.18])
  }
  const pins: T.Vector3[] = []
  const pinMetal = new T.MeshPhongMaterial({ color: '#d79c49' })
  const sheets = notes.map(([x, y, w, h, a], i) => {
    const z = 0.093 + i * 0.003
    const holder = k.group([x, y, z], 0, g)
    holder.rotation.z = a
    k.b(holder, [0.005, -0.006, -0.005], [w + 0.008, h + 0.01, 0.005], walnut)
    if (i === 4) k.b(holder, [-0.121, h / 2 + 0.018, -0.005], [0.239, 0.044, 0.004], '#cf9754')
    const page = new T.Mesh(new T.PlaneGeometry(w, h), exhibit(k, i))
    page.position.z = 0.001
    holder.add(page)
    const top = h / 2 - 0.026
    const head = new T.Mesh(
      new T.SphereGeometry(0.018, 12, 9),
      new T.MeshPhongMaterial({ color: '#a31d10', shininess: 55 }),
    )
    head.position.set(0, top, 0.046)
    page.add(head)
    // Keep the shank visible as the file lifts through the crossing thread.
    const shank = new T.Mesh(new T.CylinderGeometry(0.004, 0.004, 1, 6), pinMetal)
    shank.rotation.x = Math.PI / 2
    shank.position.y = top
    holder.add(shank)
    pins.push(new T.Vector3(x - Math.sin(a) * top, y + Math.cos(a) * top, z + 0.041))
    return { page, shank }
  })
  const threads = pins.slice(1).map((to, i) => {
    const from = pins[i],
      via = from
        .clone()
        .lerp(to, 0.5)
        .add(new T.Vector3(0, -0.063, 0.014))
    const material = light('#b4271c')
    const line = new T.QuadraticBezierCurve3(from, via, to)
    k.mesh(g, new T.TubeGeometry(line, 24, 0.0054, 6), [0, 0, 0], [1, 1, 1], material)
    return material
  })
  k.b(g, [0, 1.05, 0.17], [1.9, 0.071, 0.19], iron)
  k.b(g, [0, 1.009, 0.188], [1.83, 0.019, 0.15], bulb)
  k.point(g, [0, 0.81, 0.55], 4.4, 3.65)
  k.halo(g, [0, 0.99, 0.273], 1.62)
  let active = -1
  return {
    focus(i: number) {
      active = i
      threads.forEach((m, j) => m.color.set(j === i - 1 ? '#ff6945' : i < 0 ? '#df3521' : '#a4231a'))
    },
    update(dt: number, motion: boolean) {
      // Lift the selected page clear of crossing threads while it is being read.
      sheets.forEach(({ page, shank }, i) => {
        page.position.z = T.MathUtils.lerp(
          page.position.z,
          i === active ? 0.091 : 0.001,
          motion ? 1 - Math.exp(-dt * 8) : 1,
        )
        shank.scale.y = page.position.z + 0.045
        shank.position.z = shank.scale.y * 0.5
      })
    },
  }
}
