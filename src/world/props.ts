import * as T from 'three'
import { Kit, rand, oak, walnut, iron, gold, black, cream, light, canvas, picture, type V } from './kit'
export const bulb = light('#fff0bd'),
  amber = light('#ffb052'),
  blue = light('#4abbee')
// Every luminous surface, glow sprite and point light on a circuit shares its switch.
// Zeroing intensity keeps Three's light count stable and avoids recompiling shaders.
export class Circuit {
  on = true
  private switches: ((on: boolean) => void)[] = []
  face(color: string) {
    const mat = light(color)
    this.switches.push((on) => mat.color.set(on ? color : '#403e37'))
    return mat
  }
  connect(point: T.PointLight | null, glow: T.Sprite) {
    const level = point?.intensity ?? 0
    this.switches.push((on) => {
      if (point) point.intensity = on ? level : 0
      glow.visible = on
    })
  }
  toggle() {
    this.on = !this.on
    for (const change of this.switches) change(this.on)
  }
}
export const colors = [
  '#99503c',
  '#334652',
  '#7d2830',
  '#5c6653',
  '#b0804b',
  '#9b8764',
  '#4e3633',
  '#24272c',
  '#d3b381',
]
// The blade curls lengthwise and folds along a pale midrib. All planters share
// these two textured geometries instead of building individual leaf meshes.
function blade(narrow: boolean) {
  const geo = new T.PlaneGeometry(1, 1, 4, 9),
    pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const t = geo.attributes.uv.getY(i),
      a = pos.getX(i) * 2
    const width =
      Math.max(0.008, Math.sin(Math.PI * t) ** (narrow ? 0.87 : 0.6)) *
      (narrow ? 0.74 : 1.28) *
      (1.23 - 0.51 * t)
    pos.setXYZ(
      i,
      0.5 * a * width + 0.06 * Math.sin(t * 5.7),
      0.209 * Math.sin(t * 3.28) -
        0.134 * t * t +
        (0.052 * Math.abs(a) + 0.022 * Math.sin(16 * t) * a) * width,
      t,
    )
  }
  geo.computeVertexNormals()
  const map = canvas(128, 256, (c) => {
    const gradient = c.createLinearGradient(0, 0, 128, 0)
    ;['#467745', '#315c44', '#507649', '#88a455', '#386345', '#20483a', '#507242'].forEach((v, i) =>
      gradient.addColorStop([0, 0.28, 0.477, 0.5, 0.523, 0.75, 1][i], v),
    )
    c.fillStyle = gradient
    c.fillRect(0, 0, 128, 256)
    for (let i = 0; i < 21; i++)
      for (const side of [-1, 1]) {
        let y = 14 * i
        c.beginPath()
        c.moveTo(64, y)
        c.quadraticCurveTo(64 + 42 * side, y - 12, 64 + 66 * side, y - 52)
        c.lineWidth = i % 2 ? 1 : 1.8
        c.strokeStyle = i % 2 ? '#14271d4f' : '#d6e48065'
        c.stroke()
      }
    for (let j = 0; j < 1440; j++) {
      c.fillStyle = j % 2 ? '#e0fb8a22' : '#172f211a'
      c.fillRect(rand() * 128, rand() * 256, 1, 3)
    }
  })
  return {
    geo,
    material: new T.MeshPhongMaterial({
      map,
      side: T.DoubleSide,
      specular: '#526646',
      shininess: 24,
      emissive: '#0b1e10',
    }),
  }
}
const pot = new T.LatheGeometry(
  [
    [0, 0],
    [0.15, 0],
    [0.16, 0.018],
    [0.165, 0.065],
    [0.217, 0.388],
    [0.216, 0.417],
    [0.202, 0.422],
    [0.186, 0.396],
    [0.182, 0.37],
    [0, 0.365],
  ].map(([x, y]) => new T.Vector2(x, y)),
  24,
)
const shadeCone = new T.CylinderGeometry(0.045, 0.16, 0.155, 24)
const pendantCone = new T.CylinderGeometry(0.09, 0.32, 0.22, 24)
const handle = new T.TorusGeometry(0.044, 0.011, 6, 16)
export class Props {
  private plants = [blade(false), blade(true)]
  private variant = 0
  constructor(public k: Kit) {}
  plant(parent: T.Object3D, x: number, y: number, z: number, s = 1) {
    const k = this.k,
      g = k.group([x, y, z], 0, parent)
    g.scale.setScalar(s)
    const style = this.variant++ % 3
    k.mesh(g, pot, [0, 0, 0], [1, 1, 1], ['#95553b', '#294543', '#a18366'][style])
    k.cyl(g, [0, 0.389, 0], 0.226, 0.039, style === 0 ? walnut : iron)
    k.cyl(g, [0, 0.368, 0], 0.219, 0.009, gold)
    k.cyl(g, [0, 0.029, 0], 0.166, 0.013, iron)
    k.cyl(g, [0, 0.413, 0], 0.194, 0.012, '#251a16')
    for (let j = 0; j < 11; j++)
      k.oval(
        g,
        [Math.cos(j * 2.4) * 0.14, 0.421, Math.sin(j * 2.4) * 0.14],
        [0.042, 0.015, 0.035],
        j % 3 ? '#645343' : '#ac9076',
      )
    k.shade(g, 0, 0, 0.49, 0.49)
    const count = style === 1 ? 26 : 20
    for (let j = 0; j < count; j++) {
      const a = j * 2.4 + x,
        tier = (j + rand() * 0.65) / count,
        r = 0.305 - 0.21 * tier + 0.09 * rand()
      const h = 0.58 + 0.713 * tier + rand() * 0.14
      const stem: V = [Math.sin(a) * r, h, Math.cos(a) * r]
      k.bar(g, [stem[0] * 0.24, 0.414, stem[2] * 0.24], stem, 0.006, '#536340')
      const { geo, material } = this.plants[style === 1 || j % 5 === 0 ? 1 : 0]
      const length = 0.281 + rand() * 0.191
      k.mesh(g, geo, stem, [0.154 + 0.126 * rand(), length, length], material, [
        0.58 - tier * 1.57 + rand() * 0.2,
        a,
        (rand() - 0.5) * 0.77,
      ]).rotation.order = 'YXZ'
    }
  }
  lamp(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    flip = 1,
    circuit?: Circuit,
    intensity = 1.53,
  ) {
    const k = this.k,
      g = k.group([x, y, z], 0, parent)
    if (flip < 0) g.rotation.y = Math.PI
    k.cyl(g, [0, 0.021, 0], 0.127, 0.042, iron)
    k.cyl(g, [0, 0.05, 0], 0.09, 0.032, gold)
    k.bar(g, [0, 0.05, 0], [-0.13, 0.46, 0], 0.018, iron)
    k.bar(g, [-0.13, 0.46, 0], [0.15, 0.69, 0], 0.019, gold)
    for (const p of [
      [0, 0.05, 0],
      [-0.13, 0.46, 0],
      [0.15, 0.69, 0],
    ] as V[])
      k.cyl(g, p, 0.037, 0.062, gold, [Math.PI / 2, 0, 0])
    k.mesh(g, shadeCone, [0.18, 0.585, 0], [1, 1, 1], iron, [0, 0, 0.34])
    k.cyl(g, [0.21, 0.51, 0], 0.153, 0.011, circuit?.face('#fff0bd') ?? bulb, [0, 0, 0.34])
    k.cyl(g, [0.207, 0.514, 0], 0.161, 0.008, gold, [0, 0, 0.34])
    k.cyl(g, [0.147, 0.687, 0], 0.036, 0.069, iron, [0, 0, 0.34])
    k.bar(g, [-0.081, 0.462, 0.022], [0.15, 0.663, 0.022], 0.005, iron)
    k.bar(g, [0.048, 0.063, 0], [-0.086, 0.463, 0], 0.007, gold)
    for (const [x, y] of [
      [-0.13, 0.46],
      [0.15, 0.69],
      [0, 0.05],
    ]) {
      k.cyl(g, [x, y, 0], 0.023, 0.072, iron, [Math.PI / 2, 0, 0])
      k.cyl(g, [x, y, 0], 0.012, 0.078, gold, [Math.PI / 2, 0, 0])
    }
    k.cyl(g, [-0.085, 0.052, 0.053], 0.012, 0.032, black)
    k.shade(g, 0, 0, 0.305, 0.287, 0.003)
    const glow = k.halo(g, [0.22, 0.48, 0], 0.93)
    const point = k.point(g, [0.23, 0.42, 0.02], intensity, 2.6)
    circuit?.connect(point, glow)
  }
  pendant(x: number, y: number, z: number, top = 6.3) {
    const k = this.k,
      g = k.staticRoot
    k.bar(g, [x, y, z], [x, top, z], 0.013, iron)
    k.cyl(g, [x, y + 0.13, z], 0.066, 0.19, gold)
    k.mesh(g, pendantCone, [x, y, z], [1, 1, 1], iron)
    k.cyl(g, [x, y - 0.113, z], 0.301, 0.02, bulb)
    k.cyl(g, [x, y - 0.105, z], 0.322, 0.014, gold)
    k.cyl(g, [x, top - 0.03, z], 0.115, 0.085, iron)
    k.cyl(g, [x, y + 0.246, z], 0.039, 0.052, iron)
    k.halo(g, [x, y - 0.18, z], 1.4)
  }
  mug(g: T.Object3D, x: number, y: number, z: number) {
    const k = this.k
    k.cyl(g, [x, y + 0.079, z], 0.068, 0.158, cream)
    k.cyl(g, [x, y + 0.16, z], 0.061, 0.002, '#2d100b')
    for (const h of [0.029, 0.037, 0.154])
      k.cyl(g, [x, y + h, z], 0.069, 0.003, h === 0.037 ? gold : '#235452')
    k.cyl(g, [x, y + 0.161, z], 0.054, 0.002, '#6f4027')
    k.cyl(g, [x - 0.002, y + 0.162, z + 0.002], 0.048, 0.002, '#331909')
    k.mesh(g, handle, [x + 0.066, y + 0.083, z], [1, 1, 1], cream)
    k.shade(g, x, z, 0.19, 0.19, y + 0.004)
  }
  stack(g: T.Object3D, x: number, y: number, z: number, count = 3) {
    for (let i = 0; i < count; i++) {
      const h = this.k.group([x, y + i * 0.051, z], rand() * 0.55 - 0.2, g)
      this.k.b(h, [0, 0.024, 0], [0.32, 0.048, 0.222], colors[(i * 3 + 1) % 9])
      for (const s of [-1, 1]) this.k.b(h, [s * 0.117, 0.024, -0.111], [0.006, 0.04, 0.004], gold)
      this.k.b(h, [0.067, 0.03, 0.112], [0.022, 0.004, 0.043], '#a43b21')
      this.k.b(h, [0, 0.024, 0.01], [0.31, 0.035, 0.215], cream)
    }
  }
  table(g: T.Object3D, x: number, z: number, w: number, d: number, h = 0.8) {
    const k = this.k
    k.b(g, [x, h - 0.045, z], [w, 0.09, d], k.wood)
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        k.b(
          g,
          [x + a * (w / 2 - 0.095), h / 2 - 0.05, z + b * (d / 2 - 0.09)],
          [0.086, h - 0.08, 0.086],
          iron,
        )
    k.shade(g, x, z, w + 0.4, d + 0.46)
  }
  rug(g: T.Object3D, x: number, z: number, w: number, h: number) {
    const map = canvas(768, 512, (c) => {
      c.fillStyle = '#772c22'
      c.fillRect(0, 0, 768, 512)
      const dye = ['#d59861', '#a34525', '#512021', '#22202b', '#eac584']
      for (let y = 0; y < 17; y++)
        for (let x = 0; x < 25; x++) {
          c.save()
          c.translate(x * 32, y * 32)
          c.rotate(Math.PI / 4)
          for (let s = 4; s > 0; s--) {
            c.fillStyle = dye[(x + y + s) % 4]
            c.fillRect(-s * 2.8, -s * 2.8, s * 5.6, s * 5.6)
          }
          c.restore()
        }
      for (let j = 0; j < 9; j++) {
        c.lineWidth = j === 4 ? 12 : 3
        c.strokeStyle = dye[j % 5]
        c.strokeRect(5 * j, 5 * j, 768 - 10 * j, 512 - 10 * j)
      }
      for (let x = 0; x < 768; x += 8) {
        c.fillStyle = '#f1b377'
        for (const y of [19, 491]) c.fillRect(x, y, 4, 4)
      }
      for (let j = 0; j < 1; j++) {
        c.save()
        c.translate(384, 256)
        c.scale(1.48, 1)
        c.rotate(Math.PI / 4)
        for (let a = 14; a > 0; a--) {
          c.fillStyle = dye[a % 5]
          c.fillRect(-a * 8, -a * 8, a * 16, a * 16)
        }
        c.restore()
      }
      for (let j = 0; j < 512; j += 2) {
        c.fillStyle = j % 4 ? '#130a1b30' : '#f1be7017'
        c.fillRect(0, j, 768, 1)
      }
      for (let j = 0; j < 768; j += 3) {
        c.fillStyle = '#e8cb8a12'
        c.fillRect(j, 0, 1, 512)
      }
    })
    this.k.plane(g, [x, 0.009, z], w, h, new T.MeshPhongMaterial({ map, specular: 0 }), [
      -Math.PI / 2,
      0,
      0,
    ])
  }
  frame(g: T.Object3D, x: number, y: number, z: number, w: number, h: number, map: T.Texture) {
    this.k.b(g, [x, y, z], [w, h, 0.049], walnut)
    this.k.b(g, [x, y, z + 0.025], [w - 0.014, h - 0.014, 0.006], gold)
    this.k.b(g, [x, y, z + 0.028], [w - 0.05, h - 0.05, 0.01], cream)
    this.k.plane(g, [x, y, z + 0.04], w - 0.12, h - 0.12, picture(map))
  }
}
