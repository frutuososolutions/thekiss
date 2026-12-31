import '../css/responsive.css'
import { animate } from './animations'
import { particles } from './particles'
import { interact } from './interactions'
import { quiz } from './quiz'
import { certificate } from './certificate'

import { motion, enableAnimations } from './motion'

const burst = particles(motion)
const get = (s) => document.querySelector(s)
const post = get('#post')
const book = get('#book')
const letter = get('#letter')
const mail = get('.mail')
let started = false
history.scrollRestoration = 'manual'

// Prepare the next screen once the letter is still, outside the tap transition.
function prepareBook() {
  if (post.hidden || letter.hidden || letter.inert) return
  book.inert = true
  book.classList.add('preparing')
  const pages = Array.from(book.querySelectorAll('section'))
  for (const page of pages) page.classList.add('waiting')
  book.hidden = false
  function preparePage() {
    if (letter.inert || post.hidden) return
    pages.shift().classList.remove('waiting')
    if (pages.length) requestAnimationFrame(preparePage)
  }
  requestAnimationFrame(preparePage)
}

// Native transform/opacity animations can continue even when the main thread is busy.
function play(element, frames, duration, delay = 0, fill = 'both') {
  return element.animate(frames, { duration, delay, fill, easing: 'cubic-bezier(.3,.05,.2,1)' })
}

async function showLetter() {
  if (mail.inert) return
  mail.inert = true
  if (!motion.matches) {
    const r = get('.wax').getBoundingClientRect()
    burst(r.left + r.width / 2, r.top + r.height / 2)
    document.querySelectorAll('.wax i').forEach((half, i) => {
      const sign = i ? 1 : -1
      play(
        half,
        [
          { transform: 'translateX(0) rotate(0)', opacity: 1 },
          { transform: 'translateX(' + sign * 58 + '%) rotate(' + sign * 16 + 'deg)', opacity: 0 },
        ],
        570,
      )
    })
    play(get('.flap'), { transform: ['rotateX(0)', 'rotateX(175deg)'] }, 850, 320)
    for (const el of document.querySelectorAll('.flap span,.opening,.mail .starline')) {
      play(el, { opacity: [1, 0] }, 320, 360)
    }
    play(get('.insert'), { transform: ['translateY(0)', 'translateY(-56%)'] }, 1000, 950)
    const exit = play(
      mail,
      [
        { transform: 'translateY(0)', opacity: 1 },
        { transform: 'translateY(60px)', opacity: 1, offset: 0.55 },
        { transform: 'translateY(215px)', opacity: 0 },
      ],
      1250,
      950,
    )
    exit.finished.then(() => {
      mail.hidden = true
      for (const animation of mail.getAnimations({ subtree: true })) animation.cancel()
    })
    await play(mail.querySelector('.sender'), { opacity: [1, 0] }, 350, 1170).finished
  } else {
    mail.hidden = true
  }
  letter.hidden = false
  letter.focus({ preventScroll: true })
  if (!motion.matches) {
    play(
      letter,
      [
        { transform: 'translateY(48px) scale(.8) rotate(-2deg)', opacity: 0 },
        { transform: 'none', opacity: 1 },
      ],
      1050,
      0,
      'backwards',
    )
    Array.from(letter.children).forEach((el, i) => {
      play(
        el,
        [
          { opacity: 0, transform: 'translateY(9px)' },
          { opacity: 1, transform: 'none' },
        ],
        750,
        450 + i * 240,
        'backwards',
      )
    })
  }
  const hero = get('.scene img')
  hero.loading = 'eager'
  setTimeout(prepareBook, motion.matches ? 0 : 2050)
}

const envelope = get('#envelope')
const skip = get('#skip-motion')
const label = envelope.getAttribute('aria-label')
function updateOpening() {
  skip.hidden = !motion.matches
  get('#open').textContent = motion.matches ? 'Abrir com animações' : 'Toque para abrir'
  envelope.setAttribute('aria-label', motion.matches ? label + ' com animações' : label)
}
motion.addEventListener('change', updateOpening)
updateOpening()
skip.onclick = showLetter
envelope.onclick = get('#open').onclick = () => {
  enableAnimations()
  showLetter()
}
get('#unwrap').onclick = async () => {
  if (letter.inert) return
  letter.inert = true
  if (!motion.matches) {
    await play(post, { opacity: [1, 0] }, 550).finished
  }
  post.hidden = true
  book.inert = false
  book.classList.remove('preparing')
  for (const page of book.querySelectorAll('.waiting')) page.classList.remove('waiting')
  book.hidden = false
  window.scrollTo({ top: 0, behavior: 'instant' })
  if (!started) {
    interact(burst)
    quiz(burst, motion)
    certificate(burst, motion)
    animate()
    started = true
  }
  const intro = get('#inicio')
  intro.focus({ preventScroll: true })
  // Fade just the opening screen, never a layer the height of the entire book.
  if (!motion.matches) {
    play(intro, { opacity: [0, 1] }, 950, 0, 'backwards')
    Array.from(get('.intro').children).forEach((el, i) => {
      play(
        el,
        [
          { opacity: 0, transform: 'translateY(18px)' },
          { opacity: 1, transform: 'none' },
        ],
        950,
        120 + 135 * i,
        'backwards',
      )
    })
  }
}
get('#again').onclick = async (e) => {
  e.preventDefault()
  if (book.inert) return
  book.inert = true
  if (!motion.matches) await play(get('#fim'), { opacity: [1, 0] }, 380, 0, 'none').finished
  if (!get('audio').paused) get('#sound').click()
  history.replaceState(null, '', location.pathname + location.search)
  book.hidden = true
  post.hidden = false
  for (const animation of post.getAnimations({ subtree: true })) animation.cancel()
  letter.hidden = true
  letter.inert = mail.inert = false
  mail.hidden = false
  window.scrollTo({ top: 0, behavior: 'instant' })
  get('#envelope').focus({ preventScroll: true })
  if (!motion.matches) play(post, { opacity: [0, 1] }, 550, 0, 'backwards')
}
