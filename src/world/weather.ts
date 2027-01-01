import * as T from 'three'
import { Kit, light, iron } from './kit'
export function weather(k: Kit) {
  const g = k.staticRoot,
    sky = k.textures.city
  // Project the panorama by angle, then fade its edges into sky and street haze.
  // The camera stays inside the dome even at the far ends of the mezzanine.
  const city = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { skyline: { value: sky } },
    vertexShader: `varying vec3 direction;
    void main(){
      direction=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `varying vec3 direction;
    uniform sampler2D skyline;
    void main(){
      vec3 r=normalize(direction);
      vec2 uv=vec2(atan(r.x,-r.z)/2.30,asin(r.y))+.5;
      uv.x=1.-abs(mod(uv.x,2.)-1.);
      vec3 buildings=texture2D(skyline,clamp(uv,.001,.999)).rgb;
      float edge=smoothstep(.38,.51,abs(uv.y-.5));
      vec3 fog=mix(vec3(.002,.006,.014),vec3(.008,.021,.047),step(.5,uv.y));
      gl_FragColor=vec4(mix(buildings,fog,edge),1.);
      #include <colorspace_fragment>
    }`,
  })
  const dome = new T.Mesh(new T.SphereGeometry(52, 64, 40), city)
  dome.position.y = 2
  k.root.add(dome)
  // Small drops and larger falling runs in glass coordinates, independent of the camera.
  const clock = { value: 0 },
    flash = { value: 0 }
  const rain = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { time: clock, pulse: flash },
    vertexShader: `varying vec2 v;
 void main(){
   vec4 p=vec4(position,1.);
   #ifdef USE_INSTANCING
     p=instanceMatrix*p;
   #endif
   p=modelMatrix*p;
   v=p.xy;
   gl_Position=projectionMatrix*viewMatrix*p;
 }`,
    fragmentShader: `varying vec2 v; uniform float time,pulse;
 float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.103,.167,.251));q+=dot(q,q.yzx+34.12);return fract((q.x+q.y)*q.z);}
 vec2 drop(vec2 uv,float moving){
 vec2 id=floor(uv),p=fract(uv)-.5;
 float r=hash(id);p.x+=.31*sin(41.*r);p.y+=.32*cos(r*63.);
 p.y*=mix(.86,1.9,moving);
 float rad=.035+.086*r;
 float d=length(p);
 float a=1.-smoothstep(rad*.6,rad+.015,d);
 float glint=smoothstep(-.55,.65,(-p.y+.28*p.x)/rad);
 float trace=moving*.36*(1.-smoothstep(.005,.044,abs(p.x)))*smoothstep(0.,.09,p.y)*(1.-smoothstep(.1,.41,p.y));
 return vec2(glint*a+trace,a+trace);
 }
 void main(){
 vec2 q=v*vec2(5.,1.5);float n=hash(vec2(floor(q.x),5.));
 q.y+=time*(.14+n*.47)+.13*sin(time*2.7+n*90.);
 q.x+=.04*sin(v.y*9.+n*9.);
 vec2 d=drop(v*14.,0.)*.74+drop(q,1.)*.98;
 float glow=pow(max(0.,1.-abs(v.x-3.)*.42),4.)*.045;
 gl_FragColor=vec4(vec3(.29,.61,.88)*(.32+d.x*1.98+pulse),.045+glow+d.y*.45+pulse*.38);
 }`,
  })
  k.plane(g, [0, 3.18, -6.01], 14, 6.36, rain)
  for (let i = 0; i <= 20; i++)
    k.b(g, [-7 + i * 0.7, 3.22, -6], [i % 4 ? 0.045 : 0.126, 6.44, 0.14], iron)
  ;[0.13, 1.09, 2.65, 3.13, 4.64, 6.21].forEach((y, j) =>
    k.b(g, [0, y, -6], [14, j % 3 ? 0.062 : 0.14, 0.16], iron),
  )
  const count = 1500,
    points = new Float32Array(6 * count)
  for (let i = 0; i < count; i++) {
    let x = Math.random() * 29 - 14.5,
      y = Math.random() * 16 - 6,
      z = -6.08 - Math.random() * 7
    points.set([x, y, z, x + 0.015, y + 0.17, z], 6 * i)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(points, 3))
  const lines = new T.LineSegments(
    geo,
    new T.LineBasicMaterial({ color: 0xb2d6fc, opacity: 0.22, transparent: true, depthWrite: false }),
  )
  k.root.add(lines)
  const dust = new Float32Array(500 * 3)
  for (let i = 0; i < dust.length; i++)
    dust[i] = i % 3 === 1 ? 0.3 + Math.random() * 4 : Math.random() * 12 - 6
  const dustGeo = new T.BufferGeometry()
  dustGeo.setAttribute('position', new T.BufferAttribute(dust, 3))
  const dustMotes = new T.Points(
    dustGeo,
    new T.PointsMaterial({
      color: 0xffd295,
      size: 0.021,
      map: k.glow,
      depthWrite: false,
      blending: T.AdditiveBlending,
      transparent: true,
      opacity: 0.45,
    }),
  )
  k.root.add(dustMotes)
  const wash = k.point(g, [0, 3.1, -6.4], 21, 10, '#499dff')
  const beacons = light('#ff5445')
  for (let i = 0; i < 7; i++)
    k.oval(g, [-12 + i * 5, 0.5 + Math.sin(i * 168) * 2, -24], [0.039, 0.04, 0.04], beacons)
  let next = 35 + Math.random() * 42
  return (elapsed: number, still: boolean, lightning: boolean) => {
    if (still) {
      lines.visible = false
      wash.intensity = 21
      flash.value = 0
      return
    }
    dustMotes.position.set(
      0.15 * Math.cos(elapsed * 0.25),
      0.04 * Math.sin(elapsed * 0.31),
      0.14 * Math.sin(elapsed * 0.25),
    )
    lines.visible = true
    clock.value = elapsed
    lines.position.y = 2 - ((elapsed * 4.8) % 4)
    if (elapsed > next + 1.45) next = elapsed + 48 + Math.random() * 70
    const value = lightning && elapsed > next ? Math.sin(((elapsed - next) / 1.45) * Math.PI) ** 4 : 0
    flash.value = value * 0.57
    wash.intensity = 21 + value * 48
    beacons.color
      .setScalar(0.08 + Math.pow(Math.max(0, Math.sin(elapsed * 2)), 9))
      .multiply(new T.Color('#ff3014'))
  }
}
