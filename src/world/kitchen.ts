import * as T from 'three'
import { Kit, black, iron, gold, cream, walnut, canvas, rand, type V } from './kit'
import { amber, blue } from './props'
const front: V = [Math.PI / 2, 0, 0],
  up: V = [-Math.PI / 2, 0, 0]
const chrome = new T.MeshPhongMaterial({ color: '#9dabb5', specular: '#fff9ed', shininess: 46 })
const bowl = new T.LatheGeometry(
  [
    [0, 0],
    [0.47, 0],
    [0.67, 0.12],
    [0.94, 0.49],
    [1, 0.82],
    [0.94, 0.87],
    [0.85, 0.82],
    [0.79, 0.54],
    [0.55, 0.23],
    [0, 0.19],
  ].map(([x, y]) => new T.Vector2(x, y)),
  30,
)
const peel = new T.SphereGeometry(0.5, 18, 12)
function spiceRack(k: Kit, g: T.Group) {
  const spices = ['Chili', 'Basil', 'Pepper', 'Oregano', 'Thyme', 'Saffron', 'Salt', 'Paprika']
  k.b(g, [-0.111, 1.05, 0.27], [1.101, 0.099, 0.25], k.wood)
  for (let i = 0; i < 8; i++) {
    const x = -0.559 + i * 0.128,
      h = 0.147 + (i % 3) * 0.024
    const jar = k.group([x, 1.102, 0.269], 0, g)
    k.cyl(
      jar,
      [0, h / 2, 0],
      0.055,
      h,
      ['#9d401b', '#3e562f', '#413333', '#7d7943', '#566242', '#c07322', '#dbccac', '#ac5530'][i],
    )
    k.cyl(jar, [0, h + 0.014, 0], 0.056, 0.035, gold)
    k.cyl(jar, [0, h - 0.007, 0], 0.053, 0.014, black)
    k.cyl(jar, [0, 0.011, 0], 0.056, 0.011, walnut)
    k.label(jar, [0, 0.08, 0.056], 0.093, 0.041, spices[i], [0, 0, 0], '#efdfbc', '#45251a')
  }
  k.bar(g, [-0.739, 1.604, 0.162], [0.623, 1.604, 0.162], 0.013, gold)
  for (let i = 0; i < 6; i++) {
    const x = -0.673 + i * 0.211
    k.cyl(g, [x, 1.604, 0.162], 0.024, 0.058, iron, front)
    k.bar(g, [x, 1.6, 0.193], [x, 1.462, 0.224], 0.015, i % 2 ? walnut : chrome)
    if (i === 3 || i === 1) k.soft(g, [x, 1.412, 0.233], [0.073, 0.109, 0.013], chrome, [0.25, 0, 0])
    else k.oval(g, [x, 1.418, 0.229], [0.074, 0.117, 0.036], i % 2 ? walnut : chrome)
  }
}
function range(k: Kit, g: T.Group) {
  k.b(g, [-1.339, 0.477, 0.626], [0.951, 0.834, 0.045], iron)
  k.b(g, [-1.339, 0.411, 0.658], [0.875, 0.586, 0.03], chrome)
  k.b(g, [-1.339, 0.407, 0.677], [0.782, 0.493, 0.024], black)
  for (let i = 0; i < 3; i++)
    k.b(g, [-1.339, 0.285 + i * 0.093, 0.691], [0.647, 0.009, 0.006], '#343d43')
  k.bar(g, [-1.686, 0.674, 0.74], [-0.996, 0.674, 0.74], 0.026, chrome)
  for (const s of [-1, 1]) k.cyl(g, [-1.339 + s * 0.308, 0.674, 0.7], 0.024, 0.087, chrome, front)
  for (let i = 0; i < 4; i++) {
    const x = -1.34 + (i < 2 ? -0.372 : 0.247) + (i % 2) * 0.128
    k.cyl(g, [x, 0.803, 0.659], 0.05, 0.067, chrome, front)
    k.b(g, [x, 0.826, 0.694], [0.005, 0.027, 0.004], black)
  }
  k.label(g, [-1.339, 0.801, 0.651], 0.218, 0.078, '180 °C', [0, 0, 0], black, '#ffab56')
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const x = -1.34 + s * 0.332,
        z = 0.443 + t * 0.159
      k.cyl(g, [x, 1.033, z], 0.121, 0.016, iron)
      k.cyl(g, [x, 1.042, z], 0.098, 0.006, '#606269')
      k.cyl(g, [x, 1.049, z], 0.092, 0.013, black)
      k.b(g, [x, 1.066, z], [0.248, 0.018, 0.014], iron)
      k.b(g, [x, 1.066, z], [0.014, 0.018, 0.246], iron)
    }
  k.b(g, [-1.339, 1.756, 0.405], [1.137, 0.185, 0.69], chrome)
  k.b(g, [-1.339, 1.68, 0.421], [1.116, 0.049, 0.609], iron)
  for (let i = 0; i < 25; i++) k.b(g, [-1.79 + i * 0.037, 1.65, 0.405], [0.015, 0.012, 0.468], chrome)
  for (const x of [-1.801, -0.87]) k.cyl(g, [x, 1.646, 0.619], 0.049, 0.014, amber)
  k.b(g, [-1.34, 1.765, 0.753], [0.37, 0.031, 0.007], black)
  for (let i = 0; i < 5; i++) k.b(g, [-1.477 + i * 0.065, 1.765, 0.758], [0.018, 0.005, 0.004], blue)
}
export function cabinetry(k: Kit, g: T.Group) {
  range(k, g)
  spiceRack(k, g)
  // Inset stone sink, steel strainer, soap pump, and a draining board.
  k.soft(g, [1.16, 1.038, 0.477], [0.682, 0.016, 0.379], black)
  k.soft(g, [1.16, 1.045, 0.477], [0.614, 0.008, 0.323], '#404850')
  k.cyl(g, [1.236, 1.05, 0.437], 0.058, 0.007, chrome)
  k.cyl(g, [1.236, 1.055, 0.437], 0.039, 0.004, black)
  k.cyl(g, [1.17, 1.328, 0.509], 0.027, 0.101, gold)
  k.cyl(g, [1.17, 1.279, 0.509], 0.031, 0.021, chrome)
  k.cyl(g, [0.831, 1.116, 0.192], 0.061, 0.242, '#33665e')
  k.cyl(g, [0.831, 1.259, 0.192], 0.026, 0.061, black)
  k.b(g, [0.852, 1.303, 0.192], [0.086, 0.017, 0.026], gold)
  for (let i = 0; i < 7; i++) k.b(g, [1.666 + i * 0.05, 1.006, 0.431], [0.01, 0.017, 0.417], chrome)
  for (let i = 0; i < 5; i++) k.cyl(g, [1.811, 1.019 + i * 0.027, 0.437], 0.158, 0.022, cream)
  for (const side of [-1, 1]) {
    k.b(g, [-2.54, 1.111 + side * 0.593, 0.988], [0.784, 0.011, 0.01], iron)
    k.b(g, [1.101 + side * 0.345, 0.49, 0.634], [0.013, 0.822, 0.01], walnut)
  }
  for (const [i, label] of ['TEHRAN', 'ALFREDO', 'MARKET'].entries()) {
    const magnet = k.group([-2.69 + i * 0.107, 1.818 - i * 0.158, 0.999], 0, g)
    magnet.rotation.z = (i - 1) * 0.149
    k.b(magnet, [0, 0, 0], [0.261, 0.115, 0.011], cream)
    k.label(magnet, [0, -0.01, 0.009], 0.235, 0.065, label)
    k.cyl(magnet, [0.005, 0.054, 0.015], 0.02, 0.018, i === 1 ? gold : '#8b382a', front)
  }
  for (let i = 0; i < 6; i++) {
    const x = -1.688 + i * 0.7
    k.b(g, [x, 2.622, 0.334], [0.701, 0.046, 0.626], k.wood)
    for (const s of [-1, 1]) k.b(g, [x + 0.272 * s, 2.16, 0.623], [0.013, 0.739, 0.014], k.wood)
  }
  // Glaze high lights sit on the edges of the staggered backsplash.
  for (let i = 0; i < 17; i++)
    for (let j = 0; j < 6; j++) {
      const x = -2.02 + i * 0.245 + (j % 2) * 0.112
      k.b(
        g,
        [x, 1.038 + j * 0.114, 0.104],
        [0.239, 0.109, 0.01],
        ['#345150', '#515e59', '#4e615b', '#425452'][(i + j * 3) % 4],
      )
      k.b(g, [x, 1.089 + j * 0.114, 0.111], [0.226, 0.003, 0.003], '#938a77')
    }
}

