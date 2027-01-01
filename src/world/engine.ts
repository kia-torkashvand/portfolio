import * as T from 'three'
import { Kit, localLights, vec, type V } from './kit'
import { volume } from './book'
import { apartment } from './apartment'
import {
  drawerBase,
  drawerPitch,
  awardShot,
  focusShot,
  shelfHeight,
  exits,
  notes,
  boardShot,
  start,
  stops,
  walk,
  type Shot,
} from './layout'
import { sound } from '../audio/sound'
import { portrait, skills, places, type Place } from '../content/profile'
export type World = Awaited<ReturnType<typeof loadWorld>>
export const preferences = {
  quality: localStorage.quality || 'auto',
  motion: localStorage.motion
    ? localStorage.motion === 'true'
    : !matchMedia('(prefers-reduced-motion: reduce)').matches,
  lightning: localStorage.flash !== 'false',
  speed: Number(localStorage.speed || 1),
}
export async function loadWorld(
  canvas: HTMLCanvasElement,
  progress: (p: number) => void,
  previews: HTMLImageElement[],
) {
  performance.mark('scene-start')
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: !matchMedia('(pointer:coarse)').matches && preferences.quality !== 'low',
    alpha: false,
    powerPreference: 'high-performance',
  })
  const camera = new T.PerspectiveCamera(63, 1, 0.035, 86),
    scene = new T.Scene(),
    loader = new T.TextureLoader()
  scene.background = new T.Color('#0b1e32')
  scene.fog = new T.FogExp2('#1b2736', 0.035)
  const textures: Record<string, T.Texture> = {}
  let loaded = 0
  await Promise.all(
    Object.entries({
      portrait,
      room: 'apartment',
      city: 'tehran',
      crossing: 'crossing',
      brick: 'brick_wall_02',
      wood: 'wood_table_001',
      floor: 'wood_floor_deck',
      stone: 'dark_wood',
    }).map(async ([id, path]) => {
      const map = await loader.loadAsync(id === 'portrait' ? path : './media/' + path + '.webp')
      map.colorSpace = T.SRGBColorSpace
      map.anisotropy = 4
      map.wrapS = map.wrapT = T.RepeatWrapping
      if (id === 'floor') map.repeat.set(4, 4)
      if (id === 'brick') map.repeat.set(5, 2.4)
      textures[id] = map
      progress(20 + ++loaded * 5)
    }),
  )
  await Promise.allSettled(
    previews.slice(0, 2).map(async (img, i) => {
      await img.decode()
      textures['site' + i] = new T.Texture(img)
    }),
  )
  performance.mark('textures-ready')
  const kit = new Kit(textures),
    model = apartment(kit),
    book = volume(kit)
  scene.add(kit.root)
  localLights(scene)
  const fit = () => {
    camera.aspect = innerWidth / innerHeight
    camera.fov = camera.aspect < 0.85 ? 76 : 63
    camera.updateProjectionMatrix()
  }
  let budget = innerWidth < 800 ? 720000 : 1250000
  function resize() {
    fit()
    const pixels =
      ({ low: 575000, medium: 1280000, high: 2850000 } as Record<string, number>)[
        preferences.quality
      ] || budget
    renderer.setPixelRatio(
      Math.max(
        0.38,
        Math.min(devicePixelRatio > 1 ? 1.55 : 1.16, Math.sqrt(pixels / (innerWidth * innerHeight))),
      ),
    )
    renderer.setSize(innerWidth, innerHeight, false)
  }
  resize()
  function set(shot: Shot) {
    camera.position.set(...shot.pos)
    camera.lookAt(...shot.look)
  }
  set(start)
  camera.rotation.order = 'YXZ'
  progress(72)
  performance.mark('model-ready')
  await renderer.compileAsync(scene, camera)
  performance.mark('program-ready')
  progress(90)
  // Upload buffers before entry, including assets behind the starting camera.
  const all: T.Object3D[] = []
  scene.traverse((o) => {
    if (o.frustumCulled) {
      o.frustumCulled = false
      all.push(o)
    }
  })
  const hidden: T.Object3D[] = []
  scene.traverse((o) => {
    if (!o.visible) {
      hidden.push(o)
      o.visible = true
    }
  })
  renderer.render(scene, camera)
  hidden.forEach((o) => (o.visible = false))
  all.forEach((o) => (o.frustumCulled = true))
  performance.mark('scene-ready')
  const counts = ['scene-start', 'textures-ready', 'model-ready', 'program-ready', 'scene-ready'].map(
    (m) => performance.getEntriesByName(m)[0].startTime,
  )
  const times = counts.slice(1).map((t, i) => Math.round(t - counts[i]))
  let active = false,
    paused = false,
    frame = 0,
    last = 0,
    elapsed = 0,
    nextStep = 0,
    autoFrames = 0,
    frameSum = 0,
    lastSound = -1,
    lastKeys = -1
  let here: Place | null = null,
    open = false,
    archive = -1,
    focus = '',
    intro = false,
    editing = false,
    free: V = start.pos
  let flight: null | {
    zoomFrom: number
    zoomTo: number
    from: T.Vector3
    to: T.Vector3
    q1: T.Quaternion
    q2: T.Quaternion
    begin: number
    ms: number
    done?: () => void
    via?: V
  } = null
  const held = new Set<string>(),
    pad = { x: 0, y: 0 },
    markers = new Map<Place, HTMLElement>()
  const temp = new T.Vector3(),
    velocity = new T.Vector3(),
    easing = (t: number) => t * t * (3 - 2 * t)
  const trace = new T.Raycaster(),
    center = new T.Vector2()
  let introBegin = 0,
    doneIntro = () => {}
  const points = places.map((id) => ({ id, p: vec(stops[id].pin) }))
  function move(shot: Shot, ms = 940, done?: () => void, via?: V) {
    const from = camera.position.clone(),
      q1 = camera.quaternion.clone()
    set(shot)
    flight = {
      zoomFrom: camera.zoom,
      zoomTo: shot.zoom ?? 1,
      from,
      to: camera.position.clone(),
      q1,
      q2: camera.quaternion.clone(),
      begin: elapsed * 1000,
      ms: preferences.motion ? ms : 1,
      done,
      via,
    }
    camera.position.copy(from)
    camera.quaternion.copy(q1)
  }
  function finishIntro() {
    intro = false
    set(start)
    free = start.pos
    doneIntro()
  }
  function fadeTravel() {
    canvas.animate(
      [{ opacity: 1 }, { opacity: 0, offset: 0.22 }, { opacity: 0, offset: 0.77 }, { opacity: 1 }],
      { duration: 510 },
    )
  }
  function locate(id: Place | null, ms = 1020, done?: () => void) {
    model.desk.board.focus(-1)
    const dest = focusShot(id)
    book.select('')
    const old = here
    open = id === 'secret'
    here = id
    archive = -1
    editing = false
    const fromUpper = camera.position.y > 3.5,
      toUpper = dest.pos[1] > 3.5
    const far = fromUpper !== toUpper || id === 'secret' || old === 'secret'
    const differentSide = camera.position.x * dest.pos[0] < -4 || camera.position.z * dest.pos[2] < -4
    if (far && preferences.motion) {
      fadeTravel()
      move(dest, 350, done)
    } else
      move(
        dest,
        ms,
        done,
        differentSide ? [0, fromUpper ? 4.8 : 1.63, fromUpper ? 3.76 : -0.55] : undefined,
      )
    free = (id && exits[id]) || [dest.pos[0], toUpper ? 4.72 : 1.62, dest.pos[2]]
  }
  function leave() {
    model.desk.board.focus(-1)
    book.select('')
    archive = -1
    editing = false
    if (here) {
      if (here === 'secret') {
        open = false
        if (preferences.motion) fadeTravel()
        free = exits.secret!
        move({ pos: free, look: stops.library.look }, 350)
      } else move({ pos: free, look: stops[here].look }, 530)
    }
    here = null
    focus = ''
  }
  function look(dx: number, dy: number) {
    if (paused || intro || here || flight || !active || !Number.isFinite(dx + dy)) return
    camera.rotation.y -= dx * 0.003 * preferences.speed
    camera.rotation.x = T.MathUtils.clamp(
      camera.rotation.x - dy * 0.003 * preferences.speed,
      -1.45,
      1.45,
    )
  }
  function clear() {
    held.clear()
    pad.x = pad.y = 0
    velocity.set(0, 0, 0)
  }
  function updatePlayer(dt: number) {
    const turn = Number(held.has('ArrowRight')) - Number(held.has('ArrowLeft')),
      tilt = Number(held.has('ArrowDown')) - Number(held.has('ArrowUp'))
    if (turn || tilt) look(turn * dt * 562, tilt * dt * 423)
    const x = Number(held.has('KeyD')) - Number(held.has('KeyA')) + pad.x,
      z = Number(held.has('KeyS')) - Number(held.has('KeyW')) + pad.y
    const speed = held.has('ShiftLeft') ? 4.32 : 2.55,
      yaw = camera.rotation.y
    temp
      .set(x * Math.cos(yaw) + z * Math.sin(yaw), 0, z * Math.cos(yaw) - x * Math.sin(yaw))
      .clampLength(0, 1)
      .multiplyScalar(speed)
    velocity.lerp(temp, 1 - Math.exp(-dt * 14))
    if (velocity.lengthSq() > 0.0003) {
      const a = walk(free[0] + velocity.x * dt, free[2], free, open)
      free = walk(a[0], a[2] + velocity.z * dt, a, open)
      if (nextStep < elapsed) {
        nextStep = elapsed + 1.14 / speed
        sound.note(83 + Math.random() * 26, 0.118, 0.045)
      }
    }
    camera.position.set(...free)
    if (preferences.motion)
      camera.position.y += Math.sin(elapsed * speed * 6) * velocity.length() * 0.004
  }
  function project() {
    camera.updateMatrixWorld()
    let best = 0.247
    focus = ''
    for (const { id, p } of points) {
      const marker = markers.get(id)
      if (!marker) continue
      const upper = p.y > 3.6,
        d = camera.position.distanceTo(p)
      temp.copy(p).project(camera)
      const visible =
        !here &&
        !intro &&
        !flight &&
        d < 9 &&
        upper === camera.position.y > 3.73 &&
        (id !== 'secret' || open) &&
        (id !== 'library' || !open) &&
        temp.z < 1 &&
        temp.z > 0 &&
        Math.abs(temp.x) < 0.958 &&
        Math.abs(temp.y) < 0.784
      if (marker.hidden === visible) marker.hidden = !visible
      if (!visible) continue
      marker.style.transform =
        'translate3d(' +
        Math.round(((temp.x + 1) * innerWidth) / 2) +
        'px,' +
        Math.round(((1 - temp.y) * innerHeight) / 2) +
        'px,0) translate(-50%,-50%)'
      const delta = Math.hypot(temp.x * camera.aspect, temp.y)
      if (delta < best) {
        focus = id
        best = delta
      }
    }
    for (const [id, el] of markers) el.classList.toggle('aim', id === focus)
  }
  const pianoMatrix = new T.Matrix4(),
    keyPosition = new T.Vector3(),
    keyRotation = new T.Quaternion(),
    keyScale = new T.Vector3(),
    axis = new T.Vector3(1, 0, 0)
  const resting = Array.from({ length: model.piano.count }, (_, i) => {
    const mat = new T.Matrix4()
    model.piano.getMatrixAt(i, mat)
    return mat
  })
  function playKey(n: number, down: boolean) {
    if (!resting[n]) return
    resting[n].decompose(keyPosition, keyRotation, keyScale)
    const white = keyPosition.y < 0.76
    if (down) {
      const angle = white ? 0.063 : 0.089
      keyPosition.y -= Math.sin(angle) * keyScale.z * 0.5
      keyRotation.setFromAxisAngle(axis, angle)
    }
    model.piano.setMatrixAt(n, pianoMatrix.compose(keyPosition, keyRotation, keyScale))
    model.piano.setColorAt(
      n,
      new T.Color(down ? (white ? '#ffbc58' : '#bc7946') : white ? '#fff6dd' : '#0a0c0f'),
    )
    model.piano.instanceColor!.needsUpdate = true
    model.piano.instanceMatrix.needsUpdate = true
  }
  const stats = {
    angles: [0, 0],
    pose: [0, 0, 0],
    setup: times,
    frames: [] as number[],
    calls: 0,
    triangles: 0,
    textures: 0,
    ratio: 1,
  }
  function tick(now: number) {
    if (!active || paused || document.hidden) return
    if (document.querySelector('.cinema')) {
      model.tv.draw(now)
      frame = requestAnimationFrame(tick)
      last = 0
      return
    }
    const gap = now - last,
      dt = last ? Math.min(0.1, gap / 1000) : 0.016
    last = now
    elapsed += dt
    if (intro) {
      const f = T.MathUtils.clamp((elapsed * 1000 - introBegin) / 7600, 0, 1),
        u = easing(f)
      // One continuous dolly from the glass back to the entrance.
      set({
        pos: [-1.48 + u, 2.38 - 0.8 * u, -5.18 + 7.37 * u],
        look: [0.5 + 3.6 * Math.sin(u * Math.PI), 1.53 + 0.66 * (1 - u), -10 + 5.2 * u],
      })
      if (f >= 1) finishIntro()
    } else if (flight) {
      const f = flight,
        u = easing(T.MathUtils.clamp((elapsed * 1000 - f.begin) / f.ms, 0, 1))
      if (f.via)
        camera.position
          .copy(f.from)
          .multiplyScalar((1 - u) ** 2)
          .addScaledVector(temp.set(...f.via), 2 * u * (1 - u))
          .addScaledVector(f.to, u * u)
      else camera.position.lerpVectors(f.from, f.to, u)
      camera.quaternion.slerpQuaternions(f.q1, f.q2, u)
      const zoom = T.MathUtils.lerp(f.zoomFrom, f.zoomTo, u)
      if (camera.zoom !== zoom) {
        camera.zoom = zoom
        camera.updateProjectionMatrix()
      }
      if (u >= 1) {
        flight = null
        f.done?.()
      }
    } else if (!here) updatePlayer(dt)
    model.desk.radio.g.visible = open
    if (open) model.desk.radio.celebrate(now, preferences.motion)
    model.rain(elapsed, !preferences.motion, preferences.lightning)
    model.food.update(dt, elapsed, preferences.motion, here === 'kitchen')
    model.tv.draw(now)
    if (now - lastKeys > 50 && (here === 'desk' || now - lastKeys > 180)) {
      model.desk.update(now, preferences.motion)
      if (here === 'desk') model.desk.refresh(stats)
      lastKeys = now
    }
    model.desk.board.update(dt, preferences.motion)
    model.writer.update(now, preferences.motion)
    book.update(now, preferences.motion)
    model.desk.shelf.position.y = T.MathUtils.lerp(
      model.desk.shelf.position.y,
      open ? -3.3 : 0,
      preferences.motion ? Math.min(1, dt * 6) : 1,
    )
    model.desk.drawer.forEach(
      (m, i) =>
        (m.position.z = T.MathUtils.lerp(m.position.z, i === archive ? 0.46 : 0, Math.min(1, dt * 7))),
    )
    if (elapsed - lastSound > 0.12) {
      sound.spatial(camera.position.x, camera.position.z, camera.rotation.y)
      lastSound = elapsed
    }
    project()
    kit.cull(camera)
    renderer.render(scene, camera)
    camera.position.toArray(stats.pose)
    stats.angles[0] = camera.rotation.y
    stats.angles[1] = camera.rotation.x
    stats.calls = renderer.info.render.calls
    stats.triangles = renderer.info.render.triangles
    stats.textures = renderer.info.memory.textures
    stats.ratio = renderer.getPixelRatio()
    if (gap > 0 && gap < 500) {
      stats.frames.push(gap)
      if (stats.frames.length > 240) stats.frames.shift()
      if (preferences.quality === 'auto') {
        frameSum += gap
        if (++autoFrames >= 55) {
          const avg = frameSum / autoFrames,
            old = budget
          if (avg > 18.6) budget = Math.max(365000, Math.round(budget * 0.74))
          else if (avg < 14.2 && budget < 1150000) budget = Math.min(1250000, budget + 125000)
          if (budget !== old) resize()
          frameSum = autoFrames = 0
        }
      }
    }
    frame = requestAnimationFrame(tick)
  }
  function run() {
    cancelAnimationFrame(frame)
    last = 0
    if (active && !paused && !document.hidden) frame = requestAnimationFrame(tick)
  }
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', () => {
    clear()
    run()
  })
  window.addEventListener('blur', clear)
  const rightWall = new T.Plane(new T.Vector3(-1, 0, 0), 6.75),
    leftWall = new T.Plane(new T.Vector3(1, 0, 0), 6.5)
  const titles = skills.flatMap((s) => s[2].split(', '))
  function pick(x: number, y: number) {
    center.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2)
    trace.setFromCamera(center, camera)
    if (here === 'library' && trace.ray.intersectPlane(leftWall, temp)) {
      const row = Math.floor((temp.y - 0.14) / 0.414) - 3
      const x = -temp.z - 3.62 + 1.82,
        col = Math.floor(x / 1.254)
      const n = Math.floor((x - col * 1.254) / 0.117)
      if (col >= 0 && col < 3 && n >= 0 && n < 4 && row >= 0 && row < 2) {
        const title = titles[row * 12 + col * 4 + n]
        if (title) return { kind: 'book', title }
      }
    }
    if (here === 'board' && trace.ray.intersectPlane(rightWall, temp)) {
      const i = notes.findIndex(([u, v, w, h, a]) => {
        const x = temp.z + 3.35 - u,
          y = temp.y - 1.64 - v
        return (
          Math.abs(x * Math.cos(a) + y * Math.sin(a)) < w / 2 &&
          Math.abs(y * Math.cos(a) - x * Math.sin(a)) < h / 2
        )
      })
      if (i >= 0) return { kind: 'evidence', index: i }
    }
    if (
      here === 'archive' &&
      trace.ray.intersectPlane(new T.Plane(new T.Vector3(-1, 0, 0), 6.28), temp)
    ) {
      const i = Math.floor((temp.y - drawerBase) / drawerPitch)
      if (i >= 0 && i < model.desk.drawer.length && Math.abs(temp.z + 1.11) < 0.508)
        return { kind: 'drawer', index: i }
    }
    if (here === 'secret') {
      const r = model.desk.radio,
        uv = trace.intersectObject(r.display)[0]?.uv
      if (uv && r.tile(uv) >= 0) return { kind: 'signal', index: r.tile(uv) }
    }
    if (here === 'desk') {
      if (trace.intersectObject(model.desk.primary).length) return { kind: 'projects' } as const
      if (trace.intersectObject(model.desk.secondary).length) return { kind: 'dashboard' } as const
      const hit = trace.intersectObject(model.desk.keys)[0]
      if (hit) return model.desk.indices[hit.instanceId!]
    }
    if (
      here === 'awards' &&
      trace.ray.intersectPlane(new T.Plane(new T.Vector3(0, 0, -1), 6.49), temp)
    ) {
      const index = Math.floor((shelfHeight(0) + 0.755 - temp.y) / 0.813)
      if (index >= 0 && index <= 2 && Math.abs(temp.x + 2.02) < 0.54) return { kind: 'award', index }
    }
    if (here === 'contact') {
      const { rims, letters, space } = model.writer.keys
      const hit = trace.intersectObject(rims)[0]
      if (hit?.instanceId != null) return { kind: 'type', key: letters[hit.instanceId] }
      if (trace.intersectObject(space, true).length) return { kind: 'type', key: ' ' }
    }
    if (here === 'piano') {
      const hit = trace.intersectObject(model.piano)[0]
      if (hit) return hit.instanceId
    }
  }
  return {
    book: book.select,
    playKey,
    model,
    stats,
    held,
    pad,
    markers,
    look,
    locate,
    leave,
    pick,
    clear,
    resize,
    get motion() {
      return preferences.motion
    },
    get focus() {
      return focus
    },
    get here() {
      return here
    },
    get busy() {
      return !!flight
    },
    get intro() {
      return intro
    },
    drawer(i: number) {
      archive = i
    },
    award(i: number) {
      move(awardShot(i), 615)
    },
    board(i: number) {
      const dest = boardShot(i),
        p = camera.position
      const follow = i >= 0 && p.x > 5.1
      model.desk.board.focus(i)
      move(
        dest,
        follow ? 760 : 700,
        undefined,
        follow
          ? [
              Math.min(p.x, dest.pos[0]) - 0.284,
              (p.y + dest.pos[1]) / 2 - 0.087,
              (p.z + dest.pos[2]) / 2,
            ]
          : undefined,
      )
    },
    lounge(view: number) {
      const mobile = innerWidth <= 750 && innerHeight > innerWidth
      const shot: Shot =
        view === 1
          ? mobile
            ? { pos: [5.325, 1.392, 0.055], look: [6.5, 0.396, 0.055] }
            : { pos: [5.489, 1.135, 0.369], look: [6.5, 0.875, 0.369] }
          : mobile
            ? { pos: [3.532, 1.219, 1.149], look: [3.673, 0.446, 1.149] }
            : { pos: [3.47, 1.066, 1.399], look: [3.99, 0.533, 1.399] }
      move(shot, 725)
    },
    pianoView(close: boolean) {
      const phone = innerWidth <= 750 && innerHeight > innerWidth
      const target: Shot = phone
        ? { pos: [-3.45, 1.608, -3.132], look: [-3.45, 0, -3.245], zoom: 0.714 }
        : { pos: [-3.215, 1.489, -2.986], look: [-3.215, 0.745, -3.542], zoom: 1.097 }
      move(close ? target : focusShot('piano'), 580)
    },
    monitor(laptop: boolean, done: () => void) {
      if (here !== 'desk') return
      const screen = laptop ? model.desk.secondary : model.desk.primary
      const center = screen.getWorldPosition(new T.Vector3())
      const normal = screen.getWorldDirection(new T.Vector3())
      const height = Math.max(screen.scale.y / 0.74, screen.scale.x / (camera.aspect * 0.92))
      const eye = center
        .clone()
        .addScaledVector(normal, height / (2 * Math.tan((camera.fov * Math.PI) / 360)))
      move({ pos: eye.toArray() as V, look: center.toArray() as V }, 490, done)
    },
    edit(on: boolean) {
      editing = on
      if (here === 'desk')
        move(editing ? { pos: [2.4, 1.4, -3.54], look: [2.4, 1.133, -4.7] } : focusShot('desk'), 410)
    },
    start(skip: boolean, done: () => void) {
      book.select('')
      active = true
      paused = false
      here = null
      flight = null
      camera.zoom = 1
      camera.updateProjectionMatrix()
      open = false
      intro = true

      introBegin = elapsed * 1000
      doneIntro = done
      if (skip || !preferences.motion) finishIntro()
      run()
    },
    skip: finishIntro,
    stop() {
      active = false
      intro = false
      clear()
      run()
    },
    pause(val: boolean) {
      paused = val
      clear()
      run()
    },
  }
}
