import { motion } from './motion'

export function animate() {
  const sun = document.querySelector('.sun')
  const rays = document.createDocumentFragment()
  for (let i = 0; i < 48; i++) {
    const ray = document.createElementNS(sun.namespaceURI, 'path')
    ray.setAttribute('d', 'M0 19V' + (i % 4 === 0 ? 38 : i % 2 ? 25 : 31))
    ray.setAttribute('transform', 'rotate(' + i * 7.5 + ')')
    rays.append(ray)
  }
  sun.firstElementChild.append(rays)

  const sections = Array.from(document.querySelectorAll('section[id]'))
  const number = document.querySelector('footer span')
  const progress = document.querySelector('footer i')
  const header = document.querySelector('header')
  let previous = 0,
    chapter = 0,
    tops = []
  const update = () => {
    const y = scrollY
    const center = y + innerHeight / 2
    if (Math.abs(y - previous) > 8 || y < 60) {
      header.classList.toggle('reading', y > 60 && y > previous)
      previous = y
    }
    const index = tops.filter((top) => top <= center).length
    if (index !== chapter) {
      chapter = index
      number.textContent = '0' + index
      progress.style.transform = 'scaleX(' + index / sections.length + ')'
    }
  }
  // A new quiz question, opened photo or rotation can move all subsequent chapters.
  const observer = new ResizeObserver(() => {
    if (document.querySelector('#book').hidden) return
    tops = sections.map((s) => s.offsetTop)
    update()
  })
  document.querySelectorAll('main section').forEach((s) => observer.observe(s))
  addEventListener('scroll', update, { passive: true })

  if (
    !matchMedia('(pointer: coarse), (max-width: 850px)').matches &&
    CSS.supports('animation-timeline: view()') &&
    CSS.supports('animation-range: cover 0% cover 25%')
  ) {
    document.querySelector('#book').classList.add('native-scroll')
  } else {
    setupScrollTrigger()
  }
}

async function setupScrollTrigger() {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ])
  gsap.registerPlugin(ScrollTrigger)
  ScrollTrigger.config({ ignoreMobileResize: true })
  function start() {
    gsap.to('.scene', {
      yPercent: 14,
      scale: 1.08,
      ease: 'none',
      scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom top', scrub: true },
    })
    gsap.from('.painting', {
      clipPath: 'inset(12% 45%)',
      scrollTrigger: { trigger: '.painting', start: 'top 97%', end: 'top 65%', scrub: true },
    })
    for (const el of document.querySelectorAll(
      '.copy,.caption,#fim > div,.print,.atlas figure,.birthday',
    )) {
      gsap.from(el, {
        opacity: 0,
        y: 32,
        duration: 0.85,
        scrollTrigger: { trigger: el, start: 'top 96%', toggleActions: 'play none none reset' },
      })
    }
    const resize = new ResizeObserver(() => ScrollTrigger.refresh(true))
    resize.observe(document.querySelector('main'))
    return () => resize.disconnect()
  }
  let context
  function sync() {
    context?.revert()
    context = motion.matches ? null : gsap.context(start)
  }
  motion.addEventListener('change', sync)
  sync()
}
