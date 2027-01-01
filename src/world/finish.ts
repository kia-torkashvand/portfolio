import * as T from 'three'
import { Kit, rand, gold, walnut, cream, black, iron, type V } from './kit'
import { Circuit, Props, bulb } from './props'
// Project the city onto the varnish along a reflected view ray. Grain breaks up the
// reflected lights without a second scene render or a full-resolution reflection target.
export function varnish(map: T.Texture, city: T.Texture) {
  const mat = new T.MeshPhongMaterial({
    map,
    color: '#96765a',
    bumpMap: map,
    bumpScale: 0.08,
    specular: '#68402b',
    shininess: 41,
  })
  mat.onBeforeCompile = (s) => {
    s.uniforms.skyline = { value: city }
    s.vertexShader =
      'varying vec3 roomPos;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
 #include <project_vertex>
 roomPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`,
      )
    s.fragmentShader =
      'varying vec3 roomPos; uniform sampler2D skyline;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
 vec3 ray=normalize(roomPos-cameraPosition);
 ray.y*=-1.;
 float grain=texture2D(map,vMapUv).r;
 float graze=pow(1.-max(0.,ray.y),2.);
 if(ray.z<-.05){
 vec3 glass=roomPos+ray*((-6.-roomPos.z)/ray.z);
 float mask=(1.-smoothstep(6.80,7.,abs(glass.x)))*(1.-smoothstep(5.9,6.25,glass.y));
 float pane=smoothstep(.01,.11,abs(fract(glass.x/.7)-.5));
 vec3 dir=normalize(roomPos+ray*52.-vec3(0.,2.,0.));
 vec2 uv=vec2(atan(dir.x,-dir.z)/2.30,asin(dir.y))+.5;
 uv+=vec2(.029,.24)*(grain-.084);
 uv.x=1.-abs(mod(uv.x,2.)-1.);
 uv.y=clamp(uv.y,.01,.99);
 vec3 glints=texture2D(skyline,uv,1.).rgb;
 outgoingLight+=mask*graze*(.17+pane*.7)*glints*clamp(grain*8.,.2,1.);
 }
 vec2 p=roomPos.xz;
 float bounce=exp(-length((p-vec2(1.3,-3.98))*vec2(2.,.65)))+exp(-length((p-vec2(-4.72,-3.78))*vec2(2.3,.47)))+exp(-length((p-vec2(5.7,-3.5))*vec2(1.,1.3)));
 outgoingLight+=vec3(.95,.31,.043)*bounce*(.085+grain*1.86);
 #include <opaque_fragment>`,
      )
  }
  return mat
}
function curtain(k: Kit, x: number, width: number) {
  const geo = new T.PlaneGeometry(width, 6.12, 64, 16),
    pos = geo.getAttribute('position')
  for (let j = 0; j < pos.count; j++) {
    const u = pos.getX(j) / width,
      y = pos.getY(j)
    pos.setXYZ(
      j,
      u * width * (1 - 0.18 * Math.sin(y + 0.9)),
      y + Math.cos(26 * u) * 0.032,
      0.13 * Math.sin(u * 35 + y * 0.15),
    )
  }
  geo.computeVertexNormals()
  k.mesh(
    k.staticRoot,
    geo,
    [x, 3.1, -5.74],
    [1, 1, 1],
    new T.MeshPhongMaterial({ color: '#3a3436', specular: '#57453a', side: T.DoubleSide }),
  )
}
export function dress(k: Kit, p: Props, bedroom: Circuit) {
  const g = k.staticRoot
  curtain(k, 6.39, 1.26)
  curtain(k, -6.05, 1.32)
  for (const [x, y, z] of [
    [-4.92, 1.79, -5.23],
    [4.64, 2.14, -4.94],
    [1.54, 2.14, 5.96],
    [-4.33, 4.84, 4.48],
  ]) {
    const base = y > 3.1 ? 3.1 : 0
    k.shade(g, x, z, 0.8, 0.7, base + 0.014)
    k.cyl(g, [x, base + 0.045, z], 0.22, 0.069, iron)
    k.cyl(g, [x, (y + base) / 2, z], 0.024, y - base, gold)
    k.mesh(
      g,
      new T.CylinderGeometry(0.172, 0.32, 0.393, 24),
      [x, y, z],
      [1, 1, 1],
      base ? bedroom.face('#ffb565') : new T.MeshBasicMaterial({ color: '#ffb565' }),
    )
    k.cyl(g, [x, y - 0.2, z], 0.304, 0.018, base ? bedroom.face('#fff0bd') : bulb)
    for (const i of [-1, 1]) k.cyl(g, [x, y + i * 0.195, z], i < 0 ? 0.32 : 0.178, 0.019, gold)
    const glow = k.halo(g, [x, y + 0.11, z + 0.24], 1.88, '#ff9b36')
    if (base) bedroom.connect(null, glow)
  }
  const desk = k.group([2.4, 0, -4.62])
  for (let i = 0; i < 3; i++)
    k.b(desk, [-0.854, 0.813 + 0.003 * i, 0.392], [0.215, 0.002, 0.281], cream, [
      0,
      -0.18 + i * 0.19,
      0,
    ])
  k.bar(desk, [-0.98, 0.835, 0.34], [-0.827, 0.835, 0.39], 0.009, gold)
  k.cyl(desk, [-0.747, 0.91, -0.11], 0.063, 0.2, walnut)
  for (let i = 0; i < 8; i++)
    k.bar(
      desk,
      [-0.747, 0.879, -0.11],
      [-0.818 + 0.14 * rand(), 1.054 + rand() * 0.134, -0.14 + rand() * 0.063],
      0.009,
      i % 2 ? gold : black,
    )
  for (let i = 0; i < 4; i++) {
    const x = 0.15 + i * 0.1
    const curve = new T.CatmullRomCurve3([
      new T.Vector3(x - 0.328, 0.998, -0.32),
      new T.Vector3(x - 0.188, 0.825, -0.415),
      new T.Vector3(x + 0.05, 0.77, -0.61),
      new T.Vector3(x - 0.11, 0.12, -0.46),
      new T.Vector3(x + 0.42, 0.04, -0.43),
      new T.Vector3(0.52, 0.056, -0.13),
    ])
    k.mesh(desk, new T.TubeGeometry(curve, 18, 0.008, 6), [0, 0, 0], [1, 1, 1], black)
  }
  const chairShade: V = [2.4, 0.016, -3.31]
  k.shade(g, chairShade[0], chairShade[2], 1.21, 1.2)
  for (const x of [1.28, 3.52]) k.shade(g, x, -4.61, 0.85, 1.037)
  // A handful of domestic details in the less visited corners.
  p.plant(g, -5.4, 3.1, 5.68, 1.3)
  const wall = k.group([-5.42, 4.53, 6.74], Math.PI)
  p.frame(wall, 0, 0, 0.015, 1.552, 1.015, k.textures.city)
  const sign = k.group([-6.81, 3.9, -3.54], Math.PI / 2)
  p.frame(sign, 0, 0, 0.1, 2.49, 1.37, k.textures.city)
  p.table(g, -2.37, 1.746, 1.368, 0.63, 0.58)
  p.stack(g, -2.75, 0.595, 1.77, 4)
  p.mug(g, -2.073, 0.591, 1.677)
  p.plant(g, -2.38, 0.598, 1.78, 0.41)
  p.plant(g, 5.942, 0, 3.47, 1.28)
}
