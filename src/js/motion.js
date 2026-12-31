const system = matchMedia('(prefers-reduced-motion: reduce)')
export const motion = new EventTarget()
motion.matches = system.matches

function update(reduced) {
  document.documentElement.classList.toggle('reduce-motion', reduced)
  if (motion.matches === reduced) return
  motion.matches = reduced
  motion.dispatchEvent(new Event('change'))
}

export function enableAnimations() {
  update(false)
}

update(system.matches)
system.addEventListener('change', () => update(system.matches))
