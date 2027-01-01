import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export type V = [number, number, number]
type Paint = string | T.Material
export const vec = (v: V) => new T.Vector3(...v)
export const iron = '#191c21',
  gold = '#d19853',
  black = '#0e1015',
  cream = '#f4dcb3',
  oak = '#734432',
  walnut = '#4e2c21'
let seed = 1049
export const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
export function canvas(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const can = document.createElement('canvas')
  can.width = w
  can.height = h
  draw(can.getContext('2d')!)
  const map = new T.CanvasTexture(can)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
export function radial(shadow = false) {
  return canvas(96, 96, (c) => {
    const g = c.createRadialGradient(48, 48, 0, 48, 48, 48)
    for (const [r, a] of shadow
      ? [
          [0, 0.95],
          [0.52, 0.68],
          [0.8, 0.17],
          [1, 0],
        ]
      : [
          [0, 1],
          [0.12, 0.57],
          [0.35, 0.19],
          [0.72, 0.038],
          [1, 0],
        ])
      g.addColorStop(r, 'rgba(255,255,255,' + a + ')')
    c.fillStyle = g
    c.fillRect(0, 0, 96, 96)
  })
}
export function picture(map: T.Texture) {
  return new T.MeshBasicMaterial({ map })
}
export const light = (color: string) => new T.MeshBasicMaterial({ color })
const box = new T.BoxGeometry(),
  ball = new T.SphereGeometry(0.5, 10, 6),
  rod = new T.CylinderGeometry(0.5, 0.5, 1, 20),
  wire = new T.CylinderGeometry(0.5, 0.5, 1, 7),
  bead = new T.SphereGeometry(0.5, 7, 4),
  round = new RoundedBoxGeometry(1, 1, 1, 1, 0.12),
  plane = new T.PlaneGeometry()
const bronze = new T.MeshPhongMaterial({ color: gold, specular: '#ffe6b8', shininess: 38 })
// Phong's default light loop still performs BRDF work when a local light is
// out of range. Limit that work to the fixture's room. The package revision is pinned.
const rangeAware = T.ShaderChunk.lights_fragment_begin
  .replace(
    'getPointLightInfo( pointLight, geometryPosition, directLight );',
    `
 if (distance(pointLight.position, geometryPosition) < pointLight.distance) {
 getPointLightInfo( pointLight, geometryPosition, directLight );`,
  )
  .replace(/(RE_Direct\( directLight,[^;]+;)/, '$1 }')
export function localLights(scene: T.Object3D) {
  const materials = new Set<T.MeshPhongMaterial>()
  scene.traverse((o) => {
    if (o instanceof T.Mesh && o.material instanceof T.MeshPhongMaterial) materials.add(o.material)
  })
  for (const m of materials) {
    const previous = m.onBeforeCompile
    const key = m.customProgramCacheKey()
    m.customProgramCacheKey = () => key + '-local'
    m.onBeforeCompile = (shader, renderer) => {
      previous.call(m, shader, renderer)
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <lights_fragment_begin>',
        rangeAware,
      )
    }
  }
}
const standard = new T.MeshPhongMaterial({ specular: '#302621', shininess: 25 })
export class Kit {
  root = new T.Group()
  shadow = new T.MeshBasicMaterial({
    color: 0,
    map: radial(true),
    transparent: true,
    depthWrite: false,
    opacity: 0.87,
  })
  glow = radial()
  wood: T.MeshPhongMaterial
  staticRoot = new T.Group()
  lamps: T.Sprite[] = []
  // All small printed markings share a sheet. Bake their UVs once per static group.
  private printMap = canvas(1024, 1024, () => {})
  private ink = new T.MeshPhongMaterial({
    map: this.printMap,
    specular: '#252219',
    emissive: '#191513',
    emissiveMap: this.printMap,
  })
  private types = new Map<string, number>()
  private sections: { mesh: T.InstancedMesh; box: T.Box3 }[] = []
  private frustum = new T.Frustum()
  private vp = new T.Matrix4()
  cull(camera: T.Camera) {
    this.frustum.setFromProjectionMatrix(
      this.vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    )
    for (const { mesh, box } of this.sections) mesh.visible = this.frustum.intersectsBox(box)
  }
  label(
    g: T.Object3D,
    at: V,
    w: number,
    h: number,
    text: string,
    rot: V = [0, 0, 0],
    bg = '#142426',
    fg = '#ffe5ad',
  ) {
    const id = JSON.stringify([text, bg, fg])
    let n = this.types.get(id)
    if (n === undefined) {
      n = this.types.size
      if (n >= 64) throw new Error('Print sheet is full')
      this.types.set(id, n)
      const c = this.printMap.image.getContext('2d') as CanvasRenderingContext2D
      c.save()
      c.translate((n % 4) * 256, Math.floor(n / 4) * 64)
      c.fillStyle = bg
      c.fillRect(0, 0, 256, 64)
      c.strokeStyle = c.fillStyle = fg
      c.lineWidth = 1.8
      c.strokeRect(6, 6, 244, 52)
      c.font = 'bold 31px Georgia'
      c.textAlign = 'center'
      c.fillText(text, 128, 42, 223)
      c.restore()
    }
    const face = this.plane(g, at, w, h, this.ink, rot)
    face.userData.tile = n
  }
  constructor(public textures: Record<string, T.Texture>) {
    this.root.add(this.staticRoot)
    this.wood = new T.MeshPhongMaterial({
      color: '#936447',
      map: textures.wood,
      specular: '#6a503f',
      shininess: 24,
    })
  }
  group(at: V, yaw = 0, parent: T.Object3D = this.staticRoot) {
    const g = new T.Group()
    g.position.set(...at)
    g.rotation.y = yaw
    parent.add(g)
    return g
  }
  mesh(g: T.Object3D, geo: T.BufferGeometry, at: V, size: V, paint: Paint, rot: V = [0, 0, 0]) {
    const material = paint === gold ? bronze : typeof paint === 'string' ? standard : paint
    const m = new T.Mesh(geo, material)
    m.userData.color = typeof paint === 'string' && paint !== gold ? paint : '#ffffff'
    m.position.set(...at)
    m.scale.set(...size)
    m.rotation.set(...rot)
    g.add(m)
    return m
  }
  b(g: T.Object3D, p: V, s: V, m: Paint, r?: V) {
    return this.mesh(g, box, p, s, m, r)
  }
  soft(g: T.Object3D, p: V, s: V, m: Paint, r?: V) {
    return this.mesh(g, round, p, s, m, r)
  }
  oval(g: T.Object3D, p: V, s: V, m: Paint, r?: V) {
    return this.mesh(g, Math.max(...s) < 0.062 ? bead : ball, p, s, m, r)
  }
  cyl(g: T.Object3D, p: V, radius: number, h: number, m: Paint, rot?: V) {
    return this.mesh(g, radius <= 0.022 ? wire : rod, p, [radius * 2, h, radius * 2], m, rot)
  }
  plane(g: T.Object3D, p: V, w: number, h: number, m: Paint, r?: V) {
    return this.mesh(g, plane, p, [w, h, 1], m, r)
  }
  bar(g: T.Object3D, from: V, to: V, r: number, m: Paint) {
    const a = vec(from),
      d = vec(to).sub(a),
      mesh = this.cyl(g, a.addScaledVector(d, 0.5).toArray(), r, d.length(), m)
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())
    return mesh
  }
  shade(g: T.Object3D, x: number, z: number, w: number, d: number, y = 0.012) {
    this.plane(g, [x, y, z], w * 1.52, d * 1.5, this.shadow, [-Math.PI / 2, 0, 0])
  }
  halo(g: T.Object3D, p: V, size: number, color = '#ffad50') {
    const sprite = new T.Sprite(
      new T.SpriteMaterial({
        map: this.glow,
        color,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    sprite.position.set(...p)
    sprite.scale.set(size, size, 1)
    g.add(sprite)
    this.lamps.push(sprite)
    return sprite
  }
  point(g: T.Object3D, p: V, strength: number, range: number, color = '#ffb059') {
    const l = new T.PointLight(color, strength, range, 1.8)
    l.position.set(...p)
    g.add(l)
    return l
  }
  // Batch only fixed geometry. Kinetic subassemblies have their own local coordinate system.
  batch(root = this.staticRoot) {
    root.updateWorldMatrix(true, true)
    const groups = new Map<string, T.Mesh[]>(),
      base = root.matrixWorld.clone().invert()
    root.traverse((o) => {
      if (!(o instanceof T.Mesh) || o.userData.color === undefined) return
      const key = o.geometry.uuid + o.material.uuid
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key)!.push(o)
    })
    const matrix = new T.Matrix4(),
      color = new T.Color()
    // Spatially separate the most expensive repeated shapes. A desk close-up
    // need not submit the kitchen, mezzanine or hidden studio to the GPU.
    const batches: T.Mesh[][] = []
    groups.forEach((group) => {
      const geo = group[0].geometry,
        tri = (geo.index?.count ?? geo.attributes.position.count) / 3
      if (root !== this.staticRoot || group[0].material === this.ink || group.length * tri < 3800) {
        batches.push(group)
        return
      }
      const zones = new Map<number, T.Mesh[]>()
      for (const m of group) {
        const [, , , , , , , , , , , , x, y, z] = m.matrixWorld.elements
        const zone =
          z > 3
            ? (y > 3.08 ? 6 : 3) + (x < -1 ? 0 : x > 1 ? 2 : 1)
            : x < -6.97
              ? 9
              : z < -2.04
                ? x < 0
                  ? 0
                  : 1
                : 2
        if (!zones.has(zone)) zones.set(zone, [])
        zones.get(zone)!.push(m)
      }
      batches.push(...zones.values())
    })
    batches.forEach((group) => {
      if (group[0].material === this.ink) {
        const xyz: number[] = [],
          uv: number[] = [],
          indices: number[] = [],
          v = new T.Vector3()
        group.forEach((m, i) => {
          matrix.multiplyMatrices(base, m.matrixWorld)
          const n = m.userData.tile
          for (let j = 0; j < 4; j++) {
            v.fromBufferAttribute(plane.attributes.position, j).applyMatrix4(matrix)
            xyz.push(v.x, v.y, v.z)
            uv.push(
              (256 * (n % 4) + 3 + 250 * plane.attributes.uv.getX(j)) / 1024,
              1 - (64 * Math.floor(n / 4) + 3 + 58 * (1 - plane.attributes.uv.getY(j))) / 1024,
            )
          }
          const a = i * 4
          indices.push(a, a + 2, a + 1, a + 2, a + 3, a + 1)
          m.removeFromParent()
        })
        const geo = new T.BufferGeometry().setIndex(indices)
        geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
        geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
        geo.computeVertexNormals()
        root.add(new T.Mesh(geo, this.ink))
        return
      }
      const { geometry, material } = group[0],
        batch = new T.InstancedMesh(geometry, material, group.length)
      group.forEach((m, i) => {
        batch.setMatrixAt(i, matrix.multiplyMatrices(base, m.matrixWorld))
        if (material === standard) batch.setColorAt(i, color.set(m.userData.color))
        m.removeFromParent()
      })
      root.add(batch)
      if (root === this.staticRoot && group.length > 4) {
        batch.computeBoundingBox()
        this.sections.push({ mesh: batch, box: batch.boundingBox! })
      }
    })
  }
}
export function plaque(s: string, dark = false) {
  return picture(
    canvas(512, 96, (c) => {
      c.fillStyle = dark ? '#1d1d22' : '#eddfba'
      c.fillRect(0, 0, 512, 96)
      c.fillStyle = dark ? '#f4c98c' : '#291818'
      c.font = 'bold 41px Georgia'
      c.textAlign = 'center'
      c.fillText(s, 256, 63, 462)
    }),
  )
}
