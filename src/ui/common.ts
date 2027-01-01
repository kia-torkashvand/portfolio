import {
  ArrowRight,
  ArrowLeft,
  Settings,
  CloudRain,
  FileText,
  Github,
  Linkedin,
  Mail,
  MapPin,
  X,
  Download,
  Menu,
  Expand,
  Minimize,
  Gamepad2,
  Mouse,
  Maximize,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Check,
  BookOpen,
  Compass,
  Pause,
  Play,
  SkipForward,
  RotateCcw,
  Music,
  Monitor,
  Terminal,
  Lock,
  Globe,
  Keyboard,
  Move,
  createElement,
} from 'lucide'
import { fa } from '../content/profile'
const icons = {
  ArrowRight,
  ArrowLeft,
  Settings,
  CloudRain,
  FileText,
  Github,
  Linkedin,
  Mail,
  MapPin,
  X,
  Download,
  Menu,
  Expand,
  Minimize,
  Gamepad2,
  Mouse,
  Maximize,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Check,
  BookOpen,
  Compass,
  Pause,
  Play,
  SkipForward,
  RotateCcw,
  Music,
  Monitor,
  Terminal,
  Lock,
  Globe,
  Keyboard,
  Move,
}
export function icon(id: keyof typeof icons, w = 19) {
  const el = createElement(icons[id])
  el.setAttribute('width', String(w))
  el.setAttribute('height', String(w))
  el.setAttribute('stroke-width', '1.6')
  el.setAttribute('aria-hidden', 'true')
  return el.outerHTML
}
export const arrow = () => icon(fa ? 'ArrowLeft' : 'ArrowRight', 22)
export const $ = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!
export const action = (id: string, html: string, cl = '', title = '') =>
  `<button type="button" data-do="${id}" class="${cl}" ${title ? 'title="' + title + '" aria-label="' + title + '"' : ''}>${html}</button>`
export const link = (url: string, html: string, cl = '', title = '') =>
  `<a class="${cl}" aria-label="${title || html.replace(/<[^>]+>/g, '')}" href="${url}" target="_blank" rel="noopener noreferrer">${html}</a>`
export const escapeHTML = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
let timeout = 0
export function notify(text: string) {
  const node = $('#notice')
  node.textContent = text
  node.classList.add('active')
  clearTimeout(timeout)
  timeout = window.setTimeout(() => node.classList.remove('active'), 2600)
}
