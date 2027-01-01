import * as T from 'three'
import { Kit, gold, walnut, iron, cream, rand, oak, type V } from './kit'

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const phase = (t: number, a: number, b: number) => T.MathUtils.smoothstep(t, a, b)
const arc = (t: number) => 4 * clamp(t) * (1 - clamp(t))
const half = Math.PI / 2
const flat: V = [half, 0, 0]

// A single indexed mesh for the ribbons. The outer edges curl and the centre
// catches the light. Each strand has a slightly different release and landing.
function ribbons(group: T.Group) {
  const n = 24,
    segments = 36
  const geo = new T.BufferGeometry(),
    positions = new T.BufferAttribute(new Float32Array(n * (segments + 1) * 9), 3)
  const indices: number[] = []
  for (let i = 0; i < n; i++)
    for (let j = 0; j < segments; j++)
      for (let k = 0; k < 2; k++) {
        const a = (i * (segments + 1) + j) * 3 + k
        indices.push(a, a + 3, a + 1, a + 1, a + 3, a + 4)
      }
  geo.setIndex(indices)
  geo.setAttribute('position', positions.setUsage(T.DynamicDrawUsage))
  const material = new T.MeshPhongMaterial({
    color: '#fbd273',
    emissive: '#43290d',
    side: T.DoubleSide,
    shininess: 36,
    specular: '#a7814b',
  })
  const mesh = new T.Mesh(geo, material)
  mesh.frustumCulled = false
  group.add(mesh)
  const cooked = new T.Color('#ffdf96')
  let previous = -1
  return (t: number, panY: number) => {
    if (previous === t) return
    previous = t
    mesh.visible = t > 3.03
    if (!mesh.visible) return
    const cut = phase(t, 3.03, 3.88),
      lift = phase(t, 4.04, 4.86),
      serve = phase(t, 5.72, 5.98)
    const height = 0.209 * phase(t, 4.15, 4.58) - 0.162 * phase(t, 5.04, 5.22) + 0.032 * serve
    geo.setDrawRange(0, Math.ceil(n * cut) * segments * 12)
    material.color.set('#eeb347').lerp(cooked, phase(t, 4.55, 5.76))
    let index = 0
    for (let i = 0; i < n; i++) {
      const id = i / (n - 1),
        r = 0.155 - 0.079 * id,
        spin = i * 2.4
      for (let j = 0; j <= segments; j++) {
        const u = j / segments,
          theta = spin + u * 5.6 + lift * 2
        const flying = arc((t - 5.27 - 0.06 * id - 0.05 * u) / 0.34)
        const gather = phase(t, 4.03 + 0.1 * u, 4.82 + 0.09 * u)
        const radius =
          r +
          0.025 * Math.sin(3 * theta + i * 7) +
          0.011 * Math.cos(6 * theta + spin) +
          0.044 * flying * Math.cos(spin)
        const spread = flying * Math.sin(spin) * 0.098
        const x =
          (id - 0.5) * (0.522 + 0.052 * cut) * (1 - gather) + gather * Math.cos(theta) * radius + spread
        const z =
          (u - 0.5) * 0.473 * (1 - gather) +
          Math.sin(theta) * radius * gather +
          0.082 * flying * Math.cos(spin)
        const y =
          0.012 +
          (0.27 + 0.046 * u) * arc((t - 4.01 - 0.11 * u) / 0.84) +
          height +
          gather * (0.087 * id + 0.012 * Math.sin(2 * theta + u + spin)) +
          flying * (0.195 + 0.106 * id + 0.043 * Math.sin(theta + i)) +
          panY * (1 - flying)
        const angle = theta * gather,
          tilt = gather * Math.sin(spin + u * 10)
        for (let edge = -1; edge <= 1; edge++) {
          const dx = 0.01 * edge
          positions.setXYZ(
            index++,
            x + dx * Math.cos(angle),
            y + dx * tilt + (edge === 0 ? 0.003 : 0),
            z + dx * Math.sin(angle),
          )
        }
      }
    }
    positions.needsUpdate = true
    geo.computeVertexNormals()
  }
}

