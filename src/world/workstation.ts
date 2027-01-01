import * as T from 'three'
import { Kit, canvas, picture, iron, gold, black, walnut, type V } from './kit'
import { blue, amber } from './props'

const up: V = [-Math.PI / 2, 0, 0],
  face: V = [Math.PI / 2, 0, 0]
const metal = '#596370',
  slate = '#313843'
const rowText = [
  'Esc 1 2 3 4 5 6 7 8 9 0 - = Backspace',
  'Tab Q W E R T Y U I O P [ ] \\',
  "Caps A S D F G H J K L ; ' Enter",
  'Shift Z X C V B N M , . / ↑ Shift',
  'Ctrl Win Alt Space Alt ← ↓ →',
]
// Build one strip of glyphs per row. Each moving key has its own UV rectangle.
function keyLayout() {
  const entries: { key: string; x: number; z: number; w: number; row: number }[] = []
  const map = canvas(1280, 480, (c) => {
    c.fillStyle = '#f5f3db'
    c.textAlign = 'center'
    rowText.forEach((row, j) => {
      const words = row.split(' ')
      const units = (key: string) => (key === 'Space' ? 6 : key.length > 1 ? 1.53 : 1)
      const step = 0.855 / words.reduce((n, key) => n + units(key), 0)
      let x = 0
      for (const key of words) {
        const w = units(key) * step
        const u = ((x + w / 2) / 0.855) * 1280
        entries.push({ key, x: x + w / 2 - 0.5675, z: 0.156 + j * 0.058, w, row: j })
        c.font = key.length === 1 ? 'bold 31px monospace' : 'bold 23px sans-serif'
        c.fillText(key === 'Space' ? '— A / T —' : key, u, 57 + j * 96, key === 'Space' ? 196 : 63)
        x += w
      }
    })
  })
  return { entries, map }
}
export function keyboard(k: Kit, desk: T.Group) {
  const { entries, map } = keyLayout(),
    n = entries.length
  const keys = k.group(desk.position.toArray(), 0, k.root)
  k.soft(desk, [-0.14, 0.843, 0.272], [0.899, 0.036, 0.336], slate)
  k.soft(desk, [-0.14, 0.853, 0.272], [0.89, 0.024, 0.323], black)
  k.b(desk, [-0.14, 0.849, 0.441], [0.768, 0.002, 0.002], gold)
  for (const side of [-1, 1])
    k.b(desk, [-0.14 + 0.44 * side, 0.865, 0.272], [0.004, 0.003, 0.307], gold)
  const bases = new T.InstancedMesh(
    new T.BoxGeometry(0.047, 0.014, 0.046),
    new T.MeshBasicMaterial(),
    n,
  )
  // Tapered key skirt and chamfered top
  const profile = new T.BoxGeometry(0.046, 0.021, 0.047, 1, 2, 1),
    pos = profile.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i),
      f = y > 0 ? 0.84 : y === 0 ? 0.96 : 1
    pos.setXYZ(i, pos.getX(i) * f, y, pos.getZ(i) * f)
  }
  profile.computeVertexNormals()
  const caps = new T.InstancedMesh(profile, new T.MeshPhongMaterial({ specular: '#605750' }), n)
  const glyph = new T.PlaneGeometry(0.039, 0.039).rotateX(-Math.PI / 2)
  const tiles = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4)
  glyph.setAttribute('tile', tiles)
  const ink = new T.MeshBasicMaterial({ map, alphaTest: 0.32 })
  ink.onBeforeCompile = (s) => {
    s.vertexShader =
      'attribute vec4 tile;\n' +
      s.vertexShader.replace(
        '#include <uv_vertex>',
        '#include <uv_vertex>\n vMapUv=tile.xy+uv*tile.zw;',
      )
  }
  const legends = new T.InstancedMesh(glyph, ink, n)
  keys.add(bases, caps, legends)
  const mat = new T.Matrix4(),
    tint = new T.Color(),
    held = new Map<string, number>()
  entries.forEach(({ x, w, row, z }, i) => {
    mat.makeScale((w - 0.004) / 0.047, 1, 1).setPosition(x, 0.871, z)
    bases.setMatrixAt(i, mat)
    tiles.setXYZW(i, (x + 0.5675 - w / 2) / 0.855, 1 - (row + 1) / 5, w / 0.855, 0.2)
  })
  function update(now: number, animate = true) {
    entries.forEach(({ key, row, x }, i) => {
      const on = (held.get(key) ?? 0) > now
      bases.getMatrixAt(i, mat)
      bases.setColorAt(
        i,
        tint.setHSL((x * 0.59 + row * 0.045 + (animate ? now / 7300 : 0) + 1) % 1, 0.89, 0.58),
      )
      mat.elements[13] = on ? 0.875 : 0.888
      caps.setMatrixAt(i, mat)
      caps.setColorAt(
        i,
        tint.set(
          on
            ? '#ae602b'
            : key === 'Esc'
              ? '#93443d'
              : key === 'Enter'
                ? '#245d69'
                : key.length > 1
                  ? '#30333b'
                  : '#414351',
        ),
      )
      mat.elements[13] += 0.0109
      legends.setMatrixAt(i, mat)
    })
    caps.instanceMatrix.needsUpdate = legends.instanceMatrix.needsUpdate = true
    caps.instanceColor!.needsUpdate = bases.instanceColor!.needsUpdate = true
  }
  update(0)
  return {
    keys: caps,
    indices: entries.map((o) => o.key),
    press(key: string) {
      held.set(key, performance.now() + 178)
    },
    update,
  }
}

