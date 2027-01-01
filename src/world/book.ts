import * as T from 'three'
import { Kit, canvas, picture, gold, walnut, cream } from './kit'
import { fa, skills } from '../content/profile'

// One hinged volume serves the selected spine, keeping page textures reusable.
export function volume(k: Kit) {
  const root = k.group([-6.4, 1.57, -3.62], Math.PI / 2, k.root)
  const book = k.group([0, 0, 0], 0, root),
    cover = k.group([-0.007, 0, 0.066], 0, book)
  const front = canvas(408, 564, () => {}),
    page = canvas(408, 564, () => {})
  const jacket = new T.MeshPhongMaterial({ color: '#322126', shininess: 33 })
  k.b(book, [0.299, 0, 0], [0.626, 0.86, 0.092], cream)
  k.b(book, [0.3, 0, -0.064], [0.672, 0.897, 0.04], jacket)
  k.b(book, [-0.018, 0, 0.006], [0.067, 0.911, 0.185], walnut)
  for (const side of [-1, 1]) k.b(book, [-0.018, side * 0.341, 0.008], [0.073, 0.028, 0.201], gold)
  k.b(cover, [0.317, 0, 0.017], [0.652, 0.897, 0.033], jacket)
  k.plane(cover, [0.317, 0, 0.035], 0.64, 0.877, picture(front))
  k.plane(cover, [0.317, 0, -0.001], 0.612, 0.861, picture(front), [0, Math.PI, 0])
  k.plane(book, [0.302, 0, 0.048], 0.597, 0.844, picture(page))
  root.visible = false
  k.batch(cover)
  k.batch(book)
  let start = 0
  function select(skill: string) {
    root.visible = !!skill
    if (!skill) return
    start = performance.now()
    const id = skills.findIndex((s) => s[2].split(', ').includes(skill))
    const c = front.image.getContext('2d') as CanvasRenderingContext2D
    c.fillStyle = '#28303b'
    c.fillRect(0, 0, 408, 564)
    c.strokeStyle = '#edca88'
    c.lineWidth = 2
    for (const x of [16, 25]) c.strokeRect(x, x, 408 - 2 * x, 564 - 2 * x)
    c.fillStyle = '#edca88'
    c.textAlign = 'center'
    c.font = 'bold 22px Georgia'
    c.fillText('A   /   T', 204, 112)
    c.font = '42px Georgia'
    c.fillText(skill, 204, 291, 327)
    c.font = '19px Georgia'
    c.fillText('VOL.  0' + (id + 1), 204, 465)
    const paper = page.image.getContext('2d') as CanvasRenderingContext2D
    paper.fillStyle = '#f7ebd0'
    paper.fillRect(0, 0, 408, 564)
    paper.fillStyle = '#292521'
    paper.textAlign = 'center'
    paper.font = 'bold 34px Georgia'
    paper.fillText(skill, 204, 106, 351)
    paper.font = '23px Manrope,Vazir'
    paper.fillText(skills[id][fa ? 1 : 0], 204, 167)
    paper.fillStyle = '#845530'
    paper.font = '20px Georgia'
    skills[id][2]
      .split(', ')
      .filter((s) => s !== skill)
      .forEach((s, i) => paper.fillText(s, 204, 236 + 32 * i))
    if (skill === 'Docker') {
      paper.font = '64px Georgia'
      paper.fillText('⚿', 204, 423)
    }
    page.needsUpdate = front.needsUpdate = true
  }
  function update(now: number, motion: boolean) {
    if (!root.visible) return
    const t = motion ? Math.max(0, Math.min(1, (now - start) / 770)) : 1
    const phone = innerWidth <= 750 && innerHeight > innerWidth
    root.position.x = -6.4 + (phone ? 0.546 : 1.35) * (1 - (1 - t) ** 3)
    root.position.z = phone ? -3.62 : -3.98
    root.position.y = phone ? 1.5 : 1.57
    root.scale.setScalar((phone ? 0.716 : 0.735) * (0.24 + 0.76 * Math.min(1, t * 2)))
    cover.rotation.y = -2.63 * Math.max(0, (t - 0.36) / 0.64)
    book.rotation.y = -0.29 * (1 - t)
  }
  return { select, update }
}
