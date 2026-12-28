import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function certificate(burst, motion) {
  const get = (s) => document.querySelector(s)
  const pad = get('#signature'),
    ctx = pad.getContext('2d')
  const form = get('#form'),
    issued = get('#issued'),
    issue = get('#issue')
  const preview = get('#preview'),
    share = get('#share'),
    error = get('#error')
  const links = [...issued.querySelectorAll('a')]
  const strokes = []
  let pointer = null,
    length = 0,
    file
  function draw(a, b) {
    ctx.strokeStyle = '#2b1d12'
    ctx.lineCap = 'round'
    ctx.lineWidth = pad.width * 0.005
    ctx.beginPath()
    ctx.moveTo(a.x * pad.width, a.y * pad.height)
    ctx.lineTo(b.x * pad.width, b.y * pad.height)
    ctx.stroke()
  }
  new ResizeObserver(() => {
    if (!pad.clientWidth) return
    pad.width = Math.min(2400, Math.max(1120, pad.clientWidth * devicePixelRatio))
    pad.height = Math.round(pad.width / 3.2)
    for (const stroke of strokes) stroke.slice(1).forEach((p, i) => draw(stroke[i], p))
  }).observe(pad)
  function point(e) {
    const rect = pad.getBoundingClientRect()
    const clamp = (v) => Math.max(0.01, Math.min(0.99, v))
    return {
      x: clamp((e.clientX - rect.left) / rect.width),
      y: clamp((e.clientY - rect.top) / rect.height),
    }
  }
  pad.onpointerdown = (e) => {
    if (pointer !== null || issue.disabled || e.button !== 0) return
    error.textContent = ''
    pointer = e.pointerId
    pad.setPointerCapture(pointer)
    strokes.push([point(e)])
  }
  pad.onpointermove = (e) => {
    if (e.pointerId !== pointer) return
    const stroke = strokes[strokes.length - 1]
    const a = stroke[stroke.length - 1],
      b = point(e)
    draw(a, b)
    length += Math.hypot(b.x - a.x, (b.y - a.y) / 3.2)
    stroke.push(b)
  }
  pad.onlostpointercapture = (e) => {
    if (e.pointerId === pointer) pointer = null
  }
  function clear() {
    strokes.length = length = 0
    ctx.clearRect(0, 0, pad.width, pad.height)
    error.textContent = ''
  }
  get('#clear').onclick = clear
  issue.onclick = async () => {
    if (length < 0.06) {
      error.textContent = 'Falta sua assinatura, Mayara. Faça um traço no papel.'
      return
    }
    issue.disabled = get('#clear').disabled = true
    issue.textContent = 'Preparando o selo…'
    try {
      const { makeDocument } = await import('./document')
      const { png, pdf } = await makeDocument(pad)
      links[0].href = URL.createObjectURL(png)
      links[1].href = URL.createObjectURL(pdf)
      preview.src = links[0].href
      await preview.decode()
      file = new File([png], 'the-kiss.png', { type: 'image/png' })
      share.hidden = !(navigator.share && navigator.canShare?.({ files: [file] }))
      issued.hidden = false
      form.hidden = true
      ScrollTrigger.refresh()
      issued.scrollIntoView({ block: 'center', behavior: 'instant' })
      links[0].focus({ preventScroll: true })
      if (!motion.matches) {
        const rect = preview.getBoundingClientRect()
        gsap
          .timeline()
          .fromTo(
            '.medal',
            { autoAlpha: 0, scale: 1.6, rotation: -24 },
            { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.65 },
          )
          .call(() => burst(innerWidth / 2, rect.y + rect.height / 2, 95))
          .to('.medal', { opacity: 0, scale: 0.72, duration: 0.55 }, '+=.25')
          .fromTo(
            preview,
            { clipPath: 'inset(45% 49%)', opacity: 0 },
            { opacity: 1, clipPath: 'inset(0% 0%)', duration: 1.15 },
            0.8,
          )
          .fromTo('.downloads', { opacity: 0 }, { opacity: 1, duration: 0.45 }, 1.6)
      }
    } catch {
      error.textContent =
        'Não consegui preparar os arquivos. Confira sua conexão e tente emitir de novo.'
    } finally {
      issue.disabled = get('#clear').disabled = false
      issue.textContent = 'Emitir meu certificado'
    }
  }
  get('#redo').onclick = () => {
    preview.removeAttribute('src')
    for (const link of links) {
      URL.revokeObjectURL(link.href)
      link.removeAttribute('href')
    }
    file = null
    get('#issued p').textContent = ''
    clear()
    form.hidden = false
    issued.hidden = true
    ScrollTrigger.refresh()
    form.scrollIntoView({ block: 'center' })
  }
  share.onclick = async () => {
    try {
      await navigator.share({ title: 'The Kiss', files: [file] })
    } catch (e) {
      if (e.name !== 'AbortError')
        get('#issued p').textContent = 'O compartilhamento não abriu. Use Baixar PNG.'
    }
  }
}
