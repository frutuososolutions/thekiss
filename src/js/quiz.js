import { ScrollTrigger } from 'gsap/ScrollTrigger'
const questions = [
  [
    'Em que cidade o casal apareceu em público pela primeira vez?',
    ['Ravena', 'Viena', 'Florença'],
    1,
    'Foi em Viena, na Kunstschau de 1908.',
  ],
  [
    'Quem dividiu o retrato com Klimt no jardim?',
    ['Um gato', 'Um cachorro', 'Um papagaio'],
    0,
    'O gato. Pela pose, ele achava que o retrato era só dele.',
  ],
  [
    'Na Itália, que cidade fez Klimt voltar no mesmo ano?',
    ['Roma', 'Milão', 'Ravena'],
    2,
    'Ravena ganhou duas visitas em 1903.',
  ],
  [
    'O que você viu no manto dele?',
    ['Só flores azuis', 'Retângulos claros e escuros', 'Listras em zigue-zague'],
    1,
    'Os retângulos fazem companhia às curvas do vestido.',
  ],
  [
    'O que dá à tela parte do brilho que muda com a luz?',
    ['Folha de ouro', 'Pó de vidro', 'Pétalas amarelas'],
    0,
    'Há ouro de verdade ali. A luz faz o resto.',
  ],
  [
    'Se você fosse ver a pintura hoje, pra onde iria?',
    ['Ópera de Viena', 'Basílica de São Vital', 'Belvedere Superior'],
    2,
    'O Belvedere Superior, em Viena. Pode anotar no roteiro.',
  ],
]
export function quiz(burst, motion) {
  const panel = document.querySelector('.questions')
  const find = (s) => panel.querySelector(s)
  const choices = find('#choices'),
    title = find('h3'),
    feedback = find('#feedback'),
    next = find('#next')
  let index = 0,
    score = 0
  function render() {
    const done = index === questions.length
    choices.replaceChildren()
    next.hidden = !done
    find('a').hidden = !done
    feedback.textContent = ''
    find('progress').value = index
    find('#count').textContent = done
      ? 'Resultado'
      : 'Pergunta ' + (index + 1) + ' de ' + questions.length
    if (done) {
      title.textContent = score + ' de 6, Mayara!'
      feedback.textContent =
        score === 6
          ? 'Vou precisar de perguntas mais difíceis no próximo livro.'
          : 'A comissão de uma pessoa só decidiu por unanimidade. O título continua sendo seu.'
      next.textContent = 'Jogar de novo'
    } else {
      const [prompt, options, correct, note] = questions[index]
      title.textContent = prompt
      options.forEach((label, i) => {
        const button = document.createElement('button')
        button.textContent = label
        choices.append(button)
        button.onclick = () => {
          const ok = i === correct
          if (ok) {
            score++
            const r = button.getBoundingClientRect()
            burst(r.x + r.width / 2, r.y + r.height / 2)
          } else button.className = 'wrong'
          for (const b of choices.children) b.disabled = true
          choices.children[correct].className = 'right'
          feedback.textContent = (ok ? 'Acertou, Mayara! ' : 'Quase! ') + note
          find('progress').value = index + 1
          next.textContent = index === questions.length - 1 ? 'Ver resultado' : 'Próxima pergunta →'
          next.hidden = false
          next.focus({ preventScroll: true })
          if (next.getBoundingClientRect().bottom > innerHeight - 35)
            next.scrollIntoView({ block: 'center' })
          ScrollTrigger.refresh()
        }
      })
    }
    if (!motion.matches)
      panel.animate(
        [
          { opacity: 0.35, transform: 'translateY(12px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 420 },
      )
    ScrollTrigger.refresh()
  }
  next.onclick = () => {
    if (index === questions.length) index = score = 0
    else index++
    render()
    title.focus({ preventScroll: true })
    if (title.getBoundingClientRect().top < 80) panel.scrollIntoView({ block: 'center' })
  }
  render()
}
