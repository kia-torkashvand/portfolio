import { projects, type Place } from '../content/profile'
import type { V } from './kit'
export type Shot = { pos: V; look: V; zoom?: number }
export type Stop = Shot & { pin: V }
// The case stays the same height as projects are added.
export const drawerPitch = 1.44 / projects.length
export const drawerBase = 0.077
export const start: Shot = { pos: [-0.48, 1.58, 2.19], look: [0.5, 1.53, -4.8] }
export const stops: Record<Place, Stop> = {
  board: { pos: [4.06, 1.65, -3.35], look: [6.83, 1.66, -3.35], pin: [6.78, 1.86, -3.35] },
  desk: { pos: [2.847, 1.613, -3.193], look: [2.847, 1.136, -4.68], pin: [2.54, 1.39, -4.57] },
  archive: { pos: [4.643, 1.267, -0.671], look: [6.66, 0.583, -0.671], pin: [6.3, 1.23, -1.14] },
  library: { pos: [-3.785, 1.603, -4.39], look: [-6.55, 1.6, -4.39], pin: [-6.25, 1.58, -3.6] },
  piano: { pos: [-3.136, 1.702, -2.066], look: [-2.969, 0.916, -3.95], pin: [-3.45, 1.14, -3.66] },
  tv: { pos: [3.16, 1.48, 2.324], look: [6.83, 1.606, 2.324], pin: [6.62, 1.68, 1.18] },
  kitchen: { pos: [3.383, 2.008, 3.873], look: [3.383, 1.166, 4.68], pin: [3.75, 1.21, 4.82] },
  contact: { pos: [-4.01, 1.705, 5.088], look: [-4.01, 1.18, 6.294], pin: [-3.65, 1.17, 6] },
  awards: { pos: [-2.06, 1.67, 4.42], look: [-2.06, 1.57, 6.7], pin: [-2.06, 1.63, 6.36] },
  bedroom: { pos: [-0.486, 4.85, 3.266], look: [-0.705, 4.2, 6.22], pin: [0.12, 4.47, 5.57] },
  bath: { pos: [5.36, 4.68, 3.52], look: [4.77, 4.35, 6.18], pin: [5.72, 4.54, 6.2] },
  secret: { pos: [-7.685, 1.443, -4.053], look: [-9.37, 1.443, -4.053], pin: [-8.95, 1.1, -3.62] },
}
// Inspection views leave the lower part of a phone screen free for the controls.
export function focusShot(id: Place | null): Shot {
  if (!id) return start
  if (id === 'board') return boardShot(-1)
  if (id === 'awards') return awardShot(-1)
  if (innerWidth > 750 || innerWidth >= innerHeight) return stops[id]
  const aspect = innerWidth / innerHeight
  switch (id) {
    case 'piano':
      return {
        pos: [-3.45, 1.78, -1.93],
        look: [-3.45, 0.126, -3.88],
        zoom: Math.min(0.91, aspect * 1.54),
      }
    case 'library':
      return {
        pos: [-4.617, 1.45, -3.62],
        look: [-6.56, 0.094, -3.62],
        zoom: Math.min(0.61, aspect * 1.017),
      }
    case 'archive':
      return { pos: [4.036, 0.947, -1.11], look: [6.38, -0.984, -1.11], zoom: 0.451 }
    case 'tv':
      return { pos: [3.081, 1.773, 1.22], look: [6.84, -0.04, 1.22], zoom: 0.696 }
    case 'secret': {
      const d = Math.max(1.64, 0.83 / aspect)
      return { pos: [-8.942 + d, 1.443 - d * 0.37, -3.62], look: [-9.4, 1.443 - d * 0.37, -3.62] }
    }
    case 'desk':
      return { pos: [2.48, 1.775, -3.014], look: [2.48, 0.464, -4.56], zoom: 0.647 }
    case 'bedroom':
      return { pos: [0.24, 4.81, 3.205], look: [0.24, 3.18, 6.38], zoom: 0.716 }
    case 'contact':
      return { pos: [-3.65, 1.94, 4.21], look: [-3.65, 0.357, 6.24] }
    case 'kitchen':
      return { pos: [3.73, 2.26, 3.98], look: [3.73, 0.51, 4.41] }
    default:
      return stops[id]
  }
}
// Some inspection shots lean over a chair or instrument. Resume walking in the aisle.
export const exits: Partial<Record<Place, V>> = {
  board: [4.06, 1.62, -3.35],
  archive: [4.77, 1.62, -1.115],
  contact: [-3.65, 1.62, 4.68],
  awards: [-2.06, 1.62, 4.42],
  bedroom: [-0.486, 4.72, 3.42],
  kitchen: [3.73, 1.62, 3.28],
  desk: [2.4, 1.62, -2.23],
  piano: [-3.45, 1.62, -2.19],
  library: [-5.32, 1.62, -3.6],
  secret: [-5.32, 1.62, -3.6],
  tv: [3.12, 1.62, 1.18],
}
export const shelfHeight = (index: number) => 1.822 - index * 0.813
export function awardShot(n: number): Shot {
  const phone = innerWidth <= 750 && innerHeight > innerWidth
  const wide = n < 0
  const d = wide ? (phone ? 4.03 : 2.76) : phone ? 1.86 : 1.08
  const x = -2.02 - (phone ? 0 : Math.min(0.52, d * 0.306))
  const y = (wide ? 1.34 : shelfHeight(n) + 0.316) - (phone ? d * (wide ? 0.233 : 0.267) : 0)
  return { pos: [x, Math.max(0.12, y + 0.061), 6.49 - d], look: [x, y, 6.49] }
}
// Pin order follows the investigation, independent of reading direction.
export const notes = [
  [1.094, 0.379, 0.469, 0.523, -0.078],
  [-0.592, -0.464, 0.52, 0.604, 0.076],
  [-1.105, 0.387, 0.599, 0.469, 0.041],
  [0.631, -0.449, 0.62, 0.467, -0.106],
  [-0.263, 0.498, 0.568, 0.53, -0.057],
  [-1.209, -0.387, 0.431, 0.43, 0.13],
  [0.41, 0.332, 0.546, 0.612, 0.037],
]
export function boardShot(n: number): Shot {
  const mobile = innerWidth < 750 && innerHeight > innerWidth
  const [x, y, w] = notes[n] ?? [0, 0, 3.11]
  const aspect = innerWidth / innerHeight
  const distance = n < 0 ? 2.675 : mobile ? Math.max(1.33, w / (aspect * 1.11)) : 0.98
  const shift = mobile ? 0 : distance * Math.min(0.36, aspect * 0.182)
  const u = -3.35 + x + shift,
    v = 1.64 + y - (mobile ? distance * (n < 0 ? 0.345 : 0.265) : 0)
  return {
    pos: [6.85 - distance, v, u],
    look: [6.85, v, u],
    zoom: mobile && n < 0 ? Math.min(1, 1.165 * aspect) : 1,
  }
}
type Boundary = [number, number, number, number]
// Obstacle bounds already include the player's radius.
const walls: Boundary[] = [
  [-3.24, -1.48, 1.24, 2.32],
  [-5.22, -4.67, -5.58, -4.97],
  [4.36, 4.91, -5.26, -4.66],
  [-4.77, -2.13, -5.83, -2.62],
  [-0.52, 0.67, -5.77, -4.53],
  [0.72, 4.14, -5.43, -3.67],
  [1.86, 2.99, -3.96, -2.54],
  [5.98, 7, -1.89, 2.92],
  [1.42, 2.91, -0.25, 2.67],
  [3.34, 5, -0.04, 2.44],
  [2.01, 5.45, 3.81, 5.53],
  [1.55, 7, 5.85, 7],
  [-5, -1.13, 5.52, 7],
  [-5, -3.2, 4.96, 6.25],
  [-7, -5.28, 3.16, 7],
  [-7, -5.19, -1.1, 3.16],
  [-1.05, 1.05, 6.39, 7],
  [5.66, 7, -5.93, -5.03],
  [-6.85, -5.66, -5.97, -5.29],
]
const upper: Boundary[] = [
  [-1.13, 1.66, 4.27, 7],
  [-2.16, -1.1, 5.76, 7],
  [1.64, 3.0, 5.76, 7],
  [-3.6, -1.88, 6.0, 7],
  [3.09, 3.57, 4.67, 7],
  [4.05, 6.84, 5.57, 7],
]
export function walk(x: number, z: number, old: V, open: boolean): V {
  const [px, py, pz] = old,
    up = py > 4.55 && pz >= 3.17
  const blocked = () => old
  if (x > 6.68 || z > 6.67 || z < -5.73 || x < -9.15) return blocked()
  if (up && z < 3.17 && x > -5.45) return blocked()
  if (z >= 3.17 && up) {
    if (x < -6.68 || upper.some(([a, b, c, d]) => x > a && x < b && z > c && z < d)) return blocked()
    return [x, 4.72, z]
  }
  if (x < -5.45 && x > -6.68 && z >= -1.3 && z < 3.26) {
    if (px > -5.45 && z > -1.08) return blocked()
    return [x, 1.62 + Math.min(3.1, ((z + 1.3) * 3.1) / 4.47), z]
  }
  if (py > 1.9 && pz < 3.17) return blocked()
  if (x < -6.2 && !(open && z < -3.04 && z > -4.19)) return blocked()
  if (walls.some(([a, b, c, d]) => x > a && x < b && z > c && z < d)) return blocked()
  return [x, 1.62, z]
}
