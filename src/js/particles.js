export function particles(motion) {
  const canvas = document.querySelector('#dust')
  const ctx = canvas.getContext('2d')
  const light = Boolean(navigator.hardwareConcurrency <= 4 || innerWidth < 700)
  const dust = Array.from({ length: light ? 62 : 185 }, () => [
    Math.random(),
    Math.random(),
    Math.random(),
    Math.random() * 7,
  ])
  let frame,
    last = 0,
    x = 0.62,
    y = 0.3
  const sparks = []
  function burst(px, py, n = 44) {
    if (motion.matches) return
    for (let i = 0; i < n && sparks.length < 110; i++) {
      const a = Math.random() * Math.PI * 2,
        s = Math.random() * 130 + 25
      sparks.push({ px, py, dx: Math.cos(a) * s, dy: Math.sin(a) * s - 65, time: performance.now() })
    }
  }
  function draw(t) {
    if (!motion.matches) frame = requestAnimationFrame(draw)
    if (t && t - last < (light ? 40 : 30)) return
    last = t
    const { width: w, height: h } = canvas
    ctx.clearRect(0, 0, w, h)
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i],
        a = (t - s.time) / 1000
      if (a >= 1) {
        sparks.splice(i, 1)
        continue
      }
      ctx.fillStyle = 'rgba(255,213,121,' + (1 - a) + ')'
      ctx.fillRect(s.px + s.dx * a, s.py + s.dy * a + a * a * 80, 3, 3)
    }
    const glow = ctx.createRadialGradient(w * x, h * y, 0, w * x, h * y, w * 0.35)
    glow.addColorStop(0, '#ffb73819')
    glow.addColorStop(1, '#ffb73800')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, w, h)
    for (const [a, b, r, p] of dust) {
      const u = a * w + Math.sin(t * 0.0004 + p) * 14
      const v = ((((b - (t * 0.000016 + scrollY * 0.00013) * (0.3 + r)) % 1) + 1) % 1) * h
      ctx.fillStyle = 'rgba(255,204,100,' + (0.55 + 0.42 * Math.sin(t * 0.001 + p)) + ')'
      ctx.beginPath()
      ctx.arc(u, v, 0.45 + r * r * 1.65, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  function reset() {
    cancelAnimationFrame(frame)
    canvas.width = innerWidth
    canvas.height = innerHeight
    draw(0)
  }
  addEventListener('resize', reset)
  motion.addEventListener('change', reset)
  addEventListener('pointermove', (e) => {
    x = e.clientX / innerWidth
    y = e.clientY / innerHeight
  })
  reset()
  return burst
}