export function pastaLesson(k: Kit) {
  const root = k.group([3.73, 1.092, 4.68], 0, k.root)
  const unit = () => k.group([0, 0, 0], 0, root)
  const flour = unit(),
    dough = unit(),
    sheet = unit(),
    rolling = unit(),
    blade = unit(),
    pot = unit(),
    pan = unit(),
    plate = unit()
  // Uneven mound sloping down into the egg well.
  const flourRing = new T.RingGeometry(0.084, 0.264, 96, 16)
  const verts = flourRing.getAttribute('position')
  for (let j = 0; j < verts.count; j++) {
    const x = verts.getX(j),
      y = verts.getY(j),
      r = Math.hypot(x, y)
    const a = Math.atan2(y, x)
    const h = Math.max(
      0.001,
      0.062 * (1 - Math.abs((r - 0.148) / 0.096)) + 0.007 * Math.sin(a * 7) + rand() * 0.009,
    )
    verts.setXYZ(j, x * (1 + 0.043 * Math.cos(a * 6)), y * 0.88, h)
  }
  flourRing.computeVertexNormals()
  k.mesh(flour, flourRing, [0, 0.002, 0], [1, 1, 1], '#ead8bd', [-half, 0, 0])
  k.cyl(flour, [0, 0.005, 0], 0.147, 0.009, cream)
  for (let j = 0; j < 182; j++) {
    const angle = j * 2.4,
      r = 0.185 + rand() ** 2 * 0.13,
      s = 0.002 + rand() * 0.011
    k.oval(flour, [Math.sin(angle) * r, 0.007, Math.cos(angle) * r * 0.89], [s, s * 0.56, s], cream)
  }
  const fork = unit()
  const steel = new T.MeshPhongMaterial({ color: '#c1c9cd', specular: '#ffffff', shininess: 52 })
  k.bar(fork, [0, 0.046, 0], [0, 0.203, 0], 0.008, steel)
  k.soft(fork, [0, 0.223, 0], [0.028, 0.148, 0.014], walnut)
  k.soft(fork, [0, 0.056, 0], [0.047, 0.033, 0.008], steel)
  for (let i = 0; i < 4; i++) k.b(fork, [-0.0195 + i * 0.013, 0.023, 0], [0.005, 0.049, 0.005], steel)
  k.batch(fork)
  const oval = new T.SphereGeometry(0.5, 24, 14)
  const sunny = new T.MeshPhongMaterial({
    color: '#f8a116',
    specular: '#ffd879',
    shininess: 21,
    emissive: '#632000',
  })
  const eggs = [-1, 1].map((sign) => {
    const white = unit(),
      yolk = unit()
    k.mesh(white, oval, [0, 0, 0], [0.15, 0.018, 0.19], '#f2cf85')
    k.mesh(yolk, oval, [0, 0, 0], [0.091, 0.079, 0.091], sunny)
    k.oval(yolk, [0.016, 0.031, -0.014], [0.02, 0.006, 0.013], '#fff0ab')
    const contact = unit()
    k.shade(contact, 0, 0, 0.154, 0.106, 0.002)
    k.batch(contact)
    const shell = [-1, 1].map((side) => {
      const g = unit()
      const halfEgg = new T.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, half)
      const p = halfEgg.getAttribute('position')
      for (let j = 0; j < p.count; j++)
        if (p.getY(j) < 0.01) p.setY(j, -0.014 + 0.024 * Math.sin(j * 4.82))
      k.mesh(
        g,
        halfEgg,
        [0, 0, 0],
        [0.061, 0.078, 0.061],
        new T.MeshPhongMaterial({ color: sign === 1 ? '#e0a272' : '#f4deba', side: T.DoubleSide }),
      )
      k.batch(g)
      return { g, side }
    })
    k.batch(white)
    k.batch(yolk)
    return { white, yolk, shell, sign, contact }
  })
  k.mesh(dough, oval, [0, 0.088, 0], [0.381, 0.2, 0.345], '#efbc67')
  k.soft(sheet, [0, 0.009, 0], [0.536, 0.017, 0.48], '#efbe65')
  const pinShadow = unit()
  k.shade(pinShadow, 0, 0, 0.095, 0.654, 0.002)
  k.batch(pinShadow)
  k.cyl(rolling, [0, 0, 0], 0.05, 0.65, k.wood, flat)
  for (const side of [-1, 1]) {
    k.cyl(rolling, [0, 0, side * 0.379], 0.024, 0.126, walnut, flat)
    k.cyl(rolling, [0, 0, side * 0.325], 0.038, 0.011, gold, flat)
  }
  k.soft(blade, [0, 0, 0], [0.012, 0.079, 0.425], '#c1ccd1')
  k.cyl(blade, [0, 0.061, -0.237], 0.025, 0.164, walnut, flat)
  k.b(blade, [0, 0.045, -0.159], [0.041, 0.068, 0.018], gold)
  const metal = new T.MeshPhongMaterial({
    color: '#45464a',
    shininess: 42,
    specular: '#8e9495',
    side: T.DoubleSide,
  })
  function bowl(g: T.Group, r: number, h: number, paint: T.Material | string) {
    const shape = [
      [0, 0],
      [r * 0.7, 0],
      [r * 0.85, 0.014],
      [r, h],
      [r - 0.013, h + 0.004],
      [r - 0.025, h * 0.46],
      [r * 0.71, 0.02],
      [0, 0.02],
    ]
    k.mesh(
      g,
      new T.LatheGeometry(
        shape.map(([x, y]) => new T.Vector2(x, y)),
        48,
      ),
      [0, 0, 0],
      [1, 1, 1],
      paint,
    )
    k.mesh(
      g,
      new T.TorusGeometry(r, 0.006, 6, 44),
      [0, h, 0],
      [1, 1, 1],
      paint === cream ? gold : oak,
      flat,
    )
  }
  bowl(pot, 0.25, 0.267, metal)
  for (const s of [-1, 1]) k.soft(pot, [0.277 * s, 0.21, 0], [0.119, 0.032, 0.076], iron)
  k.cyl(
    pot,
    [0, 0.203, 0],
    0.219,
    0.009,
    new T.MeshPhongMaterial({ color: '#5b919f', transparent: true, opacity: 0.83 }),
  )
  bowl(pan, 0.28, 0.081, metal)
  k.cyl(pan, [0, 0.024, 0], 0.22, 0.006, '#edd596')
  k.bar(pan, [0.218, 0.049, 0], [0.617, 0.148, 0], 0.024, walnut)
  k.bar(pan, [0.212, 0.049, 0], [0.302, 0.073, 0], 0.029, gold)
  bowl(plate, 0.309, 0.056, cream)
  k.cyl(plate, [0, 0.019, 0], 0.187, 0.011, '#f1e4bb')
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++)
      k.cyl(rolling, [0, 0, s * (0.331 + i * 0.024)], 0.025, 0.006, gold, flat)
    k.oval(rolling, [0, 0, 0.43 * s], [0.066, 0.066, 0.049], walnut)
    k.oval(pan, [0.263, 0.064, s * 0.022], [0.011, 0.011, 0.012], gold)
  }
  k.mesh(plate, new T.TorusGeometry(0.237, 0.003, 5, 44), [0, 0.027, 0], [1, 1, 1], '#236365', flat)
  const butter = unit()
  for (const s of [-1, 1])
    k.soft(butter, [s * 0.123, 0, 0], [0.077, 0.041, 0.059], '#ffe280', [0, s * 0.53, 0])
  k.batch(butter)
  const herbs = unit()
  for (let j = 0; j < 133; j++) {
    const a = j * 2.399,
      r = 0.062 + rand() * 0.095
    k.oval(
      herbs,
      [Math.cos(a) * r, 0.253 - 0.95 * r + rand() * 0.017, Math.sin(a) * r],
      [0.017, 0.006, 0.01],
      j % 4 === 1 ? '#3d7927' : '#fff5ce',
      [0, a, 0],
    )
  }
  const garnish = unit()
  for (let j = 0; j < 5; j++)
    k.oval(
      garnish,
      [Math.sin(j * 1.26) * 0.037, 0.173, Math.cos(j * 1.26) * 0.037],
      [0.041, 0.014, 0.078],
      j % 2 ? '#416821' : '#6a9a38',
      [0.32, j * 1.26, 0],
    )
  for (const g of [flour, dough, sheet, rolling, blade, pot, pan, plate, herbs, garnish]) k.batch(g)
  const shade = unit()
  k.shade(shade, 0, 0, 0.43, 0.39, 0.002)
  k.batch(shade)
  const steam = unit()
  for (let j = 0; j < 7; j++) k.halo(steam, [0, 0, 0], 0.22, '#d2e3e6')
  const bubbles = new T.InstancedMesh(
    new T.SphereGeometry(1, 6, 4),
    new T.MeshBasicMaterial({ color: '#f3fffe', transparent: true, opacity: 0.5 }),
    46,
  )
  const dummy = new T.Object3D()
  root.add(bubbles)
  const noodles = ribbons(root)
  let stepChanged: ((step: number) => void) | undefined
  let target = 0,
    t = 0,
    dirty = true
  function scale(g: T.Group, s: number) {
    g.visible = s > 0.001
    g.scale.setScalar(Math.max(0.001, s))
  }
  function update(dt: number, now: number, motion: boolean, active: boolean) {
    if (!dirty && t === target && (!active || !motion || t !== 5)) return
    dirty = false
    const previousStep = Math.floor(t)
    const d = target - t
    if (!motion || !active) t = target
    else {
      const speed = Math.min(3.8, Math.max(1, Math.abs(d)))
      t += Math.sign(d) * Math.min(Math.abs(d), (dt * speed) / (t >= 5 ? 2.07 : t < 1 ? 1.6 : 1.18))
    }
    if (previousStep !== Math.floor(t)) stepChanged?.(Math.floor(t))
    const mix = phase(t, 1.05, 1.58),
      roll = phase(t, 2, 2.95),
      cut = phase(t, 3, 3.93)
    scale(flour, 1 - mix)
    shade.scale.setScalar(1 + 0.31 * phase(t, 4, 5))
    const swirl = phase(t, 1, 1.56) * Math.PI * 4
    scale(fork, phase(t, 1.01, 1.11) * (1 - phase(t, 1.41, 1.62)))
    fork.position.set(0.066 * Math.sin(swirl), 0.026 + mix * 0.116, 0.066 * Math.cos(swirl))
    fork.rotation.set(-0.62, 0.11 * Math.sin(swirl), -0.342)
    for (const { shell, white, yolk, sign, contact } of eggs) {
      const along = t - (sign === 1 ? 0.22 : 0)
      const crack = phase(along, 0.16, 0.46),
        drop = phase(along, 0.26, 0.63),
        up = phase(along, 0, 0.24)
      contact.position.set(0.322 * sign, 0, 0.014 * sign)
      scale(contact, 1 - up)
      for (const { g, side } of shell) {
        g.position.set(
          sign * (0.322 - 0.248 * up) + side * 0.087 * crack,
          0.065 + up * 0.263 + crack * 0.057,
          0.014 * sign,
        )
        g.rotation.z = side * (-half + 0.57 * crack)
        scale(g, 1 - phase(along, 0.48, 0.76))
      }
      const alive = phase(along, 0.26, 0.38) * (1 - mix)
      yolk.position.set(
        0.063 * sign * Math.cos(swirl),
        0.326 - 0.287 * drop,
        0.012 * sign + 0.066 * Math.sin(swirl) * sign,
      )
      white.position.set(0.067 * sign, 0.31 - 0.291 * drop, 0.012 * sign)
      scale(yolk, alive)
      scale(white, alive)
      white.scale.y *= 1 + arc(drop) * 5
      yolk.scale.y *= 1 - 0.27 * drop
    }
    const press = Math.sin(mix * 3 * Math.PI) ** 2
    scale(dough, phase(t, 1.1, 1.56) * (1 - roll))
    dough.scale.x *= 1 + press * 0.22 + roll
    dough.scale.y *= 1 - press * 0.33 - roll * 0.6
    dough.position.z = 0.043 * Math.sin(mix * 5 * Math.PI)
    sheet.visible = roll > 0 && cut < 1
    sheet.scale.set(Math.max(0.001, roll * (1 - cut)), 1, Math.max(0.002, roll))
    sheet.position.x = 0.268 * cut
    const use = phase(t, 2, 2.18) * (1 - phase(t, 2.86, 3.08))
    rolling.position.set(
      -0.453 * (1 - use) - use * 0.21 * Math.sin(roll * 3 * Math.PI),
      0.053 + 0.267 * use * (1 - roll) + 0.026 * use,
      0,
    )
    pinShadow.position.x = rolling.position.x
    scale(pinShadow, (1 - use) * (1 - phase(t, 3.1, 3.44)))
    rolling.rotation.z = roll * 11
    scale(rolling, 1 - phase(t, 3.1, 3.44))
    scale(blade, phase(t, 3, 3.15) * (1 - phase(t, 3.82, 4)))
    blade.position.set(-0.258 + 0.522 * cut, 0.048 + 0.052 * Math.abs(Math.sin(cut * 12 * Math.PI)), 0)
    const boil = phase(t, 4.15, 4.51) * (1 - phase(t, 5, 5.23)),
      toss = phase(t, 5, 5.24) * (1 - phase(t, 5.67, 5.87))
    scale(pot, boil)
    scale(pan, toss)
    scale(plate, phase(t, 5.64, 5.96))
    const scoop = arc((t - 5.16) / 0.46)
    pan.rotation.x = 0.44 * Math.sin(phase(t, 5.16, 5.61) * Math.PI * 2)
    pan.position.set(0, 0.105 * scoop, 0.077 * Math.sin(phase(t, 5.14, 5.62) * Math.PI * 2))
    scale(butter, phase(t, 5.02, 5.12) * (1 - phase(t, 5.21, 5.47)))
    butter.position.set(0, 0.385 - 0.251 * phase(t, 5.04, 5.25) + pan.position.y, 0.042)
    butter.rotation.y = phase(t, 5.07, 5.47) * 2.9
    noodles(t, pan.position.y)
    scale(herbs, phase(t, 5.75, 5.97))
    herbs.position.y = 0.29 * (1 - phase(t, 5.73, 6))
    scale(garnish, phase(t, 5.87, 6))
    bubbles.visible = boil > 0.8
    if (bubbles.visible)
      for (let i = 0; i < bubbles.count; i++) {
        const u = (now * 1.69 + i * 0.382) % 1,
          r = 0.21 * Math.sqrt((i * 0.773) % 1)
        dummy.position.set(Math.sin(i * 9) * r, 0.204 + 0.043 * u, Math.cos(i * 9) * r)
        dummy.scale.setScalar(0.009 * arc(u))
        dummy.updateMatrix()
        bubbles.setMatrixAt(i, dummy.matrix)
      }
    bubbles.instanceMatrix.needsUpdate = true
    steam.visible = boil + toss > 0.3
    if (steam.visible)
      steam.children.forEach((o, i) => {
        const u = (now * 0.66 + i / 7) % 1
        o.position.set(
          0.12 * Math.sin(5 * i + u * 2),
          0.09 + 0.152 * boil + u * 0.53,
          0.09 * Math.sin(i * 6),
        )
        ;(o as T.Sprite).material.opacity = (1 - u) * 0.33
      })
  }
  update(0, 0, false, false)
  return {
    update,
    get step() {
      return Math.floor(t)
    },
    onStep(fn: (step: number) => void) {
      stepChanged = fn
    },
    seek(n: number) {
      target = n
      dirty = true
    },
  }
}
