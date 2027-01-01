import * as T from 'three'
import { Kit, canvas, picture, iron, gold, walnut, black, cream, type V } from './kit'
import { Props, amber, blue } from './props'

// The four bits of each tile represent N E S W, clockwise. Construct the solved
// route first, so a shuffled board always has a solution without guessing.
const rotate = (m: number) => ((m << 1) & 15) | (m >> 3)
const routes = [
  [0, 1, 2, 5, 4, 3, 6, 7, 8],
  [0, 3, 6, 7, 4, 1, 2, 5, 8],
]
const bit = (from: number, to: number) => ({ [-3]: 1, 1: 2, 3: 4, [-1]: 8 })[to - from]!
export function circuit() {
  let tiles: number[] = [],
    turns = 0,
    game = 0,
    live = new Set<number>(),
    won = false
  function check() {
    live = new Set()
    let n = 0,
      into = 8
    while (n >= 0 && n < 9 && !live.has(n) && tiles[n] & into) {
      live.add(n)
      const out = tiles[n] ^ into
      if (n === 8 && out === 2) {
        won = live.size === 9
        break
      }
      if ((n % 3 === 0 && out === 8) || (n % 3 === 2 && out === 2)) break
      n += out === 8 ? -1 : out === 2 ? 1 : out === 1 ? -3 : 3
      into = rotate(rotate(out))
    }
  }
  function reset() {
    const path = routes[game % 2]
    const initial = [1, 1, 2, 3, 0, 1, 2, 1, 1]
    path.forEach((n, i) => {
      let mask = bit(n, path[i - 1] ?? -1) | bit(n, path[i + 1] ?? 9)
      const count = game === 0 ? initial[n] : 1 + Math.floor(Math.random() * 3)
      for (let j = 0; j < count; j++) mask = rotate(mask)
      tiles[n] = mask
    })
    turns = 0
    won = false
    game++
    check()
    if (won) {
      tiles[0] = rotate(tiles[0])
      won = false
      check()
    }
  }
  reset()
  return {
    reset,
    get tiles() {
      return tiles
    },
    get live() {
      return live
    },
    get turns() {
      return turns
    },
    get won() {
      return won
    },
    turn(n: number) {
      if (!won && Number.isInteger(n) && n >= 0 && n < 9) {
        tiles[n] = rotate(tiles[n])
        turns++
        check()
      }
    },
  }
}
const front: V = [Math.PI / 2, 0, 0]
export function receiver(k: Kit, p: Props) {
  const g = k.group([-9.44, 0, -3.62], Math.PI / 2, k.root)
  k.b(g, [0, 1.55, 0], [3.8, 3.1, 0.1], walnut)
  for (const i of [-1, 1]) {
    k.b(g, [1.83 * i, 1.55, 1.4], [0.13, 3.1, 2.8], k.wood)
    for (let j = 0; j < 9; j++)
      k.b(g, [i * (0.75 + j * 0.109), 1.49, 0.079], [0.062, 2.96, 0.047], iron)
    k.b(g, [0.662 * i, 1.547, 0.094], [0.012, 2.92, 0.015], blue)
  }
  k.b(g, [0, 3.02, 1.4], [3.6, 0.144, 2.8], walnut)
  p.table(g, 0, 0.545, 2.76, 0.96)
  p.lamp(g, -1.12, 0.8, 0.34)
  p.stack(g, 1.105, 0.8, 0.498, 4)
  p.mug(g, 1.119, 1.005, 0.5)
  p.plant(g, 1.51, 0, 0.97, 0.8)
  k.b(g, [0, 1.524, 0.109], [1.923, 1.717, 0.089], black)
  const body = k.group([0, 1.443, 0.406], 0, g)
  k.soft(body, [0, -0.015, -0.093], [1.254, 1.21, 0.323], '#263a40')
  k.soft(body, [0, 0.016, 0.001], [1.168, 0.976, 0.174], iron)
  for (const s of [-1, 1]) {
    k.b(body, [s * 0.589, 0, 0], [0.056, 1.134, 0.165], k.wood)
    k.b(body, [s * 0.548, 0, 0.086], [0.009, 0.944, 0.009], gold)
    k.b(body, [0, s * 0.443, 0.085], [1.087, 0.009, 0.008], gold)
    k.b(body, [s * 0.419, -0.601, -0.064], [0.182, 0.084, 0.3], iron)
    for (const y of [-0.494, 0.513]) k.cyl(body, [s * 0.521, y, 0.079], 0.009, 0.01, gold, front)
    k.cyl(body, [s * 0.412, -0.534, 0.078], 0.055, 0.05, black, front)
    k.cyl(body, [s * 0.412, -0.534, 0.113], 0.041, 0.028, gold, front)
    k.b(body, [s * 0.403, -0.518, 0.129], [0.004, 0.03, 0.004], iron, [0, 0, s * 0.493])
    const radio = k.group([s * 0.769, 1.105, 0.378], -0.21 * s, g)
    k.soft(radio, [0, 0, 0], [0.253, 0.609, 0.369], walnut)
    k.b(radio, [0, 0, 0.186], [0.234, 0.544, 0.015], iron)
    for (const y of [0.119, -0.113]) {
      k.cyl(radio, [0, y, 0.191], 0.097, 0.024, gold, front)
      k.cyl(radio, [0, y, 0.208], 0.088, 0.025, black, front)
      k.oval(radio, [0, y, 0.224], [0.091, 0.091, 0.061], slate)
    }
  }
  k.label(body, [0, 0.541, 0.075], 0.41, 0.069, 'N I G H T   /   S H I F T')
  for (let i = 0; i < 21; i++)
    k.b(body, [(i - 10) * 0.019, -0.531, 0.072], [0.009, 0.059, 0.011], black)
  for (let i = 0; i < 4; i++)
    k.cyl(body, [-0.303 + i * 0.026, -0.533, 0.081], 0.008, 0.015, i ? amber : blue, front)
  const deck = k.group([0, 0.834, 0.782], 0, g)
  deck.rotation.x = 0.112
  k.soft(deck, [0, 0.018, 0], [1.17, 0.084, 0.379], iron)
  k.soft(deck, [0, 0.063, 0], [1.094, 0.014, 0.329], '#34454a')
  k.label(deck, [0, 0.073, 0.048], 0.345, 0.109, 'RADIO   /   07', [-Math.PI / 2, 0, 0])
  k.cyl(deck, [-0.375, 0.08, 0], 0.076, 0.018, gold)
  k.cyl(deck, [-0.375, 0.149, 0], 0.016, 0.131, black)
  k.oval(deck, [-0.375, 0.229, 0], [0.118, 0.117, 0.118], '#ab3023')
  for (let i = 0; i < 3; i++) {
    k.cyl(deck, [0.244 + i * 0.111, 0.077, 0.053 - i * 0.046], 0.055, 0.018, black)
    k.cyl(deck, [0.244 + i * 0.111, 0.094, 0.053 - i * 0.046], 0.045, 0.027, [blue, amber, cream][i])
  }
  for (let i = 0; i < 6; i++)
    k.b(deck, [-0.2 + i * 0.061, 0.076, -0.084], [0.043, 0.017, 0.038], i % 2 ? slate : cream)
  k.shade(g, 0, 0.405, 1.42, 0.559, 0.802)
  // Use a real, raycastable screen. The texture changes only on input.
  const map = canvas(768, 640, () => {}),
    c = map.image.getContext('2d') as CanvasRenderingContext2D
  const display = new T.Mesh(new T.PlaneGeometry(1.026, 0.855), picture(map))
  display.position.z = 0.092
  body.add(display)
  const state = circuit()
  let selection = 0
  function paint() {
    const cyan = '#63f9db',
      orange = '#fbbd67',
      fg = '#799499'
    c.fillStyle = '#081820'
    c.fillRect(0, 0, 768, 640)
    const line = (x: number, y: number, X: number, Y: number, color: string, w: number) => {
      c.strokeStyle = color
      c.lineWidth = w
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(X, Y)
      c.stroke()
    }
    const dot = (x: number, y: number, r: number, color: string) => {
      c.fillStyle = color
      c.beginPath()
      c.arc(x, y, r, 0, 2 * Math.PI)
      c.fill()
    }
    c.font = 'bold 23px monospace'
    c.fillStyle = cyan
    c.fillText('TX   07', 28, 43)
    c.fillStyle = orange
    c.fillText(state.won ? 'SIGNAL RESTORED' : 'ROUTE ALL 9', 310, 43)
    c.fillStyle = fg
    c.fillText(String(state.turns).padStart(3, '0'), 681, 43)
    c.lineCap = 'round'
    for (let n = 0; n < 9; n++) {
      const x = 200 + 184 * (n % 3),
        y = 158 + 184 * Math.floor(n / 3),
        on = state.live.has(n),
        color = on ? cyan : fg
      c.beginPath()
      c.roundRect(x - 86, y - 86, 172, 172, 13)
      c.fillStyle = on ? '#144145' : '#112934'
      c.fill()
      c.strokeStyle = selection === n && !state.won ? orange : on ? '#32857b' : '#21414b'
      c.lineWidth = selection === n ? 5 : 2
      c.stroke()
      c.fillStyle = on ? cyan : '#a3babe'
      c.font = 'bold 21px monospace'
      c.fillText(String(n + 1), x - 72, y - 55)
      for (let i = 0; i < 4; i++)
        if (state.tiles[n] & (1 << i)) {
          const dx = [0, 1, 0, -1][i],
            dy = [-1, 0, 1, 0][i]
          const X = x + dx * 84,
            Y = y + dy * 84
          line(x, y, X, Y, '#06141d', 30)
          line(x, y, X, Y, color, 16)
          if (on) line(x, y, X, Y, '#cbfff8', 5)
        }
      dot(x, y, 26, '#041d24')
      dot(x, y, 20, color)
      dot(x, y, 10, on ? '#ebfff4' : '#223747')
    }
    line(37, 158, 101, 158, orange, 15)
    dot(39, 158, 22, orange)
    dot(39, 158, 11, '#fff4bc')
    line(667, 526, 728, 526, state.won ? cyan : fg, 15)
    dot(725, 526, 22, state.won ? cyan : fg)
    c.fillStyle = orange
    c.fillText('IN ▶', 21, 111)
    c.fillStyle = state.won ? cyan : fg
    c.fillText('OUT', 688, 479)
    for (let j = 0; j < 640; j += 4) {
      c.fillStyle = '#01192828'
      c.fillRect(0, j, 768, 1)
    }
    map.needsUpdate = true
  }
  paint()
  k.batch(g)
  // Keep the lamp in the light list when the cabinet is hidden, so the
  // renderer doesn't need a second family of lighting shaders.
  const lamp = g.getObjectByProperty('type', 'PointLight')
  if (lamp instanceof T.PointLight) {
    k.root.attach(lamp)
    lamp.position.set(-8.25, 2.115, -3.79)
    lamp.color.set('#ffb464')
    lamp.intensity = 2.16
  }
  let winTime = 0,
    finished = true
  return {
    g,
    state,
    display,
    get selection() {
      return selection
    },
    select(i: number) {
      selection = i
      paint()
    },
    turn(i: number) {
      selection = i
      state.turn(i)
      paint()
      if (state.won) {
        winTime = performance.now()
        finished = false
      }
    },
    celebrate(now: number, motion: boolean) {
      if (!state.won || finished) return
      const t = motion ? Math.min(1, Math.max(0, (now - winTime) / 1550)) : 1
      paint()
      if (t >= 1) {
        finished = true
        return
      }
      c.fillStyle = '#f8dc94'
      for (let i = 0; i < 58; i++) {
        const x = 380 + Math.cos(i * 2.4) * t * (185 + i * 7),
          y = 390 + Math.sin(i * 2.4) * t * 570 - 905 * t * (1 - t)
        c.fillStyle = ['#ffe393', '#fff2d6', '#46f5db'][i % 3]
        c.fillRect(x, y, 7, 13)
      }
    },
    again() {
      selection = 0
      state.reset()
      paint()
    },
    tile(uv: T.Vector2) {
      const x = Math.floor((uv.x * 768 - 108) / 184),
        y = Math.floor(((1 - uv.y) * 640 - 66) / 184)
      return x >= 0 && x < 3 && y >= 0 && y < 3 ? y * 3 + x : -1
    },
  }
}
const slate = '#394854'
