import confetti from 'canvas-confetti'

const COLORS = ['#2563EB', '#16A34A', '#FFFFFF', '#93C5FD', '#FBBF24']

export function celebrate(): void {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reducedMotion) return

  confetti({
    particleCount: 100,
    spread: 78,
    startVelocity: 34,
    scalar: 0.95,
    ticks: 180,
    origin: { x: 0.5, y: 0.62 },
    colors: COLORS,
    zIndex: 40,
  })

  window.setTimeout(() => {
    confetti({
      particleCount: 45,
      angle: 60,
      spread: 55,
      startVelocity: 28,
      origin: { x: 0, y: 0.7 },
      colors: COLORS,
      zIndex: 40,
    })
  }, 130)

  window.setTimeout(() => {
    confetti({
      particleCount: 45,
      angle: 120,
      spread: 55,
      startVelocity: 28,
      origin: { x: 1, y: 0.7 },
      colors: COLORS,
      zIndex: 40,
    })
  }, 220)
}
