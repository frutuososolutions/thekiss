import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)

export function animate() {
  const sun = document.querySelector('.sun')
  for (let i = 0; i < 48; i++) {
    const ray = document.createElementNS(sun.namespaceURI, 'path')
    ray.setAttribute('d', 'M0 19V' + (i % 4 === 0 ? 38 : i % 2 ? 25 : 31))
    ray.setAttribute('transform', 'rotate(' + i * 7.5 + ')')
    sun.firstElementChild.append(ray)
  }
  const sections = gsap.utils.toArray('section[id]')
  const number = document.querySelector('footer span')
  const header = document.querySelector('header')
  let previous = 0
  const update = () => {
    if (Math.abs(scrollY - previous) > 8 || scrollY < 60) {
      header.classList.toggle('reading', scrollY > 60 && scrollY > previous)
      previous = scrollY
    }
    const index = sections.filter((s) => s.getBoundingClientRect().top <= innerHeight / 2).length
    number.textContent = '0' + index
    document.querySelector('footer i').style.transform = 'scaleX(' + index / sections.length + ')'
  }
  addEventListener('scroll', update, { passive: true })
  update()
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from('.intro > *', { opacity: 0, y: 18, stagger: 0.16, duration: 1.35, ease: 'power2.out' })
    gsap.from('.scene', { opacity: 0, duration: 1.8 })
    gsap.to('.scene', {
      yPercent: 18,
      scale: 1.13,
      scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom top', scrub: true },
    })
    gsap.from('.painting', {
      clipPath: 'inset(12% 45%)',
      scale: 1.1,
      scrollTrigger: { trigger: '.painting', start: 'top 97%', end: 'top 65%', scrub: true },
    })
    for (const el of document.querySelectorAll('.copy,.caption,#fim div')) {
      gsap.from(el, {
        opacity: 0,
        y: 35,
        duration: 1,
        scrollTrigger: { trigger: el, start: 'top 97%' },
      })
    }
    for (const target of document.querySelectorAll('.print,.atlas figure,.birthday')) {
      gsap.from(target, {
        yPercent: 9,
        rotation: 2,
        scrollTrigger: { trigger: target, start: 'top bottom', end: 'bottom top', scrub: true },
      })
    }
    gsap.from('.atlas p', {
      opacity: 0,
      y: 20,
      stagger: 0.3,
      scrollTrigger: { trigger: '.atlas .copy', start: 'top 90%' },
    })
  })
}
