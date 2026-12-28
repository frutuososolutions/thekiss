const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let frame = null

function stop() {
  cancelAnimationFrame(frame)
  frame = null
}

// A new gesture always takes precedence over the current trip.
for (const event of ['pointerdown', 'touchstart', 'wheel', 'keydown', 'pagehide']) {
  window.addEventListener(event, stop, { passive: true })
}

export function glideTo(target, { center = false, focus = false } = {}) {
  stop()
  const start = scrollY
  const rect = target.getBoundingClientRect()
  const offset = center
    ? (innerHeight - rect.height) / 2
    : parseFloat(getComputedStyle(target).scrollMarginTop) || 0
  const limit = document.documentElement.scrollHeight - innerHeight
  const end = Math.max(0, Math.min(limit, start + rect.top - offset))
  const delta = end - start
  const duration = Math.min(1800, 300 + 470 * Math.sqrt(Math.abs(delta) / innerHeight))
  let began

  function step(now) {
    began ??= now
    const t = reduced.matches || Math.abs(delta) < 2 ? 1 : Math.min(1, (now - began) / duration)
    const eased = t * t * (3 - 2 * t)
    window.scrollTo(0, start + delta * eased)
    if (t < 1) {
      frame = requestAnimationFrame(step)
    } else {
      frame = null
      if (focus) {
        target.tabIndex = -1
        target.focus({ preventScroll: true })
      }
    }
  }
  step(performance.now())
}

export function bindChapters(closeMenu) {
  const book = document.querySelector('#book')
  function visit(hash, push) {
    const target = document.getElementById(hash.slice(1) || 'inicio')
    if (!target?.matches('main section') || book.hidden || book.inert) return
    closeMenu()
    if (push && location.hash !== hash) history.pushState(null, '', hash)
    glideTo(target, { focus: true })
  }
  book.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]')
    if (
      !link ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    )
      return
    event.preventDefault()
    visit(link.hash, true)
  })
  window.addEventListener('popstate', () => visit(location.hash, false))
}
