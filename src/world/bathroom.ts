import * as T from 'three'
import { Kit, canvas, cream, gold, iron, walnut, picture, rand } from './kit'
import { Circuit, Props } from './props'

export function bathroom(k: Kit, p: Props) {
  const bath = k.group([5.16, 3.1, 6.91], Math.PI),
    lights = new Circuit()
  const right = Math.PI / 2,
    porcelain = new T.MeshPhongMaterial({ color: '#eeeae1', specular: '#afced8', shininess: 58 })
  k.b(bath, [1.884, 1.607, 1.083], [0.138, 3.22, 2.51], iron)
  k.b(bath, [0, 1.55, -0.04], [3.67, 3.1, 0.08], '#131f21')
  // A staggered tile pattern and grout on the two wet walls.
  for (let j = 0; j < 18; j++)
    for (let i = 0; i < 11; i++) {
      const x = -1.65 + i * 0.33 + (j % 2) * 0.165,
        y = 0.088 + j * 0.172
      const glaze = ['#365653', '#31504f', '#345350', '#42635c'][Math.floor(rand() * 4)]
      k.b(bath, [x, y, 0.006], [0.324, 0.166, 0.034], glaze)
      if (i < 7) k.b(bath, [1.796, y, i * 0.33 + 0.14], [0.034, 0.166, 0.324], glaze)
    }
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 5; j++)
      k.b(
        bath,
        [-1.575 + i * 0.45, 0.012, 0.24 + j * 0.45],
        [0.444, 0.022, 0.444],
        (i + j) % 2 ? '#303b40' : '#434a4e',
      )
  k.b(bath, [0, 2.67, 0.04], [3.62, 0.016, 0.02], gold)
  k.soft(bath, [-0.32, 0.044, 1.687], [1.71, 0.035, 0.565], '#a39683')
  for (const s of [-1, 1])
    for (let j = 0; j < 3; j++)
      k.b(bath, [-0.32 + s * (0.71 + j * 0.037), 0.062, 1.687], [0.016, 0.004, 0.55], walnut)
  // Porcelain tub with a recessed water line and an elliptical rolled lip.
  const vessel = new T.LatheGeometry(
    [
      [0.03, 0],
      [0.67, 0],
      [0.83, 0.04],
      [0.97, 0.37],
      [1, 0.53],
      [0.978, 0.563],
      [0.923, 0.562],
      [0.875, 0.44],
      [0.68, 0.18],
      [0, 0.17],
    ].map(([x, y]) => new T.Vector2(x, y)),
    48,
  )
  k.mesh(bath, vessel, [-0.92, 0.092, 0.69], [0.827, 1, 0.504], porcelain)
  k.oval(bath, [-0.92, 0.585, 0.69], [1.51, 0.056, 0.919], '#50858c')
  for (let i = 0; i < 15; i++)
    k.oval(bath, [-1.38 + rand() * 0.25, 0.61, 0.52 + rand() * 0.27], [0.057, 0.034, 0.049], cream)
  for (const x of [-1.63, -0.21]) k.cyl(bath, [x, 0.071, 0.69], 0.079, 0.13, gold)
  k.bar(bath, [-1.41, 0.49, 0.137], [-1.41, 2.27, 0.137], 0.022, gold)
  k.bar(bath, [-1.41, 2.265, 0.137], [-1.41, 2.265, 0.594], 0.023, gold)
  k.cyl(bath, [-1.41, 2.212, 0.595], 0.023, 0.108, gold)
  k.cyl(bath, [-1.41, 2.15, 0.595], 0.185, 0.045, gold)
  k.cyl(bath, [-1.41, 2.13, 0.595], 0.172, 0.014, iron)
  k.bar(bath, [-1.41, 0.84, 0.135], [-1.41, 0.84, 0.45], 0.036, gold)
  for (const x of [-1.53, -1.28]) k.cyl(bath, [x, 0.84, 0.108], 0.052, 0.153, gold, [right, 0, 0])
  // Brass spray nozzles and cross handles.
  for (const x of [-1.53, -1.28])
    for (const s of [-1, 1])
      k.bar(bath, [x + 0.034 * s, 0.874, 0.195], [x - 0.034 * s, 0.806, 0.195], 0.008, gold)
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 8,
      r = i < 16 ? 0.132 : 0.072
    k.cyl(bath, [-1.41 + Math.sin(a) * r, 2.123, 0.595 + Math.cos(a) * r], 0.007, 0.01, gold)
  }
  const caddy = k.group([-0.642, 0.657, 0.69], 0, bath)
  for (const s of [-1, 1]) {
    k.b(caddy, [0, 0.01, s * 0.445], [0.35, 0.024, 0.057], walnut)
    k.b(caddy, [s * 0.167, 0.046, 0], [0.014, 0.048, 1.063], gold)
    k.bar(bath, [-0.568 + s * 0.384, 1.438, 0.298], [-0.568 + s * 0.384, 1.27, 0.043], 0.012, gold)
  }
  for (let i = -2; i <= 2; i++) k.b(caddy, [i * 0.065, 0.035, 0], [0.056, 0.027, 1.068], k.wood)
  for (const [z, h] of [
    [-0.24, 0.132],
    [-0.086, 0.091],
  ]) {
    k.cyl(caddy, [0, 0.049 + h * 0.5, z], 0.061, h, '#723f28')
    k.cyl(caddy, [0, 0.05 + h, z], 0.054, 0.006, cream)
    k.cyl(caddy, [0, 0.058 + h, z], 0.004, 0.019, iron)
  }
  for (let i = 0; i < 2; i++)
    k.soft(caddy, [0.004, 0.079 + i * 0.047, 0.216], [0.255, 0.058, 0.197], i ? cream : '#406868')
  k.cyl(bath, [0.817, 0.86, 0.512], 0.037, 0.008, gold)
  // Vanity, basin, mixer tap, two drawers and recessed toe kick.
  k.b(bath, [0.847, 0.4, 0.435], [1.296, 0.713, 0.702], k.wood)
  for (const y of [0.3, 0.587]) {
    k.b(bath, [0.846, y, 0.803], [1.267, 0.273, 0.07], walnut)
    k.b(bath, [0.846, y + 0.064, 0.862], [0.428, 0.019, 0.046], gold)
  }
  k.soft(bath, [0.847, 0.776, 0.456], [1.4, 0.08, 0.81], porcelain)
  k.mesh(bath, vessel, [0.817, 0.808, 0.512], [0.383, 0.31, 0.258], porcelain)
  k.cyl(bath, [0.817, 1.004, 0.211], 0.031, 0.384, gold)
  k.bar(bath, [0.817, 1.19, 0.211], [0.817, 1.19, 0.428], 0.028, gold)
  k.cyl(bath, [0.817, 1.17, 0.428], 0.029, 0.07, gold)
  k.cyl(bath, [0.817, 1.84, 0.106], 0.536, 0.072, gold, [right, 0, 0])
  const rim = lights.face('#fff1ca')
  k.cyl(bath, [0.817, 1.84, 0.148], 0.519, 0.018, rim, [right, 0, 0])
  const mirror = canvas(384, 384, (c) => {
    const grad = c.createLinearGradient(0, 0, 384, 300)
    ;['#142737', '#497087', '#7a98a1', '#264550', '#91adb8'].forEach((color, i) =>
      grad.addColorStop(i / 4, color),
    )
    c.fillStyle = grad
    c.fillRect(0, 0, 384, 384)
    c.fillStyle = '#10263160'
    for (let j = 0; j < 7; j++) c.fillRect(j * 71 - 24, 0, 7, 384)
    c.fillRect(0, 219, 384, 8)
    for (let j = 0; j < 180; j++) {
      c.fillStyle = rand() < 0.5 ? '#ffd4978c' : '#90c2ee8c'
      c.fillRect(rand() * 384, 254 + rand() * 111, 3, 2)
    }
  })
  // Reflect the distant skyline in the glass without rendering the apartment twice.
  const glass = picture(mirror)
  glass.onBeforeCompile = (shader) => {
    shader.uniforms.skyline = { value: k.textures.city }
    shader.vertexShader =
      'varying vec3 onGlass;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
      #include <project_vertex>
      onGlass=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
    `,
      )
    shader.fragmentShader =
      'varying vec3 onGlass; uniform sampler2D skyline;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 ray=normalize(onGlass-cameraPosition)*vec3(1.,1.,-1.);
      vec3 pane=onGlass+ray*((-6.-onGlass.z)/min(ray.z,-.05));
      vec2 uv=vec2(atan(ray.x,-ray.z)/2.3,asin(ray.y))+.5;
      uv.x=1.-abs(mod(uv.x,2.)-1.);
      vec3 city=texture2D(skyline,clamp(uv,.01,.99),1.2).rgb;
      float frame=smoothstep(.005,.05,abs(fract(pane.x/.7)-.5));
      float visible=(1.-smoothstep(6.6,7.,abs(pane.x)))*(1.-smoothstep(5.9,6.2,pane.y))*smoothstep(0.,.25,pane.y);
      outgoingLight=mix(outgoingLight*.62,city*frame+outgoingLight*.15,visible*.91);
      #include <opaque_fragment>
    `,
      )
  }
  k.mesh(bath, new T.CircleGeometry(0.49, 48), [0.817, 1.84, 0.16], [1, 1, 1], glass)
  for (const x of [0.142, 1.493]) {
    k.cyl(bath, [x, 1.84, 0.159], 0.039, 0.473, rim)
    for (const s of [-1, 1]) k.cyl(bath, [x, 1.84 + 0.25 * s, 0.159], 0.044, 0.042, gold)
    lights.connect(null, k.halo(bath, [x, 1.84, 0.21], 0.818, '#ffd393'))
  }
  lights.connect(
    k.point(bath, [0.42, 2.17, 1.234], 4.6, 4.59, '#ffe0b0'),
    k.halo(bath, [0.817, 2.28, 0.19], 0.862),
  )
  k.b(bath, [-0.568, 1.468, 0.183], [1.04, 0.05, 0.285], k.wood)
  for (let j = 0; j < 3; j++)
    k.soft(bath, [-0.335, 1.546 + j * 0.085, 0.174], [0.42, 0.089, 0.261], j === 1 ? '#7c9593' : cream)
  p.plant(bath, -0.862, 1.497, 0.164, 0.34)
  for (const [x, y, z, h] of [
    [-0.658, 1.49, 0.202, 0.19],
    [0.292, 0.822, 0.46, 0.174],
    [0.177, 0.822, 0.532, 0.129],
    [1.335, 0.822, 0.502, 0.21],
  ]) {
    k.cyl(bath, [x, y + h / 2, z], 0.05, h, '#512e1a')
    k.cyl(bath, [x, y + h + 0.02, z], 0.027, 0.052, gold)
    if (h > 0.165) {
      k.cyl(bath, [x, y + h + 0.055, z], 0.009, 0.033, gold)
      k.b(bath, [x - 0.017, y + h + 0.072, z], [0.067, 0.011, 0.018], gold)
    }
    k.cyl(bath, [x, y + 0.48 * h, z], 0.051, h * 0.4, cream)
  }
  k.bar(bath, [1.695, 1.482, 1.102], [1.695, 1.482, 2.082], 0.024, gold)
  for (const [z, h] of [
    [1.38, 0.702],
    [1.82, 0.542],
  ]) {
    k.soft(bath, [1.66, 1.51 - h / 2, z], [0.078, h, 0.386], cream)
    for (let j = 0; j < 2; j++)
      k.b(bath, [1.616, 1.58 - h + j * 0.036, z], [0.005, 0.019, 0.37], '#557575')
  }
  return lights
}
