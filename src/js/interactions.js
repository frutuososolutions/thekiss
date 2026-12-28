import { bindChapters, glideTo } from './navigation'

const details = [
  [
    'As expressões',
    58,
    13,
    'Os olhos dela estão fechados. O rosto dele aparece de perfil, quase escondido.',
    'Pra mim, os olhos fechados dão uma sensação de silêncio à cena. E pra ti?',
  ],
  [
    'A composição do abraço',
    43,
    8,
    'Um braço cruza a nuca dele. Duas mãos emolduram o rosto dela.',
    'Se você seguir a curva dos braços, vai notar como ela conduz o olhar de volta aos rostos.',
  ],
  [
    'Os padrões geométricos',
    36,
    29,
    'Retângulos claros e escuros se alternam no manto.',
    'Experimenta ler essas faixas de cima a baixo, como pausas numa partitura.',
  ],
  [
    'Círculos e flores',
    53,
    34,
    'No vestido, círculos de várias cores se agrupam em pequenas flores.',
    'Pra mim, o jardim já começa no tecido.',
  ],
  [
    'A folha de ouro',
    68,
    52,
    'Klimt combinou folha de ouro, tinta a óleo e tinta de bronze.',
    'Repara como o contorno quase se perde. Onde termina o manto e começa o fundo?',
  ],
  [
    'O jardim',
    40,
    86,
    'O chão florido acaba perto dos pés do casal.',
    'A borda me dá uma pontinha de vertigem. Você já tinha reparado nela?',
  ],
]
export function interact(burst) {
  const get = (s) => document.querySelector(s)
  const menu = get('#menu'),
    nav = get('nav'),
    sound = get('#sound'),
    audio = get('audio')
  let fade
  function toggle(open) {
    if (open === (menu.getAttribute('aria-expanded') === 'true')) return
    fade?.cancel()
    nav.hidden = false
    nav.inert = !open
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      nav.hidden = !open
    } else {
      fade = nav.animate({ opacity: open ? [0, 1] : [1, 0] }, { duration: 210, easing: 'ease-out' })
      fade.onfinish = () => {
        nav.hidden = !open
      }
    }
    menu.setAttribute('aria-expanded', open)
    get('main').inert = open
    document.body.style.overflow = open ? 'hidden' : ''
  }
  menu.onclick = () => toggle(menu.getAttribute('aria-expanded') !== 'true')
  nav.onclick = (e) => {
    if (e.target === nav) toggle(false)
  }
  bindChapters(() => toggle(false))
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !nav.hidden) {
      toggle(false)
      menu.focus()
    }
  })
  audio.volume = 0.48
  sound.onclick = async () => {
    try {
      if (audio.paused) await audio.play()
      else audio.pause()
      sound.setAttribute('aria-pressed', !audio.paused)
      get('#soundText').textContent = audio.paused ? 'Som off' : 'Som on'
    } catch {
      get('#soundText').textContent = 'Tentar som'
    }
  }

  const surprise = get('.birthday button')
  surprise.onclick = () => {
    const note = get('.birthday p')
    note.hidden = !note.hidden
    surprise.setAttribute('aria-expanded', !note.hidden)
    const rect = surprise.getBoundingClientRect()
    burst(rect.left + rect.width / 2, rect.top + rect.height / 2)
  }
  const art = get('.painting img'),
    gallery = get('.painting')
  const title = get('.caption h3'),
    body = get('.caption p')
  const intro = body.textContent
  let current = -1,
    start
  const points = details.map(([name, x, y], i) => {
    const btn = document.createElement('button')
    btn.className = 'point'
    btn.style.cssText = 'left:' + x + '%;top:' + y + '%'
    btn.setAttribute('aria-label', name)
    btn.onclick = (e) => {
      show(i)
      if (!e.detail) get('#resetView').focus({ preventScroll: true })
      else if (innerWidth <= 850) glideTo(gallery)
    }
    gallery.append(btn)
    return btn
  })
  function show(index) {
    current = index
    points.forEach((p) => (p.hidden = index !== -1))
    if (index === -1) {
      title.textContent = 'O Beijo'
      body.textContent = intro
      art.style.transform = ''
      return
    }
    const [name, x, y, fact, reading] = details[index]
    if (!art.dataset.full && gallery.clientWidth * 2.6 > 1250) {
      art.srcset = ''
      art.src = '/images/kiss.webp'
      art.dataset.full = 'true'
    }
    const shift = (value) => Math.min(0, Math.max(-160, 50 - 2.6 * value))
    art.style.transformOrigin = '0 0'
    art.style.transform = 'translate(' + shift(x) + '%,' + shift(y) + '%) scale(2.6)'
    title.textContent = name
    body.replaceChildren()
    for (const [label, text] of [
      ['Na obra', fact],
      ['Leitura de FruFru', reading],
    ]) {
      const tag = document.createElement('small')
      tag.textContent = label
      body.append(tag, text)
    }
  }
  const move = (d) => show((Math.max(current, d === 1 ? -1 : 0) + d + details.length) % details.length)
  get('.controls button:first-child').onclick = () => move(-1)
  get('.controls button:last-child').onclick = () => move(1)
  get('#resetView').onclick = () => show(-1)
  get('.explorer').onkeydown = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') move(e.key === 'ArrowLeft' ? -1 : 1)
    if (e.key === 'Escape') show(-1)
  }
  gallery.onpointerdown = (e) => {
    start = e.clientX
    e.target.setPointerCapture(e.pointerId)
  }
  gallery.onpointerup = (e) => {
    if (Math.abs(e.clientX - start) > 45) move(e.clientX < start ? 1 : -1)
    else if (current !== -1 && e.target === art) show(-1)
  }
  const shine = get('#shine')
  const lens = shine.querySelector('span')
  let position = 0
  let pending = null
  function light(e) {
    if (!pending)
      requestAnimationFrame(() => {
        const { clientX, clientY } = pending
        pending = null
        const rect = shine.getBoundingClientRect()
        const offset = (v) => Math.max(-50, Math.min(50, 100 * v - 50)) + '%'
        lens.style.setProperty('--x', offset((clientX - rect.left) / rect.width))
        lens.style.setProperty('--y', offset((clientY - rect.top) / rect.height))
        burst(clientX, clientY, 3)
      })
    pending = e
  }
  shine.onpointermove = light
  shine.onpointerdown = (e) => {
    shine.setPointerCapture(e.pointerId)
    light(e)
  }
  shine.onclick = (e) => {
    if (e.detail) return
    const rect = shine.getBoundingClientRect()
    const [x, y] = [
      [0.2, 0.6],
      [0.68, 0.25],
      [0.8, 0.7],
      [0.4, 0.4],
    ][position++ % 4]
    light({ clientX: rect.x + x * rect.width, clientY: rect.y + y * rect.height })
  }
}
