import { action, icon, link } from './common'
import { t, fa, profilePage } from '../content/profile'
import type { World } from '../world/engine'

// This panel is opened while the room is paused. Only read existing measurements.
export function renderReport({ stats }: World, canvas: HTMLCanvasElement) {
  const n = new Intl.NumberFormat(fa ? 'fa-IR' : 'en')
  const f = stats.frames.slice().sort((a, b) => a - b)
  const mid = Math.floor(f.length / 2)
  const median = !f.length ? 0 : f.length % 2 ? f[mid] : (f[mid - 1] + f[mid]) / 2
  const rows = [
    [t('Drawing buffer', 'وضوح تصویر'), canvas.width + ' × ' + canvas.height + ' px'],
    [t('Draw calls', 'فراخوانی‌های رندر'), n.format(stats.calls)],
    [t('Triangles drawn', 'مثلث‌های رندرشده'), n.format(stats.triangles)],
    ...(f.length > 1
      ? [[t('Median frame interval', 'میانه فاصله فریم‌ها'), median.toFixed(1) + ' ms']]
      : []),
  ]
  return (
    '<h2>' +
    t('How it runs', 'روش اجرا') +
    '</h2><p>' +
    t(
      'The last frame before you paused. Turn toward the piano, then the kitchen, and compare the numbers.',
      'آمار آخرین فریم پیش از توقف بازی. رو به پیانو و سپس آشپزخانه بایست و اعداد را مقایسه کن.',
    ) +
    '</p><dl class="capture">' +
    rows
      .map(
        ([label, value]) =>
          '<div class="row"><dt>' + label + '</dt><dd dir="ltr">' + value + '</dd></div>',
      )
      .join('') +
    '</dl><p>' +
    t(
      'The renderer groups nearby objects that share geometry. When a group leaves the view, the GPU can skip drawing it.',
      'رندرر اشیای نزدیک با هندسه مشترک را گروه‌بندی می‌کند. با خروج یک گروه از کادر، پردازنده گرافیکی می‌تواند از رسم آن بگذرد.',
    ) +
    '</p><p>' +
    t(
      'Adaptive quality adjusts resolution every 55 frames if needed. The interval above measures time between browser frames, including work outside the GPU.',
      'در حالت خودکار وضوح تصویر هر ۵۵ فریم در صورت نیاز تنظیم می‌شود. فاصله فریم‌های مرورگر شامل کارهای خارج از پردازنده گرافیکی هم هست.',
    ) +
    '</p><div class="line">' +
    action('map', icon('Compass') + t('Room guide', 'راهنمای خانه'), 'plain') +
    link(
      profilePage() + '#apartment',
      t('Engineering notes', 'جزئیات فنی') + icon('ExternalLink', 15),
      'primary',
    ) +
    '</div>'
  )
}