function butcherBlock(k: Kit, g: T.Group) {
  const map = canvas(1024, 560, (c) => {
    const colors = ['#af6940', '#ba764a', '#a7633c', '#ca8558', '#b27348']
    for (let i = 0; i < 16; i++) {
      const x = i * 64
      c.fillStyle = colors[i % 5]
      c.fillRect(x, 0, 64, 560)
      for (let j = 0; j < 114; j++) {
        const a = x + rand() * 62,
          y = rand() * 560
        c.strokeStyle = j % 2 ? '#3b160e26' : '#ffd4a22b'
        c.lineWidth = 0.4 + rand()
        c.beginPath()
        c.moveTo(a, y)
        c.quadraticCurveTo(a + rand() * 5, y + 62, a + 2, y + rand() * 224)
        c.stroke()
      }
    }
    for (let i = 0; i < 2; i++) {
      c.lineWidth = 5 - i
      c.strokeStyle = i ? '#6f3e208f' : '#f7c38093'
      c.beginPath()
      c.roundRect(22, 21 - i * 3, 980, 519, 23)
      c.stroke()
    }
    c.translate(512, 280)
    for (let j = 0; j < 5280; j++) {
      const a = j * 2.4,
        r = rand() ** 2 * 364
      c.fillStyle = '#fff1c68c'
      c.fillRect(Math.cos(a) * r, Math.sin(a) * r * 0.71, rand() * 3, rand() * 2)
    }
  })
  k.plane(
    g,
    [0, 1.0898, 0],
    1.288,
    0.706,
    new T.MeshPhongMaterial({ map, shininess: 9, specular: '#241915' }),
    up,
  )
  k.label(
    g,
    [0.46, 1.091, -0.28],
    0.208,
    0.045,
    'A / T    CUCINA',
    [-Math.PI / 2, 0, Math.PI],
    '#b57649',
    '#572c1d',
  )
  for (let i = 0; i < 6; i++)
    k.b(g, [(i - 2.5) * 0.215, 1.057, -0.354], [0.211, 0.044, 0.002], i % 2 ? '#864125' : '#965733')
}
export function prep(k: Kit, island: T.Group) {
  butcherBlock(k, island)
  // Pottery bowl and stemmed fruit.
  k.mesh(island, bowl, [0.964, 1.034, 0.053], [0.261, 0.228, 0.261], cream)
  k.cyl(island, [0.964, 1.202, 0.053], 0.251, 0.011, '#224b50')
  for (let i = 0; i < 8; i++) {
    const a = i * 1.047,
      r = i < 6 ? 0.143 : 0.059
    const x = 0.961 + r * Math.cos(a),
      z = 0.056 + r * Math.sin(a),
      y = i < 6 ? 1.231 : 1.327
    k.mesh(island, peel, [x, y, z], [0.135, 0.127, 0.137], ['#ba2718', '#da4c1e', '#ed9a23'][i % 3])
    k.bar(island, [x, y + 0.054, z], [x + 0.012, y + 0.093, z + 0.017], 0.005, '#635832')
    k.oval(island, [x + 0.026, y + 0.068, z + 0.012], [0.039, 0.01, 0.075], '#526a30', [0.24, a, 0])
  }
  // Pepper, coarse salt and grated cheese at the back of the board.
  for (const [i, x] of [-0.326, -0.054, 0.22].entries()) {
    k.shade(island, x, 0.446, 0.228, 0.218, 1.036)
    k.mesh(island, bowl, [x, 1.039, 0.446], [0.096, 0.098, 0.096], i === 0 ? '#31514e' : cream)
    k.cyl(island, [x, 1.107, 0.446], 0.078, 0.013, ['#efd394', '#4d311d', '#ebebe2'][i])
    for (let j = 0; j < 24; j++) {
      const a = j * 2.4,
        r = 0.065 * Math.sqrt(j / 24)
      k.oval(
        island,
        [x + r * Math.cos(a), 1.116 + 0.013 * rand(), 0.446 + r * Math.sin(a)],
        [0.018, 0.013, 0.018],
        ['#fbe5a8', '#2c241b', '#f8efd2'][i],
      )
    }
  }
  const oil = k.group([0.579, 1.035, 0.456], Math.PI, island)
  k.cyl(oil, [0, 0.16, 0], 0.075, 0.319, '#353f1d')
  k.oval(oil, [0, 0.31, 0], [0.151, 0.09, 0.152], '#4a5328')
  k.cyl(oil, [0, 0.377, 0], 0.029, 0.109, '#39451d')
  k.cyl(oil, [0, 0.45, 0], 0.031, 0.069, gold)
  k.cyl(oil, [0, 0.164, 0], 0.076, 0.169, cream)
  k.label(oil, [0, 0.176, 0.078], 0.125, 0.063, 'OLIO')
  k.shade(oil, 0, 0, 0.237, 0.21, 0.002)
  const towel = k.group([0.924, 1.044, -0.333], 0.071, island)
  k.soft(towel, [0, 0, 0], [0.472, 0.029, 0.277], cream)
  for (let i = 0; i < 4; i++)
    k.b(
      towel,
      [(i % 2 ? 0.184 : -0.184) + (i > 1 ? 0.016 : 0), 0.015, 0],
      [0.009, 0.002, 0.26],
      '#933c34',
    )
  for (const x of [-0.065, 0.025]) {
    k.bar(towel, [x, 0.026, -0.114], [x, 0.026, 0.042], 0.009, chrome)
    if (x < 0) k.oval(towel, [x, 0.026, 0.084], [0.051, 0.014, 0.081], chrome)
    else
      for (let j = 0; j < 4; j++)
        k.b(towel, [x + 0.009 * j - 0.0135, 0.026, 0.075], [0.005, 0.009, 0.086], chrome)
  }
  for (const s of [-1, 1]) k.b(island, [s * 1.41, 0.49, 0], [0.044, 0.923, 0.864], walnut)
  k.b(island, [0, 0.899, -0.476], [2.73, 0.01, 0.041], gold)
}
