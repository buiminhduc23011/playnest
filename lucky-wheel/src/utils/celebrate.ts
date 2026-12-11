import confetti from 'canvas-confetti'

const COLORS = ['#FF78C4', '#FFD93D', '#6BCB77', '#4D96FF', '#A66CFF', '#FF9F43']

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function celebrateWin(): void {
  if (prefersReducedMotion()) return

  confetti({
    particleCount: 120,
    spread: 82,
    startVelocity: 42,
    scalar: 1,
    ticks: 220,
    origin: { x: 0.5, y: 0.55 },
    colors: COLORS,
    zIndex: 60,
  })

  window.setTimeout(() => {
    confetti({
      particleCount: 55,
      angle: 62,
      spread: 58,
      startVelocity: 34,
      origin: { x: 0.04, y: 0.72 },
      colors: COLORS,
      zIndex: 60,
    })
  }, 160)

  window.setTimeout(() => {
    confetti({
      particleCount: 55,
      angle: 118,
      spread: 58,
      startVelocity: 34,
      origin: { x: 0.96, y: 0.72 },
      colors: COLORS,
      zIndex: 60,
    })
  }, 300)
}