function display() {
  const map = canvas(960, 540, () => {}),
    c = map.image.getContext('2d') as CanvasRenderingContext2D
  const draw = (source: string, terminal = false) => {
    const rect = (x: number, y: number, w: number, h: number, color: string) => {
      c.fillStyle = color
      c.fillRect(x, y, w, h)
    }
    const text = (s: string, x: number, y: number, color: string) => {
      c.fillStyle = color
      c.fillText(s, x, y)
    }
    rect(0, 0, 960, 540, '#0d1622')
    rect(0, 0, 960, 41, '#1d2b38')
    rect(0, 41, 166, 468, '#111f2d')
    rect(0, 508, 960, 32, '#215662')
    c.font = 'bold 17px monospace'
    for (const [i, color] of ['#ff826b', '#e9b555', '#75dac2'].entries()) {
      c.fillStyle = color
      c.beginPath()
      c.arc(21 + i * 21, 20, 6, 0, Math.PI * 2)
      c.fill()
    }
    text('ALIKIA  /  LOFT', 390, 27, '#dbdddf')
    const file = terminal ? 'Terminal' : source.trim().startsWith('<') ? 'index.html' : 'main.ts'
    ;[
      '⌄  PORTFOLIO',
      '   ›  public',
      '   ⌄  src',
      '      world',
      '      audio',
      '      ui',
      '   ' + file,
      '   README.md',
    ].forEach((s, i) => {
      if (i === 6) rect(0, 56 + i * 31, 166, 32, '#234053')
      text(s, 11, 78 + i * 31, i === 6 ? '#fcd684' : '#9cb5c2')
    })
    rect(166, 41, 192, 39, '#233441')
    rect(166, 41, 192, 3, '#ddb075')
    text('  ' + file + '   ×', 179, 67, '#eed3b2')
    text(' ⑂ main    ✓ Ready', 11, 530, '#d6eeee')
    text('UTF-8     ' + (terminal ? 'Shell' : 'Spaces  2') + '   ◇', 686, 530, '#d6eeee')
    const lines = source.split('\n'),
      start = Math.max(0, lines.length - 14)
    c.font = '21px monospace'
    lines.slice(start).forEach((s, i) => {
      const y = 112 + i * 29
      text(String(i + 1 + start).padStart(2), 184, y, '#5e7989')
      let x = 242
      for (const part of s.slice(0, 55).split(/(\s+|[.():{}<>/=;]|'[^']*')/)) {
        const color = /^(import|from|const|export|return|function|let|class|new)$/.test(part)
          ? '#f68da4'
          : /^['"0-9]/.test(part)
            ? '#f6cf90'
            : /^[.():{}<>/=;]/.test(part)
              ? '#97adc3'
              : /^(scene|light|camera|body|const|title|time|style|script)$/.test(part)
                ? '#70e3c8'
                : '#c6dbea'
        text(part, x, y, color)
        x += part.length * 12.63
      }
      if (i + start === lines.length - 1) rect(x + 2, y - 19, 3, 23, '#ebbe80')
    })
    const glass = c.createLinearGradient(0, 0, 500, 390)
    glass.addColorStop(0, '#c0edff17')
    glass.addColorStop(0.77, '#f7d6ae00')
    c.fillStyle = glass
    c.fillRect(0, 0, 960, 540)
    map.needsUpdate = true
  }
  draw(
    [
      "import { Scene, PointLight } from 'three'",
      '',
      'export function apartment() {',
      '  const scene = new Scene()',
      "  const light = new PointLight('#ffb059', 3.5)",
      '  light.position.set(2, 1.8, -4)',
      '  scene.add(light)',
      '',
      '  return scene',
      '}',
    ].join('\n'),
  )
  return { map, draw }
}

export function workstation(k: Kit, desk: T.Group) {
  const editor = display()
  const pad = canvas(1024, 416, (c) => {
    c.fillStyle = '#161c26'
    c.fillRect(0, 0, 1024, 416)
    for (let i = -415; i < 1024; i += 4) {
      c.fillStyle = '#ffffff08'
      c.fillRect(i, 0, 1, 416)
      c.fillRect(0, i, 1024, 1)
    }
    c.strokeStyle = '#b4926a'
    c.lineWidth = 1.5
    c.setLineDash([5, 4])
    c.strokeRect(6, 6, 1012, 404)
    c.setLineDash([])
    c.strokeStyle = '#54758055'
    for (let i = 0; i < 18; i++) {
      c.beginPath()
      c.moveTo(661 + i * 16, 416)
      c.bezierCurveTo(1002, 270 + i * 6, 774 + i * 15, 279 - i * 11, 1024, 91 - i * 8)
      c.stroke()
    }
    c.fillStyle = '#dfa967'
    c.font = 'bold 21px Georgia'
    c.fillText('A / T', 928, 383)
  })
  k.b(desk, [0, 0.819, 0.2], [1.55, 0.012, 0.62], iron)
  k.plane(
    desk,
    [0, 0.8253, 0.2],
    1.547,
    0.617,
    new T.MeshPhongMaterial({ map: pad, specular: '#10131a' }),
    up,
  )
  const screen = k.group([-0.22, 1.364, -0.246], 0, desk)
  k.soft(desk, [-0.22, 0.828, -0.282], [0.444, 0.035, 0.23], slate)
  k.soft(desk, [-0.22, 1.068, -0.307], [0.116, 0.461, 0.075], metal)
  k.b(desk, [-0.22, 0.944, -0.267], [0.063, 0.11, 0.006], iron)
  k.b(desk, [-0.22, 0.945, -0.26], [0.073, 0.011, 0.017], black)
  k.shade(desk, -0.22, -0.27, 0.51, 0.31, 0.813)
  k.shade(desk, -0.146, 0.27, 0.84, 0.31, 0.827)
  k.soft(screen, [0, 0, -0.012], [1.127, 0.674, 0.061], slate)
  k.b(screen, [0, 0, 0.016], [1.108, 0.657, 0.022], black)
  k.plane(screen, [0, 0.009, 0.028], 1.078, 0.609, picture(editor.map))
  k.label(screen, [0, -0.31, 0.029], 0.094, 0.018, 'LOFT  27')
  k.b(screen, [0.499, -0.31, 0.029], [0.012, 0.004, 0.002], blue)
  k.soft(screen, [0, 0.348, 0.007], [0.134, 0.049, 0.047], iron)
  for (const [i, r] of [0.021, 0.016, 0.01, 0.005].entries())
    k.cyl(screen, [0, 0.348, 0.032 + i * 0.003], r, 0.005, [metal, black, '#254a62', black][i], face)
  k.cyl(screen, [0.045, 0.349, 0.032], 0.003, 0.003, amber, face)
  for (const s of [-1, 1])
    for (let i = 0; i < 14; i++)
      k.b(screen, [s * (0.18 + 0.017 * i), 0.165, -0.044], [0.006, 0.098, 0.003], black)
  // Angled laptop with a hinged lid, individual keys, camera and recessed touchpad.
  const laptop = k.group([0.708, 0.827, -0.085], -0.17, desk)
  k.shade(laptop, 0, 0.014, 0.666, 0.388, 0)
  k.soft(laptop, [0, 0.02, 0], [0.616, 0.037, 0.382], metal)
  k.b(laptop, [0, 0.041, -0.045], [0.563, 0.005, 0.237], slate)
  const lid = k.group([0, 0.036, -0.179], 0, laptop)
  lid.rotation.x = -0.171
  k.cyl(lid, [0, 0.007, 0], 0.014, 0.54, iron, [0, 0, Math.PI / 2])
  k.soft(lid, [0, 0.203, 0], [0.616, 0.397, 0.022], metal)
  k.b(lid, [0, 0.203, 0.011], [0.608, 0.388, 0.005], black)
  const desktop = canvas(640, 384, () => {}),
    dc = desktop.image.getContext('2d') as CanvasRenderingContext2D
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Tehran',
    hour: '2-digit',
    minute: '2-digit',
  })
  let minute = -1
  function refresh() {
    const next = Math.floor(Date.now() / 60000)
    if (next === minute) return
    minute = next
    dc.drawImage(k.textures.city.image, 0, 0, 640, 384)
    dc.fillStyle = '#000f22a6'
    dc.fillRect(0, 0, 640, 384)
    dc.fillStyle = '#fff0db'
    dc.textAlign = 'center'
    dc.font = '70px Georgia'
    dc.fillText(time.format(new Date()), 320, 166)
    dc.font = 'bold 16px monospace'
    dc.fillText('T E H R A N    /    I R', 320, 203)
    dc.fillStyle = '#131c29cb'
    dc.fillRect(0, 0, 640, 23)
    dc.fillRect(166, 328, 308, 43)
    dc.fillStyle = '#d4e1f5'
    dc.fillText('AT   Workspace', 92, 17)
    dc.fillText('Wi-Fi    95%', 561, 17)
    ;['#388bcd', '#256659', '#c85f4c', '#8463b3', '#d08143', '#1b2c42', '#28868c'].forEach((s, i) => {
      dc.fillStyle = s
      dc.fillRect(180 + i * 41, 335, 31, 30)
      dc.fillStyle = '#fff'
      dc.fillText(['<>', '~', '@', '✦', '≡', '>_', '⚙'][i], 195 + i * 41, 356)
    })
    desktop.needsUpdate = true
  }
  refresh()
  k.plane(lid, [0, 0.202, 0.015], 0.58, 0.35, picture(desktop))
  k.cyl(lid, [0, 0.386, 0.015], 0.005, 0.002, '#274655', face)
  const { entries, map } = keyLayout()
  for (const { x, z, w } of entries)
    k.b(
      laptop,
      [(x + 0.14) * 0.637, 0.048, (z - 0.272) * 0.77 - 0.046],
      [(w - 0.005) * 0.637, 0.01, 0.038],
      black,
    )
  k.plane(
    laptop,
    [0, 0.0536, -0.046],
    0.545,
    0.223,
    new T.MeshBasicMaterial({ map, alphaTest: 0.33 }),
    up,
  )
  k.soft(laptop, [0, 0.041, 0.124], [0.204, 0.005, 0.105], slate)
  k.soft(laptop, [0, 0.044, 0.124], [0.197, 0.003, 0.098], metal)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 21; i++)
      k.b(laptop, [s * 0.291, 0.04, -0.147 + i * 0.01], [0.013, 0.002, 0.004], iron)
    for (let i = 0; i < 3; i++)
      k.b(laptop, [s * 0.308, 0.021, -0.128 + i * 0.052], [0.004, 0.01, 0.031], black)
  }
  k.b(laptop, [0.234, 0.02, 0.192], [0.022, 0.003, 0.002], blue)
  const mouse = k.group([2.895, 0.863, -4.327], 0, k.root)
  k.shade(mouse, 0, 0.008, 0.136, 0.187, -0.036)
  k.soft(mouse, [0, -0.021, 0.001], [0.111, 0.026, 0.16], black)
  k.soft(mouse, [0, -0.011, 0.001], [0.111, 0.006, 0.162], blue)
  k.oval(mouse, [0, 0, 0.011], [0.118, 0.079, 0.168], iron)
  for (const s of [-1, 1]) {
    k.soft(mouse, [s * 0.026, 0.015, -0.04], [0.05, 0.026, 0.091], slate, [-0.233, 0, -s * 0.136])
    k.soft(mouse, [-0.054, 0.001, 0.022 * s], [0.009, 0.013, 0.033], metal)
  }
  k.soft(mouse, [0, 0.031, -0.042], [0.017, 0.01, 0.048], black, [-0.23, 0, 0])
  k.cyl(mouse, [0, 0.033, -0.043], 0.016, 0.014, black, [0, 0, Math.PI / 2])
  k.cyl(mouse, [0, 0.033, -0.043], 0.0164, 0.004, blue, [0, 0, Math.PI / 2])
  for (const s of [-1, 1])
    k.b(mouse, [s * 0.006, 0.034, 0.048], [0.003, 0.003, 0.016], blue, [-0.39, s * 0.6, 0])
  k.batch(mouse)
  return { mouse, edit: editor.draw, refresh }
}
