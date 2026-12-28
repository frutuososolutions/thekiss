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

export function glideTo(target, { center = false, onArrival } = {}) {
  stop()
  function destination() {
    const rect = target.getBoundingClientRect()
    const offset = center
      ? (innerHeight - rect.height) / 2
      : parseFloat(getComputedStyle(target).scrollMarginTop) || 0
    const limit = document.documentElement.scrollHeight - innerHeight
    return Math.max(0, Math.min(limit, scrollY + rect.top - offset))
  }

  function finish() {
    frame = null
    window.scrollTo({ top: destination(), behavior: 'instant' })
    onArrival?.()
  }
  if (reduced.matches) return finish()

  // Let Chrome unlock the page after closing the index before measuring it.
  frame = requestAnimationFrame((firstPaint) => {
    const start = scrollY
    const delta = destination() - start
    if (Math.abs(delta) < 2) return finish()
    const duration = Math.min(1900, 350 + 550 * Math.sqrt(Math.abs(delta) / innerHeight))
    let previous = firstPaint
    let elapsed = 0

    function step(now) {
      // A delayed frame (e.g. decoding a photo) must not consume the entire transition.
      elapsed += Math.min(40, now - previous)
      previous = now
      if (elapsed >= duration || reduced.matches) return finish()
      const t = elapsed / duration
      const eased = t * t * (3 - 2 * t)
      window.scrollTo({ top: start + delta * eased, behavior: 'instant' })
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
  })
}

export function bindChapters(closeMenu) {
  const book = document.querySelector('#book')
  function visit(id, push) {
    const target = document.getElementById(id || 'inicio')
    if (!target?.matches('main section') || book.hidden || book.inert) return
    closeMenu()
    glideTo(target, {
      onArrival() {
        // Keep focus and hash navigation out of the scrolling phase.
        const hash = '#' + target.id
        if (push && location.hash !== hash) history.pushState(null, '', hash)
        target.tabIndex = -1
        target.focus({ preventScroll: true })
      },
    })
  }
  for (const button of book.querySelectorAll('button[data-chapter]')) {
    button.addEventListener('click', () => visit(button.dataset.chapter, true))
  }
  window.addEventListener('popstate', () => visit(location.hash.slice(1), false))
}
