import '../css/responsive.css'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { animate } from './animations'
import { particles } from './particles'
import { interact } from './interactions'
import { quiz } from './quiz'
import { certificate } from './certificate'

const motion = matchMedia('(prefers-reduced-motion: reduce)')
const burst = particles(motion)
const get = (s) => document.querySelector(s)
const post = get('#post'),
  book = get('#book'),
  letter = get('#letter'),
  mail = get('.mail')
let started = false
history.scrollRestoration = 'manual'
function showLetter() {
  mail.inert = true
  get('.scene img').loading = 'eager'
  const show = () => {
    letter.hidden = false
    letter.focus({ preventScroll: true })
    if (!motion.matches) {
      gsap.fromTo(
        letter,
        { y: 48, scale: 0.8, opacity: 0, rotate: -2 },
        { y: 0, scale: 1, opacity: 1, rotate: 0, duration: 1.05, ease: 'power3.out' },
      )
      gsap.fromTo(
        '#letter>*',
        { opacity: 0, y: 9 },
        { opacity: 1, y: 0, duration: 0.75, stagger: 0.24, delay: 0.45 },
      )
    }
  }
  if (motion.matches) {
    mail.hidden = true
    return show()
  }
  const r = get('.wax').getBoundingClientRect()
  burst(r.x + r.width / 2, r.y + r.height / 2)
  gsap
    .timeline({
      onComplete: () => {
        mail.hidden = true
      },
    })
    .to('.wax i', {
      xPercent: (i) => (i ? 58 : -58),
      rotate: (i) => (i ? 16 : -16),
      opacity: 0,
      duration: 0.57,
    })
    .to('.flap', { rotationX: 175, duration: 0.85, ease: 'power2.inOut' }, 0.32)
    .to('.flap span,#open,.mail .starline', { opacity: 0, duration: 0.32 }, 0.36)
    .to('.insert', { yPercent: -56, duration: 1, ease: 'power2.inOut' }, 0.95)
    .to(mail, { y: 74, duration: 1 }, 0.95)
    .call(show, [], 1.52)
    .to(mail, { y: 215, opacity: 0, duration: 0.65 }, 1.55)
}
get('#envelope').onclick = get('#open').onclick = showLetter
get('#unwrap').onclick = () => {
  letter.inert = true
  function enter() {
    post.hidden = true
    book.hidden = false
    window.scrollTo({ top: 0, behavior: 'instant' })
    get('#inicio').focus({ preventScroll: true })
    if (!started) {
      interact(burst)
      quiz(burst, motion)
      certificate(burst, motion)
      animate()
      started = true
    }
    ScrollTrigger.refresh()
  }
  if (motion.matches) return enter()
  gsap.to(post, {
    opacity: 0,
    scale: 1.05,
    duration: 0.75,
    onComplete: () => {
      gsap.set(post, { clearProps: 'all' })
      enter()
      gsap.from(book, { opacity: 0, duration: 0.85 })
    },
  })
}
get('#again').onclick = (e) => {
  e.preventDefault()
  if (!get('audio').paused) get('#sound').click()
  history.replaceState(null, '', location.pathname)
  book.hidden = true
  post.hidden = false
  letter.hidden = true
  letter.inert = mail.inert = false
  gsap.set('.mail,.insert,.wax i,.flap,.flap span,#open,.mail .starline,#letter,#letter>*', {
    clearProps: 'all',
  })
  mail.hidden = false
  window.scrollTo({ top: 0, behavior: 'instant' })
  get('#envelope').focus()
}
